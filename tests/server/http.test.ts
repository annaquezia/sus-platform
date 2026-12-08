import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { NextRequest } from "next/server";
import { z } from "zod";
import {
  ForbiddenError,
  NotFoundError,
  PayloadTooLargeError,
  UnsupportedMediaTypeError,
  ValidationError,
} from "@/server/core/errors/app-error";
import { ErrorCode } from "@/server/core/errors/error-code";
import {
  MAX_BODY_BYTES,
  parseBody,
  parseParams,
  parsePublicParams,
} from "@/server/core/http/validation";
import { withSameOrigin } from "@/server/core/middlewares/with-same-origin";
import { toLoggable } from "@/server/core/utils/loggable-error";

const URL = "http://localhost/api/example";
const JSON_HEADERS = { "Content-Type": "application/json" };
const dto = z.strictObject({ title: z.string().min(3, "Título curto.") });

function post(body: BodyInit, headers: HeadersInit = JSON_HEADERS): Request {
  return new Request(URL, { method: "POST", headers, body });
}

describe("parseBody", () => {
  test("returns the validated payload", async () => {
    const parsed = await parseBody(post('{"title":"Estudo"}'), dto);

    assert.deepEqual(parsed, { title: "Estudo" });
  });

  test("accepts a charset parameter in the content type", async () => {
    const request = post('{"title":"Estudo"}', {
      "Content-Type": "Application/JSON; charset=utf-8",
    });

    assert.deepEqual(await parseBody(request, dto), { title: "Estudo" });
  });

  test("reports each invalid field of the DTO", async () => {
    await assert.rejects(
      () => parseBody(post('{"title":"ab","extra":1}'), dto),
      (error) =>
        error instanceof ValidationError &&
        error.code === ErrorCode.VALIDATION_ERROR &&
        error.details?.length === 2 &&
        error.details[0]?.path === "title" &&
        error.details[0]?.message === "Título curto.",
    );
  });

  test("rejects a body that is not valid JSON", async () => {
    await assert.rejects(
      () => parseBody(post("{oops"), dto),
      (error) =>
        error instanceof ValidationError &&
        error.code === ErrorCode.INVALID_JSON,
    );
  });

  for (const contentType of [
    "text/plain",
    "application/x-www-form-urlencoded",
  ]) {
    test(`rejects a ${contentType} body, as a cross-site form would send`, async () => {
      const request = post('{"title":"Estudo"}', {
        "Content-Type": contentType,
      });

      await assert.rejects(
        () => parseBody(request, dto),
        UnsupportedMediaTypeError,
      );
    });
  }

  test("rejects a body above the size limit without parsing it", async () => {
    const oversized = JSON.stringify({ title: "x".repeat(MAX_BODY_BYTES) });

    await assert.rejects(
      () => parseBody(post(oversized), dto),
      PayloadTooLargeError,
    );
  });

  test("measures the stream when the declared length understates it", async () => {
    const chunk = new TextEncoder().encode("x".repeat(16 * 1024));
    let sent = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (sent >= 8) {
          controller.close();
          return;
        }
        sent += 1;
        controller.enqueue(chunk);
      },
    });
    // Node needs `duplex` to send a stream; the DOM typings do not know it.
    const init: RequestInit & { duplex: "half" } = {
      method: "POST",
      headers: JSON_HEADERS,
      body: stream,
      duplex: "half",
    };
    const request = new Request(URL, init);

    await assert.rejects(() => parseBody(request, dto), PayloadTooLargeError);
    assert.ok(sent < 8, "stops reading once the limit is passed");
  });
});

describe("route params", () => {
  const params = z.object({ slug: z.string().regex(/^[0-9a-z]{1,32}$/) });

  test("parseParams reports a validation error", () => {
    assert.throws(() => parseParams({ slug: "A B" }, params), ValidationError);
  });

  test("parsePublicParams treats a malformed link as an unknown one", () => {
    assert.deepEqual(parsePublicParams({ slug: "abc123" }, params, "x"), {
      slug: "abc123",
    });
    for (const slug of ["A B", "\u0000", "a".repeat(33), ""]) {
      assert.throws(
        () => parsePublicParams({ slug }, params, "Estudo não encontrado."),
        (error) =>
          error instanceof NotFoundError &&
          error.message === "Estudo não encontrado.",
      );
    }
  });
});

describe("withSameOrigin", () => {
  const handler = withSameOrigin(async () => new Response("ok"));

  function request(method: string, fetchSite?: string): NextRequest {
    return new NextRequest(URL, {
      method,
      headers: fetchSite ? { "Sec-Fetch-Site": fetchSite } : {},
    });
  }

  for (const [method, fetchSite] of [
    ["POST", "same-origin"],
    ["POST", "none"],
    ["POST", undefined],
    ["GET", "cross-site"],
  ] as const) {
    test(`lets ${method} with Sec-Fetch-Site ${fetchSite ?? "absent"} through`, async () => {
      const response = await handler(request(method, fetchSite), {});

      assert.equal(await response.text(), "ok");
    });
  }

  for (const [method, fetchSite] of [
    ["POST", "cross-site"],
    ["POST", "same-site"],
    ["PATCH", "cross-site"],
  ] as const) {
    test(`refuses ${method} coming from a ${fetchSite} page`, async () => {
      await assert.rejects(
        () => handler(request(method, fetchSite), {}),
        (error) =>
          error instanceof ForbiddenError &&
          error.code === ErrorCode.CROSS_SITE_REQUEST,
      );
    });
  }
});

describe("toLoggable", () => {
  test("keeps the statement of a failed query and drops its parameters", () => {
    const queryError = Object.assign(
      new Error(
        "Failed query: insert into researchers\nparams: ana@example.com,scrypt$hash",
      ),
      {
        query: "insert into researchers",
        params: ["ana@example.com", "scrypt$hash"],
        cause: Object.assign(new Error("duplicate key"), { code: "23505" }),
      },
    );

    const logged = JSON.stringify(toLoggable(queryError));

    assert.match(logged, /insert into researchers/);
    assert.match(logged, /duplicate key/);
    assert.match(logged, /23505/);
    assert.doesNotMatch(logged, /ana@example\.com|scrypt\$hash/);
  });

  test("returns any other error untouched", () => {
    const error = new TypeError("boom");

    assert.equal(toLoggable(error), error);
  });
});
