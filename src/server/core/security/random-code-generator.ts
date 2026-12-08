import { randomInt } from "node:crypto";
import type { ICodeGenerator } from "@/server/core/ports/i-code-generator.port";

/** Crockford base32: no I, L, O or U, so codes survive being read aloud. */
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** Generates codes from a cryptographically secure random source. */
export class RandomCodeGenerator implements ICodeGenerator {
  generate(length: number): string {
    let code = "";
    for (let position = 0; position < length; position++) {
      code += ALPHABET.charAt(randomInt(ALPHABET.length));
    }
    return code;
  }
}
