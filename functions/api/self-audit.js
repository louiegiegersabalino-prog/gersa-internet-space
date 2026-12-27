import { getSupabaseConfig } from "./_lib/supabase-config.js";

const PROVIDERS = [
  ["Gemini", "GEMINI_API_KEY"],
  ["Groq", "GROQ_API_KEY"],
  ["OpenAI", "OPENAI_API_KEY"],
  ["Anthropic", "ANTHROPIC_API_KEY"]
];
const REPOSITORY = "louiegiegersabalino-prog/gersa-internet-space";
const SOURCE_FILE_LIMIT = 40;
const SOURCE_FILE_BYTES_LIMIT = 100_000;
const SOURCE_SCAN_TIMEOUT_MS = 12_000;
const SOURCE_SCAN_PRIORITY = [
  "src/App.jsx",
  "src/components/MyFiles.jsx",
  "src/components/DramaCreator.jsx",
  "src/components/MetaVideoGenerator.jsx",
  "src/components/AdminDashboard.jsx",
  "src/components/SelfAudit.jsx",
  "src/components/ChatComposer.jsx",
  "src/components/ConversationMessages.jsx",
  "functions/api/_middleware.js",
  "functions/api/chat.js",
  "functions/api/image.js",
  "functions/api/self-audit.js",
  "functions/api/drama/generate.js",
  "functions/api/_lib/supabase-config.js",
  "functions/api/_lib/usage-limit.js",
  "functions/_lib/one-brain/production.js",
  "functions/_lib/one-brain/core.js",
  "functions/_lib/one-brain/router.js",
  "functions/_lib/one-brain/capability-registry.js",
  "functions/_lib/one-brain/input-understanding.js",
  "functions/_lib/image-generation.js",
  "functions/_lib/engines/index.js",
  "functions/_lib/engines/registry.js",
  "functions/_lib/engines/router-policy.js",
  "functions/api/_lib/provider-policy.js",
  "functions/_lib/engines/gemini.js",
  "functions/_lib/engines/groq.js",
  "functions/_lib/engines/openai.js",
  "functions/_lib/engines/anthropic.js",
  "functions/_lib/intelligence/orchestrator.js",
  "src/lib/chat-message-attachments.js",
  "src/lib/generated-image-storage.js",
  "src/lib/supabase.js"
];


function getRepositoryAuditRef(env = {}) {
  const commitSha = typeof env.CF_PAGES_COMMIT_SHA === "string" &&
    /^[a-f0-9]{40}$/i.test(env.CF_PAGES_COMMIT_SHA)
    ? env.CF_PAGES_COMMIT_SHA
    : null;
  const branch = typeof env.CF_PAGES_BRANCH === "string" &&
    /^[A-Za-z0-9._/-]{1,200}$/.test(env.CF_PAGES_BRANCH)
    ? env.CF_PAGES_BRANCH
    : "main";
  return { ref: commitSha || branch, branch, commitSha };
}

function getLiveAuditOrigin(request) {
  const url = new URL(request.url);
  const hostname = url.hostname.toLowerCase();
  const isGersaPagesHost = hostname === "gersa-internet-space.pages.dev" ||
    hostname.endsWith(".gersa-internet-space.pages.dev");
  if (url.protocol !== "https:" || !isGersaPagesHost) {
    throw new Error("Live website audit is only available from an official GERSA Pages deployment.");
  }
  return url.origin;
}

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store, max-age=0", Pragma: "no-cache" }
  });
}

async function verifyMember(request, env) {
  const config = getSupabaseConfig(env);
  if (config.errorCode) return { error: json({ error: "GERSA runtime configuration is incomplete. Please contact the administrator." }, 503) };

  const authorization = request.headers.get("Authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!token) return { error: json({ error: "Please sign in to run Self-Audit." }, 401) };

  const authResponse = await fetch(`${config.supabaseUrl}/auth/v1/user`, {
    method: "GET",
    headers: { apikey: config.anonKey, Authorization: `Bearer ${token}` }
  });
  if (!authResponse.ok) return { error: json({ error: "Your session is invalid. Please sign in again." }, 401) };
  const user = await authResponse.json();
  if (user?.app_metadata?.role !== "admin") {
    return { error: json({ error: "Not found." }, 404) };
  }
  return { config };
}

function scanSourceText(path, source) {
  const findings = [];
  const rules = [
    {
      id: "dynamic-code-execution",
      severity: "high",
      title: "Dynamic code execution",
      pattern: /\beval\s*\(|\bnew\s+Function\s*\(/g,
      detail: "Dynamic code execution can turn untrusted input into executable code. Confirm the input is fully trusted or replace this pattern."
    },
    {
      id: "unsafe-html-rendering",
      severity: "medium",
      title: "Potentially unsafe HTML rendering",
      pattern: /dangerouslySetInnerHTML\s*=|\.innerHTML\s*=|insertAdjacentHTML\s*\(/g,
      detail: "Direct HTML insertion can create cross-site scripting risk when content is not safely sanitized."
    },
    {
      id: "service-role-reference",
      severity: "critical",
      title: "Supabase service-role credential reference",
      pattern: /SUPABASE_SERVICE_ROLE_KEY|service_role/g,
      detail: "A service-role credential reference was found in tracked source. Verify that no actual service-role secret is committed or exposed to browser code."
    },
    {
      id: "credential-literal",
      severity: "critical",
      title: "Possible hard-coded credential",
      pattern: /(?:api[_-]?key|secret|access[_-]?token|private[_-]?key)\s*[:=]\s*["'`][A-Za-z0-9_./+=-]{20,}["'`]/gi,
      detail: "A credential-like literal was detected. The matched value is deliberately withheld; verify whether it is a real secret or a harmless test/example value."
    },
    {
      id: "provider-key-literal",
      severity: "critical",
      title: "Possible provider key literal",
      pattern: /(?:sk-[A-Za-z0-9_-]{20,}|AIza[A-Za-z0-9_-]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|xox[baprs]-[A-Za-z0-9-]{20,})/g,
      detail: "A string resembles a known provider credential format. The value is withheld from the report."
    }
  ];

  for (const rule of rules) {
    rule.pattern.lastIndex = 0;
    let match;
    while ((match = rule.pattern.exec(source)) !== null) {
      const line = source.slice(0, match.index).split("\n").length;
      findings.push({
        id: rule.id,
        severity: rule.severity,
        title: rule.title,
        file: path,
        line,
        detail: rule.detail
      });
      if (findings.length >= 60) return findings;
      if (match[0].length === 0) rule.pattern.lastIndex++;
    }
  }

  if (/Access-Control-Allow-Origin\s*["':=,]+\s*\*/i.test(source) &&
      /Access-Control-Allow-Credentials\s*["':=,]+\s*true/i.test(source)) {
    findings.push({
      id: "cors-wildcard-credentials",
      severity: "high",
      title: "Wildcard CORS with credentials",
      file: path,
      line: 1,
      detail: "The same file appears to allow wildcard origins and credentials. Review the actual response behavior and restrict trusted origins."
    });
  }
  return findings;
}

async function runRepositoryCodeAudit(env) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SOURCE_SCAN_TIMEOUT_MS);
  try {
    const treeResponse = await fetch(
      `https://api.github.com/repos/${REPOSITORY}/git/trees/${getRepositoryAuditRef(env).ref}?recursive=1`,
      { headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, signal: controller.signal }
    );
    if (!treeResponse.ok) throw new Error("GitHub source index is temporarily unavailable.");
    const tree = await treeResponse.json();
    if (!Array.isArray(tree.tree)) throw new Error("GitHub returned an invalid source index.");

    const candidates = tree.tree
      .filter(entry => entry.type === "blob" && entry.size > 0 && entry.size <= SOURCE_FILE_BYTES_LIMIT)
      .map(entry => entry.path)
      .filter(path =>
        (/^(src|functions|packages)\//.test(path) || /^(wrangler\.jsonc?|vite\.config\.[cm]?js|package\.json)$/.test(path)) &&
        /\.(?:js|jsx|mjs|cjs|ts|tsx|json|jsonc|html|toml|ya?ml)$/.test(path) &&
        !/(?:^|\/)(?:node_modules|dist|coverage|\.git|vendor|\.next)\//.test(path) &&
        !/(?:^|\/)(?:package-lock|pnpm-lock|yarn\.lock)/.test(path)
      )
      .sort((left, right) => {
        const leftPriority = SOURCE_SCAN_PRIORITY.indexOf(left);
        const rightPriority = SOURCE_SCAN_PRIORITY.indexOf(right);
        const leftRank = leftPriority === -1 ? Number.MAX_SAFE_INTEGER : leftPriority;
        const rightRank = rightPriority === -1 ? Number.MAX_SAFE_INTEGER : rightPriority;
        return leftRank - rightRank || left.localeCompare(right);
      });

    const selected = candidates.slice(0, SOURCE_FILE_LIMIT);
    const findings = [];
    const scannedFiles = [];
    const failures = [];
    for (let index = 0; index < selected.length; index += 5) {
      const batch = selected.slice(index, index + 5);
      const results = await Promise.all(batch.map(async path => {
        const response = await fetch(`https://raw.githubusercontent.com/${REPOSITORY}/${getRepositoryAuditRef(env).ref}/${path}`, { signal: controller.signal });
        if (!response.ok) return { path, error: true };
        const source = await response.text();
        if (source.length > SOURCE_FILE_BYTES_LIMIT) return { path, error: true };
        return { path, source };
      }));
      for (const result of results) {
        if (result.error) {
          failures.push(result.path);
          continue;
        }
        scannedFiles.push(result.path);
        findings.push(...scanSourceText(result.path, result.source));
      }
    }

    const truncated = candidates.length > selected.length || tree.truncated === true;
    return {
      mode: "read-only-source-code",
      generated_at: new Date().toISOString(),
      repository: REPOSITORY,
      branch: getRepositoryAuditRef(env).branch,
      scanned_file_count: scannedFiles.length,
      eligible_file_count: candidates.length,
      scan_limit: SOURCE_FILE_LIMIT,
      truncated,
      failed_files: failures,
      findings: findings.slice(0, 60),
      overall_status: failures.length || truncated
        ? "partial"
        : findings.some(item => item.severity === "critical" || item.severity === "high")
          ? "attention"
          : findings.length
            ? "review"
            : "healthy",
      disclaimer: "Static pattern scan only. Findings require human verification; absence of findings does not prove the code is secure. No source code or secret values are included in this report."
    };
  } finally {
    clearTimeout(timer);
  }
}


const AI_AUDIT_FILES = [
  "functions/api/chat.js",
  "functions/api/image.js",
  "functions/_lib/one-brain/production.js",
  "functions/_lib/one-brain/core.js",
  "functions/_lib/one-brain/router.js",
  "functions/_lib/one-brain/capability-registry.js",
  "functions/_lib/one-brain/input-understanding.js",
  "functions/_lib/engines/index.js",
  "functions/_lib/engines/registry.js",
  "functions/_lib/engines/router-policy.js",
  "functions/api/_lib/provider-policy.js",
  "functions/_lib/engines/gemini.js",
  "functions/_lib/engines/groq.js",
  "functions/_lib/engines/openai.js",
  "functions/_lib/engines/anthropic.js",
  "functions/_lib/image-generation.js",
  "functions/_lib/image-model.js",
  "functions/api/drama/generate.js",
  "src/components/DramaCreator.jsx"
];

async function runAIConsistencyAudit(env) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SOURCE_SCAN_TIMEOUT_MS);
  try {
    const entries = await Promise.all(AI_AUDIT_FILES.map(async path => {
      const response = await fetch(`https://raw.githubusercontent.com/${REPOSITORY}/${getRepositoryAuditRef(env).ref}/${path}`, { signal: controller.signal });
      if (!response.ok) return { path, source: null };
      const source = await response.text();
      return { path, source: source.length <= SOURCE_FILE_BYTES_LIMIT ? source : null };
    }));
    const byPath = Object.fromEntries(entries.map(entry => [entry.path, entry.source]));
    const findings = [];
    const add = (id, title, status, detail, files = []) => findings.push({ id, title, status, detail, files });
    const chat = byPath["functions/api/chat.js"] || "";
    const imageApi = byPath["functions/api/image.js"] || "";
    const production = byPath["functions/_lib/one-brain/production.js"] || "";
    const core = byPath["functions/_lib/one-brain/core.js"] || "";
    const router = byPath["functions/_lib/one-brain/router.js"] || "";
    const registry = byPath["functions/_lib/one-brain/capability-registry.js"] || "";
    const input = byPath["functions/_lib/one-brain/input-understanding.js"] || "";
    const image = byPath["functions/_lib/image-generation.js"] || "";
    const imageModel = byPath["functions/_lib/image-model.js"] || "";
    const drama = byPath["functions/api/drama/generate.js"] || "";
    const dramaCreator = byPath["src/components/DramaCreator.jsx"] || "";
    const engineIndex = byPath["functions/_lib/engines/index.js"] || "";
    const providerPolicy = byPath["functions/api/_lib/provider-policy.js"] || "";
    const providerRegistry = byPath["functions/_lib/engines/registry.js"] || "";
    const routerPolicy = byPath["functions/_lib/engines/router-policy.js"] || "";

    const coreFilesAvailable = Boolean(chat && production && core && router && registry && input);
    add("one-brain-production-core", "One Brain production orchestration",
      coreFilesAvailable &&
      /createProductionOneBrain/.test(chat) &&
      /createOneBrain/.test(production) &&
      /routeOneBrainIntent/.test(core) &&
      /createCapabilityRegistry/.test(production) &&
      /resolveOneBrainCapability/.test(router)
        ? "pass" : "warning",
      coreFilesAvailable
        ? "Checks that the authenticated chat endpoint reaches the production One Brain, intent router, capability registry, and input-understanding layer. This verifies source wiring, not live response quality."
        : "One or more current One Brain core files could not be inspected.",
      ["functions/api/chat.js", "functions/_lib/one-brain/production.js", "functions/_lib/one-brain/core.js", "functions/_lib/one-brain/router.js", "functions/_lib/one-brain/capability-registry.js", "functions/_lib/one-brain/input-understanding.js"]);

    const hasConversationContext = /body\.conversationId\b/.test(chat) &&
      /loadConversationHistory/.test(chat) &&
      /user_id/.test(chat) &&
      /messagesUrl\.searchParams\.set\(["']limit["'],\s*["']12["']\)/.test(chat) &&
      /totalCharacters\s*>\s*18000/.test(chat);
    add("conversation-context", "Conversation context forwarding",
      hasConversationContext ? "pass" : "warning",
      hasConversationContext
        ? "The chat endpoint loads a bounded recent transcript only after confirming the conversation belongs to the authenticated member. Verify provider-level behavior and long-thread quality separately."
        : "The main chat endpoint does not show the expected ownership-checked, bounded conversation context flow.",
      ["functions/api/chat.js"]);

    const providerFiles = ["gemini", "groq", "openai", "anthropic"];
    const providerStatus = providerFiles.map(name => {
      const source = byPath[`functions/_lib/engines/${name}.js`] || "";
      return { name, available: Boolean(source), hasIdentity: /GERSA_SYSTEM_INSTRUCTION/.test(source) };
    });
    const missingIdentity = providerStatus.filter(item => item.available && !item.hasIdentity).map(item => item.name);
    const unavailableProviders = providerStatus.filter(item => !item.available).map(item => item.name);
    add("provider-identity-policy", "Consistent GERSA identity instructions",
      missingIdentity.length || unavailableProviders.length ? "warning" : "pass",
      missingIdentity.length
        ? `GERSA identity instruction markers were not detected in: ${missingIdentity.join(", ")}.`
        : unavailableProviders.length
          ? `Could not inspect provider adapters: ${unavailableProviders.join(", ")}.`
          : "GERSA identity instruction markers were detected in all inspected provider adapters. Prompt equivalence still requires deeper review.",
      providerFiles.map(name => `functions/_lib/engines/${name}.js`));

    const memberProviderAllowlist =
      /SUPPORTED_CHAT_PROVIDERS\s*=\s*Object\.freeze\(\["gemini",\s*"groq"\]\)/.test(providerPolicy) &&
      /resolveChatProvider/.test(chat) &&
      /resolveChatProvider/.test(drama) &&
      !/provider\s*:\s*["'](?:openai|anthropic|claude|groq)["']/.test(dramaCreator);
    const fallbackApprovalGate =
      /GERSA_ALLOW_PROVIDER_FALLBACK/.test(engineIndex) &&
      /===\s*["']true["']/.test(engineIndex) &&
      /isProviderEligibleForAutomaticFallback/.test(engineIndex) &&
      /automaticRouting:\s*["']fallback["']/.test(providerRegistry);
    const safeFallbackPolicy = (() => {
      const match = routerPolicy.match(/export function isSafeAutomaticFallbackFailure[\s\S]*?}/);
      return Boolean(match && !match[0].includes("network_error"));
    })();
    add("provider-cost-authorization", "Member provider allowlist and fallback approval",
      memberProviderAllowlist && fallbackApprovalGate && safeFallbackPolicy ? "pass" : "warning",
      memberProviderAllowlist && fallbackApprovalGate && safeFallbackPolicy
        ? "Member chat and Drama Creator APIs are restricted to Gemini/Groq; the Drama Creator UI does not hardcode a provider. Cross-provider fallback requires the explicit owner flag and excludes ambiguous network failures. This is source wiring only; it does not inspect secret values or provider billing."
        : "Could not confirm the shared member-provider allowlist, explicit fallback approval gate, or safe failure classification.",
      ["functions/api/chat.js", "functions/api/drama/generate.js", "functions/api/_lib/provider-policy.js", "functions/_lib/engines/index.js", "functions/_lib/engines/registry.js", "functions/_lib/engines/router-policy.js"]);

    const quotaOrderVerified =
      /const prepared = await brain\.prepare[\s\S]*?IMAGE_QUOTA_CAPABILITIES\.has\(prepared\.capability\)[\s\S]*?enforceUsageLimit[\s\S]*?const result = await prepared\.execute/.test(chat);
    add("quota-before-execution", "Quota-before-execution boundary",
      quotaOrderVerified ? "pass" : "warning",
      quotaOrderVerified
        ? "The chat endpoint prepares and routes before applying chat quota, then executes only after the quota gate. Image capabilities are excluded from chat quota because their authenticated image handler owns the image quota."
        : "Could not confirm the prepare → capability-specific quota → execute order in the chat endpoint.",
      ["functions/api/chat.js", "functions/_lib/one-brain/core.js", "functions/_lib/image-generation.js"]);

    const dramaOneBrainRouting =
      drama.includes("createOneBrain({") &&
      drama.includes('primary_intent: "drama_creation"') &&
      drama.includes("createCapabilityRegistry([") &&
      drama.includes('id: "drama_generation"');
    const dramaPrepareIndex = drama.indexOf("const prepared = await brain.prepare");
    const dramaQuotaIndex = drama.indexOf('action: "drama"', dramaPrepareIndex);
    const dramaExecuteIndex = drama.indexOf("const brainResult = await prepared.execute()", dramaQuotaIndex);
    const dramaQuotaOrder = dramaPrepareIndex >= 0 &&
      dramaQuotaIndex > dramaPrepareIndex &&
      dramaExecuteIndex > dramaQuotaIndex;
    add("drama-one-brain-routing", "Drama Creator One Brain capability routing",
      dramaOneBrainRouting && dramaQuotaOrder ? "pass" : "warning",
      dramaOneBrainRouting && dramaQuotaOrder
        ? "Story & Scene Creator routes through the registered One Brain drama_generation capability, checks the authenticated drama quota after preparation, and executes only after the quota gate."
        : "Could not confirm that Drama Creator uses One Brain preparation, the registered drama_generation capability, and quota-before-execution ordering.",
      ["functions/api/drama/generate.js", "functions/_lib/one-brain/core.js", "functions/_lib/one-brain/capability-registry.js", "functions/_lib/one-brain/router.js"]);

    const imageBindingGuard = /env\.AI\s*&&\s*typeof\s+env\.AI\.run\s*===\s*["']function["']/.test(production);
    const imageHandlerConnected = /generateImageForAuthenticatedUser/.test(production) &&
      /image_generation/.test(production) && /generateImageForAuthenticatedUser/.test(image);
    const imageApiOneBrain = imageApi.includes("createOneBrain({") &&
      imageApi.includes("createCapabilityRegistry([") &&
      imageApi.includes('id: "image_generation"') &&
      imageApi.includes("const prepared = await brain.prepare") &&
      imageApi.includes("const result = await prepared.execute()");
    const imageApiAuthGate = imageApi.includes('authHeader.startsWith("Bearer ")') &&
      imageApi.includes('if (!authResponse.ok)');
    const imageQuotaGate = /enforceUsageLimit/.test(image) &&
      /action:\s*["']image["']/.test(image);
    add("image-generation-wiring", "Image generation One Brain, authentication, quota, and runtime binding",
      imageHandlerConnected && imageBindingGuard && imageApiOneBrain && imageApiAuthGate &&
      imageQuotaGate && /IMAGE_MODEL/.test(image) && /IMAGE_MODEL\s*=/.test(imageModel)
        ? "pass" : "warning",
      imageHandlerConnected && imageBindingGuard && imageApiOneBrain && imageApiAuthGate && imageQuotaGate
        ? "The image API validates the member session, prepares and executes the registered One Brain image_generation capability, and delegates to an authenticated handler that enforces the image quota before provider work. Cloudflare AI binding and model configuration are source-checked only; live availability is not proven."
        : "Could not confirm the complete image path: One Brain routing, member authentication, image-specific quota enforcement, or Cloudflare AI runtime binding.",
      ["functions/api/image.js", "functions/_lib/one-brain/production.js", "functions/_lib/image-generation.js", "functions/_lib/image-model.js"]);

    const imageUnavailableHonesty = /capability_unavailable/.test(core) &&
      /needsClarification|clarification/.test(core);
    add("capability-availability-honesty", "Unavailable capability handling",
      imageUnavailableHonesty ? "pass" : "warning",
      imageUnavailableHonesty
        ? "The One Brain core has a capability-unavailable path. Verify that the chat API exposes it clearly without allowing a text model to claim an unavailable image tool."
        : "Could not confirm an explicit unavailable-capability response path in the One Brain core.",
      ["functions/_lib/one-brain/core.js", "functions/_lib/one-brain/capability-registry.js"]);

    const naturalImageRouting = /image_generation/.test(router) &&
      /dragon/.test(router) && /gawan/.test(router) &&
      /isIncompleteImageRequest/.test(router);
    add("natural-image-intent-routing", "Natural Filipino and English image requests",
      naturalImageRouting ? "pass" : "warning",
      naturalImageRouting
        ? "Source patterns cover natural-language image requests and incomplete image prompts. Run behavioral tests for representative Filipino, English, and Taglish prompts."
        : "Natural-language or incomplete image request routing patterns were not fully detected.",
      ["functions/_lib/one-brain/router.js"]);

    const specialistWorkflow = /\/api\/drama\/generate/.test(byPath["src/components/DramaCreator.jsx"] || "") &&
      Boolean(drama) && /runEngine|createProductionOneBrain/.test(drama);
    add("specialist-workflow", "Story & Scene Creator workflow",
      specialistWorkflow ? "pass" : "warning",
      specialistWorkflow
        ? "Story & Scene Creator has a dedicated server workflow. This is a specialist execution path, not proof of a separate AI brain."
        : "The Story & Scene Creator server workflow could not be confirmed.",
      ["src/components/DramaCreator.jsx", "functions/api/drama/generate.js"]);
    const failed = entries.filter(entry => !entry.source).map(entry => entry.path);
    const warnings = findings.some(item => item.status === "warning");
    return {
      mode: "read-only-ai-consistency",
      generated_at: new Date().toISOString(),
      repository: REPOSITORY,
      branch: getRepositoryAuditRef(env).branch,
      inspected_file_count: entries.length - failed.length,
      expected_file_count: AI_AUDIT_FILES.length,
      failed_files: failed,
      checks: findings,
      overall_status: failed.length ? "partial" : warnings ? "attention" : "healthy",
      disclaimer: "Static architecture checks only. They do not execute models or prove response quality, safety, or behavioral equivalence. Findings require human review; no AI provider was called and no code or data was changed."
    };
  } finally {
    clearTimeout(timer);
  }
}


async function runDatabasePolicyAudit(env) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SOURCE_SCAN_TIMEOUT_MS);
  try {
    const treeResponse = await fetch(`https://api.github.com/repos/${REPOSITORY}/git/trees/${getRepositoryAuditRef(env).ref}?recursive=1`, {
      headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      signal: controller.signal
    });
    if (!treeResponse.ok) throw new Error("GitHub migration index is temporarily unavailable.");
    const tree = await treeResponse.json();
    const files = (tree.tree || [])
      .filter(entry => entry.type === "blob" && entry.size > 0 && entry.size <= SOURCE_FILE_BYTES_LIMIT)
      .map(entry => entry.path)
      .filter(path => path === "supabase/schema.sql" || /^supabase\/migrations\/.*\.sql$/.test(path))
      .sort();
    const selected = files.slice(0, 30);
    const contents = [];
    const failedFiles = [];
    for (let index = 0; index < selected.length; index += 5) {
      const batch = await Promise.all(selected.slice(index, index + 5).map(async path => {
        const response = await fetch(`https://raw.githubusercontent.com/${REPOSITORY}/${getRepositoryAuditRef(env).ref}/${path}`, { signal: controller.signal });
        if (!response.ok) return { path, text: null };
        return { path, text: await response.text() };
      }));
      for (const item of batch) {
        if (item.text === null) failedFiles.push(item.path);
        else contents.push(item);
      }
    }

    const sql = contents.filter(item => !/PROPOSAL ONLY/i.test(item.text));
    const tables = new Map();
    for (const file of sql) {
      const createPattern = /create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?([a-z_][a-z0-9_]*)\s*\(/gi;
      let match;
      while ((match = createPattern.exec(file.text))) {
        const name = match[1].toLowerCase();
        if (!tables.has(name)) tables.set(name, { name, createdIn: file.path, rls: false, policies: [] });
      }
      for (const table of tables.values()) {
        const escaped = table.name;
        if (new RegExp(`alter\\s+table\\s+(?:if\\s+exists\\s+)?(?:public\\.)?${escaped}\\s+enable\\s+row\\s+level\\s+security`, "i").test(file.text)) table.rls = true;
        const policyPattern = new RegExp(`create\\s+policy\\s+["']?[^"']*["']?\\s+on\\s+(?:public\\.)?${escaped}\\b`, "gi");
        let policy;
        while ((policy = policyPattern.exec(file.text))) table.policies.push(file.path);
      }
    }

    const findings = [];
    for (const table of tables.values()) {
      if (!table.rls) findings.push({
        id: "table-rls-not-enabled", severity: "high", title: "RLS not found in tracked SQL",
        file: table.createdIn, line: 1,
        detail: `Table public.${table.name} is created in the inspected SQL, but no ALTER TABLE ... ENABLE ROW LEVEL SECURITY statement was found in the scanned non-proposal SQL. Verify the live database before taking action.`
      });
      else if (!table.policies.length) findings.push({
        id: "table-rls-no-policy-found", severity: "medium", title: "No table policy found in tracked SQL",
        file: table.createdIn, line: 1,
        detail: `RLS is enabled for public.${table.name}, but no CREATE POLICY statement was found in the inspected SQL files. Verify intended service-role access and live policies.`
      });
    }
    const proposalFiles = contents.filter(item => /PROPOSAL ONLY/i.test(item.text)).map(item => item.path);
    return {
      mode: "read-only-database-schema",
      generated_at: new Date().toISOString(),
      repository: REPOSITORY,
      branch: getRepositoryAuditRef(env).branch,
      scanned_file_count: contents.length,
      eligible_file_count: files.length,
      scan_limit: 30,
      truncated: files.length > selected.length || tree.truncated === true,
      failed_files: failedFiles,
      inspected_table_count: tables.size,
      proposal_files_excluded: proposalFiles,
      findings,
      overall_status: failedFiles.length || files.length > selected.length ? "partial" : findings.some(item => item.severity === "high") ? "attention" : findings.length ? "review" : "healthy",
      disclaimer: "Static SQL migration inspection only. It does not connect to Supabase, inspect deployed policies, prove effective grants, or verify production database state. Proposal-only migrations are excluded. Human review is required; no database records or policies were read or changed."
    };
  } finally {
    clearTimeout(timer);
  }
}


const WORKSPACE_AUDIT_FILES = [
  "src/App.jsx",
  "src/components/MyFiles.jsx",
  "src/components/DramaCreator.jsx",
  "src/components/MetaVideoGenerator.jsx",
  "src/components/AdminDashboard.jsx"
];

async function runWorkspaceIntegrationAudit(env) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SOURCE_SCAN_TIMEOUT_MS);
  try {
    const entries = await Promise.all(WORKSPACE_AUDIT_FILES.map(async path => {
      const response = await fetch(`https://raw.githubusercontent.com/${REPOSITORY}/${getRepositoryAuditRef(env).ref}/${path}`, { signal: controller.signal });
      if (!response.ok) return { path, source: null };
      const source = await response.text();
      return { path, source: source.length <= SOURCE_FILE_BYTES_LIMIT ? source : null };
    }));
    const byPath = Object.fromEntries(entries.map(entry => [entry.path, entry.source]));
    const app = byPath["src/App.jsx"] || "";
    const checks = [];
    const add = (id, title, status, detail, files = []) => checks.push({ id, title, status, detail, files });
    const missing = entries.filter(entry => !entry.source).map(entry => entry.path);

    const navIds = ["overview", "ai", "files", "projects", "meta-video", "security", "settings"];
    const missingNav = navIds.filter(id => !new RegExp(`id: ["']${id}["']`).test(app));
    add("workspace-navigation", "Main workspace navigation",
      !missing.length && !missingNav.length ? "pass" : "warning",
      missingNav.length ? `Expected workspace navigation entries not detected: ${missingNav.join(", ")}.` : "Overview, AI Studio, My Files, Story & Scene Creator, Meta Video Generator, Security Center, and Settings navigation entries were detected.",
      ["src/App.jsx"]);

    const adminDashboard = byPath["src/components/AdminDashboard.jsx"] || "";
    const selfAuditInMemberWorkspace = /id:\\s*["']self-audit["']/.test(app) ||
      /activeSection\\s*===\\s*["']self-audit["']/.test(app) ||
      /isGersaSelfAuditRequest|formatGersaSelfAuditReport/.test(app);
    const adminDashboardProtected = /isAdminRoute/.test(app) &&
      /isGersaAdmin/.test(app) &&
      /<AdminDashboard/.test(app) &&
      /<SelfAudit/.test(adminDashboard);
    add("admin-dashboard-isolation", "Self-Audit restricted to separate admin dashboard",
      !selfAuditInMemberWorkspace && adminDashboardProtected ? "pass" : "warning",
      !selfAuditInMemberWorkspace && adminDashboardProtected
        ? "Self-Audit is absent from member workspace navigation/chat and is mounted only through the separate admin route."
        : "Self-Audit may still be exposed in the member workspace or the separate admin route is not fully protected.",
      ["src/App.jsx", "src/components/AdminDashboard.jsx"]);

    const composerImports = /import ChatComposer from ["']\.\/components\/ChatComposer["']/.test(app);
    const singleComposer = (app.match(/<ChatComposer\b/g) || []).length === 1;
    const singleMessageRenderer = (app.match(/<ConversationMessages\b/g) || []).length === 1;
    const sharedDock = app.includes("ai-chat-dock") &&
      !app.includes('activeSection !== "ai"');
    add("shared-one-brain-entry", "One shared conversation experience across member workspaces",
      composerImports && singleComposer && singleMessageRenderer && sharedDock ? "pass" : "warning",
      composerImports && singleComposer && singleMessageRenderer && sharedDock
        ? "One shared composer, message renderer, and persistent assistant dock are wired through the member workspace. This checks source structure, not visual behavior on every device."
        : "The single shared composer, message renderer, or persistent assistant dock could not be confirmed.",
      ["src/App.jsx", "src/components/ChatComposer.jsx", "src/components/ConversationMessages.jsx"]);

    const componentChecks = [
      ["personal-files", "My Files workspace", "files", "src/components/MyFiles.jsx"],
      ["story-scene", "Story & Scene Creator workspace", "projects", "src/components/DramaCreator.jsx"],
      ["meta-video", "Meta Video Generator workspace", "meta-video", "src/components/MetaVideoGenerator.jsx"]
    ];
    for (const [id, title, section, path] of componentChecks) {
      const source = byPath[path] || "";
      const mounted = new RegExp(`activeSection === ["']${section}["']\\s*&&\\s*<`).test(app);
      add(id, title, source && mounted ? "pass" : "warning",
        source && mounted
          ? "The workspace component exists and is mounted from the main application. This does not verify every interaction or backend operation."
          : "The workspace component or its application mount could not be confirmed.",
        ["src/App.jsx", path]);
    }

    const securitySettings = /activeSection === ["']security["']/.test(app) && /activeSection === ["']settings["']/.test(app);
    add("account-workspaces", "Security Center and Settings surfaces",
      securitySettings ? "pass" : "warning",
      securitySettings ? "Security Center and Settings sections are both present in the main member application." : "One or both account workspace sections were not detected.",
      ["src/App.jsx"]);

    return {
      mode: "read-only-workspace-integration",
      generated_at: new Date().toISOString(),
      repository: REPOSITORY,
      branch: getRepositoryAuditRef(env).branch,
      inspected_file_count: entries.length - missing.length,
      expected_file_count: WORKSPACE_AUDIT_FILES.length,
      failed_files: missing,
      checks,
      overall_status: missing.length ? "partial" : checks.some(item => item.status === "warning") ? "attention" : "healthy",
      disclaimer: "Static workspace wiring inspection only. It does not run browser interactions, verify live API behavior, prove accessibility, or measure visual consistency. Human review and browser testing are still required. No user data or AI generation services were accessed."
    };
  } finally {
    clearTimeout(timer);
  }
}


function buildRuntimeAuditReport(env) {
  const configuredProviders = PROVIDERS
    .filter(([, key]) => typeof env[key] === "string" && env[key].trim())
    .map(([name]) => name);
  const hasWorkersAI = Boolean(env.AI && typeof env.AI.run === "function");
  const checks = [
    { id: "authenticated-session", title: "Member authentication", status: "pass", detail: "The current session was successfully verified by Supabase Auth." },
    { id: "supabase-runtime", title: "Backend Supabase configuration", status: "pass", detail: "The server has a valid Supabase URL and public API key. Secret values are never returned." },
    {
      id: "ai-providers",
      title: "AI provider configuration",
      status: configuredProviders.length ? "pass" : "warning",
      detail: configuredProviders.length
        ? `Configured provider keys detected: ${configuredProviders.join(", ")}. Key values were not read into the report.`
        : "No supported text AI provider key was detected in the runtime environment."
    },
    {
      id: "workers-ai",
      title: "Workers AI binding",
      status: hasWorkersAI ? "pass" : "warning",
      detail: hasWorkersAI ? "The Cloudflare Workers AI binding is available to the server." : "The Workers AI binding is not available. Image generation may be unavailable."
    },
    { id: "source-code", title: "Repository source-code scan", status: "not_checked", detail: "The full audit runs a separate bounded Code & Security Scan." },
    { id: "database-security", title: "Database and RLS verification", status: "not_checked", detail: "The repository SQL scan does not verify live Supabase policies or grants." },
    { id: "paid-generation", title: "Live AI generation test", status: "not_checked", detail: "Skipped to avoid provider charges and usage-credit consumption." }
  ];
  return {
    product: "GERSA Self-Audit",
    version: 2,
    mode: "read-only-runtime",
    generated_at: new Date().toISOString(),
    overall_status: checks.some(check => check.status === "warning") ? "attention" : "healthy",
    checks
  };
}


const LIVE_CHECK_TIMEOUT_MS = 8_000;

async function runLiveWebsiteAudit(origin) {
  const checks = [];
  const failures = [];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LIVE_CHECK_TIMEOUT_MS);
  const check = (id, title, status, detail) => checks.push({ id, title, status, detail });
  try {
    const response = await fetch(origin, {
      method: "GET",
      headers: { Accept: "text/html" },
      signal: controller.signal,
      redirect: "follow"
    });
    const html = (await response.text()).slice(0, 500_000);
    const headers = response.headers;
    check("live-homepage", "Public homepage response",
      response.ok ? "pass" : "warning",
      `Homepage returned HTTP ${response.status} (${response.url || origin}).`);
    if (!response.ok) failures.push("homepage");
    const contentType = headers.get("content-type") || "";
    check("live-html-content-type", "HTML content type",
      /text\/html/i.test(contentType) ? "pass" : "warning",
      contentType ? `Homepage content type: ${contentType}.` : "Homepage did not return a content-type header.");

    const titlePresent = /<title(?:\s[^>]*)?>[^<]{1,160}<\/title>/i.test(html);
    const descriptionPresent = /<meta\s+[^>]*name=["']description["'][^>]*content=["'][^"']{1,300}["']/i.test(html) ||
      /<meta\s+[^>]*content=["'][^"']{1,300}["'][^>]*name=["']description["']/i.test(html);
    const canonicalPresent = /<link\s+[^>]*rel=["']canonical["']/i.test(html);
    const openGraphPresent = /<meta\s+[^>]*property=["']og:title["']/i.test(html);
    const viewportPresent = /<meta\s+[^>]*name=["']viewport["']/i.test(html);
    const languagePresent = /<html\s+[^>]*lang=["'][a-z-]+["']/i.test(html);
    const mainLandmarkPresent = /<main(?:\s|>)/i.test(html);
    const outdatedLandingCopy = /future AI workspace|platform being built|more tools in development/i.test(html);
    check("live-title", "Page title", titlePresent ? "pass" : "warning",
      titlePresent ? "A page title was found in the homepage HTML." : "No standard page title was detected in the homepage HTML.");
    check("live-description", "Search description", descriptionPresent ? "pass" : "warning",
      descriptionPresent ? "A meta description was found." : "No meta description was detected.");
    check("live-canonical", "Canonical URL", canonicalPresent ? "pass" : "warning",
      canonicalPresent ? "A canonical link was found." : "No canonical link was detected.");
    check("live-social-metadata", "Social sharing metadata", openGraphPresent ? "pass" : "warning",
      openGraphPresent ? "Open Graph title metadata was found." : "No Open Graph title metadata was detected.");
    check("live-viewport", "Mobile viewport", viewportPresent ? "pass" : "warning",
      viewportPresent ? "A responsive viewport declaration was found." : "No viewport declaration was detected in the homepage HTML.");
    check("live-language", "Document language", languagePresent ? "pass" : "warning",
      languagePresent ? "The HTML document declares a language." : "No document language was detected.");
    check("live-main-landmark", "Main content landmark", mainLandmarkPresent ? "pass" : "warning",
      mainLandmarkPresent ? "A main content landmark was found." : "No main content landmark was detected.");
    check("live-landing-copy", "Landing page feature accuracy", outdatedLandingCopy ? "warning" : "pass",
      outdatedLandingCopy ? "The public homepage still describes AI/workspace capabilities as future or in development. Review the copy so it accurately reflects the current member workspace." : "No obvious outdated future-workspace wording was detected.");

    const securityHeaders = [
      ["content-security-policy", "Content Security Policy"],
      ["strict-transport-security", "HTTP Strict Transport Security"],
      ["x-content-type-options", "X-Content-Type-Options"],
      ["x-frame-options", "X-Frame-Options"],
      ["referrer-policy", "Referrer Policy"],
      ["permissions-policy", "Permissions Policy"]
    ];
    for (const [header, label] of securityHeaders) {
      const value = headers.get(header);
      check(`header-${header}`, label, value ? "pass" : "warning",
        value ? `Header is present: ${value.slice(0, 180)}.` : "Header was not visible in the public homepage response. Confirm whether it is configured at the CDN or hosting layer.");
    }

    for (const [path, label] of [
      ["/robots.txt", "Robots file"],
      ["/sitemap.xml", "XML sitemap"],
      ["/manifest.webmanifest", "Web app manifest"],
      ["/service-worker.js", "Offline app shell service worker"]
    ]) {
      const asset = await fetch(`${origin}${path}`, {
        method: "GET",
        signal: controller.signal,
        redirect: "follow"
      });
      const assetType = asset.headers.get("content-type") || "";
      const assetBody = (await asset.text()).slice(0, 4_000);
      const looksLikeExpected = path === "/robots.txt"
        ? /user-agent|disallow|allow/i.test(assetBody) && !/text\/html/i.test(assetType)
        : path === "/sitemap.xml"
          ? /<urlset|<sitemapindex/i.test(assetBody)
          : path === "/manifest.webmanifest"
            ? /"(name|short_name|start_url|icons)"\s*:/i.test(assetBody) && !/text\/html/i.test(assetType)
            : /addEventListener\(["']fetch["']\s*,/.test(assetBody) && /caches\./i.test(assetBody) && !/text\/html/i.test(assetType);
      check(`asset-${path.slice(1)}`, label,
        asset.ok && looksLikeExpected ? "pass" : "warning",
        asset.ok && looksLikeExpected
          ? `${path} is reachable and resembles the expected file format.`
          : `${path} returned HTTP ${asset.status} and did not match the expected file format (content type: ${assetType || "missing"}).`);
    }

    checks.push(
      { id: "browser-mobile-rendering", title: "Actual mobile rendering", status: "not_checked", detail: "A viewport tag alone cannot prove responsive layout. A real mobile-sized browser session is required." },
      { id: "browser-keyboard-access", title: "Keyboard and screen-reader behavior", status: "not_checked", detail: "Automated source checks do not replace keyboard navigation and assistive-technology testing." },
      { id: "browser-interactions", title: "Member flows and button interactions", status: "not_checked", detail: "Login, registration, upload, AI chat, and workspace interactions require an authorized browser session and test account." },
      { id: "browser-performance", title: "Core Web Vitals and runtime performance", status: "not_checked", detail: "This HTTP audit does not measure LCP, INP, CLS, or real-user performance." }
    );

    return {
      mode: "read-only-live-website",
      generated_at: new Date().toISOString(),
      website: origin,
      checks,
      overall_status: checks.some(item => item.status === "warning") ? "attention" : "healthy",
      disclaimer: "External read-only HTTP checks only. This does not execute browser interactions, test authenticated member flows, measure Core Web Vitals, or prove security. Headers may be configured at hosting/CDN level. No credentials, paid AI calls, code changes, or database changes are involved."
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function onRequestGet({ request, env }) {
  try {
    const verified = await verifyMember(request, env);
    if (verified.error) return verified.error;

    const scope = new URL(request.url).searchParams.get("scope") || "runtime";
    if (scope === "full") {
      try {
        const sectionNames = ["Runtime & Configuration", "AI Architecture", "Workspace Integration", "Database & RLS", "Code & Security", "Live Website Health"];
        const sectionTasks = [
          () => buildRuntimeAuditReport(env),
          () => runAIConsistencyAudit(env),
          () => runWorkspaceIntegrationAudit(env),
          () => runDatabasePolicyAudit(env),
          () => runRepositoryCodeAudit(env),
          () => runLiveWebsiteAudit(getLiveAuditOrigin(request))
        ];
        // Preserve useful findings when one independent audit section times out or its source is unavailable.
        const settledSections = await Promise.allSettled(sectionTasks.map(run => Promise.resolve().then(run)));
        const normalizedSections = settledSections.map((result, index) => {
          if (result.status === "fulfilled") {
            return { ...result.value, title: sectionNames[index], completed: true };
          }
          console.error("[GERSA FULL AUDIT SECTION ERROR]", { section: sectionNames[index], name: result.reason?.name || "Error" });
          return {
            mode: `read-only-${["runtime", "ai-consistency", "workspace-integration", "database-schema", "source-code", "live-website"][index]}`,
            title: sectionNames[index],
            completed: false,
            overall_status: "partial",
            findings: [],
            checks: [],
            error: "This section could not be completed. Other audit results are still available."
          };
        });
        const issueCount = normalizedSections.reduce((total, section) =>
          total + (section.findings?.length || 0) +
            (section.checks?.filter(check => ["warning", "attention"].includes(check.status)).length || 0),
          0
        );
        const partial = normalizedSections.some(section => section.overall_status === "partial");
        const attention = normalizedSections.some(section => ["attention", "review"].includes(section.overall_status));
        return json({
          product: "GERSA Website Self-Audit",
          version: 2,
          mode: "read-only-full-website-audit",
          generated_at: new Date().toISOString(),
          repository: REPOSITORY,
          branch: getRepositoryAuditRef(env).branch,
          overall_status: partial ? "partial" : attention ? "attention" : "healthy",
          summary: {
            sections_completed: normalizedSections.filter(section => section.completed).length,
            findings_and_warnings: issueCount,
            paid_ai_calls: 0,
            code_or_database_changes: 0
          },
          sections: normalizedSections,
          safety: {
            read_only: true,
            live_ai_generation_skipped: true,
            live_database_records_not_read: true,
            automatic_repairs: false
          },
          disclaimer: "This combines authenticated runtime checks with bounded static repository scans. It does not run browser interactions, verify live Supabase policies, or measure AI response quality. Static findings require human review."
        });
      } catch (error) {
        console.error("[GERSA FULL WEBSITE AUDIT ERROR]", { name: error?.name || "Error" });
        return json({ error: "The full read-only website audit could not complete. Please try the individual audit scopes." }, 503);
      }
    }
    if (scope === "database") {
      try {
        return json(await runDatabasePolicyAudit(env));
      } catch (error) {
        console.error("[GERSA DATABASE POLICY AUDIT ERROR]", { name: error?.name || "Error" });
        return json({ error: "The read-only database policy scan could not complete. Please try again later." }, 503);
      }
    }
    if (scope === "workspace") {
      try {
        return json(await runWorkspaceIntegrationAudit(env));
      } catch (error) {
        console.error("[GERSA WORKSPACE AUDIT ERROR]", { name: error?.name || "Error" });
        return json({ error: "The workspace integration audit could not complete. Please try again later." }, 503);
      }
    }
    if (scope === "ai-consistency") {
      try {
        return json(await runAIConsistencyAudit(env));
      } catch (error) {
        console.error("[GERSA AI CONSISTENCY AUDIT ERROR]", { name: error?.name || "Error" });
        return json({ error: "The AI consistency audit could not complete. Please try again later." }, 503);
      }
    }
    if (scope === "live-website") {
      try {
        return json(await runLiveWebsiteAudit(getLiveAuditOrigin(request)));
      } catch (error) {
        console.error("[GERSA LIVE WEBSITE AUDIT ERROR]", { name: error?.name || "Error" });
        return json({ error: "The live website HTTP audit could not complete. Please try again later." }, 503);
      }
    }
    if (scope === "code") {
      try {
        return json(await runRepositoryCodeAudit(env));
      } catch (error) {
        console.error("[GERSA CODE AUDIT ERROR]", { name: error?.name || "Error" });
        return json({ error: "The read-only source-code scan could not complete. Please try again later." }, 503);
      }
    }
    if (scope !== "runtime") return json({ error: "Unsupported audit scope." }, 400);

    return json(buildRuntimeAuditReport(env));
  } catch (error) {
    console.error("[GERSA SELF-AUDIT ERROR]", { name: error?.name || "Error", message: error?.message || "Unknown error" });
    return json({ error: "GERSA Self-Audit is temporarily unavailable. Please try again." }, 502);
  }
}