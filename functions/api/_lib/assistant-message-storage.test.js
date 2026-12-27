import { afterEach, describe, expect, it, vi } from "vitest";
import { persistAssistantMessage } from "./assistant-message-storage.js";

afterEach(() => vi.unstubAllGlobals());

describe("trusted assistant message persistence", () => {
  it("writes assistant rows with the server-only service role and returns the saved ID", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json([{ id: "523e4567-e89b-42d3-a456-426614174000" }]))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await persistAssistantMessage({
      supabaseUrl: "https://project.supabase.co",
      serviceRoleKey: "server-only-key",
      conversationId: "123e4567-e89b-42d3-a456-426614174000",
      userId: "member-1",
      content: "Trusted reply",
      provider: "gemini"
    });

    expect(result.id).toBe("523e4567-e89b-42d3-a456-426614174000");
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer server-only-key");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({
      role: "assistant",
      content: "Trusted reply",
      user_id: "member-1"
    });
    expect(fetchMock.mock.calls[1][1].method).toBe("PATCH");
  });

  it("refuses to write without a service-role key", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(persistAssistantMessage({
      supabaseUrl: "https://project.supabase.co",
      serviceRoleKey: "",
      conversationId: "123e4567-e89b-42d3-a456-426614174000",
      userId: "member-1",
      content: "Reply"
    })).rejects.toMatchObject({ code: "CHAT_PERSISTENCE_NOT_CONFIGURED" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not accept empty assistant content", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(persistAssistantMessage({
      supabaseUrl: "https://project.supabase.co",
      serviceRoleKey: "server-only-key",
      conversationId: "123e4567-e89b-42d3-a456-426614174000",
      userId: "member-1",
      content: " "
    })).rejects.toThrow("invalid");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
