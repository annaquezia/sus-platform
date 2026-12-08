import { and, asc, eq } from "drizzle-orm";
import { SusResponse } from "@/domain/entities/sus-response.entity";
import type { Database } from "@/server/core/database/client";
import { type ResponseRow, responses } from "@/server/core/database/schema";
import type {
  CreateResponsePersistInput,
  IResponsesRepository,
  SaveResponseResult,
} from "@/server/modules/responses/ports/i-responses.repository";

function toDomain(row: ResponseRow): SusResponse {
  return new SusResponse(
    row.id,
    row.studyId,
    row.code,
    row.submissionId,
    row.answers,
    row.score,
    row.createdAt,
  );
}

export class DrizzleResponsesRepository implements IResponsesRepository {
  constructor(private readonly database: Database) {}

  async createIfAbsent(
    input: CreateResponsePersistInput,
  ): Promise<SaveResponseResult> {
    // One INSERT is one atomic write: either the whole response (markings and
    // score) is stored or nothing is. The unique index on
    // (study_id, submission_id) makes concurrent retries collapse into it.
    const [inserted] = await this.database
      .insert(responses)
      .values(input)
      .onConflictDoNothing({
        target: [responses.studyId, responses.submissionId],
      })
      .returning();

    if (inserted) {
      return { response: toDomain(inserted), created: true };
    }

    const existing = await this.findBySubmission(
      input.studyId,
      input.submissionId,
    );
    if (!existing) {
      throw new Error("Response not found after a conflicting insert.");
    }
    return { response: existing, created: false };
  }

  async findBySubmission(
    studyId: string,
    submissionId: string,
  ): Promise<SusResponse | null> {
    const [row] = await this.database
      .select()
      .from(responses)
      .where(
        and(
          eq(responses.studyId, studyId),
          eq(responses.submissionId, submissionId),
        ),
      )
      .limit(1);

    return row ? toDomain(row) : null;
  }

  async findAllByStudy(studyId: string): Promise<SusResponse[]> {
    const rows = await this.database
      .select()
      .from(responses)
      .where(eq(responses.studyId, studyId))
      .orderBy(asc(responses.createdAt), asc(responses.id));

    return rows.map(toDomain);
  }

  async findScoresByStudy(studyId: string): Promise<number[]> {
    const rows = await this.database
      .select({ score: responses.score })
      .from(responses)
      .where(eq(responses.studyId, studyId));

    return rows.map((row) => row.score);
  }
}
