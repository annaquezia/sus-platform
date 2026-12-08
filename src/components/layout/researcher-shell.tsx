import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { ResearcherMenu } from "@/components/layout/researcher-menu";
import { WireframeNotice } from "@/components/layout/wireframe-notice";

/**
 * Wireframe — chrome of the researcher area: top bar and content column.
 * The top bar is static, so it is part of the prerendered shell; only the
 * menu waits for the session.
 */
export function ResearcherShell({ children }: { children: ReactNode }) {
  return (
    <>
      <WireframeNotice />
      <header className="border-b border-neutral-300 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <nav aria-label="Principal" className="flex items-center gap-6">
            <Link href="/studies" className="font-semibold">
              SUS Platform
            </Link>
            <Link href="/studies" className="text-sm underline">
              Estudos
            </Link>
          </nav>
          <Suspense fallback={null}>
            <ResearcherMenu />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8">
        {children}
      </main>
    </>
  );
}
