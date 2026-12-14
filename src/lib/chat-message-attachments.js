const BUCKET = "gersa-personal-storage";
const SIGNED_URL_TTL_SECONDS = 60 * 60;

export async function hydrateChatMessages(rows, supabase) {
  return Promise.all((rows || []).map(async item => {
    const message = {
      id: item.id,
      role: item.role,
      text: item.content,
      provider: item.provider || null
    };

    if (!item.attachment_path) return message;

    message.imageModel = item.model || "GERSA IMAGE";
    message.storageStatus = "Saved to My Files / Images.";

    try {
      const { data, error } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(item.attachment_path, SIGNED_URL_TTL_SECONDS);

      if (error || !data?.signedUrl) {
        message.storageStatus = "This image is saved in My Files, but its preview link could not be refreshed.";
        return message;
      }

      message.imageDataUrl = data.signedUrl;
      return message;
    } catch {
      message.storageStatus = "This image is saved in My Files, but its preview link could not be refreshed.";
      return message;
    }
  }));
}
