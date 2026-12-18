import { afterEach, describe, expect, it, vi } from "vitest";
import { generateImageForAuthenticatedUser, ImageGenerationError } from "./image-generation.js";

afterEach(() => vi.unstubAllGlobals());

describe("authenticated One Brain image generation", () => {
  it("enforces the image quota and invokes the configured Workers AI model", async () => {
    const fetchMock = vi.fn(async () => Response.json([{ allowed: true, retry_after_seconds: 0 }]));
    vi.stubGlobal("fetch", fetchMock);
    const run = vi.fn(async (_model, options) => {
      expect(options.multipart.contentType).toContain("multipart/form-data");
      return { image: "aGVsbG8=" };
    });
    const result = await generateImageForAuthenticatedUser({
      prompt: "A mountain at sunrise",
      env: { AI: { run } },
      token: "user-session",
      supabaseUrl: "https://example.supabase.co",
      anonKey: "public-key"
    });
    expect(result).toMatchObject({ image: "aGVsbG8=", mimeType: "image/png" });
    expect(run).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://example.supabase.co/rest/v1/rpc/consume_ai_usage_limit",
      expect.objectContaining({ method: "POST" })
    );
  });

  it("rejects invalid prompts before quota or model usage", async () => {
    const run = vi.fn();
    await expect(generateImageForAuthenticatedUser({
      prompt: " ", env: { AI: { run } }, token: "t",
      supabaseUrl: "https://example.supabase.co", anonKey: "k"
    })).rejects.toMatchObject({ status: 400 });
    expect(run).not.toHaveBeenCalled();
  });

  it("does not call the model when the image quota is exhausted", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(
      [{ allowed: false, retry_after_seconds: 120 }]
    )));
    const run = vi.fn();
    await expect(generateImageForAuthenticatedUser({
      prompt: "A mountain", env: { AI: { run } }, token: "t",
      supabaseUrl: "https://example.supabase.co", anonKey: "k"
    })).rejects.toBeInstanceOf(ImageGenerationError);
    expect(run).not.toHaveBeenCalled();
  });
});
