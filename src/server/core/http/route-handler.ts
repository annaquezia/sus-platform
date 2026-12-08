import type { NextRequest } from "next/server";

/**
 * A Next.js Route Handler. `TContext` is what Next passes as second argument
 * (`{ params }`), possibly enriched by route middlewares such as `withAuth`.
 */
export type RouteHandler<TContext> = (
  request: NextRequest,
  context: TContext,
) => Promise<Response>;
