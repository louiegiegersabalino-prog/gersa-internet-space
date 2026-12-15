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

  it("requires runtime environment", async () => {
    await expect(createProductionOneBrain()).rejects.toThrow(/environment/);
  });
});
