import "server-only";
import { connection } from "next/server";
import type { RouteHandler } from "@/server/core/http/route-handler";
import {
  type AuthContext,
  withAuth,
} from "@/server/core/middlewares/with-auth";
import { withErrorHandler } from "@/server/core/middlewares/with-error-handler";
import { withRequestLogger } from "@/server/core/middlewares/with-request-logger";
import { withSameOrigin } from "@/server/core/middlewares/with-same-origin";

/**
 * Middlewares shared by every API route, outermost first:
 * request logger -> error handler -> same-origin check -> handler.
 */
function apiRoute<TContext>(
  handler: RouteHandler<TContext>,
): RouteHandler<TContext> {
  const pipeline = withRequestLogger(withErrorHandler(withSameOrigin(handler)));

  return async (request, context) => {
    // Every API route is answered at request time. Without this, Cache
    // Components would try to prerender GET handlers during `next build`.
    await connection();
    return pipeline(request, context);
  };
}

/**
 * Wraps a Route Handler that anyone may call (participant pages, sign-in).
 *
 * @example
 * export const GET = publicRoute<RouteContext<"/api/public/studies/[slug]">>(
 *   async (_request, { params }) => ok(await loadSomething(await params)),
 * );
 */
export function publicRoute<TContext extends object = object>(
  handler: RouteHandler<TContext>,
): RouteHandler<TContext> {
  return apiRoute(handler);
}

/**
 * Wraps a Route Handler of the researcher area. The handler only runs for a
 * valid session and receives the signed-in `researcher` in its context.
 *
 * @example
 * export const GET = researcherRoute(async (_request, { researcher }) =>
 *   ok(await listSomething(researcher.id)),
 * );
 */
export function researcherRoute<TContext extends object = object>(
  handler: RouteHandler<TContext & AuthContext>,
): RouteHandler<TContext> {
  return apiRoute(withAuth(handler));
}
