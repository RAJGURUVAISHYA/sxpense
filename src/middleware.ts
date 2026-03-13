import { NextRequest, NextResponse } from "next/server";

// const PUBLIC_ROUTES = ["/", "/home", "/login", "/signup", "/forgot-password", "/reset-password"];
// const AUTH_ROUTES = ["/login", "/signup"];
// const PROTECTED_PREFIX = ["/dashboard", "/personal", "/groups", "/reports", "/settings"];

export function middleware(request: NextRequest) {
  // const { pathname } = request.nextUrl;

  // // Check if this is an Appwrite session cookie
  // const sessionCookie =
  //   request.cookies.get("a_session_" + process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID) ??
  //   request.cookies.get("a_session_legacy_" + process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID);

  // const isLoggedIn = !!sessionCookie;

  // const isProtected = PROTECTED_PREFIX.some((p) => pathname.startsWith(p));
  // const isAuthRoute = AUTH_ROUTES.includes(pathname);

  // // Redirect to login if accessing protected route without session
  // if (isProtected && !isLoggedIn) {
  //   return NextResponse.redirect(new URL("/login", request.url));
  // }

  // // Redirect to dashboard if already logged in and visiting auth page
  // if (isAuthRoute && isLoggedIn) {
  //   return NextResponse.redirect(new URL("/dashboard", request.url));
  // }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api).*)",
  ],
};
