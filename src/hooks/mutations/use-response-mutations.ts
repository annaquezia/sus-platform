"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { studyKeys } from "@/lib/query-keys";
import { submitResponse } from "@/services/api";
import type { SubmitResponseRequest } from "@/types/public-studies";

/**
 * Sends the questionnaire (`POST /api/public/studies/:slug/responses`).
 *
 * Keep the same `submissionId` for every retry of one attempt: the API stores
 * a submission only once, so a retry after a network failure is safe.
 */
export function useSubmitResponse(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SubmitResponseRequest) => submitResponse(slug, data),
    onSuccess: () => {
      // A researcher trying the link in the same browser sees the new count.
      queryClient.invalidateQueries({ queryKey: studyKeys.all });
    },
  });
}
