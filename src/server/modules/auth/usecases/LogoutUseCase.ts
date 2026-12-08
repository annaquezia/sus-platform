import type { ISessionsRepository } from "@/server/modules/auth/ports/i-sessions.repository";
import type { ITokenGenerator } from "@/server/modules/auth/ports/i-token-generator.port";

export class LogoutUseCase {
  constructor(
    private readonly sessions: ISessionsRepository,
    private readonly tokens: ITokenGenerator,
  ) {}

  /** Ends the session server-side. Unknown tokens are ignored. */
  async execute(token: string): Promise<void> {
    await this.sessions.deleteByTokenHash(this.tokens.hash(token));
  }
}
