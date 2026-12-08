import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/layout/loading-state";
import { StudiesContent } from "@/components/studies/studies-content";
import { resolveStudyView } from "@/components/studies/study-views";

export const metadata: Metadata = { title: "Estudos" };

export default function StudiesPage({ searchParams }: PageProps<"/studies">) {
  return (
    <Suspense fallback={<LoadingState />}>
      {searchParams.then(({ visao }) => {
        const view = resolveStudyView(visao);
        return <StudiesContent key={view} initialView={view} />;
      })}
    </Suspense>
  );
}
