const LOCALE = "pt-BR";

/** Shown wherever a metric has no data yet (BR-05). */
export const UNAVAILABLE = "Indisponível";

const scoreFormatter = new Intl.NumberFormat(LOCALE, {
  maximumFractionDigits: 1,
});

const meanFormatter = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, {
  dateStyle: "short",
  timeStyle: "short",
});

/** A SUS score such as `55` or `52,5`. Points, never a percentage (BR-04). */
export function formatScore(score: number | null): string {
  return score === null ? UNAVAILABLE : scoreFormatter.format(score);
}

/** The mean score, always with two decimal places (BR-05). */
export function formatMean(mean: number | null): string {
  return mean === null ? UNAVAILABLE : meanFormatter.format(mean);
}

/** An ISO timestamp from the API as local date and time. */
export function formatDateTime(isoDateTime: string): string {
  return dateTimeFormatter.format(new Date(isoDateTime));
}
