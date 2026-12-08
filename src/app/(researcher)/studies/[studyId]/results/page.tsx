import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/layout/loading-state";
import { StudyResultsContent } from "@/components/results/study-results-content";

export const metadata: Metadata = { title: "Resultados" };

/** `/studies/:studyId/results` */
export default function StudyResultsPage({
  params,
}: PageProps<"/studies/[studyId]/results">) {
  return (
    <Suspense fallback={<LoadingState />}>
      {params.then(({ studyId }) => (
        <StudyResultsContent studyId={studyId} />
      ))}
    </Suspense>
  );
}
