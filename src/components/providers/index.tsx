import type { ReactNode } from "react";
import { QueryProvider } from "./query-provider";

/**
 * Root providers composition, mounted once by the root layout. New providers
 * (theme, toasts...) get their own file and are nested here.
 */
export function Providers({ children }: { children: ReactNode }) {
  return <QueryProvider>{children}</QueryProvider>;
}
