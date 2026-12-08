import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/layout/loading-state";
import { StudyDetailContent } from "@/components/studies/study-detail-content";

export const metadata: Metadata = { title: "Estudo" };

/** `/studies/:studyId` — the param is unwrapped inside the Suspense boundary. */
export default function StudyDetailPage({
  params,
}: PageProps<"/studies/[studyId]">) {
  return (
    <Suspense fallback={<LoadingState />}>
      {params.then(({ studyId }) => (
        <StudyDetailContent studyId={studyId} />
      ))}
    </Suspense>
  );
}
