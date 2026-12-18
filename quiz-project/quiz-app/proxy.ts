import { NextRequest, NextResponse } from "next/server";

/**
 * Pehli layer (darwaza): bina login cookie ke protected pages nahi khulte.
 * Ye sirf jaldi wala check hai. Asli check har page mein aur NestJS ke guards mein hota hai.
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
