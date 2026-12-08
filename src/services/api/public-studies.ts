import type {
  PublicStudy,
  ResponseReceipt,
  SubmitResponseRequest,
} from "@/types/public-studies";
import { apiRequest } from "./request";

function publicStudyPath(slug: string): string {
  return `/public/studies/${encodeURIComponent(slug)}`;
}

/** GET /api/public/studies/:slug — no session needed. */
export function getPublicStudy(slug: string): Promise<PublicStudy> {
  return apiRequest<PublicStudy>(publicStudyPath(slug));
}

/**
 * POST /api/public/studies/:slug/responses — no session needed.
 * Safe to retry with the same `submissionId`: the API stores it only once.
 */
export function submitResponse(
  slug: string,
  data: SubmitResponseRequest,
): Promise<ResponseReceipt> {
  return apiRequest<ResponseReceipt>(`${publicStudyPath(slug)}/responses`, {
    method: "POST",
    body: data,
  });
}
