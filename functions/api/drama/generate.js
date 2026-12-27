import { runEngine } from "../../_lib/engines/index.js";
import { createOneBrain } from "../../_lib/one-brain/core.js";
import { createCapabilityRegistry } from "../../_lib/one-brain/capability-registry.js";
import {
  buildDramaGenerationMessage,
  buildDramaSceneRecoveryMessage,
  normalizeDramaPackage,
  normalizeDramaPackageWithRecoveredScenes
} from "../../_lib/drama-creator.js";
import { normalizeDramaProductionProfile } from "../../_lib/drama-production-profile.js";
import { enforceUsageLimit } from "../_lib/usage-limit.js";
import { getSupabaseConfig, SUPABASE_CONFIGURATION_ERROR } from "../_lib/supabase-config.js";
import { resolveChatProvider } from "../_lib/provider-policy.js";

const MAX_DRAMA_PROMPT_LENGTH = 10000;
const MAX_DRAMA_LANGUAGE_LENGTH = 100;
const MAX_DRAMA_VISUAL_STYLE_LENGTH = 160;

function jsonError(message, status, diagnostic, headers = {}) {
  return Response.json({
    error: message,
    ...(diagnostic ? { diagnostic } : {})
  }, { status, headers });
}

function isProviderRateLimitError(error) {
  return error?.statusCode === 429 ||
    /(?:RATE_LIMIT|TOO_MANY_REQUESTS|HTTP_429|GROQ_HTTP_429)/i.test(error?.code || "") ||
    /(?:HTTP|status) 429\b/i.test(error?.message || "");
}

async function supabaseRequest(url, token, anonKey, options = {}) {
  return fetch(url, {
    ...options,
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
}

async function insertRows({ supabaseUrl, token, anonKey, table, rows }) {
  const response = await supabaseRequest(
    `${supabaseUrl}/rest/v1/${table}`,
    token,
    anonKey,
    {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(rows)
    }
  );

  if (!response.ok) {
    let databaseCode = "";
    try {
      const detail = await response.json();
      if (typeof detail?.code === "string" && /^[A-Z0-9_]{1,32}$/.test(detail.code)) {
        databaseCode = detail.code;
      }
    } catch {
      // Do not log or return raw database response bodies.
    }
    const error = new Error("Drama project persistence failed.");
    error.code = databaseCode || `SUPABASE_HTTP_${response.status}`;
    throw error;
  }

  return response.json();
}

export async function onRequestPost({ request, env }) {
  let supabaseUrl = "";
  let anonKey = "";
  let token = "";
  let userId = "";
  let projectId = "";
  let failureStage = "configuration";

  try {
    const supabaseConfig = getSupabaseConfig(env);
    if (supabaseConfig.errorCode) {
      console.error("[GERSA CONFIG ERROR]", { code: supabaseConfig.errorCode, route: "drama" });
      return jsonError(SUPABASE_CONFIGURATION_ERROR, 503);
    }
    supabaseUrl = supabaseConfig.supabaseUrl;
    anonKey = supabaseConfig.anonKey;

    failureStage = "session_verification";
    const authHeader = request.headers.get("Authorization") || "";
    token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
      return jsonError("Please sign in to create a GERSA drama.", 401);
    }

    const authResponse = await supabaseRequest(
      `${supabaseUrl}/auth/v1/user`,
      token,
      anonKey
    );
    if (!authResponse.ok) {
      return jsonError("Your session is invalid. Please sign in again.", 401);
    }

    const user = await authResponse.json();
    userId = user?.id || "";
    if (!userId) {
      return jsonError("Unable to verify your GERSA member account.", 401);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return jsonError("Invalid request body.", 400);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonError("Invalid request data.", 400);
    }

    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    if (!prompt) {
      return jsonError("Please describe the drama you want to create.", 400);
    }
    if (prompt.length > MAX_DRAMA_PROMPT_LENGTH) {
      return jsonError(`Drama request must be ${MAX_DRAMA_PROMPT_LENGTH.toLocaleString()} characters or fewer.`, 400);
    }

    const providerSelection = resolveChatProvider({
      requestedProvider: body.provider,
      defaultProvider: env.DEFAULT_AI_PROVIDER || "gemini"
    });
    if (!providerSelection.ok) {
      const invalidRequest = providerSelection.reason === "invalid_request";
      const unsafeDefault = providerSelection.reason === "unsafe_server_default";
      return jsonError(
        invalidRequest
          ? "Invalid AI provider."
          : unsafeDefault
            ? "GERSA AI provider configuration is unavailable. Please contact support."
            : "This AI provider is not enabled for GERSA members.",
        invalidRequest ? 400 : unsafeDefault ? 503 : 403
      );
    }
    const provider = providerSelection.provider;

    if (body.language !== undefined && body.language !== null && typeof body.language !== "string") {
      return jsonError("Invalid drama language.", 400);
    }
    if (body.visualStyle !== undefined && body.visualStyle !== null && typeof body.visualStyle !== "string") {
      return jsonError("Invalid visual style.", 400);
    }

    const language = typeof body.language === "string" ? body.language.trim() : "";
    const visualStyle = typeof body.visualStyle === "string" ? body.visualStyle.trim() : "";
    if (language.length > MAX_DRAMA_LANGUAGE_LENGTH) {
      return jsonError(`Drama language must be ${MAX_DRAMA_LANGUAGE_LENGTH} characters or fewer.`, 400);
    }
    if (visualStyle.length > MAX_DRAMA_VISUAL_STYLE_LENGTH) {
      return jsonError(`Visual style must be ${MAX_DRAMA_VISUAL_STYLE_LENGTH} characters or fewer.`, 400);
    }
    let productionProfile;
    try {
      productionProfile = normalizeDramaProductionProfile({
        productionMode: body.productionMode,
        durationPreset: body.durationPreset,
        sceneCount: body.sceneCount
      });
    } catch (profileError) {
      return jsonError(profileError.message || "Invalid drama production settings.", 400);
    }

    const executeDramaGeneration = async ({ message, context }) => {
      failureStage = "provider_execution";
      const engineResult = await runEngine({
        provider: context.provider,
        message: buildDramaGenerationMessage({
          prompt: message,
          language: context.language,
          visualStyle: context.visualStyle,
          sceneCount: context.productionProfile.sceneCount,
          productionProfile: context.productionProfile
        }),
        env: context.env,
        jsonMode: true
      });

      failureStage = "response_normalization";
      let drama;
      try {
        drama = normalizeDramaPackage(engineResult.reply, context.productionProfile);
      } catch (normalizationError) {
        if (normalizationError?.code !== "DRAMA_MISSING_SCENES") throw normalizationError;

        // Recover only the missing scene list instead of regenerating the entire
        // project. This keeps the original story and character identities stable.
        const recoveryMessage = buildDramaSceneRecoveryMessage(engineResult.reply, context.productionProfile);
        if (!recoveryMessage) throw normalizationError;

        failureStage = "provider_recovery";
        const recoveryResult = await runEngine({
          provider: engineResult.provider || context.provider,
          message: recoveryMessage,
          env: context.env,
          jsonMode: true
        });
        drama = normalizeDramaPackageWithRecoveredScenes(
          engineResult.reply,
          recoveryResult.reply,
          context.productionProfile
        );
      }

      return { drama, provider: engineResult.provider || context.provider };
    };

    const brain = createOneBrain({
      understand: async () => ({
        primary_intent: "drama_creation",
        original_input: "",
        needs_user_clarification: false,
        clarification: { required: false },
        risk: { human_review_required: false, reversible: true },
        authority: { authorization_required: false }
      }),
      capabilities: createCapabilityRegistry([
        { id: "drama_generation", execute: executeDramaGeneration }
      ])
    });

    // One Brain selects the specialized Drama capability first. Quota is
    // checked before the capability is allowed to contact the provider.
    failureStage = "one_brain_preparation";
    const prepared = await brain.prepare({
      message: prompt,
      context: { provider, env, language, visualStyle, productionProfile }
    });
    if (prepared.kind !== "prepared") {
      const error = new Error(prepared.result?.reason || "Drama capability is unavailable.");
      error.code = "DRAMA_ONE_BRAIN_ROUTE_FAILED";
      throw error;
    }

    failureStage = "quota_check";
    const limitResponse = await enforceUsageLimit({
      supabaseUrl,
      token,
      anonKey,
      action: "drama"
    });
    if (limitResponse) return limitResponse;

    failureStage = "one_brain_execution";
    const brainResult = await prepared.execute();
    if (brainResult.status !== "completed" || !brainResult.output?.drama) {
      const error = new Error("One Brain could not complete the Drama capability.");
      error.code = "DRAMA_ONE_BRAIN_EXECUTION_FAILED";
      throw error;
    }
    const drama = brainResult.output.drama;
    const generatedProvider = brainResult.output.provider;

    failureStage = "save_project";
    const [project] = await insertRows({
      supabaseUrl, token, anonKey,
      table: "drama_projects",
      rows: [{ ...drama.project, user_id: userId }]
    });
    projectId = project?.id || "";
    if (!projectId) {
      throw new Error("GERSA could not confirm the saved drama project.");
    }

    failureStage = "save_episode";
    const [episode] = await insertRows({
      supabaseUrl, token, anonKey,
      table: "drama_episodes",
      rows: [{ ...drama.episode, project_id: projectId, user_id: userId }]
    });

    failureStage = "save_characters";
    const savedCharacters = await insertRows({
      supabaseUrl, token, anonKey,
      table: "drama_characters",
      rows: drama.characters.map(character => ({
        ...character,
        project_id: projectId,
        user_id: userId
      }))
    });

    failureStage = "save_scenes";
    const savedScenes = await insertRows({
      supabaseUrl, token, anonKey,
      table: "drama_scenes",
      rows: drama.scenes.map(scene => ({
        ...scene,
        project_id: projectId,
        episode_id: episode.id,
        user_id: userId
      }))
    });

    return Response.json({
      success: true,
      project: { id: project.id, ...drama.project },
      episode: { id: episode.id, ...drama.episode },
      characters: savedCharacters,
      scenes: savedScenes,
      provider: generatedProvider
    }, { status: 201 });
  } catch (error) {
    const diagnosticCodeByStage = {
      configuration: "DRAMA_CONFIG_FAILED",
      session_verification: "DRAMA_SESSION_FAILED",
      provider_execution: "DRAMA_PROVIDER_FAILED",
      one_brain_preparation: "DRAMA_ONE_BRAIN_PREPARATION_FAILED",
      one_brain_execution: "DRAMA_ONE_BRAIN_EXECUTION_FAILED",
      quota_check: "DRAMA_QUOTA_CHECK_FAILED",
      provider_recovery: "DRAMA_PROVIDER_RECOVERY_FAILED",
      response_normalization: "DRAMA_RESPONSE_INVALID",
      save_project: "DRAMA_SAVE_PROJECT_FAILED",
      save_episode: "DRAMA_SAVE_EPISODE_FAILED",
      save_characters: "DRAMA_SAVE_CHARACTERS_FAILED",
      save_scenes: "DRAMA_SAVE_SCENES_FAILED"
    };
    const providerRateLimited = isProviderRateLimitError(error);
    const retryAfterSeconds = Number.isInteger(error?.retryAfterSeconds) && error.retryAfterSeconds > 0
      ? Math.min(3600, error.retryAfterSeconds)
      : null;
    const diagnostic = {
      stage: failureStage,
      code: providerRateLimited ? "DRAMA_PROVIDER_RATE_LIMITED" : diagnosticCodeByStage[failureStage] || "DRAMA_INTERNAL_ERROR",
      ...(typeof error?.code === "string" && /^[A-Z0-9_]{1,32}$/.test(error.code)
        ? { detailCode: error.code }
        : {}),
      ...(retryAfterSeconds ? { retryAfterSeconds } : {})
    };

    // Remove a partially-created project and its children if a later insert fails.
    // Report whether rollback completed so the member knows if manual review may be needed.
    let cleanupFailed = false;
    if (projectId && supabaseUrl && token && userId) {
      try {
        const cleanupResponse = await supabaseRequest(
          `${supabaseUrl}/rest/v1/drama_projects?id=eq.${encodeURIComponent(projectId)}&user_id=eq.${encodeURIComponent(userId)}`,
          token,
          anonKey,
          { method: "DELETE" }
        );
        if (!cleanupResponse.ok) cleanupFailed = true;
      } catch {
        cleanupFailed = true;
      }
      diagnostic.cleanupStatus = cleanupFailed ? "failed" : "completed";
    }

    // Log only safe diagnostic metadata. Never log prompts, model output, tokens, or raw provider/database errors.
    console.error("[GERSA DRAMA GENERATION ERROR]", diagnostic);
    if (cleanupFailed) {
      console.error("[GERSA DRAMA CLEANUP ERROR]", { code: "DRAMA_PARTIAL_SAVE_CLEANUP_FAILED" });
    }

    if (providerRateLimited) {
      return jsonError(
        "The selected AI provider is temporarily rate-limited. Please wait before trying again. No drama project was saved.",
        429,
        diagnostic,
        retryAfterSeconds ? { "Retry-After": String(retryAfterSeconds) } : {}
      );
    }

    return jsonError(
      cleanupFailed
        ? "GERSA could not finish saving the drama, and automatic cleanup was unsuccessful. Check your Saved Projects before retrying to avoid duplicates."
        : "GERSA could not complete the drama project. Please try again.",
      502,
      diagnostic
    );
  }
}
