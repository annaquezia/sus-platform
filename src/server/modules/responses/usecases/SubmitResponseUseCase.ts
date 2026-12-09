import type { SusResponse } from "@/domain/entities/sus-response.entity";
import { RespostasSusInvalidas } from "@/domain/sus.mts";
import { type ScoredSusAnswers, scoreSusAnswers } from "@/domain/sus-answers";
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@/server/core/errors/app-error";
import { ErrorCode } from "@/server/core/errors/error-code";
import type { ICodeGenerator } from "@/server/core/ports/i-code-generator.port";
import type { IResponsesRepository } from "@/server/modules/responses/ports/i-responses.repository";
import type { IStudiesRepository } from "@/server/modules/studies/ports/i-studies.repository";

/** 32^8 codes per study; a clash would only make the participant retry. */
const RESPONSE_CODE_LENGTH = 8;

export interface SubmitResponseInput {
  publicSlug: string;
  /** Idempotency key generated once per attempt by the participant's browser. */
  submissionId: string;
  /** Raw markings; validated by the SUS core, never coerced. */
  answers: unknown;
}

export interface SubmitResponseOutput {
  response: SusResponse;
  /**
   * `false` when the same submission had already been recorded. The first
   * content stored for a `submissionId` is the one that counts.
   */
  created: boolean;
}

/**
 * FR-05 and FR-06: validates one answer to the questionnaire, computes its SUS
 * score on the server and stores both together.
 */
export class SubmitResponseUseCase {
  constructor(
    private readonly studies: IStudiesRepository,
    private readonly responses: IResponsesRepository,
    private readonly codes: ICodeGenerator,
  ) {}

  async execute(input: SubmitResponseInput): Promise<SubmitResponseOutput> {
    const study = await this.studies.findByPublicSlug(input.publicSlug);
    if (!study?.isPublished()) {
      throw new NotFoundError("Estudo não encontrado.");
    }
    if (!study.isAcceptingResponses()) {
      return this.replayOrReject(study.id, input.submissionId);
    }

    const { answers, score } = this.score(input.answers);

    const saved = await this.responses.createIfAbsent({
      studyId: study.id,
      code: this.codes.generate(RESPONSE_CODE_LENGTH),
      submissionId: input.submissionId,
      answers,
      score,
    });
    // The repository checks again under the same lock used by closure.
    return saved ?? this.replayOrReject(study.id, input.submissionId);
  }

  /**
   * A closed study takes nothing new, but a retry of a submission stored
   * before it closed still gets its receipt: the participant must not be told
   * that a recorded response was refused.
   */
  private async replayOrReject(
    studyId: string,
    submissionId: string,
  ): Promise<SubmitResponseOutput> {
    const stored = await this.responses.findBySubmission(studyId, submissionId);
    if (stored) {
      return { response: stored, created: false };
    }

    throw new ConflictError(
      "Este estudo foi encerrado e não aceita novas respostas.",
      ErrorCode.STUDY_NOT_ACCEPTING_RESPONSES,
    );
  }

  /** Invalid markings are an input error, reported with the core's message. */
  private score(rawAnswers: unknown): ScoredSusAnswers {
    try {
      return scoreSusAnswers(rawAnswers);
    } catch (error) {
      if (error instanceof RespostasSusInvalidas) {
        throw new ValidationError(
          error.message,
          undefined,
          ErrorCode.INVALID_SUS_ANSWERS,
        );
      }
      throw error;
    }
  }
}
