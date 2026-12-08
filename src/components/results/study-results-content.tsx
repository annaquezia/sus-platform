"use client";

import Link from "next/link";
import { LoadingState } from "@/components/layout/loading-state";
import { PageHeader } from "@/components/layout/page-header";
import { StaleDataNotice } from "@/components/layout/stale-data-notice";
import { ResponsesTable } from "@/components/results/responses-table";
import { ResultsSummary } from "@/components/results/results-summary";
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
    <>
      {error && <StaleDataNotice />}
      <PageHeader
        title="Resultados"
        description={study.data.title}
        actions={
          <>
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
          </>
        }
      />
      <p>
        <Link href={`/studies/${studyId}`} className="underline">
          Voltar ao estudo
        </Link>
      </p>

      <ResultsSummary results={results.data} />

      <section
        aria-labelledby="responses-title"
        className="flex flex-col gap-3"
      >
        <h2 id="responses-title" className="text-lg font-medium">
          Respostas individuais
        </h2>
        {responses.data.total === 0 ? (
          <Alert>Este estudo ainda não recebeu respostas.</Alert>
        ) : (
          <ResponsesTable responses={responses.data.data} />
        )}
      </section>
    </>
  );
}
