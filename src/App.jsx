import { useEffect, useState } from "react";
import {
  ArrowRight, Globe2, ShieldCheck, Cloud, Cpu, Layers3,
  Menu, X, LogIn, UserPlus, LogOut, LayoutDashboard, Sparkles
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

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
  }

  const openAuth = (nextMode) => {
    setMode(nextMode);
    setNotice("");
    setAuthOpen(true);
    setMobileMenu(false);
  };

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand" href="#home" aria-label="GERSA home">
          <span className="brand-mark"><Layers3 size={22}/></span>
          <span><b>GERSA</b><small>INTERNET SPACE</small></span>
        </a>
        <button className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">
          {mobileMenu ? <X/> : <Menu/>}
        </button>
        <nav className={mobileMenu ? "nav nav-open" : "nav"}>
          <a href="#features" onClick={() => setMobileMenu(false)}>Features</a>
          <a href="#vision" onClick={() => setMobileMenu(false)}>Our vision</a>
          {session ? (
            <button className="nav-button" onClick={signOut}><LogOut size={16}/> Sign out</button>
          ) : (
            <>
              <button className="nav-link" onClick={() => openAuth("login")}>Log in</button>
              <button className="button button-small" onClick={() => openAuth("register")}>Create account <ArrowRight size={15}/></button>
            </>
          )}
        </nav>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="live-dot"/> GLOBAL DIGITAL WORKSPACE</div>
            <h1>Your world.<br/><span>Connected in one space.</span></h1>
            <p className="hero-text">Welcome to GERSA Internet Space — a platform being built to bring your files, projects, tools and future AI workspace together through the internet.</p>
            <div className="hero-actions">
              {session
                ? <a className="button" href="#dashboard">Open dashboard <ArrowRight size={17}/></a>
                : <button className="button" onClick={() => openAuth("register")}>Get started free <ArrowRight size={17}/></button>}
              <a className="button button-ghost" href="#features">Explore platform</a>
            </div>
            <div className="trust-line"><ShieldCheck size={16}/> Built with privacy and secure access in mind</div>
          </div>
          <div className="hero-visual" aria-label="Abstract global network illustration">
            <div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="orbit orbit-c"/>
            <div className="planet"><div className="planet-grid"/><Globe2 size={108} strokeWidth={0.75}/></div>
            <div className="float-card card-top"><Cloud size={17}/><span>Cloud workspace</span><i/></div>
            <div className="float-card card-bottom"><ShieldCheck size={17}/><span>Secure access</span><i/></div>
            <div className="node node-a"/><div className="node node-b"/><div className="node node-c"/>
          </div>
        </section>

        <section className="stats-strip">
          <div><strong>GLOBAL</strong><span>Public web access</span></div>
          <div><strong>ONE SPACE</strong><span>Connected experience</span></div>
          <div><strong>BUILDING NOW</strong><span>Website first, AI next</span></div>
        </section>

        {session && <section className="dashboard panel" id="dashboard">
          <div className="section-kicker">YOUR WORKSPACE</div>
          <h2><LayoutDashboard size={24}/> Welcome to GERSA</h2>
          <p>You are signed in as <b>{session.user.email}</b>.</p>
          <div className="dashboard-grid">
            <div className="mini-panel"><Cloud/><b>My files</b><span>Cloud file manager — coming next</span></div>
            <div className="mini-panel"><Sparkles/><b>AI workspace</b><span>AI tools — planned next phase</span></div>
            <div className="mini-panel"><Layers3/><b>My projects</b><span>Project workspace — coming next</span></div>
          </div>
        </section>}

        <section className="features section" id="features">
          <div className="section-kicker">THE FOUNDATION</div>
          <h2>Everything starts with <span>one space.</span></h2>
          <p className="section-intro">GERSA is being developed in stages. The first release establishes the public website and secure member access.</p>
          <div className="feature-grid">
            <article className="feature-card"><div className="feature-icon"><Globe2/></div><h3>Global access</h3><p>A public website designed to be reachable around the world through a browser.</p></article>
            <article className="feature-card"><div className="feature-icon"><ShieldCheck/></div><h3>Member accounts</h3><p>Registration and login with individual user sessions and protected account areas.</p></article>
            <article className="feature-card"><div className="feature-icon"><Cloud/></div><h3>Cloud storage</h3><p>A future file workspace for organizing personal files and project assets.</p></article>
            <article className="feature-card"><div className="feature-icon"><Cpu/></div><h3>AI integration</h3><p>A later phase will connect AI services and remote compute workers.</p></article>
          </div>
        </section>

        <section className="vision panel" id="vision">
          <div><div className="section-kicker">THE GERSA VISION</div><h2>Start small.<br/><span>Build for the world.</span></h2></div>
          <p>We begin with a free, lightweight website. As the platform grows, GERSA can add secure storage, project tools and AI services — within available free-tier limits and future infrastructure capacity.</p>
        </section>

        <footer><a className="brand footer-brand" href="#home"><span className="brand-mark"><Layers3 size={19}/></span><span><b>GERSA</b><small>INTERNET SPACE</small></span></a><span>© {new Date().getFullYear()} GERSA Internet Space. In development.</span></footer>
      </main>

      {authOpen && <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setAuthOpen(false)}>
        <div className="auth-modal">
          <button className="modal-close" onClick={() => setAuthOpen(false)} aria-label="Close"><X/></button>
          <div className="section-kicker">GERSA MEMBER ACCESS</div>
          <h2>{mode === "register" ? "Create your account" : "Welcome back"}</h2>
          <p>{mode === "register" ? "Join the GERSA Internet Space community." : "Log in to open your workspace."}</p>
          {!isSupabaseConfigured && <div className="notice notice-warn">Demo setup: connect Supabase before registration and login can work.</div>}
          <form onSubmit={submitAuth}>
            {mode === "register" && <label>Display name<input value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Your name" required maxLength={60}/></label>}
            <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email"/></label>
            <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" required minLength={8} autoComplete={mode === "register" ? "new-password" : "current-password"}/></label>
            {notice && <div className="notice">{notice}</div>}
            <button className="button auth-submit" disabled={busy}>{busy ? "Please wait…" : mode === "register" ? <><UserPlus size={17}/> Create account</> : <><LogIn size={17}/> Log in</>}</button>
          </form>
          <div className="auth-switch">{mode === "register" ? "Already a member?" : "New to GERSA?"} <button onClick={() => {setMode(mode === "register" ? "login" : "register"); setNotice("");}}>{mode === "register" ? "Log in" : "Create an account"}</button></div>
        </div>
      </div>}
    </div>
  );
}