import type { z } from "zod";

/**
 * Maps a domain entity to its response DTO.
 *
 * The DTO schema works as an allow-list: only the fields it declares leave
 * the server (a password hash never does), and dates become ISO strings.
 * Route handlers must not return domain entities directly.
 */
export function entityToDto<TSchema extends z.ZodType>(
  entity: object,
  schema: TSchema,
): z.output<TSchema> {
  return schema.parse(entity);
}

/** Maps a list of domain entities to their response DTOs. */
export function entitiesToDtos<TSchema extends z.ZodType>(
  entities: readonly object[],
  schema: TSchema,
): z.output<TSchema>[] {
  return entities.map((entity) => entityToDto(entity, schema));
}
