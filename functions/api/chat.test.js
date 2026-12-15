import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../_lib/one-brain/production.js", () => ({
  createProductionOneBrain: vi.fn()
}));
vi.mock("./_lib/usage-limit.js", () => ({
  enforceUsageLimit: vi.fn()
}));

import { createProductionOneBrain } from "../_lib/one-brain/production.js";
import { enforceUsageLimit } from "./_lib/usage-limit.js";
import { onRequestPost } from "./chat.js";

const env = {
  SUPABASE_URL: "https://project.supabase.co",
  SUPABASE_ANON_KEY: "public-anon-key"
};

function request(body = { message: "Hello GERSA" }, token = "member-session") {
  return new Request("https://gersa.example/api/chat", {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(createProductionOneBrain).mockReset();
  vi.mocked(enforceUsageLimit).mockReset();
});

describe("GERSA chat endpoint security and request handling", () => {
  it("rejects requests without a bearer session before contacting Supabase", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequestPost({
      request: request({ message: "Hello" }, ""),
      env
    });

    expect(response.status).toBe(401);
    expect(response.headers.get("X-Request-Id")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects invalid Supabase sessions before quota or AI processing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      Response.json({ message: "invalid token" }, { status: 401 })
    ));

    const response = await onRequestPost({ request: request(), env });

    expect(response.status).toBe(401);
    expect(enforceUsageLimit).not.toHaveBeenCalled();
    expect(createProductionOneBrain).not.toHaveBeenCalled();
  });

  it("fails closed when quota enforcement rejects the request", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));
    vi.mocked(enforceUsageLimit).mockResolvedValue(
      Response.json({ error: "Pansamantalang hindi available ang serbisyo." }, { status: 503 })
    );

    const response = await onRequestPost({ request: request(), env });

    expect(response.status).toBe(503);
    expect(response.headers.get("X-Request-Id")).toBeTruthy();
    expect(createProductionOneBrain).not.toHaveBeenCalled();
  });

  it("rejects oversized messages before quota or AI processing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));

    const response = await onRequestPost({
      request: request({ message: "x".repeat(10001) }),
      env
    });

    expect(response.status).toBe(400);
    expect(enforceUsageLimit).not.toHaveBeenCalled();
    expect(createProductionOneBrain).not.toHaveBeenCalled();
  });

  it("does not accept an unsupported provider from the client", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));

    const response = await onRequestPost({
      request: request({ message: "Hello", provider: "unknown-provider" }),
      env
    });

    expect(response.status).toBe(400);
    expect(enforceUsageLimit).not.toHaveBeenCalled();
    expect(createProductionOneBrain).not.toHaveBeenCalled();
  });
});
