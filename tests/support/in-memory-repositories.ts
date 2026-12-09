import { randomUUID } from "node:crypto";
import { Researcher } from "@/domain/entities/researcher.entity";
import { Session } from "@/domain/entities/session.entity";
import { Study } from "@/domain/entities/study.entity";
import { SusResponse } from "@/domain/entities/sus-response.entity";
import { StudyStatus } from "@/domain/enums/study-status.enum";
import type {
  CreateResearcherPersistInput,
  IResearchersRepository,
} from "@/server/modules/auth/ports/i-researchers.repository";
import type {
  CreateSessionPersistInput,
  ISessionsRepository,
} from "@/server/modules/auth/ports/i-sessions.repository";
import type {
  CreateResponsePersistInput,
  IResponsesRepository,
  SaveResponseResult,
} from "@/server/modules/responses/ports/i-responses.repository";
import type {
  CreateStudyPersistInput,
  IStudiesRepository,
  UpdateStudyPersistInput,
} from "@/server/modules/studies/ports/i-studies.repository";

/**
 * In-memory implementations of the repository ports. Use cases depend only on
 * the ports, so these let the tests run without a database.
 */

export class InMemoryResearchersRepository implements IResearchersRepository {
  readonly items: Researcher[] = [];

  async createIfEmailIsFree(
    input: CreateResearcherPersistInput,
  ): Promise<Researcher | null> {
    if (this.items.some((item) => item.email === input.email)) {
      return null;
    }
    const researcher = new Researcher(
      randomUUID(),
      input.name,
      input.email,
      input.passwordHash,
      new Date(),
    );
    this.items.push(researcher);
    return researcher;
  }

  async findByEmail(email: string): Promise<Researcher | null> {
    return this.items.find((item) => item.email === email) ?? null;
  }

  async findById(id: string): Promise<Researcher | null> {
    return this.items.find((item) => item.id === id) ?? null;
  }
}

export class InMemorySessionsRepository implements ISessionsRepository {
  readonly items: Session[] = [];

  async create(input: CreateSessionPersistInput): Promise<Session> {
    const session = new Session(
      randomUUID(),
      input.researcherId,
      input.tokenHash,
      input.expiresAt,
      new Date(),
    );
    this.items.push(session);
    return session;
  }

  async findByTokenHash(tokenHash: string): Promise<Session | null> {
    return this.items.find((item) => item.tokenHash === tokenHash) ?? null;
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    const index = this.items.findIndex((item) => item.tokenHash === tokenHash);
    if (index >= 0) {
      this.items.splice(index, 1);
    }
  }

  async deleteExpiredByResearcher(
    researcherId: string,
    now: Date,
  ): Promise<void> {
    const kept = this.items.filter(
      (item) => item.researcherId !== researcherId || !item.isExpired(now),
    );
    this.items.splice(0, this.items.length, ...kept);
  }
}

export class InMemoryStudiesRepository implements IStudiesRepository {
  readonly items: Study[] = [];

  async create(input: CreateStudyPersistInput): Promise<Study> {
    const now = new Date();
    const study = new Study(
      randomUUID(),
      input.researcherId,
      input.title,
      input.systemName,
      input.description,
      StudyStatus.DRAFT,
      null,
      null,
      null,
      now,
      now,
    );
    this.items.push(study);
    return study;
  }

  async findAllByResearcher(researcherId: string): Promise<Study[]> {
    return this.items
      .filter((item) => item.researcherId === researcherId)
      .reverse();
  }

  async findById(id: string): Promise<Study | null> {
    return this.items.find((item) => item.id === id) ?? null;
  }

  async findByPublicSlug(publicSlug: string): Promise<Study | null> {
    return this.items.find((item) => item.publicSlug === publicSlug) ?? null;
  }

  async updateDraft(
    id: string,
    changes: UpdateStudyPersistInput,
  ): Promise<Study | null> {
    return this.replaceWhileIn(id, StudyStatus.DRAFT, (study) => ({
      title: changes.title ?? study.title,
      systemName: changes.systemName ?? study.systemName,
      description: changes.description ?? study.description,
    }));
  }

  async publish(
    id: string,
    publicSlug: string,
    publishedAt: Date,
  ): Promise<Study | null> {
    return this.replaceWhileIn(id, StudyStatus.DRAFT, () => ({
      status: StudyStatus.OPEN,
      publicSlug,
      publishedAt,
    }));
  }

  async close(id: string, closedAt: Date): Promise<Study | null> {
    return this.replaceWhileIn(id, StudyStatus.OPEN, () => ({
      status: StudyStatus.CLOSED,
      closedAt,
    }));
  }

  private replaceWhileIn(
    id: string,
    expectedStatus: StudyStatus,
    change: (study: Study) => Partial<Study>,
  ): Study | null {
    const index = this.items.findIndex(
      (item) => item.id === id && item.status === expectedStatus,
    );
    const current = this.items[index];
    if (!current) {
      return null;
    }

    const next = { ...current, ...change(current) };
    const updated = new Study(
      next.id,
      next.researcherId,
      next.title,
      next.systemName,
      next.description,
      next.status,
      next.publicSlug,
      next.publishedAt,
      next.closedAt,
      next.createdAt,
      new Date(),
      next.responseCount,
    );
    this.items[index] = updated;
    return updated;
  }
}

export class InMemoryResponsesRepository implements IResponsesRepository {
  readonly items: SusResponse[] = [];

  constructor(private readonly studies: IStudiesRepository) {}

  async createIfAbsent(
    input: CreateResponsePersistInput,
  ): Promise<SaveResponseResult | null> {
    const study = await this.studies.findById(input.studyId);
    const existing = this.items.find(
      (item) =>
        item.studyId === input.studyId &&
        item.submissionId === input.submissionId,
    );
    if (existing) {
      return { response: existing, created: false };
    }

    if (!study?.isAcceptingResponses()) {
      return null;
    }

    const response = new SusResponse(
      randomUUID(),
      input.studyId,
      input.code,
      input.submissionId,
      input.answers,
      input.score,
      new Date(),
    );
    this.items.push(response);
    return { response, created: true };
  }

  async findBySubmission(
    studyId: string,
    submissionId: string,
  ): Promise<SusResponse | null> {
    return (
      this.items.find(
        (item) =>
          item.studyId === studyId && item.submissionId === submissionId,
      ) ?? null
    );
  }

  async findAllByStudy(studyId: string): Promise<SusResponse[]> {
    return this.items.filter((item) => item.studyId === studyId);
  }

  async findScoresByStudy(studyId: string): Promise<number[]> {
    return this.items
      .filter((item) => item.studyId === studyId)
      .map((item) => item.score);
  }
}
