import type { Study } from "@/domain/entities/study.entity";
import { ConflictError } from "@/server/core/errors/app-error";
import { ErrorCode } from "@/server/core/errors/error-code";
import type { IStudiesRepository } from "@/server/modules/studies/ports/i-studies.repository";
import { findOwnedStudyOrThrow } from "@/server/modules/studies/study-access";

export interface UpdateStudyInput {
  studyId: string;
  researcherId: string;
  title?: string;
  systemName?: string;
  description?: string;
}

/**
 * FR-01: edits a draft. Published studies are frozen so every participant
 * answers about the same title and description.
 */
export class UpdateStudyUseCase {
  constructor(private readonly studies: IStudiesRepository) {}

  async execute(input: UpdateStudyInput): Promise<Study> {
    const { studyId, researcherId, ...changes } = input;
    const study = await findOwnedStudyOrThrow(
      this.studies,
      studyId,
      researcherId,
    );

    const updated = study.canBeEdited()
      ? await this.studies.updateDraft(study.id, changes)
      : null;

    if (!updated) {
      throw new ConflictError(
        "Apenas estudos em rascunho podem ser editados.",
        ErrorCode.STUDY_NOT_EDITABLE,
      );
    }
    return updated;
  }
}
