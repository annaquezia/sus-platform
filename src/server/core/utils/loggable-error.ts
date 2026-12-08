interface QueryFailure {
  query: string;
}

function isQueryFailure(error: unknown): error is Error & QueryFailure {
  return (
    error instanceof Error &&
    "query" in error &&
    typeof error.query === "string"
  );
}

/**
 * What is safe to write to the log for an unexpected error.
 *
 * A failed database query carries its bound parameters in the message, which
 * means e-mails, password hashes and study text. For those, only the
 * statement and the driver's reason are kept.
 */
export function toLoggable(error: unknown): unknown {
  if (!isQueryFailure(error)) {
    return error;
  }

  const { cause } = error;
  return {
    name: error.name,
    query: error.query,
    cause:
      cause instanceof Error
        ? {
            name: cause.name,
            message: cause.message,
            code: "code" in cause ? cause.code : undefined,
          }
        : undefined,
  };
}
