import type { Study } from "@/domain/entities/study.entity";
import { type SusSummary, summarizeSusScores } from "@/domain/sus-summary";
import type { IResponsesRepository } from "@/server/modules/responses/ports/i-responses.repository";
import type { IStudiesRepository } from "@/server/modules/studies/ports/i-studies.repository";
import { findOwnedStudyOrThrow } from "@/server/modules/studies/study-access";

export interface GetStudyResultsInput {
  studyId: string;
  researcherId: string;
}

export interface GetStudyResultsOutput {
  study: Study;
  summary: SusSummary;
}

/** FR-07: aggregated results of a study (total, mean, minimum and maximum). */
export class GetStudyResultsUseCase {
  constructor(
    private readonly studies: IStudiesRepository,
    private readonly responses: IResponsesRepository,
  ) {}

  async execute(input: GetStudyResultsInput): Promise<GetStudyResultsOutput> {
    const study = await findOwnedStudyOrThrow(
      this.studies,
      input.studyId,
      input.researcherId,
    );
    const scores = await this.responses.findScoresByStudy(study.id);

    return { study, summary: summarizeSusScores(scores) };
  }
}
