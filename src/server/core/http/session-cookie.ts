import type { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/config/auth";

/**
 * `Secure` is derived from the incoming request instead of NODE_ENV: behind a
 * TLS-terminating proxy the app itself speaks HTTP, and a production build
 * served on http://localhost must still be able to log in.
 *
 * For that to work in production the reverse proxy must forward
 * `X-Forwarded-Proto: https`; without it the cookie is issued without `Secure`.
 */
function isHttps(request: NextRequest): boolean {
  const forwardedProtocol = request.headers.get("x-forwarded-proto");
  if (forwardedProtocol) {
    return forwardedProtocol.split(",")[0]?.trim().toLowerCase() === "https";
  }
  return request.nextUrl.protocol === "https:";
}

/** Reads the session token sent by the browser, if any. */
export function readSessionToken(request: NextRequest): string | null {
  return request.cookies.get(SESSION_COOKIE)?.value ?? null;
}

/** Attaches the session cookie to a response (login). */
export function setSessionCookie(
  request: NextRequest,
  response: NextResponse,
  session: { token: string; expiresAt: Date },
): void {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: session.token,
    httpOnly: true,
    secure: isHttps(request),
    sameSite: "lax",
    path: "/",
    expires: session.expiresAt,
  });
}

/** Expires the session cookie (logout, or a token the server rejected). */
export function clearSessionCookie(response: NextResponse): void {
  response.cookies.delete(SESSION_COOKIE);
}
