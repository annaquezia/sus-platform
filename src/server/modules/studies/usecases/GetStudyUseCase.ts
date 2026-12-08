import type { Study } from "@/domain/entities/study.entity";
import type { IStudiesRepository } from "@/server/modules/studies/ports/i-studies.repository";
import { findOwnedStudyOrThrow } from "@/server/modules/studies/study-access";

export interface GetStudyInput {
  studyId: string;
  researcherId: string;
}

export class GetStudyUseCase {
  constructor(private readonly studies: IStudiesRepository) {}

  execute(input: GetStudyInput): Promise<Study> {
    return findOwnedStudyOrThrow(
      this.studies,
      input.studyId,
      input.researcherId,
    );
  }
}
