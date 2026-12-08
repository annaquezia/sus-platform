import type { Session } from "@/domain/entities/session.entity";

export interface CreateSessionPersistInput {
  researcherId: string;
  tokenHash: string;
  expiresAt: Date;
}

export interface ISessionsRepository {
  create(input: CreateSessionPersistInput): Promise<Session>;
  findByTokenHash(tokenHash: string): Promise<Session | null>;
  deleteByTokenHash(tokenHash: string): Promise<void>;
  /** Removes the sessions of a researcher that expired before `now`. */
  deleteExpiredByResearcher(researcherId: string, now: Date): Promise<void>;
}
