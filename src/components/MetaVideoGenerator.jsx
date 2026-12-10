import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Clipboard, ExternalLink, Film, Info, Sparkles } from "lucide-react";
import "./MetaVideoGenerator.css";

const STYLE_OPTIONS = [
  "Cinematic realistic",
  "Hollywood action",
  "Sci-fi",
  "Fantasy",
  "Anime",
  "3D animation",
  "Documentary"
];

const FRAME_OPTIONS = [
  { value: "9:16 vertical", label: "Vertical · 9:16" },
  { value: "16:9 widescreen", label: "Widescreen · 16:9" },
  { value: "1:1 square", label: "Square · 1:1" }
];

export default function MetaVideoGenerator() {
  const [idea, setIdea] = useState("");
  const [style, setStyle] = useState(STYLE_OPTIONS[0]);
  const [frame, setFrame] = useState(FRAME_OPTIONS[0].value);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");

  const finalPrompt = useMemo(() => {
    const cleanIdea = idea.trim();
    if (!cleanIdea) return "";
    return [
      cleanIdea,
      "",
      "Visual direction: " + style + ".",
      "Video composition: " + frame + ".",
      "Maintain clear subject identity, coherent motion, natural scene continuity, and polished cinematic lighting."
    ].join("\n");
  }, [idea, style, frame]);

  async function copyPrompt() {
    if (!finalPrompt) return;
    setNotice("");
    try {
      await navigator.clipboard.writeText(finalPrompt);
      setCopied(true);
      setNotice("Nakopya na ang video prompt. I-paste ito sa Meta AI kung available ang video creation sa account mo.");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
      setNotice("Hindi ma-access ang clipboard. Piliin at kopyahin ang prompt mula sa preview.");
    }
  }

  function openMetaAI() {
    window.open("https://www.meta.ai/", "_blank", "noopener,noreferrer");
  }

  return (
    <section className="meta-video-workspace panel">
      <header className="meta-video-heading">
        <div>
          <div className="section-kicker">SEPARATE VIDEO WORKSPACE</div>
          <h1>Meta AI Video Generator</h1>
          <p>Prepare a video prompt in GERSA, then continue in Meta AI.</p>
        </div>
        <div className="meta-video-mark"><Film size={25}/></div>
      </header>

      <div className="meta-video-status" role="status">
        <span className="meta-video-status-dot"/>
        <div>
          <b>Manual Meta AI handoff</b>
          <small>Direct video API connection is not available in this workspace yet.</small>
        </div>
      </div>

      <div className="meta-video-layout">
        <div className="meta-video-editor">
          <label htmlFor="meta-video-idea">Describe the video you want to create</label>
          <textarea
            id="meta-video-idea"
            value={idea}
            onChange={event => setIdea(event.target.value)}
            maxLength={5000}
            placeholder="Halimbawa: Isang cinematic sci-fi scene sa isang futuristic city sa gabi..."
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
              <label htmlFor="meta-video-frame">Video format target</label>
              <select id="meta-video-frame" value={frame} onChange={event => setFrame(event.target.value)}>
                {FRAME_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </div>
          </div>

          <div className="meta-video-actions">
            <button type="button" className="meta-video-copy" onClick={copyPrompt} disabled={!finalPrompt}>
              {copied ? <Check size={17}/> : <Clipboard size={17}/>}
              {copied ? "Copied" : "Copy video prompt"}
            </button>
            <button type="button" className="meta-video-open" onClick={openMetaAI}>
              Open Meta AI <ExternalLink size={16}/>
            </button>
          </div>
          {notice && <p className="meta-video-notice" role="status">{notice}</p>}
        </div>

        <aside className="meta-video-preview">
          <div className="meta-video-preview-title">
            <Sparkles size={17}/>
            <b>Prompt preview</b>
          </div>
          {finalPrompt ? (
            <pre>{finalPrompt}</pre>
          ) : (
            <div className="meta-video-empty">
              <Film size={30}/>
              <b>Your video prompt will appear here</b>
              <span>Start with a scene, subject, action, or story idea.</span>
            </div>
          )}
        </aside>
      </div>

      <div className="meta-video-disclaimer">
        <Info size={18}/>
        <p><b>Important:</b> This first version prepares and copies prompts only. It does not submit a generation job, retrieve a rendered video, or save a video to My Files. Meta's public Model API documentation currently does not list a Muse Video generation endpoint. We will add direct generation only when Meta officially supports it and publishes access and pricing.</p>
      </div>
    </section>
  );
}
