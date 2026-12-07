import { NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function failureRedirect(request: NextRequest) {
  return NextResponse.redirect(new URL("/?authError=verification", request.url));
}

export async function GET(request: NextRequest) {
  if (!supabaseUrl || !anonKey) return failureRedirect(request);

  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");

  // This callback is intended for Supabase email-confirmation links.
  if (!tokenHash || type !== "signup") return failureRedirect(request);

  try {
    const upstream = await fetch(supabaseUrl.replace(/\\/$/, "") + "/auth/v1/verify", {
      method: "POST",
      headers: {
        apikey: anonKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ token_hash: tokenHash, type: "signup" }),
      cache: "no-store"
    });

    const data = await upstream.json();
    if (!upstream.ok || !data.access_token || !data.refresh_token) {
      return failureRedirect(request);
    }

    const response = NextResponse.redirect(new URL("/", request.url));
    const secure = process.env.NODE_ENV === "production";
    response.cookies.set("kivora_access_token", data.access_token, {
      httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: data.expires_in ?? 3600
    });
    response.cookies.set("kivora_refresh_token", data.refresh_token, {
      httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 2592000
    });
    return response;
  } catch {
    return failureRedirect(request);
  }
}
