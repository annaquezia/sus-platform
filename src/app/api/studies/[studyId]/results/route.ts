import { studyResultsDto } from "@/app/api/studies/[studyId]/results/dtos/results.dto";
import { studyParamsDto } from "@/app/api/studies/dtos/study.dto";
import { ok } from "@/server/core/http/responses";
import { researcherRoute } from "@/server/core/http/routes";
import { parseParams } from "@/server/core/http/validation";
import { entityToDto } from "@/server/core/utils/dto-utils";
import { getResponsesModule } from "@/server/modules/responses/responses.module";

/**
 * GET /api/studies/:studyId/results — total, mean, minimum and maximum score.
 */
export const GET = researcherRoute<
  RouteContext<"/api/studies/[studyId]/results">
>(async (_request, { params, researcher }) => {
  const { studyId } = parseParams(await params, studyParamsDto);
  const { summary } = await getResponsesModule().getStudyResults.execute({
    studyId,
    researcherId: researcher.id,
  });

  return ok(entityToDto(summary, studyResultsDto));
});
