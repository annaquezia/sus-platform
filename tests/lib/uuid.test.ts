import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { submitResponseDto } from "@/app/api/public/studies/[slug]/responses/dtos/submit-response.dto";
import { createUuid, uuidFromRandomValues } from "@/lib/utils/uuid";

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("uuid", () => {
  test("createUuid returns a version 4 UUID", () => {
    assert.match(createUuid(), UUID_V4);
  });

  test("the fallback for insecure contexts is accepted as a submission id", () => {
    const ids = Array.from({ length: 200 }, uuidFromRandomValues);

    for (const submissionId of ids) {
      assert.match(submissionId, UUID_V4);
      assert.equal(
        submitResponseDto.safeParse({ submissionId, answers: [] }).success,
        true,
      );
    }
    assert.equal(new Set(ids).size, ids.length);
  });
});
