import { NextRequest, NextResponse } from "next/server";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const accessCookie = "kivora_access_token";
const refreshCookie = "kivora_refresh_token";

function unavailable() {
  return NextResponse.json({ error: "Authentication is not configured. Add the Supabase project URL and anon key." }, { status: 503 });
}

function saveTokens(response: NextResponse, data: { access_token?: string; refresh_token?: string; expires_in?: number }) {
  const secure = process.env.NODE_ENV === "production";
  if (data.access_token) response.cookies.set(accessCookie, data.access_token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: data.expires_in ?? 3600 });
  if (data.refresh_token) response.cookies.set(refreshCookie, data.refresh_token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 2592000 });
}

function clearTokens(response: NextResponse) {
  response.cookies.set(accessCookie, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  response.cookies.set(refreshCookie, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}

async function authRequest(path: string, body?: unknown, token?: string) {
  if (!url || !anonKey) throw new Error("AUTH_NOT_CONFIGURED");
  return fetch(url.replace(/\/$/, "") + "/auth/v1/" + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { apikey: anonKey, "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    cache: "no-store"
  });
}

export async function POST(request: NextRequest, context: { params: Promise<{ action: string }> }) {
  if (!url || !anonKey) return unavailable();
  const { action } = await context.params;
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "A valid JSON body is required." }, { status: 400 });
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  try {
    if (action === "signup" || action === "signin") {
      if (!email || !email.includes("@")) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
      if (password.length < 8 || password.length > 72) return NextResponse.json({ error: "Password must be between 8 and 72 characters." }, { status: 400 });
      const siteOrigin = new URL(request.url).origin;
      const callback = new URL("/auth/confirm/client", siteOrigin).toString();
      const path = action === "signup"
        ? "signup?redirect_to=" + encodeURIComponent(callback)
        : "token?grant_type=password";
      const payload = action === "signup" ? { email, password, data: { full_name: typeof body.name === "string" ? body.name.trim().slice(0, 80) : "" } } : { email, password };
      const upstream = await authRequest(path, payload);
      const data = await upstream.json();
      if (!upstream.ok) return NextResponse.json({ error: data.msg || data.message || "Unable to authenticate with those details." }, { status: upstream.status === 429 ? 429 : 401 });
      const response = NextResponse.json({ ok: true, user: data.user ?? null, needsEmailConfirmation: action === "signup" && !data.access_token, message: action === "signup" && !data.access_token ? "Check your email to confirm your account, then sign in." : "Authentication successful." });
      saveTokens(response, data);
      return response;
    }
    if (action === "resend") {
      if (!email || !email.includes("@")) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
      const siteOrigin = new URL(request.url).origin;
      const callback = new URL("/auth/confirm/client", siteOrigin).toString();
      const upstream = await authRequest("resend", {
        type: "signup",
        email,
        options: { emailRedirectTo: callback }
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) return NextResponse.json({ error: data.msg || data.message || "Unable to resend the verification email. Please wait before trying again." }, { status: upstream.status === 429 ? 429 : 400 });
      return NextResponse.json({ ok: true, message: "If this address has an unconfirmed Kivora account, a fresh verification email has been requested. Check your inbox and spam folder." });
    }
    if (action === "recover") {
      if (!email || !email.includes("@")) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
      const upstream = await authRequest("recover", { email });
      if (!upstream.ok) return NextResponse.json({ error: "Unable to send a recovery email." }, { status: upstream.status });
      return NextResponse.json({ ok: true, message: "If an account exists, a recovery email has been sent." });
    }
    if (action === "signout") {
      const token = request.cookies.get(accessCookie)?.value;
      if (token) await authRequest("logout", {}, token).catch(() => null);
      const response = NextResponse.json({ ok: true });
      clearTokens(response);
      return response;
    }
    return NextResponse.json({ error: "Unknown authentication action." }, { status: 404 });
  } catch (error) {
    if (error instanceof Error && error.message === "AUTH_NOT_CONFIGURED") return unavailable();
    return NextResponse.json({ error: "Authentication service is temporarily unavailable." }, { status: 502 });
  }
}

export async function GET(request: NextRequest, context: { params: Promise<{ action: string }> }) {
  if (!url || !anonKey) return unavailable();
  const { action } = await context.params;
  if (action !== "me") return NextResponse.json({ error: "Unknown authentication action." }, { status: 404 });
  const token = request.cookies.get(accessCookie)?.value;
  if (!token) return NextResponse.json({ user: null });
  try {
    const upstream = await authRequest("user", undefined, token);
    if (upstream.ok) return NextResponse.json({ user: await upstream.json() });
    const refresh = request.cookies.get(refreshCookie)?.value;
    if (!refresh) { const response = NextResponse.json({ user: null }); clearTokens(response); return response; }
    const renewed = await authRequest("token?grant_type=refresh_token", { refresh_token: refresh });
    if (!renewed.ok) { const response = NextResponse.json({ user: null }); clearTokens(response); return response; }
    const data = await renewed.json();
    const response = NextResponse.json({ user: data.user ?? null });
    saveTokens(response, data);
    return response;
  } catch { return NextResponse.json({ error: "Unable to verify the current session." }, { status: 502 }); }
}