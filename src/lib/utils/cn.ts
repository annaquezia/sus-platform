/** Joins the truthy class names, so conditional classes read naturally. */
export function cn(
  ...classNames: Array<string | false | null | undefined>
): string {
  return classNames.filter(Boolean).join(" ");
}
