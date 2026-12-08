import { z } from "zod";

/**
 * Aggregated results of a study (FR-07, BR-05). With no responses, `total` is
 * 0 and the three metrics are `null` ("indisponível" in the UI).
 */
export const studyResultsDto = z.object({
  total: z.number(),
  /** Mean SUS score, already rounded to two decimal places. */
  mean: z.number().nullable(),
  min: z.number().nullable(),
  max: z.number().nullable(),
});
export type StudyResultsDto = z.output<typeof studyResultsDto>;
