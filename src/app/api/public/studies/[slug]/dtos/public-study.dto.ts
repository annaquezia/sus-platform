import { z } from "zod";
import { StudyStatus } from "@/domain/enums/study-status.enum";

/**
 * Dynamic segment of the participant routes. Slugs are lower-case letters and
 * digits; anything else cannot be a study link and is answered with 404 (see
 * `parsePublicParams`).
 */
export const publicStudyParamsDto = z.object({
  slug: z.string().regex(/^[0-9a-z]{1,32}$/),
});

/**
 * What a participant may see of a study (FR-03): its presentation and whether
 * it still accepts responses. Nothing about the researcher or the results.
 */
export const publicStudyDto = z.object({
  title: z.string(),
  systemName: z.string(),
  description: z.string(),
  /** `OPEN` while collecting, `CLOSED` afterwards. Drafts are never public. */
  status: z.enum([StudyStatus.OPEN, StudyStatus.CLOSED]),
});
export type PublicStudyDto = z.output<typeof publicStudyDto>;
