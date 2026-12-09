import type { StudyStatus } from "@/types/studies";

const labels: Record<StudyStatus, string> = {
  DRAFT: "Rascunho",
  OPEN: "Em aberto",
  CLOSED: "Encerrado",
};

/** The status is always written out, independently of its color. */
export function StudyStatusBadge({ status }: { status: StudyStatus }) {
  return (
    <span className={`study-badge ${status.toLowerCase()}`}>
      {labels[status]}
    </span>
  );
}
