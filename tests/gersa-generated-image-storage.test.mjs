import { describe, expect, it, vi } from "vitest";
import { saveGeneratedImage } from "../src/lib/generated-image-storage.js";

const userId = "123e4567-e89b-42d3-a456-426614174000";
const pngBase64 = btoa(String.fromCharCode(
  137, 80, 78, 71, 13, 10, 26, 10,
  0, 0, 0, 13, 73, 72, 68, 82,
  0, 0, 0, 1, 0, 0, 0, 1, 8
));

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
      imageBase64: pngBase64,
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
      size: 25
    });
  });

  it("rejects missing or invalid member identity and image data", async () => {
    const storage = makeStorage();
    await expect(saveGeneratedImage({ supabase: storage, userId: "not-a-uuid", imageBase64: pngBase64 })).rejects.toThrow(/signed-in/);
    await expect(saveGeneratedImage({ supabase: storage, userId, imageBase64: "%%%" })).rejects.toThrow(/invalid/);
    await expect(saveGeneratedImage({ supabase: storage, userId, imageBase64: btoa("not a png") })).rejects.toThrow(/valid PNG/);
    expect(storage.upload).not.toHaveBeenCalled();
  });

  it("reports storage errors instead of claiming the image was saved", async () => {
    const storage = makeStorage({ message: "Storage unavailable" });
    await expect(saveGeneratedImage({ supabase: storage, userId, imageBase64: pngBase64 })).rejects.toThrow("Storage unavailable");
  });
});
