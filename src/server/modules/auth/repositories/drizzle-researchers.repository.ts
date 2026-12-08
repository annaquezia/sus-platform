import { eq } from "drizzle-orm";
import { Researcher } from "@/domain/entities/researcher.entity";
import type { Database } from "@/server/core/database/client";
import { type ResearcherRow, researchers } from "@/server/core/database/schema";
import type {
  CreateResearcherPersistInput,
  IResearchersRepository,
} from "@/server/modules/auth/ports/i-researchers.repository";

function toDomain(row: ResearcherRow): Researcher {
  return new Researcher(
    row.id,
    row.name,
    row.email,
    row.passwordHash,
    row.createdAt,
  );
}

export class DrizzleResearchersRepository implements IResearchersRepository {
  constructor(private readonly database: Database) {}

  async createIfEmailIsFree(
    input: CreateResearcherPersistInput,
  ): Promise<Researcher | null> {
    const [row] = await this.database
      .insert(researchers)
      .values(input)
      .onConflictDoNothing({ target: researchers.email })
      .returning();

    return row ? toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<Researcher | null> {
    const [row] = await this.database
      .select()
      .from(researchers)
      .where(eq(researchers.email, email))
      .limit(1);

    return row ? toDomain(row) : null;
  }

  async findById(id: string): Promise<Researcher | null> {
    const [row] = await this.database
      .select()
      .from(researchers)
      .where(eq(researchers.id, id))
      .limit(1);

    return row ? toDomain(row) : null;
  }
}
