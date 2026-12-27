import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown, ArrowUp, Check, Clipboard, Download, ExternalLink, Film,
  FolderOpen, Info, Plus, RotateCcw, Sparkles, Star, Trash2
} from "lucide-react";
import {
  buildStoryboardDocument,
  createStoryboardScene,
  moveStoryboardScene,
  normalizeStoryboard
} from "../lib/video-studio.js";
import "./MetaVideoGenerator.css";

const PROVIDERS = {
  googleFlow: {
    name: "Google Flow",
    url: "https://labs.google/fx/tools/flow",
    tier: "Free daily + paid plans",
    note: "Free daily credits are available to eligible non-subscribers; paid Google AI plans offer larger allowances. Model, credit cost and peak-hour access can change."
  },
  googleVids: {
    name: "Google Vids",
    url: "https://vids.new/",
    tier: "Temporary free offer",
    note: "Up to 25 AI videos through January 31, 2027 under the published offer. Account eligibility and terms apply; not a GERSA API."
  },
  krea: {
    name: "Krea",
    url: "https://www.krea.ai/",
    tier: "Free daily + paid plans",
    note: "Free daily units and paid plans; video model access and unit costs vary by model and plan. Check current pricing before generating."
  },
  pixverse: {
    name: "PixVerse",
    url: "https://app.pixverse.ai/",
    tier: "Free daily + paid plans",
    note: "Free daily credits are listed for eligible accounts; paid subscriptions/top-ups may offer more. Credit cost, model and watermark vary."
  },
  firefly: {
    name: "Adobe Firefly",
    url: "https://firefly.adobe.com/",
    tier: "Limited free + paid plans",
    note: "Limited free generative credits; paid Firefly plans provide additional credits and video features. Check current regional plan and credit usage."
  },
  kling: {
    name: "Kling AI",
    url: "https://kling.ai/",
    tier: "Limited free + paid plans",
    note: "Free credits depend on account eligibility; paid plans/top-ups expand usage. Current model family includes Kling 4.5; check official account pricing."
  },
  runway: {
    name: "Runway",
    url: "https://runway.com/",
    tier: "One-time free + paid plans",
    note: "Free tier has limited one-time credits; paid plans add recurring credits. Current flagship includes Gen-4.5; Runway API also exposes partner models. API pricing is separate."
  },
  wan: {
    name: "Wan / WanGP (Local)",
    url: "https://github.com/Wan-Video/Wan2.2",
    tier: "Open-source / self-hosted",
    note: "Run open models on your own compatible GPU. No per-video provider fee, but hardware, electricity and setup are required. Newer Wan model availability must be verified."
  },
  veo: {
    name: "Google Veo 3.1",
    url: "https://ai.google.dev/gemini-api/docs/video",
    tier: "Paid API / eligible plan access",
    note: "Google's current Veo generation family supports video with optional native audio. API is usage-priced; verify current model, region and price before enabling."
  },
  seedance: {
    name: "ByteDance Seedance 2.5",
    url: "https://www.volcengine.com/product/ark",
    tier: "Paid API / platform plans",
    note: "Latest Seedance 2.5 family supports cinematic video with references and audio options through supported platforms. Pricing and regional availability vary."
  },
  minimax: {
    name: "MiniMax H3 / Hailuo",
    url: "https://www.minimax.io/",
    tier: "Paid plans + API",
    note: "Hailuo / MiniMax H3 video generation with multimodal references; API and app pricing differ. Check current duration, resolution and audio rates."
  },
  grok: {
    name: "Grok Imagine Video 1.5",
    url: "https://grok.com/",
    tier: "Paid subscription / API",
    note: "xAI video generation options include Imagine Video 1.5 and Lite; availability and subscription/API usage limits differ. Verify current account pricing."
  },
  luma: {
    name: "Luma Dream Machine",
    url: "https://lumalabs.ai/dream-machine",
    tier: "Paid plans + limited trial if offered",
    note: "Ray video models and editing tools; plan credits and model access vary. Check current pricing, generation limits and commercial-use terms."
  },
  heygen: {
    name: "HeyGen",
    url: "https://www.heygen.com/",
    tier: "Limited free + paid plans",
    note: "Best suited to avatar, presenter, translation and marketing videos rather than cinematic scene generation. Paid plans expand video minutes and features."
  },
  synthesia: {
    name: "Synthesia",
    url: "https://www.synthesia.io/",
    tier: "Limited free + paid plans",
    note: "AI presenter and business video platform; free access is limited and paid plans add minutes, avatars and team features."
  },
  gersa: {
    name: "GERSA Native (planned)",
    url: null,
    tier: "Future GERSA service",
    note: "Future in-site rendering target. No native video-generation engine is connected yet."
  }
};
const STYLE_OPTIONS = ["Cinematic realistic", "Hollywood action", "Sci-fi", "Fantasy", "Anime", "3D animation", "Documentary", "Product commercial"];
const STORAGE_KEY = "gersa.video-studio.draft.v1";
const SCORE_KEY = "gersa.media-test-lab.v1";
const USAGE_KEY = "gersa.video-usage.v1";
const MAX_SCENES = 40;
const SCORE_FIELDS = [
  ["prompt", "Prompt accuracy"],
  ["quality", "Visual quality"],
  ["consistency", "Subject consistency"],
  ["motion", "Motion / details"],
  ["speed", "Generation speed"]
];

function readJson(key, fallback) {
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || "null");
    return value && typeof value === "object" ? value : fallback;
  } catch {
    return fallback;
  }
}

function readDraft(userId) {
  const saved = readJson(`${STORAGE_KEY}:${userId || "local"}`, {});
  return {
    title: typeof saved.title === "string" ? saved.title.slice(0, 120) : "",
    idea: typeof saved.idea === "string" ? saved.idea.slice(0, 5000) : "",
    style: STYLE_OPTIONS.includes(saved.style) ? saved.style : STYLE_OPTIONS[0],
    aspectRatio: ["16:9", "9:16", "1:1"].includes(saved.aspectRatio) ? saved.aspectRatio : "16:9",
    resolution: ["720p", "1080p", "4K"].includes(saved.resolution) ? saved.resolution : "1080p",
    frameRate: ["24 fps", "30 fps", "60 fps"].includes(saved.frameRate) ? saved.frameRate : "30 fps",
    format: ["MP4", "WEBM"].includes(saved.format) ? saved.format : "MP4",
    scenes: normalizeStoryboard(saved.scenes).length
      ? normalizeStoryboard(saved.scenes)
      : [createStoryboardScene(0)]
  };
}

function readUsage(userId) {
  const value = readJson(`${USAGE_KEY}:${userId || "local"}`, []);
  return Array.isArray(value) ? value.filter(item => item && typeof item === "object") : [];
}

function readScores(userId) {
  return readJson(`${SCORE_KEY}:${userId || "local"}`, {});
}

function buildImportedVideoDraft(handoff) {
  const project = handoff?.project || {};
  const details = handoff?.details || {};
  const characters = Array.isArray(details.characters) ? details.characters : [];
  const episodes = Array.isArray(details.episodes) ? details.episodes : [];
  const sourceScenes = Array.isArray(details.scenes) ? details.scenes : [];
  const characterText = characters.map(character => [
    character.name,
    character.age_range ? `Age: ${character.age_range}` : "",
    character.personality ? `Personality: ${character.personality}` : "",
    character.visual_description ? `Visual identity: ${character.visual_description}` : "",
    character.reference_image_path ? `Private reference image: ${character.reference_image_path}` : ""
  ].filter(Boolean).join(" — ")).join("\n");
  const episodeText = episodes.map(episode => [
    `Episode ${episode.episode_number || ""}: ${episode.title || "Untitled"}`,
    episode.synopsis || ""
  ].filter(Boolean).join("\n")).join("\n\n");
  const scenes = normalizeStoryboard(sourceScenes.map((scene, index) => {
    const keys = Array.isArray(scene.metadata?.character_keys) ? scene.metadata.character_keys : [];
    const linkedCharacters = characters.filter(character => keys.includes(character.character_key));
    const referenceImages = [
      ...linkedCharacters.map(character => character.reference_image_path),
      ...(Array.isArray(scene.metadata?.reference_image_paths) ? scene.metadata.reference_image_paths : []),
      ...(Array.isArray(scene.metadata?.referenceImages) ? scene.metadata.referenceImages : [])
    ].filter(value => typeof value === "string" && value.trim());
    const plan = scene.metadata?.scene_plan || {};
    const dialogue = Array.isArray(scene.dialogue)
      ? scene.dialogue.map(line => `${line.speaker || "Speaker"}: ${line.line || ""}`).join("\n")
      : "";
    return {
      id: scene.id || `imported-scene-${index + 1}`,
      title: scene.title || `Scene ${scene.scene_number || index + 1}`,
      durationSeconds: Number.isInteger(scene.duration_seconds) ? scene.duration_seconds : 8,
      action: [scene.purpose, scene.location, scene.time_of_day, scene.action].filter(Boolean).join(" · "),
      camera: [plan.shot_type, plan.camera_angle, plan.camera_movement].filter(Boolean).join(", ") || "Cinematic shot",
      visualPrompt: [scene.positive_prompt, scene.negative_prompt ? `Avoid: ${scene.negative_prompt}` : ""].filter(Boolean).join("\n"),
      audioNotes: [dialogue, ...(Array.isArray(plan.audio_cues) ? plan.audio_cues : [])].filter(Boolean).join("\n"),
      referenceImages
    };
  }));
  const styleText = String(project.visual_style || "").toLowerCase();
  const style = STYLE_OPTIONS.find(option => option.toLowerCase() === styleText)
    || STYLE_OPTIONS.find(option => styleText && option.toLowerCase().includes(styleText))
    || STYLE_OPTIONS[0];
  const idea = [
    project.premise || "",
    episodeText ? `EPISODES\n${episodeText}` : "",
    characterText ? `CHARACTER REFERENCES\n${characterText}` : ""
  ].filter(Boolean).join("\n\n").slice(0, 5000);
  return {
    title: String(project.title || "Imported GERSA story project").slice(0, 120),
    idea,
    style,
    aspectRatio: ["16:9", "9:16", "1:1"].includes(project.metadata?.production_profile?.aspectRatio)
      ? project.metadata.production_profile.aspectRatio : "16:9",
    resolution: "1080p",
    frameRate: "30 fps",
    format: "MP4",
    scenes: scenes.length ? scenes : [createStoryboardScene(0)]
  };
}

export default function MetaVideoGenerator({ userId, handoff, onOpenFiles, onSendToBrain }) {
  const [provider, setProvider] = useState("googleFlow");
  const [providerFilter, setProviderFilter] = useState("all");
  const [draft, setDraft] = useState(() => readDraft(userId));
  const [scores, setScores] = useState(() => readScores(userId));
  const [usage, setUsage] = useState(() => readUsage(userId));
  const [usageVideos, setUsageVideos] = useState("1");
  const [usageCredits, setUsageCredits] = useState("");
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");
  const [selectedScene, setSelectedScene] = useState(0);

  useEffect(() => {
    if (!handoff || handoff.source !== "story-scene-creator") return;
    const importedDraft = buildImportedVideoDraft(handoff);
    setDraft(importedDraft);
    setSelectedScene(0);
    const referenceCount = importedDraft.scenes.reduce((total, scene) => total + scene.referenceImages.length, 0);
    setNotice(`Na-import ang "${importedDraft.title}" mula sa Story & Scene Creator kasama ang ${importedDraft.scenes.length} scenes at ${referenceCount} image reference path(s). Hindi pa awtomatikong ipinapadala ang private images sa provider.`);
  }, [handoff]);

  useEffect(() => {
    try {
      window.localStorage.setItem(`${STORAGE_KEY}:${userId || "local"}`, JSON.stringify(draft));
    } catch {
      setNotice("Hindi ma-save ang local draft sa browser na ito. I-export ang production plan bilang backup.");
    }
  }, [draft, userId]);

  const updateDraft = (key, value) => setDraft(current => ({ ...current, [key]: value }));
  const updateScene = (index, key, value) => {
    setDraft(current => ({
      ...current,
      scenes: current.scenes.map((scene, sceneIndex) =>
        sceneIndex === index ? { ...scene, [key]: value } : scene
      )
    }));
  };

  const selected = draft.scenes[selectedScene] || draft.scenes[0];
  const totalSeconds = draft.scenes.reduce((total, scene) => total + scene.durationSeconds, 0);
  const productionPlan = useMemo(() => buildStoryboardDocument({
    title: draft.title,
    idea: draft.idea,
    scenes: draft.scenes,
    provider: PROVIDERS[provider].name,
    settings: {
      style: draft.style,
      aspectRatio: draft.aspectRatio,
      resolution: draft.resolution,
      frameRate: draft.frameRate,
      format: draft.format
    }
  }), [draft, provider]);

  const providerEntries = Object.entries(PROVIDERS).map(([key, item]) => {
    const tier = item.tier || "";
    const mixed = /\+|\bpaid\b/i.test(tier) && /free|limited|trial|daily/i.test(tier);
    const local = /open-source|self-hosted/i.test(tier);
    const paid = /paid|subscription|plans|API/i.test(tier) && !mixed;
    const badge = mixed ? "FREE + PAID" : local ? "FREE · LOCAL" : paid ? "PAID" : /planned/i.test(tier) ? "PLANNED" : "FREE";
    const freeAccess = !paid && !/planned/i.test(tier);
    const paidAccess = paid || mixed;
    return { key, item, badge, freeAccess, paidAccess };
  });
  const visibleProviders = providerEntries.filter(entry => providerFilter === "all" || (providerFilter === "free" && entry.freeAccess) || (providerFilter === "paid" && entry.paidAccess));
  const scoreKey = "video:" + provider;
  const totalVideosLogged = usage.reduce((sum, item) => sum + (Number(item.videos) || 0), 0);
  const totalCreditsReported = usage.reduce((sum, item) => sum + (Number(item.credits) || 0), 0);
  const totalGenerationsLogged = usage.length;
  const currentScore = scores[scoreKey] || {};

  async function copyPlan() {
    try {
      await navigator.clipboard.writeText(productionPlan);
      setCopied(true);
      setNotice("Nakopya ang buong storyboard at production plan.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setNotice("Hindi ma-access ang clipboard. I-export ang plan bilang text file.");
    }
  }

  function sendBriefToBrain() {
    if (!draft.idea.trim()) {
      setNotice("Maglagay muna ng story idea bago ipadala sa One Brain.");
      return;
    }
    const message = [
      "Create a video from this storyboard. Refine it into a coherent, ready-to-paste video-generation prompt. Preserve scene order, character identity, visual continuity, and the creative brief. Return the prompt and concise suggested settings. Do not claim to render or export the video.",
      productionPlan
    ].join("\n\n");
    onSendToBrain?.(message);
    setNotice("Nailagay ang storyboard brief sa GERSA AI chat composer. Pindutin ang Send para iproseso ng One Brain.");
  }

  function exportPlan() {
    const blob = new Blob([productionPlan], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = (draft.title.trim() || "gersa-video-production-plan")
      .replace(/[^a-z0-9-_]+/gi, "-").slice(0, 70) + ".txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("Na-export ang storyboard production plan. Hindi ito rendered video.");
  }

  function addScene() {
    if (draft.scenes.length >= MAX_SCENES) {
      setNotice(`Hanggang ${MAX_SCENES} scenes muna sa storyboard na ito.`);
      return;
    }
    const nextIndex = draft.scenes.length;
    updateDraft("scenes", [...draft.scenes, createStoryboardScene(nextIndex)]);
    setSelectedScene(nextIndex);
    setNotice("");
  }

  function removeScene(index) {
    if (draft.scenes.length <= 1) {
      setNotice("Kailangan may kahit isang scene sa storyboard.");
      return;
    }
    const next = draft.scenes.filter((_, sceneIndex) => sceneIndex !== index);
    updateDraft("scenes", next);
    setSelectedScene(Math.min(index, next.length - 1));
  }

  function moveScene(index, direction) {
    const next = moveStoryboardScene(draft.scenes, index, direction);
    updateDraft("scenes", next);
    setSelectedScene(index + direction);
  }

  function updateScore(field, value) {
    const next = { ...scores, [scoreKey]: { ...currentScore, [field]: Number(value) } };
    setScores(next);
    try { window.localStorage.setItem(`${SCORE_KEY}:${userId || "local"}`, JSON.stringify(next)); }
    catch { setNotice("Hindi ma-save ang score sa browser na ito."); }
  }

  function recordGeneration() {
    const videos = Math.floor(Number(usageVideos));
    const credits = usageCredits.trim() === "" ? null : Number(usageCredits);
    if (!Number.isFinite(videos) || videos < 1 || videos > 100) {
      setNotice("Ilagay ang bilang ng natapos na video (1–100).");
      return;
    }
    if (credits !== null && (!Number.isFinite(credits) || credits < 0)) {
      setNotice("Hindi valid ang credits. Gumamit ng zero o mas mataas na bilang.");
      return;
    }
    const entry = {
      id: `${Date.now()}-${usage.length}`,
      provider: PROVIDERS[provider].name,
      videos,
      credits,
      date: new Date().toISOString(),
      source: "manual"
    };
    const next = [entry, ...usage].slice(0, 200);
    setUsage(next);
    try {
      window.localStorage.setItem(`${USAGE_KEY}:${userId || "local"}`, JSON.stringify(next));
      setUsageVideos("1");
      setUsageCredits("");
      setNotice("Na-record ang generation sa usage dashboard. Manual report ito, hindi verified provider billing data.");
    } catch {
      setNotice("Hindi na-save ang usage record sa browser na ito.");
    }
  }

  function clearUsage() {
    setUsage([]);
    try { window.localStorage.setItem(`${USAGE_KEY}:${userId || "local"}`, "[]"); }
    catch { setNotice("Hindi ma-update ang local usage history."); }
  }

  function clearScores() {
    const next = { ...scores };
    delete next[scoreKey];
    setScores(next);
    try { window.localStorage.setItem(`${SCORE_KEY}:${userId || "local"}`, JSON.stringify(next)); } catch { /* Storage may be disabled. */ }
  }

  return (
    <section className="meta-video-workspace panel">
      <header className="meta-video-heading">
        <div>
          <div className="section-kicker">GERSA CREATIVE PRODUCTION</div>
          <h1>GERSA Video Generator</h1>
          <p>Direktang video-production workspace. Ang story, characters, scenes, prompts at image references ay manggagaling sa Story &amp; Scene Creator.</p>
        </div>
        <div className="meta-video-mark"><Film size={25}/></div>
      </header>

      <div className="video-studio-status" role="status">
        <span className="meta-video-status-dot"/>
        <div>
          <b>Free-first video generation</b>
          <small>Inalis ang lumang AI Image &amp; Video Test Lab at manual provider website handoff. Walang paid API o billing na ia-activate.</small>
        </div>
      </div>

      <section className="video-studio-project">
        <div className="video-studio-section-heading">
          <div>
            <div className="section-kicker">01 · IMPORTED PROJECT</div>
            <h2>{handoff?.source === "story-scene-creator" ? "Project received" : "Waiting for your story project"}</h2>
          </div>
          <span>{draft.scenes.length} scenes · {totalSeconds}s planned</span>
        </div>
        {handoff?.source === "story-scene-creator" ? (
          <>
            <div className="video-studio-imported-references">
              <b>{draft.title || "GERSA story project"}</b>
              <p>{draft.idea || "Story brief imported."}</p>
              <small>Characters, scene order, prompts, durations, dialogue and image-reference paths have been transferred from Story &amp; Scene Creator.</small>
              <small>{draft.scenes.reduce((total, scene) => total + (scene.referenceImages?.length || 0), 0)} image reference path(s). Private media will only be sent to a provider through a secure, approved API integration.</small>
            </div>
            <div className="video-studio-settings">
              <div className="video-studio-field"><b>Visual style</b><span>{draft.style}</span></div>
              <div className="video-studio-field"><b>Aspect ratio</b><span>{draft.aspectRatio}</span></div>
              <div className="video-studio-field"><b>Target resolution</b><span>{draft.resolution}</span></div>
              <div className="video-studio-field"><b>Frame rate target</b><span>{draft.frameRate}</span></div>
            </div>
            <div className="video-studio-scene-list">
              <b>Scenes ready for generation</b>
              {draft.scenes.map((scene, index) => (
                <article className="video-studio-imported-references" key={scene.id || index}>
                  <b>{index + 1}. {scene.title || `Scene ${index + 1}`} · {scene.durationSeconds}s</b>
                  <p>{scene.visualPrompt || scene.action || "No scene prompt supplied."}</p>
                  <small>{scene.referenceImages?.length || 0} image reference(s)</small>
                </article>
              ))}
            </div>
          </>
        ) : (
          <p className="video-studio-help">Pumunta sa Story &amp; Scene Creator, buksan ang natapos mong project, at pindutin ang Generate Video. Awtomatikong ipapasa rito ang project.</p>
        )}
        <div className="video-studio-assets">
          <div><FolderOpen size={19}/><span><b>Project media assets</b><small>Mananatiling private ang source media hangga't walang secure provider API integration.</small></span></div>
          <button type="button" onClick={onOpenFiles} disabled={!onOpenFiles}>Open My Files <ExternalLink size={15}/></button>
        </div>
      </section>

      <section className="video-studio-export">
        <div className="video-studio-section-heading">
          <div>
            <div className="section-kicker">02 · VIDEO GENERATION ENGINE</div>
            <h2>Generate video</h2>
            <p className="video-studio-help">Dito direktang tatakbo ang generation API kapag nakakabit na ang verified free provider.</p>
          </div>
        </div>
        <div className="video-studio-imported-references">
          <b>Engine connection status</b>
          <p>Wala pang verified free video-generation API o GPU renderer na nakakabit sa application. Hindi pa maaaring simulan ang tunay na render.</p>
          <small>Hindi ito gumagamit ng external website buttons. Hindi rin gagalawin o aalisin ang kasalukuyang GERSA chat, image-generation at iba pang API endpoints.</small>
        </div>
        <div className="video-studio-export-actions">
          <button type="button" disabled title="Waiting for a verified free video engine"><Film size={16}/> Generate Video · Engine not connected</button>
          <button type="button" onClick={exportPlan}><Download size={16}/> Export project prompt (.txt)</button>
        </div>
        <p className="video-usage-disclaimer">Free-first only. Walang paid fallback, automatic purchase o API billing nang walang pahintulot.</p>
      </section>

      <section className="video-usage-dashboard" aria-labelledby="video-usage-title">
        <div className="video-studio-section-heading">
          <div><div className="section-kicker">03 · USAGE</div><h2 id="video-usage-title">Video Usage Dashboard</h2><p className="video-studio-help">Existing local records are preserved. Verified API usage will be shown separately when a real engine is connected.</p></div>
          <button type="button" className="usage-clear-button" onClick={clearUsage} disabled={!usage.length}>Clear history</button>
        </div>
        <div className="video-usage-stats">
          <article><small>Videos recorded</small><strong>{totalVideosLogged}</strong></article>
          <article><small>Generations logged</small><strong>{totalGenerationsLogged}</strong></article>
          <article><small>Credits reported</small><strong>{totalCreditsReported.toLocaleString()}</strong></article>
        </div>
        <div className="video-usage-history"><b>Recent records</b>
          {usage.length ? usage.slice(0, 8).map(entry => <div className="video-usage-row" key={entry.id}><span><b>{entry.provider}</b><small>{new Date(entry.date).toLocaleString()}</small></span><span>{entry.videos} video{entry.videos === 1 ? "" : "s"}</span><span>{entry.credits === null ? "Credits not entered" : `${entry.credits} credits`}</span><em>Manual record</em></div>) : <p>Wala pang generation records.</p>}
        </div>
        <p className="video-usage-disclaimer">Ang dating manual records ay hindi verified provider billing data. Hindi pa cloud-synced ang mga ito.</p>
      </section>

      {notice && <p className="meta-video-notice" role="status">{notice}</p>}
    </section>
  );
}