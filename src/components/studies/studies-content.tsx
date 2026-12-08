"use client";

import Link from "next/link";
import { LoadingState } from "@/components/layout/loading-state";
import { PageHeader } from "@/components/layout/page-header";
import { StaleDataNotice } from "@/components/layout/stale-data-notice";
import { StudyStatusBadge } from "@/components/studies/study-status-badge";
import { Alert } from "@/components/ui/alert";
import { buttonClassName } from "@/components/ui/button";
import { useStudies } from "@/hooks/queries";
import { errorMessage } from "@/services/api";
import type { Study } from "@/types/studies";

function StudyListItem({ study }: { study: Study }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-neutral-300 bg-white p-4">
      <div className="flex min-w-0 flex-col gap-1">
        <Link href={`/studies/${study.id}`} className="font-medium underline">
          {study.title}
        </Link>
        <span className="text-sm text-neutral-700">
          Sistema avaliado: {study.systemName}
        </span>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <StudyStatusBadge status={study.status} />
        <span>
          {study.responseCount}{" "}
          {study.responseCount === 1 ? "resposta" : "respostas"}
        </span>
      </div>
    </li>
  );
}

/**
 * Wireframe — list of the researcher's studies (FR-01).
 * Consumes `GET /api/studies`.
 */
export function StudiesContent() {
  const studies = useStudies();

  return (
    <>
      <PageHeader
        title="Estudos"
        description="Rascunhos, estudos abertos e estudos encerrados."
        actions={
          <Link href="/studies/new" className={buttonClassName("primary")}>
            Novo estudo
          </Link>
        }
      />

      {studies.isPending && <LoadingState />}
      {studies.isError &&
        (studies.data ? (
          <StaleDataNotice />
        ) : (
          <Alert tone="error">{errorMessage(studies.error)}</Alert>
        ))}
      {studies.data?.total === 0 && (
        <Alert>
          Você ainda não tem estudos. Crie o primeiro em “Novo estudo”.
        </Alert>
      )}
      {studies.data && studies.data.total > 0 && (
        <ul className="flex flex-col gap-3">
          {studies.data.data.map((study) => (
            <StudyListItem key={study.id} study={study} />
          ))}
        </ul>
      )}
    </>
  );
}
