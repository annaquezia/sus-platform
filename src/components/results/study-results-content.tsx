"use client";

import Link from "next/link";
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
import { buttonClassName } from "@/components/ui/button";
import { useStudy, useStudyResponses, useStudyResults } from "@/hooks/queries";
import { errorMessage, exportUrls } from "@/services/api";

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
  const study = useStudy(studyId);
  const results = useStudyResults(studyId);
  const responses = useStudyResponses(studyId);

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
        <StudyStatusBadge status={study.data.status} />
      </header>

      <ResultsSummary results={results.data} />

      <div className="results-insights">
        <ScoreDistribution responses={responses.data.data} />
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

      <ItemAnalysis responses={responses.data.data} />

      <section
        aria-labelledby="responses-title"
        className="results-individuals"
      >
        <h2 id="responses-title">Respostas individuais</h2>
        {responses.data.total === 0 ? (
          <p>Este estudo ainda não recebeu respostas.</p>
        ) : (
          <ResponsesTable responses={responses.data.data} />
        )}
      </section>
    </div>
  );
}
