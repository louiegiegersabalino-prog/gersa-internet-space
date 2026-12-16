
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ShieldCheck, Cloud, Cpu, Layers3, Menu, X, LogIn, ClipboardCheck,
  UserPlus, LogOut, LayoutDashboard, Sparkles, FolderOpen, Settings,
  Bell, Send, Paperclip, ImagePlus, Atom, Minimize2, Maximize2, Video, Sun, Moon, ChevronDown
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import { saveGeneratedImage } from "./lib/generated-image-storage";
import MyFiles from "./components/MyFiles";
import DramaCreator from "./components/DramaCreator";
import MetaVideoGenerator from "./components/MetaVideoGenerator";
import ConversationSidebar from "./components/ConversationSidebar";
import SelfAudit from "./components/SelfAudit";

function isGersaSelfAuditRequest(message) {
  const text = String(message || "").toLowerCase();
  const asksForAudit = /\b(audit|i-audit|suriin|suri|inspeks|inspect|review)\b/.test(text);
  const targetIsGersa = /\b(website|web|site|gersa|repository|repo|code|system|buong|whole|entire|lahat)\b/.test(text);
  return asksForAudit && targetIsGersa;
}

function formatGersaSelfAuditReport(report) {
  const lines = [
    "GERSA WEBSITE SELF-AUDIT — READ-ONLY REPORT",
    `Repository: ${report.repository || "GERSA Internet Space"} · Branch: ${report.branch || "main"}`,
    `Status: ${String(report.overall_status || "unknown").toUpperCase()}`,
    `Audit sections completed: ${report.summary?.sections_completed ?? report.sections?.length ?? 0}`,
    `Findings and warnings: ${report.summary?.findings_and_warnings ?? 0}`,
    "",
    "SECTION RESULTS:"
  ];
  for (const section of report.sections || []) {
    const status = String(section.overall_status || "not_checked").toUpperCase();
    lines.push(`• ${section.title || section.mode}: ${status}`);
    const checks = section.checks || [];
    for (const check of checks.filter(item => ["warning", "attention", "not_checked"].includes(item.status)).slice(0, 8)) {
      lines.push(`  - ${check.title}: ${check.detail}`);
    }
    for (const finding of (section.findings || []).slice(0, 5)) {
      lines.push(`  - [${String(finding.severity || "review").toUpperCase()}] ${finding.title} — ${finding.file || "source"}${finding.line ? `:${finding.line}` : ""}. ${finding.detail}`);
    }
    if (section.truncated) lines.push("  - Partial coverage: may be additional files not included in this scan.");
    if (section.failed_files?.length) lines.push(`  - Files not inspected: ${section.failed_files.length}`);
  }
  lines.push(
    "",
    "LIMITATIONS: Static repository scans do not prove security or functionality. Live Supabase policies, browser interactions, accessibility, visual behavior, and real AI response quality were not tested.",
    "SAFETY: No code or database records were changed. No paid AI generation was run. Human review is required before any repair, merge, or deployment."
  );
  return lines.join("\n");
}


export default function App() {
  const [session, setSession] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [mode, setMode] = useState("login");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [activeSection, setActiveSection] = useState("overview");
  const [transparentChat, setTransparentChat] = useState(() => {
    try { return window.localStorage.getItem("gersa.chat.transparent") !== "false"; }
    catch { return true; }
  });
  const [lightTheme, setLightTheme] = useState(() => {
    try { return window.localStorage.getItem("gersa.workspace.lightTheme") === "true"; }
    catch { return false; }
  });
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [chatMinimized, setChatMinimized] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [selectedAiProvider, setSelectedAiProvider] = useState(() => {
    try {
      const saved = window.localStorage.getItem("gersa.ai.provider");
      return ["auto", "gemini", "groq"].includes(saved) ? saved : "auto";
    } catch { return "auto"; }
  });
  const [chatMessages, setChatMessages] = useState([]);
  const [chatBusy, setChatBusy] = useState(false);
  const [chatBusyMode, setChatBusyMode] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    try { window.localStorage.setItem("gersa.chat.transparent", String(transparentChat)); }
    catch { /* Preferences remain available for this session if storage is blocked. */ }
  }, [transparentChat]);

  useEffect(() => {
    try { window.localStorage.setItem("gersa.workspace.lightTheme", String(lightTheme)); }
    catch { /* Preferences remain available for this session if storage is blocked. */ }
  }, [lightTheme]);

  useEffect(() => {
    try { window.localStorage.setItem("gersa.ai.provider", selectedAiProvider); }
    catch { /* Preferences remain available for this session if storage is blocked. */ }
  }, [selectedAiProvider]);

  const chatMessageScrollRef = useRef(null);
  const aiStudioConversationRef = useRef(null);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => setSession(data.session));

    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setAuthOpen(false);
      setNotice("");
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function restoreConversationHistory() {
      const userId = session?.user?.id;
      if (!supabase || !userId) {
        setConversations([]);
        setActiveConversationId(null);
        setChatMessages([]);
        setHistoryLoading(false);
        return;
      }

      setHistoryLoading(true);
      setHistoryError("");
      setChatMessages([]);
      setActiveConversationId(null);

      try {
        const { data, error } = await supabase
          .from("ai_conversations")
          .select("id,title,created_at,updated_at")
          .eq("user_id", userId)
          .order("updated_at", { ascending: false })
          .limit(50);

        if (cancelled) return;
        if (error) {
          setHistoryError("Hindi ma-load ang saved conversations. I-check ang GERSA AI database migration.");
          setConversations([]);
          return;
        }

        const rows = data || [];
        setConversations(rows);
        if (rows.length) {
          const latest = rows[0];
          setActiveConversationId(latest.id);
          const { data: messages, error: messageError } = await supabase
            .from("ai_messages")
            .select("id,role,content,provider,created_at")
            .eq("conversation_id", latest.id)
            .eq("user_id", userId)
            .order("created_at", { ascending: true });

          if (cancelled) return;
          if (messageError) {
            setHistoryError("Nahanap ang conversation pero hindi ma-load ang messages.");
          } else {
            setChatMessages((messages || []).map(item => ({
              id: item.id,
              role: item.role,
              text: item.content,
              provider: item.provider || null
            })));
          }
        }
      } catch {
        if (!cancelled) {
          setHistoryError("May problema sa connection habang nilo-load ang conversation history. Pakisubukan muli.");
          setConversations([]);
        }
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    }

    restoreConversationHistory();
    return () => { cancelled = true; };
  }, [session?.user?.id]);

  useEffect(() => {
    const messageArea = chatMessageScrollRef.current;
    if (messageArea) messageArea.scrollTop = messageArea.scrollHeight;
  }, [chatMessages, chatBusy, activeConversationId]);

  useEffect(() => {
    const messageArea = aiStudioConversationRef.current;
    if (messageArea) messageArea.scrollTop = messageArea.scrollHeight;
  }, [chatMessages, chatBusy, activeConversationId, activeSection]);

  async function createConversation(firstMessage = "New conversation") {
    if (!supabase || !session?.user?.id) throw new Error("Mag-login muli para mag-save ng conversation.");
    const title = firstMessage.trim().replace(/\s+/g, " ").slice(0, 70) || "New conversation";
    const { data, error } = await supabase
      .from("ai_conversations")
      .insert({ user_id: session.user.id, title })
      .select("id,title,created_at,updated_at")
      .single();
    if (error) throw error;
    setConversations(current => [data, ...current]);
    setActiveConversationId(data.id);
    return data.id;
  }

  async function saveChatMessage(conversationId, role, content, provider = null) {
    const { error } = await supabase.from("ai_messages").insert({
      conversation_id: conversationId,
      user_id: session.user.id,
      role,
      content,
      provider
    });
    if (error) throw error;
    const updatedAt = new Date().toISOString();
    const { error: conversationError } = await supabase.from("ai_conversations")
      .update({ updated_at: updatedAt })
      .eq("id", conversationId)
      .eq("user_id", session.user.id);
    if (conversationError) throw conversationError;
    setConversations(current => {
      const updated = current.map(item =>
        item.id === conversationId ? { ...item, updated_at: updatedAt } : item
      );
      return updated.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    });
  }

  async function openConversation(conversationId) {
    if (!supabase || !session?.user?.id || chatBusy) return;
    setHistoryLoading(true);
    setHistoryError("");
    try {
      const { data, error } = await supabase
        .from("ai_messages")
        .select("id,role,content,provider,created_at")
        .eq("conversation_id", conversationId)
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: true });
      if (error) {
        setHistoryError("Hindi mabuksan ang conversation. Pakisubukan muli.");
      } else {
        setActiveConversationId(conversationId);
        setChatMessages((data || []).map(item => ({
          id: item.id, role: item.role, text: item.content, provider: item.provider || null
        })));
      }
    } catch {
      setHistoryError("May problema sa connection habang binubuksan ang conversation. Pakisubukan muli.");
    } finally {
      setHistoryLoading(false);
    }
  }

  function startNewConversation() {
    if (chatBusy) return;
    setActiveConversationId(null);
    setChatMessages([]);
    setHistoryError("");
  }

  async function submitAuth(event) {
    event.preventDefault();

    if (!supabase) {
      setNotice("I-set up muna ang Supabase URL at public key sa environment variables.");
      return;
    }

    setBusy(true);
    setNotice("");

    try {
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { display_name: displayName.trim() } }
        });

        if (error) throw error;

        setNotice(data.session
          ? "Matagumpay ang registration. Welcome sa GERSA!"
          : "Registration received. Tingnan ang email para sa confirmation link.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error) {
      setNotice(error.message || "Hindi nagtagumpay. Subukan muli.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setSession(null);
    setActiveSection("overview");
    setChatMessages([]);
  }

  const openAuth = (nextMode) => {
    setMode(nextMode);
    setNotice("");
    setAuthOpen(true);
    setMobileMenu(false);
  };

  async function sendChat(event) {
    event.preventDefault();

    const message = chatInput.trim();

    if (!message || chatBusy) return;

    if (!supabase) {
      setChatMessages(current => [
        ...current,
        { role: "user", text: message },
        { role: "assistant", text: "Hindi available ang Supabase connection." }
      ]);
      setChatInput("");
      return;
    }

    setChatInput("");
    setChatBusy(true);
    setChatBusyMode("chat");

    setChatMessages(current => [
      ...current,
      { role: "user", text: message }
    ]);

    try {
      let conversationId = activeConversationId;
      if (!conversationId) conversationId = await createConversation(message);
      await saveChatMessage(conversationId, "user", message);
      const { data, error } = await supabase.auth.getSession();

      if (error) throw error;

      const accessToken = data.session?.access_token;

      if (!accessToken) {
        throw new Error("Mag-login muli para magamit ang GERSA AI.");
      }

      if (isGersaAdmin && isGersaSelfAuditRequest(message)) {
        const auditResponse = await fetch("/api/self-audit?scope=full", {
          method: "GET",
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: "no-store"
        });
        const auditResult = await auditResponse.json().catch(() => ({}));
        if (!auditResponse.ok) {
          throw new Error(auditResult.error || "Hindi nakumpleto ang GERSA website audit.");
        }
        const auditReply = formatGersaSelfAuditReport(auditResult);
        await saveChatMessage(conversationId, "assistant", auditReply, "gersa-self-audit");
        setChatMessages(current => [
          ...current,
          { role: "assistant", text: auditReply, provider: "GERSA Self-Audit" }
        ]);
        return;
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          message,
          conversationId,
          ...(selectedAiProvider !== "auto" ? { provider: selectedAiProvider } : {})
        })
      });

      const contentType = response.headers.get("content-type") || "";
      const responseText = await response.text();

      let result;
      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        const responseFormat = contentType || "unknown content type";
        throw new Error(
          `GERSA server returned a non-JSON response (HTTP ${response.status}; ${responseFormat}). Please check the server response.`
        );
      }

      if (!response.ok) {
        throw new Error(
          result.error || `Hindi nakasagot ang GERSA AI. (HTTP ${response.status})`
        );
      }

      const reply = result.reply || "Walang natanggap na sagot mula sa AI.";
      await saveChatMessage(conversationId, "assistant", reply, result.provider || null);
      setChatMessages(current => [
        ...current,
        {
          role: "assistant",
          text: reply,
          provider: result.provider || null
        }
      ]);

    } catch (error) {
      setChatMessages(current => [
        ...current,
        {
          role: "assistant",
          text: error.message || "May nangyaring error. Subukan muli."
        }
      ]);
      setHistoryError("May problema sa pag-save o pagproseso ng usapan. Pakisubukan muli.");
    } finally {
      setChatBusy(false);
      setChatBusyMode(null);
    }
  }

  async function generateImage(event) {
    event.preventDefault();

    const prompt = chatInput.trim();

    if (!prompt || chatBusy) return;

    if (prompt.length > 4000) {
      setChatMessages(current => [
        ...current,
        {
          role: "assistant",
          text: "Image prompts must be 4,000 characters or fewer."
        }
      ]);
      return;
    }

    if (!supabase) {
      setChatMessages(current => [
        ...current,
        { role: "user", text: `Generate image: ${prompt}` },
        { role: "assistant", text: "Hindi available ang Supabase connection." }
      ]);
      setChatInput("");
      return;
    }

    setChatInput("");
    setChatBusy(true);
    setChatBusyMode("image");

    setChatMessages(current => [
      ...current,
      { role: "user", text: `Generate image: ${prompt}` }
    ]);

    try {
      const { data, error } = await supabase.auth.getSession();

      if (error) throw error;

      const accessToken = data.session?.access_token;

      if (!accessToken) {
        throw new Error("Mag-login muli para magamit ang GERSA image generation.");
      }

      const response = await fetch("/api/image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({ prompt })
      });

      const contentType = response.headers.get("content-type") || "";
      const responseText = await response.text();

      let result;
      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(
          `GERSA image service returned a non-JSON response (HTTP ${response.status}; ${contentType || "unknown content type"}).`
        );
      }

      if (!response.ok) {
        throw new Error(
          result.error || `Hindi nakagawa ng image ang GERSA. (HTTP ${response.status})`
        );
      }

      if (typeof result.image !== "string" || !result.image.trim()) {
        throw new Error("Walang image data na natanggap mula sa GERSA image service.");
      }

      let storageStatus = "Saved to My Files / Images.";
      try {
        await saveGeneratedImage({
          supabase,
          userId: session.user.id,
          imageBase64: result.image
        });
      } catch (storageError) {
        console.error("[GERSA IMAGE STORAGE]", storageError);
        storageStatus = "Image generated, but could not be saved to My Files. You can still download it below.";
      }

      setChatMessages(current => [
        ...current,
        {
          role: "assistant",
          text: "Image generated successfully.",
          imageModel: result.model === "@cf/black-forest-labs/flux-2-klein-4b"
            ? "FLUX.2 KLEIN"
            : "GERSA IMAGE",
          imageDataUrl: `data:image/png;base64,${result.image}`,
          storageStatus
        }
      ]);
    } catch (error) {
      setChatMessages(current => [
        ...current,
        {
          role: "assistant",
          text: error.message || "Hindi available ang GERSA image generation. Subukan muli."
        }
      ]);
    } finally {
      setChatBusy(false);
      setChatBusyMode(null);
    }
  }

  const isGersaAdmin = session?.user?.app_metadata?.role === "admin";

  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "ai", label: "AI Studio", icon: Sparkles },
    { id: "files", label: "My Files", icon: FolderOpen },
    { id: "projects", label: "Story & Scene Creator", icon: Layers3 },
    { id: "meta-video", label: "Meta Video Generator", icon: Video },
    { id: "security", label: "Security Center", icon: ShieldCheck },
    ...(isGersaAdmin ? [{ id: "self-audit", label: "Self-Audit", icon: ClipboardCheck }] : []),
    { id: "settings", label: "Settings", icon: Settings }
  ];

  if (session) {
    const display =
      session.user.user_metadata?.display_name ||
      session.user.email?.split("@")[0] ||
      "Member";

    return (
      <div className={`member-app ${lightTheme ? "light-theme" : ""}`}>
        
        <aside className={`member-sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
          <a className="brand member-brand" href="#member-home">
            <span className="brand-mark"><Layers3 size={22}/></span>
            <span><b>GERSA</b><small>INTERNET SPACE</small></span>
          </a>

          <div className="sidebar-label">WORKSPACE</div>

          <nav className="sidebar-nav">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                className={activeSection === id ? "sidebar-link active" : "sidebar-link"}
                onClick={() => {
                  setActiveSection(id);
                  setMobileMenu(false);
                }}
              >
                <Icon size={18}/><span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="sidebar-bottom">
            <div className="member-mini-profile">
              <div className="avatar">{display.slice(0, 1).toUpperCase()}</div>
              <div><b>{display}</b><small>GERSA Member</small></div>
            </div>

            <button className="sidebar-link signout-link" onClick={signOut}>
              <LogOut size={18}/> Sign out
            </button>
          </div>
        </aside>

        {mobileMenu && (
          <button
            className="sidebar-scrim"
            aria-label="Close menu"
            onClick={() => setMobileMenu(false)}
          />
        )}

        <div className={`member-main ${activeSection === "ai" ? "member-main-ai" : ""}`} id="member-home">
          <header className="member-topbar">
            <button
              className="mobile-toggle member-menu-toggle"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu/>
            </button>

            <div className="member-breadcrumb">
              GERSA <span>/</span> {navItems.find(item => item.id === activeSection)?.label}
            </div>

            <div className="topbar-actions">
              <button className="icon-button theme-toggle" onClick={() => setLightTheme(value => !value)} aria-label={lightTheme ? "Switch to dark appearance" : "Switch to light appearance"} title="Toggle workspace brightness" aria-pressed={lightTheme}>
                {lightTheme ? <Moon size={18}/> : <Sun size={18}/>}
              </button>
              <button className="icon-button notification-button" aria-label="Notifications are not available yet" title="Notifications are not available yet" disabled><Bell size={18}/></button>
              <div className="profile-menu-wrap">
                <button className="profile-menu-trigger" onClick={() => setProfileMenuOpen(value => !value)} aria-expanded={profileMenuOpen} aria-haspopup="menu">
                  <span className="topbar-avatar">{display.slice(0, 1).toUpperCase()}</span><span className="profile-menu-name">{display}</span><ChevronDown size={15}/>
                </button>
                {profileMenuOpen && <div className="profile-menu" role="menu">
                  <div className="profile-menu-email">{session.user.email}</div>
                  <button role="menuitem" onClick={() => { setActiveSection("settings"); setProfileMenuOpen(false); }}>Settings</button>
                  <button role="menuitem" onClick={() => { setProfileMenuOpen(false); signOut(); }}>Sign out</button>
                </div>}
              </div>
            </div>
          </header>

          <main className="member-content">
            {activeSection === "overview" && <>
              <section className="gersa-home-hero">
                <div className="gersa-hero-copy">
                  <div className="section-kicker">YOUR INTELLIGENT DIGITAL ECOSYSTEM</div>
                  <h1>GERSA</h1>
                  <h2>One Brain. One Workspace.<br/><span>Endless Possibilities.</span></h2>
                  <p>Your Intelligent Digital Ecosystem</p>
                  <div className="gersa-hero-orbit" aria-hidden="true"><div className="gersa-hero-brain"><Atom size={104} strokeWidth={1.05}/></div><i/><b/><em/></div>
                  <div className="gersa-dream-script">Dream<br/>Create<br/>Achieve</div>
                </div>
              </section>

              <section className="gersa-home-workbench">
                {chatMessages.length > 0 && <div className="gersa-home-messages" role="log" aria-live="polite">
                  {chatMessages.map((message,index) => <article key={`home-${message.role}-${index}`} className={`gersa-home-message ${message.role}`}>
                    <b>{message.role === "user" ? "You" : message.provider ? `${message.provider.toUpperCase()} • GERSA AI` : "GERSA AI"}</b>
                    <p>{message.text}</p>
                    {message.imageDataUrl && <img src={message.imageDataUrl} alt="Generated by GERSA AI"/>}
                  </article>)}
                  {chatBusy && <p className="gersa-home-loading">GERSA One Brain is working...</p>}
                </div>}
                <div className="gersa-prompt-heading"><Sparkles size={26}/><div><b>What would you like to do today?</b><p>Just tell me what you need. I'll take care of the rest.</p></div></div>
                <form className="gersa-home-prompt" onSubmit={sendChat}>
                  <textarea value={chatInput} onChange={event => setChatInput(event.target.value)} placeholder="Ask GERSA One Brain anything..." aria-label="Message GERSA One Brain" rows={2} maxLength={10000} disabled={chatBusy}/>
                  <div className="gersa-prompt-tools"><button type="button" title="Generate image" onClick={generateImage} disabled={!chatInput.trim() || chatBusy}><ImagePlus size={20}/></button><button type="button" title="Open AI Studio" onClick={() => setActiveSection("ai")}><Sparkles size={20}/></button><button type="submit" aria-label="Send message" disabled={!chatInput.trim() || chatBusy}><Send size={20}/></button></div>
                </form>
                <div className="gersa-onebrain-footer"><Sparkles size={18}/><b>Powered by GERSA One Brain</b><span>•</span> Smarter. Faster. More Helpful.</div>
              </section>
            </>}

            {activeSection === "ai" && (
              <section className="ai-studio panel">
                <header className="ai-studio-heading">
                  <div>
                    <div className="section-kicker">GERSA AI STUDIO</div>
                    <h1>GERSA AI Workspace</h1>
                    <p>Your dedicated workspace for questions, planning, writing and creative work.</p>
                  </div>
                  <div className="ai-studio-provider-control">
                    <label htmlFor="ai-studio-provider">Response provider</label>
                    <select
                      id="ai-studio-provider"
                      value={selectedAiProvider}
                      onChange={event => setSelectedAiProvider(event.target.value)}
                      disabled={chatBusy}
                    >
                      <option value="auto">Automatic (Gemini primary · Groq fallback)</option>
                      <option value="gemini">Google Gemini</option>
                      <option value="groq">Groq</option>
                      <option value="openai" disabled>OpenAI (API key not configured)</option>
                      <option value="anthropic" disabled>Anthropic (API key not configured)</option>
                    </select>
                    <span className="ai-studio-engine">The actual provider is shown above each reply.</span>
                  </div>
                </header>
                <div className="ai-studio-layout">
                  <ConversationSidebar
                    conversations={conversations}
                    activeConversationId={activeConversationId}
                    onSelect={openConversation}
                    onNew={startNewConversation}
                    loading={historyLoading}
                    disabled={chatBusy}
                  />
                  <div className="ai-studio-main">
                    {historyError && <div className="notice notice-warn" role="status">{historyError}</div>}
                    <div className="ai-studio-conversation" ref={aiStudioConversationRef} role="log" aria-live="polite" aria-relevant="additions">
                  {chatMessages.length === 0 ? (
                    <div className="ai-studio-empty">
                      <span className="workspace-icon"><Sparkles size={22}/></span>
                      <h2>What would you like to work on?</h2>
                      <p>Start a conversation with GERSA AI. Ask questions, develop ideas or create a detailed plan.</p>
                      <div className="chat-suggestions">
                        <button type="button" onClick={() => setChatInput("Help me plan a project step by step.")}>Plan a project</button>
                        <button type="button" onClick={() => setChatInput("Help me write a professional document.")}>Write a document</button>
                        <button type="button" onClick={() => setChatInput("Explain a technical concept in simple terms.")}>Explain a concept</button>
                      </div>
                    </div>
                  ) : (
                    <div className="ai-studio-message-list">
                      {chatMessages.map((message, index) => (
                        <div key={`${message.role}-${index}`} className={`ai-studio-message ${message.role}`}>
                          <span className="ai-studio-message-role">{message.role === "user" ? "You" : message.imageModel ? `${message.imageModel} • GERSA IMAGE` : message.provider ? `${message.provider.toUpperCase()} • GERSA AI` : "GERSA AI"}</span>
                          <div>{message.text}</div>
                          {message.imageDataUrl && (
                            <div className="ai-studio-image-result">
                              <img
                                src={message.imageDataUrl}
                                alt="Image generated by GERSA AI"
                                loading="lazy"
                              />
                              <a
                                href={message.imageDataUrl}
                                download="gersa-generated-image.png"
                              >
                                Download image
                              </a>
                              {message.storageStatus && <small className="ai-studio-image-status">{message.storageStatus}</small>}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {chatBusy && (
                    <div className="ai-studio-thinking" role="status">
                      {chatBusyMode === "image"
                        ? "GERSA AI is generating your image..."
                        : "GERSA AI is preparing a response..."}
                    </div>
                  )}
                </div>
                <form className="ai-studio-composer" onSubmit={sendChat}>
                  <textarea
                    value={chatInput}
                    onChange={event => setChatInput(event.target.value)}
                    placeholder={chatBusy ? "GERSA AI is preparing a response..." : "Write your message to GERSA AI..."}
                    aria-label="Message GERSA AI in AI Studio"
                    rows={3}
                    maxLength={10000}
                    disabled={chatBusy}
                  />
                  <div className="ai-studio-composer-footer">
                    <span>Chat: maximum 10,000 characters. Image prompt: maximum 4,000 characters.</span>
                    <div className="ai-studio-composer-actions">
                      <button
                        type="button"
                        className="ai-studio-image-button"
                        onClick={generateImage}
                        disabled={!chatInput.trim() || chatBusy}
                      >
                        <ImagePlus size={16}/> Generate image
                      </button>
                      <button type="submit" className="ai-studio-send" disabled={!chatInput.trim() || chatBusy}>
                        <Send size={16}/> Send message
                      </button>
                    </div>
                  </div>
                </form>
                  </div>
                </div>
              </section>
            )}

            {activeSection === "files" && <MyFiles userId={session.user.id} />}

            {activeSection === "projects" && <DramaCreator />}

            {activeSection === "meta-video" && <MetaVideoGenerator />}

            {isGersaAdmin && activeSection === "self-audit" && <SelfAudit />}

            {activeSection === "security" && (
              <section className="workspace-settings-page">
                <div className="settings-page-heading">
                  <div className="settings-page-icon"><ShieldCheck size={25}/></div>
                  <div><div className="section-kicker">ACCOUNT PROTECTION</div><h1>Security Center</h1><p>Review your signed-in account and essential safety controls.</p></div>
                </div>
                <div className="settings-card-grid">
                  <article className="settings-card">
                    <div className="settings-card-top"><ShieldCheck size={19}/><span className="settings-status">Authenticated</span></div>
                    <h2>Current session</h2>
                    <p>You are signed in to GERSA with your current account.</p>
                    <div className="settings-detail"><span>Account email</span><b>{session.user.email || "Email unavailable"}</b></div>
                    <div className="settings-detail"><span>Authentication</span><b>Supabase Auth</b></div>
                  </article>
                  <article className="settings-card">
                    <div className="settings-card-top"><LogOut size={19}/></div>
                    <h2>Sign out safely</h2>
                    <p>End this session on the current device. Sign in again to access your workspace.</p>
                    <button className="settings-action-button" onClick={signOut}><LogOut size={16}/> Sign out</button>
                  </article>
                  <article className="settings-card settings-card-wide">
                    <div className="settings-card-top"><ShieldCheck size={19}/><span className="settings-status settings-status-muted">Security guidance</span></div>
                    <h2>Protect your account</h2>
                    <ul><li>Never share your password or sign-in codes.</li><li>Use a unique, strong password for your account.</li><li>Sign out when using a shared computer.</li></ul>
                    <p className="settings-note">Detailed login history, device management, and multi-factor authentication are not yet available in this workspace.</p>
                  </article>
                </div>
              </section>
            )}

            {activeSection === "settings" && (
              <section className="workspace-settings-page">
                <div className="settings-page-heading">
                  <div className="settings-page-icon"><Settings size={25}/></div>
                  <div><div className="section-kicker">WORKSPACE PREFERENCES</div><h1>Settings</h1><p>Personalize the appearance and behavior of your GERSA workspace.</p></div>
                </div>
                <div className="settings-card-grid">
                  <article className="settings-card">
                    <div className="settings-card-top"><Sun size={19}/></div>
                    <h2>Appearance</h2>
                    <p>Choose the workspace brightness.</p>
                    <div className="settings-choice-row"><span>{lightTheme ? "Light appearance" : "Dark appearance"}</span><button className="settings-action-button" onClick={() => setLightTheme(value => !value)}>{lightTheme ? <Moon size={16}/> : <Sun size={16}/>} Switch to {lightTheme ? "Dark" : "Light"}</button></div>
                  </article>
                  <article className="settings-card">
                    <div className="settings-card-top"><Sparkles size={19}/></div>
                    <h2>AI provider</h2>
                    <p>Choose how GERSA selects the response engine.</p>
                    <select className="settings-select" value={selectedAiProvider} onChange={event => setSelectedAiProvider(event.target.value)} aria-label="Preferred AI provider">
                      <option value="auto">Automatic (Gemini primary, Groq fallback)</option><option value="gemini">Google Gemini</option><option value="groq">Groq</option>
                    </select>
                    <span className="settings-note">Unavailable providers are not selectable.</span>
                  </article>
                  <article className="settings-card">
                    <div className="settings-card-top"><Layers3 size={19}/></div>
                    <h2>Chat appearance</h2>
                    <p>Adjust the assistant panel transparency.</p>
                    <button className="settings-action-button" onClick={() => setTransparentChat(value => !value)}>{transparentChat ? "Use solid dark chat" : "Use transparent chat"}</button>
                  </article>
                  <article className="settings-card">
                    <div className="settings-card-top"><UserPlus size={19}/></div>
                    <h2>Signed-in account</h2>
                    <p>{session.user.email || "Your account email is unavailable."}</p>
                    <button className="settings-action-button settings-danger-button" onClick={signOut}><LogOut size={16}/> Sign out</button>
                  </article>
                </div>
              </section>
            )}
          </main>

          {activeSection !== "ai" && <section className={`ai-chat-dock ${transparentChat ? "chat-transparent" : "chat-solid"} ${chatMinimized ? "chat-is-minimized" : ""}`}>
            {chatMinimized ? (
              <div className="chat-minimized-bar">
                <div className="chat-title">
                  <Sparkles size={18}/>
                  <b>GERSA AI Assistant</b>
                </div>

                <button
                  className="chat-control"
                  onClick={() => setChatMinimized(false)}
                  aria-label="Restore chat"
                >
                  <Maximize2 size={17}/>
                </button>
              </div>
            ) : <>
              <div className="chat-header">
                <div className="chat-title">
                  <Sparkles size={18}/>
                  <b>GERSA AI Assistant</b>
                  <span className="online-status"><i/>Online</span>
                </div>

                <div className="chat-header-controls">
                  <label className="chat-provider-label" htmlFor="assistant-provider">AI</label>
                  <select
                    id="assistant-provider"
                    className="chat-provider-select"
                    value={selectedAiProvider}
                    onChange={event => setSelectedAiProvider(event.target.value)}
                    disabled={chatBusy}
                    aria-label="AI response provider"
                  >
                    <option value="auto">Auto</option>
                    <option value="gemini">Gemini</option>
                    <option value="groq">Groq</option>
                    <option value="openai" disabled>OpenAI unavailable</option>
                    <option value="anthropic" disabled>Anthropic unavailable</option>
                  </select>
                  <span className="transparent-label">Transparent</span>

                  <button
                    className={`toggle-switch ${transparentChat ? "is-on" : ""}`}
                    onClick={() => setTransparentChat(value => !value)}
                    aria-label={`Transparent ${transparentChat ? "on" : "off"}`}
                    aria-pressed={transparentChat}
                  >
                    <span/>
                  </button>

                  <span className="toggle-state">{transparentChat ? "ON" : "OFF"}</span>

                  <button
                    className="chat-control"
                    onClick={() => setChatMinimized(true)}
                    aria-label="Minimize chat"
                  >
                    <Minimize2 size={17}/>
                  </button>
                </div>
              </div>

              <div className="chat-workspace">
                <ConversationSidebar
                  conversations={conversations}
                  activeConversationId={activeConversationId}
                  onSelect={openConversation}
                  onNew={startNewConversation}
                  loading={historyLoading}
                  disabled={chatBusy}
                />
                <div className="chat-body">
                  <div className="chat-message-scroll" ref={chatMessageScrollRef}>
                    {historyError && <div className="notice notice-warn" role="status">{historyError}</div>}
                    {chatMessages.length === 0 ? (
                      <div className="chat-welcome">
                        <p>Hello, {display}! What would you like to ask or create today?</p>
                        <div className="chat-suggestions">
                          <button type="button" onClick={() => setChatInput("Help me plan a project")}>Plan a project</button>
                          <button type="button" onClick={() => setChatInput("Help me write something")}>Write something</button>
                          <button type="button" onClick={() => setChatInput("Explain how GERSA works")}>Ask a question</button>
                        </div>
                      </div>
                    ) : (
                      <div className="chat-message-list">
                        {chatMessages.map((message, index) => (
                          <div key={index} className={`chat-message ${message.role}`}>
                            {message.role === "assistant" && (
                              <span className="chat-message-provider">{message.imageModel ? message.imageModel + " • GERSA IMAGE" : message.provider ? message.provider.toUpperCase() + " • GERSA AI" : "GERSA AI"}</span>
                            )}
                            {message.text}
                            {message.imageDataUrl && (
                              <div className="ai-studio-image-result">
                                <img src={message.imageDataUrl} alt="Image generated by GERSA AI" loading="lazy" />
                                <a href={message.imageDataUrl} download="gersa-generated-image.png">Download image</a>
                                {message.storageStatus && <small className="ai-studio-image-status">{message.storageStatus}</small>}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    {chatBusy && (
                      <div className="chat-message assistant">GERSA AI is thinking...</div>
                    )}
                  </div>
                </div>
              </div>

              <form className="chat-composer" onSubmit={sendChat}>
                <input
                  value={chatInput}
                  onChange={event => setChatInput(event.target.value)}
                  placeholder={chatBusy ? "GERSA AI is thinking..." : "Ask GERSA AI or tell it what to create..."}
                  aria-label="Message GERSA AI"
                  maxLength={10000}
                  disabled={chatBusy}
                />

                <button
                  type="button"
                  className="chat-attach"
                  aria-label="Attach file"
                  title="File attachment will be added later"
                  disabled
                >
                  <Paperclip size={18}/>
                </button>

                <button
                  type="button"
                  className="chat-attach"
                  aria-label="Generate image"
                  title="Generate image"
                  onClick={generateImage}
                  disabled={!chatInput.trim() || chatBusy}
                >
                  <ImagePlus size={18}/>
                </button>

                <button
                  type="submit"
                  className="chat-send"
                  aria-label="Send message"
                  disabled={!chatInput.trim() || chatBusy}
                >
                  <Send size={17}/>
                </button>
              </form>
            </>}
          </section>}
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="ambient ambient-one"/>
      <div className="ambient ambient-two"/>

      <header className="topbar">
        <a className="brand" href="#home" aria-label="GERSA home">
          <span className="brand-mark"><Layers3 size={22}/></span>
          <span><b>GERSA</b><small>INTERNET SPACE</small></span>
        </a>

        <button
          className="mobile-toggle"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle menu"
        >
          {mobileMenu ? <X/> : <Menu/>}
        </button>

        <nav className={mobileMenu ? "nav nav-open" : "nav"}>
          <a href="#features" onClick={() => setMobileMenu(false)}>Features</a>
          <a href="#vision" onClick={() => setMobileMenu(false)}>Our vision</a>
          <button className="nav-link" onClick={() => openAuth("login")}>
            <LogIn size={15}/> Log in
          </button>
          <button className="button button-small" onClick={() => openAuth("register")}>
            Create account <ArrowRight size={15}/>
          </button>
        </nav>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="live-dot"/> GLOBAL DIGITAL WORKSPACE</div>
            <h1>Your world.<br/><span>Connected in one space.</span></h1>
            <p className="hero-text">
              GERSA Internet Space brings your AI workspace, private files and creative projects together in one place. Sign in to chat with GERSA AI, create images, plan stories and scenes, and manage your personal workspace.
            </p>
            <div className="hero-actions">
              <button className="button" onClick={() => openAuth("register")}>
                Get started free <ArrowRight size={17}/>
              </button>
              <a className="button button-ghost" href="#features">Explore platform</a>
            </div>
            <div className="trust-line">
              <ShieldCheck size={16}/> Built with privacy and secure access in mind
            </div>
          </div>

          <div className="hero-visual" aria-label="Abstract global network illustration">
            <div className="orbit orbit-a"/>
            <div className="orbit orbit-b"/>
            <div className="orbit orbit-c"/>
            <div className="planet">
              <div className="planet-grid"/>
              <Cloud size={108} strokeWidth={0.75}/>
            </div>
            <div className="float-card card-top"><Cloud size={17}/><span>Cloud workspace</span><i/></div>
            <div className="float-card card-bottom"><ShieldCheck size={17}/><span>Secure access</span><i/></div>
          </div>
        </section>

        <section className="stats-strip">
          <div><strong>GLOBAL</strong><span>Public web access</span></div>
          <div><strong>MEMBER TOOLS</strong><span>AI, projects and files</span></div>
          <div><strong>CREATIVE WORKSPACE</strong><span>AI, files and project tools</span></div>
        </section>

        <section className="features section" id="features">
          <div className="section-kicker">THE FOUNDATION</div>
          <h2>Everything starts with <span>one space.</span></h2>
          <p className="section-intro">
            GERSA brings member accounts, AI chat, image creation, story and scene planning, and private file storage into one evolving workspace.
          </p>

          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-icon"><Cloud/></div>
              <h3>Global access</h3>
              <p>A public website designed to be reachable around the world through a browser.</p>
            </article>

            <article className="feature-card">
              <div className="feature-icon"><ShieldCheck/></div>
              <h3>Member accounts</h3>
              <p>Registration and login with individual user sessions and protected account areas.</p>
            </article>

            <article className="feature-card">
              <div className="feature-icon"><FolderOpen/></div>
              <h3>Cloud storage</h3>
              <p>Upload and organize personal files in private, account-scoped storage.</p>
            </article>

            <article className="feature-card">
              <div className="feature-icon"><Cpu/></div>
              <h3>AI integration</h3>
              <p>Chat with GERSA AI, generate images, and develop stories, characters and scenes. Some advanced media workflows use external services.</p>
            </article>
          </div>
        </section>

        <section className="vision panel" id="vision">
          <div>
            <div className="section-kicker">THE GERSA VISION</div>
            <h2>Start small.<br/><span>Build for the world.</span></h2>
          </div>
          <p>
            GERSA is an evolving digital workspace. Available features depend on current integrations and infrastructure limits; additional capabilities will be introduced as they are tested and made ready.
          </p>
        </section>

        <footer>
          <a className="brand footer-brand" href="#home">
            <span className="brand-mark"><Layers3 size={19}/></span>
            <span><b>GERSA</b><small>INTERNET SPACE</small></span>
          </a>
          <span>© {new Date().getFullYear()} GERSA Internet Space. A growing digital workspace.</span>
        </footer>
      </main>

      {authOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={event => event.target === event.currentTarget && setAuthOpen(false)}
        >
          <div className="auth-modal">
            <button className="modal-close" onClick={() => setAuthOpen(false)} aria-label="Close">
              <X/>
            </button>

            <div className="section-kicker">GERSA MEMBER ACCESS</div>
            <h2>{mode === "register" ? "Create your account" : "Welcome back"}</h2>
            <p>
              {mode === "register"
                ? "Join the GERSA Internet Space community."
                : "Log in to open your workspace."}
            </p>

            {!isSupabaseConfigured && (
              <div className="notice notice-warn" role="alert">
                Member login is unavailable because this deployment is missing or has invalid public Supabase configuration. In Cloudflare Pages, set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY as build variables for this Production or Preview environment, then redeploy. Use only the Supabase publishable key or legacy anon public key — never the service_role or secret key.
              </div>
            )}

            <form onSubmit={submitAuth}>
              {mode === "register" && (
                <label>
                  Display name
                  <input
                    value={displayName}
                    onChange={event => setDisplayName(event.target.value)}
                    placeholder="Your name"
                    required
                    maxLength={60}
                  />
                </label>
              )}

              <label>
                Email address
                <input
                  type="email"
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  required
                  minLength={8}
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
                />
              </label>

              {notice && <div className="notice">{notice}</div>}

              <button className="button auth-submit" disabled={busy}>
                {busy
                  ? "Please wait…"
                  : mode === "register"
                    ? <><UserPlus size={17}/> Create account</>
                    : <><LogIn size={17}/> Log in</>}
              </button>
            </form>

            <div className="auth-switch">
              {mode === "register" ? "Already a member?" : "New to GERSA?"}
              <button
                onClick={() => {
                  setMode(mode === "register" ? "login" : "register");
                  setNotice("");
                }}
              >
                {mode === "register" ? "Log in" : "Create an account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
