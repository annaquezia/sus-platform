import { calcularEscoreSus } from "../../src/domain/sus.mts";
import { summarizeSusScores } from "../../src/domain/sus-summary.ts";

export const DEMO_VERSION = "sus-simulacao-100-v1";
export const MANUAL_ANSWERS = [5, 4, 2, 1, 2, 3, 2, 4, 5, 2];

export interface DemoResponse {
  simulationId: string;
  answers: number[];
  score: number;
}

/** Constructed scores cover every chart interval; they do not model a population. */
export function createDemoResponses(): DemoResponse[] {
  const groups = [
    { count: 8, start: 0, span: 8 },
    { count: 12, start: 8, span: 8 },
    { count: 25, start: 16, span: 8 },
    { count: 35, start: 24, span: 8 },
    { count: 20, start: 32, span: 9 },
  ];
  const responses: DemoResponse[] = [];

  for (const group of groups) {
    for (let offset = 0; offset < group.count; offset += 1) {
      const index = responses.length;
      const units = group.start + (offset % group.span);
      const base = Math.floor(units / 10);
      const remainder = units % 10;
      const answers = Array.from({ length: 10 }, (_, item) => {
        const contribution = base + ((item + index) % 10 < remainder ? 1 : 0);
        return item % 2 === 0 ? contribution + 1 : 5 - contribution;
      });

      responses.push({
        simulationId: `SIM-${String(index + 1).padStart(3, "0")}`,
        answers,
        score: calcularEscoreSus(answers),
      });
    }
  }
  return responses.map((_, index) => {
    const source = responses[(index * 37) % responses.length];
    if (!source) throw new Error("Registro sintético ausente.");
    return {
      ...source,
      simulationId: `SIM-${String(index + 1).padStart(3, "0")}`,
    };
  });
}

export function demoExpectations(responses: readonly DemoResponse[]) {
  const scores = responses.map((response) => response.score);
  const labels = ["0 a <20", "20 a <40", "40 a <60", "60 a <80", "80 a 100"];
  const manualScore = calcularEscoreSus(MANUAL_ANSWERS);
  return {
    version: DEMO_VERSION,
    synthetic: true,
    purpose: "Demonstração técnica. Não representa participantes ou pesquisa.",
    ...summarizeSusScores(scores),
    scoreSum: scores.reduce((sum, score) => sum + score, 0),
    intervals: labels.map((label, index) => ({
      label,
      count: scores.filter(
        (score) => Math.min(Math.floor(score / 20), 4) === index,
      ).length,
    })),
    manualResponse: {
      answers: MANUAL_ANSWERS,
      score: manualScore,
      expectedAfterOneSubmission: summarizeSusScores([...scores, manualScore]),
    },
  };
}

export function demoInputCsv(responses: readonly DemoResponse[]): string {
  const header = "origem,id_simulado,q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,escore";
  const rows = responses.map((response) =>
    [
      "SIMULACAO",
      response.simulationId,
      ...response.answers,
      response.score,
    ].join(","),
  );
  return `${[header, ...rows].join("\r\n")}\r\n`;
}

/** Nonlocal writes require an explicitly supplied HTTPS origin. */
export function demoOrigin(value: string | undefined): string {
  const url = new URL(value ?? "http://localhost:3000");
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    (url.protocol !== "https:" && !(local && url.protocol === "http:"))
  ) {
    throw new Error(
      "Use somente a origem da aplicação: HTTP local ou HTTPS explícito.",
    );
  }
  return url.origin;
}
