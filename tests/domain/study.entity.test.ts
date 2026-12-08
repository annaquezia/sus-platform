import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { Study } from "@/domain/entities/study.entity";
import { StudyStatus } from "@/domain/enums/study-status.enum";

function studyIn(status: StudyStatus): Study {
  const now = new Date();
  return new Study(
    "study-1",
    "researcher-1",
    "Título",
    "Sistema",
    "Descrição do estudo",
    status,
    status === StudyStatus.DRAFT ? null : "slug000001",
    status === StudyStatus.DRAFT ? null : now,
    status === StudyStatus.CLOSED ? now : null,
    now,
    now,
  );
}

describe("Study lifecycle (FR-01, FR-02)", () => {
  const cases = [
    {
      status: StudyStatus.DRAFT,
      editable: true,
      publishable: true,
      closable: false,
      accepting: false,
      published: false,
    },
    {
      status: StudyStatus.OPEN,
      editable: false,
      publishable: false,
      closable: true,
      accepting: true,
      published: true,
    },
    {
      status: StudyStatus.CLOSED,
      editable: false,
      publishable: false,
      closable: false,
      accepting: false,
      published: true,
    },
  ];

  for (const expected of cases) {
    test(`${expected.status} study`, () => {
      const study = studyIn(expected.status);

      assert.equal(study.canBeEdited(), expected.editable);
      assert.equal(study.canBePublished(), expected.publishable);
      assert.equal(study.canBeClosed(), expected.closable);
      assert.equal(study.isAcceptingResponses(), expected.accepting);
      assert.equal(study.isPublished(), expected.published);
    });
  }

  test("belongs only to the researcher who created it", () => {
    const study = studyIn(StudyStatus.DRAFT);

    assert.equal(study.isOwnedBy("researcher-1"), true);
    assert.equal(study.isOwnedBy("researcher-2"), false);
  });
});
