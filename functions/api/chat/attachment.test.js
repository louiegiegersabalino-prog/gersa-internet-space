import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequestPost } from "./attachment.js";

const userId = "123e4567-e89b-42d3-a456-426614174000";
const conversationId = "223e4567-e89b-42d3-a456-426614174000";
const messageId = "323e4567-e89b-42d3-a456-426614174000";
const env = {
  SUPABASE_URL: "https://project.supabase.co",
  SUPABASE_ANON_KEY: "public-anon-key",
  SUPABASE_SERVICE_ROLE_KEY: "server-only-key"
};

function request(body, token = "member-token") {
  return new Request("https://gersa.example/api/chat/attachment", {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });
}

afterEach(() => vi.unstubAllGlobals());

describe("chat attachment persistence security", () => {
  it("rejects requests without a member session", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const response = await onRequestPost({
      request: request({}, ""),
      env
    });
    expect(response.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fails closed when the server-only persistence key is missing", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const response = await onRequestPost({
      request: request({
        conversationId,
        messageId,
        path: `${userId}/Images/image.png`,
        mimeType: "image/png"
      }),
      env: { SUPABASE_URL: env.SUPABASE_URL, SUPABASE_ANON_KEY: env.SUPABASE_ANON_KEY }
    });
    expect(response.status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects a storage path owned by another member before privileged update", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ id: userId }));
    vi.stubGlobal("fetch", fetchMock);
    const response = await onRequestPost({
      request: request({
        conversationId,
        messageId,
        path: `aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/Images/image.png`,
        mimeType: "image/png"
      }),
      env
    });
    expect(response.status).toBe(400);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("updates only the authenticated member's assistant message using the server key", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: userId }))
      .mockResolvedValueOnce(Response.json([{ id: messageId }]));
    vi.stubGlobal("fetch", fetchMock);
    const response = await onRequestPost({
      request: request({
        conversationId,
        messageId,
        path: `${userId}/Images/generated-image.png`,
        mimeType: "image/png",
        model: "GERSA IMAGE"
      }),
      env
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ attached: true });
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe("Bearer server-only-key");
    expect(fetchMock.mock.calls[1][0]).toContain(`user_id=eq.${userId}`);
    expect(fetchMock.mock.calls[1][0]).toContain("role=eq.assistant");
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({
      attachment_path: `${userId}/Images/generated-image.png`,
      attachment_mime_type: "image/png",
      model: "GERSA IMAGE"
    });
  });

  it("returns not found when the target assistant message is not owned by the member", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: userId }))
      .mockResolvedValueOnce(Response.json([]));
    vi.stubGlobal("fetch", fetchMock);
    const response = await onRequestPost({
      request: request({
        conversationId,
        messageId,
        path: `${userId}/Images/generated-image.png`,
        mimeType: "image/png"
      }),
      env
    });
    expect(response.status).toBe(404);
  });
});
