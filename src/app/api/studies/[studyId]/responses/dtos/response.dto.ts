import { z } from "zod";
import { isoDateTime } from "@/app/api/dtos/shared.dto";

/**
 * One individual result (FR-07). Identified only by the code of the
 * submission: no participant data exists to be exposed (NFR-05).
 */
export const responseDto = z.object({
  code: z.string(),
  /** The ten markings, from 1 to 5, in questionnaire order. */
  answers: z.array(z.number()),
  /** 0 to 100 SUS points, in steps of 2.5. Not a percentage. */
  score: z.number(),
  createdAt: isoDateTime,
});
export type ResponseDto = z.output<typeof responseDto>;

/** Response of `GET /api/studies/:studyId/responses`. */
export interface ResponseListDto {
  data: ResponseDto[];
  total: number;
}
