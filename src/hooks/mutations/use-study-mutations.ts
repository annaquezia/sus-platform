"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { publicStudyKeys, studyKeys } from "@/lib/query-keys";
import {
  ApiRequestError,
  closeStudy,
  createStudy,
  publishStudy,
  updateStudy,
} from "@/services/api";
import type {
  CreateStudyRequest,
  Study,
  UpdateStudyRequest,
} from "@/types/studies";

/**
 * Every write returns the fresh study: store it and mark the views derived
 * from it as stale, so no screen keeps showing the previous state.
 */
function useStudyCacheSync() {
  const queryClient = useQueryClient();

  return async (study: Study) => {
    const detailKey = studyKeys.detail(study.id);

    // A refetch still in flight would overwrite the fresh study when it lands.
    await queryClient.cancelQueries({ queryKey: detailKey, exact: true });
    queryClient.setQueryData(detailKey, study);
    queryClient.invalidateQueries({ queryKey: studyKeys.list });
    // The participant page of this study, if this browser has it cached.
    queryClient.invalidateQueries({ queryKey: publicStudyKeys.all });
  };
}

/**
 * A 409 means the study changed somewhere else (another tab, a colleague):
 * reload it so the screen stops offering an action that no longer applies.
 */
function useStudyConflictRefresh(studyId: string) {
  const queryClient = useQueryClient();

  return (error: unknown) => {
    if (error instanceof ApiRequestError && error.statusCode === 409) {
      queryClient.invalidateQueries({ queryKey: studyKeys.detail(studyId) });
      queryClient.invalidateQueries({ queryKey: studyKeys.list });
    }
  };
}

/** Saves a new draft (`POST /api/studies`). */
export function useCreateStudy() {
  const syncStudy = useStudyCacheSync();

  return useMutation({
    mutationFn: (data: CreateStudyRequest) => createStudy(data),
    onSuccess: syncStudy,
  });
}

/** Edits a draft (`PATCH /api/studies/:studyId`). */
export function useUpdateStudy(studyId: string) {
  const syncStudy = useStudyCacheSync();
  const refreshOnConflict = useStudyConflictRefresh(studyId);

  return useMutation({
    mutationFn: (data: UpdateStudyRequest) => updateStudy(studyId, data),
    onSuccess: syncStudy,
    onError: refreshOnConflict,
  });
}

/** Opens the study for responses (`POST /api/studies/:studyId/publish`). */
export function usePublishStudy(studyId: string) {
  const syncStudy = useStudyCacheSync();
  const refreshOnConflict = useStudyConflictRefresh(studyId);

  return useMutation({
    mutationFn: () => publishStudy(studyId),
    onSuccess: syncStudy,
    onError: refreshOnConflict,
  });
}

/** Stops the collection (`POST /api/studies/:studyId/close`). */
export function useCloseStudy(studyId: string) {
  const syncStudy = useStudyCacheSync();
  const refreshOnConflict = useStudyConflictRefresh(studyId);

  return useMutation({
    mutationFn: () => closeStudy(studyId),
    onSuccess: syncStudy,
    onError: refreshOnConflict,
  });
}
