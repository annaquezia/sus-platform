"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type SubmitEvent, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { useLogin } from "@/hooks/mutations";
import { RESEARCHER_HOME } from "@/lib/config/auth";
import { errorMessage, fieldError } from "@/services/api";
import { PasswordField } from "./password-field";

/** Only paths inside the researcher area are accepted as a return address. */
function resolveRedirect(target: string | null): string {
  return target?.startsWith(RESEARCHER_HOME) ? target : RESEARCHER_HOME;
}

/**
 * Wireframe — login screen. Consumes `POST /api/auth/login`.
 */
export function LoginForm() {
  const searchParams = useSearchParams();
  const login = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    login.mutate(
      { email, password },
      {
        // A full navigation lets the proxy see the new session cookie.
        onSuccess: () =>
          window.location.assign(resolveRedirect(searchParams.get("redirect"))),
      },
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="access-panel flex flex-col gap-4"
      noValidate
    >
      <h2 className="section-title">Entrar</h2>

      {searchParams.has("registered") && !login.isError && (
        <Alert tone="success">
          Conta criada. Entre com seu e-mail e sua senha.
        </Alert>
      )}
      {login.isError && <Alert tone="error">{errorMessage(login.error)}</Alert>}

      <TextField
        label="E-mail"
        type="email"
        name="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={fieldError(login.error, "email")}
        required
      />
      <PasswordField
        name="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={fieldError(login.error, "password")}
        required
      />

      <Button type="submit" disabled={login.isPending}>
        {login.isPending ? "Entrando…" : "Entrar"}
      </Button>

      <p className="text-sm">
        Ainda não tem conta?{" "}
        <Link href="/register" className="underline">
          Cadastre-se
        </Link>
      </p>
    </form>
  );
}
