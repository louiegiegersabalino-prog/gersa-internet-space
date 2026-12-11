const BUCKET = "gersa-personal-storage";
const MAX_IMAGE_BYTES = 50 * 1024 * 1024;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function saveGeneratedImage({ supabase, userId, imageBase64, now = Date.now }) {
  if (!supabase?.storage?.from || !UUID_PATTERN.test(userId || "")) {
    throw new TypeError("A valid signed-in GERSA member and storage connection are required.");
  }
  if (typeof imageBase64 !== "string" || !imageBase64.trim()) {
    throw new TypeError("Generated image data is missing.");
  }

  let binary;
  try {
    binary = atob(imageBase64);
  } catch {
    throw new TypeError("Generated image data is invalid.");
  }

  if (!binary.length || binary.length > MAX_IMAGE_BYTES) {
    throw new RangeError("Generated image is empty or exceeds the 50 MB storage limit.");
  }

  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
  const hasPngSignature = pngSignature.every((value, index) => bytes[index] === value);
  const hasImageHeader =
    bytes.length >= 24 &&
    bytes[8] === 0 && bytes[9] === 0 && bytes[10] === 0 && bytes[11] === 13 &&
    bytes[12] === 73 && bytes[13] === 72 && bytes[14] === 68 && bytes[15] === 82;
  const width = hasImageHeader
    ? bytes[16] * 0x1000000 + (bytes[17] << 16) + (bytes[18] << 8) + bytes[19]
    : 0;
  const height = hasImageHeader
    ? bytes[20] * 0x1000000 + (bytes[21] << 16) + (bytes[22] << 8) + bytes[23]
    : 0;

  if (!hasPngSignature || !hasImageHeader || !width || !height) {
    throw new TypeError("Generated image data is not a valid PNG image.");
  }

  const blob = new Blob([bytes], { type: "image/png" });
  const timestamp = Math.max(0, Math.trunc(now()));
  const path = `${userId}/Images/${timestamp}-gersa-generated-image.png`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, {
      cacheControl: "3600",
      contentType: "image/png",
      upsert: false
    });

  if (error) throw new Error(error.message || "Could not save the generated image.");
  return { path, size: blob.size };
}
