import { DictionaryCandidateSchema, DictionaryEntrySchema } from "../types.js";
import type { DictionaryCandidate, DictionaryEntry } from "../types.js";
import type { DictionaryStore } from "./DictionaryStore.js";

const copy = <T,>(value: T): T => structuredClone(value);

export class MemoryDictionaryStore implements DictionaryStore {
  private readonly entries = new Map<string, DictionaryEntry>();
  private readonly candidates = new Map<string, DictionaryCandidate>();

  async listEntries(): Promise<DictionaryEntry[]> {
    return [...this.entries.values()].map(copy);
  }

  async listCandidates(): Promise<DictionaryCandidate[]> {
    return [...this.candidates.values()].map(copy);
  }

  async getCandidate(candidateId: string): Promise<DictionaryCandidate | null> {
    const candidate = this.candidates.get(candidateId);
    return candidate ? copy(candidate) : null;
  }

  async saveCandidate(candidate: DictionaryCandidate): Promise<void> {
    const valid = DictionaryCandidateSchema.parse(candidate);
    this.candidates.set(valid.candidate_id, copy(valid));
  }

  async saveEntry(entry: DictionaryEntry): Promise<void> {
    const valid = DictionaryEntrySchema.parse(entry);
    this.entries.set(valid.entry_id, copy(valid));
  }

  async approveCandidateAtomically(
    candidateId: string,
    entry: DictionaryEntry,
    reviewedBy: string,
    reviewedAt: string
  ): Promise<void> {
    const current = this.candidates.get(candidateId);
    if (!current || current.state !== "pending") {
      throw new Error("Only a pending candidate can be approved.");
    }
    const validEntry = DictionaryEntrySchema.parse(entry);
    const updated = DictionaryCandidateSchema.parse({
      ...current,
      state: "approved",
      reviewed_by: reviewedBy,
      reviewed_at: reviewedAt
    });
    // Validate everything before mutating either map.
    this.entries.set(validEntry.entry_id, copy(validEntry));
    this.candidates.set(candidateId, copy(updated));
  }
}
