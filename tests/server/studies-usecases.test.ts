import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { StudyStatus } from "@/domain/enums/study-status.enum";
import { ConflictError, NotFoundError } from "@/server/core/errors/app-error";
import { ErrorCode } from "@/server/core/errors/error-code";
import { CloseStudyUseCase } from "@/server/modules/studies/usecases/CloseStudyUseCase";
import { CreateStudyUseCase } from "@/server/modules/studies/usecases/CreateStudyUseCase";
import { GetPublicStudyUseCase } from "@/server/modules/studies/usecases/GetPublicStudyUseCase";
import { GetStudyUseCase } from "@/server/modules/studies/usecases/GetStudyUseCase";
import { ListStudiesUseCase } from "@/server/modules/studies/usecases/ListStudiesUseCase";
import { PublishStudyUseCase } from "@/server/modules/studies/usecases/PublishStudyUseCase";
import { UpdateStudyUseCase } from "@/server/modules/studies/usecases/UpdateStudyUseCase";
import { SequentialCodeGenerator } from "../support/fakes";
import { InMemoryStudiesRepository } from "../support/in-memory-repositories";

const OWNER = "researcher-1";
const SOMEONE_ELSE = "researcher-2";

const draftFields = {
  title: "Avaliação do Portal do Aluno",
  systemName: "Portal do Aluno",
  description: "Estudo de usabilidade do portal acadêmico.",
};

function setup() {
  const studies = new InMemoryStudiesRepository();

  return {
    studies,
    createStudy: new CreateStudyUseCase(studies),
    listStudies: new ListStudiesUseCase(studies),
    getStudy: new GetStudyUseCase(studies),
    updateStudy: new UpdateStudyUseCase(studies),
    publishStudy: new PublishStudyUseCase(
      studies,
      new SequentialCodeGenerator(),
    ),
    closeStudy: new CloseStudyUseCase(studies),
    getPublicStudy: new GetPublicStudyUseCase(studies),
  };
}

function isConflict(code: ErrorCode) {
  return (error: unknown) =>
    error instanceof ConflictError && error.code === code;
}

describe("drafts (FR-01)", () => {
  test("a new study is a draft without a public link", async () => {
    const { createStudy } = setup();

    const study = await createStudy.execute({
      ...draftFields,
      researcherId: OWNER,
    });

    assert.equal(study.status, StudyStatus.DRAFT);
    assert.equal(study.publicSlug, null);
    assert.equal(study.title, draftFields.title);
  });

  test("the list only has the researcher's own studies, newest first", async () => {
    const { createStudy, listStudies } = setup();
    await createStudy.execute({ ...draftFields, researcherId: OWNER });
    await createStudy.execute({
      ...draftFields,
      title: "Segundo estudo",
      researcherId: OWNER,
    });
    await createStudy.execute({ ...draftFields, researcherId: SOMEONE_ELSE });

    const studies = await listStudies.execute({ researcherId: OWNER });

    assert.deepEqual(
      studies.map((study) => study.title),
      ["Segundo estudo", draftFields.title],
    );
  });

  test("a draft can be reopened and edited", async () => {
    const { createStudy, updateStudy, getStudy } = setup();
    const draft = await createStudy.execute({
      ...draftFields,
      researcherId: OWNER,
    });

    await updateStudy.execute({
      studyId: draft.id,
      researcherId: OWNER,
      title: "Novo título",
    });
    const reopened = await getStudy.execute({
      studyId: draft.id,
      researcherId: OWNER,
    });

    assert.equal(reopened.title, "Novo título");
    assert.equal(reopened.description, draftFields.description);
  });

  test("a study of another researcher looks like a missing one", async () => {
    const { createStudy, getStudy, updateStudy, publishStudy, closeStudy } =
      setup();
    const draft = await createStudy.execute({
      ...draftFields,
      researcherId: OWNER,
    });
    const asSomeoneElse = { studyId: draft.id, researcherId: SOMEONE_ELSE };

    await assert.rejects(() => getStudy.execute(asSomeoneElse), NotFoundError);
    await assert.rejects(
      () => updateStudy.execute({ ...asSomeoneElse, title: "Invadido" }),
      NotFoundError,
    );
    await assert.rejects(
      () => publishStudy.execute(asSomeoneElse),
      NotFoundError,
    );
    await assert.rejects(
      () => closeStudy.execute(asSomeoneElse),
      NotFoundError,
    );
  });
});

describe("publishing and closing (FR-02)", () => {
  test("publishing opens the study and assigns a lower-case public slug", async () => {
    const { createStudy, publishStudy } = setup();
    const draft = await createStudy.execute({
      ...draftFields,
      researcherId: OWNER,
    });

    const published = await publishStudy.execute({
      studyId: draft.id,
      researcherId: OWNER,
    });

    assert.equal(published.status, StudyStatus.OPEN);
    assert.match(published.publicSlug ?? "", /^[0-9a-z]{10}$/);
    assert.ok(published.publishedAt instanceof Date);
  });

  test("a published study cannot be edited or published again", async () => {
    const { createStudy, publishStudy, updateStudy } = setup();
    const draft = await createStudy.execute({
      ...draftFields,
      researcherId: OWNER,
    });
    const target = { studyId: draft.id, researcherId: OWNER };
    await publishStudy.execute(target);

    await assert.rejects(
      () => updateStudy.execute({ ...target, title: "Tarde demais" }),
      isConflict(ErrorCode.STUDY_NOT_EDITABLE),
    );
    await assert.rejects(
      () => publishStudy.execute(target),
      isConflict(ErrorCode.INVALID_STUDY_TRANSITION),
    );
  });

  test("only an open study can be closed, and only once", async () => {
    const { createStudy, publishStudy, closeStudy } = setup();
    const draft = await createStudy.execute({
      ...draftFields,
      researcherId: OWNER,
    });
    const target = { studyId: draft.id, researcherId: OWNER };

    await assert.rejects(
      () => closeStudy.execute(target),
      isConflict(ErrorCode.INVALID_STUDY_TRANSITION),
    );

    await publishStudy.execute(target);
    const closed = await closeStudy.execute(target);
    assert.equal(closed.status, StudyStatus.CLOSED);
    assert.ok(closed.closedAt instanceof Date);

    await assert.rejects(
      () => closeStudy.execute(target),
      isConflict(ErrorCode.INVALID_STUDY_TRANSITION),
    );
  });
});

describe("public page (FR-03)", () => {
  test("resolves open and closed studies by their slug, never drafts", async () => {
    const { createStudy, publishStudy, closeStudy, getPublicStudy, studies } =
      setup();
    const draft = await createStudy.execute({
      ...draftFields,
      researcherId: OWNER,
    });
    const target = { studyId: draft.id, researcherId: OWNER };

    await assert.rejects(
      () => getPublicStudy.execute({ publicSlug: "qualquer" }),
      NotFoundError,
    );

    const { publicSlug } = await publishStudy.execute(target);
    assert.ok(publicSlug);
    const open = await getPublicStudy.execute({ publicSlug });
    assert.equal(open.status, StudyStatus.OPEN);

    await closeStudy.execute(target);
    const closed = await getPublicStudy.execute({ publicSlug });
    assert.equal(closed.status, StudyStatus.CLOSED);
    assert.equal(studies.items.length, 1);
  });
});
