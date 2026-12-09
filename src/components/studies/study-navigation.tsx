"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ResearcherLogout } from "@/components/layout/researcher-menu";
import type { Study } from "@/types/studies";
import { type StudyView, studyGroups } from "./study-views";

interface StudyNavigationProps {
  current?: StudyView | "new" | "about";
  onSelect?: (view: StudyView) => void;
  studies?: Study[];
}

export function StudyNavigation({
  current,
  onSelect,
  studies,
}: StudyNavigationProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const mobileMenu = useRef<HTMLButtonElement>(null);

  function filter(view: StudyView, label: string, icon: string, child = false) {
    const className = child
      ? "study-filter study-filter-child"
      : "study-filter";
    const content = (
      <>
        <span className={`study-nav-icon ${icon}`} aria-hidden="true" />
        <span>{label}</span>
        {child && studies && (
          <span className="study-filter-count">
            {studies.filter(({ status }) => status === view).length}
          </span>
        )}
      </>
    );
    if (!onSelect) {
      return (
        <Link
          key={view}
          className={className}
          href={{
            pathname: "/studies",
            query: view === "overview" ? undefined : { visao: view },
          }}
        >
          {content}
        </Link>
      );
    }
    return (
      <button
        key={view}
        className={className}
        type="button"
        aria-pressed={current === view}
        onClick={() => {
          setMenuOpen(false);
          onSelect(view);
        }}
      >
        {content}
      </button>
    );
  }

  return (
    <aside
      className="study-sidebar"
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          setMenuOpen(false);
          mobileMenu.current?.focus();
        }
      }}
    >
      <button
        type="button"
        ref={mobileMenu}
        className="study-mobile-menu button outline"
        aria-expanded={menuOpen}
        aria-controls="study-navigation"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        Menu do pesquisador <span aria-hidden="true" />
      </button>
      <nav
        id="study-navigation"
        aria-label="Área do pesquisador"
        data-expanded={menuOpen}
      >
        <div className="study-filters">
          {filter("overview", "Visão geral", "overview")}
          <Link
            className="study-filter"
            href="/studies/new"
            aria-current={current === "new" ? "page" : undefined}
          >
            <span className="study-nav-icon create" aria-hidden="true" />
            <span>Novo estudo</span>
          </Link>
        </div>
        <div className="study-filters">
          {filter("all", "Por situação", "status")}
          {studyGroups.map(({ id, label, color }) =>
            filter(id, label, color, true),
          )}
        </div>
        <div className="study-filters">
          <Link
            className="study-filter"
            href="/studies/about"
            aria-current={current === "about" ? "page" : undefined}
          >
            <span className="study-nav-icon help" aria-hidden="true">
              ?
            </span>
            <span>Sobre a escala SUS</span>
          </Link>
        </div>
        <ResearcherLogout />
      </nav>
    </aside>
  );
}
