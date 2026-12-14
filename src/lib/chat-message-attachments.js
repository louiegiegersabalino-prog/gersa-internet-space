const BUCKET = "gersa-personal-storage";
const SIGNED_URL_TTL_SECONDS = 60 * 60;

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

    const pathOwnerId = typeof item.attachment_path === "string"
      ? item.attachment_path.split("/")[0]
      : "";
    if (!authenticatedUserId || pathOwnerId !== authenticatedUserId) {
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
