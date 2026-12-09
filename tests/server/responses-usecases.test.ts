import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@/server/core/errors/app-error";
import { ErrorCode } from "@/server/core/errors/error-code";
import { GetStudyResultsUseCase } from "@/server/modules/responses/usecases/GetStudyResultsUseCase";
import { ListStudyResponsesUseCase } from "@/server/modules/responses/usecases/ListStudyResponsesUseCase";
import { SubmitResponseUseCase } from "@/server/modules/responses/usecases/SubmitResponseUseCase";
import { SequentialCodeGenerator } from "../support/fakes";
import {
  InMemoryResponsesRepository,
  InMemoryStudiesRepository,
} from "../support/in-memory-repositories";

const OWNER = "researcher-1";
const SOMEONE_ELSE = "researcher-2";
const SLUG = "estudo0001";
const NEUTRAL_ANSWERS = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3];

async function setup() {
  const studies = new InMemoryStudiesRepository();
  const responses = new InMemoryResponsesRepository(studies);
  const draft = await studies.create({
    researcherId: OWNER,
    title: "Avaliação do Portal do Aluno",
    systemName: "Portal do Aluno",
    description: "Estudo de usabilidade do portal acadêmico.",
  });
  await studies.publish(draft.id, SLUG, new Date());

  return {
    studies,
    responses,
    studyId: draft.id,
    submitResponse: new SubmitResponseUseCase(
      studies,
      responses,
      new SequentialCodeGenerator(),
    ),
    listStudyResponses: new ListStudyResponsesUseCase(studies, responses),
    getStudyResults: new GetStudyResultsUseCase(studies, responses),
  };
}

function submission(answers: unknown, submissionId = crypto.randomUUID()) {
  return { publicSlug: SLUG, submissionId, answers };
}

describe("SubmitResponseUseCase (FR-05, FR-06)", () => {
  // The four verification cases of docs/REQUISITOS.md, section 4.
  const verificationCases: Array<[number[], number]> = [
    [[1, 5, 1, 5, 1, 5, 1, 5, 1, 5], 0],
    [[3, 3, 3, 3, 3, 3, 3, 3, 3, 3], 50],
    [[5, 4, 2, 1, 2, 3, 2, 4, 5, 2], 55],
    [[5, 1, 5, 1, 5, 1, 5, 1, 5, 1], 100],
  ];

  for (const [answers, expectedScore] of verificationCases) {
    test(`stores ${answers.join(", ")} with score ${expectedScore}`, async () => {
      const { submitResponse, studyId } = await setup();

      const { response, created } = await submitResponse.execute(
        submission(answers),
      );

      assert.equal(created, true);
      assert.equal(response.studyId, studyId);
      assert.deepEqual(response.answers, answers);
      assert.equal(response.score, expectedScore);
      assert.equal(response.code.length, 8);
    });
  }

  test("repeating the same attempt keeps a single record", async () => {
    const { submitResponse, responses } = await setup();
    const attempt = submission(NEUTRAL_ANSWERS);

    const first = await submitResponse.execute(attempt);
    const second = await submitResponse.execute(attempt);

    assert.equal(first.created, true);
    assert.equal(second.created, false);
    assert.equal(second.response.code, first.response.code);
    assert.equal(responses.items.length, 1);
  });

  for (const [description, answers, message] of [
    ["nine answers", NEUTRAL_ANSWERS.slice(1), /exatamente dez respostas/],
    ["a text marking", [...NEUTRAL_ANSWERS.slice(1), "3"], /item 10\b/],
    [
      "a marking out of the scale",
      [6, ...NEUTRAL_ANSWERS.slice(1)],
      /item 1\b/,
    ],
    ["something that is not a list", "3333333333", /exatamente dez respostas/],
  ] as const) {
    test(`rejects ${description} without storing anything`, async () => {
      const { submitResponse, responses } = await setup();

      await assert.rejects(
        () => submitResponse.execute(submission(answers)),
        (error) =>
          error instanceof ValidationError &&
          error.code === ErrorCode.INVALID_SUS_ANSWERS &&
          message.test(error.message),
      );
      assert.equal(responses.items.length, 0);
    });
  }

  test("a closed study rejects new responses and keeps the stored ones", async () => {
    const { submitResponse, studies, responses, studyId } = await setup();
    await submitResponse.execute(submission(NEUTRAL_ANSWERS));
    await studies.close(studyId, new Date());

    await assert.rejects(
      () => submitResponse.execute(submission(NEUTRAL_ANSWERS)),
      (error) =>
        error instanceof ConflictError &&
        error.code === ErrorCode.STUDY_NOT_ACCEPTING_RESPONSES,
    );
    assert.equal(responses.items.length, 1);
  });

  test("a retry of a response stored before the study closed gets its receipt", async () => {
    const { submitResponse, studies, responses, studyId } = await setup();
    const attempt = submission(NEUTRAL_ANSWERS);
    const first = await submitResponse.execute(attempt);
    await studies.close(studyId, new Date());

    const retry = await submitResponse.execute(attempt);

    assert.equal(retry.created, false);
    assert.equal(retry.response.code, first.response.code);
    assert.equal(responses.items.length, 1);
  });

  test("rejects a new response when closure wins after the initial state read", async () => {
    const { submitResponse, studies, responses, studyId } = await setup();
    const save = responses.createIfAbsent.bind(responses);
    responses.createIfAbsent = async (input) => {
      await studies.close(studyId, new Date());
      return save(input);
    };

    await assert.rejects(
      () => submitResponse.execute(submission(NEUTRAL_ANSWERS)),
      (error) =>
        error instanceof ConflictError &&
        error.code === ErrorCode.STUDY_NOT_ACCEPTING_RESPONSES,
    );
    assert.equal(responses.items.length, 0);
  });

  test("keeps the original receipt when closure wins during a retry", async () => {
    const { submitResponse, studies, responses, studyId } = await setup();
    const attempt = submission(NEUTRAL_ANSWERS);
    const first = await submitResponse.execute(attempt);
    const save = responses.createIfAbsent.bind(responses);
    responses.createIfAbsent = async (input) => {
      await studies.close(studyId, new Date());
      return save(input);
    };

    const retry = await submitResponse.execute({
      ...attempt,
      answers: [5, 1, 5, 1, 5, 1, 5, 1, 5, 1],
    });

    assert.equal(retry.created, false);
    assert.equal(retry.response.id, first.response.id);
    assert.equal(retry.response.score, 50);
    assert.equal(responses.items.length, 1);
  });

  test("simultaneous retries keep one response and the same receipt", async () => {
    const { submitResponse, responses } = await setup();
    const attempt = submission(NEUTRAL_ANSWERS);

    const results = await Promise.all([
      submitResponse.execute(attempt),
      submitResponse.execute(attempt),
    ]);

    assert.equal(results.filter((result) => result.created).length, 1);
    assert.equal(results[0].response.id, results[1].response.id);
    assert.equal(responses.items.length, 1);
  });

  test("the first content stored for a submission id is the one kept", async () => {
    const { submitResponse, responses } = await setup();
    const submissionId = crypto.randomUUID();
    await submitResponse.execute(submission(NEUTRAL_ANSWERS, submissionId));

    const second = await submitResponse.execute(
      submission([5, 1, 5, 1, 5, 1, 5, 1, 5, 1], submissionId),
    );

    assert.equal(second.created, false);
    assert.equal(second.response.score, 50);
    assert.equal(responses.items.length, 1);
  });

  test("an unknown link is reported as not found", async () => {
    const { submitResponse } = await setup();

    await assert.rejects(
      () =>
        submitResponse.execute({
          ...submission(NEUTRAL_ANSWERS),
          publicSlug: "naoexiste",
        }),
      NotFoundError,
    );
  });
});

describe("results (FR-07)", () => {
  test("aggregated view of the example with scores 0, 50 and 100", async () => {
    const { submitResponse, getStudyResults, studyId } = await setup();
    await submitResponse.execute(submission([1, 5, 1, 5, 1, 5, 1, 5, 1, 5]));
    await submitResponse.execute(submission(NEUTRAL_ANSWERS));
    await submitResponse.execute(submission([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]));

    const { summary } = await getStudyResults.execute({
      studyId,
      researcherId: OWNER,
    });

    assert.deepEqual(summary, { total: 3, mean: 50, min: 0, max: 100 });
  });

  test("a study without responses has total zero and no metrics", async () => {
    const { getStudyResults, studyId } = await setup();

    const { summary } = await getStudyResults.execute({
      studyId,
      researcherId: OWNER,
    });

    assert.deepEqual(summary, { total: 0, mean: null, min: null, max: null });
  });

  test("individual view lists code, markings and score of each response", async () => {
    const { submitResponse, listStudyResponses, studyId } = await setup();
    const { response } = await submitResponse.execute(
      submission([5, 4, 2, 1, 2, 3, 2, 4, 5, 2]),
    );

    const { responses } = await listStudyResponses.execute({
      studyId,
      researcherId: OWNER,
    });

    assert.deepEqual(
      responses.map(({ code, answers, score }) => ({ code, answers, score })),
      [
        {
          code: response.code,
          answers: [5, 4, 2, 1, 2, 3, 2, 4, 5, 2],
          score: 55,
        },
      ],
    );
  });

  test("results are only visible to the researcher who owns the study", async () => {
    const { getStudyResults, listStudyResponses, studyId } = await setup();
    const asSomeoneElse = { studyId, researcherId: SOMEONE_ELSE };

    await assert.rejects(
      () => getStudyResults.execute(asSomeoneElse),
      NotFoundError,
    );
    await assert.rejects(
      () => listStudyResponses.execute(asSomeoneElse),
      NotFoundError,
    );
  });
});
