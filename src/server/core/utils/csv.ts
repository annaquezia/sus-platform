export type CsvValue = string | number | null;

const NEEDS_QUOTING = /[",\r\n]/;

function escapeCsvValue(value: CsvValue): string {
  if (value === null) {
    return "";
  }
  const text = String(value);
  return NEEDS_QUOTING.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/**
 * Serializes rows as RFC 4180 CSV: comma separated, CRLF line breaks and a
 * header line. `null` becomes an empty field. Numbers keep the dot as decimal
 * separator so the files stay machine-readable.
 */
export function toCsv(
  header: readonly string[],
  rows: readonly (readonly CsvValue[])[],
): string {
  return [header, ...rows]
    .map((row) => row.map(escapeCsvValue).join(","))
    .join("\r\n")
    .concat("\r\n");
}
