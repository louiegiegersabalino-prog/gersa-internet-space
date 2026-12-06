import type { DictionaryCandidate } from "../types.js";

/** A bounded evidence heuristic, not a probability or truth score. */
export function scoreDictionaryCandidate(candidate: DictionaryCandidate): number {
  const evidence = Math.min(candidate.evidence_count, 20) / 20;
  const languageSignal = candidate.language_hypotheses.includes(candidate.language_code) ? 0.2 : 0;
  const sourceSignal = candidate.source_types.length > 0 ? 0.1 : 0;
  const contextSignal = candidate.context_tags.length > 0 ? 0.1 : 0;
  return Math.min(1, Number((evidence * 0.6 + languageSignal + sourceSignal + contextSignal).toFixed(3)));
}
