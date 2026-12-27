import { describe, expect, it, vi } from "vitest";
import { createOneBrain } from "./core.js";
import { routeOneBrainIntent } from "./router.js";
import { createCapabilityRegistry } from "./capability-registry.js";

const understand = async (_message) => ({
  primary_intent: "question",
  needs_user_clarification: false,
  clarification: { required: false },
  risk: { human_review_required: false, reversible: true },
  authority: { authorization_required: false }
});

describe("GERSA One Brain foundation", () => {
  it("routes structured intents without inspecting raw prompt keywords", () => {
    expect(routeOneBrainIntent({ primary_intent: "research" })).toMatchObject({
      capability: "research",
      needsClarification: false
    });
  });

  it("asks for clarification when understanding is uncertain", () => {
    expect(routeOneBrainIntent({
      primary_intent: "creation",
      needs_user_clarification: true
    })).toMatchObject({ capability: null, needsClarification: true });
  });

  it("runs a registered capability through the shared core", async () => {
    const execute = vi.fn(async ({ message }) => ({ answer: message }));
    const brain = createOneBrain({
      understand,
      capabilities: { conversation: execute }
    });

    const result = await brain.process({ message: "Hello GERSA" });
    expect(result.status).toBe("completed");
    expect(result.capability).toBe("conversation");
    expect(result.output).toEqual({ answer: "Hello GERSA" });
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it("dispatches capabilities registered through the shared registry", async () => {
    const execute = vi.fn(async () => "registry output");
    const registry = createCapabilityRegistry([
      { id: "conversation", execute }
    ]);
    const brain = createOneBrain({ understand, capabilities: registry });
    const result = await brain.process({ message: "Hello through registry" });
    expect(result.status).toBe("completed");
    expect(result.output).toBe("registry output");
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it("does not claim a capability is available when no handler is registered", async () => {
    const brain = createOneBrain({ understand });
    const result = await brain.process({ message: "Hello GERSA" });
    expect(result.status).toBe("capability_unavailable");
    expect(result.reason).toMatch(/not connected yet/);
  });

  it("blocks execution when structured risk requires human review", async () => {
    const execute = vi.fn();
    const brain = createOneBrain({
      understand: async () => ({
        ...(await understand()),
        risk: { human_review_required: true, reversible: false }
      }),
      capabilities: { conversation: execute }
    });

    const result = await brain.process({ message: "Please do this" });
    expect(result.status).toBe("pending_approval");
    expect(execute).not.toHaveBeenCalled();
  });

  it("allows an explicitly approved capability to execute", async () => {
    const execute = vi.fn(async () => "approved output");
    const authorize = vi.fn(async ({ authorization }) =>
      authorization?.trustedApprovalToken === "verified-by-server"
    );
    const brain = createOneBrain({
      understand: async () => ({
        ...(await understand()),
        authority: { authorization_required: true }
      }),
      capabilities: { conversation: execute },
      authorize
    });

    const result = await brain.process({
      message: "Proceed",
      authorization: { trustedApprovalToken: "verified-by-server" }
    });
    expect(result.status).toBe("completed");
    expect(execute).toHaveBeenCalledTimes(1);
    expect(authorize).toHaveBeenCalledTimes(1);
  });

  it("does not trust a caller-provided approval boolean", async () => {
    const execute = vi.fn();
    const brain = createOneBrain({
      understand: async () => ({
        ...(await understand()),
        authority: { authorization_required: true }
      }),
      capabilities: { conversation: execute }
    });

    const result = await brain.process({
      message: "Proceed",
      authorization: { approved: true }
    });
    expect(result.status).toBe("pending_approval");
    expect(execute).not.toHaveBeenCalled();
  });

  it("validates empty and oversized messages", async () => {
    const brain = createOneBrain({ understand });
    await expect(brain.process({ message: " " })).rejects.toThrow(/non-empty/);
    await expect(brain.process({ message: "x".repeat(10001) })).rejects.toThrow(/10,000/);
  });

  it("prepares a capability without executing it, then permits one execution", async () => {
    const execute = vi.fn(async ({ message }) => ({ answer: message }));
    const brain = createOneBrain({
      understand,
      capabilities: { conversation: execute }
    });

    const prepared = await brain.prepare({ message: "Prepare this request" });
    expect(prepared.kind).toBe("prepared");
    expect(prepared.capability).toBe("conversation");
    expect(execute).not.toHaveBeenCalled();

    const result = await prepared.execute();
    expect(result.status).toBe("completed");
    expect(result.output).toEqual({ answer: "Prepare this request" });
    expect(execute).toHaveBeenCalledTimes(1);
    await expect(prepared.execute()).rejects.toThrow(/only be executed once/);
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it("returns a non-executable result when clarification is required", async () => {
    const execute = vi.fn();
    const brain = createOneBrain({
      understand: async () => ({
        ...(await understand()),
        primary_intent: "unknown",
        needs_user_clarification: true,
        clarification: { required: true }
      }),
      capabilities: { conversation: execute }
    });

    const prepared = await brain.prepare({ message: "Unclear request" });
    expect(prepared.kind).toBe("result");
    expect(prepared.result.status).toBe("needs_clarification");
    expect(execute).not.toHaveBeenCalled();
  });

  it("enforces registry-level approval policy for the system capability", async () => {
    const execute = vi.fn();
    const registry = createCapabilityRegistry([
      { id: "system", execute, requiresApproval: false }
    ]);
    const brain = createOneBrain({
      understand: async () => ({
        ...(await understand()),
        primary_intent: "system"
      }),
      capabilities: registry
    });
    const result = await brain.process({ message: "Run a system operation" });
    expect(result.status).toBe("pending_approval");
    expect(execute).not.toHaveBeenCalled();
  });

  it("executes Drama Creator through the shared One Brain capability registry", async () => {
    const execute = vi.fn(async ({ message, context }) => ({
      projectTitle: context.projectTitle,
      prompt: message
    }));
    const registry = createCapabilityRegistry([
      { id: "drama_generation", execute }
    ]);
    const brain = createOneBrain({
      understand: async () => ({
        primary_intent: "drama_creation",
        original_input: "",
        needs_user_clarification: false,
        clarification: { required: false },
        risk: { human_review_required: false, reversible: true },
        authority: { authorization_required: false }
      }),
      capabilities: registry
    });
    const prepared = await brain.prepare({
      message: "Create a Filipino drama",
      context: { projectTitle: "Test drama" }
    });
    expect(prepared.kind).toBe("prepared");
    expect(prepared.capability).toBe("drama_generation");
    expect(execute).not.toHaveBeenCalled();
    const result = await prepared.execute();
    expect(result.status).toBe("completed");
    expect(result.output).toEqual({
      projectTitle: "Test drama",
      prompt: "Create a Filipino drama"
    });
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it("requires an understanding dependency", () => {
    expect(() => createOneBrain()).toThrow(/Input Understanding/);
  });
});
