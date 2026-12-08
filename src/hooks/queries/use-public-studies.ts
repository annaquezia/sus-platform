"use client";

import { useQuery } from "@tanstack/react-query";
import { publicStudyKeys } from "@/lib/query-keys";
import { getPublicStudy } from "@/services/api";

/** Presentation of a published study (`GET /api/public/studies/:slug`). */
export function usePublicStudy(slug: string) {
  return useQuery({
    queryKey: publicStudyKeys.detail(slug),
    queryFn: () => getPublicStudy(slug),
  });
}
