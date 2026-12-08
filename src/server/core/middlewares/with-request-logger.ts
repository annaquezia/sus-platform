import type { RouteHandler } from "@/server/core/http/route-handler";

/**
 * Route middleware that logs one line per request: method, path, status and
 * duration. Never logs bodies, cookies or tokens.
 */
export function withRequestLogger<TContext>(
  handler: RouteHandler<TContext>,
): RouteHandler<TContext> {
  return async (request, context) => {
    const startedAt = performance.now();
    const response = await handler(request, context);
    const elapsedMs = Math.round(performance.now() - startedAt);

    console.info(
      `[api] ${request.method} ${request.nextUrl.pathname} -> ${response.status} (${elapsedMs}ms)`,
    );
    return response;
  };
}
