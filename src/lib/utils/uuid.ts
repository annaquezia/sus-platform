/** RFC 4122 version 4 UUID built from `crypto.getRandomValues`. */
export function uuidFromRandomValues(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const hex = Array.from(bytes, (byte, index) => {
    // Byte 6 carries the version (4) and byte 8 the variant (10xx).
    const value =
      index === 6
        ? (byte & 0x0f) | 0x40
        : index === 8
          ? (byte & 0x3f) | 0x80
          : byte;
    return value.toString(16).padStart(2, "0");
  }).join("");

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}

/**
 * A random UUID for the browser.
 *
 * `crypto.randomUUID` only exists in secure contexts (HTTPS or localhost). A
 * participant who opens the questionnaire over plain HTTP, for instance on a
 * phone pointed at a development machine, still has `getRandomValues`.
 */
export function createUuid(): string {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : uuidFromRandomValues();
}
