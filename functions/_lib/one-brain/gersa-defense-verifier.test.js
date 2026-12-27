import { describe, expect, it, vi } from "vitest";
import {
  createDefenseRequestDigest,
  createGersaDefenseVerifier
} from "./gersa-defense-verifier.js";

const env = {
  GERSA_DEFENSE_URL: "https://defense.example/api/v1/decisions/verify",
  GERSA_DEFENSE_SERVICE_TOKEN: "server-to-server-secret"
};
const now = Date.parse("2026-12-27T10:00:00.000Z");
const request = {
  authorization: "opaque-signed-decision-token",
  capability: "system",
  message: "Restart the production worker.",
  context: { projectId: "project-a", sessionId: "session-1" },
  understanding: { primary_intent: "system", action: "restart_worker" },
  plan: { capability: "system", requiresHumanReview: true, reversible: false }
};

describe("trusted GERSA Defense verifier", () => {
  it("fails closed when the separate Defense service is not configured", async () => {
    const fetchImpl = vi.fn();
    const verify = createGersaDefenseVerifier({
      env: {},
      userId: "member-1",
      fetchImpl
    });

    await expect(verify(request)).resolves.toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("fails closed without a one-time opaque decision token", async () => {
    const fetchImpl = vi.fn();
    const verify = createGersaDefenseVerifier({
      env,
      userId: "member-1",
      fetchImpl
    });

    await expect(verify({ ...request, authorization: null })).resolves.toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("binds approval to canonical context and capability execution data", async () => {
    const base = {
      subjectId: "member-1",
      capability: request.capability,
      message: request.message,
      context: request.context,
      understanding: request.understanding,
      plan: request.plan
    };
    const original = await createDefenseRequestDigest(base);
    const changedProject = await createDefenseRequestDigest({
      ...base,
      context: { sessionId: "session-1", projectId: "project-b" }
    });
    const changedAction = await createDefenseRequestDigest({
      ...base,
      understanding: { ...request.understanding, action: "delete_worker" }
    });
    const reorderedContext = await createDefenseRequestDigest({
      ...base,
      context: { sessionId: "session-1", projectId: "project-a" }
    });

    expect(changedProject).not.toBe(original);
    expect(changedAction).not.toBe(original);
    expect(reorderedContext).toBe(original);
  });

  it("accepts only a consumed, unexpired decision bound to the exact execution digest", async () => {
    const requestDigest = await createDefenseRequestDigest({
      subjectId: "member-1",
      capability: request.capability,
      message: request.message,
      context: request.context,
      understanding: request.understanding,
      plan: request.plan
    });
    const fetchImpl = vi.fn().mockResolvedValue(Response.json({
      decision: "approved",
      consumed: true,
      decisionId: "decision-2026-0001",
      subjectId: "member-1",
      capability: request.capability,
      requestDigest,
      expiresAt: new Date(now + 60_000).toISOString()
    }));
    const verify = createGersaDefenseVerifier({
      env,
      userId: "member-1",
      fetchImpl,
      now: () => now
    });

    await expect(verify(request)).resolves.toBe(true);
    const [url, options] = fetchImpl.mock.calls[0];
    expect(url).toBe(env.GERSA_DEFENSE_URL);
    expect(options.redirect).toBe("error");
    expect(options.headers.Authorization).toBe("Bearer server-to-server-secret");
    const body = JSON.parse(options.body);
    expect(body).toMatchObject({
      decisionToken: request.authorization,
      subjectId: "member-1",
      capability: request.capability,
      requestDigest
    });
    expect(body).not.toHaveProperty("message");
    expect(body).not.toHaveProperty("context");
  });

  it("rejects mismatched, replayable, expired, or overlong decisions", async () => {
    const requestDigest = await createDefenseRequestDigest({
      subjectId: "member-1",
      capability: request.capability,
      message: request.message,
      context: request.context,
      understanding: request.understanding,
      plan: request.plan
    });
    const baseDecision = {
      decision: "approved",
      consumed: true,
      decisionId: "decision-2026-0001",
      subjectId: "member-1",
      capability: request.capability,
      requestDigest,
      expiresAt: new Date(now + 60_000).toISOString()
    };
    const cases = [
      { ...baseDecision, subjectId: "another-member" },
      { ...baseDecision, capability: "system_delete" },
      { ...baseDecision, requestDigest: "0".repeat(64) },
      { ...baseDecision, consumed: false },
      { ...baseDecision, expiresAt: new Date(now - 1).toISOString() },
      { ...baseDecision, expiresAt: new Date(now + 10 * 60_000).toISOString() },
      { ...baseDecision, decisionId: "short" }
    ];

    for (const decision of cases) {
      const verify = createGersaDefenseVerifier({
        env,
        userId: "member-1",
        fetchImpl: vi.fn().mockResolvedValue(Response.json(decision)),
        now: () => now
      });
      await expect(verify(request)).resolves.toBe(false);
    }
  });

  it("rejects insecure endpoints and network failures", async () => {
    const insecure = createGersaDefenseVerifier({
      env: { ...env, GERSA_DEFENSE_URL: "http://defense.example/verify" },
      userId: "member-1",
      fetchImpl: vi.fn()
    });
    const unavailable = createGersaDefenseVerifier({
      env,
      userId: "member-1",
      fetchImpl: vi.fn().mockRejectedValue(new Error("private network detail"))
    });

    await expect(insecure(request)).resolves.toBe(false);
    await expect(unavailable(request)).resolves.toBe(false);
  });
});
