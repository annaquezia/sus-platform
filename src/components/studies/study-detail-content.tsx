"use client";

import Link from "next/link";
import { useState } from "react";
import { LoadingState } from "@/components/layout/loading-state";
import { StaleDataNotice } from "@/components/layout/stale-data-notice";
import { PublicLink } from "@/components/studies/public-link";
import { StudyAction } from "@/components/studies/study-action";
import { StudyForm } from "@/components/studies/study-form";
import { StudyStatusBadge } from "@/components/studies/study-status-badge";
import { Alert } from "@/components/ui/alert";
import { buttonClassName } from "@/components/ui/button";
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
import { StudyNavigation } from "./study-navigation";

/** A draft: editable, and one click away from being published. */
function DraftSection({ study }: { study: Study }) {
  const updateStudy = useUpdateStudy(study.id);
  const publishStudy = usePublishStudy(study.id);
  // Publishing sends what is stored, not what is typed: edits must be saved
  // first, because a published study can no longer be changed.
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  return (
    <div className="study-detail-grid">
      <section
        className="study-detail-card study-detail-editor"
        aria-labelledby="edit-details-title"
      >
        <h2 id="edit-details-title">Dados do estudo</h2>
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
      </section>
      <section
        aria-labelledby="publish-title"
        className="study-detail-card study-collection-card"
      >
        <h2 id="publish-title">Publicar estudo</h2>
        <p className="text-sm text-neutral-700">
          Ao publicar, o estudo ganha um link público e passa a aceitar
          respostas. Depois disso ele não pode mais ser editado.
        </p>
        {updateStudy.isPending ? (
          <p id="publish-blocked" role="status" className="text-sm">
            Salvando o rascunho. Aguarde para publicar.
          </p>
        ) : (
          hasUnsavedChanges && (
            <p id="publish-blocked" className="text-sm text-red-700">
              Há alterações não salvas. Salve o rascunho antes de publicar.
            </p>
          )
        )}
        <div>
          <StudyAction
            label="Publicar estudo"
            studyTitle={study.title}
            description="Verifique os dados antes de publicar. O link público será liberado e os dados ficarão bloqueados para edição."
            pending={publishStudy.isPending}
            blocked={hasUnsavedChanges || updateStudy.isPending}
            error={publishStudy.error}
            onConfirm={(done) =>
              publishStudy.mutate(undefined, { onSuccess: done })
            }
          />
        </div>
      </section>
    </div>
  );
}

/** A published study: read-only presentation, public link and closing. */
function PublishedSection({ study }: { study: Study }) {
  const closeStudy = useCloseStudy(study.id);
  const isOpen = study.status === StudyStatus.OPEN;

  return (
    <div className="study-detail-grid">
      <section className="study-detail-card" aria-labelledby="details-title">
        <h2 id="details-title">Dados do estudo</h2>
        <dl className="study-detail-data">
          <div>
            <dt>Sistema avaliado</dt>
            <dd>{study.systemName}</dd>
          </div>
          <div>
            <dt>Descrição</dt>
            <dd className="whitespace-pre-line">{study.description}</dd>
          </div>
          {study.publishedAt && (
            <div>
              <dt>Publicado em</dt>
              <dd>
                <time dateTime={study.publishedAt}>
                  {formatDateTime(study.publishedAt)}
                </time>
              </dd>
            </div>
          )}
          {study.closedAt && (
            <div>
              <dt>Encerrado em</dt>
              <dd>
                <time dateTime={study.closedAt}>
                  {formatDateTime(study.closedAt)}
                </time>
              </dd>
            </div>
          )}
        </dl>
      </section>

      <div className="study-detail-side">
        {study.publicSlug && <PublicLink publicSlug={study.publicSlug} />}
        <section
          className="study-detail-card study-collection-card"
          aria-labelledby="collection-title"
        >
          <h2 id="collection-title">
            {isOpen ? "Coleta em aberto" : "Coleta encerrada"}
          </h2>
          <p>
            {isOpen
              ? "O questionário está aceitando respostas. Você pode encerrar a coleta quando terminar."
              : "O link público informa aos participantes que a coleta terminou. As respostas continuam disponíveis nos resultados."}
          </p>
          {isOpen && (
            <div>
              <StudyAction
                label="Encerrar coleta"
                studyTitle={study.title}
                description="Novos envios serão bloqueados. As respostas já coletadas continuarão disponíveis."
                pending={closeStudy.isPending}
                error={closeStudy.error}
                danger
                onConfirm={(done) =>
                  closeStudy.mutate(undefined, { onSuccess: done })
                }
              />
            </div>
          )}
        </section>
      </div>
    </div>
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
  return (
    <div className="study-workspace">
      <StudyNavigation />
      <div className="study-content study-detail-content">
        <StudyDetailPanel studyId={studyId} />
      </div>
    </div>
  );
}

function StudyDetailPanel({ studyId }: { studyId: string }) {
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
      <header className="study-detail-heading">
        <div>
          <Link
            className="study-detail-back"
            href={{ pathname: "/studies", query: { visao: study.data.status } }}
          >
            <span aria-hidden="true">← </span> Voltar à lista de estudos
          </Link>
          <h1 className="section-title">{study.data.title}</h1>
          <StudyStatusBadge status={study.data.status} />
        </div>
        <Link
          href={`/studies/${study.data.id}/results`}
          className={buttonClassName("primary")}
        >
          Ver resultados ({study.data.responseCount})
        </Link>
      </header>

      {study.data.status === StudyStatus.DRAFT ? (
        <DraftSection study={study.data} />
      ) : (
        <PublishedSection study={study.data} />
      )}
    </>
  );
}
