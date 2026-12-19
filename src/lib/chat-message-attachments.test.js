import { describe, expect, it, vi } from "vitest";
import { hydrateChatMessages, isSafeOwnedAttachmentPath } from "./chat-message-attachments.js";

const MEMBER_A = "11111111-1111-4111-8111-111111111111";
const MEMBER_B = "22222222-2222-4222-8222-222222222222";

function createSupabase(userId, createSignedUrl = vi.fn()) {
  return {
    auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: userId } }, error: null }) },
    storage: { from: vi.fn(() => ({ createSignedUrl })) }
  };
}

describe("isSafeOwnedAttachmentPath", () => {
  it("accepts the current generated-image path format", () => {
    expect(isSafeOwnedAttachmentPath(
      `${MEMBER_A}/Images/123456-gersa-generated-image.png`, MEMBER_A
    )).toBe(true);
  });

  it("rejects traversal, malformed separators, and invalid owner identifiers", () => {
    for (const path of [
      `${MEMBER_A}/../${MEMBER_B}/file.png`,
      `${MEMBER_A}/Images/./file.png`,
      `${MEMBER_A}//file.png`,
      `${MEMBER_A}\\Images\\file.png`,
      `${MEMBER_A}/Images/%2e%2e%2fprivate.png`,
      "not-a-uuid/Images/file.png",
      `${MEMBER_A}`,
      `${MEMBER_A}/Images/`
    ]) {
      expect(isSafeOwnedAttachmentPath(path, MEMBER_A), path).toBe(false);
    }
    expect(isSafeOwnedAttachmentPath(`${MEMBER_A}/Images/file.png`, "not-a-uuid")).toBe(false);
    expect(isSafeOwnedAttachmentPath(null, MEMBER_A)).toBe(false);
    expect(isSafeOwnedAttachmentPath(undefined, MEMBER_A)).toBe(false);
  });

  it("requires exact canonical owner casing to match Storage RLS", () => {
    const CASED_MEMBER = "a1111111-1111-4111-8111-111111111111";
    expect(isSafeOwnedAttachmentPath(`${CASED_MEMBER.toUpperCase()}/Images/file.png`, CASED_MEMBER)).toBe(false);
  });

  it("rejects a path belonging to another member", () => {
    expect(isSafeOwnedAttachmentPath(`${MEMBER_A}/Images/file.png`, MEMBER_B)).toBe(false);
  });
});

describe("hydrateChatMessages", () => {
  it("keeps legacy text-only messages unchanged without requiring auth", async () => {
    const rows = [{ id: "m1", role: "assistant", content: "Hello", provider: "groq" }];
    const result = await hydrateChatMessages(rows, {});
    expect(result).toEqual([{ id: "m1", role: "assistant", text: "Hello", provider: "groq" }]);
  });

  it("refreshes a signed URL only for a safe attachment owned by the active member", async () => {
    const createSignedUrl = vi.fn().mockResolvedValue({
      data: { signedUrl: "https://storage.example/signed-image" },
      error: null
    });
    const supabase = createSupabase(MEMBER_A, createSignedUrl);
    const path = `${MEMBER_A}/Images/123456-gersa-generated-image.png`;
    const result = await hydrateChatMessages([{
      id: "m2", role: "assistant", content: "Image generated successfully.",
      provider: "image", attachment_path: path, model: "FLUX.2 KLEIN"
    }], supabase);

    expect(supabase.auth.getUser).toHaveBeenCalledOnce();
    expect(supabase.storage.from).toHaveBeenCalledWith("gersa-personal-storage");
    expect(createSignedUrl).toHaveBeenCalledWith(path, 3600);
    expect(result[0].imageDataUrl).toBe("https://storage.example/signed-image");
    expect(result[0].imageModel).toBe("FLUX.2 KLEIN");
  });

  it("does not request a signed URL for a traversal path", async () => {
    const createSignedUrl = vi.fn();
    const supabase = createSupabase(MEMBER_A, createSignedUrl);
    const result = await hydrateChatMessages([{
      id: "m-traversal", role: "assistant", content: "Private image",
      attachment_path: `${MEMBER_A}/../${MEMBER_B}/private.png`
    }], supabase);

    expect(createSignedUrl).not.toHaveBeenCalled();
    expect(result[0].imageDataUrl).toBeUndefined();
    expect(result[0].storageStatus).toMatch(/could not be verified/);
  });

  it("does not request a signed URL when a different member's attachment path is present", async () => {
    const createSignedUrl = vi.fn();
    const supabase = createSupabase(MEMBER_B, createSignedUrl);
    const result = await hydrateChatMessages([{
      id: "m-cross-user", role: "assistant", content: "Private image",
      attachment_path: `${MEMBER_A}/Images/private.png`
    }], supabase);

    expect(createSignedUrl).not.toHaveBeenCalled();
    expect(result[0].imageDataUrl).toBeUndefined();
    expect(result[0].storageStatus).toMatch(/could not be verified/);
  });

  it("fails closed when the active member cannot be verified", async () => {
    const createSignedUrl = vi.fn();
    const supabase = createSupabase(MEMBER_A, createSignedUrl);
    supabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: new Error("session unavailable") });
    const result = await hydrateChatMessages([{
      id: "m-no-session", role: "assistant", content: "Private image",
      attachment_path: `${MEMBER_A}/Images/private.png`
    }], supabase);

    expect(createSignedUrl).not.toHaveBeenCalled();
    expect(result[0].imageDataUrl).toBeUndefined();
  });

  it("keeps the chat usable when a private image link cannot be refreshed", async () => {
    const supabase = createSupabase(MEMBER_A, vi.fn().mockResolvedValue({
      data: null,
      error: new Error("denied")
    }));
    const result = await hydrateChatMessages([{
      id: "m3", role: "assistant", content: "Image generated successfully.",
      attachment_path: `${MEMBER_A}/Images/image.png`
    }], supabase);

    expect(result[0].text).toBe("Image generated successfully.");
    expect(result[0].imageDataUrl).toBeUndefined();
    expect(result[0].storageStatus).toMatch(/saved in My Files/);
  });

  it("returns an empty list for an empty history", async () => {
    await expect(hydrateChatMessages([], {})).resolves.toEqual([]);
  });
});
