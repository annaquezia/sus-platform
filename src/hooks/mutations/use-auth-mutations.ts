"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authKeys } from "@/lib/query-keys";
import { login, logout, register } from "@/services/api";
import type { LoginRequest, RegisterRequest } from "@/types/auth";

/**
 * Signs in (`POST /api/auth/login`). The API sets the session cookie; the
 * returned researcher is stored as the current user.
 */
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LoginRequest) => login(data),
    onSuccess: (researcher) => {
      queryClient.setQueryData(authKeys.me, researcher);
    },
  });
}

/**
 * Creates an account (`POST /api/auth/register`). It does not sign in: call
 * `useLogin` next with the same credentials.
 */
export function useRegister() {
  return useMutation({
    mutationFn: (data: RegisterRequest) => register(data),
  });
}

/**
 * Signs out (`POST /api/auth/logout`).
 *
 * On success, leave the researcher area with a full page navigation
 * (`window.location.assign`): it discards every cached query of the session.
 * Clearing the cache here instead would make the mounted queries refetch,
 * get a 401 and race the caller's navigation with a redirect to the login.
 */
export function useLogout() {
  return useMutation({
    mutationFn: () => logout(),
  });
}
