import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { setTimeout } from "node:timers/promises";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@/server/core/database/schema";
import { ConflictError } from "@/server/core/errors/app-error";
import { ErrorCode } from "@/server/core/errors/error-code";
import { DrizzleResponsesRepository } from "@/server/modules/responses/repositories/drizzle-responses.repository";
import { SubmitResponseUseCase } from "@/server/modules/responses/usecases/SubmitResponseUseCase";
import { DrizzleStudiesRepository } from "@/server/modules/studies/repositories/drizzle-studies.repository";
import { SequentialCodeGenerator } from "../support/fakes";

// Run against an isolated, migrated PostgreSQL database:
// SUS_TEST_DATABASE_URL=... node --import tsx --test tests/integration/responses-postgres.ts
// This file is outside the default *.test.* unit-test pattern on purpose.
const connectionString = process.env.SUS_TEST_DATABASE_URL;
assert.ok(
  connectionString,
  "Defina SUS_TEST_DATABASE_URL para o banco de teste.",
);

function settle<T>(promise: Promise<T>) {
  return promise.then(
    (value) => ({ value }),
    (error: unknown) => ({ error }),
  );
}

async function waitForLock(
  observer: Pool,
  applicationName: string,
  queryPattern: string,
): Promise<void> {
  const deadline = Date.now() + 5_000;
  while (Date.now() < deadline) {
    const result = await observer.query<{ waiting: boolean }>(
      `SELECT EXISTS (
        SELECT 1 FROM pg_stat_activity
        WHERE application_name = $1
          AND wait_event_type = 'Lock'
          AND query ILIKE $2
          AND cardinality(pg_blocking_pids(pid)) > 0
      ) AS waiting`,
      [applicationName, queryPattern],
    );
    if (result.rows[0]?.waiting) {
      return;
    }
    await setTimeout(20);
  }
  assert.fail(`Não foi observado o bloqueio esperado em ${applicationName}.`);
}

test("PostgreSQL serializes study closure and response submission", async (t) => {
  const runId = randomUUID();
  const submissionName = `sus-submit-${runId}`;
  const closureName = `sus-close-${runId}`;
  const options = "-c statement_timeout=10000 -c lock_timeout=8000";
  const observer = new Pool({ connectionString, max: 2, options });
  const submissionPool = new Pool({
    connectionString,
    application_name: submissionName,
    max: 4,
    options,
  });
  const closurePool = new Pool({
    connectionString,
    application_name: closureName,
    max: 2,
    options,
  });
  const database = drizzle({ client: submissionPool, schema });
  const studies = new DrizzleStudiesRepository(database);
  const responses = new DrizzleResponsesRepository(database);
  const closeStudies = new DrizzleStudiesRepository(
    drizzle({ client: closurePool, schema }),
  );
  const submit = new SubmitResponseUseCase(
    studies,
    responses,
    new SequentialCodeGenerator(),
  );
  const researcherId = randomUUID();

  t.after(async () => {
    try {
      await observer.query("DELETE FROM researchers WHERE id = $1", [
        researcherId,
      ]);
    } finally {
      await Promise.all([
        observer.end(),
        submissionPool.end(),
        closurePool.end(),
      ]);
    }
  });

  await observer.query(
    `INSERT INTO researchers (id, name, email, password_hash)
     VALUES ($1, $2, $3, $4)`,
    [
      researcherId,
      "Teste de encerramento",
      `closure-${runId}@example.invalid`,
      "unused-in-test",
    ],
  );

  async function openStudy() {
    const draft = await studies.create({
      researcherId,
      title: "Teste sintético de concorrência",
      systemName: "Plataforma de teste",
      description: "Dados sintéticos temporários, removidos ao fim do teste.",
    });
    const publicSlug = randomUUID().replaceAll("-", "");
    await studies.publish(draft.id, publicSlug, new Date());
    return { id: draft.id, publicSlug };
  }

  function attempt(publicSlug: string) {
    return {
      publicSlug,
      submissionId: randomUUID(),
      answers: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
    };
  }

  await t.test(
    "closure wins: the in-flight new response is rejected",
    async () => {
      const study = await openStudy();
      const closingClient = await closurePool.connect();
      let committed = false;
      try {
        await closingClient.query("BEGIN");
        const closingRepository = new DrizzleStudiesRepository(
          drizzle({ client: closingClient, schema }),
        );
        const closed = await closingRepository.close(study.id, new Date());
        assert.equal(closed?.status, "CLOSED");

        // The initial use-case SELECT still sees OPEN. Its persistence step
        // must then wait for the uncommitted closure instead of inserting.
        const pending = settle(submit.execute(attempt(study.publicSlug)));
        await waitForLock(observer, submissionName, "%for update%");
        await closingClient.query("COMMIT");
        committed = true;

        const outcome = await pending;
        if (!("error" in outcome)) {
          assert.fail(
            "A resposta foi aceita depois que o encerramento venceu.",
          );
        }
        assert.ok(outcome.error instanceof ConflictError);
        assert.equal(
          outcome.error.code,
          ErrorCode.STUDY_NOT_ACCEPTING_RESPONSES,
        );
        assert.equal((await responses.findAllByStudy(study.id)).length, 0);
      } finally {
        if (!committed) {
          await closingClient.query("ROLLBACK");
        }
        closingClient.release();
      }
    },
  );

  await t.test(
    "submission wins: closure waits for the response to commit",
    async () => {
      const study = await openStudy();
      const input = attempt(study.publicSlug);
      const gate = await observer.connect();
      let released = false;
      try {
        await gate.query("BEGIN");
        // SHARE permits the initial reads but delays INSERT. This lets us
        // observe the submission holding the study row before closing starts.
        await gate.query("LOCK TABLE responses IN SHARE MODE");
        const pendingSubmission = settle(submit.execute(input));
        await waitForLock(
          observer,
          submissionName,
          '%insert into "responses"%',
        );
        const pendingClosure = settle(closeStudies.close(study.id, new Date()));
        await waitForLock(observer, closureName, '%update "studies"%');
        await gate.query("COMMIT");
        released = true;

        const submitted = await pendingSubmission;
        const closed = await pendingClosure;
        if (!("value" in submitted) || !("value" in closed)) {
          assert.fail("Falha ao concluir o envio seguido do encerramento.");
        }
        assert.equal(submitted.value.created, true);
        assert.equal(closed.value?.status, "CLOSED");
        assert.equal((await responses.findAllByStudy(study.id)).length, 1);

        const retry = await submit.execute({
          ...input,
          answers: [5, 1, 5, 1, 5, 1, 5, 1, 5, 1],
        });
        assert.equal(retry.created, false);
        assert.equal(retry.response.id, submitted.value.response.id);
        assert.equal(retry.response.score, 50);
        await assert.rejects(
          () => submit.execute(attempt(study.publicSlug)),
          (error) =>
            error instanceof ConflictError &&
            error.code === ErrorCode.STUDY_NOT_ACCEPTING_RESPONSES,
        );
      } finally {
        if (!released) {
          await gate.query("ROLLBACK");
        }
        gate.release();
      }
    },
  );

  await t.test("concurrent retries store exactly one response", async () => {
    const study = await openStudy();
    const input = attempt(study.publicSlug);
    const results = await Promise.all(
      Array.from({ length: 10 }, () => submit.execute(input)),
    );

    assert.equal(results.filter((result) => result.created).length, 1);
    assert.equal(new Set(results.map((result) => result.response.id)).size, 1);
    assert.equal((await responses.findAllByStudy(study.id)).length, 1);
  });
});
