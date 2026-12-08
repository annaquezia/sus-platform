import { ForbiddenError } from "@/server/core/errors/app-error";
import { ErrorCode } from "@/server/core/errors/error-code";
import type { RouteHandler } from "@/server/core/http/route-handler";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/** `none` is a request the user started themselves (address bar, bookmark). */
const TRUSTED_FETCH_SITES = new Set(["same-origin", "none"]);

/**
 * Route middleware that refuses state-changing requests started by another
 * site (CSRF), such as a hidden form that signs the visitor in to someone
 * else's account.
 *
 * Browsers label every request with `Sec-Fetch-Site`, and page scripts cannot
 * forge it. Clients that do not send the header (curl, other servers) are not
 * a browser being tricked, so they pass; for older browsers the session
 * cookie's `SameSite=Lax` remains the protection.
 */
export function withSameOrigin<TContext>(
  handler: RouteHandler<TContext>,
): RouteHandler<TContext> {
  return async (request, context) => {
    const fetchSite = request.headers.get("sec-fetch-site");

    if (
      !SAFE_METHODS.has(request.method) &&
      fetchSite !== null &&
      !TRUSTED_FETCH_SITES.has(fetchSite)
    ) {
      throw new ForbiddenError(
        "Requisição originada em outro site não é permitida.",
        ErrorCode.CROSS_SITE_REQUEST,
      );
    }

    return handler(request, context);
  };
}
