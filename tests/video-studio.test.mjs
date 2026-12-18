import { describe, expect, it } from "vitest";
import {
  buildStoryboardDocument,
  createStoryboardScene,
  moveStoryboardScene,
  normalizeStoryboard
} from "../src/lib/video-studio.js";

describe("GERSA Video Studio storyboard helpers", () => {
  it("creates a usable default scene", () => {
    const scene = createStoryboardScene(2);
    expect(scene.title).toBe("Scene 3");
    expect(scene.durationSeconds).toBe(8);
    expect(scene.id).toMatch(/^scene-/);
  });

  it("normalizes untrusted draft data and caps scene count and field lengths", () => {
    const scenes = normalizeStoryboard([
      { id: 9, title: "x".repeat(200), durationSeconds: 900, action: "a".repeat(4000) },
      { id: "valid", durationSeconds: -2, camera: "Camera" },
      ...Array.from({ length: 45 }, (_, index) => ({ id: String(index) }))
    ]);
    expect(scenes).toHaveLength(40);
    expect(scenes[0].title).toHaveLength(120);
    expect(scenes[0].durationSeconds).toBe(600);
    expect(scenes[0].action).toHaveLength(3000);
    expect(scenes[1].durationSeconds).toBe(1);
  });

  it("preserves safe image reference paths when importing scenes", () => {
    const scenes = normalizeStoryboard([{
      title: "Reference scene",
      referenceImages: ["  user-id/characters/hero.png  ", "", 42, "user-id/scenes/one.webp"]
    }]);
    expect(scenes[0].referenceImages).toEqual([
      "user-id/characters/hero.png",
      "user-id/scenes/one.webp"
    ]);
    const document = buildStoryboardDocument({
      title: "Image-led story",
      idea: "A hero returns home",
      scenes
    });
    expect(document).toContain("user-id/characters/hero.png");
    expect(document).toContain("user-id/scenes/one.webp");
  });

  it("moves scenes without mutating the original array or crossing its bounds", () => {
    const scenes = [{ id: "a" }, { id: "b" }, { id: "c" }];
    expect(moveStoryboardScene(scenes, 1, -1).map(item => item.id)).toEqual(["b", "a", "c"]);
    expect(moveStoryboardScene(scenes, 0, -1).map(item => item.id)).toEqual(["a", "b", "c"]);
    expect(scenes.map(item => item.id)).toEqual(["a", "b", "c"]);
  });

  it("exports a readable scene-by-scene plan and labels settings as targets", () => {
    const document = buildStoryboardDocument({
      title: "Dragon",
      idea: "A dragon guards a mountain",
      provider: "Meta AI",
      settings: { style: "Anime", aspectRatio: "9:16", resolution: "1080p", frameRate: "30 fps", format: "MP4" },
      scenes: [{ title: "Arrival", durationSeconds: 12, action: "Dragon lands", camera: "Wide shot", visualPrompt: "Stormy mountain", audioNotes: "Thunder" }]
    });
    expect(document).toContain("Project: Dragon");
    expect(document).toContain("Planned duration: 12 seconds");
    expect(document).toContain("SCENE 1: Arrival");
    expect(document).toContain("Visual style: Anime");
    expect(document).toContain("Aspect ratio: 9:16");
    expect(document).toContain("no video rendered");
  });
});
