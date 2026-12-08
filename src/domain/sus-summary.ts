/** Aggregated metrics of a study (FR-07). */
export interface SusSummary {
  total: number;
  /** Rounded to two decimal places; `null` while there are no responses. */
  mean: number | null;
  min: number | null;
  max: number | null;
}

const EMPTY_SUMMARY: SusSummary = {
  total: 0,
  mean: null,
  min: null,
  max: null,
};

/**
 * Computes the aggregated metrics from every accepted score of a study (BR-05).
 *
 * The mean is rounded half up to two decimals. Multiplying before dividing
 * keeps the rounding exact: SUS scores are multiples of 2.5, so their sum is
 * an exact float and only the final division is rounded.
 */
export function summarizeSusScores(scores: readonly number[]): SusSummary {
  const [first, ...rest] = scores;
  if (first === undefined) {
    return EMPTY_SUMMARY;
  }

  let sum = first;
  let min = first;
  let max = first;
  for (const score of rest) {
    sum += score;
    if (score < min) min = score;
    if (score > max) max = score;
  }

  return {
    total: scores.length,
    mean: Math.round((sum * 100) / scores.length) / 100,
    min,
    max,
  };
}
