/**
 * Pure domain entity for one accepted answer to the SUS questionnaire.
 *
 * Named `SusResponse` (not `Response`) to stay clear of the Web `Response`
 * class used all over the HTTP layer. It carries the ten original markings
 * together with the computed score (BR-06) and no participant identifier.
 */
export class SusResponse {
  constructor(
    public readonly id: string,
    public readonly studyId: string,
    /** Code the research team uses to refer to this submission. */
    public readonly code: string,
    /** Idempotency key sent by the participant's browser. */
    public readonly submissionId: string,
    /** Ten integers from 1 to 5, in questionnaire order. */
    public readonly answers: readonly number[],
    /** 0 to 100 SUS points, in steps of 2.5. */
    public readonly score: number,
    public readonly createdAt: Date,
  ) {}
}
