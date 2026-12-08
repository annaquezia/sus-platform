import { z } from "zod";

/**
 * Building blocks shared by the DTOs of every route.
 *
 * DTO files only depend on `zod` and on `src/domain`, so the client can import
 * their types (and, for forms, their schemas) without pulling server code.
 */

/**
 * PostgreSQL text cannot store U+0000. Free-text inputs refuse it with
 * `.refine(hasNoNulCharacter, INVALID_CHARACTER_MESSAGE)` instead of letting
 * the insert fail in the database.
 */
export function hasNoNulCharacter(value: string): boolean {
  return !value.includes("\u0000");
}

export const INVALID_CHARACTER_MESSAGE =
  "O texto contém um caractere inválido.";

/** Response field: a `Date` in the entity, an ISO 8601 string on the wire. */
export const isoDateTime = z.date().transform((value) => value.toISOString());
