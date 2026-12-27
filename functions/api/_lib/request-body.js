const DEFAULT_MAX_JSON_BYTES = 64 * 1024;

export async function readJsonBody(request, maxBytes = DEFAULT_MAX_JSON_BYTES) {
  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    const declaredBytes = Number(contentLength);
    if (Number.isFinite(declaredBytes) && declaredBytes > maxBytes) {
      return { ok: false, status: 413, reason: "too_large" };
    }
  }

  if (!request.body) return { ok: false, status: 400, reason: "invalid_json" };

  const reader = request.body.getReader();
  const chunks = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return { ok: false, status: 413, reason: "too_large" };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, reason: "invalid_json" };
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const source = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return { ok: true, value: JSON.parse(source) };
  } catch {
    return { ok: false, status: 400, reason: "invalid_json" };
  }
}
