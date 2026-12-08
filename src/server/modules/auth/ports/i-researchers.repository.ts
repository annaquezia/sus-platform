import type { Researcher } from "@/domain/entities/researcher.entity";

export interface CreateResearcherPersistInput {
  name: string;
  email: string;
  passwordHash: string;
}

export interface IResearchersRepository {
  /**
   * Creates the account unless the email is already taken, in which case it
   * returns `null`. The check and the insert happen atomically.
   */
  createIfEmailIsFree(
    input: CreateResearcherPersistInput,
  ): Promise<Researcher | null>;
  findByEmail(email: string): Promise<Researcher | null>;
  findById(id: string): Promise<Researcher | null>;
}
