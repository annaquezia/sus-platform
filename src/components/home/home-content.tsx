import Link from "next/link";
import { buttonClassName } from "@/components/ui/button";

/** Wireframe — landing page. Static: consumes no API route. */
export function HomeContent() {
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-3xl font-semibold">SUS Platform</h1>
      <p className="text-neutral-700">
        Crie estudos de usabilidade, colete respostas ao questionário System
        Usability Scale (SUS) por um link público e acompanhe os escores de cada
        estudo.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/login" className={buttonClassName("primary")}>
          Entrar
        </Link>
        <Link href="/register" className={buttonClassName("secondary")}>
          Criar conta de pesquisador
        </Link>
      </div>
    </section>
  );
}
