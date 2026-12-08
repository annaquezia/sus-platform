import type { Study } from "@/domain/entities/study.entity";
import type { IStudiesRepository } from "@/server/modules/studies/ports/i-studies.repository";

export interface ListStudiesInput {
  researcherId: string;
}

/** FR-01: lists the studies of the signed-in researcher, newest first. */
export class ListStudiesUseCase {
  constructor(private readonly studies: IStudiesRepository) {}

  execute(input: ListStudiesInput): Promise<Study[]> {
    return this.studies.findAllByResearcher(input.researcherId);
  }
}
