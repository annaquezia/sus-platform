import { LoadingState } from "@/components/layout/loading-state";

/**
 * Shared fallback of the researcher area. It is also the Suspense boundary
 * that lets every page below prerender its shell while client queries start.
 */
export default function ResearcherLoading() {
  return <LoadingState />;
}
