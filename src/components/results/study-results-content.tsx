"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { LoadingState } from "@/components/layout/loading-state";
import { StaleDataNotice } from "@/components/layout/stale-data-notice";
import { ResponsesTable } from "@/components/results/responses-table";
import {
  ItemAnalysis,
  ResultsSummary,
  ScoreDistribution,
} from "@/components/results/results-summary";
import { StudyNavigation } from "@/components/studies/study-navigation";
import { StudyStatusBadge } from "@/components/studies/study-status-badge";
import { Alert } from "@/components/ui/alert";
import { Button, buttonClassName } from "@/components/ui/button";
import { summarizeSusScores } from "@/domain/sus-summary";
import { useStudy, useStudyResponses, useStudyResults } from "@/hooks/queries";
import { studyKeys } from "@/lib/query-keys";
import { errorMessage, exportUrls } from "@/services/api";
import type { StudyList } from "@/types/studies";

/**
 * Wireframe — results dashboard of a study (FR-07, FR-08).
 *
 * Consumes `GET /api/studies/:studyId`, `GET .../results` and
 * `GET .../responses`. The two CSV buttons are plain links to
 * `GET .../export/summary` and `GET .../export/responses`.
 */
export function StudyResultsContent({ studyId }: { studyId: string }) {
  return (
    <div className="study-workspace">
      <StudyNavigation />
      <div className="study-content">
        <StudyResultsPanel studyId={studyId} />
      </div>
    </div>
  );
}

function StudyResultsPanel({ studyId }: { studyId: string }) {
  const queryClient = useQueryClient();
  const study = useStudy(studyId);
  const results = useStudyResults(studyId);
  const responses = useStudyResponses(studyId);
  const [refresh, setRefresh] = useState<
    "idle" | "pending" | "done" | "failed"
  >("idle");

  async function refreshResults() {
    if (refresh === "pending") return;
    setRefresh("pending");
    const updates = await Promise.allSettled([
      results.refetch({ throwOnError: true }),
      responses.refetch({ throwOnError: true }),
    ]);
    if (updates.some(({ status }) => status === "rejected")) {
      setRefresh("failed");
      return;
    }

    try {
      // Read the study after the results so the detail count includes the
      // submissions that were just shown on the dashboard.
      const { data: updatedStudy } = await study.refetch({
        throwOnError: true,
      });
      if (updatedStudy) {
        queryClient.setQueryData<StudyList>(
          studyKeys.list,
          (current) =>
            current && {
              ...current,
              data: current.data.map((item) =>
                item.id === studyId
                  ? { ...item, responseCount: updatedStudy.responseCount }
                  : item,
              ),
            },
        );
      }
      setRefresh("done");
    } catch {
      setRefresh("failed");
    }
  }

  // Decide by the data, not by the error flag: once the dashboard is on
  // screen, a failed refresh keeps it there with a notice.
  const error = study.error ?? results.error ?? responses.error;
  if (!study.data || !results.data || !responses.data) {
    return error ? (
      <Alert tone="error">{errorMessage(error)}</Alert>
    ) : (
      <LoadingState />
    );
  }

  const individualResponses = responses.data.data;
  // A response can arrive between the two requests. Keep the displayed
  // summary and charts consistent with the individual responses on screen.
  const summary =
    results.data.total === individualResponses.length
      ? results.data
      : summarizeSusScores(individualResponses.map(({ score }) => score));

  return (
    <div className="results-page">
      {error && <StaleDataNotice />}
      <header className="study-detail-heading results-intro">
        <div>
          <Link href={`/studies/${studyId}`} className="study-detail-back">
            <span aria-hidden="true">←</span> Voltar ao estudo
          </Link>
          <h1 className="section-title">Resultados</h1>
          <p>{study.data.title}</p>
        </div>
        <div className="flex flex-col items-start gap-2">
          <StudyStatusBadge status={study.data.status} />
          <Button
            variant="secondary"
            aria-disabled={refresh === "pending"}
            onClick={refreshResults}
          >
            Atualizar resultados
          </Button>
        </div>
      </header>

      <p role="status" className="status">
        {refresh === "pending" && "Atualizando resultados…"}
        {refresh === "done" && "Resultados atualizados."}
        {refresh === "failed" && "Não foi possível concluir a atualização."}
      </p>

      <ResultsSummary results={summary} />

      <div className="results-insights">
        <ScoreDistribution responses={individualResponses} />
        <section className="results-exports" aria-labelledby="exports-title">
          <h2 id="exports-title">Exportar dados</h2>
          <div className="actions">
            <a
              href={exportUrls.workbook(studyId)}
              download
              className={buttonClassName("primary")}
            >
              Baixar Excel com dashboard
            </a>
            <a
              href={exportUrls.summary(studyId)}
              download
              className={buttonClassName("secondary")}
            >
              Baixar resumo (CSV)
            </a>
            <a
              href={exportUrls.responses(studyId)}
              download
              className={buttonClassName("secondary")}
            >
              Baixar respostas (CSV)
            </a>
          </div>
        </section>
      </div>

      <ItemAnalysis responses={individualResponses} />

      <section
        aria-labelledby="responses-title"
        className="results-individuals"
      >
        <h2 id="responses-title">Respostas individuais</h2>
        {individualResponses.length === 0 ? (
          <p>Este estudo ainda não recebeu respostas.</p>
        ) : (
          <ResponsesTable responses={individualResponses} />
        )}
      </section>
    </div>
  );
}
