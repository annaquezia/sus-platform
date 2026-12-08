"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LoadingState } from "@/components/layout/loading-state";
import { PageHeader } from "@/components/layout/page-header";
import { StaleDataNotice } from "@/components/layout/stale-data-notice";
import { StudyStatusBadge } from "@/components/studies/study-status-badge";
import { Alert } from "@/components/ui/alert";
import { buttonClassName } from "@/components/ui/button";
import { useStudies } from "@/hooks/queries";
import { errorMessage } from "@/services/api";
import { StudyNavigation } from "./study-navigation";
import { studyGroups as groups, type StudyView } from "./study-views";

export function StudiesContent({ initialView }: { initialView: StudyView }) {
  const studies = useStudies();
  const [view, setView] = useState<StudyView>(initialView);
  const [statusFilter, setStatusFilter] =
    useState<Exclude<StudyView, "overview">>("all");
  const heading = useRef<HTMLHeadingElement>(null);
  const focusList = useRef<StudyView | null>(null);

  useEffect(() => {
    if (focusList.current === view) {
      heading.current?.focus();
      focusList.current = null;
    }
  }, [view]);

  function openList(target: StudyView) {
    if (target === view) heading.current?.focus();
    else focusList.current = target;
    setView(target);
  }

  const dataset = studies.data?.data ?? [];
  const filter = view === "all" ? statusFilter : view;
  const visible =
    filter === "all"
      ? dataset
      : dataset.filter(({ status }) => status === filter);
  const statusChoices = [{ id: "all" as const, label: "Todos" }, ...groups];
  const summary =
    visible.length === 1
      ? "1 estudo encontrado"
      : `${visible.length} estudos encontrados`;
  const selectedTitle =
    groups.find(({ id }) => id === view)?.label ?? "Estudos por situação";

  return (
    <div className="study-workspace">
      <StudyNavigation
        current={view}
        onSelect={openList}
        studies={studies.data?.data}
      />
      <div className="study-content">
        <PageHeader
          title="Meus estudos"
          description="Organize suas avaliações de usabilidade com a escala SUS."
          actions={
            view === "overview" ? (
              <Link href="/studies/new" className={buttonClassName()}>
                Criar estudo
              </Link>
            ) : undefined
          }
        />
        {studies.isPending && <LoadingState />}
        {studies.isError &&
          (studies.data ? (
            <StaleDataNotice />
          ) : (
            <Alert tone="error">{errorMessage(studies.error)}</Alert>
          ))}
        {studies.data &&
          (view === "overview" ? (
            <section className="study-panel" aria-labelledby="study-view-title">
              <h2 id="study-view-title" ref={heading} tabIndex={-1}>
                Visão geral
              </h2>
              <ul className="study-overview">
                {groups.map(({ id, label, color }) => (
                  <li key={id}>
                    <button
                      type="button"
                      className={`study-overview-card ${color}`}
                      onClick={() => openList(id)}
                    >
                      <span className="study-overview-label">{label}</span>
                      <span className="study-overview-count">
                        {dataset.filter(({ status }) => status === id).length}
                      </span>
                      <span className="study-overview-arrow" aria-hidden="true">
                        →
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <section className="study-panel" aria-labelledby="study-view-title">
              <h2 id="study-view-title" ref={heading} tabIndex={-1}>
                {selectedTitle}
              </h2>
              {view === "all" && (
                <fieldset
                  className="study-inline-filters"
                  aria-controls="study-filter-results"
                >
                  <legend>Filtrar por situação</legend>
                  <div>
                    {statusChoices.map(({ id, label }) => (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={statusFilter === id}
                        onClick={() => setStatusFilter(id)}
                      >
                        <span>{label}</span>
                        <span className="inline-filter-count">
                          {id === "all"
                            ? dataset.length
                            : dataset.filter(({ status }) => status === id)
                                .length}
                        </span>
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
              <div id="study-filter-results">
                {view === "all" && (
                  <p className="study-filter-summary" role="status">
                    {summary}
                  </p>
                )}
                {visible.length > 0 ? (
                  <table
                    className="study-table study-table-enhanced"
                    aria-labelledby="study-view-title"
                  >
                    <thead>
                      <tr>
                        <th scope="col">Estudo</th>
                        <th scope="col">Situação</th>
                        <th scope="col">Respostas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((study) => (
                        <tr key={study.id}>
                          <th scope="row">
                            <Link
                              className="study-row-title"
                              href={`/studies/${study.id}`}
                            >
                              {study.title}
                            </Link>
                            <span className="study-system">
                              {study.systemName}
                            </span>
                          </th>
                          <td>
                            <StudyStatusBadge status={study.status} />
                          </td>
                          <td className="study-response-count">
                            {study.responseCount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="study-empty">Nenhum estudo nesta situação.</p>
                )}
              </div>
            </section>
          ))}
      </div>
    </div>
  );
}
