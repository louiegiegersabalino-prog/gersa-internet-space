import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequestPost } from "../functions/api/chat.js";
import { generateWithGemini } from "../functions/_lib/engines/gemini.js";
import { generateWithGroq } from "../functions/_lib/engines/groq.js";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("GERSA member-safe errors", () => {
  it("rejects providers that are disabled in the member interface before quota or provider calls", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ id: "member-1" }));
    vi.stubGlobal("fetch", fetchMock);
    const request = new Request("https://gersa.example/api/chat", {
      method: "POST",
      headers: {
        Authorization: "Bearer test-session-token",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: "hello", provider: "openai" })
    });
    const response = await onRequestPost({
      request,
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "test-public-key",
        OPENAI_API_KEY: "must-not-be-used"
      }
    });
    const result = await response.json();
    expect(response.status).toBe(400);
    expect(result.error).toBe("This AI provider is not supported.");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });


  it("returns a generic member message when runtime configuration is missing", async () => {
    const request = new Request("https://gersa.example/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Mag init karaw ng tubig." })
    });
    const response = await onRequestPost({ request, env: {} });
    const result = await response.json();
    expect(response.status).toBe(503);
    expect(response.headers.get("X-Request-Id")).toMatch(/^[0-9a-f-]{36}$/i);
    expect(result.error).toBe("Pansamantalang hindi available ang serbisyo. Subukan ulit mamaya.");
    expect(result.error).not.toContain("SUPABASE");
    expect(result.error).not.toContain("Cloudflare");
    expect(result.error).not.toContain("Variables and Secrets");
    expect(result.error).not.toContain(".dev.vars");
  });

  it("does not expose provider diagnostics and identifies processing failures separately from configuration failures", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: "member-1" }))
      .mockResolvedValueOnce(Response.json([
        { allowed: true, retry_after_seconds: 900 }
      ]))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        error: { message: "gemini model internal provider detail" }
      }), {
        status: 503,
        headers: { "Content-Type": "application/json" }
      }));
    vi.stubGlobal("fetch", fetchMock);

    const request = new Request("https://gersa.example/api/chat", {
      method: "POST",
      headers: {
        Authorization: "Bearer test-session-token",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: "hello gersa" })
    });

    const response = await onRequestPost({
      request,
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "test-public-key",
        GEMINI_API_KEY: "test-gemini-key",
        GEMINI_MODEL: "test-model",
        GERSA_DEBUG_ERRORS: "true"
      }
    });

    const result = await response.json();
    expect(response.status).toBe(502);
    expect(result.error).toBe("Hindi muna maiproseso ang mensahe mo. Pakisubukan ulit mamaya.");
    expect(result.referenceId).toMatch(/^[0-9a-f-]{36}$/i);
    expect(result.referenceId).toBe(response.headers.get("X-Request-Id"));
    expect(result.error).not.toContain("diagnostic");
    expect(result.error).not.toContain("Gemini");
    expect(result.error).not.toContain("test-model");
    expect(result.error).not.toContain("SUPABASE");
  });
  it("returns a request ID for early authentication exits", async () => {
    const request = new Request("https://gersa.example/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "hello" })
    });
    const response = await onRequestPost({
      request,
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "test-public-key"
      }
    });

    expect(response.status).toBe(401);
    expect(response.headers.get("X-Request-Id")).toMatch(/^[0-9a-f-]{36}$/i);
  });

  it("logs only request metadata when One Brain provider processing throws", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: "member-1" }))
      .mockResolvedValueOnce(Response.json([
        { allowed: true, retry_after_seconds: 900 }
      ]))
      .mockRejectedValueOnce(new Error("do-not-log-this-upstream-error"));
    vi.stubGlobal("fetch", fetchMock);
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const request = new Request("https://gersa.example/api/chat", {
      method: "POST",
      headers: {
        Authorization: "Bearer do-not-log-this-token",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: "hello gersa" })
    });
    const response = await onRequestPost({
      request,
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "do-not-log-this-anon-key",
        GEMINI_API_KEY: "test-gemini-key",
        GEMINI_MODEL: "test-model"
      }
    });

    expect(response.status).toBe(502);
    expect(response.headers.get("X-Request-Id")).toMatch(/^[0-9a-f-]{36}$/i);
    const serializedLogs = JSON.stringify({
      errors: log.mock.calls,
      stages: info.mock.calls
    });
    expect(serializedLogs).not.toContain("do-not-log-this-token");
    expect(serializedLogs).not.toContain("do-not-log-this-prompt");
    expect(serializedLogs).not.toContain("do-not-log-this-anon-key");
    expect(serializedLogs).not.toContain("do-not-log-this-upstream-error");
    const routeError = log.mock.calls.find(call => call[0] === "[GERSA CHAT ERROR]");
    expect(routeError).toBeTruthy();
    expect(routeError[1]).toEqual(expect.objectContaining({
      stage: "one_brain_processing",
      httpStatus: 502
    }));
    expect(info.mock.calls.some(call =>
      call[0] === "[GERSA CHAT]" && call[1]?.stage === "one_brain_processing"
    )).toBe(true);
  });
});

describe("GERSA creative prompt instructions", () => {
  it("sends scene-by-scene and per-scene image guidance to Gemini", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({
      status: "completed",
      output_text: "A complete drama outline."
    }));
    vi.stubGlobal("fetch", fetchMock);

    await generateWithGemini({
      message: "Gawan mo ako ng drama scene by scene, image bawat scene.",
      env: { GEMINI_API_KEY: "test-key", GEMINI_MODEL: "test-model" }
    });

    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.system_instruction).toContain("SCENE-BY-SCENE DRAMA");
    expect(body.system_instruction).toContain("IMAGE CONTINUITY");
    expect(body.system_instruction).toContain("usable first draft immediately");
    expect(body.system_instruction).toContain("Respond in the language used by the member");
    expect(body.system_instruction).toMatch(/CURRENT DATE \(UTC\): \d{4}-\d{2}-\d{2}/);
  });

  it("sends the same creative guidance to Groq fallback", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({
      choices: [{ message: { content: "A complete drama outline." } }]
    }));
    vi.stubGlobal("fetch", fetchMock);

    await generateWithGroq({
      message: "Gawan mo ako ng drama scene by scene, image bawat scene.",
      env: { GROQ_API_KEY: "test-key" }
    });

    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    const systemMessage = body.messages.find(message => message.role === "system");
    expect(systemMessage.content).toContain("SCENE-BY-SCENE DRAMA");
    expect(systemMessage.content).toContain("IMAGE CONTINUITY");
    expect(systemMessage.content).toContain("usable first draft immediately");
    expect(systemMessage.content).toContain("Respond in the language used by the member");
    expect(systemMessage.content).toMatch(/CURRENT DATE \(UTC\): \d{4}-\d{2}-\d{2}/);
  });
});


describe("GERSA One Brain live chat greeting integration", () => {
  it("answers Kamusta ka through V3 understanding, conversation routing, and Gemini", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: "member-1" }))
      .mockResolvedValueOnce(Response.json([
        { allowed: true, retry_after_seconds: 0 }
      ]))
      .mockResolvedValueOnce(Response.json({
        status: "completed",
        output_text: "Mabuti naman, salamat sa pagtatanong! Ikaw, kamusta?"
      }));
    vi.stubGlobal("fetch", fetchMock);
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    const request = new Request("https://gersa.example/api/chat", {
      method: "POST",
      headers: {
        Authorization: "Bearer test-session-token",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: "Kamusta ka?" })
    });

    const response = await onRequestPost({
      request,
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "test-public-key",
        GEMINI_API_KEY: "test-gemini-key",
        GEMINI_MODEL: "test-model",
        DEFAULT_AI_PROVIDER: "gemini"
      }
    });

    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.oneBrainStatus).toBe("completed");
    expect(result.capability).toBe("conversation");
    expect(result.provider).toBe("gemini");
    expect(result.reply).toContain("Mabuti naman");
    expect(response.headers.get("X-Request-Id")).toMatch(/^[0-9a-f-]{36}$/i);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[2][0]).toBe(
      "https://generativelanguage.googleapis.com/v1/interactions"
    );
    expect(info.mock.calls.some(call =>
      call[0] === "[GERSA CHAT]" && call[1]?.stage === "completed"
    )).toBe(true);
    expect(error).not.toHaveBeenCalled();
  });
});
