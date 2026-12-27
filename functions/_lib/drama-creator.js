import { normalizeDramaScenePlan, summarizeDramaSceneRuntime } from "./drama-scene-builder.js";
import { isSupportedChatProvider } from "../api/_lib/provider-policy.js";

export function buildDramaGenerationMessage({ prompt, language, visualStyle, sceneCount, productionProfile }) {
  const resolvedSceneCount = Number.isInteger(sceneCount)
    ? sceneCount
    : productionProfile?.sceneCount;
  const sceneCountMode = Number.isInteger(resolvedSceneCount) ? "manual" : "auto";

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
        visual_description: "detailed consistent appearance and clothing",
        identity_profile: {
          face_and_features: "stable facial identity and distinguishing features",
          hair: "stable hair color, style and texture",
          body_and_build: "stable non-sensitive physical design details",
          signature_details: ["recognizable accessories or visual details"],
          default_wardrobe: "consistent default clothing",
          wardrobe_variants: ["approved story-appropriate outfit variants"],
          reference_prompt: "reusable character-only visual reference prompt"
        }
      }],
      scenes: [{
        scene_number: 1,
        title: "string",
        purpose: "string",
        location: "string",
        time_of_day: "string",
        duration_seconds: 10,
        slug: "scene-slug",
        shot_type: "wide shot / medium shot / close-up",
        camera_angle: "eye-level / high-angle / low-angle / overhead",
        camera_movement: "static / pan / tilt / tracking / dolly",
        dialogue_timing: [{ speaker: "string", start_seconds: 0, end_seconds: 3 }],
        audio_cues: ["ambient sound, effects or music cue"],
        character_keys: ["stable-lowercase-key"],
        action: "string",
        dialogue: [{ speaker: "string", line: "string" }],
        positive_prompt: "complete standalone English image prompt naming the exact character keys and repeating their stable identity details, setting, props, camera, lighting, mood and visual style",
        negative_prompt: "string"
      }]
    }, null, 2),
    "Requirements:",
    "- Create a coherent complete first episode with a beginning, development and ending or deliberate cliffhanger.",
    "- Use the requested language for story, synopsis, action and dialogue.",
    "- Give every character a stable character_key and a structured identity_profile.",
    "- Treat face/features, hair, body/build, signature details, and default wardrobe as canonical identity details.",
    "- Only use wardrobe_variants when the story explicitly changes clothing; do not silently redesign a character.",
    "- Assign every visible character to each scene using character_keys; every key must match a defined character_key.",
    "- Every scene prompt must repeat the stable visual identity of each assigned character so the prompt works independently.",
    "- Keep character face, hairstyle, age presentation, proportions, signature details and continuity consistent across all scenes and visual styles.",
    "- Make each scene prompt independently usable by an image generator.",
    "- Scene numbers must start at 1 and be sequential.",
    "- Build every scene as a production-ready scene plan: provide a short slug, shot type, camera angle, camera movement, audio cues, and dialogue timing relative to the start of that scene.",
    "- Dialogue timing must use non-negative seconds and each end_seconds must be greater than or equal to its start_seconds; keep dialogue timing within the scene duration.",
    "- Include useful audio cues for ambience, sound effects and music where appropriate; use an empty array when none apply.",
    sceneCountMode === "auto"
      ? "- AUTOMATIC SCENE PLANNING: choose the scene count yourself from the story's complexity, number of story beats, locations, character arcs, action requirements, pacing, and target runtime. Do not use a fixed default scene count. Use fewer scenes for a compact, focused story and more scenes when the narrative genuinely needs them. Keep the plan within 1–40 scenes; use multiple clearly described shots inside a scene when needed rather than creating unnecessary scenes."
      : `- FIXED SCENE COUNT: create exactly ${resolvedSceneCount} scenes, as explicitly requested by the member.`,
    "- Allocate scene durations across the target runtime; ensure the sum of all scene durations is inside the requested runtime range. Do not treat the duration preset's maximum as the planned runtime.",
    " - When production mode is all, make the story and scene direction adaptable to cinematic realistic, animated/3D/anime, and image-based production.",
    " - Keep character identity, clothing, props, setting, and continuity consistent across all visual styles.",
    "- Include at least one character and at least one scene.",
    "- Every scene MUST include a non-empty action and positive_prompt; never omit either field.",
    "- If scene action is missing, use the scene purpose or its dialogue as the action basis; if an image prompt is missing, derive a standalone prompt from the scene action, setting, camera details, visual style and assigned character identities.",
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
    sceneCountMode === "auto"
      ? "Automatic — choose the appropriate number of scenes based on story complexity and target runtime (1–40)"
      : String(resolvedSceneCount)
  ].join("\n");
}

function asText(value, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function dramaNormalizationError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function parseJsonResponse(raw) {
  if (typeof raw !== "string" || !raw.trim()) {
    throw dramaNormalizationError("DRAMA_EMPTY_RESPONSE", "The AI engine returned an empty drama package.");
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
      throw dramaNormalizationError("DRAMA_INVALID_JSON", "The AI engine did not return a valid drama JSON package.");
    }
    try {
      return JSON.parse(cleaned.slice(first, last + 1));
    } catch {
      throw dramaNormalizationError("DRAMA_MALFORMED_JSON", "The AI engine returned malformed drama JSON.");
    }
  }
}

function buildSceneAction(scene) {
  const explicitAction = asText(scene?.action);
  if (explicitAction) return explicitAction;

  const purpose = asText(scene?.purpose);
  if (purpose) return purpose;

  const dialogue = Array.isArray(scene?.dialogue)
    ? scene.dialogue
        .map(line => {
          const speaker = asText(line?.speaker);
          const text = asText(line?.line);
          return speaker && text ? `${speaker}: ${text}` : text;
        })
        .filter(Boolean)
    : [];

  return dialogue.length ? `The scene unfolds through this dialogue: ${dialogue.join(" ")}` : "";
}

function buildSceneImagePrompt(scene, action, characters, characterKeys, visualStyle) {
  const assignedIdentity = characters
    .filter(character => characterKeys.includes(character.character_key))
    .map(character => `${character.name}: ${character.visual_description}`);

  return [
    "Cinematic production still",
    visualStyle ? `Visual style: ${visualStyle}` : "Cohesive cinematic visual style",
    `Action: ${action}`,
    asText(scene?.location) ? `Location: ${asText(scene.location)}` : "",
    asText(scene?.time_of_day) ? `Time: ${asText(scene.time_of_day)}` : "",
    assignedIdentity.length
      ? `Character identity continuity: ${assignedIdentity.join("; ")}`
      : "",
    asText(scene?.shot_type) ? `Shot: ${asText(scene.shot_type)}` : "",
    asText(scene?.camera_angle) ? `Camera angle: ${asText(scene.camera_angle)}` : "",
    asText(scene?.camera_movement) ? `Camera movement: ${asText(scene.camera_movement)}` : ""
  ].filter(Boolean).join(". ") + ".";
}

export function buildDramaSceneRecoveryMessage(raw, productionProfile = null) {
  const parsed = parseJsonResponse(raw);
  if (Array.isArray(parsed?.scenes) && parsed.scenes.length > 0) return "";

  const storyContext = {
    project: parsed?.project || {},
    episode: parsed?.episode || {},
    characters: Array.isArray(parsed?.characters) ? parsed.characters : []
  };

  return [
    "SCENE RECOVERY TASK: The previous valid JSON package omitted its required top-level scenes array.",
    "Use the project, episode and character information below as canonical context. Do not rename or redesign existing characters.",
    "Return ONLY a valid JSON object with exactly one top-level property: scenes.",
    "The scenes property must be a non-empty array with enough scenes to tell the complete requested story and fit the target runtime.",
    "Choose the scene count automatically from story complexity and runtime, within 1–40 scenes, unless a fixed count is explicitly stated in the production profile.",
    "Each scene must include: scene_number, title, purpose, location, time_of_day, duration_seconds, slug, shot_type, camera_angle, camera_movement, dialogue_timing, audio_cues, character_keys, action, dialogue, positive_prompt, negative_prompt.",
    "Every scene needs a non-empty action and positive_prompt. Use only character_keys defined in the supplied character list. Scene numbers must start at 1 and be sequential.",
    "Allocate scene durations so their total falls within the target runtime range when practical.",
    "Canonical story and character context:",
    JSON.stringify(storyContext),
    "Target duration:",
    productionProfile?.durationLabel || "1–5 minutes",
    `Target runtime range: ${productionProfile?.targetDurationMinSeconds ?? 60} to ${productionProfile?.targetDurationMaxSeconds ?? 300} seconds.`,
    "Requested scene count:",
    Number.isInteger(productionProfile?.sceneCount)
      ? `Exactly ${productionProfile.sceneCount} scenes.`
      : "Automatic — choose the appropriate number of scenes."
  ].join("\n");
}

export function normalizeDramaPackageWithRecoveredScenes(raw, recoveredRaw, productionProfile = null) {
  const original = parseJsonResponse(raw);
  const recovered = parseJsonResponse(recoveredRaw);
  const scenes = Array.isArray(recovered?.scenes)
    ? recovered.scenes
    : Array.isArray(recovered?.result?.scenes)
      ? recovered.result.scenes
      : null;

  if (!scenes || scenes.length < 1) {
    throw dramaNormalizationError("DRAMA_MISSING_SCENES", "The AI engine could not recover the required scene list.");
  }

  return normalizeDramaPackage(JSON.stringify({ ...original, scenes }), productionProfile);
}

export function normalizeDramaPackage(raw, productionProfile = null) {
  const parsed = parseJsonResponse(raw);
  const project = parsed?.project;
  const episode = parsed?.episode;
  const characters = parsed?.characters;
  const scenes = parsed?.scenes;

  if (!project || typeof project !== "object" || !episode || typeof episode !== "object") {
    throw dramaNormalizationError("DRAMA_MISSING_PROJECT_EPISODE", "The generated drama is missing its project or episode details.");
  }
  if (!Array.isArray(characters) || characters.length < 1) {
    throw dramaNormalizationError("DRAMA_MISSING_CHARACTERS", "The generated drama must include at least one character.");
  }
  if (!Array.isArray(scenes) || scenes.length < 1) {
    throw dramaNormalizationError("DRAMA_MISSING_SCENES", "The generated drama must include at least one scene.");
  }

  const normalizedCharacters = characters.map((character, index) => ({
    character_key: asText(character?.character_key, `character_${index + 1}`)
      .toLowerCase().replace(/[^a-z0-9_-]+/g, "_"),
    name: asText(character?.name, `Character ${index + 1}`),
    age_range: asText(character?.age_range),
    personality: asText(character?.personality),
    visual_description: asText(character?.visual_description),
    reference_image_path: null,
    metadata: {
      identity_profile: {
        face_and_features: asText(character?.identity_profile?.face_and_features),
        hair: asText(character?.identity_profile?.hair),
        body_and_build: asText(character?.identity_profile?.body_and_build),
        signature_details: Array.isArray(character?.identity_profile?.signature_details)
          ? character.identity_profile.signature_details.filter(item => typeof item === "string").map(item => item.trim()).filter(Boolean).slice(0, 12)
          : [],
        default_wardrobe: asText(character?.identity_profile?.default_wardrobe),
        wardrobe_variants: Array.isArray(character?.identity_profile?.wardrobe_variants)
          ? character.identity_profile.wardrobe_variants.filter(item => typeof item === "string").map(item => item.trim()).filter(Boolean).slice(0, 12)
          : [],
        reference_prompt: asText(character?.identity_profile?.reference_prompt)
      }
    }
  }));

  const normalizedScenes = scenes.map((scene, index) => {
    const characterKeys = Array.isArray(scene?.character_keys)
      ? [...new Set(scene.character_keys.filter(key => typeof key === "string").map(key => key.trim().toLowerCase()).filter(Boolean))]
      : [];
    const action = buildSceneAction(scene);
    const positivePrompt = asText(scene?.positive_prompt) || (
      action
        ? buildSceneImagePrompt(
            scene,
            action,
            normalizedCharacters,
            characterKeys,
            asText(project.visual_style)
          )
        : ""
    );

    return {
      scene_number: index + 1,
      title: asText(scene?.title, `Scene ${index + 1}`),
      purpose: asText(scene?.purpose),
      location: asText(scene?.location),
      time_of_day: asText(scene?.time_of_day),
      duration_seconds: Number.isInteger(scene?.duration_seconds) && scene.duration_seconds > 0
        ? scene.duration_seconds
        : null,
      action,
      dialogue: Array.isArray(scene?.dialogue)
        ? scene.dialogue.map(line => ({
            speaker: asText(line?.speaker),
            line: asText(line?.line)
          })).filter(line => line.speaker || line.line)
        : [],
      positive_prompt: positivePrompt,
      negative_prompt: asText(scene?.negative_prompt),
      image_storage_path: null,
      generation_status: "draft",
      version: 1,
      metadata: {
        character_keys: characterKeys,
        scene_plan: normalizeDramaScenePlan(scene, index + 1)
      }
    };
  });

  if (normalizedCharacters.some(character => !character.name || !character.visual_description)) {
    throw dramaNormalizationError("DRAMA_CHARACTER_FIELDS_MISSING", "Each generated character needs a name and visual description.");
  }
  const characterKeys = new Set(normalizedCharacters.map(character => character.character_key));
  if (characterKeys.size !== normalizedCharacters.length) {
    throw dramaNormalizationError("DRAMA_DUPLICATE_CHARACTER_KEYS", "Each character must have a unique character_key.");
  }
  if (normalizedScenes.some(scene => !scene.positive_prompt || !scene.action)) {
    throw dramaNormalizationError("DRAMA_SCENE_FIELDS_MISSING", "Each generated scene needs action details and an image prompt.");
  }
  for (const scene of normalizedScenes) {
    if (scene.metadata.character_keys.some(key => !characterKeys.has(key))) {
      throw dramaNormalizationError("DRAMA_UNKNOWN_CHARACTER_KEY", `Scene ${scene.scene_number} references an unknown character_key.`);
    }
  }

  return {
    project: {
      title: asText(project.title, "Untitled Drama"),
      premise: asText(project.premise),
      genre: asText(project.genre),
      language: asText(project.language, "English"),
      visual_style: asText(project.visual_style),
      status: "draft",
      metadata: {
        ...(productionProfile ? { production_profile: productionProfile } : {}),
        scene_runtime: summarizeDramaSceneRuntime(normalizedScenes, productionProfile)
      }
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

// Backward-compatible name; the shared server policy is the single source of truth.
export const isAllowedDramaProvider = isSupportedChatProvider;
