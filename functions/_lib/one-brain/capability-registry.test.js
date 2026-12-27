import { describe, expect, it, vi } from "vitest";
import { createCapabilityRegistry, listOneBrainCapabilities } from "./capability-registry.js";

describe("GERSA One Brain capability registry", () => {
  it("lists future capabilities without claiming they are connected", () => {
    const catalog = listOneBrainCapabilities();
    expect(catalog.some((item) => item.id === "video_generation")).toBe(true);
    expect(catalog.some((item) => item.id === "sketching")).toBe(true);
    expect(catalog.every((item) => item.availability === "not_connected")).toBe(true);
  });

  it("registers and reports an available capability", async () => {
    const execute = vi.fn(async () => "done");
    const registry = createCapabilityRegistry();
    registry.register("image_generation", { execute });
    expect(registry.has("image_generation")).toBe(true);
    expect(registry.get("image_generation").execute).toBe(execute);
    expect(registry.list().find((item) => item.id === "image_generation").availability).toBe("available");
  });

  it("rejects unknown and duplicate capability registrations", () => {
    const registry = createCapabilityRegistry();
    expect(() => registry.register("unknown", { execute: vi.fn() })).toThrow(/Unknown/);
    registry.register("conversation", { execute: vi.fn() });
    expect(() => registry.register("conversation", { execute: vi.fn() })).toThrow(/already registered/);
  });

  it("always marks system and automation capabilities as approval-required", () => {
    const registry = createCapabilityRegistry([
      { id: "system", execute: vi.fn(), requiresApproval: false },
      { id: "automation", execute: vi.fn(), requiresApproval: false }
    ]);
    expect(registry.get("system").requiresApproval).toBe(true);
    expect(registry.get("automation").requiresApproval).toBe(true);
  });

  it("requires an executable handler", () => {
    const registry = createCapabilityRegistry();
    expect(() => registry.register("video_generation", {})).toThrow(/execute function/);
  });
});
