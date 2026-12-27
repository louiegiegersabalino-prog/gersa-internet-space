import { describe, expect, it } from "vitest";
import { readJsonBody } from "./request-body.js";

function requestFromStream(chunks, headers = {}) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    }
  });
  return new Request("https://gersa.example/api/test", {
    method: "POST",
    headers,
    body: stream,
    duplex: "half"
  });
}

describe("bounded JSON request reader", () => {
  it("parses a valid JSON object within the byte limit", async () => {
    const request = requestFromStream(['{"message":"Kumusta"}'], {
      "Content-Type": "application/json"
    });
    await expect(readJsonBody(request, 128)).resolves.toEqual({
      ok: true,
      value: { message: "Kumusta" }
    });
  });

  it("rejects an oversized declared Content-Length before reading the body", async () => {
    const request = new Request("https://gersa.example/api/test", {
      method: "POST",
      headers: { "Content-Length": "1024" },
      body: "{}"
    });
    await expect(readJsonBody(request, 32)).resolves.toEqual({
      ok: false,
      status: 413,
      reason: "too_large"
    });
  });

  it("rejects chunked bodies that exceed the byte limit", async () => {
    const request = requestFromStream(["{\"prompt\":\"", "x".repeat(80), "\"}"]);
    await expect(readJsonBody(request, 32)).resolves.toEqual({
      ok: false,
      status: 413,
      reason: "too_large"
    });
  });

  it("rejects malformed JSON and invalid UTF-8", async () => {
    const malformed = requestFromStream(["{"]);
    const invalidUtf8 = new Request("https://gersa.example/api/test", {
      method: "POST",
      body: new ReadableStream({
        start(controller) {
          controller.enqueue(new Uint8Array([0xc3, 0x28]));
          controller.close();
        }
      }),
      duplex: "half"
    });

    await expect(readJsonBody(malformed, 32)).resolves.toMatchObject({
      ok: false, status: 400, reason: "invalid_json"
    });
    await expect(readJsonBody(invalidUtf8, 32)).resolves.toMatchObject({
      ok: false, status: 400, reason: "invalid_json"
    });
  });
});
