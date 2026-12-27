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
  SUPABASE_ANON_KEY: "public-anon-key",
  SUPABASE_SERVICE_ROLE_KEY: "server-only-service-role-key"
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

  it("rejects oversized JSON bodies before quota or AI processing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));
    const oversized = new Request("https://gersa.example/api/chat", {
      method: "POST",
      headers: {
        Authorization: "Bearer member-session",
        "Content-Type": "application/json",
        "Content-Length": String(64 * 1024 + 1)
      },
      body: JSON.stringify({ message: "Hello GERSA" })
    });

    const response = await onRequestPost({ request: oversized, env });

    expect(response.status).toBe(413);
    expect(enforceUsageLimit).not.toHaveBeenCalled();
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



  it("passes only an opaque approval token to the trusted One Brain verifier", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));
    vi.mocked(enforceUsageLimit).mockResolvedValue(null);
    const brain = {
      process: vi.fn().mockResolvedValue({
        status: "pending_approval",
        capability: "system",
        version: "1",
        reason: "Approval required."
      })
    };
    vi.mocked(createProductionOneBrain).mockResolvedValue(brain);

    const response = await onRequestPost({
      request: request({
        message: "Restart the production worker.",
        authorizationToken: "opaque-signed-decision-token"
      }),
      env
    });

    expect(response.status).toBe(200);
    expect(brain.process).toHaveBeenCalledWith(expect.objectContaining({
      message: "Restart the production worker.",
      authorization: "opaque-signed-decision-token"
    }));
  });

  it("rejects oversized approval tokens before quota or One Brain processing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));

    const response = await onRequestPost({
      request: request({
        message: "Restart the production worker.",
        authorizationToken: "x".repeat(4097)
      }),
      env
    });

    expect(response.status).toBe(400);
    expect(enforceUsageLimit).not.toHaveBeenCalled();
    expect(createProductionOneBrain).not.toHaveBeenCalled();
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
      ]))
      .mockResolvedValueOnce(Response.json([{ id: "523e4567-e89b-42d3-a456-426614174000" }]))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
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
    expect(fetchMock).toHaveBeenCalledTimes(5);
    expect(fetchMock.mock.calls[1][0]).toContain("ai_conversations");
    expect(fetchMock.mock.calls[1][0]).toContain("user_id=eq.member-1");
    expect(fetchMock.mock.calls[2][0]).toContain("ai_messages");
    expect(fetchMock.mock.calls[2][0]).toContain("conversation_id=eq.");
    expect(fetchMock.mock.calls[3][0]).toContain("ai_messages");
    expect(fetchMock.mock.calls[3][1].method).toBe("POST");
    expect(fetchMock.mock.calls[3][1].headers.Authorization).toBe("Bearer server-only-service-role-key");
    expect(JSON.parse(fetchMock.mock.calls[3][1].body)).toMatchObject({
      conversation_id: conversationId,
      user_id: "member-1",
      role: "assistant",
      content: "Answer"
    });
    expect(JSON.parse(fetchMock.mock.calls[3][1].body)).not.toHaveProperty("serviceRoleKey");
    expect(fetchMock.mock.calls[4][1].method).toBe("PATCH");
    const body = await response.json();
    expect(body.assistantMessageId).toBe("523e4567-e89b-42d3-a456-426614174000");
  });

  it("fails closed before quota or AI processing when trusted history persistence is not configured", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ id: "member-1" }));
    vi.stubGlobal("fetch", fetchMock);
    const response = await onRequestPost({
      request: request({
        message: "Hello",
        conversationId: "123e4567-e89b-42d3-a456-426614174000"
      }),
      env: { SUPABASE_URL: env.SUPABASE_URL, SUPABASE_ANON_KEY: env.SUPABASE_ANON_KEY }
    });
    expect(response.status).toBe(503);
    expect(enforceUsageLimit).not.toHaveBeenCalled();
    expect(createProductionOneBrain).not.toHaveBeenCalled();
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
      request: request({ message: "Hello", provider: "groq" }),
      env
    });

    expect(response.status).toBe(403);
    expect(enforceUsageLimit).not.toHaveBeenCalled();
    expect(createProductionOneBrain).not.toHaveBeenCalled();
  });

  it("fails closed when the configured server default is not an approved provider", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));
    const response = await onRequestPost({
      request: request(),
      env: { ...env, DEFAULT_AI_PROVIDER: "openai" }
    });
    expect(response.status).toBe(503);
    expect(enforceUsageLimit).not.toHaveBeenCalled();
    expect(createProductionOneBrain).not.toHaveBeenCalled();
  });
});
