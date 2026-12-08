import type { Study } from "@/domain/entities/study.entity";
import type { IStudiesRepository } from "@/server/modules/studies/ports/i-studies.repository";

export interface CreateStudyInput {
  researcherId: string;
  title: string;
  systemName: string;
  description: string;
}

/** FR-01: saves a new study as a draft. */
export class CreateStudyUseCase {
  constructor(private readonly studies: IStudiesRepository) {}

  execute(input: CreateStudyInput): Promise<Study> {
    return this.studies.create(input);
  }
}
