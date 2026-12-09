"use client";

import { useSearchParams } from "next/navigation";
import { type SubmitEvent, useEffect, useRef, useState } from "react";
import { LoadingState } from "@/components/layout/loading-state";
import { ParticipationInstructions } from "@/components/participant/participation-instructions";
import { SubmissionReceipt } from "@/components/participant/submission-receipt";
import { SusQuestionnaire } from "@/components/participant/sus-questionnaire";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { StudyStatus } from "@/domain/enums/study-status.enum";
import { usePublicStudy } from "@/hooks/queries";
import { ApiRequestError, errorMessage } from "@/services/api";
import type { ResponseReceipt } from "@/types/public-studies";

function loadErrorMessage(error: unknown): string {
  const isNotFound =
    error instanceof ApiRequestError && error.code === "NOT_FOUND";

  return isNotFound
    ? "Estudo não encontrado. Confira o link que você recebeu."
    : errorMessage(error);
}

/**
 * Wireframe — participant page behind the public link (FR-03 to FR-05):
 * presentation of the study, the standard instructions and the questionnaire,
 * replaced by a confirmation once the response is stored.
 *
 * Consumes `GET /api/public/studies/:slug`; the questionnaire sends
 * `POST /api/public/studies/:slug/responses`.
 */
export function ParticipantContent({ slug }: { slug: string }) {
  const study = usePublicStudy(slug);
  const search = useSearchParams();
  const [agreed, setAgreed] = useState(false);
  const showingForm = agreed && search.get("etapa") === "questionario";
  const pageTitle = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (showingForm || moved.current) {
      pageTitle.current?.focus();
      moved.current = true;
    }
  }, [showingForm]);

  function begin(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setAgreed(true);
    window.history.pushState(null, "", "?etapa=questionario");
  }

  function returnToInstructions() {
    window.history.pushState(null, "", window.location.pathname);
  }
  const [receipt, setReceipt] = useState<ResponseReceipt | null>(null);

  // Decide by the data, not by the error flag: a failed background refresh
  // must not unmount the questionnaire and throw the answers away.
  if (!study.data) {
    return study.isError ? (
      <Alert tone="error">{loadErrorMessage(study.error)}</Alert>
    ) : (
      <LoadingState />
    );
  }

  const isClosed = !receipt && study.data.status === StudyStatus.CLOSED;
  const isQuestionnaire = showingForm && !isClosed;

  return (
    <div className="wrap survey-page">
      <header className="survey-intro">
        <div className="survey-intro-top">
          <p className="survey-kicker">
            Estudo de usabilidade · System Usability Scale
          </p>
          {isQuestionnaire && !receipt && (
            <Button variant="secondary" onClick={returnToInstructions}>
              Voltar às orientações
            </Button>
          )}
        </div>
        <h1 className="section-title" ref={pageTitle} tabIndex={-1}>
          {isQuestionnaire ? "Questionário SUS" : study.data.title}
        </h1>
        <p className="survey-system">
          Sistema avaliado: {study.data.systemName}
        </p>
        {!isClosed && (
          <p className="whitespace-pre-line">
            {isQuestionnaire ? study.data.title : study.data.description}
          </p>
        )}
      </header>

      {receipt ? (
        <SubmissionReceipt receipt={receipt} />
      ) : study.data.status === StudyStatus.OPEN ? (
        <>
          <div hidden={showingForm} className="survey-guide">
            <ParticipationInstructions />
            <form className="survey-agreement" onSubmit={begin}>
              <label>
                <input type="checkbox" required defaultChecked={agreed} />
                <span>Li e concordo com as orientações acima.</span>
              </label>
              <Button type="submit">Começar questionário</Button>
            </form>
          </div>
          {agreed && (
            <div hidden={!showingForm}>
              <SusQuestionnaire slug={slug} onSubmitted={setReceipt} />
            </div>
          )}
        </>
      ) : (
        <section
          className="survey-guide survey-closed"
          aria-labelledby="survey-closed-title"
        >
          <span className="survey-closed-icon">
            <svg
              aria-hidden="true"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="5" y="10" width="14" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 7v-2" />
            </svg>
          </span>
          <div>
            <h2 id="survey-closed-title">Estudo encerrado</h2>
            <p>
              A coleta de respostas terminou. Obrigada pelo interesse em
              participar!
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
