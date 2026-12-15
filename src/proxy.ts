import { getSessionCookie } from "better-auth/cookies";
import { NextRequest, NextResponse } from "next/server";

import { Path } from "./config";

/**
 * Optimistic redirect based on the cookie only; the `(app)` layout and tRPC
 * still validate the session itself.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = !!getSessionCookie(request);

  if (pathname === Path.LOGIN) {
    return hasSession
      ? NextResponse.redirect(new URL(Path.WORKOUT, request.url))
      : NextResponse.next();
  }

  if (!hasSession) {
    return NextResponse.redirect(new URL(Path.LOGIN, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|s/|serwist|_next/static|_next/image|~offline|manifest.webmanifest|icons/|icon|apple-icon|opengraph-image|twitter-image|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico)$).*)",
  ],
};
