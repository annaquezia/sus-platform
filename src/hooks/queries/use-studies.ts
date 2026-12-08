"use client";

import { useQuery } from "@tanstack/react-query";
import { studyKeys } from "@/lib/query-keys";
import { getStudy, listStudies } from "@/services/api";

/*
 * Studies change because of other people (participants answering), so these
 * queries refresh when the researcher comes back to the tab.
 */

/** Studies of the signed-in researcher (`GET /api/studies`). */
export function useStudies() {
  return useQuery({
    queryKey: studyKeys.list,
    queryFn: listStudies,
    refetchOnWindowFocus: true,
  });
}

/** One study (`GET /api/studies/:studyId`). */
export function useStudy(studyId: string) {
  return useQuery({
    queryKey: studyKeys.detail(studyId),
    queryFn: () => getStudy(studyId),
    refetchOnWindowFocus: true,
  });
}
