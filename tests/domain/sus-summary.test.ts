import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { summarizeSusScores } from "@/domain/sus-summary";

describe("summarizeSusScores (BR-05)", () => {
  test("FR-07 example: scores 0, 50 and 100", () => {
    assert.deepEqual(summarizeSusScores([0, 50, 100]), {
      total: 3,
      mean: 50,
      min: 0,
      max: 100,
    });
  });

  test("without responses the total is zero and the metrics are unavailable", () => {
    assert.deepEqual(summarizeSusScores([]), {
      total: 0,
      mean: null,
      min: null,
      max: null,
    });
  });

  test("a single response is its own mean, minimum and maximum", () => {
    assert.deepEqual(summarizeSusScores([52.5]), {
      total: 1,
      mean: 52.5,
      min: 52.5,
      max: 52.5,
    });
  });

  const roundingCases: Array<[string, number[], number]> = [
    ["keeps an exact mean", [55, 2.5], 28.75],
    ["rounds down below half", [0, 0, 2.5], 0.83],
    ["rounds up above half", [2.5, 2.5, 0], 1.67],
    ["rounds half up", [2.5, 2.5, 0, 0, 0, 0, 0, 0], 0.63],
  ];

  for (const [description, scores, expectedMean] of roundingCases) {
    test(`mean with two decimals: ${description}`, () => {
      assert.equal(summarizeSusScores(scores).mean, expectedMean);
    });
  }

  test("does not change the list it receives", () => {
    const scores = Object.freeze([100, 0, 50]);

    assert.equal(summarizeSusScores(scores).max, 100);
    assert.deepEqual(scores, [100, 0, 50]);
  });
});
