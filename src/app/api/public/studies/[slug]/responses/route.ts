import { publicStudyParamsDto } from "@/app/api/public/studies/[slug]/dtos/public-study.dto";
import {
  responseReceiptDto,
  submitResponseDto,
} from "@/app/api/public/studies/[slug]/responses/dtos/submit-response.dto";
import { created, ok } from "@/server/core/http/responses";
import { publicRoute } from "@/server/core/http/routes";
import { parseBody, parsePublicParams } from "@/server/core/http/validation";
import { entityToDto } from "@/server/core/utils/dto-utils";
import { getResponsesModule } from "@/server/modules/responses/responses.module";

/**
 * POST /api/public/studies/:slug/responses — a participant submits the
 * questionnaire. No authentication.
 *
 * Answers 201 when the response is stored and 200 when the same
 * `submissionId` had already been stored (safe to retry).
 */
export const POST = publicRoute<
  RouteContext<"/api/public/studies/[slug]/responses">
>(async (request, { params }) => {
  const { slug } = parsePublicParams(
    await params,
    publicStudyParamsDto,
    "Estudo não encontrado.",
  );
  const dto = await parseBody(request, submitResponseDto);
  const { response, created: wasCreated } =
    await getResponsesModule().submitResponse.execute({
      publicSlug: slug,
      submissionId: dto.submissionId,
      answers: dto.answers,
    });

  const receipt = entityToDto(response, responseReceiptDto);
  return wasCreated ? created(receipt) : ok(receipt);
});
