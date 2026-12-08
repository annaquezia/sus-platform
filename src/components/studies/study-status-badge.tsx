import { cn } from "@/lib/utils/cn";
import type { StudyStatus } from "@/types/studies";

const labels: Record<StudyStatus, string> = {
  DRAFT: "Rascunho",
  OPEN: "Aberto",
  CLOSED: "Encerrado",
};

const tones: Record<StudyStatus, string> = {
  DRAFT: "border-neutral-400 text-neutral-800",
  OPEN: "border-green-700 text-green-800",
  CLOSED: "border-neutral-900 text-neutral-900",
};

/** The status is always written out, never conveyed by color alone. */
export function StudyStatusBadge({ status }: { status: StudyStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border bg-white px-2 py-0.5 text-xs font-medium",
        tones[status],
      )}
    >
      {labels[status]}
    </span>
  );
}
