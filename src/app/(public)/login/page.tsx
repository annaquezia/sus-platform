import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "@/components/auth/login-form";
import { LoadingState } from "@/components/layout/loading-state";

export const metadata: Metadata = { title: "Entrar" };

/** `/login` — the form reads `?redirect=`, hence the Suspense boundary. */
export default function LoginPage() {
  return (
    <AuthLayout
      variant="login"
      title="Área do pesquisador"
      description="Entre para acessar seus estudos de usabilidade."
    >
      <Suspense fallback={<LoadingState />}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
