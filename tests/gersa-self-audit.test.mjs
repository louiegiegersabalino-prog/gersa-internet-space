import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequestGet } from "../functions/api/self-audit.js";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const env = {
  SUPABASE_URL: "https://supabase.example",
  SUPABASE_ANON_KEY: "public-anon-key"
};
const authRequest = (scope = "runtime", origin = "https://gersa-internet-space.pages.dev") => new Request(`${origin}/api/self-audit?scope=${scope}`, {
  headers: { Authorization: "Bearer valid-session-token" }
});

describe("GERSA Self-Audit runtime endpoint", () => {
  it("denies a verified ordinary member even when the handler is called directly", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({
      id: "member-1",
      app_metadata: { role: "member" },
      user_metadata: { role: "admin" }
    }));
    vi.stubGlobal("fetch", fetchMock);
    const response = await onRequestGet({ request: authRequest("runtime"), env });
    expect(response.status).toBe(404);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("requires an authenticated session", async () => {
    const response = await onRequestGet({ request: new Request("https://gersa.example/api/self-audit"), env });
    expect(response.status).toBe(401);
  });

  it("reports runtime configuration without exposing secret values or running paid services", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ id: "admin-1", app_metadata: { role: "admin" } }));
    vi.stubGlobal("fetch", fetchMock);
    const response = await onRequestGet({
      request: authRequest(),
      env: { ...env, GEMINI_API_KEY: "do-not-return-this-secret", GROQ_API_KEY: "another-secret", AI: { run: vi.fn() } }
    });
    const result = await response.json();
    const serialized = JSON.stringify(result);
    expect(response.status).toBe(200);
    expect(result.mode).toBe("read-only-runtime");
    expect(result.overall_status).toBe("healthy");
    expect(result.checks.find(check => check.id === "ai-providers").detail).toContain("Gemini, Groq");
    expect(result.checks.find(check => check.id === "paid-generation").status).toBe("not_checked");
    expect(serialized).not.toContain("do-not-return-this-secret");
    expect(serialized).not.toContain("another-secret");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not return Supabase configuration details when the server is misconfigured", async () => {
    const response = await onRequestGet({
      request: new Request("https://gersa.example/api/self-audit", { headers: { Authorization: "Bearer valid-session-token" } }),
      env: {}
    });
    const result = await response.json();
    expect(response.status).toBe(503);
    expect(result.error).not.toContain("SUPABASE_URL");
  });

  it("rejects unknown audit scopes", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ id: "admin-1", app_metadata: { role: "admin" } }));
    vi.stubGlobal("fetch", fetchMock);
    const response = await onRequestGet({ request: authRequest("unknown"), env });
    expect(response.status).toBe(400);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("scans a bounded public source set and withholds matched secret-like values", async () => {
    const tree = {
      truncated: false,
      tree: [
        { type: "blob", path: "src/example.js", size: 120 },
        { type: "blob", path: "docs/guide.md", size: 120 },
        { type: "blob", path: "src/huge.js", size: 200000 }
      ]
    };
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: "admin-1", app_metadata: { role: "admin" } }))
      .mockResolvedValueOnce(Response.json(tree))
      .mockResolvedValueOnce(new Response('const value = eval(input);\nconst API_KEY = "super-secret-value-123456789";', { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const previewSha = "a".repeat(40);
    const response = await onRequestGet({
      request: authRequest("code"),
      env: { ...env, CF_PAGES_BRANCH: "integration/preview", CF_PAGES_COMMIT_SHA: previewSha }
    });
    const result = await response.json();
    const serialized = JSON.stringify(result);
    expect(response.status).toBe(200);
    expect(result.mode).toBe("read-only-source-code");
    expect(result.scanned_file_count).toBe(1);
    expect(result.findings.some(item => item.id === "dynamic-code-execution" && item.line === 1)).toBe(true);
    expect(result.findings.some(item => item.id === "credential-literal")).toBe(true);
    expect(serialized).not.toContain("super-secret-value-123456789");
    expect(result.branch).toBe("integration/preview");
    expect(String(fetchMock.mock.calls[1][0])).toContain(`/git/trees/${previewSha}?recursive=1`);
    expect(String(fetchMock.mock.calls[2][0])).toContain(`/${previewSha}/src/example.js`);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("prioritizes One Brain, authentication, and image-storage files before the bounded scan limit", async () => {
    const criticalPaths = [
      "functions/api/_middleware.js",
      "functions/_lib/one-brain/production.js",
      "functions/_lib/one-brain/core.js",
      "functions/_lib/one-brain/router.js",
      "functions/_lib/one-brain/capability-registry.js",
      "functions/_lib/one-brain/input-understanding.js",
      "functions/_lib/image-generation.js",
      "functions/api/_lib/usage-limit.js",
      "src/lib/chat-message-attachments.js",
      "src/lib/generated-image-storage.js",
      "src/components/ChatComposer.jsx",
      "src/components/ConversationMessages.jsx",
      "src/components/AdminDashboard.jsx",
      "src/components/SelfAudit.jsx"
    ];
    const tree = {
      truncated: false,
      tree: [
        ...criticalPaths.map(path => ({ type: "blob", path, size: 200 })),
        ...Array.from({ length: 50 }, (_, index) => ({
          type: "blob",
          path: `src/filler-${String(index).padStart(2, "0")}.js`,
          size: 100
        }))
      ]
    };
    const requestedPaths = [];
    const fetchMock = vi.fn(async url => {
      const target = String(url);
      if (target.endsWith("/auth/v1/user")) {
        return Response.json({ id: "admin-1", app_metadata: { role: "admin" } });
      }
      if (target.includes("/git/trees/")) return Response.json(tree);
      if (target.includes("raw.githubusercontent.com")) {
        requestedPaths.push(target.split("/integration/one-brain-admin-mobile/")[1]);
        return new Response("export const safe = true;", { status: 200 });
      }
      return new Response("", { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequestGet({
      request: authRequest("code"),
      env: { ...env, CF_PAGES_BRANCH: "integration/one-brain-admin-mobile" }
    });
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.scan_limit).toBe(40);
    expect(result.scanned_file_count).toBe(40);
    for (const path of criticalPaths) expect(requestedPaths).toContain(path);
    expect(result.truncated).toBe(true);
  });
});


describe("GERSA Self-Audit AI consistency scope", () => {
  it("checks shared routing, conversation context, and provider identity without calling AI providers", async () => {
    const files = {
      "functions/api/chat.js": 'createProductionOneBrain({ body.conversationId, loadConversationHistory, user_id, messagesUrl.searchParams.set("limit", "12"), totalCharacters > 18000, resolveChatProvider, const prepared = await brain.prepare({}), if (!IMAGE_QUOTA_CAPABILITIES.has(prepared.capability)) enforceUsageLimit({}), const result = await prepared.execute() })',
      "functions/api/image.js": 'createOneBrain({ createCapabilityRegistry, id: "image_generation", const prepared = await brain.prepare({}), const result = await prepared.execute(), authHeader.startsWith("Bearer "), if (!authResponse.ok) {',
      "functions/_lib/one-brain/production.js": 'createOneBrain({ createCapabilityRegistry, resolveOneBrainCapability })',
      "functions/_lib/one-brain/core.js": 'routeOneBrainIntent capability_unavailable needsClarification',
      "functions/_lib/one-brain/router.js": 'resolveOneBrainCapability image_generation dragon gawan isIncompleteImageRequest',
      "functions/_lib/one-brain/capability-registry.js": 'export function createCapabilityRegistry() {}',
      "functions/_lib/one-brain/input-understanding.js": 'createBaselineInputUnderstanding',
      "functions/_lib/engines/index.js": 'const ENGINES = { gemini, groq, openai, anthropic }; GERSA_ALLOW_PROVIDER_FALLBACK === "true"; isProviderEligibleForAutomaticFallback',
      "functions/_lib/engines/registry.js": 'automaticRouting: "fallback"',
      "functions/_lib/engines/router-policy.js": 'export function isSafeAutomaticFallbackFailure(error) { return ["rate_limited", "upstream_unavailable", "model_unavailable", "region_unavailable"].includes(error); }',
      "functions/api/_lib/provider-policy.js": 'export const SUPPORTED_CHAT_PROVIDERS = Object.freeze(["gemini", "groq"]); export function resolveChatProvider() {}',
      "functions/_lib/engines/gemini.js": 'const GERSA_SYSTEM_INSTRUCTION = "GERSA";',
      "functions/_lib/engines/groq.js": 'const GERSA_SYSTEM_INSTRUCTION = "GERSA";',
      "functions/_lib/engines/openai.js": 'const GERSA_SYSTEM_INSTRUCTION = "GERSA";',
      "functions/_lib/engines/anthropic.js": 'const GERSA_SYSTEM_INSTRUCTION = "GERSA";',
      "functions/_lib/image-generation.js": 'generateImageForAuthenticatedUser IMAGE_MODEL enforceUsageLimit({ action: "image" })',
      "functions/_lib/image-model.js": 'export const IMAGE_MODEL = "test-model";',
      "functions/api/drama/generate.js": 'runEngine resolveChatProvider',
      "src/components/DramaCreator.jsx": 'fetch("/api/drama/generate")'
    };
    const aiPaths = Object.keys(files);
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ id: "admin-1", app_metadata: { role: "admin" } }));
    for (const path of aiPaths) fetchMock.mockResolvedValueOnce(new Response(files[path], { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequestGet({ request: authRequest("ai-consistency"), env });
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.mode).toBe("read-only-ai-consistency");
    expect(result.checks.find(item => item.id === "one-brain-production-core").status).toBe("pass");
    expect(result.checks.find(item => item.id === "conversation-context").status).toBe("pass");
    expect(result.checks.find(item => item.id === "provider-identity-policy").status).toBe("pass");
    expect(result.checks.find(item => item.id === "provider-cost-authorization").status).toBe("pass");
    expect(result.checks.find(item => item.id === "quota-before-execution").status).toBe("pass");
    expect(fetchMock).toHaveBeenCalledTimes(20);
  });
});


describe("GERSA Self-Audit database policy scope", () => {
  it("flags tables without tracked RLS and excludes proposal-only migrations", async () => {
    const tree = {
      truncated: false,
      tree: [
        { type: "blob", path: "supabase/schema.sql", size: 300 },
        { type: "blob", path: "supabase/migrations/20261213000000_unprotected.sql", size: 300 },
        { type: "blob", path: "supabase/migrations/20261214000000_proposal.sql", size: 300 }
      ]
    };
    const schema = `create table public.profiles (id uuid primary key);\nalter table public.profiles enable row level security;\ncreate policy "read own profile" on public.profiles for select using (auth.uid() = id);`;
    const unprotected = `create table public.unprotected_records (id uuid primary key);`;
    const proposal = `-- PROPOSAL ONLY: do not apply\ncreate table public.proposed_records (id uuid primary key);`;
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: "admin-1", app_metadata: { role: "admin" } }))
      .mockResolvedValueOnce(Response.json(tree))
      .mockResolvedValueOnce(new Response(unprotected, { status: 200 }))
      .mockResolvedValueOnce(new Response(proposal, { status: 200 }))
      .mockResolvedValueOnce(new Response(schema, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequestGet({ request: authRequest("database"), env });
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.mode).toBe("read-only-database-schema");
    expect(result.inspected_table_count).toBe(2);
    expect(result.findings.some(item => item.id === "table-rls-not-enabled" && item.detail.includes("unprotected_records"))).toBe(true);
    expect(result.findings.some(item => item.detail.includes("profiles"))).toBe(false);
    expect(result.proposal_files_excluded).toContain("supabase/migrations/20261214000000_proposal.sql");
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });
});


describe("GERSA Self-Audit workspace integration scope", () => {
  it("checks navigation, shared chat wiring, and specialist workspace mounts without running user workflows", async () => {
    const app = `
      import ChatComposer from "./components/ChatComposer";
      import ConversationMessages from "./components/ConversationMessages";
      const navItems = [
        { id: "overview" }, { id: "ai" }, { id: "files" }, { id: "projects" },
        { id: "meta-video" }, { id: "security" }, { id: "settings" }
      ];
      const isAdminRoute = true;
      const isGersaAdmin = true;
      if (isAdminRoute && session && isGersaAdmin) return <AdminDashboard />;
      {activeSection === "files" && <MyFiles />}
      {activeSection === "projects" && <DramaCreator />}
      {activeSection === "meta-video" && <MetaVideoGenerator />}
      {activeSection === "security" && <SecurityCenter />}
      {activeSection === "settings" && <Settings />}
      <section className="ai-chat-dock">
        <ConversationMessages messages={[]} />
        <ChatComposer value="" onChange={() => {}} onSubmit={() => {}} />
      </section>
    `;
    const files = [
      ["src/App.jsx", app],
      ["src/components/MyFiles.jsx", "export default function MyFiles() {}"],
      ["src/components/DramaCreator.jsx", "export default function DramaCreator() {}"],
      ["src/components/MetaVideoGenerator.jsx", "export default function MetaVideoGenerator() {}"],
      ["src/components/AdminDashboard.jsx", 'import SelfAudit from "./SelfAudit"; export default function AdminDashboard() { return <SelfAudit />; }']
    ];
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ id: "admin-1", app_metadata: { role: "admin" } }));
    for (const [, source] of files) fetchMock.mockResolvedValueOnce(new Response(source, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequestGet({ request: authRequest("workspace"), env });
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.mode).toBe("read-only-workspace-integration");
    expect(result.overall_status).toBe("healthy");
    expect(result.checks.find(item => item.id === "shared-one-brain-entry").status).toBe("pass");
    expect(result.checks.find(item => item.id === "personal-files").status).toBe("pass");
    expect(result.checks.find(item => item.id === "story-scene").status).toBe("pass");
    expect(result.checks.find(item => item.id === "meta-video").status).toBe("pass");
    expect(result.checks.find(item => item.id === "admin-dashboard-isolation").status).toBe("pass");
    expect(fetchMock).toHaveBeenCalledTimes(6);
  });
});


describe("GERSA full website Self-Audit scope", () => {
  it("requires an authenticated member before running the combined audit", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const response = await onRequestGet({
      request: new Request("https://gersa.example/api/self-audit?scope=full"),
      env
    });
    expect(response.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns a combined read-only report without exposing provider secrets", async () => {
    const tree = { truncated: false, tree: [] };
    const fetchMock = vi.fn(async (url) => {
      const target = String(url);
      if (target.endsWith("/auth/v1/user")) return Response.json({ id: "admin-1", app_metadata: { role: "admin" } });
      if (target.includes("/git/trees/main")) return Response.json(tree);
      if (target.includes("raw.githubusercontent.com")) {
        const path = target.split("/main/")[1];
        if (path === "functions/api/chat.js") return new Response('runEngine({ message: body.message })', { status: 200 });
        if (path === "functions/api/drama/generate.js") return new Response('runEngine({ message })', { status: 200 });
        if (path === "functions/_lib/engines/index.js") return new Response('const ENGINES = {}', { status: 200 });
        if (path === "functions/_lib/engines/gemini.js" || path === "functions/_lib/engines/groq.js") return new Response('GERSA_SYSTEM_INSTRUCTION', { status: 200 });
        if (path === "functions/_lib/engines/openai.js" || path === "functions/_lib/engines/anthropic.js") return new Response('GERSA_SYSTEM_INSTRUCTION', { status: 200 });
        if (path === "src/components/DramaCreator.jsx") return new Response('/api/drama/generate', { status: 200 });
        if (path === "src/App.jsx") return new Response('const navItems = [{ id: "overview" }, { id: "ai" }, { id: "files" }, { id: "projects" }, { id: "meta-video" }, { id: "security" }, { id: "settings" }]; activeSection === "overview" && <form onSubmit={sendChat}></form>; activeSection === "ai" && <form onSubmit={sendChat}></form>; activeSection !== "ai" && <section className="ai-chat-dock"></section>; activeSection === "files" && <MyFiles />; activeSection === "projects" && <DramaCreator />; activeSection === "meta-video" && <MetaVideoGenerator />; activeSection === "security"; activeSection === "settings";', { status: 200 });
        return new Response("export default function Workspace() {}", { status: 200 });
      }
      return new Response("", { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequestGet({
      request: authRequest("full"),
      env: { ...env, GEMINI_API_KEY: "must-not-leak-provider-secret", GROQ_API_KEY: "another-hidden-secret", AI: { run: vi.fn() } }
    });
    const result = await response.json();
    const serialized = JSON.stringify(result);
    expect(response.status).toBe(200);
    expect(result.mode).toBe("read-only-full-website-audit");
    expect(result.sections).toHaveLength(6);
    expect(result.summary.paid_ai_calls).toBe(0);
    expect(result.summary.code_or_database_changes).toBe(0);
    expect(serialized).not.toContain("must-not-leak-provider-secret");
    expect(serialized).not.toContain("another-hidden-secret");
  });

  it("preserves completed sections when one independent full-audit section fails", async () => {
    const fetchMock = vi.fn(async (url) => {
      const target = String(url);
      if (target.endsWith("/auth/v1/user")) return Response.json({ id: "admin-1", app_metadata: { role: "admin" } });
      if (target.includes("/git/trees/main")) return Response.json({ truncated: false, tree: [] });
      if (target.endsWith("/src/App.jsx")) throw new Error("simulated source retrieval failure");
      if (target.includes("raw.githubusercontent.com")) return new Response("export default function Empty() {}", { status: 200 });
      return new Response("", { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequestGet({ request: authRequest("full"), env });
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.mode).toBe("read-only-full-website-audit");
    expect(result.sections).toHaveLength(6);
    expect(result.summary.sections_completed).toBeLessThan(6);
    expect(result.overall_status).toBe("partial");
    expect(result.sections.some(section => section.completed === false)).toBe(true);
  });

  it("checks the public website and key web assets without authentication secrets", async () => {
    const homepage = new Response('<!doctype html><html lang="en"><head><title>GERSA</title><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="GERSA workspace"><link rel="canonical" href="https://gersa-internet-space.pages.dev"><meta property="og:title" content="GERSA"></head><body><main><p>future AI workspace</p></main></body></html>', {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "content-security-policy": "default-src 'self'",
        "strict-transport-security": "max-age=31536000",
        "x-content-type-options": "nosniff",
        "x-frame-options": "DENY",
        "referrer-policy": "strict-origin-when-cross-origin",
        "permissions-policy": "camera=(), microphone=()"
      }
    });
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: "admin-1", app_metadata: { role: "admin" } }))
      .mockResolvedValueOnce(homepage)
      .mockResolvedValueOnce(new Response("User-agent: *\\nAllow: /", { status: 200, headers: { "content-type": "text/plain" } }))
      .mockResolvedValueOnce(new Response("<urlset></urlset>", { status: 200, headers: { "content-type": "application/xml" } }))
      .mockResolvedValueOnce(new Response('{"name":"GERSA","short_name":"GERSA","start_url":"/"}', { status: 200, headers: { "content-type": "application/manifest+json" } }))
      .mockResolvedValueOnce(new Response('self.addEventListener("fetch", () => {}); caches.open("shell");', { status: 200, headers: { "content-type": "text/javascript" } }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequestGet({ request: authRequest("live-website", "https://f60dd74c.gersa-internet-space.pages.dev"), env });
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.mode).toBe("read-only-live-website");
    expect(result.website).toBe("https://f60dd74c.gersa-internet-space.pages.dev");
    expect(result.checks.find(item => item.id === "live-homepage").status).toBe("pass");
    expect(result.checks.find(item => item.id === "live-title").status).toBe("pass");
    expect(result.checks.find(item => item.id === "live-viewport").status).toBe("pass");
    expect(result.checks.find(item => item.id === "live-language").status).toBe("pass");
    expect(result.checks.find(item => item.id === "live-main-landmark").status).toBe("pass");
    expect(result.checks.find(item => item.id === "live-landing-copy").status).toBe("warning");
    expect(result.checks.find(item => item.id === "asset-robots.txt").status).toBe("pass");
    expect(result.checks.find(item => item.id === "asset-sitemap.xml").status).toBe("pass");
    expect(result.checks.find(item => item.id === "asset-manifest.webmanifest").status).toBe("pass");
    expect(result.checks.find(item => item.id === "asset-service-worker.js").status).toBe("pass");
    expect(result.checks.find(item => item.id === "browser-mobile-rendering").status).toBe("not_checked");
    expect(result.checks.find(item => item.id === "browser-keyboard-access").status).toBe("not_checked");
    expect(result.checks.find(item => item.id === "browser-interactions").status).toBe("not_checked");
    expect(result.checks.find(item => item.id === "browser-performance").status).toBe("not_checked");
    expect(fetchMock).toHaveBeenCalledTimes(6);
  });
});
