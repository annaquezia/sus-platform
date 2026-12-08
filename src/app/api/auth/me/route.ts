import { researcherDto } from "@/app/api/auth/dtos/auth.dto";
import { ok } from "@/server/core/http/responses";
import { researcherRoute } from "@/server/core/http/routes";
import { entityToDto } from "@/server/core/utils/dto-utils";

/** GET /api/auth/me — the signed-in researcher. */
export const GET = researcherRoute(async (_request, { researcher }) =>
  ok(entityToDto(researcher, researcherDto)),
);
