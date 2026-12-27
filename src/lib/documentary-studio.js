export const DOCUMENTARY_STUDIO_SCHEMA_VERSION = 1;

export const DOCUMENTARY_STUDIO_LIMITS = Object.freeze({
  maxScenes: 40,
  maxSceneSeconds: 180,
  maxTotalSeconds: 1800,
  maxSources: 100,
  maxClaims: 200,
  maxAssetsPerScene: 8,
  maxTextLength: 5000
});

export const DOCUMENTARY_STYLES = Object.freeze([
  "documentary-slate",
  "studio-charcoal",
  "blueprint-paper",
  "night-tech"
]);

const ASPECT_RATIOS = new Set(["16:9", "9:16", "1:1"]);
const FRAME_RATES = new Set([24, 30]);
const CLAIM_STATUSES = new Set(["unreviewed", "verified", "disputed"]);
const ASSET_ROLES = new Set(["image", "video", "audio"]);
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;
const ASSET_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const TOP_LEVEL_KEYS = new Set(["schemaVersion", "project", "production", "sources", "claims", "scenes"]);
const PROJECT_KEYS = new Set(["id", "title", "brief", "language", "audience"]);
const PRODUCTION_KEYS = new Set(["styleId", "aspectRatio", "resolution", "frameRate", "format"]);
const SOURCE_KEYS = new Set(["id", "title", "publisher", "url", "accessedAt"]);
const CLAIM_KEYS = new Set(["id", "text", "sourceIds", "status"]);
const SCENE_KEYS = new Set(["id", "durationSeconds", "narrationText", "visualDescription", "camera", "captionText", "assetRefs", "claimIds"]);
const CAMERA_KEYS = new Set(["shot", "movement"]);
const ASSET_KEYS = new Set(["assetId", "role"]);

function isPlainObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function addIssue(issues, path, code) {
  issues.push({ path, code });
}

function checkKeys(value, allowed, path, issues) {
  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) addIssue(issues, path ? path + "." + key : key, "UNSUPPORTED_FIELD");
  }
}

function checkText(value, path, issues, { required = false, max = DOCUMENTARY_STUDIO_LIMITS.maxTextLength } = {}) {
  if (typeof value !== "string") {
    if (required || value !== undefined) addIssue(issues, path, "INVALID_TEXT");
    return;
  }
  if (required && !value.trim()) addIssue(issues, path, "REQUIRED");
  if (value.length > max) addIssue(issues, path, "TEXT_TOO_LONG");
}

function checkId(value, path, issues) {
  if (typeof value !== "string" || !ID_PATTERN.test(value)) addIssue(issues, path, "INVALID_ID");
}

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Strictly validates a Documentary Studio storyboard.
 * Returns a normalized copy on success and structured issues on failure.
 * This is input validation only; it does not establish ownership, approvals,
 * asset rights, source accuracy, or permission to render.
 */
export function validateDocumentaryStoryboard(input) {
  const issues = [];
  if (!isPlainObject(input)) {
    return { ok: false, errors: [{ path: "", code: "INVALID_OBJECT" }] };
  }

  checkKeys(input, TOP_LEVEL_KEYS, "", issues);
  if (input.schemaVersion !== DOCUMENTARY_STUDIO_SCHEMA_VERSION) {
    addIssue(issues, "schemaVersion", "UNSUPPORTED_SCHEMA_VERSION");
  }

  const project = input.project;
  if (!isPlainObject(project)) {
    addIssue(issues, "project", "INVALID_OBJECT");
  } else {
    checkKeys(project, PROJECT_KEYS, "project", issues);
    if (project.id !== undefined) checkId(project.id, "project.id", issues);
    checkText(project.title, "project.title", issues, { required: true, max: 120 });
    checkText(project.brief, "project.brief", issues, { required: true, max: 5000 });
    checkText(project.language, "project.language", issues, { required: true, max: 40 });
    checkText(project.audience, "project.audience", issues, { max: 160 });
  }

  const production = input.production;
  if (!isPlainObject(production)) {
    addIssue(issues, "production", "INVALID_OBJECT");
  } else {
    checkKeys(production, PRODUCTION_KEYS, "production", issues);
    if (!DOCUMENTARY_STYLES.includes(production.styleId)) addIssue(issues, "production.styleId", "UNSUPPORTED_STYLE");
    if (!ASPECT_RATIOS.has(production.aspectRatio)) addIssue(issues, "production.aspectRatio", "UNSUPPORTED_ASPECT_RATIO");
    if (production.resolution !== "720p") addIssue(issues, "production.resolution", "UNSUPPORTED_RESOLUTION");
    if (!FRAME_RATES.has(production.frameRate)) addIssue(issues, "production.frameRate", "UNSUPPORTED_FRAME_RATE");
    if (production.format !== "mp4") addIssue(issues, "production.format", "UNSUPPORTED_FORMAT");
  }

  const sources = Array.isArray(input.sources) ? input.sources : [];
  if (!Array.isArray(input.sources)) addIssue(issues, "sources", "INVALID_ARRAY");
  if (sources.length > DOCUMENTARY_STUDIO_LIMITS.maxSources) addIssue(issues, "sources", "TOO_MANY_SOURCES");
  const sourceIds = new Set();
  sources.forEach((source, index) => {
    const path = "sources[" + index + "]";
    if (!isPlainObject(source)) {
      addIssue(issues, path, "INVALID_OBJECT");
      return;
    }
    checkKeys(source, SOURCE_KEYS, path, issues);
    checkId(source.id, path + ".id", issues);
    if (sourceIds.has(source.id)) addIssue(issues, path + ".id", "DUPLICATE_ID");
    sourceIds.add(source.id);
    checkText(source.title, path + ".title", issues, { required: true, max: 240 });
    checkText(source.publisher, path + ".publisher", issues, { max: 160 });
    checkText(source.url, path + ".url", issues, { required: true, max: 2048 });
    if (typeof source.url === "string") {
      try {
        if (new URL(source.url).protocol !== "https:") addIssue(issues, path + ".url", "HTTPS_REQUIRED");
      } catch {
        addIssue(issues, path + ".url", "INVALID_URL");
      }
    }
    if (source.accessedAt !== undefined && source.accessedAt !== null &&
        (typeof source.accessedAt !== "string" || Number.isNaN(Date.parse(source.accessedAt)))) {
      addIssue(issues, path + ".accessedAt", "INVALID_DATE");
    }
  });

  const claims = Array.isArray(input.claims) ? input.claims : [];
  if (!Array.isArray(input.claims)) addIssue(issues, "claims", "INVALID_ARRAY");
  if (claims.length > DOCUMENTARY_STUDIO_LIMITS.maxClaims) addIssue(issues, "claims", "TOO_MANY_CLAIMS");
  const claimIds = new Set();
  claims.forEach((claim, index) => {
    const path = "claims[" + index + "]";
    if (!isPlainObject(claim)) {
      addIssue(issues, path, "INVALID_OBJECT");
      return;
    }
    checkKeys(claim, CLAIM_KEYS, path, issues);
    checkId(claim.id, path + ".id", issues);
    if (claimIds.has(claim.id)) addIssue(issues, path + ".id", "DUPLICATE_ID");
    claimIds.add(claim.id);
    checkText(claim.text, path + ".text", issues, { required: true, max: 1000 });
    if (!Array.isArray(claim.sourceIds) || claim.sourceIds.length === 0) {
      addIssue(issues, path + ".sourceIds", "SOURCE_REQUIRED");
    } else {
      for (const sourceId of claim.sourceIds) {
        if (typeof sourceId !== "string" || !sourceIds.has(sourceId)) {
          addIssue(issues, path + ".sourceIds", "UNKNOWN_SOURCE");
        }
      }
    }
    if (!CLAIM_STATUSES.has(claim.status)) addIssue(issues, path + ".status", "INVALID_CLAIM_STATUS");
  });

  const scenes = Array.isArray(input.scenes) ? input.scenes : [];
  if (!Array.isArray(input.scenes)) addIssue(issues, "scenes", "INVALID_ARRAY");
  if (scenes.length === 0) addIssue(issues, "scenes", "AT_LEAST_ONE_SCENE_REQUIRED");
  if (scenes.length > DOCUMENTARY_STUDIO_LIMITS.maxScenes) addIssue(issues, "scenes", "TOO_MANY_SCENES");
  let totalSeconds = 0;
  const sceneIds = new Set();
  scenes.forEach((scene, index) => {
    const path = "scenes[" + index + "]";
    if (!isPlainObject(scene)) {
      addIssue(issues, path, "INVALID_OBJECT");
      return;
    }
    checkKeys(scene, SCENE_KEYS, path, issues);
    checkId(scene.id, path + ".id", issues);
    if (sceneIds.has(scene.id)) addIssue(issues, path + ".id", "DUPLICATE_ID");
    sceneIds.add(scene.id);
    if (!Number.isInteger(scene.durationSeconds) ||
        scene.durationSeconds < 1 ||
        scene.durationSeconds > DOCUMENTARY_STUDIO_LIMITS.maxSceneSeconds) {
      addIssue(issues, path + ".durationSeconds", "INVALID_DURATION");
    } else {
      totalSeconds += scene.durationSeconds;
    }
    checkText(scene.narrationText, path + ".narrationText", issues, { max: 3000 });
    checkText(scene.visualDescription, path + ".visualDescription", issues, { required: true, max: 3000 });
    checkText(scene.captionText, path + ".captionText", issues, { max: 1000 });
    if (!isPlainObject(scene.camera)) {
      addIssue(issues, path + ".camera", "INVALID_OBJECT");
    } else {
      checkKeys(scene.camera, CAMERA_KEYS, path + ".camera", issues);
      checkText(scene.camera.shot, path + ".camera.shot", issues, { required: true, max: 120 });
      checkText(scene.camera.movement, path + ".camera.movement", issues, { max: 120 });
    }
    if (!Array.isArray(scene.assetRefs)) {
      addIssue(issues, path + ".assetRefs", "INVALID_ARRAY");
    } else {
      if (scene.assetRefs.length > DOCUMENTARY_STUDIO_LIMITS.maxAssetsPerScene) {
        addIssue(issues, path + ".assetRefs", "TOO_MANY_ASSETS");
      }
      scene.assetRefs.forEach((asset, assetIndex) => {
        const assetPath = path + ".assetRefs[" + assetIndex + "]";
        if (!isPlainObject(asset)) {
          addIssue(issues, assetPath, "INVALID_OBJECT");
          return;
        }
        checkKeys(asset, ASSET_KEYS, assetPath, issues);
        if (typeof asset.assetId !== "string" || !ASSET_ID_PATTERN.test(asset.assetId)) {
          addIssue(issues, assetPath + ".assetId", "INVALID_ASSET_ID");
        }
        if (!ASSET_ROLES.has(asset.role)) addIssue(issues, assetPath + ".role", "INVALID_ASSET_ROLE");
      });
    }
    if (!Array.isArray(scene.claimIds)) {
      addIssue(issues, path + ".claimIds", "INVALID_ARRAY");
    } else {
      for (const claimId of scene.claimIds) {
        if (typeof claimId !== "string" || !claims.some(claim => claim?.id === claimId)) {
          addIssue(issues, path + ".claimIds", "UNKNOWN_CLAIM");
        }
      }
    }
  });
  if (totalSeconds > DOCUMENTARY_STUDIO_LIMITS.maxTotalSeconds) {
    addIssue(issues, "scenes", "TOTAL_DURATION_EXCEEDED");
  }

  if (issues.length) return { ok: false, errors: issues };

  const value = {
    schemaVersion: DOCUMENTARY_STUDIO_SCHEMA_VERSION,
    project: {
      ...(project.id ? { id: project.id } : {}),
      title: normalizeText(project.title),
      brief: normalizeText(project.brief),
      language: normalizeText(project.language),
      audience: normalizeText(project.audience)
    },
    production: {
      styleId: production.styleId,
      aspectRatio: production.aspectRatio,
      resolution: production.resolution,
      frameRate: production.frameRate,
      format: production.format
    },
    sources: sources.map(source => ({
      id: source.id,
      title: normalizeText(source.title),
      publisher: normalizeText(source.publisher),
      url: source.url.trim(),
      ...(source.accessedAt ? { accessedAt: source.accessedAt } : {})
    })),
    claims: claims.map(claim => ({
      id: claim.id,
      text: normalizeText(claim.text),
      sourceIds: [...claim.sourceIds],
      status: claim.status
    })),
    scenes: scenes.map(scene => ({
      id: scene.id,
      durationSeconds: scene.durationSeconds,
      narrationText: normalizeText(scene.narrationText),
      visualDescription: normalizeText(scene.visualDescription),
      camera: {
        shot: normalizeText(scene.camera.shot),
        movement: normalizeText(scene.camera.movement)
      },
      captionText: normalizeText(scene.captionText),
      assetRefs: scene.assetRefs.map(asset => ({ assetId: asset.assetId, role: asset.role })),
      claimIds: [...scene.claimIds]
    }))
  };

  return { ok: true, value, totalSeconds };
}

function canonicalValue(value) {
  if (Array.isArray(value)) return value.map(canonicalValue);
  if (!isPlainObject(value)) return value;
  return Object.keys(value).sort().reduce((result, key) => {
    if (value[key] !== undefined) result[key] = canonicalValue(value[key]);
    return result;
  }, {});
}

/**
 * Stable JSON representation for server-side hashing.
 * Hash the validated value together with renderer, font, dependency and asset
 * manifest hashes; this string alone is not a complete render identity.
 */
export function canonicalizeDocumentaryStoryboard(validatedStoryboard) {
  return JSON.stringify(canonicalValue(validatedStoryboard));
}
