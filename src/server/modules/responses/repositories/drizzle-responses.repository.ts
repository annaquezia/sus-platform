import { and, asc, eq } from "drizzle-orm";
import { SusResponse } from "@/domain/entities/sus-response.entity";
import { StudyStatus } from "@/domain/enums/study-status.enum";
import type { Database } from "@/server/core/database/client";
import {
  type ResponseRow,
  responses,
  studies,
} from "@/server/core/database/schema";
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
  ): Promise<SaveResponseResult | null> {
    return this.database.transaction(async (transaction) => {
      // Closing a study updates this same row. Keep its lock until the
      // response commits so closure and submission have one clear order.
      const [study] = await transaction
        .select({ status: studies.status })
        .from(studies)
        .where(eq(studies.id, input.studyId))
        .limit(1)
        .for("update");

      if (study?.status === StudyStatus.OPEN) {
        const [inserted] = await transaction
          .insert(responses)
          .values(input)
          .onConflictDoNothing({
            target: [responses.studyId, responses.submissionId],
          })
          .returning();

        if (inserted) {
          return { response: toDomain(inserted), created: true };
        }
      }

      // A retry still receives its original receipt after the study closes.
      const [existing] = await transaction
        .select()
        .from(responses)
        .where(
          and(
            eq(responses.studyId, input.studyId),
            eq(responses.submissionId, input.submissionId),
          ),
        )
        .limit(1);

      if (existing) {
        return { response: toDomain(existing), created: false };
      }
      if (study?.status !== StudyStatus.OPEN) {
        return null;
      }
      throw new Error("Response not found after a conflicting insert.");
    });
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
