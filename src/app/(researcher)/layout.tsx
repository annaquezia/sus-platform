import { ResearcherShell } from "@/components/layout/researcher-shell";

/**
 * Layout of the researcher area. Access is gated twice: `src/proxy.ts`
 * redirects signed-out visitors, and the API rejects any call without a valid
 * session.
 */
export default function ResearcherLayout({ children }: LayoutProps<"/">) {
  return <ResearcherShell>{children}</ResearcherShell>;
}
