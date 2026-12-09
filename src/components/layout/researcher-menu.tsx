"use client";

import { useLogout } from "@/hooks/mutations";
import { useMe } from "@/hooks/queries";

export function ResearcherName() {
  const { data: researcher } = useMe();

  return researcher ? (
    <span className="text-sm text-neutral-700">{researcher.name}</span>
  ) : null;
}

export function ResearcherLogout() {
  const logout = useLogout();

  function handleLogout() {
    logout.mutate(undefined, {
      // A full navigation drops every bit of client state of the old session.
      onSuccess: () => window.location.assign("/"),
    });
  }

  return (
    <div className="study-sidebar-logout">
      {logout.isError && (
        <span role="alert" className="text-sm text-red-700">
          Não foi possível sair. Tente novamente.
        </span>
      )}
      <button
        type="button"
        className="study-filter"
        onClick={handleLogout}
        disabled={logout.isPending}
      >
        <svg
          aria-hidden="true"
          className="study-nav-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 17l5-5-5-5M15 12H3m12-8h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
        </svg>
        <span>{logout.isPending ? "Saindo…" : "Sair"}</span>
      </button>
    </div>
  );
}
