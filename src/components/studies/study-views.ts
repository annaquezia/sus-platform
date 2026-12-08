import { StudyStatus } from "@/domain/enums/study-status.enum";

export const studyGroups = [
  { id: StudyStatus.DRAFT, label: "Rascunhos", color: "draft" },
  { id: StudyStatus.OPEN, label: "Em aberto", color: "open" },
  { id: StudyStatus.CLOSED, label: "Encerrados", color: "closed" },
] as const;

export type StudyView = StudyStatus | "overview" | "all";

export function resolveStudyView(
  value: string | string[] | undefined,
): StudyView {
  if (value === "all") return value;
  return studyGroups.find(({ id }) => id === value)?.id ?? "overview";
}
