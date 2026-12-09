import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  createDemoResponses,
  demoExpectations,
  demoInputCsv,
  demoOrigin,
} from "../../scripts/lib/demo-sus-data.ts";
import { calcularEscoreSus } from "../../src/domain/sus.mts";

describe("SUS demonstration dataset", () => {
  test("100 identified synthetic inputs have reproducible, valid scores", () => {
    const responses = createDemoResponses();
    assert.equal(responses.length, 100);
    assert.equal(
      new Set(responses.map((entry) => entry.simulationId)).size,
      100,
    );
    assert.deepEqual(responses, createDemoResponses());
    for (const response of responses) {
      assert.equal(calcularEscoreSus(response.answers), response.score);
      assert.equal(response.answers.length, 10);
      assert.ok(
        response.answers.every(
          (answer) => Number.isInteger(answer) && answer >= 1 && answer <= 5,
        ),
      );
    }
  });

  test("published expected values and the manual demonstration remain stable", () => {
    const expected = demoExpectations(createDemoResponses());
    assert.equal(expected.synthetic, true);
    assert.equal(expected.scoreSum, 5775);
    assert.equal(expected.total, 100);
    assert.equal(expected.mean, 57.75);
    assert.equal(expected.min, 0);
    assert.equal(expected.max, 100);
    assert.deepEqual(
      expected.intervals.map((interval) => interval.count),
      [8, 12, 25, 35, 20],
    );
    assert.equal(expected.manualResponse.score, 55);
    assert.deepEqual(expected.manualResponse.expectedAfterOneSubmission, {
      total: 101,
      mean: 57.72,
      min: 0,
      max: 100,
    });
  });

  test("CSV retains all ten answers and marks every input as a simulation", () => {
    const responses = createDemoResponses();
    const lines = demoInputCsv(responses).trim().split("\r\n");
    assert.equal(lines.length, 101);
    assert.equal(
      lines[0],
      "origem,id_simulado,q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,escore",
    );
    for (const [index, line] of lines.slice(1).entries()) {
      const fields = line.split(",");
      assert.equal(fields.length, 13);
      assert.equal(fields[0], "SIMULACAO");
      assert.equal(fields[1], responses[index]?.simulationId);
      assert.deepEqual(
        fields.slice(2, 12).map(Number),
        responses[index]?.answers,
      );
      assert.equal(Number(fields[12]), responses[index]?.score);
    }
  });

  test("default writes remain local and ambiguous or insecure targets are rejected", () => {
    assert.equal(demoOrigin(undefined), "http://localhost:3000");
    assert.equal(demoOrigin("http://127.0.0.1:3100/"), "http://127.0.0.1:3100");
    assert.equal(demoOrigin("https://example.test/"), "https://example.test");
    for (const value of [
      "http://example.test",
      "https://user:secret@example.test",
      "https://example.test/study",
      "https://example.test/?token=secret",
      "file:///tmp/demo",
    ]) {
      assert.throws(() => demoOrigin(value));
    }
  });
});
