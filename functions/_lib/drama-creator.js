const ALLOWED_PROVIDERS = ["gemini", "openai", "anthropic", "claude", "groq"];

export function buildDramaGenerationMessage({ prompt, language, visualStyle, sceneCount, productionProfile }) {
  return [
    "Create a complete original AI drama production package for GERSA.",
    "Return ONLY valid JSON. Do not use Markdown fences or commentary.",
    "Use this exact JSON shape:",
    JSON.stringify({
      project: {
        title: "string",
        premise: "string",
        genre: "string",
        language: "string",
        visual_style: "string"
      },
      episode: {
        title: "string",
        synopsis: "string"
      },
      characters: [{
        character_key: "stable-lowercase-key",
        name: "string",
        age_range: "string",
        personality: "string",
        visual_description: "detailed consistent appearance and clothing"
      }],
      scenes: [{
        scene_number: 1,
        title: "string",
        purpose: "string",
        location: "string",
        time_of_day: "string",
        duration_seconds: 10,
        action: "string",
        dialogue: [{ speaker: "string", line: "string" }],
        positive_prompt: "complete standalone English image prompt with consistent character appearance, setting, props, camera, lighting, mood and visual style",
        negative_prompt: "string"
      }]
    }, null, 2),
    "Requirements:",
    "- Create a coherent complete first episode with a beginning, development and ending or deliberate cliffhanger.",
    "- Use the requested language for story, synopsis, action and dialogue.",
    "- Keep each character's visual appearance and clothing consistent in every scene prompt where they appear.",
    "- Make each scene prompt independently usable by an image generator.",
    "- Scene numbers must start at 1 and be sequential.",
    "- Match the requested scene count and distribute scene durations across the requested total runtime.",
    " - When production mode is all, make the story and scene direction adaptable to cinematic realistic, animated/3D/anime, and image-based production.",
    " - Keep character identity, clothing, props, setting, and continuity consistent across all visual styles.",
    "- Include at least one character and at least one scene.",
    "- Use empty strings only for optional descriptive fields that genuinely do not apply.",
    "",
    "Member's drama request:",
    prompt,
    "",
    "Requested language:",
    language || "Filipino / Taglish when the request is Filipino or Taglish; otherwise follow the request.",
    "",
    "Requested visual style:",
    visualStyle || "Cinematic, coherent visual continuity; choose a fitting style if unspecified.",
    "",
    "Requested production mode:",
    productionProfile?.productionMode || "all",
    "",
    "Requested target duration:",
    productionProfile?.durationLabel || "1–5 minutes",
    `Target runtime range: ${productionProfile?.targetDurationMinSeconds ?? 60} to ${productionProfile?.targetDurationMaxSeconds ?? 300} seconds.`,
    "",
    "Requested scene count:",
    String(sceneCount || productionProfile?.sceneCount || 8)
  ].join("\n");
}

function asText(value, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function parseJsonResponse(raw) {
  if (typeof raw !== "string" || !raw.trim()) {
    throw new Error("The AI engine returned an empty drama package.");
  }

  const cleaned = raw.trim()
    .replace(/^\uFEFF/, "")
    .replace(/^\x60{3}(?:json)?\s*/i, "")
    .replace(/\s*\x60{3}$/i, "");

  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first < 0 || last <= first) {
      throw new Error("The AI engine did not return a valid drama JSON package.");
    }
    try {
      return JSON.parse(cleaned.slice(first, last + 1));
    } catch {
      throw new Error("The AI engine returned malformed drama JSON.");
    }
  }
}

export function normalizeDramaPackage(raw, productionProfile = null) {
  const parsed = parseJsonResponse(raw);
  const project = parsed?.project;
  const episode = parsed?.episode;
  const characters = parsed?.characters;
  const scenes = parsed?.scenes;

  if (!project || typeof project !== "object" || !episode || typeof episode !== "object") {
    throw new Error("The generated drama is missing its project or episode details.");
  }
  if (!Array.isArray(characters) || characters.length < 1) {
    throw new Error("The generated drama must include at least one character.");
  }
  if (!Array.isArray(scenes) || scenes.length < 1) {
    throw new Error("The generated drama must include at least one scene.");
  }

  const normalizedCharacters = characters.map((character, index) => ({
    character_key: asText(character?.character_key, `character_${index + 1}`)
      .toLowerCase().replace(/[^a-z0-9_-]+/g, "_"),
    name: asText(character?.name, `Character ${index + 1}`),
    age_range: asText(character?.age_range),
    personality: asText(character?.personality),
    visual_description: asText(character?.visual_description),
    reference_image_path: null,
    metadata: {}
  }));

  const normalizedScenes = scenes.map((scene, index) => ({
    scene_number: index + 1,
    title: asText(scene?.title, `Scene ${index + 1}`),
    purpose: asText(scene?.purpose),
    location: asText(scene?.location),
    time_of_day: asText(scene?.time_of_day),
    duration_seconds: Number.isInteger(scene?.duration_seconds) && scene.duration_seconds > 0
      ? scene.duration_seconds
      : null,
    action: asText(scene?.action),
    dialogue: Array.isArray(scene?.dialogue)
      ? scene.dialogue.map(line => ({
          speaker: asText(line?.speaker),
          line: asText(line?.line)
        })).filter(line => line.speaker || line.line)
      : [],
    positive_prompt: asText(scene?.positive_prompt),
    negative_prompt: asText(scene?.negative_prompt),
    image_storage_path: null,
    generation_status: "draft",
    version: 1,
    metadata: {}
  }));

  if (normalizedCharacters.some(character => !character.name || !character.visual_description)) {
    throw new Error("Each generated character needs a name and visual description.");
  }
  if (normalizedScenes.some(scene => !scene.positive_prompt || !scene.action)) {
    throw new Error("Each generated scene needs action details and an image prompt.");
  }

  return {
    project: {
      title: asText(project.title, "Untitled Drama"),
      premise: asText(project.premise),
      genre: asText(project.genre),
      language: asText(project.language, "English"),
      visual_style: asText(project.visual_style),
      status: "draft",
      metadata: productionProfile ? { production_profile: productionProfile } : {}
    },
    episode: {
      episode_number: 1,
      title: asText(episode.title, "Episode 1"),
      synopsis: asText(episode.synopsis),
      status: "draft",
      order_index: 0,
      metadata: {}
    },
    characters: normalizedCharacters,
    scenes: normalizedScenes
  };
}

export function isAllowedDramaProvider(provider) {
  return typeof provider === "string" && ALLOWED_PROVIDERS.includes(provider);
}
