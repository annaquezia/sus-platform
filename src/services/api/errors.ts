import type { ApiErrorCode, ErrorDetail } from "@/types/common";

/** `NETWORK_ERROR` is raised on the client when the API cannot be reached. */
export type ApiRequestErrorCode = ApiErrorCode | "NETWORK_ERROR";

/**
 * Thrown by every function of `@/services/api` when a call fails. It carries
 * the API's normalized error, so screens can show `message` as is, branch on
 * `code` and attach `details` to form fields.
 */
export class ApiRequestError extends Error {
  override readonly name = "ApiRequestError";

  constructor(
    message: string,
    /** HTTP status, or 0 when no response arrived. */
    readonly statusCode: number,
    readonly code: ApiRequestErrorCode,
    readonly details: readonly ErrorDetail[] = [],
  ) {
    super(message);
  }

  /** Validation message for one field (e.g. `"title"`), if the API sent one. */
  fieldError(path: string): string | undefined {
    return this.details.find((detail) => detail.path === path)?.message;
  }
}

/** True when the API rejected the call for lack of a valid session. */
export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiRequestError && error.statusCode === 401;
}

/** Validation message of one form field, when the error came from the API. */
export function fieldError(error: unknown, path: string): string | undefined {
  return error instanceof ApiRequestError ? error.fieldError(path) : undefined;
}

/** Message to show for any error caught around an API call. */
export function errorMessage(error: unknown): string {
  return error instanceof ApiRequestError
    ? error.message
    : "Ocorreu um erro inesperado. Tente novamente.";
}
