import type { Researcher } from "@/domain/entities/researcher.entity";
import { ConflictError } from "@/server/core/errors/app-error";
import { ErrorCode } from "@/server/core/errors/error-code";
import type { IPasswordHasher } from "@/server/modules/auth/ports/i-password-hasher.port";
import type { IResearchersRepository } from "@/server/modules/auth/ports/i-researchers.repository";

export interface RegisterResearcherInput {
  name: string;
  email: string;
  password: string;
}

export class RegisterResearcherUseCase {
  constructor(
    private readonly researchers: IResearchersRepository,
    private readonly hasher: IPasswordHasher,
  ) {}

  async execute(input: RegisterResearcherInput): Promise<Researcher> {
    const passwordHash = await this.hasher.hash(input.password);
    const researcher = await this.researchers.createIfEmailIsFree({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    if (!researcher) {
      throw new ConflictError(
        "Este e-mail já está cadastrado.",
        ErrorCode.EMAIL_ALREADY_REGISTERED,
      );
    }
    return researcher;
  }
}
