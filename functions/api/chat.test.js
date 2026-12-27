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

function completedResult(capability = "conversation") {
  return {
    status: "completed",
    capability,
    version: "1",
    output: { reply: { reply: "Answer", provider: "gemini" } }
  };
}

function readyBrain(capability = "conversation", execute = vi.fn().mockResolvedValue(completedResult(capability))) {
  const prepared = { kind: "prepared", capability, execute };
  const prepare = vi.fn().mockResolvedValue(prepared);
  return { brain: { prepare }, prepare, execute, prepared };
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

  it("prepares the request first but never executes when chat quota enforcement rejects it", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));
    const execute = vi.fn();
    const { brain, prepare } = readyBrain("conversation", execute);
    vi.mocked(createProductionOneBrain).mockResolvedValue(brain);
    vi.mocked(enforceUsageLimit).mockResolvedValue(
      Response.json({ error: "Pansamantalang hindi available ang serbisyo." }, { status: 503 })
    );

    const response = await onRequestPost({ request: request(), env });

    expect(response.status).toBe(503);
    expect(response.headers.get("X-Request-Id")).toBeTruthy();
    expect(prepare).toHaveBeenCalledTimes(1);
    expect(enforceUsageLimit).toHaveBeenCalledWith({
      supabaseUrl: env.SUPABASE_URL,
      token: "member-session",
      anonKey: env.SUPABASE_ANON_KEY,
      action: "chat"
    });
    expect(execute).not.toHaveBeenCalled();
  });

  it("does not consume quota when One Brain only needs clarification", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));
    const brain = {
      prepare: vi.fn().mockResolvedValue({
        kind: "result",
        result: {
          status: "needs_clarification",
          capability: null,
          version: "1"
        }
      })
    };
    vi.mocked(createProductionOneBrain).mockResolvedValue(brain);

    const response = await onRequestPost({ request: request(), env });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.oneBrainStatus).toBe("needs_clarification");
    expect(enforceUsageLimit).not.toHaveBeenCalled();
  });

  it("does not consume quota while human approval is pending", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));
    const brain = {
      prepare: vi.fn().mockResolvedValue({
        kind: "result",
        result: {
          status: "pending_approval",
          capability: "automation",
          version: "1"
        }
      })
    };
    vi.mocked(createProductionOneBrain).mockResolvedValue(brain);

    const response = await onRequestPost({ request: request(), env });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.oneBrainStatus).toBe("pending_approval");
    expect(enforceUsageLimit).not.toHaveBeenCalled();
  });

  it("does not consume quota when the requested capability is unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));
    const brain = {
      prepare: vi.fn().mockResolvedValue({
        kind: "result",
        result: {
          status: "capability_unavailable",
          capability: "audio",
          version: "1"
        }
      })
    };
    vi.mocked(createProductionOneBrain).mockResolvedValue(brain);

    const response = await onRequestPost({ request: request(), env });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.oneBrainStatus).toBe("capability_unavailable");
    expect(enforceUsageLimit).not.toHaveBeenCalled();
  });

  it.each(["image_generation", "sketching", "drawing", "lettering"])(
    "uses only the image quota for %s capabilities",
    async capability => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));
      const { brain, execute } = readyBrain(capability, vi.fn().mockResolvedValue({
        ...completedResult(capability),
        output: { image: "aGVsbG8=", mimeType: "image/png", model: "test-model" }
      }));
      vi.mocked(createProductionOneBrain).mockResolvedValue(brain);

      const response = await onRequestPost({
        request: request({ message: "Generate an image of a tree." }),
        env
      });
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.image).toBe("aGVsbG8=");
      expect(execute).toHaveBeenCalledTimes(1);
      expect(enforceUsageLimit).not.toHaveBeenCalled();
    }
  );

  it("checks chat quota before executing text capabilities", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));
    const order = [];
    const { brain } = readyBrain("conversation", vi.fn(async () => {
      order.push("execute");
      return completedResult("conversation");
    }));
    vi.mocked(createProductionOneBrain).mockResolvedValue(brain);
    vi.mocked(enforceUsageLimit).mockImplementation(async () => {
      order.push("quota");
      return null;
    });

    const response = await onRequestPost({ request: request(), env });

    expect(response.status).toBe(200);
    expect(order).toEqual(["quota", "execute"]);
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
    const { brain } = readyBrain("conversation", vi.fn().mockRejectedValue(Object.assign(
      new Error("private provider diagnostic"),
      { code: "GROQ_HTTP_429", statusCode: 429, retryAfterSeconds: 75 }
    )));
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
    const { brain, prepare } = readyBrain("conversation");
    vi.mocked(createProductionOneBrain).mockResolvedValue(brain);

    const response = await onRequestPost({
      request: request({ message: "Repeat this", conversationId, messageId: "223e4567-e89b-42d3-a456-426614174000" }),
      env
    });

    expect(response.status).toBe(200);
    const history = prepare.mock.calls[0][0].context.conversationHistory;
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
    expect(enforceUsageLimit).not.toHaveBeenCalled();
    expect(createProductionOneBrain).not.toHaveBeenCalled();
  });

  it.each(["openai", "anthropic", "claude", "workers-ai"])(
    "blocks unapproved member provider %s before quota or execution",
    async provider => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));

      const response = await onRequestPost({
        request: request({ message: "Hello", provider }),
        env
      });

      expect(response.status).toBe(403);
      expect(enforceUsageLimit).not.toHaveBeenCalled();
      expect(createProductionOneBrain).not.toHaveBeenCalled();
    }
  );

  it("rejects an invalid provider value type", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "member-1" })));

    const response = await onRequestPost({
      request: request({ message: "Hello", provider: 42 }),
      env
    });

    expect(response.status).toBe(400);
    expect(enforceUsageLimit).not.toHaveBeenCalled();
    expect(createProductionOneBrain).not.toHaveBeenCalled();
  });

  it("fails closed when the server default provider is not approved", async () => {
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
