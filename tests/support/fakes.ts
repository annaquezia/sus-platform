import type { ICodeGenerator } from "@/server/core/ports/i-code-generator.port";
import type { IPasswordHasher } from "@/server/modules/auth/ports/i-password-hasher.port";
import type {
  GeneratedToken,
  ITokenGenerator,
} from "@/server/modules/auth/ports/i-token-generator.port";

/** Reversible "hash" so tests stay fast and readable. */
export class FakePasswordHasher implements IPasswordHasher {
  async hash(plain: string): Promise<string> {
    return `hashed:${plain}`;
  }

  async verify(plain: string, hash: string): Promise<boolean> {
    return hash === `hashed:${plain}`;
  }
}

/** Predictable tokens: token-1, token-2... */
export class FakeTokenGenerator implements ITokenGenerator {
  private counter = 0;

  generate(): GeneratedToken {
    this.counter += 1;
    const plain = `token-${this.counter}`;
    return { plain, hash: this.hash(plain) };
  }

  hash(plain: string): string {
    return `sha:${plain}`;
  }
}

/** Predictable codes with the requested length: C0000001, C0000002... */
export class SequentialCodeGenerator implements ICodeGenerator {
  private counter = 0;

  generate(length: number): string {
    this.counter += 1;
    return `C${String(this.counter).padStart(length - 1, "0")}`;
  }
}
