import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { Session } from "@/domain/entities/session.entity";
import {
  ConflictError,
  UnauthorizedError,
} from "@/server/core/errors/app-error";
import { ErrorCode } from "@/server/core/errors/error-code";
import { LoginUseCase } from "@/server/modules/auth/usecases/LoginUseCase";
import { LogoutUseCase } from "@/server/modules/auth/usecases/LogoutUseCase";
import { RegisterResearcherUseCase } from "@/server/modules/auth/usecases/RegisterResearcherUseCase";
import { ValidateSessionUseCase } from "@/server/modules/auth/usecases/ValidateSessionUseCase";
import { FakePasswordHasher, FakeTokenGenerator } from "../support/fakes";
import {
  InMemoryResearchersRepository,
  InMemorySessionsRepository,
} from "../support/in-memory-repositories";

const ONE_HOUR_MS = 60 * 60 * 1000;

function setup(sessionTtlMs = ONE_HOUR_MS) {
  const researchers = new InMemoryResearchersRepository();
  const sessions = new InMemorySessionsRepository();
  const hasher = new FakePasswordHasher();
  const tokens = new FakeTokenGenerator();

  return {
    researchers,
    sessions,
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
}

const ana = {
  name: "Ana",
  email: "ana@example.com",
  password: "senha-segura-1",
};

describe("RegisterResearcherUseCase", () => {
  test("stores the account with a hashed password", async () => {
    const { register, researchers } = setup();

    const researcher = await register.execute(ana);

    assert.equal(researcher.email, ana.email);
    assert.equal(researchers.items.length, 1);
    assert.notEqual(researcher.passwordHash, ana.password);
  });

  test("rejects an email that is already registered", async () => {
    const { register, researchers } = setup();
    await register.execute(ana);

    await assert.rejects(
      () => register.execute({ ...ana, name: "Outra pessoa" }),
      (error) =>
        error instanceof ConflictError &&
        error.code === ErrorCode.EMAIL_ALREADY_REGISTERED,
    );
    assert.equal(researchers.items.length, 1);
  });
});

describe("LoginUseCase", () => {
  test("opens a session and stores only the hash of the token", async () => {
    const { register, login, sessions } = setup();
    await register.execute(ana);

    const result = await login.execute(ana);

    assert.equal(result.researcher.email, ana.email);
    assert.equal(sessions.items.length, 1);
    assert.notEqual(sessions.items[0]?.tokenHash, result.token);
    assert.ok(result.expiresAt.getTime() > Date.now());
  });

  for (const [description, credentials] of [
    ["a wrong password", { email: ana.email, password: "outra-senha" }],
    ["an unknown email", { email: "x@example.com", password: ana.password }],
  ] as const) {
    test(`rejects ${description} with the same error`, async () => {
      const { register, login, sessions } = setup();
      await register.execute(ana);

      await assert.rejects(
        () => login.execute(credentials),
        (error) =>
          error instanceof UnauthorizedError &&
          error.code === ErrorCode.INVALID_CREDENTIALS &&
          error.message === "E-mail ou senha incorretos.",
      );
      assert.equal(sessions.items.length, 0);
    });
  }

  test("verifies a hash even when the e-mail is unknown", async () => {
    const researchers = new InMemoryResearchersRepository();
    const sessions = new InMemorySessionsRepository();
    const hasher = new FakePasswordHasher();
    const verified: string[] = [];
    const countingHasher = {
      hash: (plain: string) => hasher.hash(plain),
      verify: (plain: string, hash: string) => {
        verified.push(hash);
        return hasher.verify(plain, hash);
      },
    };
    const login = new LoginUseCase(
      researchers,
      sessions,
      countingHasher,
      new FakeTokenGenerator(),
      ONE_HOUR_MS,
    );

    await assert.rejects(
      () => login.execute({ email: "x@example.com", password: "qualquer" }),
      UnauthorizedError,
    );
    await assert.rejects(
      () => login.execute({ email: "y@example.com", password: "qualquer" }),
      UnauthorizedError,
    );

    assert.equal(verified.length, 2);
    assert.equal(verified[0], verified[1], "the decoy hash is computed once");
  });

  test("clears the researcher's expired sessions, and only those", async () => {
    const { register, login, sessions } = setup();
    const researcher = await register.execute(ana);
    const past = new Date(Date.now() - ONE_HOUR_MS);
    const future = new Date(Date.now() + ONE_HOUR_MS);
    sessions.items.push(
      new Session("s1", researcher.id, "expired", past, past),
      new Session("s2", researcher.id, "still-valid", future, past),
      new Session("s3", "someone-else", "expired-other", past, past),
    );

    await login.execute(ana);

    assert.deepEqual(sessions.items.map((session) => session.id).slice(0, 2), [
      "s2",
      "s3",
    ]);
    assert.equal(sessions.items.length, 3);
  });
});

describe("ValidateSessionUseCase", () => {
  test("resolves a valid token to its researcher", async () => {
    const { register, login, validateSession } = setup();
    await register.execute(ana);
    const { token } = await login.execute(ana);

    const researcher = await validateSession.execute({ token });

    assert.equal(researcher?.email, ana.email);
  });

  test("returns null for an unknown token", async () => {
    const { validateSession } = setup();

    assert.equal(await validateSession.execute({ token: "nope" }), null);
  });

  test("returns null and discards a session that has expired", async () => {
    const { register, login, validateSession, sessions } = setup(-1);
    await register.execute(ana);
    const { token } = await login.execute(ana);

    assert.equal(await validateSession.execute({ token }), null);
    assert.equal(sessions.items.length, 0);
  });
});

describe("LogoutUseCase", () => {
  test("ends the session, so the token stops working", async () => {
    const { register, login, logout, validateSession } = setup();
    await register.execute(ana);
    const { token } = await login.execute(ana);

    await logout.execute(token);

    assert.equal(await validateSession.execute({ token }), null);
  });

  test("ignores a token that has no session", async () => {
    const { logout } = setup();

    await assert.doesNotReject(() => logout.execute("nope"));
  });
});
