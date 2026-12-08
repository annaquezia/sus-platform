import { studyDto, studyParamsDto } from "@/app/api/studies/dtos/study.dto";
import { ok } from "@/server/core/http/responses";
import { researcherRoute } from "@/server/core/http/routes";
import { parseParams } from "@/server/core/http/validation";
import { entityToDto } from "@/server/core/utils/dto-utils";
import { getStudiesModule } from "@/server/modules/studies/studies.module";

/**
 * POST /api/studies/:studyId/publish — opens a draft for responses and
 * assigns its public link.
 */
export const POST = researcherRoute<
  RouteContext<"/api/studies/[studyId]/publish">
>(async (_request, { params, researcher }) => {
  const { studyId } = parseParams(await params, studyParamsDto);
  const study = await getStudiesModule().publishStudy.execute({
    studyId,
    researcherId: researcher.id,
  });

  return ok(entityToDto(study, studyDto));
});
