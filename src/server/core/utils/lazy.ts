/**
 * Memoizes a factory: the value is built on the first call and reused after.
 * Used by the module composition roots so nothing touches the database or the
 * environment while `next build` is only importing files.
 */
export function lazy<TValue>(factory: () => TValue): () => TValue {
  let holder: { value: TValue } | undefined;

  return () => {
    holder ??= { value: factory() };
    return holder.value;
  };
}
