"use client";

import Link from "next/link";
import { useState } from "react";
import { LoadingState } from "@/components/layout/loading-state";
import { PageHeader } from "@/components/layout/page-header";
import { StaleDataNotice } from "@/components/layout/stale-data-notice";
import { PublicLink } from "@/components/studies/public-link";
import { StudyForm } from "@/components/studies/study-form";
import { StudyStatusBadge } from "@/components/studies/study-status-badge";
import { Alert } from "@/components/ui/alert";
import { Button, buttonClassName } from "@/components/ui/button";
import { StudyStatus } from "@/domain/enums/study-status.enum";
import {
  useCloseStudy,
  usePublishStudy,
  useUpdateStudy,
} from "@/hooks/mutations";
import { useStudy } from "@/hooks/queries";
import { formatDateTime } from "@/lib/utils/format";
import { errorMessage } from "@/services/api";
import type { Study } from "@/types/studies";

/** A draft: editable, and one click away from being published. */
function DraftSection({ study }: { study: Study }) {
  const updateStudy = useUpdateStudy(study.id);
  const publishStudy = usePublishStudy(study.id);
  // Publishing sends what is stored, not what is typed: edits must be saved
  // first, because a published study can no longer be changed.
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  return (
    <>
      <StudyForm
        initialValues={{
          title: study.title,
          systemName: study.systemName,
          description: study.description,
        }}
        submitLabel="Salvar alterações"
        isPending={updateStudy.isPending}
        error={updateStudy.error}
        onChange={() => setHasUnsavedChanges(true)}
        onSubmit={(values) =>
          updateStudy.mutate(values, {
            onSuccess: () => setHasUnsavedChanges(false),
          })
        }
      />
      {updateStudy.isSuccess && !hasUnsavedChanges && (
        <Alert tone="success">Rascunho salvo.</Alert>
      )}

      <section
        aria-labelledby="publish-title"
        className="flex flex-col gap-2 rounded-md border border-neutral-300 bg-white p-4"
      >
        <h2 id="publish-title" className="font-medium">
          Publicar estudo
        </h2>
        <p className="text-sm text-neutral-700">
          Ao publicar, o estudo ganha um link público e passa a aceitar
          respostas. Depois disso ele não pode mais ser editado.
        </p>
        {publishStudy.isError && (
          <Alert tone="error">{errorMessage(publishStudy.error)}</Alert>
        )}
        {hasUnsavedChanges && (
          <p id="publish-blocked" className="text-sm text-red-700">
            Há alterações não salvas. Salve o rascunho antes de publicar.
          </p>
        )}
        <div>
          <Button
            onClick={() => publishStudy.mutate()}
            disabled={publishStudy.isPending || hasUnsavedChanges}
            aria-describedby={hasUnsavedChanges ? "publish-blocked" : undefined}
          >
            {publishStudy.isPending ? "Publicando…" : "Publicar estudo"}
          </Button>
        </div>
      </section>
    </>
  );
}

/** A published study: read-only presentation, public link and closing. */
function PublishedSection({ study }: { study: Study }) {
  const closeStudy = useCloseStudy(study.id);
  const isOpen = study.status === StudyStatus.OPEN;

  function handleClose() {
    const confirmed = window.confirm(
      "Encerrar a coleta? Novos envios serão bloqueados e as respostas já coletadas serão preservadas.",
    );
    if (confirmed) {
      closeStudy.mutate();
    }
  }

  return (
    <>
      <dl className="grid gap-3 rounded-md border border-neutral-300 bg-white p-4 text-sm">
        <div>
          <dt className="font-medium">Sistema avaliado</dt>
          <dd>{study.systemName}</dd>
        </div>
        <div>
          <dt className="font-medium">Descrição</dt>
          <dd className="whitespace-pre-line">{study.description}</dd>
        </div>
        {study.publishedAt && (
          <div>
            <dt className="font-medium">Publicado em</dt>
            <dd>{formatDateTime(study.publishedAt)}</dd>
          </div>
        )}
        {study.closedAt && (
          <div>
            <dt className="font-medium">Encerrado em</dt>
            <dd>{formatDateTime(study.closedAt)}</dd>
          </div>
        )}
      </dl>

      {study.publicSlug && <PublicLink publicSlug={study.publicSlug} />}

      {isOpen ? (
        <section
          aria-labelledby="close-title"
          className="flex flex-col gap-2 rounded-md border border-neutral-300 bg-white p-4"
        >
          <h2 id="close-title" className="font-medium">
            Encerrar coleta
          </h2>
          <p className="text-sm text-neutral-700">
            O questionário deixa de aceitar respostas. Os resultados coletados
            continuam disponíveis.
          </p>
          {closeStudy.isError && (
            <Alert tone="error">{errorMessage(closeStudy.error)}</Alert>
          )}
          <div>
            <Button
              variant="danger"
              onClick={handleClose}
              disabled={closeStudy.isPending}
            >
              {closeStudy.isPending ? "Encerrando…" : "Encerrar coleta"}
            </Button>
          </div>
        </section>
      ) : (
        <Alert>
          A coleta foi encerrada. O link público informa aos participantes que o
          estudo não aceita novas respostas.
        </Alert>
      )}
    </>
  );
}

/**
 * Wireframe — one study: edit and publish while it is a draft, share the link
 * and close the collection afterwards (FR-01, FR-02).
 *
 * Consumes `GET /api/studies/:studyId`, `PATCH /api/studies/:studyId`,
 * `POST .../publish` and `POST .../close`.
 */
export function StudyDetailContent({ studyId }: { studyId: string }) {
  const study = useStudy(studyId);

  // Decide by the data, not by the error flag: a failed background refresh
  // must not unmount a form the researcher is filling in.
  if (!study.data) {
    return study.isError ? (
      <Alert tone="error">{errorMessage(study.error)}</Alert>
    ) : (
      <LoadingState />
    );
  }

  return (
    <>
      {study.isError && <StaleDataNotice />}
      <PageHeader
        title={study.data.title}
        actions={
          <Link
            href={`/studies/${study.data.id}/results`}
            className={buttonClassName("secondary")}
          >
            Ver resultados ({study.data.responseCount})
          </Link>
        }
      />
      <div>
        <StudyStatusBadge status={study.data.status} />
      </div>

      {study.data.status === StudyStatus.DRAFT ? (
        <DraftSection study={study.data} />
      ) : (
        <PublishedSection study={study.data} />
      )}
    </>
  );
}
