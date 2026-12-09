"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type CopyFeedback = "idle" | "copied" | "failed";

export function PublicLink({ publicSlug }: { publicSlug: string }) {
  const [feedback, setFeedback] = useState<CopyFeedback>("idle");
  const [origin, setOrigin] = useState("");
  const path = `/s/${publicSlug}` as const;
  const url = `${origin}${path}`;

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("copied");
    } catch {
      setFeedback("failed");
    }
  }

  return (
    <section
      aria-labelledby="public-link-title"
      className="study-detail-card study-share-card"
    >
      <h2 id="public-link-title">Link público do questionário</h2>
      <div className="study-share-link">
        <Link href={path} className="study-participant-link underline">
          {url}
        </Link>
        <Button variant="secondary" onClick={handleCopy} disabled={!origin}>
          Copiar link
        </Button>
      </div>
      <p role="status" className="study-share-feedback">
        {feedback === "copied" && (
          <span className="text-green-800">Link copiado.</span>
        )}
        {feedback === "failed" && (
          <span>
            Não foi possível copiar automaticamente. Selecione e copie o
            endereço acima.
          </span>
        )}
      </p>
    </section>
  );
}
