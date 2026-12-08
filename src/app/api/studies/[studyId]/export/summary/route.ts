import {
  exportFilename,
  SUMMARY_CSV_HEADER,
  toSummaryCsvRow,
} from "@/app/api/studies/[studyId]/export/dtos/export.dto";
import { studyParamsDto } from "@/app/api/studies/dtos/study.dto";
import { csvFile } from "@/server/core/http/responses";
import { researcherRoute } from "@/server/core/http/routes";
import { parseParams } from "@/server/core/http/validation";
import { toCsv } from "@/server/core/utils/csv";
import { getResponsesModule } from "@/server/modules/responses/responses.module";

/**
 * GET /api/studies/:studyId/export/summary — aggregated results as CSV:
 * a single line with total, mean, minimum and maximum.
 */
export const GET = researcherRoute<
  RouteContext<"/api/studies/[studyId]/export/summary">
>(async (_request, { params, researcher }) => {
  const { studyId } = parseParams(await params, studyParamsDto);
  const { study, summary } = await getResponsesModule().getStudyResults.execute(
    { studyId, researcherId: researcher.id },
  );

  return csvFile(
    exportFilename(study, "resumo"),
    toCsv(SUMMARY_CSV_HEADER, [toSummaryCsvRow(summary)]),
  );
});
