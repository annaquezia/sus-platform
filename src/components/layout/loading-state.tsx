/** Placeholder shown while a screen waits for its data. */
export function LoadingState({ label = "Carregando…" }: { label?: string }) {
  return (
    <p role="status" className="py-8 text-center text-neutral-700">
      {label}
    </p>
  );
}
