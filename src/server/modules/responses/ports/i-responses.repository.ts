import type { SusResponse } from "@/domain/entities/sus-response.entity";

export interface CreateResponsePersistInput {
  studyId: string;
  code: string;
  submissionId: string;
  answers: number[];
  score: number;
}

export interface SaveResponseResult {
  response: SusResponse;
  /** `false` when this submission had already been stored. */
  created: boolean;
}

export interface IResponsesRepository {
  /**
   * Stores the markings and the score atomically while the study is open.
   * Submission and study closure must be serialized: a new response cannot
   * be stored after closure wins that ordering.
   * Idempotent per `(studyId, submissionId)`: sending the same submission
   * again, even concurrently or after closure, returns the original record.
   * Returns `null` when the study no longer accepts this new submission.
   */
  createIfAbsent(
    input: CreateResponsePersistInput,
  ): Promise<SaveResponseResult | null>;
  /** The response stored for a submission, if it was ever recorded. */
  findBySubmission(
    studyId: string,
    submissionId: string,
  ): Promise<SusResponse | null>;
  /** Oldest first. */
  findAllByStudy(studyId: string): Promise<SusResponse[]>;
  findScoresByStudy(studyId: string): Promise<number[]>;
}
