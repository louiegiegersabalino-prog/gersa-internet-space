
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowRight, ShieldCheck, Cloud, Cpu, Layers3, Menu, X, LogIn,
  UserPlus, LogOut, LayoutDashboard, Sparkles, FolderOpen, Settings,
  Bell, Send, Paperclip, Atom, Minimize2, Maximize2, Video, Sun, Moon, ChevronDown
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import { saveGeneratedImage } from "./lib/generated-image-storage";
import { hydrateChatMessages } from "./lib/chat-message-attachments";
const MyFiles = lazy(() => import("./components/MyFiles"));
const DramaCreator = lazy(() => import("./components/DramaCreator"));
const MetaVideoGenerator = lazy(() => import("./components/MetaVideoGenerator"));
import ConversationSidebar from "./components/ConversationSidebar";
import ChatComposer from "./components/ChatComposer";
import ConversationMessages from "./components/ConversationMessages";
const AdminDashboard = lazy(() => import("./components/AdminDashboard"));
import {
  buildWorkspaceSectionUrl,
  getWorkspaceSectionFromSearch
} from "./lib/workspace-navigation.js";

const CHAT_MESSAGE_SELECT = "id,role,content,provider,created_at,attachment_path,attachment_mime_type,model";
const LEGACY_CHAT_MESSAGE_SELECT = "id,role,content,provider,created_at";

function isMissingChatAttachmentColumns(error) {
  return error?.code === "42703" ||
    error?.code === "PGRST204" ||
    /attachment_path|attachment_mime_type/i.test(error?.message || "");
}

async function loadChatMessages(conversationId, userId) {
  const load = select => supabase
    .from("ai_messages")
    .select(select)
    .eq("conversation_id", conversationId)
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  let result = await load(CHAT_MESSAGE_SELECT);
  if (isMissingChatAttachmentColumns(result.error)) {
    // Keep text-only history available while the optional attachment migration
    // is pending. Image previews become available after the migration is applied.
    result = await load(LEGACY_CHAT_MESSAGE_SELECT);
  }
  return result;
}

export default function App() {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const isAdminRoute = typeof window !== "undefined" && (window.location.pathname === "/admin" || window.location.pathname === "/admin/");
  const [authOpen, setAuthOpen] = useState(false);
  const [mode, setMode] = useState("login");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [activeSection, setActiveSection] = useState(() =>
    typeof window === "undefined" ? "overview" : getWorkspaceSectionFromSearch(window.location.search)
  );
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
  const conversationLoadRequestRef = useRef(0);
  const authGenerationRef = useRef(0);
  const authUserIdRef = useRef(null);

  useEffect(() => {
    const syncWorkspaceSection = () => {
      setActiveSection(getWorkspaceSectionFromSearch(window.location.search));
      setMobileMenu(false);
      setProfileMenuOpen(false);
    };

    window.addEventListener("popstate", syncWorkspaceSection);
    return () => window.removeEventListener("popstate", syncWorkspaceSection);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }

    let authEventReceived = false;

    const applySession = next => {
      const nextUserId = next?.user?.id || null;
      if (authUserIdRef.current !== nextUserId) {
        authGenerationRef.current += 1;
        authUserIdRef.current = nextUserId;
        conversationLoadRequestRef.current += 1;
        setChatBusy(false);
        setChatBusyMode(null);
        setChatInput("");
      }
      setSession(next);
      setAuthReady(true);
    };

    // Subscribe before reading the initial session. If an auth event arrives
    // first, it wins over a slower getSession() response.
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      authEventReceived = true;
      applySession(next);
      if (next) {
        setAuthOpen(false);
        setNotice("");
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (!authEventReceived) applySession(data.session);
    }).catch(() => {
      if (!authEventReceived) setAuthReady(true);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (isAdminRoute && authReady && !session) {
      setMode("login");
      setAuthOpen(true);
    }
  }, [isAdminRoute, authReady, session]);

  useEffect(() => {
    let cancelled = false;

    async function restoreConversationHistory() {
      conversationLoadRequestRef.current += 1;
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
          const { data: messages, error: messageError } = await loadChatMessages(latest.id, userId);

          if (cancelled) return;
          if (messageError) {
            setHistoryError("Nahanap ang conversation pero hindi ma-load ang messages.");
          } else {
            const hydratedMessages = await hydrateChatMessages(messages || [], supabase);
            // The account may change while attachment URLs are being hydrated.
            // Re-check cancellation before exposing the previous user's messages.
            if (cancelled) return;
            setChatMessages(hydratedMessages);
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
    const requestGeneration = authGenerationRef.current;
    const requestUserId = session.user.id;
    const title = firstMessage.trim().replace(/\s+/g, " ").slice(0, 70) || "New conversation";
    const { data, error } = await supabase
      .from("ai_conversations")
      .insert({ user_id: requestUserId, title })
      .select("id,title,created_at,updated_at")
      .single();
    if (error) throw error;
    if (authGenerationRef.current !== requestGeneration || authUserIdRef.current !== requestUserId) {
      throw new Error("Nagbago ang account habang ginagawa ang conversation.");
    }
    setConversations(current => [data, ...current]);
    setActiveConversationId(data.id);
    return data.id;
  }

  async function saveChatMessage(conversationId, role, content, provider = null, attachment = null) {
    const requestGeneration = authGenerationRef.current;
    const requestUserId = session.user.id;
    const { data: insertedMessage, error } = await supabase.from("ai_messages").insert({
      conversation_id: conversationId,
      user_id: requestUserId,
      role,
      content,
      provider,
      ...(attachment?.path ? {
        attachment_path: attachment.path,
        attachment_mime_type: attachment.mimeType || "image/png",
        model: attachment.model || null
      } : {})
    }).select("id").single();
    if (error) throw error;
    if (authGenerationRef.current !== requestGeneration || authUserIdRef.current !== requestUserId) {
      return insertedMessage?.id || null;
    }
    const updatedAt = new Date().toISOString();
    const { error: conversationError } = await supabase.from("ai_conversations")
      .update({ updated_at: updatedAt })
      .eq("id", conversationId)
      .eq("user_id", requestUserId);

    // The message insert is authoritative for chat delivery. A best-effort
    // conversation timestamp failure must not prevent the AI request/reply.
    if (authGenerationRef.current !== requestGeneration || authUserIdRef.current !== requestUserId) {
      return insertedMessage?.id || null;
    }
    if (conversationError) {
      console.warn("[GERSA CHAT HISTORY]", {
        code: typeof conversationError.code === "string"
          ? conversationError.code.slice(0, 40)
          : "CONVERSATION_TIMESTAMP_UPDATE_FAILED"
      });
      return insertedMessage?.id || null;
    }

    setConversations(current => {
      const updated = current.map(item =>
        item.id === conversationId ? { ...item, updated_at: updatedAt } : item
      );
      return updated.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    });
    return insertedMessage?.id || null;
  }

  async function openConversation(conversationId) {
    if (!supabase || !session?.user?.id || chatBusy) return;
    const requestId = ++conversationLoadRequestRef.current;
    setHistoryLoading(true);
    setHistoryError("");
    try {
      const { data, error } = await loadChatMessages(conversationId, session.user.id);

      if (requestId !== conversationLoadRequestRef.current) return;
      if (error) {
        setHistoryError("Hindi mabuksan ang conversation. Pakisubukan muli.");
      } else {
        const messages = await hydrateChatMessages(data || [], supabase);
        if (requestId !== conversationLoadRequestRef.current) return;
        setActiveConversationId(conversationId);
        setChatMessages(messages);
      }
    } catch {
      if (requestId === conversationLoadRequestRef.current) {
        setHistoryError("May problema sa connection habang binubuksan ang conversation. Pakisubukan muli.");
      }
    } finally {
      if (requestId === conversationLoadRequestRef.current) {
        setHistoryLoading(false);
      }
    }
  }

  function startNewConversation() {
    if (chatBusy) return;
    conversationLoadRequestRef.current += 1;
    setActiveConversationId(null);
    setChatMessages([]);
    setHistoryError("");
    setHistoryLoading(false);
  }

  function navigateWorkspaceSection(section) {
    const nextUrl = buildWorkspaceSectionUrl(window.location.href, section);
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.pushState(
        { ...(window.history.state || {}), gersaWorkspaceSection: section },
        "",
        nextUrl
      );
    }
    setActiveSection(section);
    setMobileMenu(false);
  }

  function launchCapability(prompt) {
    navigateWorkspaceSection("ai");
    setChatMinimized(false);
    setChatInput(prompt);
    setMobileMenu(false);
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
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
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
    const signedOutUrl = new URL(window.location.href);
    signedOutUrl.searchParams.delete("workspace");
    window.history.replaceState(
      { ...(window.history.state || {}), gersaWorkspaceSection: null },
      "",
      `${signedOutUrl.pathname}${signedOutUrl.search}${signedOutUrl.hash}`
    );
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

    if (!session?.user?.id) {
      setChatMessages(current => [...current, { role: "assistant", text: "Mag-login muli para magamit ang GERSA AI." }]);
      return;
    }

    const requestGeneration = authGenerationRef.current;
    const requestUserId = session.user.id;
    const isCurrentRequest = () => authGenerationRef.current === requestGeneration &&
      authUserIdRef.current === requestUserId;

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
      if (!isCurrentRequest()) return;

      const currentMessageId = await saveChatMessage(conversationId, "user", message);
      if (!isCurrentRequest()) return;

      const { data, error } = await supabase.auth.getSession();
      if (!isCurrentRequest()) return;

      if (error) throw error;

      const accessToken = data.session?.access_token;

      if (!accessToken) {
        throw new Error("Mag-login muli para magamit ang GERSA AI.");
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
          ...(currentMessageId ? { messageId: currentMessageId } : {}),
          ...(selectedAiProvider !== "auto" ? { provider: selectedAiProvider } : {})
        })
      });

      const contentType = response.headers.get("content-type") || "";
      const responseText = await response.text();
      if (!isCurrentRequest()) return;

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

      const reply = result.reply || (result.image
        ? "Image generated successfully."
        : "Walang natanggap na sagot mula sa AI.");

      let imageDataUrl = null;
      let storageStatus = null;
      let savedImage = null;
      if (typeof result.image === "string" && result.image.trim()) {
        if (!isCurrentRequest()) return;
        imageDataUrl = `data:${result.mimeType || "image/png"};base64,${result.image}`;
        storageStatus = "Saved to My Files / Images.";
        try {
          savedImage = await saveGeneratedImage({
            supabase,
            userId: requestUserId,
            imageBase64: result.image
          });
          if (!isCurrentRequest()) return;
        } catch (storageError) {
          console.error("[GERSA IMAGE STORAGE]", { code: "IMAGE_STORAGE_SAVE_FAILED" });
          storageStatus = "Image generated, but could not be saved to My Files. You can still download it below.";
        }
      }

      if (!isCurrentRequest()) return;
      try {
        await saveChatMessage(
          conversationId,
          "assistant",
          reply,
          result.provider || null,
          savedImage ? {
            path: savedImage.path,
            mimeType: result.mimeType || "image/png",
            model: result.model || "GERSA IMAGE"
          } : null
        );
      } catch (historyError) {
        const missingAttachmentSchema =
          historyError?.code === "42703" ||
          historyError?.code === "PGRST204" ||
          /attachment_path|attachment_mime_type/i.test(historyError?.message || "");
        if (!savedImage || !missingAttachmentSchema) throw historyError;

        console.error("[GERSA IMAGE HISTORY]", { code: "CHAT_ATTACHMENT_COLUMNS_MISSING" });
        storageStatus = "Image saved to My Files, but its chat preview needs the latest GERSA database migration.";
        await saveChatMessage(conversationId, "assistant", reply, result.provider || null);
      }

      if (!isCurrentRequest()) return;
      setChatMessages(current => [
        ...current,
        {
          role: "assistant",
          text: reply,
          provider: result.provider || null,
          ...(imageDataUrl ? {
            imageDataUrl,
            imageModel: result.model === "@cf/black-forest-labs/flux-2-klein-4b"
              ? "FLUX.2 KLEIN"
              : "GERSA IMAGE",
            storageStatus
          } : {})
        }
      ]);

    } catch (error) {
      if (!isCurrentRequest()) return;
      setChatMessages(current => [
        ...current,
        {
          role: "assistant",
          text: error.message || "May nangyaring error. Subukan muli."
        }
      ]);
      setHistoryError("May problema sa pag-save o pagproseso ng usapan. Pakisubukan muli.");
    } finally {
      if (isCurrentRequest()) {
        setChatBusy(false);
        setChatBusyMode(null);
      }
    }
  }


  const isGersaAdmin = session?.user?.app_metadata?.role === "admin";

  if (isAdminRoute && !authReady) {
    return <main className="admin-route-state" aria-live="polite">Checking administrator access…</main>;
  }

  if (isAdminRoute && session && isGersaAdmin) {
    return (
      <Suspense fallback={<main className="admin-route-state" role="status">Loading administrator dashboard…</main>}>
        <AdminDashboard userEmail={session.user.email || ""} onBack={() => window.location.assign("/")} onSignOut={signOut} />
      </Suspense>
    );
  }

  if (isAdminRoute && session && !isGersaAdmin) {
    return (
      <main className="admin-route-state">
        <section className="admin-access-card" role="alert">
          <ShieldCheck size={30} />
          <h1>Administrator access required</h1>
          <p>This area is reserved for authorized GERSA administrators.</p>
          <button className="button" onClick={() => window.location.assign("/")}>Back to Workspace</button>
          <button className="admin-access-signout" onClick={signOut}>Sign out</button>
        </section>
      </main>
    );
  }

  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "ai", label: "AI Studio", icon: Sparkles },
    { id: "files", label: "My Files", icon: FolderOpen },
    { id: "projects", label: "Story & Scene Creator", icon: Layers3 },
    { id: "meta-video", label: "Meta Video Generator", icon: Video },
    { id: "security", label: "Security Center", icon: ShieldCheck },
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
                onClick={() => navigateWorkspaceSection(id)}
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
                  {isGersaAdmin && <button role="menuitem" onClick={() => { setProfileMenuOpen(false); window.location.assign("/admin"); }}>Admin Dashboard</button>}
                  <button role="menuitem" onClick={() => { navigateWorkspaceSection("settings"); setProfileMenuOpen(false); }}>Settings</button>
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
                <div className="gersa-prompt-heading"><Sparkles size={26}/><div><b>What would you like to do today?</b><p>Just tell me what you need. I'll take care of the rest.</p></div></div>
                <div className="gersa-capability-grid" aria-label="GERSA One Brain capabilities">
                  <button type="button" className="gersa-capability-card" onClick={() => launchCapability("Help me create an image. Ask for the subject and style if needed.")}><span><Sparkles size={20}/></span><b>Generate Images</b><small>Images and visual concepts</small></button>
                  <button type="button" className="gersa-capability-card" onClick={() => launchCapability("Help me develop a video concept and a production-ready prompt for Meta AI. Do not claim to render a video.")}><span><Video size={20}/></span><b>Create Videos</b><small>Video concepts and prompts</small></button>
                  <button type="button" className="gersa-capability-card" onClick={() => launchCapability("Help me write, explain, debug, or improve code. Ask for the relevant files or requirements if needed.")}><span><Cpu size={20}/></span><b>Write &amp; Edit Code</b><small>Programming assistance</small></button>
                  <button type="button" className="gersa-capability-card" onClick={() => launchCapability("Help me create a sketch or drawing. Ask what subject and style I want.")}><span><Atom size={20}/></span><b>Sketch &amp; Draw</b><small>Sketches and drawing ideas</small></button>
                  <button type="button" className="gersa-capability-card" onClick={() => launchCapability("Help me create an illustration. Ask for the subject, mood, and visual style.")}><span><Layers3 size={20}/></span><b>Create Illustrations</b><small>Visual storytelling</small></button>
                  <button type="button" className="gersa-capability-card" onClick={() => launchCapability("Help me design lettering or a typographic visual. Ask for the words and style.")}><span><FolderOpen size={20}/></span><b>Design &amp; Lettering</b><small>Typography and design</small></button>
                  <button type="button" className="gersa-capability-card" onClick={() => launchCapability("Research this topic carefully. Separate verified facts, sources, and uncertainty: ")}><span><Cloud size={20}/></span><b>Research &amp; Analyze</b><small>Evidence-aware research</small></button>
                  <button type="button" className="gersa-capability-card" onClick={() => launchCapability("Help me plan and organize this goal. Break it into practical steps: ")}><span><Bell size={20}/></span><b>Plan &amp; Organize</b><small>Projects and next steps</small></button>
                  <button type="button" className="gersa-capability-card" onClick={() => launchCapability("Help me design an automation workflow. Explain the steps and required permissions; do not execute external actions without my approval.")}><span><Settings size={20}/></span><b>Automate Tasks</b><small>Workflow planning</small></button>
                  <button type="button" className="gersa-capability-card" onClick={() => launchCapability("Show me which GERSA One Brain capabilities are currently connected and which are not yet available.")}><span><ShieldCheck size={20}/></span><b>More Tools &amp; Features</b><small>Explore connected capabilities</small></button>
                </div>
                <nav className="gersa-workspace-shortcuts" aria-label="Workspace shortcuts">
                  <button type="button" onClick={() => navigateWorkspaceSection("ai")}><Sparkles size={17}/><span><b>AI Studio</b><small>Start a conversation</small></span><ArrowRight size={14}/></button>
                  <button type="button" onClick={() => navigateWorkspaceSection("files")}><FolderOpen size={17}/><span><b>My Files</b><small>Open your files</small></span><ArrowRight size={14}/></button>
                  <button type="button" onClick={() => navigateWorkspaceSection("projects")}><Layers3 size={17}/><span><b>Story &amp; Scene</b><small>Continue a project</small></span><ArrowRight size={14}/></button>
                  <button type="button" onClick={() => navigateWorkspaceSection("security")}><ShieldCheck size={17}/><span><b>Security Center</b><small>Review account safety</small></span><ArrowRight size={14}/></button>
                </nav>
                <div className="gersa-onebrain-footer"><Sparkles size={18}/><b>Powered by GERSA One Brain</b><span>•</span> Smarter. Faster. More Helpful.</div>
              </section>
            </>}

            {activeSection === "ai" && (
              <section className="ai-studio panel">
                <header className="ai-studio-heading">
                  <div>
                    <div className="section-kicker">GERSA ONE BRAIN</div>
                    <h1>GERSA AI Workspace</h1>
                    <p>One consistent assistant, one conversation history, across your entire workspace.</p>
                  </div>
                </header>
              </section>
            )}

            {activeSection === "files" && (
              <Suspense fallback={<div className="workspace-module-loading" role="status">Loading My Files…</div>}>
                <MyFiles userId={session.user.id} />
              </Suspense>
            )}

            {activeSection === "projects" && (
              <Suspense fallback={<div className="workspace-module-loading" role="status">Loading Story & Scene Creator…</div>}>
                <DramaCreator key={session.user.id} userId={session.user.id} />
              </Suspense>
            )}

            {activeSection === "meta-video" && (
              <Suspense fallback={<div className="workspace-module-loading" role="status">Loading Meta Video Generator…</div>}>
                <MetaVideoGenerator key={session.user.id} userId={session.user.id} />
              </Suspense>
            )}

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
                      <option value="auto">Automatic (Gemini primary; Groq fallback only if owner-approved)</option><option value="gemini">Google Gemini</option><option value="groq">Groq</option>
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

          <section className={`ai-chat-dock ${transparentChat ? "chat-transparent" : "chat-solid"} ${chatMinimized ? "chat-is-minimized" : ""}`}>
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
                        <ConversationMessages messages={chatMessages} variant="assistant" />
                      </div>
                    )}
                    {chatBusy && (
                      <div className="chat-message assistant">GERSA AI is thinking...</div>
                    )}
                  </div>
                </div>
              </div>

              <ChatComposer value={chatInput} onChange={setChatInput} onSubmit={sendChat} disabled={chatBusy} />
            </>}
          </section>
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
          <a href="#platform" onClick={() => setMobileMenu(false)}>Platform</a>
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
              Welcome to GERSA Internet Space — your connected digital workspace for GERSA One Brain conversations, personal files, and creative projects.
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
          <div><strong>GROWING NOW</strong><span>More tools in development</span></div>
        </section>

        <section className="features section" id="features">
          <div className="section-kicker">THE FOUNDATION</div>
          <h2>Everything starts with <span>one space.</span></h2>
          <p className="section-intro">
            GERSA brings secure member access, AI tools, project creation and private file storage into one evolving workspace.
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
              <p>Use GERSA AI for chat, image generation and structured drama planning.</p>
            </article>
          </div>
        </section>

        <section className="platform-showcase section" id="platform">
          <div className="platform-showcase-heading">
            <div>
              <div className="section-kicker">INSIDE THE WORKSPACE</div>
              <h2>One connected space.<br/><span>Clear tools for real work.</span></h2>
              <p className="section-intro">GERSA brings its member tools together under one workspace. Here is what is available in the current website and what is still being built.</p>
            </div>
            <div className="platform-core-mark" aria-hidden="true"><Atom size={42}/><span>ONE<br/>BRAIN</span></div>
          </div>

          <div className="platform-architecture" aria-label="GERSA architecture">
            <article className="platform-layer platform-layer-core">
              <span className="platform-layer-icon"><Sparkles size={21}/></span>
              <div><small>THE ORCHESTRATOR</small><h3>GERSA One Brain</h3><p>One shared assistant experience for conversations and connected capabilities.</p></div>
              <b>CORE</b>
            </article>
            <div className="platform-layer-connector" aria-hidden="true"><i/></div>
            <div className="platform-layer-grid">
              <article className="platform-layer">
                <span className="platform-layer-icon"><Cpu size={20}/></span>
                <div><small>CAPABILITY ENGINES</small><h3>AI & creative tools</h3><p>Chat, image requests, story projects, and video prompt workflows.</p></div>
              </article>
              <article className="platform-layer">
                <span className="platform-layer-icon"><FolderOpen size={20}/></span>
                <div><small>MEMBER WORKSPACE</small><h3>Files & projects</h3><p>Personal file area and saved creative work, scoped to the signed-in account.</p></div>
              </article>
              <article className="platform-layer">
                <span className="platform-layer-icon"><ShieldCheck size={20}/></span>
                <div><small>PROTECTION BOUNDARY</small><h3>GERSA Defense</h3><p>Security and authorization are designed as a separate authority—not another AI provider.</p></div>
              </article>
            </div>
          </div>

          <div className="platform-module-heading"><div><div className="section-kicker">CURRENT WEBSITE MODULES</div><h3>What you can open today</h3></div><span>STATUS IS SHOWN HONESTLY</span></div>
          <div className="platform-module-grid">
            <article className="platform-module-card">
              <div className="platform-module-top"><span><Sparkles size={19}/></span><b className="platform-state platform-state-live">Workspace module</b></div>
              <h4>AI Studio</h4><p>Shared GERSA assistant, provider selection, and saved conversation history.</p>
              <button onClick={() => openAuth("register")}>Open with a member account <ArrowRight size={14}/></button>
            </article>
            <article className="platform-module-card">
              <div className="platform-module-top"><span><FolderOpen size={19}/></span><b className="platform-state platform-state-live">Workspace module</b></div>
              <h4>My Files</h4><p>Member file workspace for organizing and accessing personal uploads.</p>
              <button onClick={() => openAuth("register")}>Explore member access <ArrowRight size={14}/></button>
            </article>
            <article className="platform-module-card">
              <div className="platform-module-top"><span><Layers3 size={19}/></span><b className="platform-state platform-state-live">Workspace module</b></div>
              <h4>Story & Scene Creator</h4><p>Build and manage structured story and scene projects.</p>
              <button onClick={() => openAuth("register")}>Explore projects <ArrowRight size={14}/></button>
            </article>
            <article className="platform-module-card">
              <div className="platform-module-top"><span><Video size={19}/></span><b className="platform-state platform-state-limited">Prompt workflow</b></div>
              <h4>Meta Video Generator</h4><p>Prepare video concepts and prompts. Native video rendering is not claimed as available.</p>
              <button onClick={() => openAuth("register")}>View workspace <ArrowRight size={14}/></button>
            </article>
            <article className="platform-module-card">
              <div className="platform-module-top"><span><ShieldCheck size={19}/></span><b className="platform-state platform-state-limited">Basic controls</b></div>
              <h4>Security Center</h4><p>Current account and session controls. Device history and advanced security tools remain in development.</p>
              <button onClick={() => openAuth("register")}>View account tools <ArrowRight size={14}/></button>
            </article>
            <article className="platform-module-card platform-module-future">
              <div className="platform-module-top"><span><Cpu size={19}/></span><b className="platform-state platform-state-build">In development</b></div>
              <h4>Local Studio & Compute</h4><p>Hardware detection, Ollama, optional ComfyUI, and temporary cloud compute are planned—not active website features yet.</p>
              <button onClick={() => openAuth("register")}>Follow GERSA development <ArrowRight size={14}/></button>
            </article>
          </div>
          <div className="platform-truth-note"><ShieldCheck size={17}/><p><b>Built with clear status labels.</b> A visible workspace page does not mean every engine is connected. We will mark each capability as available, limited, in development, or not yet connected as it is verified.</p></div>
        </section>

        <section className="vision panel" id="vision">
          <div>
            <div className="section-kicker">THE GERSA VISION</div>
            <h2>Start small.<br/><span>Build for the world.</span></h2>
          </div>
          <p>
            We begin with a free, lightweight website. As the platform grows, GERSA can add secure storage, project tools and AI services — within available free-tier limits and future infrastructure capacity.
          </p>
        </section>

        <footer>
          <a className="brand footer-brand" href="#home">
            <span className="brand-mark"><Layers3 size={19}/></span>
            <span><b>GERSA</b><small>INTERNET SPACE</small></span>
          </a>
          <span>© {new Date().getFullYear()} GERSA Internet Space. In development.</span>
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
                  inputMode="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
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
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  required
                  minLength={8}
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
                />
              </label>

              {notice && <div className="notice" role="alert" aria-live="polite">{notice}</div>}

              <button type="submit" className="button auth-submit" disabled={busy}>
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
