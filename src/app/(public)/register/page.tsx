import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Criar conta" };

/** `/register` */
export default function RegisterPage() {
  return (
    <AuthLayout
      title="Crie sua conta de pesquisador"
      description="Crie estudos, acompanhe a coleta e consulte os resultados."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
