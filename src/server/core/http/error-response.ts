import { type NextRequest, NextResponse } from "next/server";
import {
  AppError,
  ConflictError,
  type ErrorDetail,
  ForbiddenError,
  NotFoundError,
  PayloadTooLargeError,
  UnauthorizedError,
  UnsupportedMediaTypeError,
  ValidationError,
} from "@/server/core/errors/app-error";
import { ErrorCode } from "@/server/core/errors/error-code";
import { toLoggable } from "@/server/core/utils/loggable-error";

/** Shape of every error returned by the API. */
export interface ApiErrorBody {
  statusCode: number;
  /** Error class, e.g. `ValidationError`. */
  error: string;
  /** Message in Portuguese, safe to show to the user. */
  message: string;
  code: ErrorCode;
  /** Present on validation errors: one entry per problem found. */
  details?: readonly ErrorDetail[];
  path: string;
  method: string;
  timestamp: string;
}

function statusFor(error: AppError): number {
  if (error instanceof ValidationError) return 400;
  if (error instanceof UnauthorizedError) return 401;
  if (error instanceof ForbiddenError) return 403;
  if (error instanceof NotFoundError) return 404;
  if (error instanceof ConflictError) return 409;
  if (error instanceof PayloadTooLargeError) return 413;
  if (error instanceof UnsupportedMediaTypeError) return 415;
  return 500;
}

function errorResponse(
  request: NextRequest,
  fields: Pick<
    ApiErrorBody,
    "statusCode" | "error" | "message" | "code" | "details"
  >,
): NextResponse<ApiErrorBody> {
  const body: ApiErrorBody = {
    ...fields,
    path: request.nextUrl.pathname,
    method: request.method,
    timestamp: new Date().toISOString(),
  };
  return NextResponse.json(body, {
    status: fields.statusCode,
    headers: { "Cache-Control": "no-store" },
  });
}

/**
 * Translates anything thrown by a handler into the normalized error body.
 * Expected failures (`AppError`) keep their message; everything else is
 * logged and answered with a generic 500 so internals never leak.
 */
export function toErrorResponse(
  error: unknown,
  request: NextRequest,
): NextResponse<ApiErrorBody> {
  if (error instanceof AppError) {
    return errorResponse(request, {
      statusCode: statusFor(error),
      error: error.name,
      message: error.message,
      code: error.code,
      details: error.details,
    });
  }

  console.error(
    `[api] unhandled ${request.method} ${request.nextUrl.pathname}:`,
    toLoggable(error),
  );
  return errorResponse(request, {
    statusCode: 500,
    error: "InternalServerError",
    message: "Erro interno do servidor.",
    code: ErrorCode.INTERNAL_ERROR,
  });
}
