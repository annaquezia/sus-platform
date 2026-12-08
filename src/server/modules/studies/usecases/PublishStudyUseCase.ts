import type { Study } from "@/domain/entities/study.entity";
import { ConflictError } from "@/server/core/errors/app-error";
import { ErrorCode } from "@/server/core/errors/error-code";
import type { ICodeGenerator } from "@/server/core/ports/i-code-generator.port";
import type { IStudiesRepository } from "@/server/modules/studies/ports/i-studies.repository";
import { findOwnedStudyOrThrow } from "@/server/modules/studies/study-access";

/** 32^10 possible links: long enough that they cannot be guessed. */
const PUBLIC_SLUG_LENGTH = 10;

export interface PublishStudyInput {
  studyId: string;
  researcherId: string;
}

/**
 * FR-02: opens a draft for responses and assigns the slug of its public link
 * (`/s/<slug>`).
 */
export class PublishStudyUseCase {
  constructor(
    private readonly studies: IStudiesRepository,
    private readonly codes: ICodeGenerator,
  ) {}

  async execute(input: PublishStudyInput): Promise<Study> {
    const study = await findOwnedStudyOrThrow(
      this.studies,
      input.studyId,
      input.researcherId,
    );

    const published = study.canBePublished()
      ? await this.studies.publish(
          study.id,
          this.codes.generate(PUBLIC_SLUG_LENGTH).toLowerCase(),
          new Date(),
        )
      : null;

    if (!published) {
      throw new ConflictError(
        "Apenas estudos em rascunho podem ser publicados.",
        ErrorCode.INVALID_STUDY_TRANSITION,
      );
    }
    return published;
  }
}
