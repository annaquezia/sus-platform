import { type NextRequest, NextResponse } from "next/server";
import {
  AUTH_PATHS,
  LOGIN_PATH,
  RESEARCHER_HOME,
  SESSION_COOKIE,
} from "@/lib/config/auth";

/**
 * Proxy — the file Next.js 16 uses for what used to be `middleware.ts`.
 *
 * It runs before a page is rendered and only makes optimistic decisions from
 * the presence of the session cookie:
 *
 * - signed-out visitors of the researcher area go to the login page;
 * - signed-in researchers skip the login and register pages.
 *
 * It is a navigation convenience, not the security boundary: every API route
 * of the researcher area validates the session against the database in the
 * `withAuth` route middleware (`src/server/core/middlewares/with-auth.ts`).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  if (AUTH_PATHS.some((path) => path === pathname)) {
    return hasSession
      ? NextResponse.redirect(new URL(RESEARCHER_HOME, request.url))
      : NextResponse.next();
  }

  if (!hasSession) {
    const loginUrl = new URL(LOGIN_PATH, request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Must be literal strings: Next.js reads the matcher at build time.
  matcher: ["/login", "/register", "/studies/:path*"],
};
