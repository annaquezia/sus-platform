import Link from "next/link";
import type { ReactNode } from "react";
import { AccessibilityControls } from "./accessibility-controls";
import { Brand } from "./brand";

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#conteudo">
        Ir para o conteúdo
      </a>
      <header className="site-header public-header">
        <div className="wrap header-inner">
          <Brand />
          <nav className="public-navigation" aria-label="Navegação principal">
            <Link href="/#sobre" className="public-about">
              Sobre o SUS
            </Link>
            <a href="/login" className="button outline public-login">
              Entrar{" "}
              <span className="public-login-arrow" aria-hidden="true">
                →
              </span>
            </a>
          </nav>
        </div>
        <div className="wrap accessibility-bar">
          <AccessibilityControls allowLibras />
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
