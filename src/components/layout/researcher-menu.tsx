"use client";

import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/mutations";
import { useMe } from "@/hooks/queries";

/**
 * Wireframe — name of the signed-in researcher and the logout button.
 * Consumes `GET /api/auth/me` and `POST /api/auth/logout`.
 */
export function ResearcherMenu() {
  const { data: researcher } = useMe();
  const logout = useLogout();

  function handleLogout() {
    logout.mutate(undefined, {
      // A full navigation drops every bit of client state of the old session.
      onSuccess: () => window.location.assign("/"),
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {researcher && (
        <span className="text-sm text-neutral-700">{researcher.name}</span>
      )}
      {logout.isError && (
        <span role="alert" className="text-sm text-red-700">
          Não foi possível sair. Tente novamente.
        </span>
      )}
      <Button
        variant="secondary"
        onClick={handleLogout}
        disabled={logout.isPending}
      >
        Sair
      </Button>
    </div>
  );
}
