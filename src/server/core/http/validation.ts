import type { z } from "zod";
import { ptBR } from "zod/locales";
import {
  type ErrorDetail,
  NotFoundError,
  PayloadTooLargeError,
  UnsupportedMediaTypeError,
  ValidationError,
} from "@/server/core/errors/app-error";
import { ErrorCode } from "@/server/core/errors/error-code";

/**
 * Largest JSON body the API reads. The biggest legitimate payload is a study
 * with a 2000-character description, far below this. Some routes are public,
 * so nothing larger is ever buffered.
 */
export const MAX_BODY_BYTES = 64 * 1024;

/** Fallback messages in Portuguese for rules without a custom message. */
const localeError = ptBR().localeError;

function toDetails(error: z.ZodError): ErrorDetail[] {
  return error.issues.map((issue) => ({
    path: issue.path.map(String).join("."),
    message: issue.message,
  }));
}

function validate<TSchema extends z.ZodType>(
  schema: TSchema,
  value: unknown,
  message: string,
): z.output<TSchema> {
  const result = schema.safeParse(value, { error: localeError });
  if (!result.success) {
    throw new ValidationError(message, toDetails(result.error));
  }
  return result.data;
}

function isJsonRequest(request: Request): boolean {
  const mediaType = request.headers.get("content-type")?.split(";")[0];
  return mediaType?.trim().toLowerCase() === "application/json";
}

function tooLarge(): PayloadTooLargeError {
  return new PayloadTooLargeError(
    "O corpo da requisição é maior do que o permitido.",
  );
}

/** Reads the body as text, giving up as soon as it passes the size limit. */
async function readBodyText(request: Request): Promise<string> {
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
    throw tooLarge();
  }

  // The header may be missing or wrong, so the stream is measured as well.
  const reader = request.body?.getReader();
  if (!reader) {
    return "";
  }

  const decoder = new TextDecoder();
  let text = "";
  let receivedBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      return text + decoder.decode();
    }

    receivedBytes += value.byteLength;
    if (receivedBytes > MAX_BODY_BYTES) {
      await reader.cancel();
      throw tooLarge();
    }
    text += decoder.decode(value, { stream: true });
  }
}

/**
 * Reads the JSON body and validates it against the route's input DTO.
 * Plays the role of a validation pipe: handlers only see typed, checked data.
 *
 * Only `application/json` is accepted. Besides being the contract, this stops
 * forms on other sites from posting to the API: a browser form cannot send
 * that content type.
 */
export async function parseBody<TSchema extends z.ZodType>(
  request: Request,
  schema: TSchema,
): Promise<z.output<TSchema>> {
  if (!isJsonRequest(request)) {
    throw new UnsupportedMediaTypeError(
      "Envie o corpo da requisição como application/json.",
    );
  }

  const text = await readBodyText(request);
  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new ValidationError(
      "O corpo da requisição deve ser um JSON válido.",
      undefined,
      ErrorCode.INVALID_JSON,
    );
  }
  return validate(schema, payload, "Os dados enviados são inválidos.");
}

/** Validates the dynamic segments of the route (`await context.params`). */
export function parseParams<TSchema extends z.ZodType>(
  params: unknown,
  schema: TSchema,
): z.output<TSchema> {
  return validate(schema, params, "Os parâmetros da rota são inválidos.");
}

/**
 * Validates the identifier of a public link. A malformed one cannot belong to
 * any resource, so the caller gets the same 404 as for an unknown one instead
 * of a validation error they could do nothing about.
 */
export function parsePublicParams<TSchema extends z.ZodType>(
  params: unknown,
  schema: TSchema,
  notFoundMessage: string,
): z.output<TSchema> {
  const result = schema.safeParse(params);
  if (!result.success) {
    throw new NotFoundError(notFoundMessage);
  }
  return result.data;
}
