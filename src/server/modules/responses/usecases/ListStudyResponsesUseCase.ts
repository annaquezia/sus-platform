import type { Study } from "@/domain/entities/study.entity";
import type { SusResponse } from "@/domain/entities/sus-response.entity";
import type { IResponsesRepository } from "@/server/modules/responses/ports/i-responses.repository";
import type { IStudiesRepository } from "@/server/modules/studies/ports/i-studies.repository";
import { findOwnedStudyOrThrow } from "@/server/modules/studies/study-access";

export interface ListStudyResponsesInput {
  studyId: string;
  researcherId: string;
}

export interface ListStudyResponsesOutput {
  study: Study;
  responses: SusResponse[];
}

/** FR-07: individual results of a study (code, ten markings and score). */
export class ListStudyResponsesUseCase {
  constructor(
    private readonly studies: IStudiesRepository,
    private readonly responses: IResponsesRepository,
  ) {}

  async execute(
    input: ListStudyResponsesInput,
  ): Promise<ListStudyResponsesOutput> {
    const study = await findOwnedStudyOrThrow(
      this.studies,
      input.studyId,
      input.researcherId,
    );
    const responses = await this.responses.findAllByStudy(study.id);

    return { study, responses };
  }
}
