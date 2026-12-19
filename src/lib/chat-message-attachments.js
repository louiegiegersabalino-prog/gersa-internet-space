const BUCKET = "gersa-personal-storage";
const SIGNED_URL_TTL_SECONDS = 60 * 60;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SAFE_PATH_SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/**
 * Accept only a normalized, relative Storage object path owned by this member.
 * Reject traversal, empty segments, backslashes, encoded separators, and
 * unexpected owner identifiers before asking Supabase for a signed URL.
 */
export function isSafeOwnedAttachmentPath(path, userId) {
  if (typeof path !== "string" || path.length > 1024 || typeof userId !== "string") {
    return false;
  }
  if (userId.length !== 36 || !UUID_PATTERN.test(userId)) return false;

  const segments = path.split("/");
  if (segments.length < 3 || segments.some(segment =>
    !segment || segment !== segment.trim() || segment === "." || segment === ".." || !SAFE_PATH_SEGMENT.test(segment)
  )) {
    return false;
  }

  return UUID_PATTERN.test(segments[0]) &&
    segments[0] === userId;
}

export async function hydrateChatMessages(rows, supabase) {
  const messages = rows || [];
  const hasAttachments = messages.some(item => Boolean(item.attachment_path));
  let authenticatedUserId = null;

  // Resolve the active member once, and fail closed before requesting any
  // signed URL. Storage RLS remains the authoritative access-control layer.
  if (hasAttachments) {
    try {
      const { data, error } = await supabase.auth.getUser();
      if (!error && data?.user?.id) authenticatedUserId = data.user.id;
    } catch {
      authenticatedUserId = null;
    }
  }

  return Promise.all(messages.map(async item => {
    const message = {
      id: item.id,
      role: item.role,
      text: item.content,
      provider: item.provider || null
    };

    if (!item.attachment_path) return message;

    message.imageModel = item.model || "GERSA IMAGE";
    message.storageStatus = "This image is saved in My Files, but its preview could not be verified.";

    if (!isSafeOwnedAttachmentPath(item.attachment_path, authenticatedUserId)) {
      return message;
    }

    try {
      const { data, error } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(item.attachment_path, SIGNED_URL_TTL_SECONDS);

      if (error || !data?.signedUrl) {
        message.storageStatus = "This image is saved in My Files, but its preview link could not be refreshed.";
        return message;
      }

      message.imageDataUrl = data.signedUrl;
      message.storageStatus = "Saved to My Files / Images.";
      return message;
    } catch {
      message.storageStatus = "This image is saved in My Files, but its preview link could not be refreshed.";
      return message;
    }
  }));
}
