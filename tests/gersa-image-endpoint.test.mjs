import { describe, expect, it, vi } from "vitest";
import { onRequestPost } from "../functions/api/image.js";
import { IMAGE_MODEL } from "../functions/_lib/image-model.js";

function makeRequest(body, token = "valid-session") {
  return new Request("https://gersa.example/api/image", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify(body)
  });
}

function makeEnv(ai = { run: vi.fn().mockResolvedValue({ image: "ZmFrZS1wbmc=" }) }) {
  return {
    SUPABASE_URL: "https://supabase.example",
    SUPABASE_ANON_KEY: "public-test-key",
    AI: ai
  };
}

describe("GERSA image generation endpoint", () => {
  it("authenticates the member and sends FLUX.2 Klein multipart input", async () => {
    const ai = { run: vi.fn().mockResolvedValue({ image: "ZmFrZS1wbmc=" }) };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));

    const response = await onRequestPost({
      request: makeRequest({ prompt: "A cinematic city street at night" }),
      env: makeEnv(ai)
    });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.image).toBe("ZmFrZS1wbmc=");
    expect(data.mimeType).toBe("image/png");
    expect(data.model).toBe(IMAGE_MODEL);

    const [model, options] = ai.run.mock.calls[0];
    expect(model).toBe(IMAGE_MODEL);
    expect(options.multipart.contentType).toContain("multipart/form-data");
    const submittedForm = await new Response(options.multipart.body, {
      headers: { "Content-Type": options.multipart.contentType }
    }).formData();
    expect(submittedForm.get("prompt")).toBe("A cinematic city street at night");
    expect(submittedForm.get("width")).toBe("1024");
    expect(submittedForm.get("height")).toBe("1024");
    vi.unstubAllGlobals();
  });

  it("rejects requests without a member session", async () => {
    const response = await onRequestPost({
      request: makeRequest({ prompt: "A city" }, ""),
      env: makeEnv()
    });

    expect(response.status).toBe(401);
  });

  it("rejects invalid or oversized prompts before using Workers AI", async () => {
    const ai = { run: vi.fn() };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));

    const response = await onRequestPost({
      request: makeRequest({ prompt: "x".repeat(4001) }),
      env: makeEnv(ai)
    });

    expect(response.status).toBe(400);
    expect(ai.run).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("returns a safe configuration error when the AI binding is missing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));

    const env = makeEnv();
    delete env.AI;

    const response = await onRequestPost({
      request: makeRequest({ prompt: "A city" }),
      env
    });

    expect(response.status).toBe(503);
    vi.unstubAllGlobals();
  });
});
