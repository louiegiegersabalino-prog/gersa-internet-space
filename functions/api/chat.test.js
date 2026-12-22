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
  it("preserves provider rate limits and Retry-After without exposing provider errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));
    vi.mocked(enforceUsageLimit).mockResolvedValue(null);
    const brain = {
      process: vi.fn().mockRejectedValue(Object.assign(
        new Error("private provider diagnostic"),
        { code: "GROQ_HTTP_429", statusCode: 429, retryAfterSeconds: 75 }
      ))
    };
    vi.mocked(createProductionOneBrain).mockResolvedValue(brain);

    const response = await onRequestPost({ request: request(), env });
    const body = await response.json();

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("75");
    expect(body.error).toMatch(/Hindi muna maiproseso/);
    expect(body.error).not.toContain("private provider diagnostic");
    expect(body.referenceId).toBeTruthy();
  });



  it("loads only owner-scoped prior turns and preserves older repeated prompts", async () => {
    const conversationId = "123e4567-e89b-42d3-a456-426614174000";
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: "member-1" }))
      .mockResolvedValueOnce(Response.json([{ id: conversationId }]))
      .mockResolvedValueOnce(Response.json([
        { id: "223e4567-e89b-42d3-a456-426614174000", role: "user", content: "Repeat this", created_at: "2026-12-15T10:03:00Z" },
        { id: "323e4567-e89b-42d3-a456-426614174000", role: "assistant", content: "Earlier answer", created_at: "2026-12-15T10:02:00Z" },
        { id: "423e4567-e89b-42d3-a456-426614174000", role: "user", content: "Repeat this", created_at: "2026-12-15T10:01:00Z" }
      ]));
    vi.stubGlobal("fetch", fetchMock);
    vi.mocked(enforceUsageLimit).mockResolvedValue(null);
    const brain = {
      process: vi.fn().mockResolvedValue({
        status: "completed",
        capability: "conversation",
        version: "1",
        output: { reply: { reply: "Answer", provider: "gemini" } }
      })
    };
    vi.mocked(createProductionOneBrain).mockResolvedValue(brain);

    const response = await onRequestPost({
      request: request({ message: "Repeat this", conversationId, messageId: "223e4567-e89b-42d3-a456-426614174000" }),
      env
    });

    expect(response.status).toBe(200);
    const history = brain.process.mock.calls[0][0].context.conversationHistory;
    expect(history).toEqual([
      { role: "user", content: "Repeat this" },
      { role: "assistant", content: "Earlier answer" }
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[1][0]).toContain("ai_conversations");
    expect(fetchMock.mock.calls[1][0]).toContain("user_id=eq.member-1");
    expect(fetchMock.mock.calls[2][0]).toContain("ai_messages");
    expect(fetchMock.mock.calls[2][0]).toContain("conversation_id=eq.");
  });

  it("rejects a malformed saved-message ID before loading conversation history", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ id: "member-1" }));
    vi.stubGlobal("fetch", fetchMock);
    const response = await onRequestPost({
      request: request({
        message: "Hello",
        conversationId: "123e4567-e89b-42d3-a456-426614174000",
        messageId: "not-a-uuid"
      }),
      env
    });
    expect(response.status).toBe(400);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(enforceUsageLimit).not.toHaveBeenCalled();
  });

  it("returns 404 for a conversation not owned by the signed-in member", async () => {
    const conversationId = "123e4567-e89b-42d3-a456-426614174000";
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: "member-1" }))
      .mockResolvedValueOnce(Response.json([]));
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequestPost({
      request: request({ message: "Hello", conversationId }),
      env
    });

    expect(response.status).toBe(404);
    expect(enforceUsageLimit).not.toHaveBeenCalled();
    expect(createProductionOneBrain).not.toHaveBeenCalled();
  });

  it("does not accept an unsupported provider from the client", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));

    const response = await onRequestPost({
      request: request({ message: "Hello", provider: "unknown-provider" }),
      env
    });

    expect(response.status).toBe(403);
    expect((await response.json()).error).toMatch(/not enabled for GERSA members/i);
    expect(enforceUsageLimit).not.toHaveBeenCalled();
    expect(createProductionOneBrain).not.toHaveBeenCalled();
  });

  it("rejects malformed provider values with 400 before quota", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));
    const response = await onRequestPost({ request: request({ message: "Hello", provider: 42 }), env });
    expect(response.status).toBe(400);
    expect((await response.json()).error).toBe("Invalid AI provider.");
    expect(enforceUsageLimit).not.toHaveBeenCalled();
    expect(createProductionOneBrain).not.toHaveBeenCalled();
  });

  it("fails closed with 503 for an unsafe server default before quota", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));
    const response = await onRequestPost({ request: request({ message: "Hello" }), env: { ...env, DEFAULT_AI_PROVIDER: "openai" } });
    expect(response.status).toBe(503);
    expect((await response.json()).error).toMatch(/configuration is unavailable/i);
    expect(enforceUsageLimit).not.toHaveBeenCalled();
    expect(createProductionOneBrain).not.toHaveBeenCalled();
  });
});
