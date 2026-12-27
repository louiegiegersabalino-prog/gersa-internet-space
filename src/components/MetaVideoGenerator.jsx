import { useMemo, useState } from "react";
import { Check, Clipboard, ExternalLink, Film, Image as ImageIcon, Info, RotateCcw, Sparkles, Star } from "lucide-react";
import "./MetaVideoGenerator.css";

const PROVIDERS = {
  meta: {
    name: "Meta AI",
    url: "https://www.meta.ai/",
    note: "Meta AI / Vibes can create images and short videos, and can animate uploaded or generated images. Availability varies by account and region.",
    image: true,
    video: true
  },
  runway: {
    name: "Runway",
    url: "https://runway.com/",
    note: "Runway offers image and video tools. Its free plan has a one-time 125-credit allowance, but the exact models available on Free can change; check the price shown before generating.",
    image: true,
    video: "limited"
  }
};

const STYLE_OPTIONS = ["Cinematic realistic", "Hollywood action", "Sci-fi", "Fantasy", "Anime", "3D animation", "Documentary", "Product commercial"];
const FRAME_OPTIONS = [
  { value: "9:16 vertical", label: "Vertical · 9:16" },
  { value: "16:9 widescreen", label: "Widescreen · 16:9" },
  { value: "1:1 square", label: "Square · 1:1" }
];
const SCORE_FIELDS = [
  ["prompt", "Prompt accuracy"],
  ["quality", "Visual quality"],
  ["consistency", "Subject consistency"],
  ["motion", "Motion / details"],
  ["speed", "Generation speed"]
];
const STORAGE_KEY = "gersa.media-test-lab.v1";

function readScores(storageKey) {
  try {
    const value = JSON.parse(window.localStorage.getItem(storageKey) || "{}");
    return value && typeof value === "object" ? value : {};
  } catch { return {}; }
}

export default function MetaVideoGenerator({ userId }) {
  const storageKey = userId ? `${STORAGE_KEY}:${userId}` : `${STORAGE_KEY}:anonymous`;
  const [mediaType, setMediaType] = useState("video");
  const [provider, setProvider] = useState("meta");
  const [idea, setIdea] = useState("");
  const [style, setStyle] = useState(STYLE_OPTIONS[0]);
  const [frame, setFrame] = useState(FRAME_OPTIONS[0].value);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");
  const [scores, setScores] = useState(() => readScores(storageKey));

  const finalPrompt = useMemo(() => {
    const cleanIdea = idea.trim();
    if (!cleanIdea) return "";
    const direction = [
      cleanIdea,
      "",
      "Visual style: " + style + ".",
      "Composition: " + frame + ".",
      mediaType === "video"
        ? "Motion direction: natural continuous movement, stable subject identity, consistent clothing and facial features, coherent background, realistic physics, no flicker, no warping, no extra limbs, no abrupt scene changes."
        : "Image direction: clear focal subject, coherent anatomy and proportions, clean details, balanced composition, consistent lighting, no distorted text or duplicate objects.",
      "Quality target: polished, detailed, visually coherent, and faithful to the described idea."
    ];
    return direction.join("\n");
  }, [idea, style, frame, mediaType]);

  const scoreKey = mediaType + ":" + provider;
  const currentScore = scores[scoreKey] || {};

  async function copyPrompt() {
    if (!finalPrompt) return;
    setNotice("");
    try {
      await navigator.clipboard.writeText(finalPrompt);
      setCopied(true);
      setNotice("Nakopya ang prompt. I-paste ito sa napiling generator.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setNotice("Hindi ma-access ang clipboard. Piliin at kopyahin ang prompt mula sa preview.");
    }
  }

  function openProvider() {
    window.open(PROVIDERS[provider].url, "_blank", "noopener,noreferrer");
  }

  function updateScore(field, value) {
    const next = {
      ...scores,
      [scoreKey]: { ...currentScore, [field]: Number(value) }
    };
    setScores(next);
    try { window.localStorage.setItem(storageKey, JSON.stringify(next)); }
    catch { setNotice("Hindi ma-save ang score sa browser na ito."); }
  }

  function clearScores() {
    const next = { ...scores };
    delete next[scoreKey];
    setScores(next);
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Browser storage may be disabled. */ }
  }

  return (
    <section className="meta-video-workspace panel">
      <header className="meta-video-heading">
        <div>
          <div className="section-kicker">GERSA MEDIA LAB · PROVIDER COMPARISON</div>
          <h1>AI Image & Video Test Lab</h1>
          <p>Iisang prompt, iba't ibang generator. Subukan muna natin bago pumili ng ilalagay sa GERSA.</p>
        </div>
        <div className="meta-video-mark"><Sparkles size={25}/></div>
      </header>

      <div className="meta-video-status" role="status">
        <span className="meta-video-status-dot"/>
        <div>
          <b>Manual testing mode · Walang API billing</b>
          <small>GERSA prepares the prompt and opens the provider. Ikaw ang magpapasimula ng generation sa provider website.</small>
        </div>
      </div>

      <div className="media-test-tabs" role="tablist" aria-label="Media type">
        <button type="button" role="tab" aria-selected={mediaType === "video"} className={mediaType === "video" ? "active" : ""} onClick={() => { setMediaType("video"); setNotice(""); }}>
          <Film size={17}/> Video test
        </button>
        <button type="button" role="tab" aria-selected={mediaType === "image"} className={mediaType === "image" ? "active" : ""} onClick={() => { setMediaType("image"); setNotice(""); }}>
          <ImageIcon size={17}/> Image test
        </button>
      </div>

      <div className="media-provider-grid">
        {Object.entries(PROVIDERS).map(([key, item]) => (
          <button type="button" key={key} className={provider === key ? "media-provider-card selected" : "media-provider-card"} onClick={() => { setProvider(key); setNotice(""); }} aria-pressed={provider === key}>
            <span className="media-provider-top"><b>{item.name}</b>{provider === key && <Check size={16}/>}</span>
            <span>{key === "meta" ? "Meta AI · Vibes" : "Runway · AI creative tools"}</span>
            <small>{mediaType === "video" && item.video === "limited" ? "Video tools: free-plan access varies" : mediaType === "video" ? "Image-to-video / text-to-video options" : "Image generation / editing options"}</small>
          </button>
        ))}
      </div>

      <div className="media-provider-note"><Info size={16}/><span>{PROVIDERS[provider].note}</span></div>

      <div className="meta-video-layout">
        <div className="meta-video-editor">
          <label htmlFor="meta-video-idea">{mediaType === "video" ? "Describe the video you want to create" : "Describe the image you want to create"}</label>
          <textarea
            id="meta-video-idea"
            value={idea}
            onChange={event => setIdea(event.target.value)}
            maxLength={5000}
            placeholder={mediaType === "video"
              ? "Halimbawa: Isang cinematic sci-fi scene sa isang futuristic city sa gabi, may lumilipad na sasakyan..."
              : "Halimbawa: Isang futuristic Filipino coastal city sa gabi, cinematic lighting, ultra-detailed concept art..."}
            rows={8}
          />
          <div className="meta-video-character-count">{idea.length.toLocaleString()} / 5,000</div>

          <div className="meta-video-settings">
            <div>
              <label htmlFor="meta-video-style">Visual style</label>
              <select id="meta-video-style" value={style} onChange={event => setStyle(event.target.value)}>
                {STYLE_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="meta-video-frame">Format target</label>
              <select id="meta-video-frame" value={frame} onChange={event => setFrame(event.target.value)}>
                {FRAME_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </div>
          </div>

          <div className="meta-video-actions">
            <button type="button" className="meta-video-copy" onClick={copyPrompt} disabled={!finalPrompt}>
              {copied ? <Check size={17}/> : <Clipboard size={17}/>}
              {copied ? "Copied" : "Copy prompt"}
            </button>
            <button type="button" className="meta-video-open" onClick={openProvider}>
              Open {PROVIDERS[provider].name} <ExternalLink size={16}/>
            </button>
          </div>
          {notice && <p className="meta-video-notice" role="status">{notice}</p>}
        </div>

        <aside className="meta-video-preview">
          <div className="meta-video-preview-title"><Sparkles size={17}/><b>{mediaType === "video" ? "Video" : "Image"} prompt preview</b></div>
          {finalPrompt ? <pre>{finalPrompt}</pre> : (
            <div className="meta-video-empty">
              {mediaType === "video" ? <Film size={30}/> : <ImageIcon size={30}/>}
              <b>Your prompt will appear here</b>
              <span>Maglagay ng subject, action, setting, at visual style.</span>
            </div>
          )}
        </aside>
      </div>

      <section className="media-scorecard" aria-labelledby="media-scorecard-title">
        <div className="media-scorecard-heading">
          <div><div className="section-kicker">AFTER GENERATION</div><h2 id="media-scorecard-title">Result scorecard</h2><p>I-rate ang output ng {PROVIDERS[provider].name}. Naka-save ang scores sa browser na ito.</p></div>
          <button type="button" className="media-score-reset" onClick={clearScores}><RotateCcw size={14}/> Reset</button>
        </div>
        <div className="media-score-grid">
          {SCORE_FIELDS.map(([key, label]) => (
            <label key={key} className="media-score-field">
              <span>{label}</span>
              <select aria-label={label} value={currentScore[key] || ""} onChange={event => updateScore(key, event.target.value)}>
                <option value="">Not rated</option>
                {[1, 2, 3, 4, 5].map(value => <option key={value} value={value}>{value} / 5</option>)}
              </select>
            </label>
          ))}
        </div>
        <p className="media-score-tip"><Star size={14}/> Gumamit ng parehong prompt sa Meta AI at Runway para patas ang comparison. I-rate ang bawat isa pagkatapos makita ang resulta.</p>
      </section>

      <div className="meta-video-disclaimer">
        <Info size={18}/>
        <p><b>Importanteng limitasyon:</b> Hindi direktang kumokonekta o nagre-render ang GERSA sa Meta/Runway sa test version na ito. Walang automatic download o save sa My Files. Meta at Runway ang mismong gagawa ng media; maaaring mag-iba ang available features, credits, watermark at access depende sa account at region. Tingnan muna ang cost bago pindutin ang Generate. Hindi tayo mag-a-activate ng paid plan o API.</p>
      </div>
    </section>
  );
}
