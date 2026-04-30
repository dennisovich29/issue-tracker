import { NextResponse } from "next/server";

// Routes that do NOT require authentication
const PUBLIC_ROUTES = ["/login", "/register"];

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get("access_token")?.value;

  const isPublic = PUBLIC_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(r + "/"),
  );

  // Unauthenticated user trying to access a protected route → /login
  if (!isPublic && !accessToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Authenticated user on login/register or "/" → dashboard
  if (accessToken && (isPublic || pathname === "/")) {
    return NextResponse.redirect(new URL("/issues", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Run on all routes except Next.js internals and static files
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};
