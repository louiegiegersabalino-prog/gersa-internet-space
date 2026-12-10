import { describe, expect, it } from "vitest";
import {
  normalizeDramaScenePlan,
  summarizeDramaSceneRuntime
} from "./drama-scene-builder.js";

describe("GERSA Scene Builder V1", () => {
  it("normalizes camera direction, audio cues and dialogue timing", () => {
    expect(normalizeDramaScenePlan({
      slug: "EXT. CITY STREET",
      shot_type: "Wide shot",
      camera_angle: "Eye level",
      camera_movement: "Slow tracking",
      audio_cues: ["Rain", "Footsteps"],
      dialogue_timing: [{ speaker: "Mara", start_seconds: 1.2, end_seconds: 3.5 }]
    }, 1)).toEqual({
      slug: "ext-city-street",
      shot_type: "Wide shot",
      camera_angle: "Eye level",
      camera_movement: "Slow tracking",
      audio_cues: ["Rain", "Footsteps"],
      dialogue_timing: [{ speaker: "Mara", start_seconds: 1.2, end_seconds: 3.5 }]
    });
  });

  it("rejects dialogue timing whose end precedes its start", () => {
    expect(() => normalizeDramaScenePlan({
      dialogue_timing: [{ speaker: "Mara", start_seconds: 5, end_seconds: 2 }]
    }, 2)).toThrow("Scene 2 has dialogue timing that ends before it starts.");
  });

  it("rejects dialogue timing beyond the scene duration", () => {
    expect(() => normalizeDramaScenePlan({
      duration_seconds: 10,
      dialogue_timing: [{ speaker: "Mara", start_seconds: 2, end_seconds: 12 }]
    }, 3)).toThrow("Scene 3 has dialogue timing outside its duration.");
  });

  it("reports total planned runtime and whether it fits the selected target", () => {
    expect(summarizeDramaSceneRuntime([
      { duration_seconds: 30 }, { duration_seconds: 45 }
    ], { targetDurationMinSeconds: 60, targetDurationMaxSeconds: 90 })).toMatchObject({
      planned_total_seconds: 75,
      scenes_with_duration: 2,
      total_scenes: 2,
      within_target: true
    });
  });

  it("does not claim runtime validation when a scene duration is missing", () => {
    expect(summarizeDramaSceneRuntime([
      { duration_seconds: 30 }, { duration_seconds: null }
    ], { targetDurationMinSeconds: 30, targetDurationMaxSeconds: 60 }).within_target).toBe(false);
  });
});
