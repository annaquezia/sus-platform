import { and, eq, lte } from "drizzle-orm";
import { Session } from "@/domain/entities/session.entity";
import type { Database } from "@/server/core/database/client";
import { type SessionRow, sessions } from "@/server/core/database/schema";
import type {
  CreateSessionPersistInput,
  ISessionsRepository,
} from "@/server/modules/auth/ports/i-sessions.repository";

function toDomain(row: SessionRow): Session {
  return new Session(
    row.id,
    row.researcherId,
    row.tokenHash,
    row.expiresAt,
    row.createdAt,
  );
}

export class DrizzleSessionsRepository implements ISessionsRepository {
  constructor(private readonly database: Database) {}

  async create(input: CreateSessionPersistInput): Promise<Session> {
    const [row] = await this.database
      .insert(sessions)
      .values(input)
      .returning();

    if (!row) {
      throw new Error("Session insert returned no row.");
    }
    return toDomain(row);
  }

  async findByTokenHash(tokenHash: string): Promise<Session | null> {
    const [row] = await this.database
      .select()
      .from(sessions)
      .where(eq(sessions.tokenHash, tokenHash))
      .limit(1);

    return row ? toDomain(row) : null;
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    await this.database
      .delete(sessions)
      .where(eq(sessions.tokenHash, tokenHash));
  }

  async deleteExpiredByResearcher(
    researcherId: string,
    now: Date,
  ): Promise<void> {
    await this.database
      .delete(sessions)
      .where(
        and(
          eq(sessions.researcherId, researcherId),
          lte(sessions.expiresAt, now),
        ),
      );
  }
}
