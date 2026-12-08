import {
  randomBytes,
  type ScryptOptions,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import type { IPasswordHasher } from "@/server/modules/auth/ports/i-password-hasher.port";

const ALGORITHM = "scrypt";
const SALT_BYTES = 16;
const KEY_BYTES = 64;

/** Work factors for new hashes (Node's defaults: N = 2^14, r = 8, p = 1). */
const COST = 16_384;
const BLOCK_SIZE = 8;
const PARALLELIZATION = 1;

interface WorkFactors {
  N: number;
  r: number;
  p: number;
}

function deriveKey(
  plain: string,
  salt: Buffer,
  keyBytes: number,
  factors: WorkFactors,
): Promise<Buffer> {
  // scrypt needs 128 * N * r bytes. Node caps it at 32 MiB unless told
  // otherwise, which would make any cost above the default fail.
  const options: ScryptOptions = {
    ...factors,
    maxmem: 256 * factors.N * factors.r,
  };

  return new Promise((resolve, reject) => {
    scrypt(plain, salt, keyBytes, options, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(derivedKey);
    });
  });
}

/**
 * Password hashing with Node's built-in scrypt, so no native dependency is
 * needed. The parameters travel inside the hash (`scrypt$N$r$p$salt$key`),
 * which lets them be raised later without invalidating existing accounts.
 */
export class ScryptPasswordHasher implements IPasswordHasher {
  async hash(plain: string): Promise<string> {
    const salt = randomBytes(SALT_BYTES);
    const key = await deriveKey(plain, salt, KEY_BYTES, {
      N: COST,
      r: BLOCK_SIZE,
      p: PARALLELIZATION,
    });

    return [
      ALGORITHM,
      COST,
      BLOCK_SIZE,
      PARALLELIZATION,
      salt.toString("base64url"),
      key.toString("base64url"),
    ].join("$");
  }

  async verify(plain: string, hash: string): Promise<boolean> {
    const [algorithm, cost, blockSize, parallelization, salt, key] =
      hash.split("$");
    if (algorithm !== ALGORITHM || !salt || !key) {
      return false;
    }

    const factors: WorkFactors = {
      N: Number(cost),
      r: Number(blockSize),
      p: Number(parallelization),
    };
    const expectedKey = Buffer.from(key, "base64url");
    if (
      expectedKey.length === 0 ||
      !Object.values(factors).every(Number.isSafeInteger)
    ) {
      return false;
    }

    const actualKey = await deriveKey(
      plain,
      Buffer.from(salt, "base64url"),
      expectedKey.length,
      factors,
    );
    return timingSafeEqual(actualKey, expectedKey);
  }
}
