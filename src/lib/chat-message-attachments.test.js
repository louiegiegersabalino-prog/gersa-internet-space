import { describe, expect, it, vi } from "vitest";
import { hydrateChatMessages } from "./chat-message-attachments.js";

describe("hydrateChatMessages", () => {
  it("keeps legacy text-only messages unchanged", async () => {
    const rows = [{ id: "m1", role: "assistant", content: "Hello", provider: "groq" }];
    const result = await hydrateChatMessages(rows, {});
    expect(result).toEqual([{ id: "m1", role: "assistant", text: "Hello", provider: "groq" }]);
  });

  it("refreshes a signed URL for a stored image attachment", async () => {
    const createSignedUrl = vi.fn().mockResolvedValue({
      data: { signedUrl: "https://storage.example/signed-image" },
      error: null
    });
    const supabase = { storage: { from: vi.fn(() => ({ createSignedUrl })) } };
    const result = await hydrateChatMessages([{
      id: "m2", role: "assistant", content: "Image generated successfully.",
      provider: "image", attachment_path: "user/Images/image.png", model: "FLUX.2 KLEIN"
    }], supabase);

    expect(supabase.storage.from).toHaveBeenCalledWith("gersa-personal-storage");
    expect(createSignedUrl).toHaveBeenCalledWith("user/Images/image.png", 3600);
    expect(result[0].imageDataUrl).toBe("https://storage.example/signed-image");
    expect(result[0].imageModel).toBe("FLUX.2 KLEIN");
  });

  it("keeps the chat usable when a private image link cannot be refreshed", async () => {
    const supabase = {
      storage: { from: () => ({ createSignedUrl: vi.fn().mockResolvedValue({ data: null, error: new Error("denied") }) }) }
    };
    const result = await hydrateChatMessages([{
      id: "m3", role: "assistant", content: "Image generated successfully.",
      attachment_path: "user/Images/image.png"
    }], supabase);

    expect(result[0].text).toBe("Image generated successfully.");
    expect(result[0].imageDataUrl).toBeUndefined();
    expect(result[0].storageStatus).toMatch(/saved in My Files/);
  });

  it("returns an empty list for an empty history", async () => {
    await expect(hydrateChatMessages([], {})).resolves.toEqual([]);
  });
});
