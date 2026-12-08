import type { Metadata } from "next";
import { StudiesContent } from "@/components/studies/studies-content";

export const metadata: Metadata = { title: "Estudos" };

/** `/studies` — lightweight server shell; data is fetched by the content. */
export default function StudiesPage() {
  return <StudiesContent />;
}
