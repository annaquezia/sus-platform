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
      aria-labelledby="submission-receipt-title"
      className="survey-receipt"
    >
      <div className="survey-receipt-heading">
        <span className="survey-receipt-icon" aria-hidden="true">
          ✓
        </span>
        <h2
          id="submission-receipt-title"
          ref={headingRef}
          tabIndex={-1}
          className="section-title"
        >
          Resposta registrada
        </h2>
      </div>
      <p>
        <strong>Obrigado por participar!</strong> Suas respostas ajudam a equipe
        a entender o que funciona bem e o que pode melhorar nas próximas versões
        do projeto.
      </p>
      <p>
        O questionário não pede nome, e-mail ou documento. A equipe consulta as
        respostas pelo código do envio, sem esses dados de identificação.
      </p>
      <dl className="survey-receipt-code">
        <dt>Código do envio</dt>
        <dd>{receipt.code}</dd>
      </dl>
      <p className="survey-receipt-note">Você já pode fechar esta página.</p>
    </section>
  );
}
