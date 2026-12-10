export const DRAMA_PRODUCTION_MODES = ["all", "cinematic", "animated", "image-based"];

export const DRAMA_DURATION_PRESETS = {
  micro: {
    label: "10–30 seconds",
    minSeconds: 10,
    maxSeconds: 30,
    defaultSceneCount: 3
  },
  short: {
    label: "1–5 minutes",
    minSeconds: 60,
    maxSeconds: 300,
    defaultSceneCount: 8
  },
  episode: {
    label: "5–30 minutes",
    minSeconds: 300,
    maxSeconds: 1800,
    defaultSceneCount: 18
  },
  feature: {
    label: "30–120 minutes",
    minSeconds: 1800,
    maxSeconds: 7200,
    defaultSceneCount: 30
  }
};

export function normalizeDramaProductionProfile(input = {}) {
  const productionMode = DRAMA_PRODUCTION_MODES.includes(input.productionMode)
    ? input.productionMode
    : "all";

  const durationPreset = Object.hasOwn(DRAMA_DURATION_PRESETS, input.durationPreset)
    ? input.durationPreset
    : "short";

  const duration = DRAMA_DURATION_PRESETS[durationPreset];
  const requestedSceneCount = Number.isInteger(input.sceneCount)
    ? input.sceneCount
    : duration.defaultSceneCount;

  if (requestedSceneCount < 1 || requestedSceneCount > 40) {
    throw new Error("Scene count must be between 1 and 40.");
  }

  return {
    productionMode,
    durationPreset,
    durationLabel: duration.label,
    targetDurationMinSeconds: duration.minSeconds,
    targetDurationMaxSeconds: duration.maxSeconds,
    sceneCount: requestedSceneCount
  };
}
