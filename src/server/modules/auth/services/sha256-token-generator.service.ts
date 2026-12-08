import { createHash, randomBytes } from "node:crypto";
import type {
  GeneratedToken,
  ITokenGenerator,
} from "@/server/modules/auth/ports/i-token-generator.port";

const TOKEN_BYTES = 32;

/**
 * Opaque session tokens: 256 random bits for the browser and their SHA-256
 * for the database, so a leaked table cannot be replayed as cookies.
 */
export class Sha256TokenGenerator implements ITokenGenerator {
  generate(): GeneratedToken {
    const plain = randomBytes(TOKEN_BYTES).toString("base64url");
    return { plain, hash: this.hash(plain) };
  }

  hash(plain: string): string {
    return createHash("sha256").update(plain).digest("hex");
  }
}
