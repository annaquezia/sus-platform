"use client";

import { useEffect, useRef } from "react";
import type { ResponseReceipt } from "@/types/public-studies";

/**
 * Wireframe — confirmation shown after the response is stored (FR-05).
 * Focus moves here so screen readers announce it (NFR-03).
 */
export function SubmissionReceipt({ receipt }: { receipt: ResponseReceipt }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section
      role="status"
      className="flex flex-col gap-3 rounded-md border border-green-700 bg-green-50 p-4 text-green-900"
    >
      <h2 ref={headingRef} tabIndex={-1} className="text-lg font-medium">
        Resposta registrada
      </h2>
      <p>Obrigado por participar. Suas respostas foram gravadas.</p>
      <p>
        Código do envio:{" "}
        <strong className="font-mono text-base">{receipt.code}</strong>
      </p>
      <p className="text-sm">Você já pode fechar esta página.</p>
    </section>
  );
}
