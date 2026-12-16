import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildConversationContext,
  loadOwnedConversationContext
} from "../functions/api/chat.js";

const conversationId = "8c9d4b28-9e7b-4f13-8b8c-2c8a7b2b1234";
const baseArgs = {
  supabaseUrl: "https://example.supabase.co",
  anonKey: "public-anon-key",
  token: "member-access-token",
  userId: "member-user-id",
  conversationId,
  currentMessage: "What about the second option?"
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("GERSA secure conversation context", () => {
  it("adds recent messages in chronological order without duplicating the current message", () => {
    const context = buildConversationContext([
      { role: "user", content: "What about the second option?" },
      { role: "assistant", content: "The second option is cheaper." },
      { role: "user", content: "Compare both options." }
    ], "What about the second option?");

    expect(context).toContain("Member: Compare both options.");
    expect(context).toContain("GERSA AI: The second option is cheaper.");
    expect(context).toContain("Current member message:\n\nWhat about the second option?");
    expect(context.match(/What about the second option\?/g)).toHaveLength(1);
    expect(context.indexOf("Compare both options")).toBeLessThan(context.indexOf("second option is cheaper"));
  });

  it("removes the current member message even if a concurrent reply follows it", () => {
    const context = buildConversationContext([
      { role: "assistant", content: "A concurrent reply." },
      { role: "user", content: "Current request" },
      { role: "assistant", content: "Earlier answer." }
    ], "Current request");

    expect(context.match(/Current request/g)).toHaveLength(1);
    expect(context).toContain("A concurrent reply.");
    expect(context).toContain("Earlier answer.");
  });

  it("bounds retained history to twelve messages and sixteen thousand characters", () => {
    const rows = Array.from({ length: 20 }, (_, index) => ({
      role: index % 2 ? "assistant" : "user",
      content: "message-" + index + "-" + "x".repeat(1800)
    })).reverse();
    const context = buildConversationContext(rows, "Current request");
    const transcript = context.split("Current member message:")[0];

    expect((transcript.match(/(?:Member|GERSA AI):/g) || []).length).toBeLessThanOrEqual(12);
    expect(transcript.length).toBeLessThanOrEqual(17000);
    expect(context).toContain("Current request");
  });

  it("loads context only after confirming conversation ownership", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: conversationId }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify([
        { role: "assistant", content: "Nauna nating napag-usapan ang dalawang option." },
        { role: "user", content: "Piliin ang mas mura." }
      ]), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const context = await loadOwnedConversationContext(baseArgs);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const ownerUrl = new URL(fetchMock.mock.calls[0][0]);
    const messagesUrl = new URL(fetchMock.mock.calls[1][0]);
    expect(ownerUrl.pathname).toBe("/rest/v1/ai_conversations");
    expect(ownerUrl.searchParams.get("user_id")).toBe("eq.member-user-id");
    expect(ownerUrl.searchParams.get("id")).toBe("eq." + conversationId);
    expect(messagesUrl.pathname).toBe("/rest/v1/ai_messages");
    expect(messagesUrl.searchParams.get("user_id")).toBe("eq.member-user-id");
    expect(messagesUrl.searchParams.get("limit")).toBe("13");
    expect(context).toContain("Nauna nating napag-usapan");
    expect(context).toContain("Current member message:");
  });

  it("does not read messages for a conversation owned by another member", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(loadOwnedConversationContext(baseArgs)).rejects.toThrow("CONVERSATION_NOT_FOUND");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects malformed conversation identifiers before making a database request", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(loadOwnedConversationContext({
      ...baseArgs,
      conversationId: "not-a-uuid"
    })).rejects.toThrow("INVALID_CONVERSATION_ID");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
