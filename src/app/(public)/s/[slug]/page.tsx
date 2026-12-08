import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/layout/loading-state";
import { ParticipantContent } from "@/components/participant/participant-content";

export const metadata: Metadata = { title: "Questionário" };

/**
 * `/s/:slug` — participant page behind the public link of a study.
 *
 * Server shell only: with Cache Components the route param is request data,
 * so it is unwrapped inside the Suspense boundary and the rest prerenders.
 */
export default function ParticipantPage({ params }: PageProps<"/s/[slug]">) {
  return (
    <Suspense fallback={<LoadingState />}>
      {params.then(({ slug }) => (
        <ParticipantContent slug={slug} />
      ))}
    </Suspense>
  );
}
