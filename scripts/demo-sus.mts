import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { chmod, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { z } from "zod";
import { calcularEscoreSus } from "../src/domain/sus.mts";
import { summarizeSusScores } from "../src/domain/sus-summary.ts";
import {
  createDemoResponses,
  DEMO_VERSION,
  demoExpectations,
  demoInputCsv,
  demoOrigin,
} from "./lib/demo-sus-data.ts";

const checkpointSchema = z.object({
  version: z.literal(DEMO_VERSION),
  origin: z.string(),
  runId: z.uuid(),
  email: z.email(),
  password: z.string().optional(),
  generatedAccount: z.boolean(),
  studyId: z.uuid().optional(),
  submissionIds: z.array(z.uuid()).length(100),
});
type Checkpoint = z.infer<typeof checkpointSchema>;

const studySchema = z.object({
  id: z.uuid(),
  title: z.string(),
  description: z.string(),
  status: z.enum(["DRAFT", "OPEN", "CLOSED"]),
  publicSlug: z.string().nullable(),
  responseCount: z.number().int(),
});
const responseSchema = z.object({
  code: z.string(),
  answers: z.array(z.number().int().min(1).max(5)).length(10),
  score: z.number().min(0).max(100),
});
const summarySchema = z.object({
  total: z.number().int(),
  mean: z.number().nullable(),
  min: z.number().nullable(),
  max: z.number().nullable(),
});

async function saveCheckpoint(path: string, checkpoint: Checkpoint) {
  await writeFile(`${path}.tmp`, JSON.stringify(checkpoint, null, 2), {
    mode: 0o600,
  });
  await rename(`${path}.tmp`, path);
  await chmod(path, 0o600);
}

async function loadCheckpoint(path: string): Promise<Checkpoint | undefined> {
  try {
    const content = JSON.parse(await readFile(path, "utf8"));
    const parsed = checkpointSchema.safeParse(content);
    if (!parsed.success) {
      throw new Error(
        "O checkpoint não corresponde à versão desta demonstração. Preserve-o e use outra pasta.",
      );
    }
    return parsed.data;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return undefined;
    }
    throw error;
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== "--generate-only")) {
    throw new Error("Uso: npm run demo:sus [-- --generate-only].");
  }
  const origin = demoOrigin(process.env.SUS_DEMO_BASE_URL);
  const directory = resolve(process.env.SUS_DEMO_DIR ?? ".demo-sus");
  const checkpointPath = resolve(directory, "checkpoint-private.json");
  const inputs = createDemoResponses();
  const expected = demoExpectations(inputs);
  await mkdir(directory, { recursive: true, mode: 0o700 });
  await writeFile(
    resolve(directory, "entradas-sinteticas.csv"),
    demoInputCsv(inputs),
  );
  await writeFile(
    resolve(directory, "valores-esperados.json"),
    `${JSON.stringify(expected, null, 2)}\n`,
  );
  if (args.includes("--generate-only")) {
    console.log(
      `100 entradas sintéticas e valores esperados gerados em ${directory}. Nenhuma requisição enviada.`,
    );
    return;
  }

  const suppliedEmail = process.env.SUS_DEMO_EMAIL?.trim().toLowerCase();
  const suppliedPassword = process.env.SUS_DEMO_PASSWORD;
  if (Boolean(suppliedEmail) !== Boolean(suppliedPassword)) {
    throw new Error(
      "Para usar uma conta existente, informe SUS_DEMO_EMAIL e SUS_DEMO_PASSWORD juntos.",
    );
  }
  let checkpoint = await loadCheckpoint(checkpointPath);
  if (!checkpoint) {
    const runId = randomUUID();
    checkpoint = {
      version: DEMO_VERSION,
      origin,
      runId,
      email: suppliedEmail ?? `demo-sus-${runId}@example.test`,
      password: suppliedEmail
        ? undefined
        : randomBytes(24).toString("base64url"),
      generatedAccount: !suppliedEmail,
      submissionIds: inputs.map(() => randomUUID()),
    };
    await saveCheckpoint(checkpointPath, checkpoint);
  }
  if (checkpoint.origin !== origin) {
    throw new Error(
      "Este checkpoint pertence a outra origem. Use SUS_DEMO_DIR diferente para outro ambiente.",
    );
  }
  if (suppliedEmail && checkpoint.email !== suppliedEmail) {
    throw new Error(
      "Este checkpoint pertence a outra conta. Use outra pasta para uma nova demonstração.",
    );
  }
  const password = checkpoint.generatedAccount
    ? checkpoint.password
    : suppliedPassword;
  if (!password) {
    throw new Error(
      "Informe as credenciais da conta existente nas variáveis SUS_DEMO_EMAIL e SUS_DEMO_PASSWORD.",
    );
  }

  let sessionCookie: string | undefined;
  async function request(
    method: string,
    path: string,
    body?: unknown,
    acceptedStatuses?: number[],
  ) {
    const response = await fetch(`${origin}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(sessionCookie && !path.startsWith("/api/public/")
          ? { Cookie: sessionCookie }
          : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: "error",
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok && !acceptedStatuses?.includes(response.status)) {
      throw new Error(
        `${method} ${path}: HTTP ${response.status}. O checkpoint foi preservado para retomar.`,
      );
    }
    return response;
  }

  console.log(`Preparando estudo de SIMULAÇÃO em ${origin}.`);
  if (checkpoint.generatedAccount) {
    const registration = await request(
      "POST",
      "/api/auth/register",
      {
        name: "Demonstração SUS",
        email: checkpoint.email,
        password,
      },
      [409],
    );
    await registration.arrayBuffer();
  }
  const login = await request("POST", "/api/auth/login", {
    email: checkpoint.email,
    password,
  });
  sessionCookie = login.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .find((cookie) => cookie?.startsWith("session_token="));
  await login.arrayBuffer();
  if (!sessionCookie) {
    throw new Error("O login não retornou a sessão esperada.");
  }

  try {
    const title = `[SIMULAÇÃO] SUS — 100 respostas (${checkpoint.runId.slice(0, 8)})`;
    const description = `Demonstração técnica ${checkpoint.runId}. Os 100 registros são sintéticos: não há participantes reais, coleta empírica ou conclusão sobre a usabilidade de um produto.`;
    const list = z
      .object({ data: z.array(studySchema) })
      .parse(await (await request("GET", "/api/studies")).json());
    let study = checkpoint.studyId
      ? studySchema.parse(
          await (
            await request("GET", `/api/studies/${checkpoint.studyId}`)
          ).json(),
        )
      : list.data.find(
          (candidate) =>
            candidate.title === title && candidate.description === description,
        );
    if (!study) {
      study = studySchema.parse(
        await (
          await request("POST", "/api/studies", {
            title,
            systemName: "Sistema fictício da demonstração",
            description,
          })
        ).json(),
      );
    }
    if (study.title !== title || study.description !== description) {
      throw new Error(
        "O estudo não corresponde a esta simulação. Nenhuma resposta foi enviada.",
      );
    }
    checkpoint.studyId = study.id;
    await saveCheckpoint(checkpointPath, checkpoint);
    if (study.status === "DRAFT") {
      study = studySchema.parse(
        await (
          await request("POST", `/api/studies/${study.id}/publish`)
        ).json(),
      );
    }
    if (!study.publicSlug) {
      throw new Error(
        "O estudo não tem link público para receber as respostas.",
      );
    }

    const receipts: Array<{ simulationId: string; code: string }> = [];
    let created = 0;
    let replayed = 0;
    for (const [index, input] of inputs.entries()) {
      const submissionId = checkpoint.submissionIds[index];
      assert.ok(submissionId);
      const response = await request(
        "POST",
        `/api/public/studies/${study.publicSlug}/responses`,
        {
          submissionId,
          answers: input.answers,
        },
      );
      if (response.status === 201) created += 1;
      else if (response.status === 200) replayed += 1;
      else
        throw new Error(`Status inesperado ao enviar ${input.simulationId}.`);
      const receipt = z
        .object({ code: z.string() })
        .parse(await response.json());
      receipts.push({ simulationId: input.simulationId, code: receipt.code });
      if ((index + 1) % 20 === 0)
        console.log(`${index + 1}/100 entradas conferidas.`);
    }

    const result = z
      .object({ data: z.array(responseSchema), total: z.number().int() })
      .parse(
        await (
          await request("GET", `/api/studies/${study.id}/responses`)
        ).json(),
      );
    const actual = summarySchema.parse(
      await (await request("GET", `/api/studies/${study.id}/results`)).json(),
    );
    const updatedStudy = studySchema.parse(
      await (await request("GET", `/api/studies/${study.id}`)).json(),
    );
    assert.equal(
      result.total,
      result.data.length,
      "A lista de respostas está incompleta.",
    );
    assert.equal(
      new Set(receipts.map((receipt) => receipt.code)).size,
      100,
      "Os recibos da simulação precisam ser distintos.",
    );
    for (const [index, receipt] of receipts.entries()) {
      const stored = result.data.find(
        (response) => response.code === receipt.code,
      );
      const input = inputs[index];
      assert.ok(stored && input, `Registro ${receipt.simulationId} ausente.`);
      assert.deepEqual(
        stored.answers,
        input.answers,
        `Marcações divergentes em ${receipt.simulationId}.`,
      );
      assert.equal(
        stored.score,
        input.score,
        `Escore divergente em ${receipt.simulationId}.`,
      );
    }
    const storedScores = result.data.map((response) => {
      assert.equal(response.score, calcularEscoreSus(response.answers));
      return response.score;
    });
    assert.deepEqual(
      actual,
      summarizeSusScores(storedScores),
      "O resumo diverge das respostas gravadas.",
    );
    assert.equal(
      updatedStudy.responseCount,
      actual.total,
      "O contador do estudo não foi atualizado.",
    );

    for (const [endpoint, filename] of [
      ["responses", "respostas-servidor.csv"],
      ["summary", "resumo-servidor.csv"],
      ["workbook", "resultados-servidor.xlsx"],
    ]) {
      assert.ok(endpoint && filename);
      const exported = await request(
        "GET",
        `/api/studies/${study.id}/export/${endpoint}`,
      );
      await writeFile(
        resolve(directory, filename),
        Buffer.from(await exported.arrayBuffer()),
      );
    }

    const report = {
      version: DEMO_VERSION,
      synthetic: true,
      checkedAt: new Date().toISOString(),
      studyId: study.id,
      title: study.title,
      status: updatedStudy.status,
      links: {
        study: `${origin}/studies/${study.id}`,
        results: `${origin}/studies/${study.id}/results`,
        questionnaire: `${origin}/s/${study.publicSlug}`,
      },
      createdThisRun: created,
      replayedThisRun: replayed,
      additionalResponses: actual.total - inputs.length,
      expectedBatch: expected,
      actual,
      receipts,
    };
    await writeFile(
      resolve(directory, "relatorio-demonstracao.json"),
      `${JSON.stringify(report, null, 2)}\n`,
    );
    console.log(
      `Conferência concluída: ${created} novas respostas; ${replayed} reenvios sem duplicação.`,
    );
    console.log(`Painel: ${report.links.results}`);
    console.log(`Questionário: ${report.links.questionnaire}`);
    console.log(
      `Total atual: ${actual.total}; média: ${actual.mean}; mínimo: ${actual.min}; máximo: ${actual.max} pontos SUS.`,
    );
    console.log(
      `CSV, XLSX e relatório: ${directory}. Credenciais locais no checkpoint privado; não o compartilhe.`,
    );
    if (report.additionalResponses > 0) {
      console.log(
        `Há ${report.additionalResponses} resposta(s) além do lote sintético. O resumo atual inclui essas respostas.`,
      );
    }
    if (updatedStudy.status === "CLOSED") {
      console.log(
        "O estudo está encerrado. Os recibos foram conferidos; ele não recebe novas respostas.",
      );
    }
  } finally {
    try {
      await request("POST", "/api/auth/logout");
    } catch {
      console.warn(
        "Não foi possível encerrar a sessão do script; ela expirará no servidor.",
      );
    }
  }
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error
      ? error.message
      : "Falha ao preparar a demonstração.",
  );
  process.exitCode = 1;
});
