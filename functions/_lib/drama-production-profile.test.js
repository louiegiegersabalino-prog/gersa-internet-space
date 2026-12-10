import { describe, expect, it } from "vitest";
import { normalizeDramaProductionProfile } from "./drama-production-profile.js";

describe("normalizeDramaProductionProfile", () => {
  it("defaults to automatic scene planning for a short-film duration", () => {
    expect(normalizeDramaProductionProfile()).toMatchObject({
      productionMode: "all",
      durationPreset: "short",
      targetDurationMinSeconds: 60,
      targetDurationMaxSeconds: 300,
      sceneCountMode: "auto",
      sceneCount: null
    });
  });

  it("preserves a selected style and duration preset while keeping scene count automatic", () => {
    expect(normalizeDramaProductionProfile({
      productionMode: "animated",
      durationPreset: "episode"
    })).toMatchObject({
      productionMode: "animated",
      durationPreset: "episode",
      sceneCountMode: "auto",
      sceneCount: null
    });
  });

  it("honors an explicit fixed scene-count override", () => {
    expect(normalizeDramaProductionProfile({ durationPreset: "episode", sceneCount: 12 }))
      .toMatchObject({ sceneCountMode: "manual", sceneCount: 12 });
  });

  it("rejects unsupported scene counts and non-integer overrides", () => {
    expect(() => normalizeDramaProductionProfile({ sceneCount: 41 }))
      .toThrow("Scene count must be an integer between 1 and 40, or Automatic.");
    expect(() => normalizeDramaProductionProfile({ sceneCount: "auto" }))
      .toThrow("Scene count must be an integer between 1 and 40, or Automatic.");
  });

  it("falls back safely for unknown style and duration values", () => {
    expect(normalizeDramaProductionProfile({
      productionMode: "unknown",
      durationPreset: "unknown"
    })).toMatchObject({
      productionMode: "all",
      durationPreset: "short",
      sceneCountMode: "auto"
    });
  });
});
