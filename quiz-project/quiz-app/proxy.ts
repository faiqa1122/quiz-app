import { NextRequest, NextResponse } from "next/server";

/**
 * First security layer: protected pages require a login cookie.
 * This is a quick check; the final checks are on each page and in NestJS guards.
 */
export function proxy(req: NextRequest) {
  const hasSession = req.cookies.has("session");
  if (!hasSession) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/teacher/:path*", "/quizzes/:path*"],
};
