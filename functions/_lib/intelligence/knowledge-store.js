import { CLAIM_STATUSES } from "./contracts.js";

const TABLE = "knowledge_record_versions";
const MAX_COLLECTION_ID = 200;
const MAX_RECORD_BYTES = 256 * 1024;
const MAX_PAGE_SIZE = 500;

function requireText(value, field, maxLength = 4000) {
  if (typeof value !== "string" || !value.trim() || value.length > maxLength) {
    throw new TypeError(field + " must be a non-empty string within the supported length");
  }
  return value.trim();
}

async function requireAuthenticatedUser(client) {
  if (!client?.auth || typeof client.auth.getUser !== "function") {
    throw new TypeError("An authenticated Supabase client is required");
  }
  const { data, error } = await client.auth.getUser();
  if (error || !data?.user?.id) {
    throw new Error("Authentication is required to access knowledge records");
  }
  return data.user;
}

function validateRecord(record) {
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    throw new TypeError("record must be an object");
  }
  if (typeof record.claimId !== "string" || !record.claimId.trim()) {
    throw new TypeError("record.claimId is required");
  }
  if (!CLAIM_STATUSES.includes(record.status)) {
    throw new TypeError("record.status is unsupported");
  }
  let serialized;
  try { serialized = JSON.stringify(record); }
  catch { throw new TypeError("record must be JSON serializable"); }
  if (new TextEncoder().encode(serialized).byteLength > MAX_RECORD_BYTES) {
    throw new RangeError("record exceeds the 256 KB storage limit");
  }
  const safeRecord = JSON.parse(serialized);
  if (safeRecord.status === "verified") {
    const sources = Array.isArray(safeRecord.sources) ? safeRecord.sources : [];
    const hasReviewedSupport = sources.some((item) => item?.reviewed === true && item?.relation === "supports");
    const hasReviewedContradiction = sources.some((item) => item?.reviewed === true && item?.relation === "contradicts");
    if (safeRecord.reviewed !== true || !hasReviewedSupport || hasReviewedContradiction) {
      throw new TypeError("verified records require explicit review, reviewed supporting evidence, and no reviewed contradiction");
    }
  }
  return safeRecord;
}

/** Append one immutable knowledge-record version for the authenticated user. */
export async function appendKnowledgeRecordVersion({ client, collectionId, version, record } = {}) {
  const collection = requireText(collectionId, "collectionId", MAX_COLLECTION_ID);
  if (!Number.isInteger(version) || version < 1 || version > 1000000) {
    throw new TypeError("version must be an integer between 1 and 1000000");
  }
  const safeRecord = validateRecord(record);
  const user = await requireAuthenticatedUser(client);
  const { data, error } = await client.from(TABLE).insert({
    owner_id: user.id,
    collection_id: collection,
    claim_id: safeRecord.claimId,
    version,
    status: safeRecord.status,
    record: safeRecord
  }).select("id, collection_id, claim_id, version, status, record, created_at").single();

  if (error) {
    if (error.code === "23505") throw new Error("This knowledge-record version already exists");
    throw new Error("Unable to save the knowledge-record version");
  }
  return data;
}

/** List immutable versions; row-level security scopes results to the authenticated user. */
export async function listKnowledgeRecordVersions({
  client, collectionId, claimId, status, limit = 100
} = {}) {
  const collection = requireText(collectionId, "collectionId", MAX_COLLECTION_ID);
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_PAGE_SIZE) {
    throw new TypeError("limit must be an integer between 1 and 500");
  }
  if (claimId != null) requireText(claimId, "claimId", 400);
  if (status != null && !CLAIM_STATUSES.includes(status)) throw new TypeError("status is unsupported");
  await requireAuthenticatedUser(client);
  let query = client.from(TABLE)
    .select("id, collection_id, claim_id, version, status, record, created_at")
    .eq("collection_id", collection);
  if (claimId != null) query = query.eq("claim_id", claimId.trim());
  if (status != null) query = query.eq("status", status);
  const { data, error } = await query
    .order("claim_id", { ascending: true })
    .order("version", { ascending: false })
    .limit(limit);
  if (error) throw new Error("Unable to load knowledge-record versions");
  return data ?? [];
}
