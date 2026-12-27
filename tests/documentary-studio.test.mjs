import { describe, expect, it } from "vitest";
import {
  canonicalizeDocumentaryStoryboard,
  DOCUMENTARY_STUDIO_LIMITS,
  validateDocumentaryStoryboard
} from "../src/lib/documentary-studio.js";

function validStoryboard() {
  return {
    schemaVersion: 1,
    project: {
      id: "wright-flight",
      title: "The First Flight",
      brief: "A sourced documentary about early powered flight.",
      language: "fil",
      audience: "General audience"
    },
    production: {
      styleId: "documentary-slate",
      aspectRatio: "16:9",
      resolution: "720p",
      frameRate: 24,
      format: "mp4"
    },
    sources: [{
      id: "source-wright",
      title: "Wright Brothers source record",
      publisher: "Archive",
      url: "https://example.org/wright",
      accessedAt: "2026-12-27T00:00:00.000Z"
    }],
    claims: [{
      id: "claim-flight",
      text: "The brothers conducted an early powered flight.",
      sourceIds: ["source-wright"],
      status: "unreviewed"
    }],
    scenes: [{
      id: "scene-opening",
      durationSeconds: 15,
      narrationText: "Isang mahalagang yugto sa kasaysayan ng aviation.",
      visualDescription: "An archival-style opening with a clearly labeled illustrative reconstruction.",
      camera: { shot: "Wide establishing shot", movement: "Slow push-in" },
      captionText: "Illustrative reconstruction",
      assetRefs: [{ assetId: "asset_123", role: "image" }],
      claimIds: ["claim-flight"]
    }]
  };
}

describe("GERSA Documentary Studio storyboard contract", () => {
  it("accepts a valid, sourced storyboard and returns a normalized copy", () => {
    const result = validateDocumentaryStoryboard(validStoryboard());
    expect(result.ok).toBe(true);
    expect(result.totalSeconds).toBe(15);
    expect(result.value.scenes[0].assetRefs[0]).toEqual({ assetId: "asset_123", role: "image" });
    expect(result.value.claims[0].status).toBe("unreviewed");
  });

  it("rejects unknown fields instead of passing hidden executable data through", () => {
    const input = validStoryboard();
    input.scenes[0].python = "import os; os.system('whoami')";
    const result = validateDocumentaryStoryboard(input);
    expect(result.ok).toBe(false);
    expect(result.errors).toContainEqual({ path: "scenes[0].python", code: "UNSUPPORTED_FIELD" });
  });

  it("rejects non-HTTPS citation URLs and does not accept arbitrary asset URLs", () => {
    const input = validStoryboard();
    input.sources[0].url = "http://example.org/source";
    input.scenes[0].assetRefs[0].url = "https://example.org/image.png";
    const result = validateDocumentaryStoryboard(input);
    expect(result.ok).toBe(false);
    expect(result.errors).toContainEqual({ path: "sources[0].url", code: "HTTPS_REQUIRED" });
    expect(result.errors).toContainEqual({ path: "scenes[0].assetRefs[0].url", code: "UNSUPPORTED_FIELD" });
  });

  it("requires factual claims to reference known sources", () => {
    const input = validStoryboard();
    input.claims[0].sourceIds = ["missing-source"];
    const result = validateDocumentaryStoryboard(input);
    expect(result.ok).toBe(false);
    expect(result.errors).toContainEqual({ path: "claims[0].sourceIds", code: "UNKNOWN_SOURCE" });
  });

  it("rejects a claim marked verified without a source", () => {
    const input = validStoryboard();
    input.claims[0].sourceIds = [];
    input.claims[0].status = "verified";
    const result = validateDocumentaryStoryboard(input);
    expect(result.ok).toBe(false);
    expect(result.errors).toContainEqual({ path: "claims[0].sourceIds", code: "SOURCE_REQUIRED" });
  });

  it("enforces scene count, per-scene duration, and total runtime bounds", () => {
    const input = validStoryboard();
    input.scenes = Array.from({ length: DOCUMENTARY_STUDIO_LIMITS.maxScenes + 1 }, (_, index) => ({
      ...input.scenes[0],
      id: "scene-" + index,
      durationSeconds: 180
    }));
    const result = validateDocumentaryStoryboard(input);
    expect(result.ok).toBe(false);
    expect(result.errors).toContainEqual({ path: "scenes", code: "TOO_MANY_SCENES" });
    expect(result.errors).toContainEqual({ path: "scenes", code: "TOTAL_DURATION_EXCEEDED" });
  });

  it("rejects unsafe local paths as asset identifiers", () => {
    const input = validStoryboard();
    input.scenes[0].assetRefs[0].assetId = "../../Windows/System32";
    const result = validateDocumentaryStoryboard(input);
    expect(result.ok).toBe(false);
    expect(result.errors).toContainEqual({ path: "scenes[0].assetRefs[0].assetId", code: "INVALID_ASSET_ID" });
  });

  it("produces stable canonical JSON regardless of object key insertion order", () => {
    const input = validStoryboard();
    const first = validateDocumentaryStoryboard(input);
    const reordered = {
      scenes: input.scenes,
      claims: input.claims,
      sources: input.sources,
      production: input.production,
      project: input.project,
      schemaVersion: input.schemaVersion
    };
    const second = validateDocumentaryStoryboard(reordered);
    expect(canonicalizeDocumentaryStoryboard(first.value))
      .toBe(canonicalizeDocumentaryStoryboard(second.value));
  });

  it("does not mutate the caller's storyboard", () => {
    const input = validStoryboard();
    const before = JSON.stringify(input);
    validateDocumentaryStoryboard(input);
    expect(JSON.stringify(input)).toBe(before);
  });
});
