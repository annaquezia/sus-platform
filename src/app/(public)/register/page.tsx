import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Criar conta" };

/** `/register` */
export default function RegisterPage() {
  return <RegisterForm />;
}
