import type { Researcher } from "@/domain/entities/researcher.entity";
import type { IResearchersRepository } from "@/server/modules/auth/ports/i-researchers.repository";
import type { ISessionsRepository } from "@/server/modules/auth/ports/i-sessions.repository";
import type { ITokenGenerator } from "@/server/modules/auth/ports/i-token-generator.port";

export interface ValidateSessionInput {
  token: string;
}

/** Resolves a session token to its researcher. Used by `withAuth`. */
export class ValidateSessionUseCase {
  constructor(
    private readonly sessions: ISessionsRepository,
    private readonly researchers: IResearchersRepository,
    private readonly tokens: ITokenGenerator,
  ) {}

  async execute(input: ValidateSessionInput): Promise<Researcher | null> {
    const session = await this.sessions.findByTokenHash(
      this.tokens.hash(input.token),
    );
    if (!session) {
      return null;
    }

    if (session.isExpired()) {
      await this.sessions.deleteByTokenHash(session.tokenHash);
      return null;
    }

    return this.researchers.findById(session.researcherId);
  }
}
