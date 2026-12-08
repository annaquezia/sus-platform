import type { Metadata } from "next";
import { NewStudyContent } from "@/components/studies/new-study-content";

export const metadata: Metadata = { title: "Novo estudo" };

/** `/studies/new` */
export default function NewStudyPage() {
  return <NewStudyContent />;
}
