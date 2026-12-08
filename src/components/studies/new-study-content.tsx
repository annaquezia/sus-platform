"use client";

import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { StudyForm } from "@/components/studies/study-form";
import { useCreateStudy } from "@/hooks/mutations";
import { StudyNavigation } from "./study-navigation";

/**
 * Wireframe — creation of a draft (FR-01). Consumes `POST /api/studies` and
 * then opens the new study.
 */
export function NewStudyContent() {
  const router = useRouter();
  const createStudy = useCreateStudy();

  return (
    <div className="study-workspace">
      <StudyNavigation current="new" />
      <div className="study-content">
        <PageHeader
          title="Novo estudo"
          description="O estudo é salvo como rascunho e pode ser editado até ser publicado."
        />
        <section
          className="study-editor-card"
          aria-labelledby="study-editor-title"
        >
          <div className="study-editor-intro">
            <h2 id="study-editor-title" className="section-title">
              Dados do estudo
            </h2>
            <p>Todos os campos são obrigatórios.</p>
          </div>
          <StudyForm
            submitLabel="Salvar"
            isPending={createStudy.isPending}
            error={createStudy.error}
            onSubmit={(values) =>
              createStudy.mutate(values, {
                onSuccess: (study) => router.push(`/studies/${study.id}`),
              })
            }
          />
        </section>
      </div>
    </div>
  );
}
