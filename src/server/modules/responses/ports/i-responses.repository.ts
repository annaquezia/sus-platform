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
   * Stores the markings and the score in a single atomic write (NFR-06).
   * Idempotent per `(studyId, submissionId)`: sending the same submission
   * again, even concurrently, returns the record stored the first time.
   */
  createIfAbsent(
    input: CreateResponsePersistInput,
  ): Promise<SaveResponseResult>;
  /** The response stored for a submission, if it was ever recorded. */
  findBySubmission(
    studyId: string,
    submissionId: string,
  ): Promise<SusResponse | null>;
  /** Oldest first. */
  findAllByStudy(studyId: string): Promise<SusResponse[]>;
  findScoresByStudy(studyId: string): Promise<number[]>;
}
