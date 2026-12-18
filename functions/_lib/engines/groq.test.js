import { afterEach, describe, expect, it, vi } from "vitest";
import { generateWithGroq } from "./groq.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("GERSA Groq JSON-mode recovery", () => {
  it("retries once without JSON response_format when Groq returns JSON_VALIDATE_FAILED", async () => {
    const requests = [];
    vi.stubGlobal("fetch", vi.fn(async (_url, options) => {
      const body = JSON.parse(options.body);
      requests.push(body);

      if (requests.length === 1) {
        return Response.json(
          { error: { code: "JSON_VALIDATE_FAILED" } },
          { status: 400 }
        );
      }

      return Response.json({
        choices: [{ message: { content: '{"project":{"title":"Recovered"}}' } }]
      });
    }));

    const reply = await generateWithGroq({
      message: "Return the drama package as JSON.",
      env: { GROQ_API_KEY: "test-key" },
      jsonMode: true
    });

    expect(JSON.parse(reply).project.title).toBe("Recovered");
    expect(requests).toHaveLength(2);
    expect(requests[0].response_format).toEqual({ type: "json_object" });
    expect(requests[1]).not.toHaveProperty("response_format");
    expect(requests[1].include_reasoning).toBe(false);
  });

  it("does not retry JSON_VALIDATE_FAILED for ordinary text requests", async () => {
    const fetchMock = vi.fn(async () => Response.json(
      { error: { code: "JSON_VALIDATE_FAILED" } },
      { status: 400 }
    ));
    vi.stubGlobal("fetch", fetchMock);

    await expect(generateWithGroq({
      message: "Hello",
      env: { GROQ_API_KEY: "test-key" },
      jsonMode: false
    })).rejects.toMatchObject({ code: "JSON_VALIDATE_FAILED" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });


  it("includes bounded prior conversation turns in ordinary chat requests", async () => {
    let requestBody;
    vi.stubGlobal("fetch", vi.fn(async (_url, options) => {
      requestBody = JSON.parse(options.body);
      return Response.json({
        choices: [{ message: { content: "Follow-up answer" } }]
      });
    }));

    await generateWithGroq({
      message: "What did I say first?",
      env: { GROQ_API_KEY: "test-key" },
      conversationHistory: [
        { role: "user", content: "My project is called GERSA." },
        { role: "assistant", content: "I understand." }
      ]
    });

    expect(requestBody.messages.slice(-3)).toEqual([
      { role: "user", content: "My project is called GERSA." },
      { role: "assistant", content: "I understand." },
      { role: "user", content: "What did I say first?" }
    ]);
  });

  it("surfaces the retry error if the plain-JSON retry also fails", async () => {
    let calls = 0;
    vi.stubGlobal("fetch", vi.fn(async () => {
      calls += 1;
      if (calls === 1) {
        return Response.json(
          { error: { code: "JSON_VALIDATE_FAILED" } },
          { status: 400 }
        );
      }
      return Response.json(
        { error: { code: "MODEL_UNAVAILABLE" } },
        { status: 503 }
      );
    }));

    await expect(generateWithGroq({
      message: "Return the drama package as JSON.",
      env: { GROQ_API_KEY: "test-key" },
      jsonMode: true
    })).rejects.toMatchObject({ code: "MODEL_UNAVAILABLE" });

    expect(calls).toBe(2);
  });
});
