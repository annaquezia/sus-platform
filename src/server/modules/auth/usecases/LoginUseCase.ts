import type { Researcher } from "@/domain/entities/researcher.entity";
import { UnauthorizedError } from "@/server/core/errors/app-error";
import { ErrorCode } from "@/server/core/errors/error-code";
import type { IPasswordHasher } from "@/server/modules/auth/ports/i-password-hasher.port";
import type { IResearchersRepository } from "@/server/modules/auth/ports/i-researchers.repository";
import type { ISessionsRepository } from "@/server/modules/auth/ports/i-sessions.repository";
import type { ITokenGenerator } from "@/server/modules/auth/ports/i-token-generator.port";

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginOutput {
  researcher: Researcher;
  /** Plain session token, to be sent to the browser as an HttpOnly cookie. */
  token: string;
  expiresAt: Date;
}

export class LoginUseCase {
  /** Hash verified when the e-mail is unknown; see `execute`. */
  private decoyHash: Promise<string> | undefined;

  constructor(
    private readonly researchers: IResearchersRepository,
    private readonly sessions: ISessionsRepository,
    private readonly hasher: IPasswordHasher,
    private readonly tokens: ITokenGenerator,
    private readonly sessionTtlMs: number,
  ) {}

  async execute(input: LoginInput): Promise<LoginOutput> {
    const researcher = await this.researchers.findByEmail(input.email);
    // An unknown e-mail still pays for one hash verification, so the response
    // time does not tell registered addresses apart from the others.
    const passwordMatches = await this.hasher.verify(
      input.password,
      researcher?.passwordHash ?? (await this.getDecoyHash()),
    );

    // Same answer for an unknown email and a wrong password.
    if (!researcher || !passwordMatches) {
      throw new UnauthorizedError(
        "E-mail ou senha incorretos.",
        ErrorCode.INVALID_CREDENTIALS,
      );
    }

    const now = new Date();
    // Browsers stop sending a cookie when it expires, so expired sessions
    // would never be seen again: clear this researcher's on the way in.
    await this.sessions.deleteExpiredByResearcher(researcher.id, now);

    const token = this.tokens.generate();
    const session = await this.sessions.create({
      researcherId: researcher.id,
      tokenHash: token.hash,
      expiresAt: new Date(now.getTime() + this.sessionTtlMs),
    });

    return { researcher, token: token.plain, expiresAt: session.expiresAt };
  }

  private getDecoyHash(): Promise<string> {
    this.decoyHash ??= this.hasher.hash(this.tokens.generate().plain);
    return this.decoyHash;
  }
}
