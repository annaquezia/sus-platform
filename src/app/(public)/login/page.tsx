import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { LoadingState } from "@/components/layout/loading-state";

export const metadata: Metadata = { title: "Entrar" };

/** `/login` — the form reads `?redirect=`, hence the Suspense boundary. */
export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <LoginForm />
    </Suspense>
  );
}
