import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  loginDto,
  registerDto,
  researcherDto,
} from "@/app/api/auth/dtos/auth.dto";
import { submitResponseDto } from "@/app/api/public/studies/[slug]/responses/dtos/submit-response.dto";
import {
  exportFilename,
  RESPONSES_CSV_HEADER,
  SUMMARY_CSV_HEADER,
  toResponsesCsvRow,
  toSummaryCsvRow,
} from "@/app/api/studies/[studyId]/export/dtos/export.dto";
import {
  createStudyDto,
  studyDto,
  studyParamsDto,
  updateStudyDto,
} from "@/app/api/studies/dtos/study.dto";
import { Researcher } from "@/domain/entities/researcher.entity";
import { Study } from "@/domain/entities/study.entity";
import { SusResponse } from "@/domain/entities/sus-response.entity";
import { StudyStatus } from "@/domain/enums/study-status.enum";
import { toCsv } from "@/server/core/utils/csv";
import { entityToDto } from "@/server/core/utils/dto-utils";

const createdAt = new Date("2026-12-08T12:00:00.000Z");

function messages(result: {
  error?: { issues: Array<{ path: PropertyKey[]; message: string }> };
}) {
  return (result.error?.issues ?? []).map(
    (issue) => `${issue.path.map(String).join(".")}: ${issue.message}`,
  );
}

describe("input DTOs", () => {
  test("register normalizes the email and trims the name", () => {
    const parsed = registerDto.parse({
      name: "  Ana Quézia ",
      email: " Ana@Example.COM ",
      password: "senha-segura-1",
    });

    assert.deepEqual(parsed, {
      name: "Ana Quézia",
      email: "ana@example.com",
      password: "senha-segura-1",
    });
  });

  test("register reports every invalid field in Portuguese", () => {
    const result = registerDto.safeParse({
      name: "A",
      email: "nope",
      password: "123",
    });

    assert.deepEqual(messages(result), [
      "name: O nome deve ter ao menos 2 caracteres.",
      "email: Informe um e-mail válido.",
      "password: A senha deve ter ao menos 8 caracteres.",
    ]);
  });

  test("unknown properties are rejected, not silently dropped", () => {
    const withExtra = {
      email: "ana@example.com",
      password: "senha-segura-1",
      role: "admin",
    };

    assert.equal(loginDto.safeParse(withExtra).success, false);
    assert.equal(
      createStudyDto.safeParse({
        title: "Estudo",
        systemName: "Sistema",
        description: "Descrição do estudo",
        status: "OPEN",
      }).success,
      false,
    );
  });

  test("text that PostgreSQL cannot store is refused by the DTO", () => {
    const study = {
      title: "Estudo",
      systemName: "Sistema",
      description: "Descrição do estudo",
    };

    for (const field of ["title", "systemName", "description"] as const) {
      const result = createStudyDto.safeParse({
        ...study,
        [field]: `${study[field]}\u0000`,
      });
      assert.deepEqual(messages(result), [
        `${field}: O texto contém um caractere inválido.`,
      ]);
    }
    assert.equal(
      registerDto.safeParse({
        name: "Ana\u0000",
        email: "ana@example.com",
        password: "senha-segura-1",
      }).success,
      false,
    );
  });

  test("a study update needs at least one field", () => {
    assert.equal(updateStudyDto.safeParse({}).success, false);
    assert.deepEqual(updateStudyDto.parse({ title: "  Novo título " }), {
      title: "Novo título",
    });
  });

  test("the study id must be a UUID", () => {
    assert.equal(studyParamsDto.safeParse({ studyId: "dtos" }).success, false);
    assert.equal(
      studyParamsDto.safeParse({ studyId: crypto.randomUUID() }).success,
      true,
    );
  });

  test("a submission keeps the markings untouched for the SUS core", () => {
    const submissionId = crypto.randomUUID();
    const answers = [5, 4, 2, 1, 2, 3, 2, 4, 5, "2"];

    assert.deepEqual(submitResponseDto.parse({ submissionId, answers }), {
      submissionId,
      answers,
    });
    assert.equal(
      submitResponseDto.safeParse({ submissionId, answers: "3333333333" })
        .success,
      false,
    );
    assert.equal(
      submitResponseDto.safeParse({ submissionId: "1", answers }).success,
      false,
    );
  });
});

describe("response DTOs", () => {
  test("a researcher never leaves the server with the password hash", () => {
    const researcher = new Researcher(
      "researcher-1",
      "Ana",
      "ana@example.com",
      "scrypt$secret",
      createdAt,
    );

    assert.deepEqual(entityToDto(researcher, researcherDto), {
      id: "researcher-1",
      name: "Ana",
      email: "ana@example.com",
      createdAt: "2026-12-08T12:00:00.000Z",
    });
  });

  test("a study exposes ISO dates and hides its owner", () => {
    const study = new Study(
      "study-1",
      "researcher-1",
      "Título",
      "Sistema",
      "Descrição do estudo",
      StudyStatus.OPEN,
      "abc123defg",
      createdAt,
      null,
      createdAt,
      createdAt,
      7,
    );

    assert.deepEqual(entityToDto(study, studyDto), {
      id: "study-1",
      title: "Título",
      systemName: "Sistema",
      description: "Descrição do estudo",
      status: "OPEN",
      publicSlug: "abc123defg",
      responseCount: 7,
      publishedAt: "2026-12-08T12:00:00.000Z",
      closedAt: null,
      createdAt: "2026-12-08T12:00:00.000Z",
      updatedAt: "2026-12-08T12:00:00.000Z",
    });
  });
});

describe("CSV export (FR-08)", () => {
  const draft = new Study(
    "study-1",
    "researcher-1",
    "Título",
    "Sistema",
    "Descrição do estudo",
    StudyStatus.DRAFT,
    null,
    null,
    null,
    createdAt,
    createdAt,
  );

  test("individual file: code, ten markings and score per line", () => {
    const response = new SusResponse(
      "response-1",
      "study-1",
      "7K2M9QXD",
      crypto.randomUUID(),
      [5, 4, 2, 1, 2, 3, 2, 4, 5, 2],
      55,
      createdAt,
    );

    assert.equal(
      toCsv(RESPONSES_CSV_HEADER, [toResponsesCsvRow(response)]),
      "codigo,q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,escore\r\n7K2M9QXD,5,4,2,1,2,3,2,4,5,2,55\r\n",
    );
  });

  test("aggregated file: one line, mean with two decimals", () => {
    assert.equal(
      toCsv(SUMMARY_CSV_HEADER, [
        toSummaryCsvRow({ total: 3, mean: 50, min: 0, max: 100 }),
      ]),
      "total,media,minimo,maximo\r\n3,50.00,0,100\r\n",
    );
  });

  test("aggregated file without responses: total zero, empty metrics", () => {
    assert.equal(
      toCsv(SUMMARY_CSV_HEADER, [
        toSummaryCsvRow({ total: 0, mean: null, min: null, max: null }),
      ]),
      "total,media,minimo,maximo\r\n0,,,\r\n",
    );
  });

  test("file names use the public slug, or the id while there is none", () => {
    assert.equal(exportFilename(draft, "resumo"), "sus-study-1-resumo.csv");
  });
});
