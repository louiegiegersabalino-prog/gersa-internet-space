import { describe, expect, it } from "vitest";
import {
  buildDramaGenerationMessage,
  buildDramaSceneRecoveryMessage,
  normalizeDramaPackage,
  normalizeDramaPackageWithRecoveredScenes
} from "./drama-creator.js";

const validPackage = {
  project: { title: "Test Drama", premise: "A test story", genre: "Drama", language: "Filipino", visual_style: "All styles" },
  episode: { title: "Episode 1", synopsis: "The opening." },
  characters: [{
    character_key: "mara",
    name: "Mara",
    age_range: "young adult",
    personality: "Brave",
    visual_description: "Short black hair, blue jacket",
    identity_profile: {
      face_and_features: "Oval face, small beauty mark",
      hair: "Short black hair",
      body_and_build: "Average build",
      signature_details: ["silver pendant"],
      default_wardrobe: "Blue denim jacket",
      wardrobe_variants: ["White school uniform"],
      reference_prompt: "Character portrait of Mara"
    }
  }],
  scenes: [{
    scene_number: 1,
    title: "The meeting",
    purpose: "Introduce Mara",
    location: "City street",
    time_of_day: "Evening",
    duration_seconds: 12,
    slug: "the-meeting",
    shot_type: "Medium shot",
    camera_angle: "Eye level",
    camera_movement: "Slow push-in",
    dialogue_timing: [{ speaker: "Mara", start_seconds: 2, end_seconds: 5 }],
    audio_cues: ["City ambience"],
    character_keys: ["mara"],
    action: "Mara walks down the street.",
    dialogue: [],
    positive_prompt: "Mara with short black hair and blue jacket, cinematic city street",
    negative_prompt: "No identity changes"
  }]
};

describe("GERSA character consistency package", () => {
  it("preserves canonical identity profiles and scene character assignments", () => {
    const result = normalizeDramaPackage(JSON.stringify(validPackage), { targetDurationMinSeconds: 60, targetDurationMaxSeconds: 300 });
    expect(result.characters[0].metadata.identity_profile).toMatchObject({
      face_and_features: "Oval face, small beauty mark",
      hair: "Short black hair",
      default_wardrobe: "Blue denim jacket",
      signature_details: ["silver pendant"]
    });
    expect(result.scenes[0].metadata.character_keys).toEqual(["mara"]);
    expect(result.scenes[0].metadata.scene_plan).toMatchObject({
      slug: "the-meeting", shot_type: "Medium shot", camera_angle: "Eye level",
      camera_movement: "Slow push-in", audio_cues: ["City ambience"],
      dialogue_timing: [{ speaker: "Mara", start_seconds: 2, end_seconds: 5 }]
    });
    expect(result.project.metadata.scene_runtime).toMatchObject({
      planned_total_seconds: 12, scenes_with_duration: 1, total_scenes: 1, within_target: false
    });
  });

  it("rejects scene assignments that reference unknown character keys", () => {
    const invalid = structuredClone(validPackage);
    invalid.scenes[0].character_keys = ["unknown_person"];
    expect(() => normalizeDramaPackage(JSON.stringify(invalid)))
      .toThrow("Scene 1 references an unknown character_key.");
  });

  it("rejects duplicate character keys", () => {
    const invalid = structuredClone(validPackage);
    invalid.characters.push({ ...validPackage.characters[0], name: "Mara Duplicate" });
    expect(() => normalizeDramaPackage(JSON.stringify(invalid)))
      .toThrow("Each character must have a unique character_key.");
  });

  it("asks the model to preserve identity and explicitly assign characters to scenes", () => {
    const message = buildDramaGenerationMessage({
      prompt: "A short drama",
      productionProfile: { productionMode: "all", durationLabel: "1–5 minutes", targetDurationMinSeconds: 60, targetDurationMaxSeconds: 300, sceneCount: 8 }
    });
    expect(message).toContain("structured identity_profile");
    expect(message).toContain("character_keys");
    expect(message).toContain("stable visual identity");
    expect(message).toContain("production-ready scene plan");
    expect(message).toContain("dialogue_timing");
  });

  it("asks the model to choose scene count based on story complexity in automatic mode", () => {
    const message = buildDramaGenerationMessage({
      prompt: "A layered science-fiction mystery",
      productionProfile: {
        productionMode: "all",
        durationLabel: "5–30 minutes",
        targetDurationMinSeconds: 300,
        targetDurationMaxSeconds: 1800,
        sceneCountMode: "auto",
        sceneCount: null
      }
    });
    expect(message).toContain("AUTOMATIC SCENE PLANNING");
    expect(message).toContain("story's complexity");
    expect(message).toContain("Do not use a fixed default scene count");
    expect(message).toContain("Automatic — choose the appropriate number of scenes");
  });

  it("preserves an explicit fixed scene-count override in the generation instructions", () => {
    const message = buildDramaGenerationMessage({
      prompt: "A short action story",
      sceneCount: 5,
      productionProfile: {
        durationLabel: "1–5 minutes",
        targetDurationMinSeconds: 60,
        targetDurationMaxSeconds: 300,
        sceneCountMode: "manual",
        sceneCount: 5
      }
    });
    expect(message).toContain("FIXED SCENE COUNT: create exactly 5 scenes");
    expect(message).toContain("Requested scene count:\n5");
  });


  it("builds a focused scene-only recovery request when the first response omits scenes", () => {
    const incomplete = { ...validPackage };
    delete incomplete.scenes;
    const message = buildDramaSceneRecoveryMessage(JSON.stringify(incomplete), {
      durationLabel: "5–30 minutes",
      targetDurationMinSeconds: 300,
      targetDurationMaxSeconds: 1800,
      sceneCountMode: "auto",
      sceneCount: null
    });
    expect(message).toContain("exactly one top-level property: scenes");
    expect(message).toContain("Mara");
    expect(message).toContain("300 to 1800 seconds");
  });

  it("merges a recovered scene list while preserving the original project and characters", () => {
    const incomplete = { ...validPackage };
    delete incomplete.scenes;
    const result = normalizeDramaPackageWithRecoveredScenes(
      JSON.stringify(incomplete),
      JSON.stringify({ scenes: validPackage.scenes }),
      { targetDurationMinSeconds: 10, targetDurationMaxSeconds: 30 }
    );
    expect(result.project.title).toBe("Test Drama");
    expect(result.characters[0].name).toBe("Mara");
    expect(result.scenes).toHaveLength(1);
  });

  it("attaches a safe diagnostic code when the model returns malformed JSON", () => {
    let caught;
    try {
      normalizeDramaPackage("{not valid json");
    } catch (error) {
      caught = error;
    }
    expect(caught?.code).toBe("DRAMA_INVALID_JSON");
  });

  it("recovers missing scene action and image prompt from validated source details", () => {
    const incomplete = structuredClone(validPackage);
    incomplete.scenes[0].action = "";
    incomplete.scenes[0].positive_prompt = "";

    const result = normalizeDramaPackage(JSON.stringify(incomplete));
    expect(result.scenes[0].action).toBe("Introduce Mara");
    expect(result.scenes[0].positive_prompt).toContain("Action: Introduce Mara");
    expect(result.scenes[0].positive_prompt).toContain("Mara: Short black hair, blue jacket");
  });

  it("keeps rejecting scenes when no action basis or image prompt exists", () => {
    const invalid = structuredClone(validPackage);
    invalid.scenes[0].action = "";
    invalid.scenes[0].purpose = "";
    invalid.scenes[0].dialogue = [];
    invalid.scenes[0].positive_prompt = "";
    let caught;
    try {
      normalizeDramaPackage(JSON.stringify(invalid));
    } catch (error) {
      caught = error;
    }
    expect(caught?.code).toBe("DRAMA_SCENE_FIELDS_MISSING");
  });

});
