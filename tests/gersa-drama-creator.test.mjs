import { describe, expect, it } from "vitest";
import {
  buildDramaGenerationMessage,
  isAllowedDramaProvider,
  normalizeDramaPackage
} from "../functions/_lib/drama-creator.js";

const validPackage = {
  project: {
    title: "Ang Huling Liwanag",
    premise: "A family uncovers a hidden truth.",
    genre: "Drama",
    language: "Filipino",
    visual_style: "Cinematic"
  },
  episode: {
    title: "Ang Simula",
    synopsis: "A discovery changes everything."
  },
  characters: [{
    character_key: "mara",
    name: "Mara",
    age_range: "20s",
    personality: "Determined",
    visual_description: "Young woman with shoulder-length black hair and a red jacket."
  }],
  scenes: [{
    scene_number: 1,
    title: "The Discovery",
    purpose: "Introduce the mystery.",
    location: "Old family home",
    time_of_day: "Night",
    duration_seconds: 10,
    action: "Mara opens an old wooden box.",
    dialogue: [{ speaker: "Mara", line: "Ano ito?" }],
    positive_prompt: "Cinematic image of Mara with shoulder-length black hair and a red jacket opening an old wooden box.",
    negative_prompt: "Blurry, distorted hands."
  }]
};

describe("GERSA Drama Creator package", () => {
  it("builds a structured generation request", () => {
    const message = buildDramaGenerationMessage({
      prompt: "Create a Filipino mystery drama",
      language: "Filipino",
      visualStyle: "Cinematic realism"
    });

    expect(message).toContain("Return ONLY valid JSON");
    expect(message).toContain("Create a Filipino mystery drama");
    expect(message).toContain("Cinematic realism");
  });

  it("normalizes a valid structured drama package for database storage", () => {
    const drama = normalizeDramaPackage(JSON.stringify(validPackage));

    expect(drama.project.title).toBe("Ang Huling Liwanag");
    expect(drama.episode.episode_number).toBe(1);
    expect(drama.characters[0].character_key).toBe("mara");
    expect(drama.scenes[0].scene_number).toBe(1);
    expect(drama.scenes[0].generation_status).toBe("draft");
  });

  it("accepts a JSON object surrounded by a Markdown code fence", () => {
    const drama = normalizeDramaPackage("```json\n" + JSON.stringify(validPackage) + "\n```");

    expect(drama.scenes).toHaveLength(1);
  });

  it("rejects packages without characters or scenes", () => {
    expect(() => normalizeDramaPackage(JSON.stringify({
      ...validPackage,
      characters: []
    }))).toThrow("at least one character");

    expect(() => normalizeDramaPackage(JSON.stringify({
      ...validPackage,
      scenes: []
    }))).toThrow("at least one scene");
  });

  it("rejects scenes without usable actions and image prompts", () => {
    const invalid = structuredClone(validPackage);
    invalid.scenes[0].positive_prompt = "";

    expect(() => normalizeDramaPackage(JSON.stringify(invalid)))
      .toThrow("action details and an image prompt");
  });

  it("allows only supported AI providers", () => {
    expect(isAllowedDramaProvider("groq")).toBe(true);
    expect(isAllowedDramaProvider("unknown")).toBe(false);
  });
});
