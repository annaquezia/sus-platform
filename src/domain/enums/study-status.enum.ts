/**
 * Lifecycle of a study: a draft is published (OPEN) and later closed.
 *
 * Declared as a const object instead of a TypeScript `enum` so the file stays
 * erasable-syntax-only and can be shared with client code as plain strings.
 */
export const StudyStatus = {
  DRAFT: "DRAFT",
  OPEN: "OPEN",
  CLOSED: "CLOSED",
} as const;

export type StudyStatus = (typeof StudyStatus)[keyof typeof StudyStatus];
