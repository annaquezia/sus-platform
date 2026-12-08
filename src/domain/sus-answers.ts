import { calcularEscoreSus, RespostasSusInvalidas } from "@/domain/sus.mts";

export interface ScoredSusAnswers {
  /** Ten integers from 1 to 5, in questionnaire order. */
  answers: number[];
  /** 0 to 100 SUS points, in steps of 2.5. */
  score: number;
}

function isNumberArray(value: unknown): value is number[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "number")
  );
}

/**
 * Validates and scores one submission with the team's SUS core (`sus.mts`),
 * which stays the single source of truth for BR-02 and BR-03. The raw value is
 * handed over untouched, so nothing is coerced on the way.
 *
 * @throws RespostasSusInvalidas when the markings are not ten integers from 1 to 5.
 */
export function scoreSusAnswers(rawAnswers: unknown): ScoredSusAnswers {
  const score = calcularEscoreSus(rawAnswers);

  if (!isNumberArray(rawAnswers)) {
    // Unreachable: calcularEscoreSus only returns for arrays of ten integers.
    // The guard exists to narrow the type without a cast.
    throw new RespostasSusInvalidas(
      "Envie uma lista com exatamente dez respostas.",
    );
  }

  return { answers: [...rawAnswers], score };
}
