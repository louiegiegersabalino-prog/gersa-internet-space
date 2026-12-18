export const VIDEO_STUDIO_STORAGE_VERSION = 1;

export function createStoryboardScene(index = 0) {
  return {
    id: `scene-${Date.now().toString(36)}-${index}-${Math.random().toString(36).slice(2, 7)}`,
    title: `Scene ${index + 1}`,
    durationSeconds: 8,
    action: "",
    camera: "Cinematic medium shot",
    visualPrompt: "",
    audioNotes: "",
    referenceImages: []
  };
}

export function normalizeStoryboard(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 40).map((scene, index) => ({
    id: typeof scene?.id === "string" ? scene.id : `scene-restored-${index}`,
    title: typeof scene?.title === "string" ? scene.title.slice(0, 120) : `Scene ${index + 1}`,
    durationSeconds: Number.isInteger(scene?.durationSeconds)
      ? Math.min(600, Math.max(1, scene.durationSeconds))
      : 8,
    action: typeof scene?.action === "string" ? scene.action.slice(0, 3000) : "",
    camera: typeof scene?.camera === "string" ? scene.camera.slice(0, 240) : "Cinematic medium shot",
    visualPrompt: typeof scene?.visualPrompt === "string" ? scene.visualPrompt.slice(0, 3000) : "",
    audioNotes: typeof scene?.audioNotes === "string" ? scene.audioNotes.slice(0, 1500) : "",
    referenceImages: Array.isArray(scene?.referenceImages)
      ? scene.referenceImages.filter(value => typeof value === "string" && value.trim()).slice(0, 10).map(value => value.trim().slice(0, 512))
      : []
  }));
}

export function buildStoryboardDocument({ title, idea, scenes, settings, provider }) {
  const safeScenes = normalizeStoryboard(scenes);
  const totalSeconds = safeScenes.reduce((total, scene) => total + scene.durationSeconds, 0);
  const lines = [
    `GERSA VIDEO STUDIO — PRODUCTION PLAN`,
    `Project: ${String(title || "Untitled video project").trim()}`,
    `Provider handoff target: ${provider || "Manual provider selection"}`,
    `Creative brief: ${String(idea || "Not provided").trim()}`,
    "",
    "OUTPUT SETTINGS (targets only; no video rendered by this document)",
    `Visual style: ${settings?.style || "Cinematic realistic"}`,
    `Aspect ratio: ${settings?.aspectRatio || "16:9"}`,
    `Resolution: ${settings?.resolution || "1080p"}`,
    `Frame rate: ${settings?.frameRate || "30 fps"}`,
    `Container: ${settings?.format || "MP4"}`,
    `Planned duration: ${totalSeconds} seconds`,
    `Scene count: ${safeScenes.length}`,
    "",
    "STORYBOARD"
  ];
  safeScenes.forEach((scene, index) => {
    lines.push(
      "",
      `SCENE ${index + 1}: ${scene.title}`,
      `Duration: ${scene.durationSeconds} seconds`,
      `Camera: ${scene.camera || "Not specified"}`,
      `Action: ${scene.action || "Not specified"}`,
      `Visual prompt: ${scene.visualPrompt || "Not specified"}`,
      `Audio notes: ${scene.audioNotes || "Not specified"}`,
      `Reference image storage paths: ${scene.referenceImages.length ? scene.referenceImages.join("; ") : "None attached"}`
    );
  });
  lines.push(
    "",
    "LIMITATION: This is a storyboard/production brief, not a rendered video. Generate scenes with a supported provider and assemble/export only when a compatible editor/rendering engine is connected."
  );
  return lines.join("\n");
}

export function moveStoryboardScene(scenes, index, direction) {
  const nextIndex = index + direction;
  if (!Array.isArray(scenes) || index < 0 || index >= scenes.length || nextIndex < 0 || nextIndex >= scenes.length) {
    return Array.isArray(scenes) ? [...scenes] : [];
  }
  const next = [...scenes];
  [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
  return next;
}
