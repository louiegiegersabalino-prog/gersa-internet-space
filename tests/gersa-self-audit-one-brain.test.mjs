import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const audit = readFileSync(new URL("../functions/api/self-audit.js", import.meta.url), "utf8");
const router = readFileSync(new URL("../functions/_lib/one-brain/router.js", import.meta.url), "utf8");
const production = readFileSync(new URL("../functions/_lib/one-brain/production.js", import.meta.url), "utf8");
const imageApi = readFileSync(new URL("../functions/api/image.js", import.meta.url), "utf8");
const imageHandler = readFileSync(new URL("../functions/_lib/image-generation.js", import.meta.url), "utf8");
const core = readFileSync(new URL("../functions/_lib/one-brain/core.js", import.meta.url), "utf8");

describe("GERSA Self-Audit current One Brain coverage", () => {
  it("inspects the current production One Brain files instead of the retired engine-router architecture", () => {
    expect(audit).toContain('"functions/_lib/one-brain/production.js"');
    expect(audit).toContain('"functions/_lib/one-brain/core.js"');
    expect(audit).toContain('"functions/_lib/one-brain/router.js"');
    expect(audit).toContain('"functions/_lib/one-brain/capability-registry.js"');
    expect(audit).toContain('"functions/_lib/one-brain/input-understanding.js"');
    expect(audit).toContain("One Brain production orchestration");
    expect(audit).not.toContain('const router = byPath["functions/_lib/engines/index.js"]');
  });

  it("matches the current owner-scoped bounded conversation-history implementation", () => {
    expect(audit).toContain("/loadConversationHistory/.test(chat)");
    expect(audit).toContain("/messagesUrl\\.searchParams\\.set");
    expect(audit).toContain("/totalCharacters\\s*>\\s*18000/");
    expect(audit).not.toContain("loadOwnedConversationContext");
  });

  it("checks image generation registration and Cloudflare AI binding without running a paid generation", () => {
    expect(audit).toContain("Image generation One Brain, authentication, quota, and runtime binding");
    expect(audit).toContain("capability-unavailable");
    expect(audit).toContain("Natural Filipino and English image requests");
    expect(production).toContain("generateImageForAuthenticatedUser");
    expect(production).toContain('id: "image_generation"');
    expect(audit).toContain('"functions/api/image.js"');
    expect(audit).toContain("Image generation One Brain, authentication, quota, and runtime binding");
    expect(imageApi).toContain("const prepared = await brain.prepare");
    expect(imageApi).toContain("const result = await prepared.execute()");
    expect(imageHandler).toContain('action: "image"');
  });

  it("checks shared chat structure using the actual persistent dock architecture", () => {
    expect(audit).toContain("One shared conversation experience across member workspaces");
    expect(audit).toContain("ConversationMessages");
    expect(audit).toContain("!app.includes('activeSection !== \"ai\"')");
  });

  it("checks the shared provider allowlist, fallback approval, and quota-before-execution gates", () => {
    expect(audit).toContain("Member provider allowlist and fallback approval");
    expect(audit).toContain("Quota-before-execution boundary");
    expect(audit).toContain("Drama Creator One Brain capability routing");
    expect(audit).toContain('"functions/api/_lib/provider-policy.js"');
    expect(audit).toContain('"functions/_lib/engines/router-policy.js"');
  });

  it("keeps the audit read-only and does not call AI generation", () => {
    expect(audit).toContain("live_ai_generation_skipped: true");
    expect(audit).toContain("automatic_repairs: false");
    expect(audit).toContain("no AI provider was called");
  });

  it("uses the One Brain core capability routing contract", () => {
    expect(core).toContain("routeOneBrainIntent");
    expect(router).toContain("image_generation");
    expect(router).toContain("isIncompleteImageRequest");
  });
});
