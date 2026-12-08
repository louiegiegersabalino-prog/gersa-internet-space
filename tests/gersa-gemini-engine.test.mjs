import { afterEach, describe, expect, it, vi } from "vitest";
import { generateWithGemini } from "../functions/_lib/engines/gemini.js";

const env = {
  GEMINI_API_KEY: "test-gemini-key",
  GEMINI_MODEL: "gemini-test-model"
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("GERSA Gemini Interactions engine", () => {
  it("requires a server-side Gemini API key", async () => {
    await expect(generateWithGemini({
      message: "Hello GERSA",
      env: {}
    })).rejects.toThrow("Missing GEMINI_API_KEY");
  });

  it("sends the configured model, member input and GERSA identity instruction", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      status: "completed",
      output_text: "Hello! I am GERSA AI."
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    }));
    vi.stubGlobal("fetch", fetchMock);

    const answer = await generateWithGemini({
      message: "hello gersa",
      env
    });

    expect(answer).toBe("Hello! I am GERSA AI.");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("https://generativelanguage.googleapis.com/v1/interactions");
    expect(options.method).toBe("POST");
    expect(options.headers["x-goog-api-key"]).toBe(env.GEMINI_API_KEY);

    const payload = JSON.parse(options.body);
    expect(payload.model).toBe(env.GEMINI_MODEL);
    expect(payload.input).toBe("hello gersa");
    expect(payload.system_instruction).toContain("You are GERSA AI");
    expect(payload.store).toBe(false);
  });

  it("extracts text from model output steps when output_text is absent", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      status: "completed",
      steps: [{
        type: "model_output",
        content: [{ type: "text", text: "Unang bahagi " }, { type: "text", text: "ikalawang bahagi" }]
      }]
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    })));

    await expect(generateWithGemini({
      message: "Magbigay ng paliwanag",
      env
    })).resolves.toBe("Unang bahagi ikalawang bahagi");
  });

  it("reports a provider error when the API rejects the request", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      error: { message: "Model is not available" }
    }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    })));

    await expect(generateWithGemini({
      message: "Hello",
      env
    })).rejects.toThrow("Gemini HTTP 400: Model is not available");
  });

  it("rejects successful but empty interactions", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      status: "completed",
      output_text: "  "
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    })));

    await expect(generateWithGemini({
      message: "Hello",
      env
    })).rejects.toThrow("Gemini returned an empty response");
  });
});
