import { NextRequest, NextResponse } from "next/server";

const allowedOrigins = new Set([
  "https://localhost",
  "http://localhost",
  "capacitor://localhost",
  "https://kivora-kavyas-projects-0c497e61.vercel.app"
]);

export function middleware(request: NextRequest) {
  const origin = request.headers.get("origin") || "";
  const allowed = allowedOrigins.has(origin);
  if (request.method === "OPTIONS" && request.nextUrl.pathname.startsWith("/api/")) {
    const response = new NextResponse(null, { status: 204 });
    if (allowed) {
      response.headers.set("Access-Control-Allow-Origin", origin);
      response.headers.set("Access-Control-Allow-Credentials", "true");
      response.headers.set("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
      response.headers.set("Access-Control-Allow-Headers", "Content-Type,Authorization");
      response.headers.set("Vary", "Origin");
    }
    return response;
  }
  const response = NextResponse.next();
  if (allowed && request.nextUrl.pathname.startsWith("/api/")) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Credentials", "true");
    response.headers.set("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    response.headers.set("Access-Control-Allow-Headers", "Content-Type,Authorization");
    response.headers.set("Vary", "Origin");
  }
  return response;
}

export const config = { matcher: ["/api/:path*"] };
