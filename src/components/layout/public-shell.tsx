import type { ReactNode } from "react";
import { WireframeNotice } from "@/components/layout/wireframe-notice";

/** Wireframe — single centered column used by the public pages. */
export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <>
      <WireframeNotice />
      <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
        {children}
      </main>
    </>
  );
}
