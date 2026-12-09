import { type ReactNode, Suspense } from "react";
import { ResearcherName } from "@/components/layout/researcher-menu";
import { AccessibilityControls } from "./accessibility-controls";
import { Brand } from "./brand";

/**
 * Wireframe — chrome of the researcher area: top bar and content column.
 * The top bar is static, so it is part of the prerendered shell; only the
 * researcher name waits for the session.
 */
export function ResearcherShell({ children }: { children: ReactNode }) {
  return (
    <div className="researcher-shell">
      <a className="skip" href="#conteudo">
        Ir para o conteúdo
      </a>
      <header className="site-header study-header">
        <div className="wrap header-inner">
          <Brand />
          <Suspense fallback={null}>
            <ResearcherName />
          </Suspense>
        </div>
        <div className="wrap accessibility-bar">
          <AccessibilityControls allowLibras />
        </div>
      </header>
      <main
        id="conteudo"
        tabIndex={-1}
        className="researcher-main wrap flex flex-col gap-6 py-8 sm:py-14"
      >
        {children}
      </main>
    </div>
  );
}
