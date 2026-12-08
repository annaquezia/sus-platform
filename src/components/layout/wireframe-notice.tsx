/**
 * Marks the current screens as low-fidelity wireframes. Remove it together
 * with the placeholder visuals once the real interface is designed.
 */
export function WireframeNotice() {
  return (
    <p className="border-b border-dashed border-neutral-400 bg-neutral-100 px-4 py-1 text-center text-xs text-neutral-700">
      Wireframe funcional — estrutura e fluxo definidos, visual provisório.
    </p>
  );
}
