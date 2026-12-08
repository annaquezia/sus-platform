/**
 * Centralised, type-safe query-key factory. It is the single source of truth
 * for cache keys, so invalidations stay coordinated: never write a key inline.
 *
 * Keys are hierarchical. Invalidating `studyKeys.detail(id)` also refreshes
 * that study's results and responses, and `studyKeys.all` refreshes everything
 * about studies.
 */
export const authKeys = {
  all: ["auth"] as const,
  me: ["auth", "me"] as const,
} as const;

export const studyKeys = {
  all: ["studies"] as const,
  list: ["studies", "list"] as const,
  detail: (studyId: string) => ["studies", "detail", studyId] as const,
  results: (studyId: string) =>
    ["studies", "detail", studyId, "results"] as const,
  responses: (studyId: string) =>
    ["studies", "detail", studyId, "responses"] as const,
} as const;

export const publicStudyKeys = {
  all: ["public-studies"] as const,
  detail: (slug: string) => ["public-studies", "detail", slug] as const,
} as const;
