import { and, desc, eq, getTableColumns, type SQL } from "drizzle-orm";
import { Study } from "@/domain/entities/study.entity";
import { StudyStatus } from "@/domain/enums/study-status.enum";
import type { Database } from "@/server/core/database/client";
import {
  responses,
  type StudyRow,
  studies,
} from "@/server/core/database/schema";
import type {
  CreateStudyPersistInput,
  IStudiesRepository,
  UpdateStudyPersistInput,
} from "@/server/modules/studies/ports/i-studies.repository";

type StudyRowWithCount = StudyRow & { responseCount: number };

function toDomain(row: StudyRowWithCount): Study {
  return new Study(
    row.id,
    row.researcherId,
    row.title,
    row.systemName,
    row.description,
    row.status,
    row.publicSlug,
    row.publishedAt,
    row.closedAt,
    row.createdAt,
    row.updatedAt,
    row.responseCount,
  );
}

export class DrizzleStudiesRepository implements IStudiesRepository {
  constructor(private readonly database: Database) {}

  async create(input: CreateStudyPersistInput): Promise<Study> {
    const [row] = await this.database.insert(studies).values(input).returning();

    if (!row) {
      throw new Error("Study insert returned no row.");
    }
    return toDomain({ ...row, responseCount: 0 });
  }

  async findAllByResearcher(researcherId: string): Promise<Study[]> {
    const rows = await this.selectWithCount(
      eq(studies.researcherId, researcherId),
    ).orderBy(desc(studies.createdAt));

    return rows.map(toDomain);
  }

  async findById(id: string): Promise<Study | null> {
    const [row] = await this.selectWithCount(eq(studies.id, id)).limit(1);
    return row ? toDomain(row) : null;
  }

  async findByPublicSlug(publicSlug: string): Promise<Study | null> {
    const [row] = await this.selectWithCount(
      eq(studies.publicSlug, publicSlug),
    ).limit(1);
    return row ? toDomain(row) : null;
  }

  updateDraft(
    id: string,
    changes: UpdateStudyPersistInput,
  ): Promise<Study | null> {
    return this.updateWhileIn(id, StudyStatus.DRAFT, changes);
  }

  publish(
    id: string,
    publicSlug: string,
    publishedAt: Date,
  ): Promise<Study | null> {
    return this.updateWhileIn(id, StudyStatus.DRAFT, {
      status: StudyStatus.OPEN,
      publicSlug,
      publishedAt,
    });
  }

  close(id: string, closedAt: Date): Promise<Study | null> {
    return this.updateWhileIn(id, StudyStatus.OPEN, {
      status: StudyStatus.CLOSED,
      closedAt,
    });
  }

  /** Studies together with how many responses each one has. */
  private selectWithCount(where: SQL) {
    return this.database
      .select({
        ...getTableColumns(studies),
        responseCount: this.database.$count(
          responses,
          eq(responses.studyId, studies.id),
        ),
      })
      .from(studies)
      .where(where);
  }

  /** Applies the change only if the study is still in `expectedStatus`. */
  private async updateWhileIn(
    id: string,
    expectedStatus: StudyStatus,
    changes: Partial<typeof studies.$inferInsert>,
  ): Promise<Study | null> {
    const [updated] = await this.database
      .update(studies)
      .set({ ...changes, updatedAt: new Date() })
      .where(and(eq(studies.id, id), eq(studies.status, expectedStatus)))
      .returning({ id: studies.id });

    return updated ? this.findById(updated.id) : null;
  }
}
