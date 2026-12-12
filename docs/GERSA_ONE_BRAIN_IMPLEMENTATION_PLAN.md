# GERSA One Brain — Implementation Plan

**Status:** Foundation implementation in progress  
**Canonical vision:** `docs/GERSA_COMPLETE_MASTER_BLUEPRINT.md`  
**Runtime status:** The One Brain foundation is not yet connected to the production chat endpoint or either UI.

## Product decision

AI Assistant and AI Studio are two interfaces to one shared GERSA One Brain. They must not develop separate orchestration, memory, intent routing, or capability logic. Both interfaces will eventually call the same authenticated backend entry point and use the same authorized conversation context.

## Architecture boundaries

```
AI Assistant ─┐
              ├── Shared authenticated One Brain endpoint
AI Studio ────┘                  │
                                ▼
                         GERSA One Brain Core
                                │
              ┌─────────────────┼──────────────────┐
              ▼                 ▼                  ▼
      Input Understanding   Context/Memory    Reasoning & Planner
              │                 │                  │
              └─────────────────┼──────────────────┘
                                ▼
                       Capability Router
                                │
      ┌──────────┬──────────┬───┴─────┬─────────────┐
      ▼          ▼          ▼         ▼             ▼
  Conversation Research  Creative  Technical   Other engines
      │          │          │         │
      └──────────┴──────────┴─────────┘
                                │
                        Result validation
                                │
                    Shared conversation response
```

## Existing assets to reuse

- Input Understanding Engine V3: `packages/input-understanding-engine/src/v3/`
- Research and truth workflow: `functions/_lib/intelligence/`
- Existing provider adapters: `functions/_lib/engines/`
- Existing chat endpoint: `functions/api/chat.js`
- Existing image endpoint: `functions/api/image.js`
- Existing shared conversation UI/history: `src/App.jsx`, `src/components/ConversationSidebar.jsx`

These systems must be integrated through adapters. Do not duplicate or replace them.

## Foundation added in this phase

- `functions/_lib/one-brain/contracts.js`: bounded request validation and stable result contracts.
- `functions/_lib/one-brain/router.js`: conservative routing from structured intent, not raw keyword guessing.
- `functions/_lib/one-brain/planner.js`: deterministic execution plan and human-review gate.
- `functions/_lib/one-brain/core.js`: provider-neutral orchestration with injected understanding and capability handlers.
- `functions/_lib/one-brain/index.js`: public module exports.
- Unit tests for routing, execution, unavailable capabilities, validation, and approval boundaries.
- Input Understanding V3 adapter boundary with strict successful-result validation and no fabricated fallback intent.
- A clearly labeled deterministic baseline composition using the repository's existing Filipino/English/Taglish language analyzer plus a conservative English/Filipino intent analyzer. This baseline is not worldwide multilingual semantic understanding and asks for clarification when intent evidence is weak or conflicting.
- Trusted authorization verifier injection: caller-provided `approved: true` is not sufficient to pass a human-review gate.

## Capability roadmap

1. Connect Input Understanding V3 through a server-side adapter.
2. Add context assembly using authenticated conversation and project data.
3. Connect existing conversation/provider engines through a single conversation capability.
4. Connect research and reviewed knowledge modules.
5. Add capability-level intent resolution for image, video, code, drawing, sketching, lettering, audio, 3D, and document workflows.
6. Connect Assistant and AI Studio to the same One Brain endpoint and shared conversation state.
7. Add persistent user memory only with explicit ownership, access, retention, and privacy rules.
8. Add generation job tracking, result validation, storage integration, and clear capability availability reporting.
9. Expand specialized engines incrementally with automated and end-to-end tests.

## Non-negotiable safety and engineering rules

- Never claim a planned or disconnected capability is operational.
- Never infer that a search result, lexical match, model response, or heuristic is verified truth.
- Do not execute consequential actions without explicit authorization and appropriate review.
- Do not accept user IDs or ownership scope from untrusted request bodies; derive identity from the verified session.
- Do not expose provider secrets or raw internal errors to clients.
- Preserve existing chat, image, storage, and provider integrations while adapters are introduced.
- Do not run live database migrations, alter production secrets/bindings, enable paid services, merge this PR, or deploy production without explicit approval.
- Keep development free-first and test locally/through CI before proposing integration.

## Current limitation

This foundation is an orchestration contract and deterministic router. It is not a standalone language model, does not independently reason or learn, does not generate images/videos/code by itself, and is not yet used by the live AI Assistant or AI Studio. Those capabilities require validated engine adapters and explicit integration phases.


## Knowledge, Truth, Correctness & Judgment roadmap

The One Brain must not merely detect contradictions. It must distinguish factual correctness, logical validity, source quality, safety, legal context, ethical/value judgments, and opinion. These are separate tasks with separate evidence and review requirements.

Canonical outcomes include `correct`, `incorrect`, `partially_correct`, `misleading`, `unverified`, `insufficient_information`, `context_dependent`, `outdated`, `disputed`, and `not_a_factual_claim`. Contradiction detection identifies incompatible claims but cannot decide which claim is true. Claims must first be aligned by entity, definition, scope, time, jurisdiction, units, conditions, and version. Non-overlapping historical validity periods are not automatically contradictions.

Add the following planned modules as separate responsibilities:
- Dictionary & Language Knowledge
- Science & Technology Knowledge
- Inventions & Innovation Knowledge
- Fact & Evidence Verification
- Right & Wrong Judgment
- Contradiction Detection
- Source Reliability & Provenance
- Knowledge Correction, Versioning & Update

The detailed design and acceptance criteria are in [GERSA Knowledge, Truth, Correctness & Judgment Architecture](./GERSA_KNOWLEDGE_TRUTH_JUDGMENT_SPEC.md).

**Status:** Planned only. Do not advertise or route to these capabilities as operational until implemented, evaluated, secured, and registered with real handlers.
