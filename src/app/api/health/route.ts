import { ok } from "@/server/core/http/responses";
import { publicRoute } from "@/server/core/http/routes";

/** GET /api/health — liveness probe. */
export const GET = publicRoute(async () =>
  ok({ status: "ok", timestamp: new Date().toISOString() }),
);
