import { studyDto, studyParamsDto } from "@/app/api/studies/dtos/study.dto";
import { ok } from "@/server/core/http/responses";
import { researcherRoute } from "@/server/core/http/routes";
import { parseParams } from "@/server/core/http/validation";
import { entityToDto } from "@/server/core/utils/dto-utils";
import { getStudiesModule } from "@/server/modules/studies/studies.module";

/**
 * POST /api/studies/:studyId/close — stops the collection, keeping the
 * responses already stored.
 */
export const POST = researcherRoute<
  RouteContext<"/api/studies/[studyId]/close">
>(async (_request, { params, researcher }) => {
  const { studyId } = parseParams(await params, studyParamsDto);
  const study = await getStudiesModule().closeStudy.execute({
    studyId,
    researcherId: researcher.id,
  });

  return ok(entityToDto(study, studyDto));
});
