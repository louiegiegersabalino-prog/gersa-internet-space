import { afterEach, describe, expect, it, vi } from "vitest";
import { createProductionOneBrain } from "./production.js";
const understood = (intent, original_input) => ({
  primary_intent: intent, original_input, needs_user_clarification: false,
  clarification: { required: false }, risk: { human_review_required: false },
  authority: { authorization_required: false }
});
describe("GERSA production One Brain composition", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("executes conversation through the existing provider engine", async () => {
    const runEngineFn = vi.fn(async () => ({ reply: "Hello from engine", provider: "groq" }));
    const brain = await createProductionOneBrain({
      provider: "gemini", env: {}, runEngineFn,
      understand: async () => understood("question", "Hello")
    });
    const result = await brain.process({ message: "Hello" });
    expect(result.status).toBe("completed");
    expect(result.capability).toBe("conversation");
    expect(result.output.reply.reply).toBe("Hello from engine");
    expect(runEngineFn).toHaveBeenCalledWith({ provider: "gemini", message: "Hello", env: {}, conversationHistory: [] });
  });
  it("forwards trusted conversation history to the selected text engine", async () => {
    const runEngineFn = vi.fn(async () => ({ reply: "Follow-up answer", provider: "gemini" }));
    const conversationHistory = [
      { role: "user", content: "My project is GERSA." },
      { role: "assistant", content: "I understand." }
    ];
    const brain = await createProductionOneBrain({
      provider: "gemini", env: {}, runEngineFn,
      understand: async () => understood("question", "What is my project?")
    });
    await brain.process({
      message: "What is my project?",
      context: { conversationHistory }
    });
    expect(runEngineFn).toHaveBeenCalledWith({
      provider: "gemini",
      message: "What is my project?",
      env: {},
      conversationHistory
    });
  });

  it("keeps approval-required production work blocked when no trusted verifier is installed", async () => {
    const runEngineFn = vi.fn(async () => ({ reply: "must not execute", provider: "groq" }));
    const brain = await createProductionOneBrain({
      provider: "groq", env: {}, runEngineFn,
      understand: async () => ({
        ...understood("question", "Proceed with a restricted operation."),
        authority: { authorization_required: true }
      })
    });
    const result = await brain.process({ message: "Proceed with a restricted operation." });
    expect(result.status).toBe("pending_approval");
    expect(runEngineFn).not.toHaveBeenCalled();
  });

  it("uses only an injected server-side verifier for approval-required production work", async () => {
    const runEngineFn = vi.fn(async () => ({ reply: "approved execution", provider: "groq" }));
    const authorize = vi.fn(async ({ authorization, capability }) =>
      authorization?.approvalId === "verified-server-record" && capability === "conversation"
    );
    const brain = await createProductionOneBrain({
      provider: "groq", env: {}, runEngineFn, authorize,
      understand: async () => ({
        ...understood("question", "Proceed with a restricted operation."),
        authority: { authorization_required: true }
      })
    });
    const result = await brain.process({
      message: "Proceed with a restricted operation.",
      authorization: { approvalId: "verified-server-record" }
    });
    expect(result.status).toBe("completed");
    expect(authorize).toHaveBeenCalledTimes(1);
    expect(runEngineFn).toHaveBeenCalledTimes(1);
  });

  it("keeps approval-required production work blocked when no trusted verifier is installed", async () => {
    const runEngineFn = vi.fn(async () => ({ reply: "must not execute", provider: "groq" }));
    const brain = await createProductionOneBrain({
      provider: "groq", env: {}, runEngineFn,
      understand: async () => ({
        ...understood("question", "Proceed with a restricted operation."),
        authority: { authorization_required: true }
      })
    });
    const result = await brain.process({ message: "Proceed with a restricted operation." });
    expect(result.status).toBe("pending_approval");
    expect(runEngineFn).not.toHaveBeenCalled();
  });

  it("uses only an injected server-side verifier for approval-required production work", async () => {
    const runEngineFn = vi.fn(async () => ({ reply: "approved execution", provider: "groq" }));
    const authorize = vi.fn(async ({ authorization, capability }) =>
      authorization?.approvalId === "verified-server-record" && capability === "conversation"
    );
    const brain = await createProductionOneBrain({
      provider: "groq", env: {}, runEngineFn, authorize,
      understand: async () => ({
        ...understood("question", "Proceed with a restricted operation."),
        authority: { authorization_required: true }
      })
    });
    const result = await brain.process({
      message: "Proceed with a restricted operation.",
      authorization: { approvalId: "verified-server-record" }
    });
    expect(result.status).toBe("completed");
    expect(authorize).toHaveBeenCalledTimes(1);
    expect(runEngineFn).toHaveBeenCalledTimes(1);
  });

  it("routes code generation to the existing text engine", async () => {
    const runEngineFn = vi.fn(async () => ({ reply: "const answer = 42;", provider: "groq" }));
    const brain = await createProductionOneBrain({
      provider: "groq", env: {}, runEngineFn,
      understand: async () => understood("technical", "Write code for a small app.")
    });
    const result = await brain.process({ message: "Write code for a small app." });
    expect(result.status).toBe("completed");
    expect(result.capability).toBe("code_generation");
    expect(result.output.reply.reply).toContain("const answer");
  });
  it("creates a video prompt through the text engine without claiming to render video", async () => {
    const runEngineFn = vi.fn(async () => ({ reply: "VIDEO PROMPT\nA cinematic ocean scene.", provider: "groq" }));
    const brain = await createProductionOneBrain({
      provider: "groq", env: {}, runEngineFn,
      understand: async () => understood("creation", "Create a cinematic ocean video.")
    });
    const result = await brain.process({ message: "Create a cinematic ocean video." });
    expect(result.status).toBe("completed");
    expect(result.capability).toBe("video_generation");
    expect(runEngineFn).toHaveBeenCalledTimes(1);
    expect(runEngineFn.mock.calls[0][0].message).toContain("prompt only");
    expect(runEngineFn.mock.calls[0][0].message).toContain("https://www.meta.ai/");
    expect(result.output.reply.reply).toContain("VIDEO PROMPT");
  });
  it("reports image generation unavailable when the Workers AI binding is missing", async () => {
    const runEngineFn = vi.fn();
    const brain = await createProductionOneBrain({
      provider: "gemini",
      env: {},
      runEngineFn,
      understand: async () => understood("creation", "Generate an image of a mountain.")
    });

    const result = await brain.process({ message: "Generate an image of a mountain." });
    expect(result.status).toBe("capability_unavailable");
    expect(result.capability).toBe("image_generation");
    expect(runEngineFn).not.toHaveBeenCalled();
  });

  it("routes image requests to authenticated Workers AI generation", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json([{ allowed: true, retry_after_seconds: 0 }])));
    const aiRun = vi.fn(async () => ({ image: "aGVsbG8=" }));
    const brain = await createProductionOneBrain({
      provider: "gemini",
      env: { AI: { run: aiRun } },
      token: "session-token",
      supabaseUrl: "https://example.supabase.co",
      anonKey: "public-anon-key",
      runEngineFn: vi.fn(),
      understand: async () => understood("creation", "Generate an image of a mountain.")
    });
    const result = await brain.process({ message: "Generate an image of a mountain." });
    expect(result.status).toBe("completed");
    expect(result.capability).toBe("image_generation");
    expect(result.output.image).toBe("aGVsbG8=");
    expect(aiRun).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["drawing", "Draw me a dragon."],
    ["sketching", "Make a sketch of a small house."],
    ["lettering", "Create lettering for the word GERSA."]
  ])("executes the %s capability through the connected image engine", async (capability, message) => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json([{ allowed: true, retry_after_seconds: 0 }])));
    const aiRun = vi.fn(async () => ({ image: "aGVsbG8=" }));
    const brain = await createProductionOneBrain({
      provider: "gemini", env: { AI: { run: aiRun } },
      token: "session-token", supabaseUrl: "https://example.supabase.co",
      anonKey: "public-anon-key", runEngineFn: vi.fn(),
      understand: async () => understood("creation", message)
    });
    const result = await brain.process({ message });
    expect(result.status).toBe("completed");
    expect(result.capability).toBe(capability);
    expect(result.output.image).toBe("aGVsbG8=");
    expect(aiRun).toHaveBeenCalledTimes(1);
  });

  it("does not report image generation as completed when Workers AI fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json([{ allowed: true, retry_after_seconds: 0 }])));
    const brain = await createProductionOneBrain({
      provider: "gemini",
      env: { AI: { run: vi.fn(async () => { throw new Error("private Workers AI detail"); }) } },
      token: "session-token",
      supabaseUrl: "https://example.supabase.co",
      anonKey: "public-anon-key",
      runEngineFn: vi.fn(),
      understand: async () => understood("creation", "Generate an image of a mountain.")
    });

    await expect(brain.process({ message: "Generate an image of a mountain." }))
      .rejects.toMatchObject({ name: "ImageGenerationError", status: 502 });
  });

  it("connects research to the existing evidence-aware pipeline when Brave is configured", async () => {
    const runResearchPipelineFn = vi.fn(async () => ({
      query: "renewable energy",
      retrievedAt: "2026-12-15T00:00:00.000Z",
      sources: [{
        title: "Renewable energy report",
        url: "https://example.org/report",
        description: "A search-result excerpt."
      }],
      claimCandidates: [{ id: "claim-1" }]
    }));
    const brain = await createProductionOneBrain({
      provider: "groq",
      env: { BRAVE_SEARCH_API_KEY: "test-brave-key" },
      runEngineFn: vi.fn(),
      runResearchPipelineFn,
      understand: async () => understood("research", "Research renewable energy.")
    });

    const result = await brain.process({ message: "Research renewable energy." });
    expect(result.status).toBe("completed");
    expect(result.capability).toBe("research");
    expect(result.output.reply.reply).toContain("Paunang web research");
    expect(result.output.reply.reply).toContain("https://example.org/report");
    expect(result.output.reply.reply).toContain("hindi pa independently verified");
    expect(runResearchPipelineFn).toHaveBeenCalledWith({
      query: "Research renewable energy.",
      env: { BRAVE_SEARCH_API_KEY: "test-brave-key" },
      count: 5
    });
  });

  it("does not convert a failed research provider call into a completed answer", async () => {
    const brain = await createProductionOneBrain({
      provider: "groq",
      env: { BRAVE_SEARCH_API_KEY: "test-brave-key" },
      runEngineFn: vi.fn(),
      runResearchPipelineFn: vi.fn(async () => { throw new Error("private search provider detail"); }),
      understand: async () => understood("research", "Research renewable energy.")
    });

    await expect(brain.process({ message: "Research renewable energy." }))
      .rejects.toThrow("private search provider detail");
  });

  it("keeps research unavailable when Brave credentials are not configured", async () => {
    const brain = await createProductionOneBrain({
      provider: "groq",
      env: {},
      runEngineFn: vi.fn(),
      understand: async () => understood("research", "Research renewable energy.")
    });
    const result = await brain.process({ message: "Research renewable energy." });
    expect(result.status).toBe("capability_unavailable");
    expect(result.capability).toBe("research");
  });

  it("uses prior turns to resolve a video follow-up without another model call", async () => {
    const runEngineFn = vi.fn(async () => ({ reply: "VIDEO PROMPT", provider: "groq" }));
    const brain = await createProductionOneBrain({
      provider: "groq", env: {}, runEngineFn,
      understand: async () => understood("creation", "Create a video based on that.")
    });
    await brain.process({
      message: "Create a video based on that.",
      context: { conversationHistory: [{ role: "user", content: "Gumawa ng kuwento tungkol sa isang batang astronaut sa Mars." }] }
    });
    expect(runEngineFn).toHaveBeenCalledTimes(1);
    expect(runEngineFn.mock.calls[0][0].message).toContain("batang astronaut sa Mars");
    expect(runEngineFn.mock.calls[0][0].message).toContain("Create a video based on that.");
  });

  it("uses prior turns to resolve an image follow-up while remaining a new image generation", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json([{ allowed: true, retry_after_seconds: 0 }])));
    let generatedPrompt = "";
    const aiRun = vi.fn(async (_model, options) => {
      const form = await new Response(options.multipart.body, {
        headers: { "Content-Type": options.multipart.contentType }
      }).formData();
      generatedPrompt = form.get("prompt");
      return { image: "aGVsbG8=" };
    });
    const brain = await createProductionOneBrain({
      provider: "gemini", env: { AI: { run: aiRun } }, token: "session-token",
      supabaseUrl: "https://example.supabase.co", anonKey: "public-anon-key",
      understand: async () => understood("creation", "Gumawa ka ng larawan nito.")
    });
    const result = await brain.process({
      message: "Gumawa ka ng larawan nito.",
      context: { conversationHistory: [{ role: "user", content: "Gumawa ng larawan ng isang maliit na bahay sa tabi ng lawa." }] }
    });
    expect(result.status).toBe("completed");
    expect(generatedPrompt).toContain("maliit na bahay sa tabi ng lawa");
    expect(generatedPrompt).toContain("new text-to-image generation");
    expect(generatedPrompt).toContain("Gumawa ka ng larawan nito.");
  });

  it("adds prior user context to a research follow-up query within the search limit", async () => {
    const runResearchPipelineFn = vi.fn(async ({ query }) => ({
      query, retrievedAt: "2026-12-15T00:00:00.000Z", sources: [], claimCandidates: []
    }));
    const brain = await createProductionOneBrain({
      provider: "groq", env: { BRAVE_SEARCH_API_KEY: "test-brave-key" },
      runEngineFn: vi.fn(), runResearchPipelineFn,
      understand: async () => understood("research", "Paano naman sa Pilipinas?")
    });
    await brain.process({
      message: "Paano naman sa Pilipinas?",
      context: { conversationHistory: [{ role: "user", content: "Research the current adoption of solar energy in Southeast Asia." }] }
    });
    const query = runResearchPipelineFn.mock.calls[0][0].query;
    expect(query).toContain("solar energy in Southeast Asia");
    expect(query).toContain("Paano naman sa Pilipinas?");
    expect(query.length).toBeLessThanOrEqual(400);
  });
  it("does not attach stale history to a new research topic using the broad word naman", async () => {
    const runResearchPipelineFn = vi.fn(async ({ query }) => ({
      query, retrievedAt: "2026-12-15T00:00:00.000Z", sources: [], claimCandidates: []
    }));
    const message = "Research naman tungkol sa bagong paksa: coral reef restoration.";
    const brain = await createProductionOneBrain({
      provider: "groq", env: { BRAVE_SEARCH_API_KEY: "test-brave-key" },
      runEngineFn: vi.fn(), runResearchPipelineFn,
      understand: async () => understood("research", message)
    });
    await brain.process({
      message,
      context: { conversationHistory: [{ role: "user", content: "Research the history of ancient Rome." }] }
    });
    expect(runResearchPipelineFn.mock.calls[0][0].query).toBe(message);
    expect(runResearchPipelineFn.mock.calls[0][0].query).not.toContain("ancient Rome");
  });

  it("bounds a long standalone research request to the search pipeline limit", async () => {
    const runResearchPipelineFn = vi.fn(async ({ query }) => ({
      query, retrievedAt: "2026-12-15T00:00:00.000Z", sources: [], claimCandidates: []
    }));
    const message = "solar energy policy ".repeat(40);
    const brain = await createProductionOneBrain({
      provider: "groq", env: { BRAVE_SEARCH_API_KEY: "test-brave-key" },
      runEngineFn: vi.fn(), runResearchPipelineFn,
      understand: async () => understood("research", message)
    });
    await brain.process({ message });
    expect(runResearchPipelineFn.mock.calls[0][0].query.length).toBeLessThanOrEqual(400);
    expect(runResearchPipelineFn.mock.calls[0][0].query).toContain("solar energy policy");
  });
  it("requires runtime environment", async () => {
    await expect(createProductionOneBrain()).rejects.toThrow(/environment/);
  });
});
