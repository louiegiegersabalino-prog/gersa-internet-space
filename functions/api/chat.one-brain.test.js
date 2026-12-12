import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequestPost } from "./chat.js";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("GERSA One Brain chat capability execution", () => {
  it("routes a natural-language image request to Workers AI and consumes the image quota", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: "member-1" }))
      .mockResolvedValueOnce(Response.json([{ allowed: true, retry_after_seconds: 900 }]));
    vi.stubGlobal("fetch", fetchMock);

    const ai = {
      run: vi.fn(async () => ({ image: "base64-generated-image" }))
    };
    const request = new Request("https://gersa.example/api/chat", {
      method: "POST",
      headers: {
        Authorization: "Bearer test-session-token",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: "Generate an image of a mountain." })
    });

    const response = await onRequestPost({
      request,
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "test-public-key",
        AI: ai
      }
    });
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.reply).toBe("Image generated successfully.");
    expect(result.image).toBe("base64-generated-image");
    expect(result.model).toBe("@cf/black-forest-labs/flux-2-klein-4b");
    expect(result.capability).toBe("image_generation");
    expect(ai.run).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ p_action: "image" });
  });

  it("keeps direct video rendering unavailable without invoking an image or text provider", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ id: "member-1" }));
    vi.stubGlobal("fetch", fetchMock);
    const ai = { run: vi.fn() };

    const request = new Request("https://gersa.example/api/chat", {
      method: "POST",
      headers: {
        Authorization: "Bearer test-session-token",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: "Create a short video." })
    });

    const response = await onRequestPost({
      request,
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "test-public-key",
        AI: ai
      }
    });
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.capability).toBe("video_generation");
    expect(result.oneBrainStatus).toBe("capability_unavailable");
    expect(result.reply).toContain("direct video-rendering engine");
    expect(ai.run).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
