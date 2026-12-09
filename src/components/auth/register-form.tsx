"use client";

import Link from "next/link";
import { type SubmitEvent, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { useLogin, useRegister } from "@/hooks/mutations";
import { LOGIN_PATH, RESEARCHER_HOME } from "@/lib/config/auth";
import { errorMessage, fieldError } from "@/services/api";
import { PasswordField } from "./password-field";

/**
 * Wireframe — researcher registration. Consumes `POST /api/auth/register`
 * and, on success, `POST /api/auth/login` with the same credentials.
 */
export function RegisterForm() {
  const register = useRegister();
  const login = useLogin();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const error = register.error;
  const isPending = register.isPending || login.isPending;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    register.mutate(
      { name, email, password },
      {
        onSuccess: () =>
          login.mutate(
            { email, password },
            {
              onSuccess: () => window.location.assign(RESEARCHER_HOME),
              // The account exists by now: registering again would fail, so
              // let the researcher sign in on the login page instead.
              onError: () =>
                window.location.assign(`${LOGIN_PATH}?registered=1`),
            },
          ),
      },
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="access-panel flex flex-col gap-4"
      noValidate
    >
      <h2 className="section-title">Crie sua conta</h2>

      {error && <Alert tone="error">{errorMessage(error)}</Alert>}

      <TextField
        label="Nome"
        name="name"
        autoComplete="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={fieldError(error, "name")}
        required
      />
      <TextField
        label="E-mail"
        type="email"
        name="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={fieldError(error, "email")}
        required
      />
      <PasswordField
        name="password"
        autoComplete="new-password"
        hint="Use ao menos 8 caracteres."
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={fieldError(error, "password")}
        required
      />

      <Button type="submit" disabled={isPending}>
        {isPending ? "Criando conta…" : "Criar conta"}
      </Button>

      <p className="text-sm">
        Já tem conta?{" "}
        <Link href="/login" className="underline">
          Entrar
        </Link>
      </p>
    </form>
  );
}
