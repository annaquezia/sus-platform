import { studyParamsDto } from "@/app/api/studies/dtos/study.dto";
import { researcherRoute } from "@/server/core/http/routes";
import { parseParams } from "@/server/core/http/validation";
import { getResponsesModule } from "@/server/modules/responses/responses.module";
import { createStudyWorkbook } from "@/server/modules/responses/study-workbook";

export const GET = researcherRoute<
  RouteContext<"/api/studies/[studyId]/export/workbook">
>(async (_request, { params, researcher }) => {
  const { studyId } = parseParams(await params, studyParamsDto);
  const { study, responses } =
    await getResponsesModule().listStudyResponses.execute({
      studyId,
      researcherId: researcher.id,
    });
  const workbook = createStudyWorkbook(study, responses);
  const content = await workbook.xlsx.writeBuffer();
  const filename = `sus-${study.publicSlug ?? study.id}-resultados.xlsx`;

  return new Response(new Uint8Array(content), {
    headers: {
      "Cache-Control": "no-store",
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
});
