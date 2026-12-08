import type { Study } from "@/domain/entities/study.entity";
import type { SusResponse } from "@/domain/entities/sus-response.entity";
import type { SusSummary } from "@/domain/sus-summary";
import type { CsvValue } from "@/server/core/utils/csv";

/**
 * Layout of the two CSV files of FR-08. Column names are Portuguese without
 * accents so they open the same way in any spreadsheet or analysis tool.
 */

/** Individual results: one line per response. */
export const RESPONSES_CSV_HEADER = [
  "codigo",
  "q1",
  "q2",
  "q3",
  "q4",
  "q5",
  "q6",
  "q7",
  "q8",
  "q9",
  "q10",
  "escore",
] as const;

export function toResponsesCsvRow(response: SusResponse): CsvValue[] {
  return [response.code, ...response.answers, response.score];
}

/** Aggregated results: a single line. */
export const SUMMARY_CSV_HEADER = [
  "total",
  "media",
  "minimo",
  "maximo",
] as const;

/** BR-05: the mean is exported with two decimal places; no data, empty field. */
export function toSummaryCsvRow(summary: SusSummary): CsvValue[] {
  return [
    summary.total,
    summary.mean === null ? null : summary.mean.toFixed(2),
    summary.min,
    summary.max,
  ];
}

/** `sus-<link slug or study id>-<suffix>.csv` */
export function exportFilename(
  study: Study,
  suffix: "respostas" | "resumo",
): string {
  return `sus-${study.publicSlug ?? study.id}-${suffix}.csv`;
}
