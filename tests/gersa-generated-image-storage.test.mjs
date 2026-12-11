import { describe, expect, it, vi } from "vitest";
import { saveGeneratedImage } from "../src/lib/generated-image-storage.js";

const userId = "123e4567-e89b-42d3-a456-426614174000";

function makeStorage(error = null) {
  const upload = vi.fn().mockResolvedValue({ data: { path: "saved" }, error });
  const from = vi.fn(() => ({ upload }));
  return { storage: { from }, from, upload };
}

describe("GERSA generated image storage", () => {
  it("saves generated PNG data under the signed-in member's Images folder", async () => {
    const storage = makeStorage();
    const result = await saveGeneratedImage({
      supabase: storage,
      userId,
      imageBase64: "aGVsbG8=",
      now: () => 123456
    });

    expect(storage.from).toHaveBeenCalledWith("gersa-personal-storage");
    expect(storage.upload).toHaveBeenCalledWith(
      `${userId}/Images/123456-gersa-generated-image.png`,
      expect.any(Blob),
      { cacheControl: "3600", contentType: "image/png", upsert: false }
    );
    expect(result).toEqual({
      path: `${userId}/Images/123456-gersa-generated-image.png`,
      size: 5
    });
  });

  it("rejects missing or invalid member identity and image data", async () => {
    const storage = makeStorage();
    await expect(saveGeneratedImage({ supabase: storage, userId: "not-a-uuid", imageBase64: "aGVsbG8=" })).rejects.toThrow(/signed-in/);
    await expect(saveGeneratedImage({ supabase: storage, userId, imageBase64: "%%%" })).rejects.toThrow(/invalid/);
    expect(storage.upload).not.toHaveBeenCalled();
  });

  it("reports storage errors instead of claiming the image was saved", async () => {
    const storage = makeStorage({ message: "Storage unavailable" });
    await expect(saveGeneratedImage({ supabase: storage, userId, imageBase64: "aGVsbG8=" })).rejects.toThrow("Storage unavailable");
  });
});
