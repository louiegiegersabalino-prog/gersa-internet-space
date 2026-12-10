import { describe, expect, it } from "vitest";
import {
  normalizeDramaProductionProfile
} from "./drama-production-profile.js";

describe("normalizeDramaProductionProfile", () => {
  it("defaults to all visual styles and a short-film duration", () => {
    expect(normalizeDramaProductionProfile()).toMatchObject({
      productionMode: "all",
      durationPreset: "short",
      targetDurationMinSeconds: 60,
      targetDurationMaxSeconds: 300,
      sceneCount: 8
    });
  });

  it("preserves a selected style and duration preset", () => {
    expect(normalizeDramaProductionProfile({
      productionMode: "animated",
      durationPreset: "episode"
    })).toMatchObject({
      productionMode: "animated",
      durationPreset: "episode",
      sceneCount: 18
    });
  });

  it("rejects unsupported scene counts", () => {
    expect(() => normalizeDramaProductionProfile({ sceneCount: 41 }))
      .toThrow("Scene count must be between 1 and 40.");
  });

  it("falls back safely for unknown style and duration values", () => {
    expect(normalizeDramaProductionProfile({
      productionMode: "unknown",
      durationPreset: "unknown"
    })).toMatchObject({
      productionMode: "all",
      durationPreset: "short"
    });
  });
});
