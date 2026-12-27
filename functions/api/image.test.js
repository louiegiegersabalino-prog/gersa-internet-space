import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../_lib/image-generation.js", async () => {
  const actual = await vi.importActual("../_lib/image-generation.js");
  return {
    ...actual,
    generateImageForAuthenticatedUser: vi.fn()
  };
});

import { generateImageForAuthenticatedUser, ImageGenerationError } from "../_lib/image-generation.js";
import { onRequestPost } from "./image.js";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(generateImageForAuthenticatedUser).mockReset();
});

function makeRequest() {
  return new Request("https://gersa.example/api/image", {
    method: "POST",
    headers: {
      Authorization: "Bearer member-session",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ prompt: "A calm mountain lake" })
  });
}

describe("GERSA image API One Brain routing and error safety", () => {
  it("rejects unauthenticated requests before preparing or executing image work", async () => {
    const request = new Request("https://gersa.example/api/image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "A calm mountain lake" })
    });

    const response = await onRequestPost({
      request,
      env: {
        SUPABASE_URL: "https://example.supabase.co",
        SUPABASE_ANON_KEY: "public-anon-key",
        AI: { run: vi.fn() }
      }
    });

    expect(response.status).toBe(401);
    expect(generateImageForAuthenticatedUser).not.toHaveBeenCalled();
  });

  it("executes image generation through the registered One Brain capability", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ id: "member-1" })));
    vi.mocked(generateImageForAuthenticatedUser).mockResolvedValue({
      image: "aGVsbG8=",
      mimeType: "image/png",
      model: "test-image-model"
    });

    const response = await onRequestPost({
      request: makeRequest(),
      env: {
        SUPABASE_URL: "https://example.supabase.co",
        SUPABASE_ANON_KEY: "public-anon-key",
        AI: { run: vi.fn() }
      }
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      image: "aGVsbG8=",
      mimeType: "image/png",
      model: "test-image-model"
    });
    expect(generateImageForAuthenticatedUser).toHaveBeenCalledTimes(1);
    expect(generateImageForAuthenticatedUser).toHaveBeenCalledWith({
      prompt: "A calm mountain lake",
      env: expect.objectContaining({ AI: expect.any(Object) }),
      token: "member-session",
      supabaseUrl: "https://example.supabase.co",
      anonKey: "public-anon-key"
    });
  });

  it("does not expose unexpected internal error details or arbitrary headers", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ id: "member-1" })));
    vi.mocked(generateImageForAuthenticatedUser).mockRejectedValue(
      Object.assign(new Error("provider response included private diagnostics"), {
        status: 502,
        headers: { "Set-Cookie": "private=value", "Retry-After": "not-a-number" }
      })
    );

    const response = await onRequestPost({
      request: makeRequest(),
      env: {
        SUPABASE_URL: "https://example.supabase.co",
        SUPABASE_ANON_KEY: "public-anon-key",
        AI: { run: vi.fn() }
      }
    });
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body.error).toBe("GERSA could not generate the image. Please try again.");
    expect(JSON.stringify(body)).not.toContain("private diagnostics");
    expect(response.headers.get("Set-Cookie")).toBeNull();
    expect(response.headers.get("Retry-After")).toBeNull();
  });

  it("preserves safe image-generation messages and bounded retry hints", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ id: "member-1" })));
    vi.mocked(generateImageForAuthenticatedUser).mockRejectedValue(
      new ImageGenerationError(
        "Hourly GERSA AI usage limit reached. Please try again later.",
        429,
        { "Retry-After": "120" }
      )
    );

    const response = await onRequestPost({
      request: makeRequest(),
      env: {
        SUPABASE_URL: "https://example.supabase.co",
        SUPABASE_ANON_KEY: "public-anon-key",
        AI: { run: vi.fn() }
      }
    });
    const body = await response.json();

    expect(response.status).toBe(429);
    expect(body.error).toContain("usage limit");
    expect(response.headers.get("Retry-After")).toBe("120");
  });
});
