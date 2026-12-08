import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { toCsv } from "@/server/core/utils/csv";

describe("toCsv", () => {
  test("writes a header and one CRLF-terminated line per row", () => {
    assert.equal(
      toCsv(
        ["codigo", "escore"],
        [
          ["A1", 55],
          ["B2", 2.5],
        ],
      ),
      "codigo,escore\r\nA1,55\r\nB2,2.5\r\n",
    );
  });

  test("leaves null as an empty field", () => {
    assert.equal(
      toCsv(["total", "media"], [[0, null]]),
      "total,media\r\n0,\r\n",
    );
  });

  test("quotes fields with commas, quotes or line breaks", () => {
    assert.equal(
      toCsv(["texto"], [["a,b"], ['diz "oi"'], ["linha 1\nlinha 2"]]),
      'texto\r\n"a,b"\r\n"diz ""oi"""\r\n"linha 1\nlinha 2"\r\n',
    );
  });
});
