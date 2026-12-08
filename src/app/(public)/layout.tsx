import { PublicShell } from "@/components/layout/public-shell";

/** Layout of the pages anyone can open: landing, auth and participant link. */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return <PublicShell>{children}</PublicShell>;
}
