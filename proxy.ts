import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isAuthenticated = !!req.auth;

  const isAuthPage = pathname === "/login";

  // All public routes that don't need authentication
  const isPublicRoute =
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/seed") ||       // ✅ seed route public
    pathname.startsWith("/api/uploads") ||    // ✅ file downloads public
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/uploads");

  if (isPublicRoute) return NextResponse.next();

  if (isAuthPage) {
    if (isAuthenticated) return NextResponse.redirect(new URL("/dashboard", req.url));
    return NextResponse.next();
  }

  if (!isAuthenticated) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};