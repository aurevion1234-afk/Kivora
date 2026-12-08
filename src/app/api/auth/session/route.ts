import { NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function POST(request: NextRequest) {
  if (!supabaseUrl || !anonKey) {
    return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 });
  }

  // Only accept same-origin browser requests.
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const body = await request.json().catch(() => null) as {
    access_token?: unknown;
    refresh_token?: unknown;
  } | null;
  const accessToken = typeof body?.access_token === "string" ? body.access_token : "";
  const refreshToken = typeof body?.refresh_token === "string" ? body.refresh_token : "";
  if (!accessToken || !refreshToken) {
    return NextResponse.json({ error: "The confirmation session is incomplete. Request a fresh email." }, { status: 400 });
  }

  try {
    const verified = await fetch(supabaseUrl.replace(/\/$/, "") + "/auth/v1/user", {
      headers: { apikey: anonKey, Authorization: "Bearer " + accessToken },
      cache: "no-store"
    });
    if (!verified.ok) {
      return NextResponse.json({ error: "Supabase did not accept the confirmation session. Request a fresh email." }, { status: 401 });
    }

    const response = NextResponse.json({ ok: true });
    const secure = process.env.NODE_ENV === "production";
    response.cookies.set("kivora_access_token", accessToken, {
      httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 3600
    });
    response.cookies.set("kivora_refresh_token", refreshToken, {
      httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 2592000
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Unable to complete email confirmation right now." }, { status: 502 });
  }
}
