import "server-only";
import { getEnv } from "@/server/core/config/env";
import { getDatabase } from "@/server/core/database/client";
import { lazy } from "@/server/core/utils/lazy";
import { DrizzleResearchersRepository } from "@/server/modules/auth/repositories/drizzle-researchers.repository";
import { DrizzleSessionsRepository } from "@/server/modules/auth/repositories/drizzle-sessions.repository";
import { ScryptPasswordHasher } from "@/server/modules/auth/services/scrypt-password-hasher.service";
import { Sha256TokenGenerator } from "@/server/modules/auth/services/sha256-token-generator.service";
import { LoginUseCase } from "@/server/modules/auth/usecases/LoginUseCase";
import { LogoutUseCase } from "@/server/modules/auth/usecases/LogoutUseCase";
import { RegisterResearcherUseCase } from "@/server/modules/auth/usecases/RegisterResearcherUseCase";
import { ValidateSessionUseCase } from "@/server/modules/auth/usecases/ValidateSessionUseCase";

const MS_PER_HOUR = 60 * 60 * 1000;

/**
 * Composition root of the auth module: the only place that knows which
 * concrete implementation satisfies each port. Route handlers and middlewares
 * call `getAuthModule()` and use the ready-made use cases.
 */
export const getAuthModule = lazy(() => {
  const database = getDatabase();
  const researchers = new DrizzleResearchersRepository(database);
  const sessions = new DrizzleSessionsRepository(database);
  const hasher = new ScryptPasswordHasher();
  const tokens = new Sha256TokenGenerator();
  const sessionTtlMs = getEnv().SESSION_TTL_HOURS * MS_PER_HOUR;

  return {
    register: new RegisterResearcherUseCase(researchers, hasher),
    login: new LoginUseCase(
      researchers,
      sessions,
      hasher,
      tokens,
      sessionTtlMs,
    ),
    logout: new LogoutUseCase(sessions, tokens),
    validateSession: new ValidateSessionUseCase(sessions, researchers, tokens),
  };
});
