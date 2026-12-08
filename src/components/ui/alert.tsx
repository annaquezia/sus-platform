import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type Tone = "error" | "success" | "info";

const tones: Record<Tone, string> = {
  error: "border-red-700 bg-red-50 text-red-900",
  success: "border-green-700 bg-green-50 text-green-900",
  info: "border-neutral-400 bg-white text-neutral-800",
};

interface AlertProps {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}

/**
 * Inline message. Errors are announced immediately by screen readers
 * (`role="alert"`); the other tones wait for the reader to be idle.
 */
export function Alert({ tone = "info", children, className }: AlertProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-md border px-4 py-3 text-sm",
        tones[tone],
        className,
      )}
    >
      {children}
    </div>
  );
}
