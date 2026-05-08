import { NextResponse } from "next/server";

const BASE_URL = process.env.API_URL ?? "http://localhost:8000";

// Routes that do NOT require authentication
const PUBLIC_ROUTES = ["/login", "/register"];

/** Decode JWT payload without verifying the signature. */
function parseJwtExpiry(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return typeof payload.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

function isExpired(token) {
  // Treat token as expired 30 s early so the proxy can refresh before the
  // page actually uses it.
  return parseJwtExpiry(token) < Date.now() + 30_000;
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get("access_token")?.value;
  const refreshToken = request.cookies.get("refresh_token")?.value;

  const isPublic = PUBLIC_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(r + "/"),
  );

  // Authenticated user on login/register or "/" → dashboard
  if (refreshToken && (isPublic || pathname === "/")) {
    return NextResponse.redirect(new URL("/issues", request.url));
  }

  // Public routes — no auth required
  if (isPublic) {
    return NextResponse.next();
  }

  // No refresh token → not logged in
  if (!refreshToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Access token is present and still valid → no action needed
  if (accessToken && !isExpired(accessToken)) {
    return NextResponse.next();
  }

  // ── Access token missing or expired: attempt silent refresh ──────────────
  let refreshRes;
  try {
    refreshRes = await fetch(`${BASE_URL}/api/v1/auth/refresh`, {
      method: "POST",
      headers: { Cookie: `refresh_token=${refreshToken}` },
      cache: "no-store",
    });
  } catch {
    // Network error — let the request through; the page will surface the error.
    return NextResponse.next();
  }

  if (!refreshRes.ok) {
    // Refresh failed (token revoked / expired) → clear cookies and redirect
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("access_token");
    response.cookies.delete("session_username");
    response.cookies.delete("refresh_token");
    return response;
  }

  const { access_token: newAccessToken } = await refreshRes.json();

  // The backend rotates the refresh token and returns it via Set-Cookie.
  const setCookieHeader = refreshRes.headers.get("set-cookie") ?? "";
  const newRefreshToken =
    setCookieHeader.match(/(?:^|,)\s*refresh_token=([^;,]+)/)?.[1] ??
    refreshToken; // fall back to the old value if the header is absent

  const isProduction = process.env.NODE_ENV === "production";

  const response = NextResponse.next();
  response.cookies.set("access_token", newAccessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 15,
  });
  response.cookies.set("refresh_token", newRefreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return response;
}

export const config = {
  // Run on all routes except Next.js internals and static files
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};
