"use client";

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import type { ReactNode } from "react";
import { LOGIN_PATH, RESEARCHER_HOME } from "@/lib/config/auth";
import { ApiRequestError, isUnauthorizedError } from "@/services/api";

let redirecting = false;

/**
 * When a call from the researcher area comes back 401 the session is gone:
 * send the researcher to the login page and bring them back afterwards. The
 * API has already expired the cookie, so the proxy will not bounce them.
 */
function handleUnauthorized(error: unknown) {
  if (typeof window === "undefined" || redirecting) return;
  if (!isUnauthorizedError(error)) return;

  const { pathname } = window.location;
  if (!pathname.startsWith(RESEARCHER_HOME)) return;

  redirecting = true;
  window.location.assign(
    `${LOGIN_PATH}?redirect=${encodeURIComponent(pathname)}`,
  );
}

/** Retry once, and only failures a retry can fix (network or server side). */
function shouldRetry(failureCount: number, error: unknown): boolean {
  const isClientError =
    error instanceof ApiRequestError &&
    error.statusCode >= 400 &&
    error.statusCode < 500;

  return !isClientError && failureCount < 1;
}

function makeQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({ onError: handleUnauthorized }),
    mutationCache: new MutationCache({ onError: handleUnauthorized }),
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
        retry: shouldRetry,
        refetchOnWindowFocus: false,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/** One client per server render, a single shared one in the browser. */
function getQueryClient() {
  if (typeof window === "undefined") return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}

export function QueryProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      {children}
    </QueryClientProvider>
  );
}
