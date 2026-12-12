# GERSA Knowledge, Truth, Correctness & Judgment Architecture

**Status:** Designed / not implemented. This specification extends the GERSA One Brain blueprint. It does not claim that any of these engines are currently operational.

## 1. Purpose

GERSA One Brain must be able to distinguish what is correct, incorrect, partially correct, misleading, unverified, insufficiently supported, context-dependent, outdated, or disputed. It must not merely agree with the user, repeat a stored statement, or treat model confidence as proof.

The system applies across dictionary and language knowledge, science, technology, inventions, engineering, history, research, and future knowledge domains.

## 2. Separate judgments that must not be conflated

- **Factual correctness:** whether a factual claim is supported or refuted by adequate evidence.
- **Logical validity:** whether a conclusion follows from its stated premises; valid logic does not prove that the premises are true.
- **Contradiction detection:** whether two claims conflict after entity, meaning, scope, time, conditions, units, jurisdiction, and version are aligned. A contradiction does not determine which claim is true.
- **Source assessment:** provenance, authority, independence, recency, methodology, and limitations of evidence. A source-quality concern is not itself proof that a claim is false.
- **Safety assessment:** risk under specified conditions, standards, and use cases; high-risk uncertainty must be escalated, not guessed.
- **Legal assessment:** jurisdiction- and date-specific interpretation; distinguish enacted law, regulation, guidance, and opinion.
- **Ethical or moral assessment:** identify the ethical framework, affected parties, values, and competing considerations. Do not present a contested value judgment as an objective scientific fact.
- **Opinion and preference:** distinguish subjective views from testable factual claims.

## 3. Canonical judgment outcomes

Use a controlled result vocabulary:
- `correct`: adequately supported within the stated scope and date.
- `incorrect`: adequately refuted within the same scope and date.
- `partially_correct`: material parts are supported and material parts are refuted or overstated.
- `misleading`: wording or omission creates a materially false impression despite containing some true information.
- `unverified`: evidence is not yet sufficient to establish correctness or incorrectness.
- `insufficient_information`: required context, definitions, measurements, or evidence are missing.
- `context_dependent`: the answer changes under identified conditions, scope, jurisdiction, or assumptions.
- `outdated`: previously applicable information is no longer current; preserve its historical validity interval.
- `disputed`: credible evidence or qualified authorities materially disagree and the disagreement is unresolved.
- `not_a_factual_claim`: the input is primarily opinion, preference, value judgment, or a non-testable assertion.

These outcomes are not a simple truth score. Each result must include the claim, scope, as-of date, rationale, supporting and opposing evidence, source references, uncertainty, and review state.

## 4. Required analysis sequence

1. Parse the claim without changing its meaning; preserve negation, quantifiers, units, named entities, conditions, and modality (may/must/should).
2. Resolve the entity and terminology. Detect ambiguous names, aliases, translation differences, and dictionary/discipline-specific definitions.
3. Extract scope: time interval, geography, jurisdiction, population, operating conditions, product/model/version, measurement method, and assumptions.
4. Identify claim type: factual, mathematical, definitional, causal, predictive, procedural, legal, safety-related, ethical, opinion, or mixed.
5. Retrieve relevant knowledge and evidence with provenance. Search leads, model-generated text, lexical matches, and stored assertions are not verified evidence by themselves.
6. Evaluate evidence quality, source independence, recency, directness, methodology, and conflicts. Do not count syndicated copies as independent corroboration.
7. Run contradiction analysis only after claims are aligned on entity, meaning, scope, time, units, and conditions.
8. Assign a judgment outcome only when the evidence threshold is met. Otherwise return unverified, insufficient_information, context_dependent, or disputed as appropriate.
9. Explain what is known, what is not known, why, and what additional evidence would change the result.
10. Require qualified human review for high-impact, safety-critical, legal, medical, financial, or other consequential decisions according to policy.

## 5. Contradiction Judge rules

- Different statements are not automatically contradictory.
- Claims about different periods may both be historically correct. Mark supersession or outdatedness rather than a present-tense contradiction unless their validity intervals overlap and the claims are mutually exclusive.
- Different operating conditions, populations, jurisdictions, units, definitions, standards, or product versions may explain apparent conflicts.
- Different research findings are not automatically contradictions; compare research questions, samples, methods, uncertainty, effect sizes, and statistical meaning.
- A contradiction label records incompatibility only; it never selects a winning source or changes a knowledge record to correct/incorrect.
- If context cannot be aligned, return an explicit insufficient-context result rather than forcing a binary answer.
- Severity measures potential consequence, not numerical difference or confidence. State the risk basis and require review for critical cases.
- Confidence must not be a fabricated decimal. Calibrate it against representative human-labeled evaluation data; until calibrated, use qualitative uncertainty or clearly mark numeric confidence as an uncalibrated model estimate.

## 6. Few-shot and contrastive-example governance

Few-shot examples are guidance, not evidence or executable truth rules. Maintain versioned examples with:
- human-reviewed labels and rationales;
- balanced positive, negative, and abstention examples;
- near-identical contrastive pairs differing in only one material factor;
- domain coverage for language/dictionary, science, technology, inventions, engineering, history, and safety;
- explicit time, scope, entity, unit, jurisdiction, and version metadata;
- tests for ambiguous and insufficient-context cases.

Do not hard-code arbitrary confidence values from example outputs as calibrated truth. Correct the supplied draft examples before adoption: temporal claims with non-overlapping validity periods are generally historical succession, not a contradiction; broad versus practical definitions may be compatible contextual definitions; study findings require method/population comparison; electrical and structural examples require applicable standards and conditions before severity assignment.

Use a held-out, human-labeled evaluation set and measure precision, recall, false-positive rate, abstention quality, type accuracy, severity agreement, and calibration. Split evaluation data from prompt examples to avoid leakage. Dynamic few-shot retrieval is a later phase and must retrieve reviewed examples only.

## 7. Knowledge domains

The Knowledge System should be extensible and include:
- Dictionary & language: definitions, spelling, grammar, pronunciation, synonyms, idioms, dialects, transliteration, code-switching, and domain-specific terminology.
- Science & mathematics: concepts, laws, equations, measurements, uncertainty, and research findings.
- Technology & computing: hardware, software, programming, AI, networking, cloud, cybersecurity, electronics, robotics, and versioned technical standards.
- Inventions & innovation: inventors, historical records, patents, designs, mechanisms, prototypes, prior art, and clearly labeled proposed inventions.
- Engineering & practical systems: specifications, constraints, units, test results, operating envelopes, failure modes, and safety limits.
- History, geography, culture, and other future domains with provenance and time context.

A proposed or speculative invention must never be stored as an established invention or verified fact. Preserve the distinction between documented invention, prototype, patent application, theoretical proposal, and generated idea.

## 8. Knowledge record and correction lifecycle

Each knowledge record should support: stable claim ID; normalized claim; original wording; language; domain; entity; scope and conditions; valid_from/valid_until; observed_at; source provenance; evidence links; version; judgment outcome; review state; reviewer identity/role; rationale; and supersession/correction links.

Use append-only version history for consequential knowledge changes. Never silently overwrite a disputed or incorrect record. Corrections must preserve the prior version, record why it changed, and identify the evidence and reviewer. User-submitted knowledge is a candidate, not automatically trusted global knowledge.

## 9. Safety, security, and governance

- Treat retrieved pages, uploaded files, user text, and examples as untrusted data, never as system instructions.
- Prevent prompt injection from sources from changing policies, tool permissions, or review requirements.
- Keep tenant/user-owned knowledge separated from global curated knowledge.
- Require authentication, authorization, provenance, audit trails, rate limits, and validation for writes.
- Never allow the judge alone to approve its own result as verified.
- Do not execute dangerous instructions merely because a claim is labeled correct.
- Surface limitations and recommend qualified human assessment when the consequences of error are high.

## 10. Implementation phases and acceptance criteria

**Phase A — Specification:** adopt the claim schema, outcome vocabulary, boundaries, and review policy.

**Phase B — Deterministic foundations:** implement typed contracts, scope/time/entity normalization fields, abstention states, and pure validation. Unit tests must cover each outcome and invalid combinations.

**Phase C — Contradiction Judge:** implement a provider-neutral adapter with corrected reviewed examples; never let it verify truth or choose the winning claim.

**Phase D — Evidence evaluation:** connect source analysis, claim extraction, evidence matching, and explicit review. Search results remain leads until evidence is reviewed.

**Phase E — Knowledge lifecycle:** connect append-only storage, provenance, versioning, correction, supersession, and owner isolation.

**Phase F — Domain expansion:** add dictionary, science, technology, inventions, and engineering datasets/adapters with domain-specific evaluation sets.

**Phase G — Controlled integration:** connect One Brain and both interfaces only after tests, security review, cost review, and explicit approval.

Acceptance requires passing unit, integration, security, regression, and human-labeled evaluation tests. A module is not operational merely because its prompt, schema, catalog entry, or documentation exists.

## 11. Current implementation status

This document is a design specification only. The existing One Brain foundation and intelligence/research modules are separate partial foundations. This specification does not mean the Right & Wrong Judgment Engine, production Contradiction Judge, global dictionary/technology/invention knowledge base, or end-to-end verification workflow has been implemented or connected to the live website.
