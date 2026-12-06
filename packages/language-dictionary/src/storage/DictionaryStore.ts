import type { DictionaryCandidate, DictionaryEntry } from "../types.js";

export interface DictionaryStore {
  listEntries(): Promise<DictionaryEntry[]>;
  listCandidates(): Promise<DictionaryCandidate[]>;
  getCandidate(candidateId: string): Promise<DictionaryCandidate | null>;
  saveCandidate(candidate: DictionaryCandidate): Promise<void>;
  saveEntry(entry: DictionaryEntry): Promise<void>;
  approveCandidateAtomically(
    candidateId: string,
    entry: DictionaryEntry,
    reviewedBy: string,
    reviewedAt: string
  ): Promise<void>;
}
