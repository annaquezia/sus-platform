import type { ApiErrorBody } from "@/types/common";
import { ApiRequestError } from "./errors";

/**
 * Browser-side HTTP wrapper for the app's own API (`src/app/api`).
 *
 * Every call from the client goes through here, so paths, headers and error
 * handling live in one place. URLs are relative: the session travels in an
 * HttpOnly cookie that the browser attaches by itself.
 */

const API_BASE = "/api";

interface ApiRequestOptions {
  method?: "GET" | "POST" | "PATCH";
  /** Serialized as JSON. */
  body?: unknown;
  signal?: AbortSignal;
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  return (
    typeof value === "object" &&
    value !== null &&
    "statusCode" in value &&
    "message" in value &&
    "code" in value
  );
}

async function toApiRequestError(response: Response): Promise<ApiRequestError> {
  const body: unknown = await response.json().catch(() => null);

  if (isApiErrorBody(body)) {
    return new ApiRequestError(
      body.message,
      body.statusCode,
      body.code,
      body.details,
    );
  }
  return new ApiRequestError(
    `Erro HTTP ${response.status}.`,
    response.status,
    "INTERNAL_ERROR",
  );
}

async function send(
  path: string,
  options: ApiRequestOptions,
): Promise<Response> {
  const hasBody = options.body !== undefined;

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: options.method ?? "GET",
      headers: hasBody ? { "Content-Type": "application/json" } : undefined,
      body: hasBody ? JSON.stringify(options.body) : undefined,
      credentials: "same-origin",
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiRequestError(
      "Não foi possível conectar ao servidor. Verifique sua conexão.",
      0,
      "NETWORK_ERROR",
    );
  }

  if (!response.ok) {
    throw await toApiRequestError(response);
  }
  return response;
}

/** Calls an endpoint that answers with JSON. Throws `ApiRequestError`. */
export async function apiRequest<TResponse>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<TResponse> {
  const response = await send(path, options);
  return response.json();
}

/** Calls an endpoint that answers 204 No Content. Throws `ApiRequestError`. */
export async function apiCommand(
  path: string,
  options: ApiRequestOptions = {},
): Promise<void> {
  await send(path, options);
}
