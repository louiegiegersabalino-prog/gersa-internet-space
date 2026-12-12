import { describe, expect, it, vi } from "vitest";
import { generateImageWithWorkersAI, MAX_IMAGE_PROMPT_LENGTH } from "./image-generation.js";
import { IMAGE_MODEL } from "./image-model.js";

describe("Shared Workers AI image adapter", () => {
  it("sends FLUX.2 Klein a multipart prompt and returns the image payload", async () => {
    const run = vi.fn(async () => ({ image: "base64-image-data" }));
    const result = await generateImageWithWorkersAI({
      prompt: "A cinematic mountain landscape",
      env: { AI: { run } }
    });

    expect(run).toHaveBeenCalledTimes(1);
    expect(run.mock.calls[0][0]).toBe(IMAGE_MODEL);
    expect(run.mock.calls[0][1].multipart.body).toBeTruthy();
    expect(run.mock.calls[0][1].multipart.contentType).toContain("multipart/form-data");
    expect(result).toEqual({
      image: "base64-image-data",
      mimeType: "image/png",
      model: IMAGE_MODEL
    });
  });

  it("rejects empty prompts", async () => {
    await expect(generateImageWithWorkersAI({ prompt: "  ", env: { AI: { run: vi.fn() } } }))
      .rejects.toMatchObject({ code: "IMAGE_PROMPT_INVALID" });
  });

  it("rejects prompts over the existing 4,000 character limit", async () => {
    await expect(generateImageWithWorkersAI({
      prompt: "x".repeat(MAX_IMAGE_PROMPT_LENGTH + 1),
      env: { AI: { run: vi.fn() } }
    })).rejects.toMatchObject({ code: "IMAGE_PROMPT_TOO_LONG" });
  });

  it("fails closed when the Workers AI binding is missing", async () => {
    await expect(generateImageWithWorkersAI({ prompt: "A mountain", env: {} }))
      .rejects.toMatchObject({ code: "IMAGE_GENERATION_UNAVAILABLE" });
  });

  it("rejects malformed Workers AI responses", async () => {
    await expect(generateImageWithWorkersAI({
      prompt: "A mountain",
      env: { AI: { run: vi.fn(async () => ({ result: "not an image" })) } }
    })).rejects.toMatchObject({ code: "IMAGE_GENERATION_INVALID_RESPONSE" });
  });
});
