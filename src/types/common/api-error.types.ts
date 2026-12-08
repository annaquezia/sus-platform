/**
 * Error contract of the API, mirrored from the server so both sides agree.
 * Type-only: nothing from `src/server` reaches the browser bundle.
 */

export type { ErrorDetail } from "@/server/core/errors/app-error";
export type { ErrorCode as ApiErrorCode } from "@/server/core/errors/error-code";
export type { ApiErrorBody } from "@/server/core/http/error-response";
