import { describe, expect, it, vi } from "vitest";
import { appendKnowledgeRecordVersion, listKnowledgeRecordVersions } from "./knowledge-store.js";

const record = {
  id: "claim-1", claimId: "claim-1", text: "A reviewed knowledge claim.",
  status: "verified", reviewed: true, evidenceIds: ["evidence-1"],
  sources: [{ id: "evidence-1", url: "https://example.com/source", relation: "supports", reviewed: true }]
};

function makeClient({ insertResult, listResult } = {}) {
  const builder = {
    insert: vi.fn(() => builder),
    select: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    order: vi.fn(() => builder),
    limit: vi.fn(async () => listResult ?? { data: [], error: null }),
    single: vi.fn(async () => insertResult ?? { data: { id: "row-1", record }, error: null })
  };
  return {
    auth: { getUser: vi.fn(async () => ({ data: { user: { id: "user-1" } }, error: null })) },
    from: vi.fn(() => builder)
  };
}

describe("GERSA persistent knowledge storage adapter", () => {
  it("appends an immutable version for the authenticated user", async () => {
    const client = makeClient();
    const result = await appendKnowledgeRecordVersion({ client, collectionId: "research-1", version: 1, record });
    expect(result.id).toBe("row-1");
    expect(client.auth.getUser).toHaveBeenCalledOnce();
    expect(client.from).toHaveBeenCalledWith("knowledge_record_versions");
  });

  it("rejects unauthenticated access", async () => {
    const client = makeClient();
    client.auth.getUser = vi.fn(async () => ({ data: { user: null }, error: new Error("no session") }));
    await expect(appendKnowledgeRecordVersion({ client, collectionId: "research-1", version: 1, record }))
      .rejects.toThrow("Authentication is required");
  });

  it("rejects invalid status, version, and oversized records", async () => {
    const client = makeClient();
    await expect(appendKnowledgeRecordVersion({ client, collectionId: "research-1", version: 0, record }))
      .rejects.toThrow("version");
    await expect(appendKnowledgeRecordVersion({
      client, collectionId: "research-1", version: 1, record: { ...record, status: "unknown" }
    })).rejects.toThrow("status");
    await expect(appendKnowledgeRecordVersion({
      client, collectionId: "research-1", version: 1, record: { ...record, text: "x".repeat(300000) }
    })).rejects.toThrow("256 KB");
  });

  it("rejects a forged verified record without reviewed supporting evidence", async () => {
    const client = makeClient();
    const forged = { ...record, reviewed: false, sources: [] };
    await expect(appendKnowledgeRecordVersion({
      client, collectionId: "research-1", version: 1, record: forged
    })).rejects.toThrow("verified records require explicit review");
  });

  it("reports duplicate versions without overwriting history", async () => {
    const client = makeClient({ insertResult: { data: null, error: { code: "23505" } } });
    await expect(appendKnowledgeRecordVersion({ client, collectionId: "research-1", version: 1, record }))
      .rejects.toThrow("already exists");
  });

  it("lists versions with optional claim and status filters", async () => {
    const rows = [{ id: "row-1", claim_id: "claim-1", version: 2, status: "verified", record }];
    const client = makeClient({ listResult: { data: rows, error: null } });
    const result = await listKnowledgeRecordVersions({
      client, collectionId: "research-1", claimId: "claim-1", status: "verified", limit: 10
    });
    expect(result).toEqual(rows);
  });

  it("validates query bounds before accessing the database", async () => {
    const client = makeClient();
    await expect(listKnowledgeRecordVersions({ client, collectionId: "research-1", limit: 501 }))
      .rejects.toThrow("limit");
    expect(client.from).not.toHaveBeenCalled();
  });
});
