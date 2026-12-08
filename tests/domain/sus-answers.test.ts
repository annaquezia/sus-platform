import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { RespostasSusInvalidas } from "@/domain/sus.mts";
import { scoreSusAnswers } from "@/domain/sus-answers";

describe("scoreSusAnswers", () => {
  // The four verification cases of docs/REQUISITOS.md, section 4.
  const verificationCases: Array<[number[], number]> = [
    [[1, 5, 1, 5, 1, 5, 1, 5, 1, 5], 0],
    [[3, 3, 3, 3, 3, 3, 3, 3, 3, 3], 50],
    [[5, 4, 2, 1, 2, 3, 2, 4, 5, 2], 55],
    [[5, 1, 5, 1, 5, 1, 5, 1, 5, 1], 100],
  ];

  for (const [answers, expectedScore] of verificationCases) {
    test(`${answers.join(", ")} scores ${expectedScore}`, () => {
      assert.deepEqual(scoreSusAnswers(answers), {
        answers,
        score: expectedScore,
      });
    });
  }

  test("returns a copy of the markings, in the same order", () => {
    const raw = [5, 4, 2, 1, 2, 3, 2, 4, 5, 2];
    const { answers } = scoreSusAnswers(raw);

    assert.notEqual(answers, raw);
    assert.deepEqual(answers, raw);
  });

  for (const invalid of [
    null,
    "3333333333",
    [3, 3, 3],
    [3, 3, 3, 3, 3, 3, 3, 3, 3, "3"],
    [3, 3, 3, 3, 3, 3, 3, 3, 3, 6],
  ]) {
    test(`rejects ${JSON.stringify(invalid)} with the core's error`, () => {
      assert.throws(() => scoreSusAnswers(invalid), RespostasSusInvalidas);
    });
  }
});
