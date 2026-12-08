import type { Study } from "@/domain/entities/study.entity";
import { ConflictError } from "@/server/core/errors/app-error";
import { ErrorCode } from "@/server/core/errors/error-code";
import type { IStudiesRepository } from "@/server/modules/studies/ports/i-studies.repository";
import { findOwnedStudyOrThrow } from "@/server/modules/studies/study-access";

export interface CloseStudyInput {
  studyId: string;
  researcherId: string;
}

/**
 * FR-02: stops the collection. The responses already stored are kept and the
 * public page starts telling participants that the study is closed.
 */
export class CloseStudyUseCase {
  constructor(private readonly studies: IStudiesRepository) {}

  async execute(input: CloseStudyInput): Promise<Study> {
    const study = await findOwnedStudyOrThrow(
      this.studies,
      input.studyId,
      input.researcherId,
    );

    const closed = study.canBeClosed()
      ? await this.studies.close(study.id, new Date())
      : null;

    if (!closed) {
      throw new ConflictError(
        "Apenas estudos abertos podem ser encerrados.",
        ErrorCode.INVALID_STUDY_TRANSITION,
      );
    }
    return closed;
  }
}
