function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function cleanStringList(value, limit = 12) {
  return Array.isArray(value)
    ? value.filter(item => typeof item === "string").map(item => item.trim()).filter(Boolean).slice(0, limit)
    : [];
}

export function normalizeDramaScenePlan(scene, sceneNumber) {
  const timing = Array.isArray(scene?.dialogue_timing)
    ? scene.dialogue_timing.slice(0, 40).map(item => ({
        speaker: cleanText(item?.speaker),
        start_seconds: Number.isFinite(item?.start_seconds) && item.start_seconds >= 0
          ? Math.round(item.start_seconds * 10) / 10
          : null,
        end_seconds: Number.isFinite(item?.end_seconds) && item.end_seconds >= 0
          ? Math.round(item.end_seconds * 10) / 10
          : null
      })).filter(item => item.speaker || item.start_seconds !== null || item.end_seconds !== null)
    : [];

  for (const item of timing) {
    if (item.start_seconds !== null && item.end_seconds !== null && item.end_seconds < item.start_seconds) {
      const error = new Error(`Scene ${sceneNumber} has dialogue timing that ends before it starts.`);
      error.code = "DRAMA_DIALOGUE_TIMING_REVERSED";
      throw error;
    }
    if (Number.isInteger(scene?.duration_seconds) && scene.duration_seconds > 0 &&
        ((item.start_seconds !== null && item.start_seconds > scene.duration_seconds) ||
         (item.end_seconds !== null && item.end_seconds > scene.duration_seconds))) {
      const error = new Error(`Scene ${sceneNumber} has dialogue timing outside its duration.`);
      error.code = "DRAMA_DIALOGUE_TIMING_OUT_OF_RANGE";
      throw error;
    }
  }

  return {
    slug: cleanText(scene?.slug).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || `scene-${sceneNumber}`,
    shot_type: cleanText(scene?.shot_type),
    camera_angle: cleanText(scene?.camera_angle),
    camera_movement: cleanText(scene?.camera_movement),
    audio_cues: cleanStringList(scene?.audio_cues),
    dialogue_timing: timing
  };
}

export function summarizeDramaSceneRuntime(scenes, productionProfile = null) {
  const durations = scenes.map(scene => scene.duration_seconds).filter(value => Number.isInteger(value) && value > 0);
  const plannedTotalSeconds = durations.reduce((total, value) => total + value, 0);
  const allDurationsKnown = durations.length === scenes.length;
  const min = productionProfile?.targetDurationMinSeconds ?? null;
  const max = productionProfile?.targetDurationMaxSeconds ?? null;
  const withinTarget = allDurationsKnown && (min === null || plannedTotalSeconds >= min) &&
    (max === null || plannedTotalSeconds <= max);

  return {
    planned_total_seconds: plannedTotalSeconds,
    scenes_with_duration: durations.length,
    total_scenes: scenes.length,
    target_min_seconds: min,
    target_max_seconds: max,
    within_target: withinTarget
  };
}
