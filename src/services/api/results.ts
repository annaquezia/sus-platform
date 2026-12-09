import type { StudyResponseList, StudyResults } from "@/types/results";
import { apiRequest } from "./request";

function studyPath(studyId: string): string {
  return `/studies/${encodeURIComponent(studyId)}`;
}

/** GET /api/studies/:studyId/results — total, mean, minimum and maximum. */
export function getStudyResults(studyId: string): Promise<StudyResults> {
  return apiRequest<StudyResults>(`${studyPath(studyId)}/results`);
}

/** GET /api/studies/:studyId/responses — individual results. */
export function listStudyResponses(
  studyId: string,
): Promise<StudyResponseList> {
  return apiRequest<StudyResponseList>(`${studyPath(studyId)}/responses`);
}

/**
 * URLs of the results downloads (FR-08). Use them as the `href` of a plain
 * `<a download>`: the browser sends the session cookie and saves the file.
 */
export const exportUrls = {
  workbook: (studyId: string) => `/api${studyPath(studyId)}/export/workbook`,
  /** GET /api/studies/:studyId/export/responses */
  responses: (studyId: string) => `/api${studyPath(studyId)}/export/responses`,
  /** GET /api/studies/:studyId/export/summary */
  summary: (studyId: string) => `/api${studyPath(studyId)}/export/summary`,
} as const;
