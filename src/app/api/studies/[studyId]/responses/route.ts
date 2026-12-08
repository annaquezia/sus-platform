import {
  type ResponseListDto,
  responseDto,
} from "@/app/api/studies/[studyId]/responses/dtos/response.dto";
import { studyParamsDto } from "@/app/api/studies/dtos/study.dto";
import { ok } from "@/server/core/http/responses";
import { researcherRoute } from "@/server/core/http/routes";
import { parseParams } from "@/server/core/http/validation";
import { entitiesToDtos } from "@/server/core/utils/dto-utils";
import { getResponsesModule } from "@/server/modules/responses/responses.module";

/**
 * GET /api/studies/:studyId/responses — individual results, oldest first.
 */
export const GET = researcherRoute<
  RouteContext<"/api/studies/[studyId]/responses">
>(async (_request, { params, researcher }) => {
  const { studyId } = parseParams(await params, studyParamsDto);
  const { responses } = await getResponsesModule().listStudyResponses.execute({
    studyId,
    researcherId: researcher.id,
  });

  return ok<ResponseListDto>({
    data: entitiesToDtos(responses, responseDto),
    total: responses.length,
  });
});
