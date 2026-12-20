import { describe, expect, it, vi } from "vitest";
import { listOneBrainCapabilities, runOneBrain } from "../functions/_lib/one-brain/index.js";

describe("GERSA One Brain dispatcher prototype", () => {
  it("routes a registered specialist through the central dispatcher", async () => {
    const specialist = vi.fn(async ({ input, task }) => ({
      accepted: true,
      prompt: input.prompt,
      task
    }));

    const result = await runOneBrain({
      task: "image",
      input: { prompt: "A blue orbit" },
      capabilities: { image: specialist }
    });

    expect(specialist).toHaveBeenCalledOnce();
    expect(result).toEqual({
      ok: true,
      task: "image",
      result: { accepted: true, prompt: "A blue orbit", task: "image" }
    });
  });

  it("normalizes known task aliases", async () => {
    const research = vi.fn(async () => ({ resultCount: 2 }));
    const result = await runOneBrain({
      task: "web_research",
      input: { query: "GERSA architecture" },
      capabilities: { research }
    });

    expect(research).toHaveBeenCalledOnce();
    expect(result.task).toBe("research");
  });

  it("rejects capabilities that are not registered", async () => {
    await expect(runOneBrain({
      task: "video",
      input: {}
    })).rejects.toMatchObject({
      code: "CAPABILITY_UNAVAILABLE",
      task: "video"
    });
  });

  it("lists built-in and registered capabilities", () => {
    expect(listOneBrainCapabilities({ image: () => {}, drama: () => {} }))
      .toEqual(["chat", "drama", "image", "research"]);
  });

  it("rejects malformed input", async () => {
    await expect(runOneBrain({ task: "image", input: null }))
      .rejects.toThrow("One Brain input must be an object.");
  });
});
