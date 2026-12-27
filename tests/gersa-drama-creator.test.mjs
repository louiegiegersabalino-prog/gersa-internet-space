import { describe, expect, it, vi } from "vitest";
import { onRequestPost } from "../functions/api/drama/generate.js";
import {
  buildDramaGenerationMessage,
  normalizeDramaPackage
} from "../functions/_lib/drama-creator.js";

const validPackage = {
  project: {
    title: "Ang Huling Liwanag",
    premise: "A family uncovers a hidden truth.",
    genre: "Drama",
    language: "Filipino",
    visual_style: "Cinematic"
  },
  episode: {
    title: "Ang Simula",
    synopsis: "A discovery changes everything."
  },
  characters: [{
    character_key: "mara",
    name: "Mara",
    age_range: "20s",
    personality: "Determined",
    visual_description: "Young woman with shoulder-length black hair and a red jacket."
  }],
  scenes: [{
    scene_number: 1,
    title: "The Discovery",
    purpose: "Introduce the mystery.",
    location: "Old family home",
    time_of_day: "Night",
    duration_seconds: 10,
    action: "Mara opens an old wooden box.",
    dialogue: [{ speaker: "Mara", line: "Ano ito?" }],
    positive_prompt: "Cinematic image of Mara with shoulder-length black hair and a red jacket opening an old wooden box.",
    negative_prompt: "Blurry, distorted hands."
  }]
};

describe("GERSA Drama Creator package", () => {
  it("builds a structured generation request", () => {
    const message = buildDramaGenerationMessage({
      prompt: "Create a Filipino mystery drama",
      language: "Filipino",
      visualStyle: "Cinematic realism"
    });

    expect(message).toContain("Return ONLY valid JSON");
    expect(message).toContain("Create a Filipino mystery drama");
    expect(message).toContain("Cinematic realism");
  });

  it("normalizes a valid structured drama package for database storage", () => {
    const drama = normalizeDramaPackage(JSON.stringify(validPackage));

    expect(drama.project.title).toBe("Ang Huling Liwanag");
    expect(drama.episode.episode_number).toBe(1);
    expect(drama.characters[0].character_key).toBe("mara");
    expect(drama.scenes[0].scene_number).toBe(1);
    expect(drama.scenes[0].generation_status).toBe("draft");
  });

  it("accepts a JSON object surrounded by a Markdown code fence", () => {
    const drama = normalizeDramaPackage("```json\n" + JSON.stringify(validPackage) + "\n```");

    expect(drama.scenes).toHaveLength(1);
  });

  it("rejects packages without characters or scenes", () => {
    expect(() => normalizeDramaPackage(JSON.stringify({
      ...validPackage,
      characters: []
    }))).toThrow("at least one character");

    expect(() => normalizeDramaPackage(JSON.stringify({
      ...validPackage,
      scenes: []
    }))).toThrow("at least one scene");
  });

  it("recovers a missing image prompt from scene action and character details", () => {
    const incomplete = structuredClone(validPackage);
    incomplete.scenes[0].character_keys = ["mara"];
    incomplete.scenes[0].positive_prompt = "";

    const result = normalizeDramaPackage(JSON.stringify(incomplete));
    expect(result.scenes[0].positive_prompt).toContain("Action: Mara opens an old wooden box.");
    expect(result.scenes[0].positive_prompt).toContain("Mara: Young woman with shoulder-length black hair and a red jacket.");
  });

  it("rejects direct Groq provider selection before quota consumption", async () => {
    let quotaCalls = 0;
    const fetchMock = vi.fn(async url => {
      if (url.endsWith("/auth/v1/user")) return Response.json({ id: "member-123" });
      if (url.endsWith("/rest/v1/rpc/consume_ai_usage_limit")) {
        quotaCalls += 1;
        return Response.json([{ allowed: true, retry_after_seconds: 900 }]);
      }
      return new Response("Unexpected request", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequestPost({
      request: new Request("https://gersa.example/api/drama/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer valid-session" },
        body: JSON.stringify({ prompt: "Create a Filipino mystery drama", provider: "groq" })
      }),
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "public-test-key",
        GEMINI_API_KEY: "test-gemini-key",
        GROQ_API_KEY: "test-groq-key"
      }
    });

    expect(response.status).toBe(400);
    expect(quotaCalls).toBe(0);
    expect(fetchMock.mock.calls.some(([url]) =>
      String(url).includes("generativelanguage.googleapis.com") ||
      String(url).includes("api.groq.com")
    )).toBe(false);
    vi.unstubAllGlobals();
  });

});


describe("GERSA Drama Creator API", () => {
  it("consumes a second quota unit before a billable scene-recovery call", async () => {
    const incomplete = structuredClone(validPackage);
    delete incomplete.scenes;
    let quotaCalls = 0;
    let providerCalls = 0;
    const fetchMock = vi.fn(async url => {
      if (url.endsWith("/auth/v1/user")) return Response.json({ id: "member-123" });
      if (url.endsWith("/rest/v1/rpc/consume_ai_usage_limit")) {
        quotaCalls += 1;
        return Response.json([quotaCalls === 1
          ? { allowed: true, retry_after_seconds: 900 }
          : { allowed: false, retry_after_seconds: 120 }]);
      }
      if (url === "https://generativelanguage.googleapis.com/v1/interactions") {
        providerCalls += 1;
        return Response.json({ status: "completed", steps: [{ type: "model_output", content: [{ type: "text", text: JSON.stringify(incomplete) }] }] });
      }
      return new Response("Unexpected request", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequestPost({
      request: new Request("https://gersa.example/api/drama/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer valid-session" },
        body: JSON.stringify({ prompt: "Create a Filipino mystery drama", provider: "gemini" })
      }),
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "public-test-key",
        GEMINI_API_KEY: "test-gemini-key",
        GROQ_API_KEY: "test-groq-key"
      }
    });

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("120");
    expect(quotaCalls).toBe(2);
    expect(providerCalls).toBe(1);
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/rest/v1/drama_projects"))).toBe(false);
    vi.unstubAllGlobals();
  });

  it("blocks generation before contacting the provider when the member quota is exhausted", async () => {
    const fetchMock = vi.fn(async url => {
      if (url.endsWith("/auth/v1/user")) return Response.json({ id: "member-123" });
      if (url.endsWith("/rest/v1/rpc/consume_ai_usage_limit")) {
        return Response.json([{ allowed: false, retry_after_seconds: 120 }]);
      }
      return new Response("Not found", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequestPost({
      request: new Request("https://gersa.example/api/drama/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid-session"
        },
        body: JSON.stringify({
          prompt: "x".repeat(10000),
          provider: "gemini"
        })
      }),
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "public-test-key",
        GEMINI_API_KEY: "test-gemini-key",
        GROQ_API_KEY: "test-groq-key"
      }
    });

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("120");
    expect(fetchMock.mock.calls.some(([url]) =>
      url === "https://generativelanguage.googleapis.com/v1/interactions"
    )).toBe(false);
    vi.unstubAllGlobals();
  });

  it("authenticates, generates, and persists a complete drama package", async () => {
    const savedTables = [];
    const generated = JSON.stringify(validPackage);
    vi.stubGlobal("fetch", vi.fn(async (url, options = {}) => {
      if (url.endsWith("/auth/v1/user")) {
        return Response.json({ id: "member-123" });
      }
      if (url.endsWith("/rest/v1/rpc/consume_ai_usage_limit")) {
        return Response.json([{ allowed: true, retry_after_seconds: 900 }]);
      }
      if (url === "https://generativelanguage.googleapis.com/v1/interactions") {
        return Response.json({
          status: "completed", steps: [{ type: "model_output", content: [{ type: "text", text: generated }] }]
        });
      }
      if (url.endsWith("/rest/v1/drama_projects")) {
        savedTables.push("drama_projects");
        return Response.json([{ id: "project-123" }]);
      }
      if (url.endsWith("/rest/v1/drama_episodes")) {
        savedTables.push("drama_episodes");
        return Response.json([{ id: "episode-123" }]);
      }
      if (url.endsWith("/rest/v1/drama_characters")) {
        savedTables.push("drama_characters");
        return Response.json([{ id: "character-123", name: "Mara" }]);
      }
      if (url.endsWith("/rest/v1/drama_scenes")) {
        savedTables.push("drama_scenes");
        return Response.json([{ id: "scene-123", scene_number: 1 }]);
      }
      return new Response("Not found", { status: 404 });
    }));

    const response = await onRequestPost({
      request: new Request("https://gersa.example/api/drama/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid-session"
        },
        body: JSON.stringify({
          prompt: "Create a Filipino mystery drama",
          provider: "gemini"
        })
      }),
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "public-test-key",
        GEMINI_API_KEY: "test-gemini-key",
        GROQ_API_KEY: "test-groq-key",
        DEFAULT_AI_PROVIDER: "gemini"
      }
    });

    const result = await response.json();
    expect(response.status).toBe(201);
    expect(result.success).toBe(true);
    expect(result.project.id).toBe("project-123");
    expect(result.episode.id).toBe("episode-123");
    expect(result.characters[0].id).toBe("character-123");
    expect(result.scenes[0].id).toBe("scene-123");
    expect(result.provider).toBe("gemini");
    expect(savedTables).toEqual([
      "drama_projects",
      "drama_episodes",
      "drama_characters",
      "drama_scenes"
    ]);
    vi.unstubAllGlobals();
  });


  it("returns a clear retryable rate-limit diagnostic without saving a project", async () => {
    const savedTables = [];
    vi.stubGlobal("fetch", vi.fn(async url => {
      if (url.endsWith("/auth/v1/user")) return Response.json({ id: "member-123" });
      if (url.endsWith("/rest/v1/rpc/consume_ai_usage_limit")) {
        return Response.json([{ allowed: true, retry_after_seconds: 900 }]);
      }
      if (url === "https://generativelanguage.googleapis.com/v1/interactions") {
        return Response.json(
          { error: { code: "RATE_LIMIT_EXCEEDED", message: "Rate limit reached" } },
          { status: 429, headers: { "Retry-After": "30" } }
        );
      }
      if (String(url).includes("/rest/v1/")) savedTables.push(String(url));
      return new Response("Not found", { status: 404 });
    }));

    const response = await onRequestPost({
      request: new Request("https://gersa.example/api/drama/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer valid-session" },
        body: JSON.stringify({ prompt: "Create a Filipino mystery drama", provider: "gemini" })
      }),
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "public-test-key",
        GEMINI_API_KEY: "test-gemini-key",
        GROQ_API_KEY: "test-groq-key",
        DEFAULT_AI_PROVIDER: "gemini"
      }
    });

    const result = await response.json();
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("30");
    expect(result.diagnostic).toMatchObject({
      code: "DRAMA_PROVIDER_RATE_LIMITED",
      stage: "provider_execution",
      detailCode: "RATE_LIMIT_EXCEEDED",
      retryAfterSeconds: 30
    });
    expect(savedTables).toEqual([]);
    vi.unstubAllGlobals();
  });

  it("rejects a request without a signed-in member", async () => {
    const response = await onRequestPost({
      request: new Request("https://gersa.example/api/drama/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: "Create a drama" })
      }),
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "public-test-key"
      }
    });

    expect(response.status).toBe(401);
  });
  it("rejects an oversized drama prompt before consuming quota or calling an AI provider", async () => {
    const fetchMock = vi.fn(async url => {
      if (url.endsWith("/auth/v1/user")) return Response.json({ id: "member-123" });
      return new Response("Unexpected request", { status: 500 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequestPost({
      request: new Request("https://gersa.example/api/drama/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer valid-session" },
        body: JSON.stringify({ prompt: "x".repeat(10001), provider: "gemini" })
      }),
      env: { SUPABASE_URL: "https://supabase.example", SUPABASE_ANON_KEY: "public-test-key" }
    });

    const result = await response.json();
    expect(response.status).toBe(400);
    expect(result.error).toContain("10,000 characters or fewer");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it("rejects oversized language and visual-style metadata before consuming quota", async () => {
    for (const invalidField of [
      { language: "x".repeat(101) },
      { visualStyle: "x".repeat(161) },
      { language: { unexpected: true } },
      { visualStyle: ["unexpected"] }
    ]) {
      const fetchMock = vi.fn(async url => {
        if (url.endsWith("/auth/v1/user")) return Response.json({ id: "member-123" });
        return new Response("Unexpected request", { status: 500 });
      });
      vi.stubGlobal("fetch", fetchMock);

      const response = await onRequestPost({
        request: new Request("https://gersa.example/api/drama/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer valid-session" },
          body: JSON.stringify({ prompt: "Create a Filipino mystery drama", provider: "gemini", ...invalidField })
        }),
        env: { SUPABASE_URL: "https://supabase.example", SUPABASE_ANON_KEY: "public-test-key" }
      });

      expect(response.status).toBe(400);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      vi.unstubAllGlobals();
    }
  });

  it("reports completed rollback when an episode, character, or scene insert fails", async () => {
    for (const failedTable of ["drama_episodes", "drama_characters", "drama_scenes"]) {
      const requests = [];
      vi.stubGlobal("fetch", vi.fn(async (url, options = {}) => {
        const target = String(url);
        requests.push({ url: target, method: options.method || "GET" });
        if (target.endsWith("/auth/v1/user")) return Response.json({ id: "member-123" });
        if (target.endsWith("/rest/v1/rpc/consume_ai_usage_limit")) {
          return Response.json([{ allowed: true, retry_after_seconds: 900 }]);
        }
        if (target === "https://generativelanguage.googleapis.com/v1/interactions") {
          return Response.json({ status: "completed", steps: [{ type: "model_output", content: [{ type: "text", text: JSON.stringify(validPackage) }] }] });
        }
        if (target.endsWith("/rest/v1/drama_projects") && options.method === "POST") {
          return Response.json([{ id: "project-123" }]);
        }
        if (target.endsWith(`/rest/v1/${failedTable}`)) {
          return Response.json({ code: "TEST_DB_FAILURE" }, { status: 500 });
        }
        if (target.includes("/rest/v1/drama_projects?id=eq.project-123") && options.method === "DELETE") {
          return new Response(null, { status: 204 });
        }
        if (target.endsWith("/rest/v1/drama_episodes")) return Response.json([{ id: "episode-123" }]);
        if (target.endsWith("/rest/v1/drama_characters")) return Response.json([{ id: "character-123" }]);
        return new Response("Unexpected request", { status: 404 });
      }));

      const response = await onRequestPost({
        request: new Request("https://gersa.example/api/drama/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer valid-session" },
          body: JSON.stringify({ prompt: "Create a Filipino mystery drama", provider: "gemini" })
        }),
        env: {
          SUPABASE_URL: "https://supabase.example",
          SUPABASE_ANON_KEY: "public-test-key",
          GEMINI_API_KEY: "test-gemini-key",
        GROQ_API_KEY: "test-groq-key",
          DEFAULT_AI_PROVIDER: "gemini"
        }
      });

      const result = await response.json();
      expect(response.status).toBe(502);
      expect(result.diagnostic.stage).toBe({ drama_episodes: "save_episode", drama_characters: "save_characters", drama_scenes: "save_scenes" }[failedTable]);
      expect(result.diagnostic.cleanupStatus).toBe("completed");
      expect(requests.some(item =>
        item.method === "DELETE" && item.url.includes("/rest/v1/drama_projects?id=eq.project-123")
      )).toBe(true);
      expect(result.error).not.toContain("TEST_DB_FAILURE");
      vi.unstubAllGlobals();
    }
  });

  it("warns the member when automatic cleanup of a partially saved project fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url, options = {}) => {
      const target = String(url);
      if (target.endsWith("/auth/v1/user")) return Response.json({ id: "member-123" });
      if (target.endsWith("/rest/v1/rpc/consume_ai_usage_limit")) {
        return Response.json([{ allowed: true, retry_after_seconds: 900 }]);
      }
      if (target === "https://generativelanguage.googleapis.com/v1/interactions") {
        return Response.json({ status: "completed", steps: [{ type: "model_output", content: [{ type: "text", text: JSON.stringify(validPackage) }] }] });
      }
      if (target.endsWith("/rest/v1/drama_projects") && options.method === "POST") {
        return Response.json([{ id: "project-123" }]);
      }
      if (target.endsWith("/rest/v1/drama_episodes")) {
        return Response.json({ code: "TEST_DB_FAILURE" }, { status: 500 });
      }
      if (target.includes("/rest/v1/drama_projects?id=eq.project-123") && options.method === "DELETE") {
        return Response.json({ code: "CLEANUP_DENIED" }, { status: 403 });
      }
      return new Response("Unexpected request", { status: 404 });
    }));

    const response = await onRequestPost({
      request: new Request("https://gersa.example/api/drama/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer valid-session" },
        body: JSON.stringify({ prompt: "Create a Filipino mystery drama", provider: "gemini" })
      }),
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "public-test-key",
        GEMINI_API_KEY: "test-gemini-key",
        GROQ_API_KEY: "test-groq-key",
        DEFAULT_AI_PROVIDER: "gemini"
      }
    });

    const result = await response.json();
    expect(response.status).toBe(502);
    expect(result.diagnostic).toMatchObject({
      stage: "save_episode",
      cleanupStatus: "failed"
    });
    expect(result.error).toContain("Check your Saved Projects before retrying");
    expect(result.error).not.toContain("CLEANUP_DENIED");
    vi.unstubAllGlobals();
  });

});
