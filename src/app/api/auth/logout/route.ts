import { noContent } from "@/server/core/http/responses";
import { publicRoute } from "@/server/core/http/routes";
import {
  clearSessionCookie,
  readSessionToken,
} from "@/server/core/http/session-cookie";
import { getAuthModule } from "@/server/modules/auth/auth.module";

/**
 * POST /api/auth/logout — ends the session and expires the cookie.
 * Public on purpose: logging out must work even with a stale cookie.
 */
export const POST = publicRoute(async (request) => {
  const token = readSessionToken(request);
  if (token) {
    await getAuthModule().logout.execute(token);
  }

  const response = noContent();
  clearSessionCookie(response);
  return response;
});
