"use client";

import { useQuery } from "@tanstack/react-query";
import { authKeys } from "@/lib/query-keys";
import { getMe } from "@/services/api";

/** The signed-in researcher (`GET /api/auth/me`). */
export function useMe() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: getMe,
    staleTime: 5 * 60 * 1000,
  });
}
