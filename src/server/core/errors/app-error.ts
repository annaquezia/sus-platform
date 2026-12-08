import { ErrorCode } from "./error-code";

/** One problem found in a rejected payload. */
export interface ErrorDetail {
  /** Dotted path of the field, e.g. `title`. Empty for payload-level issues. */
  path: string;
  message: string;
}

/**
 * Base class for expected failures. Use cases throw these with a message that
 * is safe to show to the user; `withErrorHandler` turns them into HTTP
 * responses, so no use case needs to know about status codes.
 */
export abstract class AppError extends Error {
  constructor(
    message: string,
    public readonly code: ErrorCode,
    public readonly details?: readonly ErrorDetail[],
  ) {
    super(message);
  }
}

/** The request payload is malformed or breaks a validation rule (400). */
export class ValidationError extends AppError {
  override readonly name = "ValidationError";

  constructor(
    message: string,
    details?: readonly ErrorDetail[],
    code: ErrorCode = ErrorCode.VALIDATION_ERROR,
  ) {
    super(message, code, details);
  }
}

/** Missing, invalid or expired credentials (401). */
export class UnauthorizedError extends AppError {
  override readonly name = "UnauthorizedError";

  constructor(message: string, code: ErrorCode = ErrorCode.UNAUTHORIZED) {
    super(message, code);
  }
}

/** The caller is not allowed to make this request (403). */
export class ForbiddenError extends AppError {
  override readonly name = "ForbiddenError";
}

/** The resource does not exist or is not visible to the caller (404). */
export class NotFoundError extends AppError {
  override readonly name = "NotFoundError";

  constructor(message: string) {
    super(message, ErrorCode.NOT_FOUND);
  }
}

/** The request is valid but conflicts with the current state (409). */
export class ConflictError extends AppError {
  override readonly name = "ConflictError";
}

/** The request body is larger than the API accepts (413). */
export class PayloadTooLargeError extends AppError {
  override readonly name = "PayloadTooLargeError";

  constructor(message: string) {
    super(message, ErrorCode.PAYLOAD_TOO_LARGE);
  }
}

/** The request body is not JSON (415). */
export class UnsupportedMediaTypeError extends AppError {
  override readonly name = "UnsupportedMediaTypeError";

  constructor(message: string) {
    super(message, ErrorCode.UNSUPPORTED_MEDIA_TYPE);
  }
}
