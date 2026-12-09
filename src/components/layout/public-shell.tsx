import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "./brand";

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#conteudo">
        Ir para o conteúdo
      </a>
      <header className="site-header">
        <div className="wrap header-inner">
          <Brand />
          <nav className="public-navigation" aria-label="Navegação principal">
            <Link href="/#sobre">Sobre o SUS</Link>
            <Link href="/login" className="button outline">
              Entrar
            </Link>
          </nav>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
