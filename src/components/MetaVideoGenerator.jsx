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
  meta: {
    name: "Meta AI",
    url: "https://www.meta.ai/",
    tier: "Free / limited",
    note: "Free consumer access may be available; exact video limits, regional access, watermark and terms are not guaranteed. Manual account-based test only."
  },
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
  const [provider, setProvider] = useState("meta");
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
          <p>One-click destination for projects from Story & Scene Creator. Choose a verified free engine when available and generate without rebuilding scenes.</p>
        </div>
        <div className="meta-video-mark"><Sparkles size={25}/></div>
      </header>

      <div className="video-studio-status" role="status">
        <span className="meta-video-status-dot"/>
        <div><b>Video production workspace · Free-first</b><small>Story and scene planning stays in Story & Scene Creator. Native video generation is not connected yet; paid APIs remain disabled.</small></div>
      </div>

      <section className="video-studio-project">
        <div className="video-studio-section-heading">
          <div><div className="section-kicker">01 · INCOMING PROJECT</div><h2>{handoff?.source === "story-scene-creator" ? "Project received" : "Ready for a project"}</h2></div>
          <span>{draft.scenes.length} scenes · {totalSeconds}s planned</span>
        </div>
        {handoff?.source === "story-scene-creator" ? (
          <>
            <div className="video-studio-imported-references">
              <b>{draft.title || "GERSA story project"}</b>
              <p>{draft.idea || "Story brief imported."}</p>
              <small>Story, characters, scene prompts, dialogue, durations and image-reference paths were transferred automatically.</small>
              <small>{draft.scenes.reduce((total, scene) => total + (scene.referenceImages?.length || 0), 0)} image reference path(s) included. Private images are not uploaded to a provider until a secure integration is available.</small>
            </div>
            <div className="video-studio-settings">
              <div className="video-studio-field"><b>Visual style</b><span>{draft.style}</span></div>
              <div className="video-studio-field"><b>Aspect ratio</b><span>{draft.aspectRatio}</span></div>
              <div className="video-studio-field"><b>Target resolution</b><span>{draft.resolution}</span></div>
              <div className="video-studio-field"><b>Frame rate target</b><span>{draft.frameRate}</span></div>
            </div>
          </>
        ) : (
          <p className="video-studio-help">Bumalik sa Story & Scene Creator at buksan ang saved project. Pindutin ang Generate Video para awtomatikong maipasa rito ang buong project.</p>
        )}
        <div className="video-studio-assets">
          <div><FolderOpen size={19}/><span><b>Project media assets</b><small>Source media stays private in My Files until a secure provider integration is available.</small></span></div>
          <button type="button" onClick={onOpenFiles} disabled={!onOpenFiles}>Open My Files <ExternalLink size={15}/></button>
        </div>
      </section>

      <section className="video-studio-handoff">
        <div className="video-studio-section-heading"><div><div className="section-kicker">02 · VIDEO ENGINE</div><h2>Select a video provider</h2><p className="video-studio-help">Free-first ang GERSA. Ang free website access ay hindi awtomatikong nangangahulugang may libreng API integration.</p></div></div>
        <div className="video-provider-filters" role="group" aria-label="Filter video providers">
          <button type="button" className={providerFilter === "all" ? "active" : ""} onClick={() => setProviderFilter("all")}>All providers</button>
          <button type="button" className={providerFilter === "free" ? "active" : ""} onClick={() => { setProviderFilter("free"); const first = providerEntries.find(entry => entry.freeAccess); if (first) setProvider(first.key); }}>FREE / OPEN SOURCE</button>
          <button type="button" className={providerFilter === "paid" ? "active" : ""} onClick={() => { setProviderFilter("paid"); const first = providerEntries.find(entry => entry.paidAccess); if (first) setProvider(first.key); }}>PAID (LATER)</button>
        </div>
        <div className="media-provider-grid">
          {visibleProviders.map(({ key, item, badge }) => <button type="button" key={key} className={provider === key ? "media-provider-card selected" : "media-provider-card"} onClick={() => setProvider(key)} aria-pressed={provider === key}>
            <span className="media-provider-top"><b>{item.name}</b>{provider === key && <Check size={16}/>}</span>
            <span className="provider-card-meta"><span className={`provider-badge ${badge === "PAID" ? "paid" : badge === "FREE + PAID" ? "mixed" : badge === "FREE · LOCAL" ? "local" : badge === "PLANNED" ? "planned" : "free"}`}>{badge}</span><span>{item.tier}</span></span>
            <small>{item.note}</small>
          </button>)}
        </div>
        <div className="meta-video-disclaimer"><Info size={18}/><p><b>Integration status:</b> Wala pang verified free video-generation API o GPU renderer na nakakabit sa GERSA. Ang Meta AI, Flow, Krea at PixVerse entries ay provider destinations/test candidates lamang, hindi in-app API integrations. Hindi kami magpapanggap na nagge-generate ang GERSA o magpapadala ng private files sa external provider.</p></div>
      </section>

      <section className="video-studio-export">
        <div className="video-studio-section-heading"><div><div className="section-kicker">03 · GENERATION</div><h2>Generate your video</h2><p className="video-studio-help">Isang click ang target workflow. I-e-enable ang generation kapag may tunay na free engine na nakakonekta at nasubukan.</p></div></div>
        <div className="video-studio-export-actions">
          <button type="button" disabled title="A real free video-generation engine is not connected yet"><Film size={16}/> Generate Video · Engine not connected</button>
          <button type="button" onClick={copyPlan}><Clipboard size={16}/>{copied ? "Copied" : "Copy video prompt"}</button>
          <button type="button" onClick={exportPlan}><Download size={16}/> Export prompt (.txt)</button>
          {PROVIDERS[provider].url && <button type="button" onClick={() => window.open(PROVIDERS[provider].url, "_blank", "noopener,noreferrer")}><ExternalLink size={16}/> Open {PROVIDERS[provider].name} manually</button>}
        </div>
        <div className="video-studio-plan-preview">{productionPlan}</div>
        <p className="video-usage-disclaimer">Walang paid fallback. Walang API billing. Hindi magsisimula ang paid generation nang walang hiwalay na pahintulot.</p>
      </section>

      <section className="media-scorecard" aria-labelledby="media-scorecard-title">
        <div className="media-scorecard-heading"><div><div className="section-kicker">AFTER GENERATION</div><h2 id="media-scorecard-title">Result scorecard</h2><p>I-rate ang output ng {PROVIDERS[provider].name}. Naka-save ang scores sa browser na ito.</p></div><button type="button" className="media-score-reset" onClick={clearScores}><RotateCcw size={14}/> Reset</button></div>
        <div className="media-score-grid">{SCORE_FIELDS.map(([key, label]) => <label key={key} className="media-score-field"><span>{label}</span><select aria-label={label} value={currentScore[key] || ""} onChange={event => updateScore(key, event.target.value)}><option value="">Not rated</option>{[1, 2, 3, 4, 5].map(value => <option key={value} value={value}>{value} / 5</option>)}</select></label>)}</div>
        <p className="media-score-tip"><Star size={14}/> Gumamit ng parehong production prompt at parehong settings sa bawat provider para patas ang comparison. I-rate lang pagkatapos mong makita ang aktuwal na output.</p>
      </section>

      <section className="video-usage-dashboard" aria-labelledby="video-usage-title">
        <div className="video-studio-section-heading"><div><div className="section-kicker">05 · MEMBER USAGE</div><h2 id="video-usage-title">Video Usage Dashboard</h2><p className="video-studio-help">Sarili mong generation history sa browser/device na ito.</p></div><button type="button" className="usage-clear-button" onClick={clearUsage} disabled={!usage.length}>Clear history</button></div>
        <div className="video-usage-stats">
          <article><small>Videos recorded</small><strong>{totalVideosLogged}</strong></article>
          <article><small>Generations logged</small><strong>{totalGenerationsLogged}</strong></article>
          <article><small>Credits reported used</small><strong>{totalCreditsReported.toLocaleString()}</strong></article>
        </div>
        <div className="video-usage-entry">
          <div><b>Record a completed generation</b><small>Pagkatapos mong gumawa ng video sa napiling provider, ilagay dito ang bilang ng videos at credits na ipinakita nitong nagamit.</small></div>
          <label>Videos generated<input type="number" min="1" max="100" step="1" value={usageVideos} onChange={event => setUsageVideos(event.target.value)}/></label>
          <label>Credits consumed (optional)<input type="number" min="0" step="any" value={usageCredits} onChange={event => setUsageCredits(event.target.value)} placeholder="Ilagay kung alam"/></label>
          <button type="button" onClick={recordGeneration}>Record usage</button>
        </div>
        <div className="video-usage-history"><b>Recent usage</b>
          {usage.length ? usage.slice(0, 8).map(entry => <div className="video-usage-row" key={entry.id}><span><b>{entry.provider}</b><small>{new Date(entry.date).toLocaleString()}</small></span><span>{entry.videos} video{entry.videos === 1 ? "" : "s"}</span><span>{entry.credits === null ? "Credits not entered" : `${entry.credits} credits`}</span><em>Manual</em></div>) : <p>No generation records yet. Pagkatapos ng manual generation, i-record dito ang result.</p>}
        </div>
        <p className="video-usage-disclaimer">Accuracy note: Manual records lang ito. Hindi pa awtomatikong nababasa ng GERSA ang tunay na credit deductions, billing o generation count mula sa Google Flow, Google Vids, Wan host at iba pang external providers. Hindi pa cloud-synced ang history at hindi pa ito admin-wide report.</p>
      </section>

      {notice && <p className="meta-video-notice" role="status">{notice}</p>}
      <p className="video-studio-local-note">Privacy note: Ang draft at scorecard ay browser-local storage sa device na ito. Hindi pa ito cloud-synced o shared across devices. I-export ang plan bilang backup.</p>
    </section>
  );
}