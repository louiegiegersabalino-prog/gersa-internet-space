import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");
const composer = readFileSync(new URL("../src/components/ChatComposer.jsx", import.meta.url), "utf8");
const messages = readFileSync(new URL("../src/components/ConversationMessages.jsx", import.meta.url), "utf8");
const chatApi = readFileSync(new URL("../functions/api/chat.js", import.meta.url), "utf8");
const adminMiddleware = readFileSync(new URL("../functions/api/_middleware.js", import.meta.url), "utf8");
const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
const chatStyles = readFileSync(new URL("../src/components/ConversationSidebar.css", import.meta.url), "utf8");
const assistantHistoryMigration = readFileSync(new URL("../supabase/migrations/20261227000100_server_owned_assistant_messages.sql", import.meta.url), "utf8");
const platformSpendGuard = readFileSync(new URL("../functions/api/_lib/platform-spend-guard.js", import.meta.url), "utf8");
const platformSpendMigration = readFileSync(new URL("../supabase/migrations/20261227000200_platform_spend_guard.sql", import.meta.url), "utf8");
const imageApi = readFileSync(new URL("../functions/api/image.js", import.meta.url), "utf8");
const dramaApi = readFileSync(new URL("../functions/api/drama/generate.js", import.meta.url), "utf8");
const defenseVerifier = readFileSync(new URL("../functions/_lib/one-brain/gersa-defense-verifier.js", import.meta.url), "utf8");
const productionBrain = readFileSync(new URL("../functions/_lib/one-brain/production.js", import.meta.url), "utf8");

describe("GERSA One Brain integration safeguards", () => {
  it("uses the My Files assistant dock as the single chat UI across every member workspace", () => {
    expect(app).toContain('import ChatComposer from "./components/ChatComposer";');
    expect(app.match(/<ChatComposer\b/g) || []).toHaveLength(1);
    expect(app).not.toMatch(/onGenerateImage=|aria-label="Generate image"/);
    expect(app.match(/<ConversationMessages\b/g) || []).toHaveLength(1);
    expect(app).toContain("ai-chat-dock");
    expect(app).not.toContain('{activeSection !== "ai" && <section className={`ai-chat-dock');
    expect(messages).toContain("providerLabel(message)");
    expect(messages).toContain('return message.role === "user" ? "You" : "GERSA AI"');
    expect(messages).toContain("Engine: ${names[message.provider] || message.provider}");
    expect(styles).toContain(".chat-message-engine,.ai-studio-message-engine,.gersa-message-engine");
    expect(messages).toContain("message.imageDataUrl");
    expect(messages).toContain("Download image");
    expect(composer).toContain('aria-label="Message GERSA One Brain"');
    expect(composer).toContain('aria-label="Send message"');
  });

  it("keeps mobile sign-in usable and trims autofilled email whitespace", () => {
    expect(app).toContain('email: email.trim(), password');
    expect(app).toContain('inputMode="email"');
    expect(app).toContain('autoCapitalize="none"');
    expect(app).toContain('type="submit" className="button auth-submit"');
    expect(app).toContain('role="alert" aria-live="polite"');
    expect(styles).toMatch(/\.modal-backdrop\s*\{\s*display:\s*flex;/);
    expect(styles).toContain("overflow-y: auto;");
    expect(styles).toContain("font-size: 16px;");
  });

  it("prevents horizontal overflow in the signed-in mobile workspace", () => {
    expect(styles).toContain("@media (max-width: 700px)");
    expect(styles).toMatch(/\.member-app\s*\{\s*display:\s*block;/);
    expect(styles).toContain("max-width: 100%;");
    expect(styles).toContain("overflow-x: clip;");
    expect(styles).toContain(".ai-chat-dock:not(.chat-is-minimized)");
  });

  it("locks the signed-in page and keeps scrolling inside the message thread", () => {
    expect(styles).toContain("height: 100dvh;");
    expect(styles).toContain("overflow: hidden;");
    expect(styles).toContain("padding-bottom: 0;");
    expect(styles).toContain(".member-content {");
    expect(chatStyles).toContain(".ai-chat-dock .chat-message-scroll");
    expect(chatStyles).toContain("overflow-y:auto");
    expect(chatStyles).toContain("overscroll-behavior:contain");
  });

  it("routes chat through the One Brain production core and supports image output in the same request", () => {
    expect(chatApi).toContain('createProductionOneBrain');
    expect(chatApi).toContain('result.output?.image');
    expect(app).toContain('fetch("/api/chat"');
    expect(app).toContain('imageDataUrl');
  });

  it("preserves attachment hydration and stale conversation-load protection from PR #87", () => {
    expect(app).toContain('hydrateChatMessages');
    expect(app).toContain('conversationLoadRequestRef');
    expect(app).toContain('LEGACY_CHAT_MESSAGE_SELECT');
  });

  it("persists assistant turns through the trusted server path, never the browser client", () => {
    expect(chatApi).toContain("persistAssistantMessage");
    expect(chatApi).toContain("SUPABASE_SERVICE_ROLE_KEY");
    expect(chatApi).toContain("assistantMessageId");
    expect(app).not.toContain('saveChatMessage(\n          conversationId,\n          "assistant"');
    expect(app).toContain('fetch("/api/chat/attachment"');
  });

  it("keeps the Supabase service-role secret out of browser source", () => {
    expect(app).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
  });

  it("shows a safe request reference when the chat API returns an error", () => {
    expect(app).toContain('response.headers.get("X-Request-Id")');
    expect(app).toContain("Reference ID:");
  });

  it("keeps direct member provider selection on Gemini only", () => {
    expect(app).toContain('["auto", "gemini"].includes(saved)');
    expect(app).not.toContain('<option value="groq">');
    expect(chatApi).toContain("resolveChatProvider");
  });

  it("restricts browser-created message rows to user-authored content", () => {
    expect(assistantHistoryMigration).toContain("role = 'user'");
    expect(assistantHistoryMigration).toContain("revoke update on table public.ai_messages");
    expect(assistantHistoryMigration).toContain("from PUBLIC, anon, authenticated");
  });

  it("centers the fixed chat dock inside the remaining tablet workspace", () => {
    expect(styles).toContain("left:calc(126px + 50%)");
    expect(styles).not.toContain("left:calc(252px + 50%)");
    expect(styles).toContain("@media(max-width:700px)");
  });

  it("keeps the platform-wide monthly spend guard opt-in, server-only, and fail-closed", () => {
    expect(platformSpendGuard).toContain('env?.GERSA_SPEND_GUARD_ENABLED !== "true"');
    expect(platformSpendGuard).toContain("GERSA_MONTHLY_SPEND_CAP_USD");
    expect(platformSpendGuard).toContain("serviceRoleKey");
    expect(platformSpendGuard).toContain("GERSA_PLATFORM_SPEND_GUARD_UNCONFIGURED");
    expect(platformSpendGuard).toContain("GERSA_PLATFORM_SPEND_LIMIT_REACHED");
    expect(platformSpendMigration).toContain("auth.role() <> 'service_role'");
    expect(platformSpendMigration).toContain("revoke all on table public.ai_platform_spend_events");
    expect(platformSpendMigration).toContain("grant execute on function public.reserve_ai_platform_spend");
    expect(chatApi).toContain("createPlatformSpendGuard");
    expect(imageApi).toContain("createPlatformSpendGuard");
    expect(dramaApi).toContain("createPlatformSpendGuard");
  });

  it("wires the separate GERSA Defense authority while keeping missing or invalid decisions fail-closed", () => {
    expect(productionBrain).toContain("createGersaDefenseVerifier");
    expect(productionBrain).toContain("authorize: createGersaDefenseVerifier({ env, userId })");
    expect(defenseVerifier).toContain("GERSA_DEFENSE_URL");
    expect(defenseVerifier).toContain("GERSA_DEFENSE_SERVICE_TOKEN");
    expect(defenseVerifier).toContain("decision?.consumed === true");
    expect(defenseVerifier).toContain("decision?.requestDigest === requestDigest");
    expect(defenseVerifier).toContain("MAX_DECISION_LIFETIME_MS");
    expect(chatApi).toContain("authorization: authorizationToken");
    expect(chatApi).toContain("MAX_DECISION_TOKEN_LENGTH");
  });

  it("keeps Self-Audit isolated behind the server-managed admin role", () => {
    expect(app).toContain('session?.user?.app_metadata?.role === "admin"');
    expect(app).toContain('isAdminRoute && session && isGersaAdmin');
    expect(app).toContain('isAdminRoute && session && !isGersaAdmin');
    expect(adminMiddleware).toContain('user?.app_metadata?.role !== "admin"');
  });

  it("uses current public homepage wording rather than describing the workspace as future work", () => {
    expect(app).toContain("your connected digital workspace for GERSA One Brain conversations");
    expect(app).not.toContain("platform being built");
    expect(app).not.toContain("future AI workspace");
  });

  it("does not leak the accidental workspace artifact from PR #92", () => {
    expect(app).not.toContain("remove workspace mount");
  });
});
