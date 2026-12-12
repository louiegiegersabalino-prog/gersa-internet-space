import { describe, expect, it, vi } from "vitest";
import { createProductionOneBrain } from "./production.js";

const understood = (intent, original_input) => ({
  primary_intent: intent,
  original_input,
  needs_user_clarification: false,
  clarification: { required: false },
  risk: { human_review_required: false },
  authority: { authorization_required: false }
});

describe("GERSA production One Brain composition", () => {
  it("executes conversation through the existing provider engine and chat quota", async () => {
    const runEngineFn = vi.fn(async () => ({ reply: "Hello from engine", provider: "groq" }));
    const checkUsageLimit = vi.fn(async () => null);
    const brain = await createProductionOneBrain({
      provider: "gemini",
      env: {},
      runEngineFn,
      checkUsageLimit,
      understand: async () => understood("question", "Hello")
    });

    const result = await brain.process({ message: "Hello" });
    expect(result.status).toBe("completed");
    expect(result.capability).toBe("conversation");
    expect(result.output.reply.reply).toBe("Hello from engine");
    expect(runEngineFn).toHaveBeenCalledWith({ provider: "gemini", message: "Hello", env: {} });
    expect(checkUsageLimit).toHaveBeenCalledWith("chat");
  });

  it("routes code generation to the existing text engine", async () => {
    const runEngineFn = vi.fn(async () => ({ reply: "const answer = 42;", provider: "groq" }));
    const brain = await createProductionOneBrain({
      provider: "groq",
      env: {},
      runEngineFn,
      understand: async () => understood("technical", "Write code for a small app.")
    });

    const result = await brain.process({ message: "Write code for a small app." });
    expect(result.status).toBe("completed");
    expect(result.capability).toBe("code_generation");
    expect(result.output.reply.reply).toContain("const answer");
  });

  it("generates an image through the configured Workers AI handler", async () => {
    const runEngineFn = vi.fn();
    const generateImageFn = vi.fn(async () => ({
      image: "base64-image-data",
      mimeType: "image/png",
      model: "@cf/black-forest-labs/flux-2-klein-4b"
    }));
    const checkUsageLimit = vi.fn(async () => null);
    const brain = await createProductionOneBrain({
      provider: "gemini",
      env: { AI: { run: vi.fn() } },
      runEngineFn,
      generateImageFn,
      checkUsageLimit,
      understand: async () => understood("creation", "Generate an image of a mountain.")
    });

    const result = await brain.process({ message: "Generate an image of a mountain." });
    expect(result.status).toBe("completed");
    expect(result.capability).toBe("image_generation");
    expect(result.output.image).toBe("base64-image-data");
    expect(generateImageFn).toHaveBeenCalledWith({
      prompt: "Generate an image of a mountain.",
      env: { AI: expect.any(Object) }
    });
    expect(checkUsageLimit).toHaveBeenCalledWith("image");
    expect(runEngineFn).not.toHaveBeenCalled();
  });

  it.each([
    ["drawing", "Draw a cat."],
    ["sketching", "Sketch a simple house."],
    ["lettering", "Create calligraphy lettering."]
  ])("executes %s through the shared visual image handler", async (intent, message) => {
    const generateImageFn = vi.fn(async () => ({
      image: "base64-visual-output",
      mimeType: "image/png",
      model: "@cf/black-forest-labs/flux-2-klein-4b"
    }));
    const brain = await createProductionOneBrain({
      provider: "gemini",
      env: { AI: { run: vi.fn() } },
      generateImageFn,
      checkUsageLimit: async () => null,
      understand: async () => understood("creation", message)
    });

    const result = await brain.process({ message });
    expect(result.status).toBe("completed");
    expect(result.capability).toBe(intent);
    expect(result.output.image).toBe("base64-visual-output");
    expect(generateImageFn).toHaveBeenCalledWith({ prompt: message, env: { AI: expect.any(Object) } });
  });

  it("leaves image generation unavailable without the Workers AI binding", async () => {
    const generateImageFn = vi.fn();
    const brain = await createProductionOneBrain({
      provider: "gemini",
      env: {},
      generateImageFn,
      understand: async () => understood("creation", "Generate an image of a mountain.")
    });

    const result = await brain.process({ message: "Generate an image of a mountain." });
    expect(result.status).toBe("capability_unavailable");
    expect(result.capability).toBe("image_generation");
    expect(generateImageFn).not.toHaveBeenCalled();
  });

  it("returns a quota response without invoking the image provider", async () => {
    const quotaResponse = new Response("quota", { status: 429 });
    const generateImageFn = vi.fn();
    const brain = await createProductionOneBrain({
      provider: "gemini",
      env: { AI: { run: vi.fn() } },
      generateImageFn,
      checkUsageLimit: async () => quotaResponse,
      understand: async () => understood("creation", "Generate an image of a mountain.")
    });

    await expect(brain.process({ message: "Generate an image of a mountain." }))
      .rejects.toMatchObject({ response: quotaResponse });
    expect(generateImageFn).not.toHaveBeenCalled();
  });

  it("leaves video rendering unavailable until an approved real handler is connected", async () => {
    const brain = await createProductionOneBrain({
      provider: "gemini",
      env: { AI: { run: vi.fn() } },
      understand: async () => understood("creation", "Create a short video.")
    });

    const result = await brain.process({ message: "Create a short video." });
    expect(result.status).toBe("capability_unavailable");
    expect(result.capability).toBe("video_generation");
  });

  it("requires runtime environment", async () => {
    await expect(createProductionOneBrain()).rejects.toThrow(/environment/);
  });
});
