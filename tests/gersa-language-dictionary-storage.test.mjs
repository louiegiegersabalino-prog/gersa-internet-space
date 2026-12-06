import { describe, expect, it } from "vitest";
import {
  CandidateWorkflow,
  MemoryDictionaryStore,
  findDictionaryDuplicate
} from "../packages/language-dictionary/src/index.js";

const at = "2026-12-06T00:00:00.000Z";
const observation = (overrides = {}) => ({
  candidate_id: "candidate-sige",
  language_code: "fil",
  entry_type: "word",
  headword: "sige",
  proposed_forms: ["sige-sige"],
  language_hypotheses: ["fil"],
  context_tags: ["general"],
  source_type: "user_input",
  observed_at: at,
  ...overrides
});

describe("GERSA dictionary storage and candidate workflow", () => {
  it("validates observations and rejects unapproved extra message data", async () => {
    const workflow = new CandidateWorkflow(new MemoryDictionaryStore());
    await expect(workflow.collect({ ...observation(), raw_message: "private text" })).rejects.toThrow();
  });

  it("collects a pending candidate without storing raw conversation text", async () => {
    const store = new MemoryDictionaryStore();
    const workflow = new CandidateWorkflow(store);
    const candidate = await workflow.collect(observation());
    expect(candidate.state).toBe("pending");
    expect(candidate.evidence_count).toBe(1);
    expect(candidate.distinct_session_count).toBe(0);
    expect(JSON.stringify(await store.listCandidates())).not.toContain("raw_message");
  });

  it("aggregates repeated evidence for the same pending term", async () => {
    const store = new MemoryDictionaryStore();
    const workflow = new CandidateWorkflow(store);
    await workflow.collect(observation());
    const updated = await workflow.collect(observation({ candidate_id: "candidate-other", proposed_forms: ["sigehan"] }));
    expect(updated.candidate_id).toBe("candidate-sige");
    expect(updated.evidence_count).toBe(2);
    expect(updated.proposed_forms).toContain("sigehan");
  });

  it("blocks collection when the term is already approved", async () => {
    const store = new MemoryDictionaryStore();
    const workflow = new CandidateWorkflow(store, () => "generated-id");
    await workflow.collect(observation());
    await workflow.approve("candidate-sige", "reviewer-1", "A Filipino expression of agreement.");
    await expect(workflow.collect(observation({ candidate_id: "candidate-new" }))).rejects.toThrow(/approved/);
  });

  it("requires explicit reviewer approval and writes entry plus state atomically", async () => {
    const store = new MemoryDictionaryStore();
    const workflow = new CandidateWorkflow(store, (() => { let n = 0; return () => `id-${++n}`; })());
    await workflow.collect(observation());
    const entry = await workflow.approve("candidate-sige", "reviewer-1", "A Filipino expression of agreement.");
    expect(entry.status).toBe("approved");
    expect((await store.getCandidate("candidate-sige")).state).toBe("approved");
    await expect(workflow.approve("candidate-sige", "reviewer-1", "Another definition.")).rejects.toThrow();
  });

  it("finds spelling variants as duplicates of approved entries", async () => {
    const store = new MemoryDictionaryStore();
    const workflow = new CandidateWorkflow(store, (() => { let n = 0; return () => `id-${++n}`; })());
    await workflow.collect(observation());
    await workflow.approve("candidate-sige", "reviewer-1", "A Filipino expression of agreement.");
    const entries = await store.listEntries();
    expect(findDictionaryDuplicate("fil", "word", "SIGE-SIGE", entries, [])?.kind).toBe("approved_entry");
  });
});
