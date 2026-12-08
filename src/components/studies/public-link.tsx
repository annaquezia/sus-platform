"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type CopyFeedback =
  | { status: "idle" }
  | { status: "copied" }
  | { status: "failed"; url: string };

/**
 * Wireframe — the participant link of a published study, with a copy button
 * (FR-02). The absolute URL is built on click, from the current origin.
 *
 * The clipboard is only available on HTTPS (or localhost) and can be denied
 * by the browser, so a failed copy shows the address for manual copying.
 */
export function PublicLink({ publicSlug }: { publicSlug: string }) {
  const [feedback, setFeedback] = useState<CopyFeedback>({ status: "idle" });
  const path = `/s/${publicSlug}`;

  async function handleCopy() {
    const url = new URL(path, window.location.origin).toString();
    // Clearing first makes a repeated copy be announced again.
    setFeedback({ status: "idle" });

    try {
      await navigator.clipboard.writeText(url);
      setFeedback({ status: "copied" });
    } catch {
      setFeedback({ status: "failed", url });
    }
  }

  return (
    <section
      aria-labelledby="public-link-title"
      className="flex flex-col gap-2 rounded-md border border-neutral-300 bg-white p-4"
    >
      <h2 id="public-link-title" className="font-medium">
        Link público do questionário
      </h2>
      <div className="flex flex-wrap items-center gap-3">
        <Link href={`/s/${publicSlug}`} className="break-all underline">
          {path}
        </Link>
        <Button variant="secondary" onClick={handleCopy}>
          Copiar link
        </Button>
      </div>
      <p role="status" className="text-sm">
        {feedback.status === "copied" && (
          <span className="text-green-800">Link copiado.</span>
        )}
        {feedback.status === "failed" && (
          <span className="break-all">
            Não foi possível copiar automaticamente. Copie o endereço:{" "}
            <span className="font-mono">{feedback.url}</span>
          </span>
        )}
      </p>
    </section>
  );
}
