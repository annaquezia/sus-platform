import { unstable_rethrow } from "next/navigation";
import { toErrorResponse } from "@/server/core/http/error-response";
import type { RouteHandler } from "@/server/core/http/route-handler";

/**
 * Route middleware that turns anything thrown by the handler into the
 * normalized error body, so handlers and use cases can simply `throw`.
 */
export function withErrorHandler<TContext>(
  handler: RouteHandler<TContext>,
): RouteHandler<TContext> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      // Framework control-flow errors (redirect, notFound, prerender bailouts)
      // must reach Next.js untouched.
      unstable_rethrow(error);
      return toErrorResponse(error, request);
    }
  };
}
