import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { ScryptPasswordHasher } from "@/server/modules/auth/services/scrypt-password-hasher.service";

describe("ScryptPasswordHasher", () => {
  const hasher = new ScryptPasswordHasher();

  test("verifies the password it hashed", async () => {
    const hash = await hasher.hash("senha-segura-1");

    assert.match(hash, /^scrypt\$16384\$8\$1\$[\w-]+\$[\w-]+$/);
    assert.equal(await hasher.verify("senha-segura-1", hash), true);
    assert.equal(await hasher.verify("senha-errada", hash), false);
  });

  test("salts every hash", async () => {
    const [first, second] = await Promise.all([
      hasher.hash("mesma-senha"),
      hasher.hash("mesma-senha"),
    ]);

    assert.notEqual(first, second);
  });

  for (const malformed of [
    "",
    "plain-text",
    "bcrypt$10$salt$key",
    "scrypt$16384$8$1$c2FsdA$",
    "scrypt$x$8$1$c2FsdA$a2V5",
  ]) {
    test(`rejects the malformed hash ${JSON.stringify(malformed)}`, async () => {
      assert.equal(await hasher.verify("qualquer", malformed), false);
    });
  }
});
