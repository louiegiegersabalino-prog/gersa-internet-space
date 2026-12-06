import type { DictionaryCandidate, DictionaryEntry } from "../types.js";
import { createDictionaryLookupKey, normalizeDictionaryTerm } from "../normalization.js";

export type DuplicateMatch =
  | { kind: "approved_entry"; entry: DictionaryEntry }
  | { kind: "pending_candidate"; candidate: DictionaryCandidate }
  | null;

export function findDictionaryDuplicate(
  languageCode: string,
  entryType: string,
  term: string,
  entries: DictionaryEntry[],
  candidates: DictionaryCandidate[],
  excludeCandidateId?: string
): DuplicateMatch {
  const key = createDictionaryLookupKey(languageCode, entryType, term);
  const approved = entries.find((entry) => {
    if (entry.status !== "approved") return false;
    const terms = [entry.headword, ...entry.forms, ...entry.variants];
    return terms.some((value) =>
      createDictionaryLookupKey(entry.language_code, entry.entry_type, value) === key
    );
  });
  if (approved) return { kind: "approved_entry", entry: approved };

  const pending = candidates.find((candidate) =>
    candidate.candidate_id !== excludeCandidateId &&
    candidate.state === "pending" &&
    createDictionaryLookupKey(candidate.language_code, candidate.entry_type, candidate.normalized_headword) === key
  );
  return pending ? { kind: "pending_candidate", candidate: pending } : null;
}

export function normalizeCandidateTerm(term: string): string {
  return normalizeDictionaryTerm(term);
}
