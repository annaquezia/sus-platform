"use client";

import { useState } from "react";
import { LoadingState } from "@/components/layout/loading-state";
import { ParticipationInstructions } from "@/components/participant/participation-instructions";
import { SubmissionReceipt } from "@/components/participant/submission-receipt";
import { SusQuestionnaire } from "@/components/participant/sus-questionnaire";
import { Alert } from "@/components/ui/alert";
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

  return (
    <>
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{study.data.title}</h1>
        <p className="text-sm text-neutral-700">
          Sistema avaliado: {study.data.systemName}
        </p>
        <p className="whitespace-pre-line">{study.data.description}</p>
      </header>

      {receipt ? (
        <SubmissionReceipt receipt={receipt} />
      ) : (
        <>
          <ParticipationInstructions />
          {study.data.status === StudyStatus.OPEN ? (
            <SusQuestionnaire slug={slug} onSubmitted={setReceipt} />
          ) : (
            <Alert>
              Este estudo foi encerrado e não aceita novas respostas.
            </Alert>
          )}
        </>
      )}
    </>
  );
}
