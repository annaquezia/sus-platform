import { z } from "zod";
import { isoDateTime } from "@/app/api/dtos/shared.dto";

/**
 * Body of `POST /api/public/studies/:slug/responses`.
 *
 * `answers` is only checked to be a list here. Its content (exactly ten
 * integers from 1 to 5) is validated by the SUS core in `src/domain/sus.mts`,
 * which receives the values untouched: nothing is coerced on the way.
 */
export const submitResponseDto = z.strictObject({
  /** UUID generated once per attempt; resending it never duplicates a record. */
  submissionId: z.uuid("Identificador de envio inválido."),
  answers: z.array(
    z.unknown(),
    "Envie uma lista com exatamente dez respostas.",
  ),
});

/** What the client sends: the ten markings in questionnaire order. */
export interface SubmitResponseDto {
  submissionId: string;
  answers: number[];
}

/**
 * Confirmation shown to the participant after the response is stored (FR-05).
 * The score stays in the researcher area.
 */
export const responseReceiptDto = z.object({
  code: z.string(),
  createdAt: isoDateTime,
});
export type ResponseReceiptDto = z.output<typeof responseReceiptDto>;
