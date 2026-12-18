import { describe, expect, it, vi } from "vitest";
import { verifyVideoJobOwnership } from "../functions/_lib/video-jobs/ownership.js";

const context = {
  supabaseUrl: "https://example.supabase.co",
  anonKey: "public-anon-key",
  token: "member-access-token",
  userId: "123e4567-e89b-12d3-a456-426614174002",
  projectId: "123e4567-e89b-12d3-a456-426614174000",
  sceneId: "123e4567-e89b-12d3-a456-426614174001"
};

function response(data, ok = true) {
  return { ok, json: async () => data };
}

describe("video job resource ownership", () => {
  it("checks project and scene under the authenticated member token", async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(response([{ id: context.projectId }]))
      .mockResolvedValueOnce(response([{ id: context.sceneId, project_id: context.projectId }]));

    await expect(verifyVideoJobOwnership({ ...context, fetchImpl })).resolves.toEqual({ ok: true });
    expect(fetchImpl).toHaveBeenCalledTimes(2);

    for (const [url, options] of fetchImpl.mock.calls) {
      const parsed = new URL(url);
      expect(parsed.searchParams.get("user_id")).toBe(`eq.${context.userId}`);
      expect(options.headers.Authorization).toBe(`Bearer ${context.token}`);
      expect(options.headers.apikey).toBe(context.anonKey);
    }

    const sceneQuery = new URL(fetchImpl.mock.calls[1][0]);
    expect(sceneQuery.searchParams.get("project_id")).toBe(`eq.${context.projectId}`);
  });

  it("rejects a project that is not visible to the authenticated owner", async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(response([]))
      .mockResolvedValueOnce(response([{ id: context.sceneId, project_id: context.projectId }]));

    await expect(verifyVideoJobOwnership({ ...context, fetchImpl })).resolves.toEqual({
      ok: false,
      error: "PROJECT_NOT_FOUND"
    });
  });

  it("rejects a scene that belongs to a different project", async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(response([{ id: context.projectId }]))
      .mockResolvedValueOnce(response([{ id: context.sceneId, project_id: "123e4567-e89b-12d3-a456-426614174099" }]));

    await expect(verifyVideoJobOwnership({ ...context, fetchImpl })).resolves.toEqual({
      ok: false,
      error: "SCENE_NOT_FOUND_IN_PROJECT"
    });
  });

  it("fails closed when Supabase lookup fails", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error("network failure"));
    await expect(verifyVideoJobOwnership({ ...context, fetchImpl })).resolves.toEqual({
      ok: false,
      error: "OWNERSHIP_CHECK_UNAVAILABLE"
    });
  });

  it("rejects missing credentials and malformed identifiers before fetching", async () => {
    const fetchImpl = vi.fn();
    await expect(verifyVideoJobOwnership({ ...context, token: "", fetchImpl })).resolves.toEqual({
      ok: false,
      error: "INVALID_OWNERSHIP_CONTEXT"
    });
    await expect(verifyVideoJobOwnership({ ...context, userId: "not-a-uuid", fetchImpl })).resolves.toEqual({
      ok: false,
      error: "INVALID_OWNERSHIP_CONTEXT"
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
