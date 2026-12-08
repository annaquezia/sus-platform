"use client";

import { useQuery } from "@tanstack/react-query";
import { studyKeys } from "@/lib/query-keys";
import { getStudyResults, listStudyResponses } from "@/services/api";

/*
 * Results grow while a study is open, so both queries refresh when the
 * researcher comes back to the tab.
 */

/** Aggregated results (`GET /api/studies/:studyId/results`). */
export function useStudyResults(studyId: string) {
  return useQuery({
    queryKey: studyKeys.results(studyId),
    queryFn: () => getStudyResults(studyId),
    refetchOnWindowFocus: true,
  });
}

/** Individual results (`GET /api/studies/:studyId/responses`). */
export function useStudyResponses(studyId: string) {
  return useQuery({
    queryKey: studyKeys.responses(studyId),
    queryFn: () => listStudyResponses(studyId),
    refetchOnWindowFocus: true,
  });
}
