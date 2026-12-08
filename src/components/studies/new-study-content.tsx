"use client";

import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { StudyForm } from "@/components/studies/study-form";
import { useCreateStudy } from "@/hooks/mutations";

/**
 * Wireframe — creation of a draft (FR-01). Consumes `POST /api/studies` and
 * then opens the new study.
 */
export function NewStudyContent() {
  const router = useRouter();
  const createStudy = useCreateStudy();

  return (
    <>
      <PageHeader
        title="Novo estudo"
        description="O estudo é salvo como rascunho e pode ser editado até ser publicado."
      />
      <StudyForm
        submitLabel="Salvar rascunho"
        isPending={createStudy.isPending}
        error={createStudy.error}
        onSubmit={(values) =>
          createStudy.mutate(values, {
            onSuccess: (study) => router.push(`/studies/${study.id}`),
          })
        }
      />
    </>
  );
}
