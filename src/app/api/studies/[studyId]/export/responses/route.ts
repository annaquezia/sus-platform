import {
  exportFilename,
  RESPONSES_CSV_HEADER,
  toResponsesCsvRow,
} from "@/app/api/studies/[studyId]/export/dtos/export.dto";
import { studyParamsDto } from "@/app/api/studies/dtos/study.dto";
import { csvFile } from "@/server/core/http/responses";
import { researcherRoute } from "@/server/core/http/routes";
import { parseParams } from "@/server/core/http/validation";
import { toCsv } from "@/server/core/utils/csv";
import { getResponsesModule } from "@/server/modules/responses/responses.module";

/**
 * GET /api/studies/:studyId/export/responses — individual results as CSV:
 * code, ten markings and score, one line per response.
 */
export const GET = researcherRoute<
  RouteContext<"/api/studies/[studyId]/export/responses">
>(async (_request, { params, researcher }) => {
  const { studyId } = parseParams(await params, studyParamsDto);
  const { study, responses } =
    await getResponsesModule().listStudyResponses.execute({
      studyId,
      researcherId: researcher.id,
    });

  return csvFile(
    exportFilename(study, "respostas"),
    toCsv(RESPONSES_CSV_HEADER, responses.map(toResponsesCsvRow)),
  );
});
