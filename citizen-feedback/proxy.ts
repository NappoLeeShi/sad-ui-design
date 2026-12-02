import { NextResponse, type NextRequest } from "next/server";

import { canRoleAccessPath, roleHome } from "@/lib/auth/routes";
import {
  decodeMockSessionCookie,
  MOCK_SESSION_COOKIE,
} from "@/lib/mock/session-cookie";

const LOGIN_PATH = "/login";

/**
 * Centralised mock authentication and role guard. Every application route
 * except `/login` requires a mock session cookie, and each role prefix is
 * restricted to the matching role. The cookie is a routing hint, not a
 * security boundary.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = decodeMockSessionCookie(
    request.cookies.get(MOCK_SESSION_COOKIE)?.value,
  );
  const isLoginRoute =
    pathname === LOGIN_PATH || pathname === `${LOGIN_PATH}/`;

  if (isLoginRoute) {
    if (session) {
      return NextResponse.redirect(
        new URL(roleHome(session.role), request.url),
      );
    }
    return NextResponse.next();
  }

  if (!session) {
    const loginUrl = new URL(LOGIN_PATH, request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (!canRoleAccessPath(session.role, pathname)) {
    return NextResponse.redirect(
      new URL(roleHome(session.role), request.url),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Skip Next.js assets and static files. Page data requests keep their
     * page path, so they still pass through the guard.
     */
    "/((?!_next/|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|map|txt|xml|webmanifest|woff|woff2)$).*)",
  ],
};
