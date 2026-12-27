# GERSA — COMPLETE MASTER BLUEPRINT & ALL-IN-ONE DOCUMENTATION

> **Single-File Consolidated Edition**  
> All GERSA architecture, repository audit, module inventory, roadmap, security, infrastructure, and engineering rules combined into **one file** for effortless copying and single-source-of-truth governance.



> **UPSTREAM REPOSITORY RECONCILIATION — READ THIS FIRST (2026-12-11)**  
> This consolidated document was originally generated inside a separate Gemini baseline workspace. Its original Part 1 audit and any statements explicitly describing that workspace are a historical audit of that starter template, **not** an audit of the real GERSA GitHub repository. The actual upstream repository was subsequently inspected at `louiegiegersabalino-prog/gersa-internet-space`, branch `main`, commit `77f3b6616fe7feb81d9e8b3e1b99b61a93baa70`. The repository-grounded status matrix in **Part 7** supersedes earlier workspace-only status labels wherever they conflict. Do not use the uploaded Gemini starter files (`App.tsx`, `main.tsx`, `index.css`, and its `react-example` package manifest) to replace upstream application files.

---

## Master Index & Reading Order

1. [PART 1: REPOSITORY AUDIT & MODULE INVENTORY](#part-1-repository-audit-module-inventory)
2. [PART 2: GERSA MASTER DEVELOPMENT BLUEPRINT](#part-2-gersa-master-development-blueprint)
3. [PART 3: GERSA SYSTEM ARCHITECTURE](#part-3-gersa-system-architecture)
4. [PART 4: GERSA DEVELOPMENT ROADMAP](#part-4-gersa-development-roadmap)
5. [PART 5: GERSA SECURITY & INFRASTRUCTURE ARCHITECTURE](#part-5-gersa-security-infrastructure-architecture)
6. [PART 6: GERSA PERMANENT DEVELOPMENT RULES & GOVERNANCE](#part-6-gersa-permanent-development-rules-governance)

---

<a id="part-1-repository-audit-module-inventory"></a>

# PART 1: REPOSITORY AUDIT & MODULE INVENTORY

# GERSA — Complete Repository Audit & Module Inventory

> **Audit Date**: 2026-12-11  
> **Audit Method**: Direct inspection of every file, directory, configuration, dependency, and VCS state in the current workspace (`/app/applet`).  
> **Classification Rule**: No system is marked complete based on filenames, package entries, or planned documentation. Only executed, verified code counts as implemented.

---

## 1. Classification Scale

| Code | Classification | Definition |
| :---: | :--- | :--- |
| **1** | **Implemented and verified** | Code exists, builds cleanly, passes automated/integration verification, and enforces required security boundaries. |
| **2** | **Implemented but not fully verified** | Code exists and compiles, but lacks sufficient automated tests, security validation, or end-to-end runtime verification. |
| **3** | **Partially implemented** | Scaffold or subset of required features exists; core workflows or persistence remain incomplete. |
| **4** | **Designed but not implemented** | Specification and architectural contracts exist (in `docs/`), with no executable code in the repository yet. |
| **5** | **Missing** | Required system has neither executable code nor pre-existing repository implementation in the inspected workspace. |
| **6** | **Requires investigation** | Referenced in external infrastructure/mission brief (e.g., GitHub/Cloudflare/Supabase upstream repo) but absent from this workspace; must be audited once upstream repo is attached. |

---

## 2. Inspected Workspace File Inventory (Ground Truth)

Before authoring `docs/` and `README.md`, the workspace contained **10 files** (plus `bun.lock` and `node_modules/`), and **no `.git` directory**:

| File Path | Inspected Purpose & Contents | Audit Notes |
| :--- | :--- | :--- |
| `package.json` | Vite + React 19 + Tailwind CSS v4 + TypeScript 7 (`react-example` v`0.0.0`). Includes `@google/genai`, `express`, `dotenv`, `lucide-react`, `motion`. | Starter template only. No Supabase SDK (`@supabase/supabase-js`), no Wrangler (`wrangler`), no test runner (`vitest`/`playwright`). |
| `vite.config.ts` | Standard Vite React + Tailwind v4 config with `copy-unbundled-src-assets` build hook and `@` path alias. | Intact starter config; no Cloudflare Pages plugin or API proxy configured. |
| `tsconfig.json` | `ES2022`, `react-jsx`, `noEmit: true`, `allowImportingTsExtensions: true`. | Standard starter TypeScript config. |
| `index.html` | Placeholder HTML entry (`My Google AI Studio App`). | Placeholder title/meta; no GERSA branding or CSP headers. |
| `metadata.json` | Empty name/description; `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`. | Platform starter metadata. |
| `.env.example` | Documents `GEMINI_API_KEY` and `APP_URL`. | Contains zero Supabase or Cloudflare environment variables. |
| `.gitignore` | Basic ignore rules. | Starter ignore file. |
| `src/main.tsx` | Mounts `<App />` to `#root`. | Starter entry point. |
| `src/App.tsx` | Returns empty `<div></div>`. | No GERSA UI, routing, auth, or components exist yet. |
| `src/index.css` | Single line `@import "tailwindcss";`. | No design tokens or GERSA theme yet. |
| *(Git / CI / Infra)* | `.git/`, `.github/workflows/`, `wrangler.toml`, `functions/`, `supabase/`, `tests/` | **None exist in this workspace.** |

---

## 3. Complete Subsystem Audit & Status Matrix

> **Important Context**: Because this workspace is an unlinked starter template rather than a cloned upstream GERSA GitHub repository, any pre-existing production deployment on GitHub / Cloudflare Pages / Supabase could not be directly inspected here and is noted as **5 (Missing in workspace) / 6 (Requires investigation in external upstream repo)**.

| # | Ecosystem System | Status Code | Status Label | Inspected Evidence & Gaps |
| :---: | :--- | :---: | :--- | :--- |
| **1** | **Base Frontend Build Toolchain** | **2** | Implemented but not fully verified | Vite 8 + React 19 + TypeScript + Tailwind v4 starter exists in `package.json` and `vite.config.ts`; not yet verified with GERSA modules or test suite. |
| **2** | **Existing Application Architecture & GERSA Internet Space Shell** | **4 / 5** | Designed (in blueprint) / Missing (in code) | `src/App.tsx` is an empty `<div></div>`. Public site, auth screens, dashboard, navigation shell, and module registry are absent. |
| **3** | **Backend APIs & Cloudflare Pages Functions** | **5 / 6** | Missing in workspace / Requires investigation | No `functions/` directory, no `wrangler.toml`, and no Express `server.ts` routes exist in workspace. (`express` is listed in `package.json` unused.) |
| **4** | **Supabase Database Schema, Migrations & RLS** | **5 / 6** | Missing in workspace / Requires investigation | No `supabase/` directory, no SQL migrations, no RLS policies, and no `@supabase/supabase-js` dependency present. |
| **5** | **Authentication & Authorization** | **5 / 6** | Missing in workspace / Requires investigation | No login, registration, session guard, JWT verification, or RBAC code present. |
| **6** | **AI Provider Integrations** | **3 / 5** | Dependency declared only / Runtime missing | `@google/genai` is installed in `package.json` and `GEMINI_API_KEY` is in `.env.example`, but zero client/server AI integration code exists. |
| **7** | **GERSA One Brain (Independent AI Engine)** | **4 / 5** | Designed (in blueprint) / Missing (in code) | Input Understanding, One Brain Core, Memory Engine, Knowledge Engine, Reasoning Engine, and Learning Engine do not exist in code. |
| **8** | **Persistent Conversation & Memory System** | **4 / 5** | Designed (in blueprint) / Missing (in code) | No `conversations`, `messages`, or `user_memories` schemas, endpoints, pagination, or UI exist. |
| **9** | **Language Detection & Dictionary System** | **4 / 5** | Designed (in blueprint) / Missing (in code) | No language detector, dictionary tables, candidate staging, confidence scorer, or versioning exists. |
| **10** | **GERSA Personal Storage (`Images`, `Documents`, `Videos`, `Folders`)** | **4 / 5** | Designed (in blueprint) / Missing (in code) | No storage tables, signed upload/download endpoints, category filters, previews, or trash/recovery workflows exist. |
| **11** | **GERSA AI Studio & Applications** | **4 / 5** | Designed (in blueprint) / Missing (in code) | No AI Chat, Writing, Image, Document, Research, Coding, Knowledge, or Automation app modules exist. |
| **12** | **GERSA Professional AI Video Generator** | **4 / 5** | Designed (in blueprint) / Missing (in code) | No Story Bible, Lore Bible, character consistency, scene/shot planner, timeline assembly, or render job pipeline exists. |
| **13** | **Project Management (`My Projects`)** | **4 / 5** | Designed (in blueprint) / Missing (in code) | No project CRUD, asset linking, or project workspace exists. |
| **14** | **Security Center & Security Controls** | **4 / 5** | Designed (in blueprint) / Missing (in code) | No session audit log UI, rate limiter, upload magic-byte validator, or CSP/security headers implemented. |
| **15** | **GitHub Actions & Deployment Workflows** | **5 / 6** | Missing in workspace / Requires investigation | No `.git` history, no `.github/workflows/`, and no Cloudflare Preview/Production deployment config in this workspace. |
| **16** | **Tests & Validation Tooling** | **3** | Partially implemented (typecheck only) | `npm run lint` runs `tsc --noEmit` and `npm run build` runs `vite build`. No unit tests (Vitest), API contract tests, RLS tests, or E2E tests (Playwright) exist. |
| **17** | **Future Compute, Hardware Research & AIPRO OS** | **4** | Designed (Research/Vision Only) | Strictly architectural/research concepts documented in `GERSA_MASTER_DEVELOPMENT_BLUEPRINT.md`; unvalidated hardware concepts are explicitly non-shipping. |

---

## 4. Immediate Reconciliation Action Before Coding

If an external GERSA GitHub repository already exists with Cloudflare Pages Functions, Supabase migrations, or frontend pages:
1. **Re-audit the upstream repository** by importing/cloning it before running Phase 1 tasks so existing production code, bindings, and database records are preserved without duplication.
2. **Update this table** with verified status codes (`1`–`3`) for any systems confirmed running in that upstream repository.
3. If starting greenfield from this workspace, begin strictly at **Phase 0** in [`GERSA_DEVELOPMENT_ROADMAP.md`](#part-4-gersa-development-roadmap).

---

<a id="part-2-gersa-master-development-blueprint"></a>

# PART 2: GERSA MASTER DEVELOPMENT BLUEPRINT

# GERSA — Complete Master Development Blueprint

> **Document Status**: Canonical Master Specification  
> **Scope**: End-to-End GERSA Ecosystem (Web Platform, One Brain AI, Language/Dictionary, Memory, Personal Storage, AI Studio, Professional AI Video Generator, Future Compute, Hardware Research, AIPRO OS, Business Model)  
> **Ground-Truth Disclaimer**: Every architectural claim below explicitly separates **current verified workspace state** from **planned target architecture**. Never represent planned subsystems as implemented until code, schemas, and automated tests are verified.

---

## Table of Contents

1. [Executive Mission & Audit Summary](#1-executive-mission--audit-summary)
2. [GERSA Master Architecture Principles](#2-gersa-master-architecture-principles)
3. [GERSA Internet Space (Main Platform)](#3-gersa-internet-space-main-platform)
4. [GERSA One Brain (Independent AI Architecture)](#4-gersa-one-brain-independent-ai-architecture)
5. [Language and Dictionary System](#5-language-and-dictionary-system)
6. [Persistent Conversation and Memory](#6-persistent-conversation-and-memory)
7. [GERSA Personal Storage](#7-gersa-personal-storage)
8. [GERSA AI Studio and Applications](#8-gersa-ai-studio-and-applications)
9. [GERSA Professional AI Video Generator](#9-gersa-professional-ai-video-generator)
10. [Future Computing Infrastructure](#10-future-computing-infrastructure)
11. [GERSA Hardware Research](#11-gersa-hardware-research)
12. [AIPRO OS Vision](#12-aipro-os-vision)
13. [GERSA Business and Monetization](#13-gersa-business-and-monetization)

---

## 1. Executive Mission & Audit Summary

GERSA is designed as a cohesive, free-first, privacy-respecting digital ecosystem centered around **GERSA Internet Space**, powered by **GERSA One Brain**, backed by **GERSA Personal Storage**, and expandable across web applications, creative production pipelines, distributed compute, and future **AIPRO OS** and hardware research.

### Current Workspace Ground-Truth Finding

An exhaustive inspection of the current workspace (`/app/applet`) confirms:

- **What exists right now**: Only a baseline Vite + React + TypeScript starter template (`package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `metadata.json`, `.env.example`, `.gitignore`, `bun.lock`, `src/App.tsx`, `src/main.tsx`, `src/index.css`).
- **What is absent in this workspace**: There is no `.git` repository or GitHub remote attached here, no `.github/workflows/`, no `wrangler.toml` or `functions/` (Cloudflare Pages Functions), no `supabase/` migrations or RLS SQL definitions, no authentication flows, no AI Studio or One Brain runtime code, and no automated test suite.
- **Implication for development**: If an upstream GERSA repository exists externally (e.g., on GitHub with Cloudflare Pages and Supabase bindings), it has **not yet been imported** into this workspace. All GERSA domain modules are therefore classified as **Missing** in this workspace (and **Requires investigation** relative to any external upstream repo) until inspected directly. See [`GERSA_MODULE_INVENTORY.md`](#part-7-upstream-repository-reconciliation) for the complete file-by-file and subsystem-by-subsystem audit.

---

## 2. GERSA Master Architecture Principles

Every module in GERSA must adhere to eight foundational engineering principles:

1. **Modular**: Domain capabilities (Auth, Storage, Chat, Memory, Dictionary, AI Studio Apps, Video Production) operate as cleanly bounded modules communicating through typed contracts—never tangled cross-imports.
2. **Upgradeable**: External AI providers, storage backends, and compute tiers sit behind adapter interfaces so GERSA can upgrade from third-party APIs to self-hosted **GERSA One Brain** models without rewriting frontend apps.
3. **Unified**: One account identity, one navigation shell, one Personal Storage graph, one Memory policy, and one design system across all of GERSA Internet Space.
4. **Independent**: External LLM, image, and video providers are strictly **optional integrations or fallback capabilities**, never permanent architectural lock-ins.
5. **Scalable**: Stateless edge compute (Cloudflare Pages Functions) + PostgreSQL/RLS (Supabase) + object storage scale horizontally from zero cost to multi-region production.
6. **Secure**: Zero-trust server boundaries, strict Row-Level Security (RLS), server-only secret storage, validated uploads, and explicit user consent for memory retention.
7. **Maintainable**: Monolithic modular architecture (avoiding premature microservice sprawl), strict TypeScript contracts, single source of truth for schemas, and mandatory automated checks.
8. **Free-First Where Practical**: Core platform capabilities must run on generous free tiers (Cloudflare Pages, Supabase free/low-tier, local/browser-assisted preprocessing) before introducing paid compute or commercial tiers.

For full system boundaries, API contracts, data ownership, and diagrams, see [`GERSA_SYSTEM_ARCHITECTURE.md`](#part-3-gersa-system-architecture).

---

## 3. GERSA Internet Space (Main Platform)

**GERSA Internet Space** is the unified web portal and application shell hosting public entry pages and authenticated member workspaces.

### 3.1 Core Platform Surfaces

| Surface | Route Namespace | Access Level | Primary Responsibilities |
| :--- | :--- | :--- | :--- |
| **Public Website** | `/`, `/about`, `/ecosystem`, `/roadmap`, `/legal/*` | Public | Brand narrative, ecosystem overview, transparent privacy/security disclosures, non-intrusive ad slots (future), entry CTAs. |
| **Registration & Login** | `/auth/login`, `/auth/register`, `/auth/reset`, `/auth/callback` | Public / Guest-only | Email/password & OAuth sign-in via Supabase Auth, email verification, password recovery, session bootstrap, rate-limited auth endpoints. |
| **Member Dashboard** | `/app` | Authenticated | Unified command overview: recent conversations, active projects, recent Personal Storage assets, quick-launch AI Studio tools, account storage quota. |
| **AI Studio** | `/app/studio`, `/app/studio/:toolId` | Authenticated | Modular workspace hosting AI Chat, Writing, Image, Video, Document Processing, Research, Coding, Knowledge, and Automation apps. |
| **My Files (Personal Storage)** | `/app/files`, `/app/files/:folderId` | Authenticated | Private file manager anchored on the four approved categories (`Images`, `Documents`, `Videos`, `Folders`), previews, metadata, search, trash/recovery. |
| **My Projects** | `/app/projects`, `/app/projects/:projectId` | Authenticated | Project containers linking conversations, Personal Storage folders, Story/Lore Bibles, Video Production pipelines, and coding/research artifacts. |
| **Security Center** | `/app/security` | Authenticated | Active sessions list & remote revocation, login audit log, connected OAuth providers, memory/privacy controls, data export & account deletion triggers. |
| **Settings** | `/app/settings` | Authenticated | Language preferences, AI tone/defaults, external provider fallback opt-ins, theme/accessibility preferences, notification settings. |
| **User Profile** | `/app/profile` | Authenticated | Display name, avatar (stored in Personal Storage), bio, preferred languages, regional formatting. |

### 3.2 Unified Navigation & Responsive Interface

- **Desktop Shell**: Persistent left navigation rail (`Dashboard`, `AI Studio`, `My Files`, `My Projects`, `Security Center`, `Settings`, `Profile`), top contextual bar (global search, active project switcher, storage indicator, quick capture), and main workspace viewport.
- **Mobile & Tablet Shell**: Collapsible bottom navigation bar for primary destinations (`Dashboard`, `Studio`, `Files`, `Projects`) + slide-over drawer for secondary surfaces (`Security`, `Settings`, `Profile`).
- **Accessibility & Performance**: Semantic landmarks, keyboard-first navigation, lazy-loaded route bundles per AI Studio module so unused tools never bloat initial load.

### 3.3 Extensible Module Registration Contract (Future Modules)

New platform modules must be added **without modifying core shell routing logic or breaking existing modules**:

1. **Module Manifest**: Each module exports a typed `GersaModuleManifest` declaring `id`, `name`, `category` (`core` | `studio` | `utility` | `experimental`), `routeBase`, `requiredCapabilities`, `permissions`, `icon`, and lazy React entrypoint.
2. **Capability Gates**: Modules declare required backend endpoints and feature flags. If a backend dependency is unconfigured (e.g., an external video provider key is absent), the module gracefully renders an informative capability state rather than crashing the shell.
3. **Isolated Data Namespaces**: Modules interact with Storage, Projects, Memory, and One Brain exclusively through shared core SDK hooks (`useStorage`, `useProjects`, `useBrainClient`), never direct raw DB queries to another module's tables.

---

## 4. GERSA One Brain (Independent AI Architecture)

> **Current implementation clarification (2026-12-15):** A bounded GERSA One Brain orchestration layer is now implemented and connected to `/api/chat` in PR #87: Input Understanding V3 baseline analysis, capability routing/planning, capability registry, Gemini/Groq text execution, authenticated Workers AI image generation, conditional Brave Search research, and video-prompt/manual Meta AI handoff. This is **not** the full target architecture below: native inference, durable long-term memory, full knowledge/reasoning/learning engines, universal multilingual support, and native video/audio/document/3D rendering remain future work. External providers remain execution adapters, not GERSA's product identity. See Part 7 for the verified implementation matrix.

```
User Input (Text / Voice / File Ref)
        │
        ▼
┌──────────────────────────────────────────┐
│ 1. INPUT UNDERSTANDING ENGINE            │
│  • Language ID  • Normalization          │
│  • Typo Repair  • Intent & Entities      │
│  • Context Extraction                    │
└───────────────────┬──────────────────────┘
                    │ NormalizedEnvelope
                    ▼
┌──────────────────────────────────────────┐
│ 2. ONE BRAIN CORE (Orchestrator)         │
│  • Policy & Auth Gate                    │
│  • Context Budget Assembly               │
│  • Execution Mode Selection:             │
│    [Native GERSA Engine | Fallback LLM]  │
└──────┬──────────────┬─────────────┬──────┘
       │              │             │
       ▼              ▼             ▼
┌────────────┐ ┌────────────┐ ┌────────────┐
│ 3. MEMORY  │ │4. KNOWLEDGE│ │5. REASONING│
│   ENGINE   │ │   ENGINE   │ │   ENGINE   │
│ • Working  │ │ • Ingested │ │ • Plan     │
│ • Session  │ │ • Indexed  │ │ • Decompose│
│ • User     │ │ • Cited    │ │ • Tool Use │
└──────┬─────┘ └──────┬─────┘ └──────┬─────┘
       └──────────────┼──────────────┘
                      ▼
        Verified Response + Citations
                      │
                      ▼ (Async, Gated)
┌──────────────────────────────────────────┐
│ 6. LEARNING ENGINE                       │
│  • Feedback Signals  • Candidate Mining  │
│  • Offline Eval      • Versioned Rollout │
└──────────────────────────────────────────┘
```

### 4.1 Input Understanding Engine

Transforms raw multilingual user input into a deterministic `NormalizedInputEnvelope`:
- **Language Detection & Identification**: Probabilistic + dictionary-backed identification across primary GERSA languages (including mixed-code / Taglish / regional variants).
- **Normalization & Typo Correction**: Unicode NFC normalization, whitespace/punctuation cleanup, slang/abbreviation expansion (using approved Dictionary entries), and reversible typo suggestions that preserve raw user text for auditability.
- **Intent Detection & Context Extraction**: Classifies request type (`chat`, `write`, `code`, `research`, `file_op`, `video_bible`, `system_help`), extracts referenced projects/files, and detects safety/sensitivity flags.
- **Multilingual Processing**: Preserves source language intent and routes dictionary-verified terminology before translation or generation.

### 4.2 One Brain Core

The central stateless orchestration layer:
- **Request Orchestration**: Executes the lifecycle `Validate -> Hydrate Context -> Route -> Execute -> Post-Process -> Persist -> Stream`.
- **Internal Module Routing**: Dispatches tasks to deterministic internal handlers first (e.g., file lookup, dictionary query, calculator, structured DB query) before invoking generative models.
- **Reasoning Coordination**: Enforces token/latency budgets across Memory, Knowledge, and Reasoning engines.
- **Context Management**: Prioritizes working memory, pinned project context, retrieved knowledge snippets, and recent conversation turns without silent truncation of critical constraints.
- **Response Construction**: Formats output with provenance tags (`source: gersa_knowledge | user_memory | external_provider`), confidence metadata, and structured tool-call records.
- **Provider Abstraction**: Routes inference through `BrainInferenceProvider` interface (`NativeOneBrainAdapter` when available; `ExternalProviderAdapter`—such as Gemini/OpenAI-compatible—only as configurable fallback).

### 4.3 Memory Engine

Manages three strictly separated temporal tiers:
- **Working Memory**: Ephemeral request-scoped scratchpad (active plan, intermediate tool outputs, current file excerpts). Discarded or archived to session trace after turn completion.
- **Conversation History**: Persistent, ordered transcript per thread (`conversations` + `messages`), retrievable via cursor pagination.
- **User Memory**: Explicit long-term user preferences, facts, and project conventions (`user_memories`), **never** silently mutated without policy check or user visibility/editability.
- **Retrieval & Update Policies**: Hybrid semantic + recency scoring; deduplication; user-deletable; strict RLS isolation (`auth.uid() = user_id`).

### 4.4 Knowledge Engine

Manages verified domain and workspace knowledge:
- **Ingestion**: Chunking pipeline for approved GERSA docs, verified dictionary entries, and user-uploaded Personal Storage documents (scoped strictly to the owner unless published as global curated knowledge).
- **Organization**: Hierarchical taxonomy (`system_knowledge`, `dictionary_knowledge`, `project_knowledge`, `personal_document_index`).
- **Retrieval & Source Tracking**: Hybrid vector + full-text BM25 retrieval; every chunk carries `source_id`, `version`, `checksum`, and `trust_tier`.
- **Validation**: No unverified web scrape or raw user chat is promoted to global knowledge without curation and conflict checks.

### 4.5 Reasoning Engine

Executes structured multi-step workflows:
- **Analysis & Planning**: Decomposes complex tasks (e.g., building a Story Bible or analyzing a codebase) into explicit step graphs (`PlanStep[]`).
- **Multi-Step Reasoning & Tool Orchestration**: Executes bounded tool loops (`max_steps`, timeout guards, schema-validated tool arguments) against Personal Storage, Dictionary, Project state, or compute workers.
- **Problem Solving Verification**: Cross-checks generated plans against project continuity rules or schema constraints before committing state changes.

### 4.6 Learning Engine

Governs safe, controlled improvement over time—**never** uncontrolled online weight corruption or unvetted prompt poisoning:
- **Feedback Processing**: Captures explicit user signals (thumbs up/down, corrections, accepted/rejected suggestions) stripped of PII where used for system improvement.
- **Candidate Knowledge Generation**: Extracts candidate dictionary terms, FAQ patterns, or reasoning templates into staging queues (`candidate_*` tables).
- **Evaluation**: Automated regression suites + human/curator approval gates measure accuracy, hallucination rate, and multilingual fidelity.
- **Controlled Improvement & Versioning**: Every knowledge pack, dictionary release, and model/prompt bundle carries semantic versioning (`vMAJOR.MINOR.PATCH`) with instant rollback capability.

---

## 5. Language and Dictionary System

GERSA treats multilingual mastery—especially underserved regional and mixed-language communication—as a first-class system capability.

### 5.1 Supported Languages (Phased Rollout)

- **Tier 1 (Launch Target)**: English (`en`), Filipino / Tagalog (`tl`), Cebuano / Bisaya (`ceb`), and common code-switched patterns (`en-tl`, `en-ceb`).
- **Tier 2 (Expansion)**: Additional Philippine regional languages (Ilocano, Hiligaynon, Bikol, Waray) and major global languages (Spanish, Japanese, Korean, Bahasa Indonesia/Malay).

### 5.2 Language Detection & Identification Pipeline

1. **Fast Lexical & Script Pass**: Detects Unicode script, character n-grams, and high-frequency stopword/dictionary hits.
2. **Mixed-Language Segmentation**: Identifies intra-sentence code-switching rather than forcing a single inaccurate label.
3. **Confidence Output**: Returns `{ primary_lang, secondary_langs[], confidence_score, is_code_switched }`.

### 5.3 Dictionary Storage & Controlled Evolution

To prevent dictionary corruption, spam, or noisy slang pollution, **uncontrolled live dictionary writes are strictly prohibited**:

- **Canonical Table (`dictionary_entries`)**: Stores `id`, `lemma`, `normalized_form`, `language_code`, `part_of_speech`, `definitions_json`, `examples_json`, `synonyms_json`, `status` (`approved` | `deprecated`), `version_tag`.
- **Staging Table (`dictionary_candidates`)**: Receives new terms discovered via user feedback, Input Understanding misses, or curated imports.
- **Automatic Candidate Collection**: Logs unseen tokens exceeding frequency threshold across distinct contexts (never storing private user sentences verbatim—only anonymized/sanitized context frames or opt-in examples).
- **Duplicate Detection**: Normalized phonetic/Levenshtein + lemma matching against both `dictionary_entries` and `dictionary_candidates` merges variants and increments `observation_count`.
- **Context Validation & Confidence Scoring**: Scores candidates (`0.00–1.00`) based on cross-context consistency, morphological validity, and absence of PII/profanity/gibberish.
- **Approval Rules**:
  - Confidence `< 0.70`: Remains in staging or auto-pruned after retention window.
  - Confidence `0.70–0.94`: Queued for curator review.
  - Automatic promotion is allowed **only** for deterministic morphological inflections of already-approved root lemmas under strict validator rules; new root words always require review approval.
- **Dictionary Versioning, Synchronization & Testing**: Published as immutable snapshot releases (`dict-vX.Y.Z`) synced to edge caches; verified by golden-dataset detection/lemmatization/lookup test suites before promotion.

---

## 6. Persistent Conversation and Memory

### 6.1 Strict Separation of Data Domains

GERSA enforces hard architectural boundaries between three frequently conflated stores:

1. **Chat History (`conversations`, `messages`)**: Chronological record of user-assistant interactions within a thread/project. Editable/deletable by user; immutable audit order per thread.
2. **Permanent User Memory (`user_memories`)**: Structured, inspectable facts/preferences about the user (e.g., *"Prefers concise TypeScript examples"*). Requires explicit user consent or transparent memory-extraction notice; user can inspect, edit, or wipe any memory item at any time.
3. **Knowledge Memory (`knowledge_sources`, `knowledge_chunks`)**: Domain documentation, project reference files, and verified dictionary/system facts. Governed by source attribution and versioning—never mixed into global user memory.

### 6.2 Conversation & Message Lifecycle

- **Creation**: Authenticated user creates a `conversation` (optionally bound to `project_id` and `studio_tool_id`).
- **Message Lifecycle**: `pending` (optimistic client state + idempotency key) -> `streaming` (server SSE/stream) -> `completed` (persisted with token counts, model/engine metadata, citations) OR `failed` (persisted error code, retryable without duplicate user messages).
- **Ownership & Isolation**: Every conversation and message carries `user_id` enforced via Supabase RLS. Shared/public links (if added later) must use explicit read-only snapshot tokens, never exposing live mutable threads.
- **Retrieval & Pagination**: Cursor-based pagination (`before_seq` / `limit`) on `messages` and keyset pagination (`updated_at`, `id`) on `conversations` so long threads never degrade query latency.
- **Context Continuity**: Orchestrator loads the last $N$ turns + rolling `conversation_summary` + relevant `user_memories` + pinned `project_context`.
- **Retry & Recovery**: Client generates deterministic `client_message_id` (UUIDv4) per turn; backend enforces unique `(conversation_id, client_message_id)` constraint so network retries are idempotent.
- **Privacy Controls**: Users can toggle *"Memory Learning Off (Incognito Thread)"*, delete individual messages/threads (cascading soft-delete -> hard-purge schedule), or export full JSON history from the Security Center.

---

## 7. GERSA Personal Storage

GERSA Personal Storage is the unified, private file vault for every member across GERSA Internet Space, AI Studio, and My Projects.

### 7.1 Approved Four Main Categories

All user storage views and APIs preserve the four canonical top-level categories:
1. **Images** (`image/*`: PNG, JPEG, WebP, SVG sanitized, AVIF)
2. **Documents** (`application/pdf`, `text/*`, `.md`, `.docx`, `.csv`, `.json`, `.xlsx` etc.)
3. **Videos** (`video/*`: MP4, WebM, MOV)
4. **Folders** (Hierarchical virtual directories organizing any mix of the above categories)

### 7.2 Functional & Technical Lifecycle

- **Upload & Download**: Signed short-lived upload/download URLs generated by authenticated Cloudflare Functions after quota + MIME + filename validation; direct-to-object-storage transfer so large files never exhaust edge worker memory.
- **Private Ownership**: Every `storage_items` and `storage_folders` row belongs to `owner_id = auth.uid()` enforced by Supabase RLS and object storage path prefixing (`users/{user_id}/...`).
- **Organization**: Nested folders (`parent_folder_id` with cycle-prevention constraint), tags, favorites, and project links (`project_assets` join table).
- **Preview**: Safe sandboxed previews—in-browser image gallery, PDF/Markdown/text viewer, streaming range-request video player; SVG/HTML files must never execute inline scripts on the primary origin.
- **Search & Metadata**: Search across filename, category, tags, MIME type, size, dimensions/duration, and optional indexed document text (`knowledge_chunks`).
- **File Lifecycle & Recovery**:
  - `active` -> `trashed` (`deleted_at` set; 30-day recovery window) -> `purged` (async worker deletes object blob + DB record + vector index chunks and reclaims user quota).
- **AI & Project Integration**: Users can attach Personal Storage files directly into AI Studio prompts or bind an entire folder to a Project (e.g., Story Bible reference art, generated video shots).
- **Storage Limits & Future Expansion**: Tiered quota tracking (`storage_quota_bytes`, `storage_used_bytes`) enforced atomically on upload completion; extensible storage adapter allows seamless addition of Cloudflare R2 / S3-compatible buckets alongside Supabase Storage as media grows.

---

## 8. GERSA AI Studio and Applications

GERSA AI Studio provides a unified workspace housing specialized AI productivity and creative applications built atop One Brain, Personal Storage, and Projects.

### 8.1 Application Portfolio

| Application | Core Capabilities | Primary Integration Points |
| :--- | :--- | :--- |
| **AI Chat** | General & multilingual conversational assistant with thread persistence and tool use. | One Brain Core, Memory Engine, Dictionary |
| **AI Writing** | Long-form drafting, editing, tone adaptation, multilingual localization, outline-to-article workflows. | Documents Storage, Dictionary, Projects |
| **AI Image Generation** | Prompt crafting, style presets, aspect ratios, iterative variations, direct save to `Images`. | External/Future Image Adapters, Personal Storage |
| **AI Video Generation** | Short-clip generation & full production pipeline (detailed in Section 9). | Videos Storage, Story/Lore Bible, Projects |
| **Document Processing** | Summarization, structured extraction, Q&A over PDFs/Docs/CSVs, format conversion. | Documents Storage, Knowledge Engine |
| **Research** | Multi-step topic synthesis, source-cited briefs, structured comparison matrices. | Reasoning Engine, Knowledge Engine, Projects |
| **Coding Assistance** | Code generation, refactoring, debugging, architecture review, repo-grounded Q&A. | Reasoning Engine, Projects, Documents |
| **Knowledge Tools** | Personal/team knowledge base builder, flashcards, glossary & dictionary explorer. | Knowledge Engine, Dictionary System |
| **Project Automation** | Reusable multi-step workflow templates (e.g., Doc -> Summary -> Task Checklist -> Export). | Reasoning Engine, Projects, Storage |
| **Future Specialized Apps** | Domain vertical tools (education, audio/music, analytics) added via Module Manifest. | Module Registry SDK |

### 8.2 Reusable Modular Integration Pattern

Every AI Studio application implements a standardized **Studio App Contract**:
- **Manifest & Capability Check**: Declares required engine capabilities (`text`, `vision`, `image_gen`, `video_gen`, `doc_parse`).
- **Unified Input/Output Adapter**: Reads input from prompt + attached Personal Storage IDs + Project context; writes outputs back as versioned Project artifacts or Personal Storage files.
- **Job State Model**: Instant streaming for interactive tools; asynchronous `studio_jobs` queue with progress polling/webhooks for heavy operations (document indexing, image batches, video rendering).

---

## 9. GERSA Professional AI Video Generator

The Professional AI Video Generator is a structured, continuity-driven film and video production suite—not a one-off prompt box.

### 9.1 Layer 1: Project and Story Bible (`video_story_bibles`)

- **Core Identity**: Title, logline, one-page synopsis, full treatment.
- **Creative Direction**: Genre, sub-genre, core themes, visual/emotional tone, target audience & age rating.
- **Narrative Structure**: Act structure (3-act, 5-act, episodic, short-form hook-body-payoff), beat sheet, narrative arc tracking.
- **Screenplay & Dialogue**: Formatted scene-by-scene screenplay (`INT./EXT.`, action lines, character cues, dialogue, parentheticals) with revision history.
- **Pacing & Deliverables**: Target runtime, tempo curve, aspect ratio (`16:9`, `9:16`, `2.39:1`), frame rate, target platform specs, and export deliverables checklist.

### 9.2 Layer 2: World and Lore Bible (`video_lore_bibles`)

- **World & Setting**: Era/timeline, geography, key locations with visual reference sheets stored in Personal Storage.
- **Environment & Rules**: Physics/magic/tech rules, weather/atmosphere palette, architectural/costume motifs.
- **History & Culture**: Factions, traditions, language/dialect notes (linked to Dictionary System).
- **Characters & Relationships**: Character profiles (`video_characters`), visual anchor sheets (face/outfit consistency seeds/references), voice profile IDs, personality traits, relationship graph.
- **Continuity Rules**: Automated and manual rule registry (e.g., *"Character A wears scarred jacket after Scene 4"*, *"No modern props in Era 1"*) checked before scene/shot generation.

### 9.3 Layer 3: Production Pipeline

1. **Character Consistency Engine**: Locks reference images, style descriptors, and seed metadata per character/location across shots.
2. **Scene Breakdown**: Parses screenplay into production scenes with required characters, locations, props, mood, and continuity constraints.
3. **Shot Planning (`video_shots`)**: Breaks each scene into numbered shots with framing (`ECU`, `MS`, `WS`), subject action, and duration budget.
4. **Camera & Lighting Direction**: Camera movement (`pan`, `dolly`, `handheld`, `static`), lens focal-length feel, lighting setup (`key/fill/rim`, color temperature, time of day).
5. **Image & Video Generation**: Generates keyframe storyboards first (fast/cheap validation) -> approves keyframes -> animates shots via pluggable video generation adapters.
6. **Voice, Sound & Music**: Dialogue TTS/voice timing aligned to shot duration, SFX layer cues, background score mood/tempo markers.
7. **Editing & Final Assembly**: Timeline sequencer orders approved video clips, audio tracks, transitions, and captions; exports final master to Personal Storage (`Videos`).

### 9.4 Persistence, Recovery, Asset Management & QA

- **State Persistence**: Every Story Bible, Lore Bible, Scene, Shot, and Timeline state is stored in relational project tables with version snapshots—closing the browser never loses production progress.
- **Job Recovery**: Long-running clip renders run as idempotent `production_jobs` with retry-from-failed-shot recovery (never re-rendering completed shots).
- **Asset Management**: Intermediate keyframes, voice stems, SFX, and final renders live in a dedicated Project Folder inside Personal Storage (`My Files -> Folders -> [Project Name]`).
- **Quality Validation**: Pre-render continuity linting (checks missing character sheets, duration mismatches, broken asset links) + post-render integrity check (resolution, duration, audio sync).

---

## 10. Future Computing Infrastructure

GERSA's compute strategy scales in disciplined phases rather than assuming immediate data-center ownership:

- **Phase 1 (Free-First Serverless & Managed Edge)**: Cloudflare Pages + Edge Functions + Supabase + optional external inference APIs. Zero idle GPU cost.
- **Phase 2 (On-Demand Serverless GPU Workers)**: Ephemeral GPU containers (e.g., serverless inference endpoints) triggered only for open-weight One Brain models, embeddings, or media jobs, orchestrated by a unified `ComputeJobRouter`.
- **Phase 3 (Hybrid Dedicated & Distributed Compute)**: Dedicated GPU/CPU clusters + S3-compatible object storage + model registry + queue-based scheduler (`ComputeResourceManager`) with tenant isolation, health checks, auto-scaling, and cost-caps.
- **Phase 4 (GERSA Internet Space Cloud Fabric)**: Distributed compute nodes, local-to-cloud burst offloading (connecting future AIPRO OS / GERSA hardware nodes only on explicit user opt-in), and multi-region model serving.

---

## 11. GERSA Hardware Research

> **STRICT VALIDATION BOUNDARY**: All items in this section are **theoretical research concepts and long-term architectural targets**. **None** of these hardware designs are fabricated, benchmarked, or technically validated working hardware at this stage. They must never be marketed or documented as shipping specifications.

| Research Concept | Theoretical Objective | Current Status | Validation Gates Required Before Productization |
| :--- | :--- | :--- | :--- |
| **GERSA AI + Gaming + Server PC** | Unified workstation/micro-server form factor capable of local AI inference, high-FPS gaming, and home/edge services. | Theoretical Concept | Thermal budget modeling, power delivery validation, workload isolation benchmarks. |
| **GERSA AI ENGINE AX1** | Dedicated AI acceleration architecture / compute module target for local One Brain execution. | Theoretical Concept | Instruction/compute pipeline simulation, memory bandwidth modeling, silicon/FPGA prototyping. |
| **GERSA AI X1 Motherboard** | Custom interconnect platform designed around high-bandwidth AI/GPU/CPU topology. | Theoretical Concept | Schematic/PCB layout review, PCIe/interconnect signal integrity testing, VRM thermal testing. |
| **GERSA EPiX Memory-Sharing Concept** | Unified/pooled memory-sharing architecture reducing host-to-accelerator copy overhead for large AI models. | Theoretical Concept | Coherency & latency mathematical modeling, software driver/allocator simulation, hardware prototype verification. |
| **Thermal Guard REV 1.0** | Proactive hardware/firmware thermal monitoring, predictive throttling, and fan/pump curve control system. | Theoretical Concept | Sensor telemetry validation, PID/control-loop bench testing, fail-safe hardware cutoff verification. |
| **Custom GPU X1 Research** | Exploratory custom graphics & tensor compute architecture research. | Early Theoretical Research | Compute/shader ISA feasibility study, RTL simulation, fabrication economics analysis. |
| **Liquid Cooling Architecture** | High-density closed/modular liquid loop design supporting sustained AI + server thermal loads quietly. | Theoretical Concept | Flow-rate, pressure-drop, leak-detection, and long-duration thermal soak tests. |

---

## 12. AIPRO OS Vision

**AIPRO OS** is GERSA's long-term operating system vision bridging personal computing hardware, local AI, and GERSA Internet Space:

- **Integrated GERSA One Brain**: System-level semantic search, input assistance, and automation built natively into the OS shell while respecting user privacy.
- **Local AI Capabilities**: Runs quantized/local One Brain models directly on user CPU/GPU/NPU hardware for offline resilience and zero-latency privacy.
- **Cloud-Connected Services**: Seamless, encrypted sync with GERSA Internet Space (Personal Storage, Conversations, Projects, Dictionary snapshots) when online.
- **Application Ecosystem**: Runs sandboxed web/studio apps alongside native/containerized workloads under unified permission prompts.
- **Personal Storage Integration**: Local filesystem seamlessly mirrors/caches selected `Images`, `Documents`, `Videos`, and `Folders` from GERSA Personal Storage.
- **Hardware Management**: Native telemetry and driver/thermal integration layer (designed to pair cleanly with future Thermal Guard & compute nodes).
- **Security & Account Integration**: Verified boot, per-app capability sandboxing, hardware-backed key storage, and unified GERSA account SSO.
- **Upgradeability**: Atomic A/B OS image updates with instant rollback.
- **Commercial Direction**: Planned as a future commercial/licensed offering once validated; **no pricing tiers, SKUs, or licensing terms are invented or committed in this blueprint**.

---

## 13. GERSA Business and Monetization

GERSA operates on a **free-first platform philosophy** so anyone can access core Internet Space, Personal Storage, and foundational AI tools without paywalls:

1. **Free-First Core**: Registration, basic Personal Storage, foundational AI Chat/Studio tools, and community knowledge access remain free to maximize adoption and ecosystem growth.
2. **Future Advertising System (AdSense + GERSA Ads)**:
   - **AdSense Integration**: Non-intrusive, policy-compliant placements strictly on **public pages** and designated free-tier surfaces—**never** inside private Security Center, auth screens, or private user files.
   - **GERSA Ads (Future)**: Privacy-respecting first-party contextual sponsorship platform where advertisers target content categories/public placements without selling private user memory or Personal Storage data.
3. **Potential Business Services**: Optional team workspaces, higher storage/compute quotas, dedicated API/automation capacity, or enterprise studio pipelines—introduced only after core free platform stability is proven.
4. **Future Paid AIPRO OS**: Commercial licensing/editions for AIPRO OS when hardware/OS milestones reach market readiness.

> **Governance Guardrail**: Do not introduce paid infrastructure, billing gateways, Stripe/payment secrets, or commercial commitments into the codebase without explicit repository-owner approval.

---

<a id="part-3-gersa-system-architecture"></a>

# PART 3: GERSA SYSTEM ARCHITECTURE

# GERSA — System Architecture Specification

> **Document Status**: Canonical Technical Architecture  
> **Companion Documents**: [`GERSA_MASTER_DEVELOPMENT_BLUEPRINT.md`](./GERSA_COMPLETE_MASTER_BLUEPRINT.md) | [`GERSA_SECURITY_AND_INFRASTRUCTURE.md`](#part-5-gersa-security-infrastructure-architecture) | [`GERSA_MODULE_INVENTORY.md`](#part-7-upstream-repository-reconciliation)

---

## 1. High-Level System Topology

GERSA adopts a **Modular Monolith + Edge API** architecture deployed on **Cloudflare Pages + Cloudflare Pages Functions** and backed by **Supabase (PostgreSQL + Auth + RLS + Storage)**, with pluggable AI provider adapters and future serverless GPU workers. Unnecessary microservices are intentionally avoided so a single codebase stays fast to develop, deploy, and audit.

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         CLIENT (React + Vite SPA)                         │
│  Public Site │ Auth │ Dashboard │ AI Studio │ My Files │ Projects │ Sec.  │
│  ───────────────────────────────────────────────────────────────────────  │
│  • State & Cache Layer       • GERSA Module Registry & SDK Hooks          │
│  • Zero Secrets / Zero Service-Role Keys / Anon Key Only (RLS Enforced)   │
└────────────────────────────────────┬──────────────────────────────────────┘
                                     │ HTTPS (JSON / SSE / Signed URLs)
                                     ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                EDGE API LAYER (Cloudflare Pages Functions)                │
│  /api/health  │ /api/auth/* │ /api/brain/* │ /api/storage/* │ /api/video/*│
│  ───────────────────────────────────────────────────────────────────────  │
│  • JWT Verification   • Input Validation (Zod)   • Rate Limiting          │
│  • One Brain Core     • Provider Adapter Router  • Secret Bindings        │
└──────────┬─────────────────────────┬──────────────────────────┬───────────┘
           │                         │                          │
           ▼                         ▼                          ▼
┌─────────────────────┐   ┌─────────────────────┐   ┌───────────────────────┐
│   SUPABASE CORE     │   │  OBJECT STORAGE     │   │  AI / COMPUTE ADAPTER │
│ • PostgreSQL + RLS  │   │ • Supabase Storage  │   │ • Native One Brain    │
│ • pgvector (Index)  │   │ • Future R2 / S3    │   │   (Planned)           │
│ • Supabase Auth     │   │ • Signed Upload/DL  │   │ • External Providers  │
│ • Audit & Job Logs  │   │   (users/{uid}/...) │   │   (Optional/Fallback) │
└─────────────────────┘   └─────────────────────┘   └───────────────────────┘
```

---

## 2. System Boundaries & Module Responsibilities

| Layer / Module | Strict Responsibilities | Explicitly Forbidden Responsibilities |
| :--- | :--- | :--- |
| **Frontend Shell (`src/shell/`, `src/pages/`)** | Routing, unified layout, accessible UI, optimistic UX, client-side state, Supabase Auth user session management, calling `/api/*` endpoints. | Holding provider API keys or service-role keys; bypassing RLS; executing direct external AI API calls from browser; mutating global dictionary directly. |
| **Module SDK (`src/core/sdk/`)** | Typed client hooks (`useBrain`, `useStorage`, `useProjects`, `useAuth`), standardized error handling, module manifest registration. | Embedding domain business logic of individual Studio tools. |
| **Edge API Gateway (`functions/api/`)** | Request auth verification, schema validation, rate limiting, CSRF/origin checks, calling internal domain services, streaming responses. | Long-running blocking CPU/video transcoding inside an edge request (must dispatch async jobs). |
| **One Brain Service (`functions/brain/`)** | Input Understanding, Core Orchestration, Memory retrieval/policy, Knowledge retrieval, Reasoning step loops, Provider fallback routing. | Direct browser exposure; unvalidated writes to `user_memories` or `dictionary_entries`. |
| **Storage Service (`functions/storage/`)** | Quota checks, MIME/filename validation, generating signed upload/download URLs, trash/restore/purge lifecycle, folder hierarchy integrity. | Streaming multi-hundred-MB file bytes through Edge Functions memory. |
| **Database Layer (`supabase/migrations/`)** | Authoritative schema, foreign-key integrity, RLS policies, indexes, vector indexes, transactional RPC functions. | Storing raw media blobs inside PostgreSQL tables. |
| **Async Workers (Future Compute)** | Heavy document chunking/OCR, batch image generation, AI video rendering/assembly, dictionary candidate batch scoring. | Serving interactive user login or synchronous UI pages. |

---

## 3. Data Ownership Matrix

Every table and storage bucket has **one authoritative owning module**. Other modules may read via RLS-governed views or service interfaces, never bypass the owner's invariants.

| Data Domain | Canonical Tables / Stores | Authoritative Owner | Retention & Isolation Policy |
| :--- | :--- | :--- | :--- |
| **Identity & Sessions** | `auth.users`, `user_profiles`, `security_audit_logs` | Identity & Security Module | Owned by user (`uid`); audit logs append-only. |
| **Conversations** | `conversations`, `messages` | Conversation Engine | Owned by user (`uid`); cascade delete on user purge; cursor paginated. |
| **User Memory** | `user_memories` | Memory Engine | Strictly private per `uid`; user-inspectable & deletable; separate from chat history. |
| **Knowledge Base** | `knowledge_sources`, `knowledge_chunks` | Knowledge Engine | Scoped by `visibility` (`system_public` vs `user_private`); source-versioned. |
| **Language & Dictionary** | `dictionary_entries`, `dictionary_candidates`, `dictionary_releases` | Dictionary Module | Public read for `approved` entries; write restricted to curated/service-role pipelines. |
| **Personal Storage** | `storage_folders`, `storage_items`, Object Bucket (`gersa-personal`) | Personal Storage Module | Strictly private per `owner_id = uid`; path prefix `users/{uid}/...`; 30-day trash recovery. |
| **Projects** | `projects`, `project_assets`, `project_links` | Projects Module | Owned by `owner_id = uid`; links storage items and conversations without duplicating blobs. |
| **Video Production** | `video_story_bibles`, `video_lore_bibles`, `video_characters`, `video_scenes`, `video_shots`, `production_jobs` | Pro Video Generator | Scoped to `project_id` + `owner_id = uid`; exports stored in Personal Storage. |
| **Studio Jobs** | `studio_jobs`, `feedback_events` | AI Studio Orchestrator | Scoped to `user_id = uid`; idempotency-key protected. |

---

## 4. API Contracts & Standardization

All `/api/*` endpoints exposed by Cloudflare Pages Functions follow a uniform versioned contract under `/api/v1/*` (with `/api/health` unversioned for infrastructure probes).

### 4.1 Request Envelope & Headers

- `Authorization: Bearer <supabase_access_token>` (required on all non-public endpoints)
- `Content-Type: application/json`
- `X-Request-Id: <uuid>` (generated client-side or assigned at edge for tracing)
- `X-Idempotency-Key: <uuid>` (required on mutating `POST` operations such as message creation, upload commit, or job dispatch)

### 4.2 Standard Response & Error Envelopes

```json
// Success Envelope
{
  "ok": true,
  "requestId": "9f1c2e3a-...",
  "data": { },
  "meta": {
    "nextCursor": null,
    "apiVersion": "v1"
  }
}

// Error Envelope
{
  "ok": false,
  "requestId": "9f1c2e3a-...",
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable safe summary.",
    "retryable": false,
    "details": []
  }
}
```

### 4.3 Core Endpoint Map

| Method & Path | Purpose | Auth |
| :--- | :--- | :--- |
| `GET /api/v1/health` | Liveness + non-secret config status | Public |
| `POST /api/v1/brain/respond` | Run One Brain pipeline (SSE stream or JSON) | Required |
| `GET /api/v1/conversations` | List user conversations (keyset paginated) | Required |
| `POST /api/v1/conversations` | Create conversation (optional `projectId`, `incognito`) | Required |
| `GET /api/v1/conversations/:id/messages` | Paginated message history | Required |
| `GET /api/v1/memories` / `DELETE /api/v1/memories/:id` | Inspect/manage personal user memories | Required |
| `POST /api/v1/dictionary/detect` | Language identification & normalization diagnostics | Required |
| `GET /api/v1/dictionary/lookup` | Query approved dictionary entries | Public/Auth |
| `POST /api/v1/storage/upload-intent` | Validate metadata/quota & return signed upload URL | Required |
| `POST /api/v1/storage/commit` | Finalize upload, verify object, update quota | Required |
| `GET /api/v1/storage/items` | List/filter across `Images`, `Documents`, `Videos`, `Folders` | Required |
| `POST /api/v1/storage/items/:id/trash` / `restore` | Soft-delete or recover item | Required |
| `GET /api/v1/projects` / `POST /api/v1/projects` | Project CRUD & asset linking | Required |
| `PUT /api/v1/video/:projectId/bible` | Save Story Bible / Lore Bible snapshots | Required |
| `POST /api/v1/video/:projectId/jobs` | Enqueue storyboard/clip/assembly render job | Required |
| `GET /api/v1/security/sessions` | View security audit summary & manage sessions | Required |

---

## 5. Internal Communication & AI Orchestration

### 5.1 One Brain Execution Pipeline

```
[Request] -> Auth & Rate-Limit Middleware
          -> InputUnderstanding.process(rawText, attachments)
             ├─ LanguageDetector + DictionaryNormalizer
             └─ IntentClassifier -> NormalizedEnvelope
          -> ContextAssembler.build(uid, conversationId, projectId)
             ├─ Fetch recent N messages (Conversation Store)
             ├─ Fetch relevant user_memories (Memory Engine)
             └─ Fetch top-K knowledge_chunks (Knowledge Engine)
          -> BrainRouter.selectEngine(intent, userSettings)
             ├─ Deterministic Internal Tool? -> Execute directly
             ├─ Native One Brain available? -> NativeOneBrainAdapter
             └─ Fallback enabled? -> ExternalProviderAdapter (server secret)
          -> PostProcessor.verify(output, continuityRules, citations)
          -> Persist turn (idempotent) + Async candidate mining (gated)
```

### 5.2 Provider Abstraction Contract

External AI providers (Gemini, etc.) sit strictly behind a server-side `AiProviderAdapter` interface:
- `generateText(request: NormalizedBrainPrompt): AsyncIterable<BrainChunk>`
- `generateImage(request: ImageJobSpec): Promise<GeneratedAssetRef>`
- `generateVideo(request: VideoShotSpec): Promise<AsyncJobHandle>`
- `embedText(chunks: string[]): Promise<number[][]>`

Swapping or retiring an external provider requires **zero changes** to frontend components, Supabase tables, or One Brain orchestration rules.

---

## 6. Storage Architecture

1. **Metadata vs. Media Separation**: PostgreSQL stores metadata (`storage_items`: `id`, `owner_id`, `folder_id`, `category` ENUM `('image','document','video')`, `mime_type`, `size_bytes`, `storage_path`, `sha256`, `metadata_json`, `trashed_at`). Binary media resides strictly in object storage (`users/{uid}/{category}/{item_id}/{safe_filename}`).
2. **Pre-Signed Direct Transfers**: Prevents Cloudflare Pages Function memory/timeout limits and scales cleanly to large video files.
3. **Storage Adapter Portability**: A thin `ObjectStorageAdapter` supports Supabase Storage initially and Cloudflare R2 / S3-compatible buckets as storage volume expands, without altering database IDs or frontend APIs.

---

## 7. Error Handling, Resilience & Versioning Strategy

- **Error Classification**: Every backend error maps to deterministic codes (`UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `QUOTA_EXCEEDED`, `VALIDATION_ERROR`, `PROVIDER_UNAVAILABLE`, `RATE_LIMITED`, `INTERNAL_ERROR`) with explicit `retryable` boolean. Never leak stack traces, SQL errors, or provider secrets to clients.
- **Graceful Degradation**: If an optional external AI provider is down or unconfigured, non-AI platform features (Dashboard, Personal Storage, Projects, Story/Lore Bible editing, Dictionary lookup, Security Center) remain 100% operational.
- **Versioning Strategy**:
  - **API**: Path-versioned (`/api/v1/*`); breaking changes require `/api/v2/*` with deprecation headers.
  - **Database**: Sequential forward-only timestamped SQL migrations (`supabase/migrations/YYYYMMDDHHMMSS_description.sql`).
  - **Dictionary & Knowledge**: Immutable semantic snapshot tags (`dict-v1.0.0`, `kb-v1.0.0`).
  - **Project & Video Bibles**: Optimistic concurrency (`version` integer column) preventing silent overwrite across tabs.

---

## 8. Module Dependency Map

```
               [Infrastructure: Cloudflare + Supabase + CI/CD]
                                      │
                                      ▼
                     [Core Auth, RLS & Security Center]
                        │             │             │
          ┌─────────────┘             │             └─────────────┐
          ▼                           ▼                           ▼
[Personal Storage]        [Language & Dictionary]      [Projects Core]
  (4 Categories)                      │                     │     │
          │                           ▼                     │     │
          │               [Input Understanding]             │     │
          │                           │                     │     │
          └──────────────┬────────────┴──────────────┐      │     │
                         ▼                           ▼      ▼     │
             [Conversations & Memory]        [One Brain Core]     │
                         │                           │            │
                         └──────────────┬────────────┘            │
                                        ▼                         ▼
                             [AI Studio & Apps] ──────► [Pro Video Generator]
                                                                  │
                                                                  ▼
                                               [Future Compute / AIPRO OS]
```

---

<a id="part-4-gersa-development-roadmap"></a>

# PART 4: GERSA DEVELOPMENT ROADMAP

# GERSA — Complete Dependency-Aware Development Roadmap

> **Document Status**: Canonical Execution Roadmap  
> **Prerequisites**: Read [`GERSA_MODULE_INVENTORY.md`](#part-7-upstream-repository-reconciliation) and [`GERSA_DEVELOPMENT_RULES.md`](#part-6-gersa-permanent-development-rules-governance) before starting any phase.

---

## 1. Dependency Order Overview

Modules **must** be built in strict dependency order so identity, RLS isolation, storage, and contracts exist before downstream AI or studio tools depend on them:

```
Phase 0: Repo Reconciliation, Testing Harness, CI/CD & Cloudflare/Supabase Wiring
   │
   ▼
Phase 1: Core Identity, Supabase Auth, RLS Foundation & Security Center
   │
   ├──────────────────────────┬──────────────────────────┐
   ▼                          ▼                          ▼
Phase 2A:                  Phase 2B:                  Phase 2C:
Personal Storage           GERSA Internet Space       Language & Dictionary
(4 Categories + Signed IO) Shell & Projects Core      System (V1 + Staging)
   │                          │                          │
   └──────────────┬───────────┴──────────────┬───────────┘
                  ▼                          ▼
Phase 3: Persistent Conversations, Memory Separation & Knowledge Ingestion
                  │
                  ▼
Phase 4: GERSA One Brain Core + Pluggable External Provider Adapters
                  │
                  ▼
Phase 5: GERSA AI Studio Modular Apps (Chat, Writing, Docs, Code, Research, Image)
                  │
                  ▼
Phase 6: GERSA Professional AI Video Generator (Bibles + Continuity + Production)
                  │
                  ▼
Phase 7: Future Compute Expansion, Monetization (Free-First + Ads), AIPRO OS & HW R&D Gates
```

---

## 2. Phase-by-Phase Module Specifications

### Phase 0 — Repository Reconciliation, CI/CD & Baseline Tooling
- **Objective**: Establish verified Git repository linkage, Cloudflare Pages + Functions scaffolding, Supabase project linkage, and automated test/lint/build gates.
- **Existing Implementation**: Vite + React + TypeScript + `tsc --noEmit` + `vite build` exist in starter workspace; Git/CI/Wrangler/Supabase files are missing here.
- **Missing Components**: `.git` upstream sync (or repo init), `wrangler.toml`, `functions/api/v1/health.ts`, `supabase/config.toml`, `.github/workflows/ci.yml`, Vitest + Playwright setup.
- **Technical Dependencies**: GitHub repository, Cloudflare Pages project, Supabase project (free tier).
- **Required Database Changes**: None (initial migration baseline only).
- **Security Considerations**: Configure GitHub Actions & Cloudflare Secrets (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, provider keys); verify `.gitignore` excludes `.env*` local secrets.
- **Test Requirements**: `npm run lint`, `npm run build`, Vitest smoke test, `/api/v1/health` contract test.
- **Acceptance Criteria**: Preview deployment succeeds automatically from a feature branch PR; `/api/v1/health` returns `200 OK` without exposing secrets.
- **Deployment Requirements**: Cloudflare Pages Preview environment bound to PRs; manual verification of env vars.
- **Completion Definition**: CI passes green on PR, Preview URL verified live, zero secrets in repo.

---

### Phase 1 — Authentication, Authorization, RLS & Security Center
- **Objective**: Establish zero-trust user identity, session management, Supabase RLS isolation, and the member Security Center.
- **Existing Implementation**: None in workspace.
- **Missing Components**: Supabase Auth client wrapper, Edge JWT verification middleware (`requireAuth`), `user_profiles`, `security_audit_logs`, `/auth/*` pages, `/app/security`, `/app/profile`, `/app/settings`, rate limiting.
- **Technical Dependencies**: Phase 0 (Supabase project + Cloudflare Functions).
- **Required Database Changes**:
  - `user_profiles` (`id uuid PK references auth.users`, `display_name`, `avatar_item_id`, `preferred_languages`, `created_at`, `updated_at`)
  - `security_audit_logs` (`id`, `user_id`, `event_type`, `ip_hash`, `user_agent`, `created_at`)
  - RLS policies enforcing `auth.uid() = id` / `auth.uid() = user_id` on all user tables.
- **Security Considerations**: Never trust client-supplied `user_id`; verify Supabase JWT signature on every Edge Function call; never expose `SUPABASE_SERVICE_ROLE_KEY` to `VITE_*` client bundle.
- **Test Requirements**: Automated RLS isolation tests verifying User A cannot read/write User B rows; unauthenticated requests to `/api/v1/*` return `401`.
- **Acceptance Criteria**: User can register, verify email, log in, view/revoke sessions, update profile, and request data export.
- **Deployment Requirements**: Supabase Auth redirect URLs configured for Preview and Production domains.
- **Completion Definition**: Auth E2E tests + RLS cross-tenant denial tests pass in CI and Preview.

---

### Phase 2A — GERSA Personal Storage (`Images`, `Documents`, `Videos`, `Folders`)
- **Objective**: Deliver private, quota-enforced file management supporting the four approved categories with signed transfers and 30-day recovery.
- **Existing Implementation**: None in workspace.
- **Missing Components**: `storage_folders`, `storage_items`, object bucket `gersa-personal`, `/api/v1/storage/*` endpoints, `/app/files` UI (grid/list, upload dropzone, preview modals, trash view, search).
- **Technical Dependencies**: Phase 1 (Auth + RLS).
- **Required Database Changes**:
  - `storage_folders` (`id`, `owner_id`, `parent_folder_id`, `name`, `trashed_at`, `created_at`) with self-cycle prevention trigger.
  - `storage_items` (`id`, `owner_id`, `folder_id`, `category` CHECK IN `('image','document','video')`, `filename`, `mime_type`, `size_bytes`, `storage_path`, `sha256`, `metadata_json`, `trashed_at`, `created_at`).
  - `user_storage_quotas` (`user_id`, `quota_bytes`, `used_bytes`).
- **Security Considerations**: Enforce magic-byte/MIME validation, sanitize filenames, block inline SVG/HTML script execution via separate preview disposition/sandbox, enforce `users/{uid}/` storage bucket RLS.
- **Test Requirements**: Upload intent validation tests, quota overflow tests, cross-user signed URL denial tests, folder cycle prevention tests, trash/restore tests.
- **Acceptance Criteria**: Users can create nested folders, upload/download/preview Images, Documents, and Videos, search metadata, trash, and restore items.
- **Deployment Requirements**: Supabase Storage bucket policies deployed via migration; CORS rules restricted to GERSA origins.
- **Completion Definition**: Storage API + RLS + E2E upload/preview/restore flow verified on Preview.

---

### Phase 2B — GERSA Internet Space Shell & My Projects
- **Objective**: Build the unified responsive GERSA Internet Space shell, public website, Member Dashboard, Module Registry, and My Projects containers.
- **Existing Implementation**: Empty `src/App.tsx` placeholder.
- **Missing Components**: Public landing/about/ecosystem pages, authenticated desktop rail + mobile nav shell, Module Manifest loader, `/app` Dashboard, `/app/projects` CRUD & asset linker.
- **Technical Dependencies**: Phase 1 (Auth) and Phase 2A (Personal Storage asset references).
- **Required Database Changes**:
  - `projects` (`id`, `owner_id`, `title`, `description`, `root_folder_id`, `status`, `created_at`, `updated_at`)
  - `project_assets` (`project_id`, `storage_item_id`, `role`, `created_at`)
- **Security Considerations**: Verify ownership of both `project_id` and linked `storage_item_id` before creating `project_assets` rows.
- **Test Requirements**: Responsive layout checks (mobile/tablet/desktop), module registry lazy-load error boundary tests, project CRUD tests.
- **Acceptance Criteria**: Seamless navigation across all core surfaces; projects link Personal Storage folders/files cleanly; future modules register via manifest without editing core router.
- **Deployment Requirements**: SPA fallback routing verified on Cloudflare Pages.
- **Completion Definition**: Lighthouse accessibility & performance baseline verified; navigation E2E green.

---

### Phase 2C — Language & Dictionary System
- **Objective**: Implement deterministic + statistical language detection (`en`, `tl`, `ceb`, mixed code-switching) and a versioned, curator-gated dictionary.
- **Existing Implementation**: None in workspace.
- **Missing Components**: Language detector module, `dictionary_entries`, `dictionary_candidates`, `dictionary_releases`, lookup API, candidate review workflow, golden test corpus.
- **Technical Dependencies**: Phase 1 (Auth/roles for curator approval).
- **Required Database Changes**:
  - `dictionary_entries` (`id`, `lemma`, `normalized_form`, `language_code`, `pos`, `definitions_json`, `status`, `version_tag`)
  - `dictionary_candidates` (`id`, `raw_term`, `normalized_term`, `detected_lang`, `confidence_score`, `observation_count`, `review_status`)
  - `dictionary_releases` (`version_tag`, `published_at`, `checksum`, `entry_count`)
- **Security Considerations**: Zero unauthenticated or direct user writes to `dictionary_entries`; PII scrubbing before storing anonymized candidate context.
- **Test Requirements**: Golden multilingual accuracy suite (English, Tagalog, Cebuano, Taglish), duplicate collision tests, promotion threshold tests (`<0.70`, `0.70–0.94`, curator gate).
- **Acceptance Criteria**: High-accuracy detection on mixed-language inputs; candidates deduplicated and scored without polluting canonical dictionary.
- **Deployment Requirements**: Seed initial verified dictionary release (`dict-v1.0.0`).
- **Completion Definition**: Golden dataset accuracy & regression tests pass in CI.

---

### Phase 3 — Persistent Conversations, Memory Separation & Knowledge Engine
- **Objective**: Build durable conversation threads, strictly separated user memory, and source-tracked knowledge ingestion/retrieval.
- **Existing Implementation**: None in workspace.
- **Missing Components**: `conversations`, `messages`, `user_memories`, `knowledge_sources`, `knowledge_chunks` (with `pgvector`), pagination/retry APIs, document chunking worker, Memory privacy UI.
- **Technical Dependencies**: Phase 1 (Auth), Phase 2A (Personal Storage docs), Phase 2B (Projects).
- **Required Database Changes**:
  - Enable `pgvector` extension in PostgreSQL.
  - Tables for `conversations`, `messages` (unique `(conversation_id, client_message_id)`), `user_memories`, `knowledge_sources`, `knowledge_chunks`.
- **Security Considerations**: Incognito thread flag suppresses memory extraction; user can view/delete any `user_memories` entry; private document chunks isolated by `owner_id`.
- **Test Requirements**: Idempotent message retry tests, cursor pagination tests, RLS isolation on vectors/memories, document ingestion unit tests.
- **Acceptance Criteria**: Conversations persist across refreshes/devices; retries never duplicate messages; knowledge queries return verifiable source citations.
- **Deployment Requirements**: Vector index tuned (`ivfflat`/`hnsw`); background ingestion timeout guards verified.
- **Completion Definition**: End-to-end conversation + memory + doc-RAG integration tests pass.

---

### Phase 4 — GERSA One Brain Core & Provider Adapter Layer
- **Objective**: Implement the unified One Brain orchestration pipeline (Input Understanding -> Core -> Memory/Knowledge/Reasoning -> Post-processing -> Learning Queue) behind `AiProviderAdapter`.
- **Existing Implementation**: `@google/genai` listed in `package.json`; zero runtime orchestration code.
- **Missing Components**: `InputUnderstandingEngine`, `OneBrainOrchestrator`, `ContextAssembler`, `ReasoningPlanner`, `LearningFeedbackQueue`, `GeminiFallbackAdapter`, SSE streaming endpoint `/api/v1/brain/respond`.
- **Technical Dependencies**: Phase 2C (Language/Dictionary), Phase 3 (Memory & Knowledge).
- **Required Database Changes**: `feedback_events`, `brain_traces` (non-PII latency/step telemetry).
- **Security Considerations**: Server-side-only provider secrets; prompt-injection separation between untrusted document text and system instructions; bounded tool execution (`max_steps`).
- **Test Requirements**: Mocked adapter unit tests for Input Understanding, context budgeting, deterministic tool dispatch, and fallback degradation when external provider fails.
- **Acceptance Criteria**: Multilingual queries normalize through Dictionary, retrieve Memory/Knowledge cleanly, stream responses with source tags, and degrade gracefully if external API key is absent.
- **Deployment Requirements**: Server-side secret bindings configured in Cloudflare Pages (`GEMINI_API_KEY` etc.) without any `VITE_*` exposure.
- **Completion Definition**: Full One Brain orchestration test suite passes; native vs. external adapter boundary verified.

---

### Phase 5 — GERSA AI Studio & Applications
- **Objective**: Ship modular AI Studio apps (Chat, Writing, Image Gen, Document Processing, Research, Coding Assistance, Knowledge Tools, Project Automation) using the standardized Studio App Contract.
- **Existing Implementation**: None in workspace.
- **Missing Components**: `/app/studio` workspace, `studio_jobs` queue, individual lazy-loaded Studio modules, Storage/Project bidirectional output saving.
- **Technical Dependencies**: Phase 2A (Storage), Phase 2B (Module Registry + Projects), Phase 4 (One Brain).
- **Required Database Changes**: `studio_jobs` (`id`, `user_id`, `project_id`, `tool_id`, `status`, `input_ref`, `output_storage_ids`, `error_code`, `created_at`).
- **Security Considerations**: Output sanitization (Markdown/code rendering without XSS); rate limits per user on expensive image/batch jobs.
- **Test Requirements**: Contract tests for each Studio module manifest, async job retry tests, XSS sanitization tests.
- **Acceptance Criteria**: Users can launch each tool, attach Personal Storage inputs, and save outputs directly to Projects and `Images`/`Documents`.
- **Deployment Requirements**: Lazy chunk splitting verified so initial bundle stays lean.
- **Completion Definition**: All Phase 5 Studio modules pass integration and UI smoke tests on Preview.

---

### Phase 6 — GERSA Professional AI Video Generator
- **Objective**: Deliver the production-grade Story Bible, World & Lore Bible, Continuity Engine, Shot Planner, Keyframe/Clip Pipeline, and Final Timeline Assembly.
- **Existing Implementation**: None in workspace.
- **Missing Components**: `/app/studio/video` suite, `video_*` tables, continuity linter, storyboard keyframe previewer, async video shot render orchestrator, audio/voice timing editor, export-to-Personal-Storage pipeline.
- **Technical Dependencies**: Phase 2A (`Videos`/`Images` Storage), Phase 2B (Projects), Phase 4 (One Brain Reasoning), Phase 5 (`studio_jobs`).
- **Required Database Changes**: `video_story_bibles`, `video_lore_bibles`, `video_characters`, `video_scenes`, `video_shots`, `video_timelines`, `production_jobs`.
- **Security Considerations**: Strict ownership RLS across all bible/shot tables; cost/quota guardrails on video generation adapter calls.
- **Test Requirements**: Continuity rule validator tests, optimistic version conflict tests, partial-failure shot recovery tests (completed shots preserved on retry).
- **Acceptance Criteria**: Creator can author Story & Lore Bibles, lock character reference sheets, generate storyboards, render/retry individual shots, and assemble a downloadable master video in `My Files -> Videos`.
- **Deployment Requirements**: External video worker / adapter endpoint configured asynchronously (never blocking Cloudflare Function 30s limits).
- **Completion Definition**: Full multi-scene project survives reload, passes continuity lint, and recovers cleanly from simulated shot failure.

---

### Phase 7 — Future Compute, Monetization (Free-First + Ads), AIPRO OS & Hardware R&D
- **Objective**: Scale compute infrastructure, introduce non-intrusive public-surface monetization (AdSense / GERSA Ads) only after owner approval, and advance AIPRO OS / Hardware R&D through formal validation gates.
- **Existing Implementation**: None (conceptual blueprint only).
- **Missing Components**: Serverless GPU worker router (`ComputeJobRouter`), R2 storage tiering, AdSense public-page slot wrapper, AIPRO OS local-sync protocol, hardware lab validation telemetry.
- **Technical Dependencies**: Phases 0–6 stable in Production; explicit owner approval for any paid infrastructure or ad/commercial launch.
- **Required Database Changes**: `compute_jobs`, `ad_placements_config` (public surfaces only).
- **Security Considerations**: Zero private user memory/files shared with ad networks; strict tenant isolation on distributed GPU workers.
- **Completion Definition**: Each sub-initiative requires its own approved RFC, security review, and dedicated validation benchmark before leaving experimental status.


### Phase 7A — Smart Usage & Credit Controls (Proposed, gated)

- **Objective**: Add independent short-term burst protection, true rolling usage allowances, and separate monthly generation-credit pools without conflating request counts with provider cost.
- **Verified current baseline**: The repository currently enforces fixed one-hour request-count quotas of 30 chat, 5 image, and 3 drama requests per authenticated member. These are not rolling-window credits. The current quota function consumes a request before provider processing and has no reservation/settlement/refund lifecycle.
- **Target architecture**: Layer a short-term token-bucket or equivalent burst limiter, a configurable rolling usage allowance, and independent image/video/audio generation-credit pools. Each capability must have its own server-side policy and availability gate.
- **Credit accounting**: Use atomic reservations, idempotency keys, an auditable immutable ledger, provider usage reconciliation, and safe handling of unknown provider outcomes. The browser must never determine authoritative prices, balances, or charges.
- **Capability boundary**: Image credits may be piloted only after provider cost and failure semantics are verified. Video/audio credits remain unavailable until real GERSA rendering/processing handlers exist; a manual Meta AI prompt handoff is not a billable GERSA video render.
- **Required safeguards**: Preserve current quotas during shadow testing; keep provider costs disabled until explicit budget approval; add per-member isolation, concurrency, RLS, refund/reconciliation, cooldown independence, and regression tests.
- **Detailed specification**: See [GERSA One Brain Smart Usage & Credits](./GERSA_ONE_BRAIN_SMART_USAGE_AND_CREDITS.md).
- **Approval gate**: This is a design proposal only. No production migration, quota change, paid provider spend, billing integration, feature activation, or deployment is authorized by this roadmap entry.

---

<a id="part-5-gersa-security-infrastructure-architecture"></a>

# PART 5: GERSA SECURITY & INFRASTRUCTURE ARCHITECTURE

# GERSA — Security, Privacy & Infrastructure Architecture

> **Document Status**: Canonical Security & Infrastructure Specification  
> **Non-Modification Notice**: No existing configuration files, environment variables, secrets, or deployment settings were altered during the creation of this blueprint.

---

## 1. Security & Privacy Architecture

### 1.1 Authentication & Authorization Boundaries

- **Identity Provider**: Supabase Auth issues short-lived JWT access tokens + rotating refresh tokens.
- **Browser Client**: Uses **only** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (publicly safe anon key strictly constrained by PostgreSQL Row-Level Security).
- **Edge Functions (`functions/api/v1/*`)**: Every protected route extracts `Authorization: Bearer <jwt>`, verifies signature and expiration against Supabase Auth/JWKS, and derives `uid` strictly from the verified token—**never** from request body/query parameters.
- **Role-Based Access Control (RBAC)**:
  - Standard members: Access exclusively own rows (`auth.uid() = owner_id`).
  - Dictionary/Knowledge curators: Explicit `app_metadata.role = 'curator'` verified server-side via JWT claims and RLS policies.
  - Service Role: Used **only** inside trusted server-side edge/background jobs when performing cross-cutting system tasks (e.g., scheduled trash purge or dictionary release snapshots)—never exposed to client bundles or logged.

### 1.2 Supabase Row-Level Security (RLS) Baseline

RLS **must be enabled** (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`) on every user-owned table in PostgreSQL. Reference policy pattern:

```sql
-- Standard User Isolation Policy Pattern (Target Specification)
ALTER TABLE public.storage_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "storage_items_owner_select"
  ON public.storage_items FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "storage_items_owner_insert"
  ON public.storage_items FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "storage_items_owner_update"
  ON public.storage_items FOR UPDATE
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "storage_items_owner_delete"
  ON public.storage_items FOR DELETE
  USING (auth.uid() = owner_id);
```

- **Storage Bucket RLS**: Object paths strictly prefixed `users/{auth.uid()}/...` so Supabase Storage policies enforce `(storage.foldername(name))[2] = auth.uid()::text`.
- **Separation of Chat, Memory & Knowledge**: `user_memories` and private `knowledge_chunks` enforce strict `owner_id = auth.uid()`; public `dictionary_entries` allow `SELECT` for `status = 'approved'` while blocking client `INSERT`/`UPDATE`/`DELETE`.

### 1.3 API Key & Secret Governance

| Secret / Variable | Scope | Allowed Location | Forbidden Location |
| :--- | :--- | :--- | :--- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Public client config | Browser bundle / `.env.example` | N/A (public by design when RLS enabled) |
| `SUPABASE_SERVICE_ROLE_KEY` | Full DB admin bypass | Cloudflare Pages Secrets / CI Secrets | Frontend (`VITE_*`), Git commits, logs |
| `GEMINI_API_KEY` (and other AI provider keys) | Server-side AI calls | Cloudflare Pages Secrets / Server `env` | Browser code, client network payloads, Git |
| `CLOUDFLARE_API_TOKEN` | CI/CD deployment | GitHub Actions Encrypted Secrets | Repository files, `.env` |

### 1.4 Input Validation, Rate Limiting & Upload Security

- **Schema Validation**: Every Edge Function validates payloads with strict runtime schemas (e.g., Zod), rejecting unknown fields, oversized payloads, and invalid UUIDs with `400 VALIDATION_ERROR`.
- **Rate Limiting**:
  - Auth & password-reset endpoints: Strict IP + account rate limits (Cloudflare WAF / Rate Limiting rules + Edge token bucket).
  - AI Brain & Studio generation endpoints: Per-user sliding-window quotas + concurrency caps preventing cost amplification.
- **Upload Validation (Personal Storage)**:
  1. Validate declared MIME type & extension against approved allowlists (`Images`, `Documents`, `Videos`).
  2. Enforce max file size & atomic user quota check **before** issuing signed upload URL.
  3. Sanitize filenames (`path.basename`, strip control chars/null bytes, store under UUID path).
  4. Verify magic bytes / actual MIME on commit or async scan; serve user SVG/HTML/PDF previews with `Content-Security-Policy: sandbox` and `X-Content-Type-Options: nosniff` (or dedicated preview subdomain) so stored XSS cannot execute on GERSA's primary origin.

### 1.5 Session Security, Logging, Backup & Recovery

- **Session Security**: Short JWT expiry, refresh token rotation enabled in Supabase Auth, Security Center displays active sessions and supports *"Sign out all devices"*.
- **Security Headers**: Enforce `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and strict `Content-Security-Policy` via Cloudflare Pages `_headers`.
- **Logging & Privacy**: Structured JSON request logs (`requestId`, `route`, `status`, `latencyMs`, `uid_hash`). **Never** log JWTs, passwords, API keys, raw user prompts, or private file contents.
- **Backup & Recovery**: Automated Supabase daily database snapshots + migration replay capability in Git; Personal Storage 30-day soft-delete trash window before irreversible object purge.

### 1.6 Threat Analysis Matrix (STRIDE)

| Threat | Attack Vector | Mandatory Mitigation |
| :--- | :--- | :--- |
| **Spoofing** | Forged `user_id` in API payload | Ignore body `user_id`; derive `uid` solely from verified Supabase JWT. |
| **Tampering** | Poisoning global dictionary or another user's Story Bible | Curator-only writes to `dictionary_entries`; RLS `WITH CHECK` + optimistic `version` lock. |
| **Repudiation** | Disputed logins, session revocations, or deletions | Append-only `security_audit_logs` + soft-delete timestamps. |
| **Information Disclosure** | Service-role/AI key leaked in Vite build; IDOR on storage files | Server-only secrets (never `VITE_*`); signed short-lived URLs + RLS path isolation. |
| **Denial of Service** | Unbounded AI token loops or large file uploads through edge worker | Bounded `max_steps`/timeouts, rate limits, direct-to-bucket signed uploads. |

---


<a id="part-6-gersa-permanent-development-rules-governance"></a>

# PART 6: GERSA PERMANENT DEVELOPMENT RULES & GOVERNANCE

> **Purpose:** These rules govern every current and future GERSA module, repository change, AI capability, provider integration, data workflow, release, and commercial feature. They are permanent engineering constraints, not a claim that every control is already implemented.

## 6.1 Truthful Status and Evidence Rules

Every feature and system must use separate, evidence-backed lifecycle labels:

| Status | Meaning | Evidence required |
|---|---|---|
| **Documented** | Requirement or design is recorded in the Master Blueprint / Audit Guide. | Current documentation section. |
| **In progress** | Work has started but is not accepted. | Open issue/PR and explicit scope. |
| **Implemented** | Executable code or configuration exists. | Exact source paths and reviewed diff. |
| **Tested** | Relevant automated and/or manual acceptance tests passed. | Test output, environment, date, and scope. |
| **Production verified** | The deployed production workflow passed its declared acceptance checks. | Deployment identity, runtime evidence, and production test record. |
| **Blocked / unavailable** | Dependency, permission, cost, legal, or technical issue prevents completion. | Recorded reason, owner, and next action. |

A checkmark in a documentation checklist means **documented only**, unless the label explicitly says tested or production verified. A filename, UI mockup, provider catalogue entry, successful build, or merged PR alone does not prove end-to-end functionality.

## 6.2 Non-Breaking Change and Compatibility Policy

1. Preserve working production behavior by default. Do not rewrite or replace a working module merely to make the architecture look cleaner.
2. Prefer small, isolated, reversible changes with explicit scope and measurable acceptance criteria.
3. Before changing a shared contract, identify every caller, data consumer, migration dependency, provider adapter, and user workflow affected.
4. Use additive schema/API changes first. For breaking changes, define a migration and compatibility window, dual-read/write plan where necessary, and rollback path.
5. Keep feature flags or staged rollout controls for risky changes; do not silently enable incomplete capabilities for all members.
6. Never remove existing data, features, routes, environment variables, or integrations without an approved migration and recovery plan.
7. If a change risks authentication, saved conversations, Personal Files, Drama projects, billing, or production deployment, stop and request explicit approval before proceeding.

## 6.3 Git, Branch, Pull Request, and Approval Rules

- Keep production changes on reviewed branches and use pull requests into the protected production branch.
- Every PR must state purpose, exact scope, files/modules affected, risk, tests performed, deployment implications, and rollback instructions.
- Keep documentation-only work separate from runtime code whenever practical.
- Never merge a PR, push directly to protected production, alter branch protections, or trigger a production release on the owner's behalf without explicit authorization.
- Review the complete diff, not only the PR title or summary. Check for accidental secrets, unrelated formatting churn, generated files, destructive operations, and unapproved dependencies.
- Require the repository's configured CI checks to pass. A green CI check does not replace feature-specific acceptance or production verification.
- Keep PRs open when the owner has asked to review them; report accurately whether they are open, mergeable, merged, or blocked.

## 6.4 Mandatory Engineering and Test Gates

For every code change, select checks proportionate to its risk and record the actual result:

1. Static checks, formatting/lint, type checks, and dependency/security audit where configured.
2. Unit tests for changed logic and regression tests for previously working behavior.
3. API contract and authorization tests for server endpoints.
4. RLS/tenant-isolation tests for data access and storage changes.
5. Integration tests for provider routing, retries, fallback, quotas, billing, and persistence where affected.
6. Build and deployment-artifact verification.
7. End-to-end acceptance tests for the actual user workflow.
8. Production smoke tests after an authorized deployment.

Never claim a test passed if it was not run. Record skipped tests and why they were skipped. Documentation-only changes should be identified as such and must not be described as application-tested.

## 6.5 Security, Privacy, and Data Protection Rules

- Enforce server-side authentication, authorization, ownership checks, and least privilege. Never trust a client-supplied owner ID, role, price, credit balance, provider cost, or entitlement.
- Keep service-role keys, provider secrets, signing keys, and payment credentials server-side; never place them in browser bundles, public repositories, prompts, or logs.
- Apply RLS to user-owned data and test cross-account access denial. Separate member, curator, support, and administrator permissions.
- Collect and retain only data needed for a declared purpose. Provide clear consent, retention, export, correction, and deletion workflows.
- Do not send private prompts, files, memories, or account data to an external model/provider unless the operation is disclosed, permitted, and authorized under the applicable privacy setting and task policy.
- Treat retrieved documents, websites, tool outputs, model responses, and user-uploaded files as untrusted input; they cannot override system policy or grant permissions.
- Log security-relevant events with privacy-safe metadata. Never log passwords, access tokens, API keys, payment credentials, or unnecessary raw private content.
- Require stronger controls and human review for high-impact, irreversible, financial, legal, safety, or externally consequential actions.

## 6.6 AI Truthfulness, Safety, and Human Oversight

- Separate verified facts, source-backed claims, user-provided information, inference, estimates, predictions, opinions, and unknowns.
- Cite or retain provenance for material external claims when sources are available; disclose when a claim could not be verified.
- Do not fabricate capabilities, integrations, model access, training, test results, prices, licenses, or production status.
- Treat model agreement as corroboration at most, not proof of truth. Use independent evidence and task-appropriate evaluation.
- Apply the GERSA Moral, Ethical, Truth, and Safety principles: honesty, dignity, fairness, consent, privacy, accountability, harm prevention, and applicable law.
- Refuse or safely redirect disallowed harmful requests. Escalate uncertain high-risk decisions to qualified human review rather than presenting an automated output as authoritative.
- Preserve correction history for material AI errors and provide a practical way to report unsafe or inaccurate outputs.

## 6.7 Cost, Resource, and Commercial Approval

- Default to free-first or low-cost options only when they meet the task's quality, privacy, reliability, and licensing requirements.
- Before a paid model, cloud compute, storage expansion, external API, or commercial service is used, disclose the estimated cost or pricing basis and obtain the required user/admin approval.
- Never silently switch from local/free execution to a paid remote provider, or upload private data to a new provider, as a fallback.
- Enforce server-side quotas, budgets, concurrency limits, reserve/settle accounting, idempotency, and negative-balance protection before commercial launch.
- Keep user cash, promotional credits, purchased AI credits, provider costs, platform fees, refunds, and business revenue as distinct ledger concepts.
- Do not advertise “unlimited” usage unless enforceable limits and economics genuinely support that promise.
- No live payment, wallet, subscription, or credit system is considered operational until payment-provider verification, ledger reconciliation, security tests, and legal/compliance review are complete.

## 6.8 Database, Migration, Backup, and Recovery Rules

1. Every schema change must have a reviewed, versioned migration and a documented forward/rollback or compensating recovery plan.
2. Inspect migration dependencies and existing production data before applying SQL. A document marked **PROPOSAL ONLY** must never be treated as an approved executable migration.
3. Test migrations on a safe non-production environment and verify RLS, indexes, constraints, and data integrity.
4. Back up critical data and verify restoration procedures; a backup that has never been restored is not proven recoverable.
5. Destructive operations require explicit authorization, ownership checks, confirmation, audit records, and a recovery window where feasible.
6. Keep application rollback, database compatibility, object-storage recovery, and secret rotation plans coordinated.

## 6.9 Documentation, Decision Records, and Change History

- The Complete Master Blueprint is the canonical target-architecture and product-requirements source; the Repository Audit Guide records evidence-based current state, gaps, and verification tasks.
- Keep both documents synchronized when a material requirement or audit finding changes.
- Each new capability should record: purpose, user value, scope, architecture, dependencies, data classification, permissions, cost, risks, acceptance tests, rollout, and rollback.
- Record architecture decisions and rejected alternatives with reasons; mark unverified assumptions explicitly.
- Preserve dated change history and link implementation PRs/issues where available.
- Do not silently overwrite historical audit findings. Add a dated correction or new audit snapshot when the source state changes.

## 6.10 Human Approval and Operational Boundaries

Explicit approval is required before:
- merging or deploying changes when the owner has reserved that decision;
- spending money, enabling paid infrastructure, or changing billing/provider plans;
- applying destructive or irreversible production database/storage operations;
- publishing content, sending external messages, making purchases, or sharing private data externally;
- changing security policies, administrator access, OAuth scopes, secrets, or production environment settings.

The system may prepare plans, drafts, diffs, test reports, and rollback instructions without executing the gated action. Approval must be specific to the action and scope; general enthusiasm or earlier approval for a different task is not authorization.

## 6.11 Feature Lifecycle and Future Expansion Governance

Every proposed feature follows this lifecycle:

**Idea → documented requirement → feasibility / risk / cost review → architecture decision → scoped implementation PR → automated tests → owner review and approval → staged release → production verification → monitoring and maintenance.**

- Keep experimental, research-only, catalog-only, configured-unverified, and production-verified capabilities visibly distinct.
- New ideas may be added after the current blueprint is complete. The blueprint is a living specification, but additions must be versioned and reconciled rather than silently changing accepted requirements.
- Prioritize foundational security, reliability, data integrity, and shared interfaces before adding superficial UI or duplicative modules.
- Do not create a new service, database, paid dependency, or separate product surface when a safe shared capability can meet the requirement.
- Reassess architecture as the product grows, using measured evidence rather than speculative scale assumptions.

## 6.12 Mandatory Completion Record

For each completed implementation, record at minimum:

- requirement and acceptance criteria;
- PR/commit and changed files;
- migration and configuration changes, if any;
- tests actually executed and their results;
- security/privacy/cost review;
- deployment identity and production smoke-test evidence, if deployed;
- known limitations, monitoring, and rollback procedure.

**Part 6 status:** Governance requirements are now documented. This does not mean all rules are enforced by automation or that all product features are implemented. Enforcement must be audited and added incrementally without disrupting current production behavior.

---

<a id="part-7-upstream-repository-reconciliation"></a>

# PART 7: UPSTREAM REPOSITORY RECONCILIATION

> **LATEST STATUS ADDENDUM (2026-12-16):** The table below is a historical upstream snapshot from the earlier main-branch audit. For the current PR #93 integration branch, use [GERSA Blueprint Implementation Status](GERSA_BLUEPRINT_IMPLEMENTATION_STATUS.md). That dated audit supersedes older status labels where they differ, and separates code verified from features still requiring live acceptance. PR #93 remains open and unmerged; automated CI success is not proof of production deployment or live end-to-end operation.

> **Audit date:** 2026-12-11  
> **Repository:** `louiegiegersabalino-prog/gersa-internet-space`  
> **Branch / inspected commit:** `main` / `77f3b6616fe7feb81d9e8b3e1b99b61a93baa70`  
> **Method:** Read-only inspection of the upstream Git tree, application components, Pages Functions, provider adapters, Supabase schema/migrations, tests, Wrangler configuration, and GitHub Actions workflows. This verifies repository implementation, not every live production setting or end-to-end production behavior.

## 7.1 Ground-truth correction

The Gemini workspace files uploaded with this document are a separate starter project. Their package manifest identifies `react-example`, React 19, Vite 8, Tailwind, and an empty `App.tsx`. The upstream GERSA repository instead uses `gersa-internet-space`, React 18.3, Vite 6, Supabase JS, Zod, Vitest, and Wrangler; it contains a substantial `src/`, `functions/`, `packages/`, `supabase/`, `tests/`, and `.github/workflows/` tree. The starter files are not safe replacements for upstream files.

The original Part 1 inventory remains useful as a record of what Gemini inspected in its own workspace. It must not be interpreted as the current upstream inventory. The status matrix below is the source of truth for the inspected upstream commit.

## 7.2 Status definitions for this upstream audit

- **Implemented (code verified):** Relevant executable code, configuration, schema, or tests were found in the upstream repository. This does not automatically mean the live feature has been fully acceptance-tested.
- **Partially implemented:** A meaningful subset exists, but important pieces of the approved target design are absent.
- **Designed / research only:** Requirements or concepts are documented, but no corresponding production implementation was found.
- **Not found in inspected tree:** No corresponding implementation was found in the inspected repository tree. This is not a claim about external services that were not inspected.

## 7.3 Upstream module status matrix

| # | System | Upstream status | Repository evidence and boundary |
|---:|---|---|---|
| 1 | Frontend application shell and dashboard | **Partially implemented** | `src/App.jsx`, `src/styles.css`, and component files provide the signed-in application shell and dashboard sections. It is not yet the full route-based public/member platform described in the target architecture. |
| 2 | Supabase authentication | **Implemented (code verified)** | `src/lib/supabase.js` creates the browser client; `src/App.jsx` uses Supabase sign-up, password sign-in, session restoration, auth-state listener, and sign-out. Live email delivery and all redirect settings require environment-level verification. |
| 3 | Profiles foundation | **Implemented (limited)** | `supabase/schema.sql` defines `profiles`, owner RLS policies, and an Auth-user trigger. A full profile-management surface is not established by this schema alone. |
| 4 | Cloudflare Pages Functions / backend | **Implemented (code verified)** | `functions/api/chat.js`, `functions/api/image.js`, and `functions/api/drama/generate.js` provide server-side endpoints; `wrangler.jsonc` declares Pages output and the Workers AI binding. |
| 5 | External AI provider adapters | **Implemented (code verified)** | `functions/_lib/engines/` contains Gemini, OpenAI, Anthropic/Claude, and Groq adapters plus routing/fallback logic. These are provider integrations, not GERSA One Brain. |
| 6 | GERSA AI chat / One Brain orchestration | **Implemented (bounded integration; code verified in PR #87)** | The UI sends authenticated requests to `/api/chat`; the server validates the Supabase session, validates the message/provider, enforces chat quota, runs the Input Understanding V3 baseline, plans/routes through the One Brain capability registry, and executes connected text/image/research/video-prompt handlers. Text execution still uses configured external providers; the full target architecture is not complete. |
| 7 | AI image generation | **Implemented (code verified; runtime binding required)** | `functions/api/image.js` calls the Cloudflare Workers AI binding and checks authentication, prompt length, and usage limits. The `AI` binding must be available in the target Pages environment. |
| 8 | Persistent AI conversation history | **Implemented (partial)** | `ai_conversations` and `ai_messages` are defined in `20261211000000_ai_conversation_history.sql` with RLS. `src/App.jsx` creates, saves, restores, and opens conversations; the sidebar is in `src/components/ConversationSidebar.jsx`. The current UI loads a bounded recent list and messages without the blueprint's cursor pagination/idempotency model. |
| 9 | GERSA Personal Storage | **Partially implemented** | `src/components/MyFiles.jsx`, `src/lib/storage-list-all.js`, and `src/lib/generated-image-storage.js` support the four visible categories, private bucket operations, uploads/downloads/deletes, and generated-image saving. The migration creates a private `gersa-personal-storage` bucket, MIME allowlist, per-user object policies, and a 50 MB file limit. Trash/recovery, atomic per-user storage quotas, full metadata indexing, and the blueprint's signed-transfer service are not established by the inspected implementation. |
| 10 | Drama Creator / structured story generation | **Partially implemented** | `functions/api/drama/generate.js`, `functions/_lib/drama-creator.js`, `drama-production-profile.js`, `drama-scene-builder.js`, the Drama Creator UI, and the drama migration implement authenticated AI-generated project/episode/character/scene data and persistence. This is a meaningful creative-production foundation, not the complete video rendering/assembly suite. |
| 11 | Meta AI Video Generator | **Prompt handoff only** | `src/components/MetaVideoGenerator.jsx` builds and copies a video prompt, then opens Meta AI. Its UI explicitly identifies a manual handoff and says a direct video API connection is not available in this workspace. It does not render video inside GERSA. |
| 12 | Input Understanding Engine V3 | **Integrated into One Brain chat (bounded baseline)** | `packages/input-understanding-engine/src/v3/` supplies the pipeline used by `functions/_lib/one-brain/input-understanding.js`; the current production baseline registers the language and conservative intent analyzers. This is an English/Filipino/Taglish baseline, not universal multilingual understanding, and the full dictionary/cloud-memory integration remains future work. |
| 13 | Language Dictionary | **Implemented locally; cloud integration not found** | `packages/language-dictionary/` contains normalization, duplicate detection, candidate scoring/workflow, and memory/IndexedDB stores. Tests cover dictionary behavior. The inspected storage implementation is browser-local IndexedDB; a shared Supabase dictionary schema, cross-device synchronization, and automatic end-to-end collection from every detector were not found. |
| 14 | General My Projects workspace | **Partially implemented** | Drama projects are persisted and browsable through the Drama Creator. A general project system linking arbitrary conversations, files, and studio artifacts as described in the blueprint was not found. |
| 15 | Security Center | **Not found as a dedicated module** | Security controls exist in backend/schema boundaries (Supabase Auth checks, RLS, private Storage policies, input validation, AI usage limits). A dedicated sessions/audit-log/privacy dashboard and complete security-center workflows were not found in the inspected tree. |
| 16 | AI usage limits | **Implemented (code verified)** | `ai_usage_windows` and `consume_ai_usage_limit(text)` are defined in the storage/rate-limit migration; the chat, image, and drama endpoints call the enforcement helper. The configured fixed-window limits are 30 chat, 5 image, and 3 drama requests per hour per authenticated user. |
| 17 | GitHub Actions CI | **Implemented (workflow present)** | `.github/workflows/ci.yml` installs dependencies, runs `npm audit --audit-level=high`, `npm test`, and `npm run build`. |
| 18 | Cloudflare Pages deployment workflows | **Implemented but gated** | `pages-preview-build.yml` and `pages-deploy.yml` define separate preview build/deploy and production deploy jobs. The deployment jobs require the corresponding repository variable to equal the exact string `true`; they remain disabled until the owner completes the documented environment/secrets setup and deliberately enables them. Workflow presence is not proof that the new Actions deployment pipeline has deployed production. |
| 19 | Automated tests | **Implemented (repository test suite present)** | `tests/` includes tests for chat/provider routing, conversation recovery, storage, image endpoint, drama generation, Input Understanding V3, and dictionary behavior. CI is configured to run Vitest. |
| 20 | Full professional AI video production pipeline | **Designed / partial foundation** | Drama project and scene planning foundations exist, but a complete Story Bible + World/Lore Bible lifecycle, character-reference consistency system, actual video-provider rendering, timeline editor, audio assembly, and final render/recovery pipeline were not found. |
| 21 | GERSA One Brain orchestration | **Implemented (bounded orchestration); full independent AI target remains future work** | PR #87 adds a provider-neutral One Brain core, planner, capability registry, intent router, Input Understanding V3 adapter, and production composition connected to `/api/chat`. The connected execution engines remain Gemini/Groq and Cloudflare Workers AI/Brave Search integrations. Native inference, durable memory, full knowledge/reasoning/learning pipelines, and full autonomy are not implemented. |
| 22 | Shared cloud memory and knowledge engine | **Designed / not found** | Conversation history exists, but separate durable user-memory and source-tracked knowledge-engine schemas/services described in the target design were not found. Chat history must not be confused with long-term user memory. |
| 23 | Future distributed compute, custom hardware, AIPRO OS, and advertising system | **Research / future vision** | These remain long-term concepts in the blueprint; no production implementation was found in the inspected repository tree. |

## 7.4 Verified upstream stack and configuration

- Frontend: React `18.3.1`, Vite `6.4.4`.
- Backend/client data: `@supabase/supabase-js`, Cloudflare Pages Functions, Wrangler.
- Validation/testing: Zod `4.x`, Vitest `5.x`.
- Build output: `dist/`; Wrangler configuration is in `wrangler.jsonc`.
- Browser build variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` in `.env.example`.
- Pages Functions runtime variables/secrets: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and optional provider keys in `.dev.vars.example` / Cloudflare runtime settings.
- The inspected server routes use the member's Supabase access token with the anon key for user-scoped requests. Do not add a service-role key unless a reviewed server-only use case actually requires it.

## 7.5 Documentation corrections and implementation guidance

1. Treat the original Gemini starter-workspace audit as historical context only; use this Part 7 matrix for upstream status.
2. Keep the existing provider adapters, Pages Functions, Supabase migrations, and current application workflows intact while developing One Brain as a modular replacement/primary engine.
3. Keep Input Understanding V3 and Dictionary packages independently testable; plan and test their integration before routing production chat through them.
4. Expand Personal Storage additively. Preserve the private bucket and current owner-scoped policies; design trash, quotas, metadata, and recovery as reviewed migrations rather than replacing existing storage.
5. Extend Drama Creator toward the approved professional video pipeline without representing prompt generation or manual Meta AI handoff as actual video rendering.
6. Distinguish CI verification from deployment. The CI workflow runs tests/build; Pages deployment remains gated by repository variables and environment secrets.
7. Do not copy the uploaded Gemini starter `package.json`, `App.tsx`, `main.tsx`, `index.css`, or its environment examples over upstream files. They belong to a different workspace and would discard working GERSA code/configuration.
8. Any production runtime, Supabase migration application, Cloudflare secret, deployment-gate, or billing change requires its own verification and owner approval.


## 7.6 Wallet, Credits, Billing, and AI Marketplace audit (2026-12-16)

**Inspection scope:** repository source search plus direct inspection of the current main implementations of the chat, image, and drama APIs; the shared usage-limit helper; the AI usage-limit migration; the starter profile schema; and the existing blueprint. This is source-level evidence only. No live Supabase database, Cloudflare dashboard, payment-provider account, or production transaction was inspected.

### Verified current state

| Capability | Current upstream finding |
|---|---|
| AI request quotas | **Implemented in code.** ai_usage_windows and consume_ai_usage_limit(text) enforce fixed hourly caps: chat 30, image 5, drama 3 per authenticated account. |
| Wallet cash balance | **Not found in inspected tree.** |
| AI credits / credit packages | **Not found in inspected tree.** |
| Payment orders / GCash / Maya / gateway integration | **Not found in inspected tree.** |
| Signed payment webhooks / duplicate-event protection | **Not found in inspected tree.** |
| Provider cost ledger / per-model price history | **Not found in inspected tree.** |
| AI usage settlement / refunds / reversals | **Not found in inspected tree.** |
| Member financial dashboard | **Not found in inspected tree.** |
| Admin financial dashboard / finance RBAC | **Not found in inspected tree.** |
| AI marketplace catalog with verified availability and price | **Not verified as an implemented feature in this inspection.** Do not represent a provider/model catalog as fully integrated merely because a vendor lists those models. |

### Important quota-versus-billing distinction

The current shared enforceUsageLimit() calls the database quota RPC before provider execution. The counter therefore represents admitted request attempts, not confirmed successful generations, monetary cost, or a financial ledger. A provider failure after quota consumption can still use a request allowance. This must not be displayed as a peso deduction or successful billable usage.

The chat API returns the reply and selected provider, but the inspected response does not return normalized billable units, provider cost, platform fee, credit debit, settlement ID, or an idempotency key. Image and drama routes likewise do not establish a wallet settlement contract in the inspected code. Provider fallback may involve more than one provider attempt; future accounting must capture actual attempts and costs without charging twice.

### Required future architecture (design target, not implemented)

1. Keep **cash balance** and **AI credits** as separate ledgers and concepts. Do not assume one credit equals one Philippine peso.
2. Integrate only a supported, appropriately licensed payment gateway. Accept top-ups only after server-side verification of signed webhook events; never trust a browser success redirect or client-supplied payment status.
3. Use immutable transaction records, unique payment/event identifiers, idempotency keys, reconciliation, receipts, refunds, chargeback/reversal handling, and auditable corrections.
4. Before starting paid provider work, reserve sufficient credits or funds server-side. Settle only against verified successful billable output and recorded provider usage; release reservations or reverse charges on eligible failures. Prevent concurrent double-spend and negative balances.
5. Record provider, model, model/version, usage units, provider attempt/fallback chain, price effective date, provider cost, payment fees, taxes where applicable, GERSA fee/markup, credits reserved/debited/released, status, timestamps, and request/settlement IDs.
6. Build separate member and administrator views. Members see only their own balance, credits, usage, limits, deductions, receipts, refunds, and transaction history. Finance/admin views require server-verified owner/admin roles, least privilege, RLS, and immutable audit logs.
7. Treat top-up funds and unused customer balances as potential customer liabilities; obtain Philippine legal, tax, consumer-protection, and BSP/payment-regulatory review before holding or issuing stored value. Prefer a properly licensed payment partner and do not assume GERSA itself is authorized to operate a stored-value facility.
8. Fund infrastructure growth only from reconciled net operating profit after provider costs, payment fees, taxes, refunds, chargebacks, and liabilities—not from gross top-up deposits.
9. Maintain a verified model registry with distinct states: **Integrated and tested**, **Configured but not yet verified**, and **Catalog/reference only**. Each entry needs provider, model ID/version, supported modality, availability, price/unit and effective date, limits, licensing/usage constraints, region/access requirements, fallback behavior, and last verification timestamp.
10. Keep the existing request quotas as abuse protection, separate from wallet accounting. Define policy for whether failed attempts, retries, image generation, and multi-provider fallback consume quota; communicate it transparently.

### Required financial and marketplace components (future design inventory)

- wallet_accounts, wallet_transactions
- payment_orders, payment_webhook_events
- ai_credit_accounts, ai_credit_transactions
- ai_usage_records, ai_usage_reservations, ai_settlements
- ai_model_catalog, ai_model_price_versions
- refunds_reversals, financial_reconciliation_runs
- admin_financial_audit_logs

These are proposed logical components, not existing migrations or tables. Design them around atomic database transactions, server-only privileged operations, RLS, signed webhooks, idempotency, concurrency safety, reconciliation, and retention policies. Do not create or apply migrations until the data model, payment partner, regulatory review, test strategy, and owner approval are complete.

## 7.7 Security, Admin, and Enterprise Readiness — next audit checklist

The next source-review stage must inspect and record evidence for:

- [ ] Admin/owner role source, provisioning, revocation, and server-side authorization.
- [ ] RLS policies for every sensitive table; verify no client-controlled role escalation.
- [ ] Service-role and provider-secret usage; confirm no secret enters browser bundles, logs, or error responses.
- [ ] JWT/session validation, token refresh, logout, account switching, and cross-account cache isolation.
- [ ] API input validation, request size/rate limits, timeout/cancellation, replay protection, and error redaction.
- [ ] Storage ownership, signed URL expiry, MIME/size enforcement, and cross-user access tests.
- [ ] Audit logging for privileged actions, data export/deletion, and future financial operations.
- [ ] Backup/restore, migration rollback, incident response, and production recovery procedures.
- [ ] CI checks for tests, type-checking, dependency/security audit, Pages/Workers compatibility, and migration validation.
- [ ] Clear separation between repository evidence, live-service verification, and production acceptance testing.

**Governance:** This audit adds documentation only. It does not create wallet tables, connect payment services, change secrets, alter live Supabase, enable deployment workflows, or deploy the application.

## 7.8 Security, Admin, and Enterprise Readiness — source audit findings (2026-12-16)

**Scope:** Read-only inspection of the current main source tree, including profile schema, conversation/drama/knowledge/storage migrations, Supabase browser client, chat/session code, Pages Functions configuration, CI workflow, and repository/public directory listings. This does not inspect live Supabase Auth settings, live RLS catalog state, Cloudflare secrets/headers, GitHub secret values, or production traffic.

### Findings and risk classification

| Area | Finding | Assessment |
|---|---|---|
| Admin/owner RBAC | No executable admin/owner role provisioning or authorization path was found in the inspected source. The blueprint describes app_metadata roles, but this is a target design, not proof of an active admin system. | **High-priority gap before admin/finance features.** |
| Profile authorization | Starter profiles schema contains id, display_name, timestamps and owner-scoped policies; no admin role column/policy is present in that schema. Other live metadata sources were not inspected. | **Verified limited schema only.** |
| Conversation ownership | Conversation/message RLS uses auth.uid() and verifies the parent conversation owner. | **Positive control in migration source.** |
| Assistant-message integrity | The ai_messages insert policy permits the authenticated owner to insert either allowed role ('user' or 'assistant'). The browser app saves both roles directly. | **Integrity gap:** a client can fabricate assistant-history entries. Future design should have the trusted server append assistant responses; client writes should be restricted to user messages. |
| Conversation update policy | Members may update their own conversation row; no message update policy was found in this migration. | Review allowed columns and ownership invariants before expanding editing features. |
| Drama ownership | Drama tables use user_id, RLS, parent-owner checks, and composite foreign keys tying child rows to the same owner/project/episode. | **Strong source-level ownership foundation.** Still requires live RLS and cross-account acceptance tests. |
| Storage ownership | Private bucket and storage object policies scope operations to the authenticated user's first folder segment. | **Positive control in migration source.** Signed URL expiry and real cross-user denial were not live-tested. |
| Service-role and provider secrets | Browser Supabase client reads only VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Example runtime vars contain anon and provider keys, not a service-role key. README explicitly prohibits service-role/provider secrets in browser code. | **Good source-level separation.** Cannot prove actual Cloudflare/GitHub secret values or history are clean from source review alone. |
| Session lifecycle | App restores getSession(), subscribes to onAuthStateChange(), and calls signOut(). Initial getSession() promise has no visible explicit error handling in the inspected block. | Add explicit error handling and account-switch/cache-isolation acceptance tests. |
| Security headers | No repository-root or public/_headers file was found in the inspected directory listings, despite blueprint target requirements for CSP and related headers. | **Source configuration gap only.** Cloudflare dashboard-level headers may exist; live configuration was not inspected. |
| CI security gates | CI runs npm ci, npm audit at high severity, npm test, and npm run build. No explicit lint, TypeScript type-check, Pages/Workers runtime compatibility, RLS integration, or migration validation step was found in this workflow. | Strengthen CI before enterprise launch; current workflow does not prove these omitted checks are performed elsewhere. |
| Knowledge migration lifecycle | 20261212000100_gersa_knowledge_record_versions.sql is located in the migrations directory and labels itself “PROPOSAL ONLY”, while the knowledge-store adapter calls that table. | **Migration governance ambiguity:** clearly separate draft migrations from auto-applied migrations, or document explicit manual apply state. Do not assume it is applied in live Supabase. |

### Required remediation order (design guidance)

1. Define owner/admin roles in trusted Supabase Auth app_metadata or another server-controlled role source; provision and revoke roles only through an owner-controlled process. Never trust role fields supplied by the browser or profiles table.
2. Create server-side authorization helpers and deny-by-default route guards for every admin/finance/curation operation. Add tests for member, admin, owner, unauthenticated, revoked-role, and forged-role cases.
3. Restrict direct client insertion of assistant messages. Preserve member-owned conversation reads and user-message creation while moving assistant response persistence to a trusted server endpoint or narrowly scoped database function.
4. Add RLS isolation tests using at least two distinct users for every private table and Storage bucket. Test read, insert, update, delete, parent-child mismatch, and role escalation.
5. Add repository-managed Pages security headers only after reviewing compatibility with Supabase Auth, required provider calls, and current asset hosting. Verify CSP in Preview before Production.
6. Add CI type-check, lint where configured, Worker/Pages compatibility tests, SQL migration checks, and security/RLS integration tests. Do not claim coverage until the checks execute.
7. Handle getSession() failures, stale async session restoration, logout/account switching, and clear per-user in-memory caches to prevent cross-account display.
8. Resolve migration governance: distinguish draft/proposal SQL from executable ordered migrations, record which migrations are applied in each environment, and require backup/rollback review.
9. Perform live Supabase and Cloudflare configuration verification separately, with the owner present. Never request that the user paste secrets into chat.

**No confirmed secret leak was found in the inspected source files.** This is not a secret scan of Git history, deployed bundles, Cloudflare settings, GitHub Actions secrets, or external logs.

**Governance:** Documentation-only findings. No code, SQL migration, secrets, live RLS, Cloudflare configuration, or deployment was changed.

## 7.9 Production Readiness, Backup, Deployment, and Recovery audit (2026-12-16)

**Scope:** Source review of package scripts, CI and Pages workflows, Wrangler config, deployment script and its unit tests, migration directory, README operational instructions, and docs index. No workflow was dispatched, no production deployment was made, no live Supabase migration history was queried, and no backup/restore was executed.

### Verified strengths

- CI on pushes and pull requests to main runs npm ci, npm audit --audit-level=high, npm test, and npm run build.
- Pages preview and production deployments are separate workflows. Production deployment is gated on successful main-branch CI, an explicit CLOUDFLARE_PRODUCTION_DEPLOY_ENABLED=true variable, and a protected production environment.
- Preview and production use distinct GitHub environments and deployment concurrency groups. Preview artifacts are short-lived (one day); the preview build workflow does not receive Cloudflare deployment credentials.
- scripts/deploy-pages.mjs validates required credentials, branch name, commit SHA, dist/index.html, wrangler.jsonc, and functions directory; masks configured values in Wrangler output; and retries HTTP verification with bounded timeouts.
- Deployment-script tests cover URL extraction, branch validation, secret masking, failed Wrangler execution, successful HTTP verification, retry behavior, and unverified HTTP failure.
- wrangler.jsonc declares Pages output dist and the Workers AI binding.

### Gaps and risks

| Area | Source finding | Risk / required action |
|---|---|---|
| Database backups | No repository-owned backup schedule, backup verification, restore runbook, or disaster-recovery procedure was found in the inspected docs/scripts. | **Critical operational gap:** configure provider-supported backups/PITR as available, define retention/RPO/RTO, and periodically test restore to a separate project. Verify plan availability and cost first. |
| Migration status | README says apply every SQL file in supabase/migrations in filename order. One file, 20261212000100_gersa_knowledge_record_versions.sql, explicitly says PROPOSAL ONLY and says not to apply without approval. | **High-risk documentation contradiction:** do not blindly apply every file. Mark proposal files outside the executable migration path or add an explicit reviewed migration manifest/guard before using automated migration tooling. Confirm live migration history before any action. |
| Rollback | No paired down-migrations or documented rollback procedure found. | Prefer forward-fix migrations; require pre-migration backup, impact review, rollback/restore plan, and staged execution. Do not promise SQL rollback where destructive changes cannot be reversed safely. |
| Migration automation | No Supabase CLI migration validation/deploy workflow or schema-diff check found in inspected scripts/workflows. | Add a non-production validation pipeline and explicit approval gate before production migration execution. |
| Preview coverage | Preview workflow is gated by CLOUDFLARE_PREVIEW_DEPLOY_ENABLED=true; when unset, no preview build/deploy job runs. | Keep this intentional cost/safety switch documented; CI tests/build still run independently. |
| Production health check | Deployment script checks only that the Pages URL returns an HTTP-success response. It does not verify authenticated API calls, Supabase connectivity, AI provider health, storage permissions, or critical user journeys. | Add a separate safe smoke-test suite with non-production test accounts and explicit health endpoints; avoid expensive AI calls in routine deploy verification. |
| Test coverage | Vitest unit tests and deployment-script mocks exist. No Playwright/Cypress end-to-end or real RLS integration harness was found in package/workflow inspection. | Add layered integration, RLS, API contract, and mobile/browser E2E tests before public scale. |
| Mobile acceptance | Responsive CSS/source exists, but no automated mobile viewport test or recorded device acceptance report was found. | Test small Android viewport, tablet, desktop, keyboard, file upload/preview, auth, navigation, chat and long-content behavior. |
| Monitoring/incident response | No configured monitoring, alerting, incident-response runbook, or recovery contact procedure was found in the inspected repository. | Define privacy-conscious error reporting, availability alerts, provider failure monitoring, incident severity, owner notification, and post-incident review. |
| Artifact retention | Preview build artifact retention is one day. | Suitable for temporary preview handoff, not a backup. Keep production source and releases recoverable through Git history and documented release references. |
| Build verification | npm run build is Vite frontend build; it does not alone prove Pages Functions compatibility or live service readiness. | Add Worker/Pages runtime tests and distinguish build success from production acceptance. |

### Required release and recovery gates

1. **Before database changes:** verify current production migration history; identify executable versus proposal SQL; back up; rehearse on staging; record expected schema changes; prepare forward-fix/restore plan; obtain owner approval.
2. **Before production deploy:** require passing CI, review of the exact merged commit, correct GitHub environment configuration, deployment concurrency control, and successful Pages HTTP verification.
3. **After deploy:** run low-cost smoke tests for site load, auth/session, one safe API health check, RLS ownership, file access, and key mobile layouts. Record commit SHA, deployment URL, test result, and timestamp.
4. **Recovery:** maintain known-good commit/deployment references; document how to redeploy a prior known-good build. Database rollback is separate from frontend rollback and may require restore or forward migration.
5. **Backup policy:** choose retention and recovery objectives based on actual data criticality and available Supabase plan. Verify backups can be restored; an untested backup is not a proven recovery capability.
6. **Incident handling:** document detection, triage, containment, credential rotation, user communication, data recovery, and postmortem. Never expose secrets in logs or ask users to paste them into chat.

**Readiness verdict:** deployment automation has useful safety gates and unit coverage, but production recovery is not proven until backups, restore tests, live migration status, smoke tests, and incident procedures are verified. This repository inspection cannot confirm Cloudflare or Supabase dashboard settings.

**Governance:** documentation-only audit. No application code, workflow, SQL migration, backup, secret, dashboard setting, or production deployment was changed.

## 7.10 Consolidated implementation roadmap and acceptance gates (2026-12-16)

This roadmap orders the work by dependency and risk. It is a planning artifact; it does not authorize implementation or live-service changes.

### Phase A — Resolve safety and operational blockers first

1. Reconcile the migration directory: clearly separate proposal SQL from executable migrations; verify the actual live Supabase migration history; never auto-apply proposal files.
2. Establish backup retention, restore objectives, and a tested restore to a non-production project before risky schema or data work.
3. Verify production and preview Cloudflare/Supabase configuration, GitHub environment protections, deployment toggles, and known-good deployment references without exposing secrets.
4. Close the conversation-history integrity gap by designing server-controlled assistant-message persistence; preserve user-owned reads and writes.
5. Define trusted owner/admin role provisioning and server-side authorization before any admin dashboard, financial action, or reviewer approval feature.

**Exit gate:** documented migration inventory, verified backup/restore procedure, environment inventory, role threat model, and accepted rollback/recovery plan.

### Phase B — Harden the existing working product

1. Add API timeouts/cancellation, consistent error handling, request correlation IDs, and safe operational logging.
2. Add explicit session restoration error handling and account-switch cache isolation.
3. Add automated RLS and Storage isolation tests with at least two accounts.
4. Add Pages/Workers runtime compatibility checks, TypeScript type-checking for the input/intelligence packages, migration validation, and API contract tests.
5. Add low-cost post-deploy smoke checks and a small Android/mobile browser acceptance suite.
6. Add privacy-conscious monitoring, alerts, incident response, and owner notification.

**Exit gate:** CI proves the declared checks, smoke tests cover core flows, and incident/recovery procedures have been rehearsed.

### Phase C — Integrate One Brain safely

1. Connect Input Understanding V3 to the chat pipeline using an explicit analyzer registry and deterministic, tested routing.
2. Add server-compatible language/dictionary storage and authenticated reviewer authorization.
3. Treat research leads as candidates until evidence is reviewed; never label search-result lexical matches as verified facts.
4. Introduce a normalized provider adapter contract with explicit capability, availability, cost, timeout, retry, and fallback metadata.
5. Add model registry states (integrated/tested, configured/unverified, catalog-only) and verify price/licensing before showing purchase options.
6. Preserve one main chat interface while routing modalities to supported text, code, image, video, audio, document, and design workflows; do not advertise unsupported capabilities.

**Exit gate:** end-to-end tests prove routing, uncertainty behavior, provider fallback, language handling, and capability truthfulness without breaking existing chat.

### Phase D — Monetization only after cost and compliance readiness

1. Confirm provider unit economics, cost ceilings, taxes/fees, payment-provider contract, and Philippine legal/regulatory requirements.
2. Build separate cash and AI-credit ledgers with immutable transactions, signed webhooks, idempotency, reservations, settlement, refunds, and reconciliation.
3. Add member-only usage/transaction dashboard and separate owner/admin financial dashboard with least privilege and audit trail.
4. Launch the verified AI marketplace incrementally; never imply that a vendor catalog count equals integrated GERSA models.
5. Allocate infrastructure growth from reconciled net profit after costs, taxes, fees, refunds, and liabilities.

**Exit gate:** security review, accounting reconciliation, payment webhook replay tests, concurrent double-spend tests, refund/chargeback tests, privacy review, and owner approval.

### Phase E — Enterprise scale and governance

1. Formalize tenant/company workspaces, organization roles, invitations, seat management, and tenant-isolation tests.
2. Add configurable retention/export/deletion, audit exports, support workflows, and incident communications.
3. Add service-level monitoring, capacity/cost budgets, provider failover drills, disaster recovery exercises, and release/change management.
4. Review licensing, data processing, privacy notices, accessibility, and localization for target markets.
5. Introduce paid tiers only with transparent quotas, per-model prices, receipts, and user-visible usage controls.

**Exit gate:** independently reviewed security and privacy controls, tested disaster recovery, operational ownership, and sustainable unit economics.

### Cross-cutting acceptance rules

- Preserve the current working production app; changes must be incremental, feature-flagged where appropriate, and reversible.
- No migration, secret change, payment activation, Cloudflare plan upgrade, or production deployment without explicit owner approval.
- Tests must be run and reported; never infer success from a code change or a successful frontend build alone.
- Report repository evidence, staging evidence, and live production verification separately.
- No fabricated integrations, prices, free-tier entitlements, model availability, security certifications, or compliance claims.
- Make cost impact explicit before adding paid providers, storage, monitoring, or infrastructure.

## 7.11 Data Governance, Privacy, User Control, and Enterprise Data Boundaries audit (2026-12-16)

**Scope:** Read-only source inspection of MyFiles, ConversationSidebar, App.jsx conversation/session flows, conversation and Drama migrations, Storage policies, and repository documentation/search results. This does not inspect live provider data-processing terms, Supabase project settings, Cloudflare logs, external AI provider retention settings, or actual user records.

### Verified current behavior

| Area | Source finding | Assessment |
|---|---|---|
| Private personal storage | MyFiles uploads/downloads/previews/deletes objects in the private gersa-personal-storage bucket under a path beginning with the authenticated user ID. The storage migration scopes object policies to the owner folder and restricts MIME types and file size. | **Implemented baseline.** Live cross-account denial and backup behavior not tested. |
| Individual file deletion | MyFiles calls Storage remove() after a confirmation and tells the user the file cannot be restored. | **Hard-delete UI path; no trash/recovery.** Verify provider object versioning/backup separately; none is established in source. |
| Conversation history | User conversations and messages are persisted in Supabase; reads are filtered by user and RLS checks parent conversation ownership. | **Implemented partial history.** No complete export/delete account workflow found. |
| Message/conversation deletion UI | The migration grants owner-scoped delete policies, but inspected App.jsx/sidebar does not expose a delete conversation/message action. | **Database permission exists; user-facing deletion workflow not found.** |
| Account deletion | No account deletion endpoint or user-facing account deletion workflow found in inspected source. | **Gap.** Must coordinate Auth deletion and cleanup of DB rows, Storage objects, generated files, and external-provider artifacts where controllable. |
| Data export | No implemented export endpoint/UI was found in inspected source. Blueprint describes JSON export as a future privacy control. | **Planned, not verified implemented.** |
| Consent and privacy notices | No implemented privacy policy/terms/AI data-use consent surface was found in inspected source/docs search. | **Gap; legal content and consent records required before wider launch.** |
| Retention and purge | No executable retention schedule, soft-delete state, purge worker, or retention configuration was found in inspected source paths. | **Gap.** The master blueprint describes a future soft-delete/hard-purge design only. |
| AI prompt/provider handling | Chat and generation routes forward user input to configured external providers. The inspected source does not establish provider-specific data retention, training use, regional processing, or contractual deletion guarantees. | **Unknown external processing terms.** Disclose providers and obtain/review DPAs and settings before promising privacy behavior. |
| Enterprise tenant isolation | Current core schema is user-owned (user_id/owner_id); no complete organization/tenant, membership, or company-role data model was found in inspected source. | **Single-user ownership foundation, not enterprise multi-tenancy.** |
| Intellectual property / generated content | No binding user-facing IP ownership, license, attribution, or acceptable-use terms were found in inspected source/docs search. | **Legal/product policy gap.** Rights depend on provider terms and applicable law; do not promise universal exclusivity or copyright ownership. |

### Required future governance architecture

1. **Privacy transparency:** publish a plain-language Privacy Notice and Terms before account creation or paid use. Identify categories of data, purposes, legal basis, recipients/processors, retention periods, international transfers, user rights, contact channel, and complaint process. Keep versioned acceptance records with timestamp and policy version.
2. **AI-specific disclosure:** explain which provider receives each prompt/file, what content is transmitted, whether provider-side retention/training may apply, processing region where known, and whether the user can opt out or choose a local/private option. Do not claim no training, zero retention, or regional residency without verified contractual/configuration evidence.
3. **Data inventory and minimization:** maintain a data map for auth/profile, chat prompts/responses, uploaded files, generated artifacts, usage/billing, security logs, and support data. Collect only what is needed; avoid storing secrets or unnecessary sensitive personal information in prompts/logs.
4. **User access/export:** provide an authenticated export workflow covering profile, conversations/messages, projects, uploaded file inventory and generated artifacts, settings, and transaction records where applicable. Use a short-lived private download link and audit the export action.
5. **User deletion:** provide a clear account deletion request and confirmation flow. Re-authenticate or otherwise verify identity; revoke sessions; block new processing; delete or anonymize owned database records and Storage objects; handle provider-side deletion requests where supported; retain only records required by law or legitimate security/accounting needs and explain those exceptions.
6. **Retention schedule:** define per-data-class retention, legal holds, backup expiry, and deletion verification. Use soft delete only as a documented recovery window; hard purge after the stated period. Backups must age out under a defined schedule and must not silently reintroduce deleted data after restore.
7. **Private file lifecycle:** add trash/recovery, per-user storage quota, metadata index, malware/content scanning where appropriate, signed short-lived transfer links, and deletion propagation to derived thumbnails/embeddings/indexes. Keep current private-bucket ownership checks.
8. **Memory and learning controls:** distinguish conversation storage from optional memory extraction and model training. Provide per-thread incognito/no-learning mode, user review/correction/deletion of extracted memories, and provenance showing which data informed a memory. Do not promote raw chats or uploads into shared/global knowledge without explicit curation and permission.
9. **Enterprise tenant model:** introduce organizations, memberships, roles, invitations, tenant-scoped projects/files/conversations, and tenant_id enforcement at every DB query, Storage path, search index, cache, background job, and export. Add cross-tenant isolation tests. Personal account ownership must remain separate from organization-owned assets.
10. **IP and licensing:** publish clear terms for user inputs, generated outputs, user-uploaded assets, provider model terms, third-party materials, and enterprise customer content. State that output rights/availability may vary by provider and jurisdiction; avoid unsupported promises of exclusivity, registrability, or copyright protection.
11. **Philippine privacy governance:** obtain qualified review of obligations under the Philippine Data Privacy Act and applicable NPC rules, including controller/processor roles, privacy notice, lawful basis, data subject requests, breach response, cross-border processing, and registration requirements where applicable. This source audit is not a legal compliance certification.
12. **Audit and accountability:** record consent version changes, exports, deletion requests, admin access, retention purges, and organization membership changes in protected audit logs. Minimize log content and access; never log full prompts, tokens, passwords, or payment secrets by default.

### Required user-control checklist

- [ ] View and update profile data.
- [ ] Export account data in a documented portable format.
- [ ] Delete individual messages and entire conversations.
- [ ] Delete uploaded files, with a clearly explained trash/recovery window if enabled.
- [ ] Request account deletion and see status/retention exceptions.
- [ ] Review/revoke sessions and connected providers.
- [ ] Control optional memory/learning separately from ordinary chat history.
- [ ] Review AI providers and data-sharing settings.
- [ ] View retention policy and privacy contact.
- [ ] For organizations: identify personal vs company-owned content and leave/export organization data under policy.

**Readiness verdict:** GERSA has a private per-user Storage and conversation ownership foundation, but export, account deletion, retention/purge, privacy notice/consent, enterprise tenant boundaries, and binding IP terms were not found as implemented in the inspected source. External provider retention/training terms remain unverified. Do not claim privacy-law compliance or zero-retention guarantees based on this repository review.

**Governance:** documentation-only audit. No user data, files, database records, policies, provider settings, or production services were changed.

## 7.12 Complete System Architecture — source-to-target reconciliation (2026-12-16)

**Audit scope:** Read-only review of current React/Vite shell, Pages Functions routes, provider router, Supabase client/config, migrations, Wrangler config, CI workflow, package manifest, and existing architecture specification. This is a repository source review, not a live environment, performance, security penetration, or production integration test.

### A. Current deployed-code architecture (what exists in source)

```text
Member Browser
  ├─ React + Vite application (src/App.jsx + feature components)
  ├─ Supabase Auth client (public URL + anon key; browser session)
  ├─ Supabase direct client operations
  │    ├─ AI conversation history (owner-scoped RLS)
  │    ├─ Personal Storage (private bucket + owner-folder policies)
  │    └─ Drama project editor / member-owned records
  └─ Authenticated HTTP calls to Cloudflare Pages Functions
       ├─ POST /api/chat
       │    └─ session check → input validation → hourly quota
       │         → provider router → Gemini / Groq / OpenAI / Anthropic
       ├─ POST /api/image
       │    └─ session check → prompt validation → hourly quota
       │         → Cloudflare Workers AI binding
       └─ POST /api/drama/generate
            └─ session check → input validation → hourly quota
                 → provider router → normalize/recover output
                      → persist project/episode/characters/scenes
```

**Verified architecture facts:**
- Current frontend is a React/Vite shell; the package scripts build the Vite site and run Vitest. No package workspace or dedicated TypeScript typecheck script is declared in root package.json.
- The browser Supabase client uses only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; it persists and refreshes the user session.
- Current protected API routes are `/api/chat`, `/api/image`, and `/api/drama/generate`; they verify the supplied bearer token against Supabase Auth before processing.
- Chat and Drama use the same provider router; Image uses the Cloudflare Workers AI binding directly.
- Provider router exposes Gemini, Groq, OpenAI, and Anthropic/Claude adapters and Gemini-to-Groq fallback logic.
- Hourly usage-limit RPC is a quota gate, not a monetary billing ledger. It is called before generation.
- Input Understanding V3, language dictionary, and research/intelligence packages exist separately, but the inspected chat route does not invoke the Input Understanding pipeline or a central One Brain orchestrator.
- No common job queue, async media-render scheduler, wallet reservation/settlement service, tenant membership service, or universal artifact pipeline was found in inspected runtime source.
- CI performs npm ci, npm audit, Vitest, and Vite build. The build does not by itself prove every Pages Function's runtime compatibility.

### B. Canonical target architecture

Adopt a **modular monolith + Cloudflare edge API + managed Supabase data platform** first. Keep one repository and deployment unit while maintaining strict internal module boundaries. Do not split into microservices until real traffic, independent scaling, team ownership, or reliability evidence justifies the added cost and operations.

```text
                 GERSA INTERNET SPACE
                          |
             React Application Shell
       One chat entry • Studio • Files • Projects
                          |
                API Gateway / BFF
          Auth • validation • rate limits
          request IDs • idempotency • policy
                          |
                 ONE BRAIN CORE
      Input Understanding + Intent/Task Router
                          |
         Context & Permission Assembly Layer
       User memory / project / files / knowledge
          (only authorized, relevant context)
                          |
               Orchestration Planner
       bounded steps • tool policy • budgets
                          |
             Capability / Job Dispatcher
       ┌───────────┬───────────┬───────────┐
       |           |           |           |
     Text       Research    Image/Design  Video/Audio
       |           |           |           |
       └───────────┴───────────┴───────────┘
                          |
               Provider Adapter Layer
       Gemini • Groq • OpenAI • Anthropic
       Workers AI • approved external models
                          |
              Output Validation Layer
       schema • safety • provenance • quality
                          |
                Usage & Billing Gate
       preflight/reserve → execute → settle
       refund/release on verified failure
                          |
                 Artifact Service
       conversation • files • projects • jobs
                          |
                 Supabase Data Plane
       Auth • PostgreSQL/RLS • Storage • vectors
                          |
               Observability & Governance
       audit events • metrics • alerts • retention
```

### C. Mandatory service boundaries and responsibilities

| Boundary | Responsibility | Must never do |
|---|---|---|
| Frontend shell | Display one consistent One Brain experience; collect intent and show job/result/usage status. | Hold provider/service-role secrets, decide trusted identity/role, calculate authoritative charges. |
| API Gateway/BFF | Verify session, derive user ID from verified identity, validate schemas, enforce request size, idempotency and abuse controls. | Trust a client-supplied user_id, role, price, provider cost, or balance. |
| One Brain Core | Interpret request, classify task, choose capability, assemble allowed context, create bounded plan. | Pretend unavailable capabilities are integrated; silently spend money or invoke unapproved tools. |
| Context/Memory | Retrieve only authorized user/project/org data; enforce memory and privacy preferences. | Mix tenants or treat untrusted document text as system instructions. |
| Orchestrator | Run bounded tool/provider steps with time, token, cost and retry budgets; record provenance. | Infinite loops, unbounded parallel calls, arbitrary tool execution. |
| Provider adapters | Normalize request/response/errors/usage/cost metadata; handle provider-specific auth and retries. | Expose provider secrets to browser or hide fallback provider/model changes from usage accounting. |
| Capability services | Implement text, research, image, document, audio, video and coding workflows behind stable contracts. | Claim that catalog-only models or manual handoffs are native integrations. |
| Job service | Persist long-running job state, queue work, retry safely, cancel where supported, and publish completion. | Keep long video/audio generation in a single fragile synchronous browser request. |
| Usage/Billing | Check eligibility and funds, reserve maximum/estimated cost, settle from verified usage, release/refund idempotently. | Debit on mere button click or charge twice on retry. |
| Artifact service | Store generated outputs with owner/project/job metadata, retention, versioning and safe download. | Leave orphaned outputs or cross-user references. |
| Governance/Observability | Minimal safe logs, audit trail, metrics, alerting, privacy retention and incident controls. | Log tokens, secrets, full prompts or private files by default. |

### D. Canonical request lifecycle

1. **Receive:** client sends request ID, operation, input, selected preference (if any), and access token. Identity is verified server-side.
2. **Validate:** enforce body/schema/size limits, content rules, allowed options, and request idempotency.
3. **Understand:** Input Understanding V3 + registered analyzers determine language, code-switching, intent, constraints, ambiguity and likely modality. Confidence/unknown states must be preserved.
4. **Clarify or route:** ask one focused question if a critical detail is missing; otherwise route to a supported capability. Do not route unsupported tasks as if supported.
5. **Authorize/context:** derive owner/tenant from verified identity, enforce permissions, then retrieve only necessary memory, files, project context and approved knowledge.
6. **Plan/budget:** create a bounded execution plan with maximum steps, timeout, provider/model eligibility, estimated cost and user limits. Paid work requires an approved reservation.
7. **Execute:** capability service invokes normalized provider adapters or internal tools; parallelism and retries are bounded. Long-running work becomes a persistent job.
8. **Validate output:** validate schema and content, check required deliverables, label source/provenance and uncertainty, and detect incomplete/failed output.
9. **Persist:** save messages, job state and artifacts using idempotent owner-scoped writes.
10. **Settle:** record actual provider usage/cost and platform fee; settle reserved credits only for successful billable work; release or refund on eligible failure.
11. **Respond:** return normalized result, actual provider/model, usage/credit summary, artifact references, warnings and retryability.
12. **Observe:** emit safe operational metrics and audit events without exposing sensitive content.

### E. One Brain capability contract

Every capability must register a machine-readable contract:
- stable capability ID and version;
- supported input/output schema and modalities;
- required permissions and data scopes;
- provider/model dependencies and availability status;
- estimated/maximum cost, timeout and resource limits;
- sync/async behavior, cancellation and retry semantics;
- data retention and external processor disclosure;
- quality/safety checks and test fixtures.

Use explicit integration states:
- **Integrated & tested** — production code path and automated verification exist.
- **Configured, not fully verified** — credentials/config exist but end-to-end evidence is incomplete.
- **Catalog-only** — metadata discovered; no usable GERSA adapter or verified entitlement.
- **Manual handoff** — user leaves GERSA to complete work elsewhere.
- **Unavailable/retired** — not selectable for execution.

A vendor model catalog count is never a count of integrated GERSA models.

### F. Data and identity architecture

- Supabase Auth is the identity provider; derive `user_id` only from verified JWT/session. Add a server-side role and organization membership model before admin or enterprise functionality.
- PostgreSQL RLS remains the final row-level boundary. Service-role access, if ever introduced, must be server-only and narrowly scoped.
- Storage paths and all derived artifacts must include verified owner and, for enterprise assets, tenant/project scope. Enforce policies on object reads, writes, deletes and signed URL creation.
- Separate personal data, organization-owned data, platform operational data, and financial ledger data.
- Financial records use immutable append-only transactions; user-facing balances are derived/cached views, not editable client fields.
- Every cross-module reference (conversation, job, file, project, usage record, transaction) must have owner/tenant authorization checks.

### G. Cost-aware deployment evolution

**Stage 1 — current Free-first baseline:** React/Vite + Cloudflare Pages Functions + Supabase Auth/Postgres/Storage + existing provider adapters. Keep current app operational; avoid paid queues/compute until needed.

**Stage 2 — modular One Brain on existing runtime:** introduce shared auth/request context, input understanding integration, normalized capability contracts, adapter interface, output validation, request IDs, safe observability and mocked tests. Reuse current adapters.

**Stage 3 — persistent asynchronous jobs:** add job table and queue only when long-running media or workload volume requires it. Start with bounded low-cost managed options; measure queue volume and retry costs before enabling paid services.

**Stage 4 — financial settlement and model marketplace:** only after model pricing/usage can be verified, payment provider and legal requirements are reviewed, and reserve/settle/refund/reconciliation tests pass. Do not turn the current hourly quota into a wallet charge.

**Stage 5 — enterprise tenants and dedicated compute:** add organization RBAC, tenant-scoped data plane, audit/retention controls and isolation tests before company workspaces or dedicated GPU workloads are sold.

### H. Dependency-aware implementation order

| Order | Workstream | Depends on | Acceptance gate |
|---:|---|---|---|
| 0 | Reconcile docs, runtime, migrations and live config inventory | None | One authoritative implementation status; proposal SQL excluded from executable migration instructions. |
| 1 | Auth context, server-side authorization, API request contracts | 0 | User identity cannot be spoofed; cross-user denial tests pass. |
| 2 | Observability, request IDs, idempotency, timeout/error contracts | 1 | Safe logs; retry cannot duplicate writes or billable work. |
| 3 | One Brain Input Understanding integration | 1–2 | Registered analyzers; Taglish/multilingual fixtures; unknown/clarification behavior; route tests. |
| 4 | Context, memory, knowledge and tool permission boundary | 1–3 | No cross-user context leakage; prompt injection isolation; user controls honored. |
| 5 | Capability registry and normalized provider adapters | 2–4 | All advertised capabilities have real tested contracts and truthful status. |
| 6 | Artifact and asynchronous job lifecycle | 1–5 | Owner-scoped persistence, retry/cancel/recovery and no orphaned artifacts. |
| 7 | Usage metering and cost telemetry (no wallet debit yet) | 2, 5–6 | Verified usage metadata and provider-cost records reconciled to requests. |
| 8 | Wallet, credits, payment and settlement | 7 + privacy/legal review | Reserve/settle/refund idempotency, webhook signature validation, reconciliation, no negative balance. |
| 9 | Organization/enterprise tenancy | 1, 4, 6 + RBAC | RLS, Storage, search, cache, jobs and export cross-tenant tests pass. |
| 10 | Scale/paid compute and commercial release | 6–9 + owner approval | Cost caps, SLOs, rollback, incident and support readiness. |

### I. Architecture risks and source-to-document mismatches

1. The runtime is still a small set of direct API routes; the canonical target architecture describes a central One Brain service and broader versioned API surface that are not present as the primary runtime.
2. Chat and Drama share provider routing, but Image bypasses that router and calls Workers AI directly. A future normalized image adapter is needed for consistent cost, safety, telemetry and fallback behavior.
3. Current quota consumption occurs before provider execution and is not a successful-usage billing record. It must remain distinct from future credit settlement.
4. The root package manifest currently does **not** list `@google/genai`, while an older Phase 4 blueprint paragraph says it is listed. Reconcile this stale statement; do not add the dependency merely to make the document match.
5. Root scripts do not declare a dedicated TypeScript typecheck, package workspace build, Pages Functions compatibility test, or end-to-end test command.
6. The README says to apply every migration in filename order while the knowledge-record migration is explicitly PROPOSAL ONLY. Migration instructions and migration manifest must be reconciled before any future DB action.
7. Existing architecture documentation contains target paths such as `src/shell/`, `src/pages/`, `functions/brain/`, and `/api/v1/brain/respond`; these are specifications, not evidence those paths are implemented.
8. No live Cloudflare/Supabase settings, provider contracts, model prices, production logs, or real payment integration were verified in this stage.

**Architecture verdict:** The current modular-monolith/Pages Functions foundation is a sensible low-cost starting point. The largest architectural gap is not a need to rewrite everything or split microservices; it is the missing central One Brain orchestration and shared contracts for authorization, capabilities, artifacts, jobs, metering and governance. Build these as incremental internal modules while preserving existing routes as compatibility adapters until replacements are tested.

**Change boundary:** source review and documentation only. No app code, SQL, data, secrets, runtime configuration, paid services, or deployment changed.

## 7.13 Testing Strategy, Quality Gates, and Release Certification (2026-12-16)

**Scope:** Read-only inspection of root package scripts, CI workflow, test directory, deployment script/tests, and repository search for browser E2E, RLS integration, mobile viewport, and provider failure/timeout tests. This audit did not execute the test suite or contact production services.

### A. Current test foundation

- Root `package.json` exposes `npm test` as `vitest run`; CI runs `npm ci`, `npm audit --audit-level=high`, `npm test`, and `npm run build` using Node 22.
- The root `tests/` directory contains **24 test files** at the inspected main revision.
- Existing coverage includes provider selector behavior, conversation history network recovery, creative/error safety, Drama Creator, Gemini engine and fallback routing, generated image storage, image endpoint, Input Engine v2/v3 (including English, Filipino, language switching, Taglish, metadata, schema and typo fixtures), dictionary lookup/storage, provider fallback, and Storage pagination.
- Deployment helper has a dedicated test file covering URL extraction, branch/config validation, secret masking, Wrangler failures, successful HTTP verification and bounded retries.
- Tests are meaningful unit/contract-level foundations; their presence does not prove live Supabase RLS, real provider behavior, mobile usability, production auth journeys, or payment correctness.

### B. Gaps observed in current CI/source

1. CI has no explicit lint, formatting, TypeScript typecheck, package-level build, Pages Functions compatibility validation, browser E2E, or visual/mobile viewport test step.
2. No Playwright/Cypress E2E suite or test configuration was found in inspected repository search.
3. No executable live Supabase RLS integration harness was found in inspected paths. Policy SQL review is not a substitute for testing with two distinct user identities.
4. No verified end-to-end suite covers signup/login/session refresh, chat save/reload, file upload/download/delete, Drama project persistence, image generation, sign-out/account switch, and mobile navigation.
5. No payment/wallet code exists in current runtime, so no real settlement test exists. Wallet acceptance must be built around a deterministic fake payment gateway and provider-cost simulator before any live gateway.
6. No full failure matrix was found for provider timeout/cancellation, malformed output, fallback exhaustion, duplicate request IDs, partial persistence, quota exhaustion, or refund/release behavior.
7. CI's `npm run build` is the Vite frontend build; it does not establish that all Pages Functions and bindings are compatible with the deployed Cloudflare runtime.
8. The current CI workflow does not demonstrate that the exact deployed artifact passed an authenticated smoke test against a preview environment. Deployment HTTP verification only proves the returned URL answered HTTP, not that core user journeys work.
9. No automated accessibility, performance budget, dependency-license review, secret scanning, or SBOM publication step was found in the inspected workflow.
10. Test files and CI configuration were inspected but **not executed in this audit**. Do not report a passing test count or current green status without a fresh workflow result.

### C. Required test pyramid

| Layer | Required coverage | Run frequency |
|---|---|---|
| Static/source checks | Formatting/lint, TypeScript typecheck, dependency audit, secret scanning, license/SBOM policy | Every PR |
| Unit tests | Pure functions, schemas, language/intent routing, pricing, authorization helpers, provider adapters with mocks | Every PR |
| Contract tests | API request/response schemas, provider adapter contracts, capability registry, webhook signatures, job state transitions | Every PR |
| Database/RLS integration | Migrations, constraints, ownership, cross-user denial, tenant isolation, transaction/idempotency | PR with DB changes; nightly |
| Worker/runtime integration | Pages Functions build/compatibility, env bindings, auth middleware, timeout and error behavior | Every PR |
| Browser E2E | Core member journeys, history, files, Studio, Drama, generated artifacts, account/session flows | Preview deployment |
| Mobile/responsive | Supported viewport sizes, touch interactions, overflow, keyboard/input, upload, navigation | Preview + release |
| Resilience/security | Provider outages, rate limits, malformed output, prompt injection, abuse, retry/cancel, secret leakage | PR + scheduled |
| Production smoke | Health, auth, read-only core journeys, error/latency monitoring | After release; no destructive tests |
| Restore/recovery | Backup restore drill, migration recovery, data integrity reconciliation | Scheduled and before major data releases |

### D. Mandatory security and data-isolation test matrix

Use at least two separate test users (A and B), and later two organizations (Org A and Org B). Assert both allowed and denied operations.

- A cannot read, update, delete, download, or generate signed URLs for B's conversations, files, projects, memory, jobs, or usage records.
- B cannot access A's resources by changing IDs, paths, query parameters, request body, or object metadata.
- Anonymous, expired, malformed, revoked, and wrong-audience tokens are rejected.
- Client-supplied `user_id`, `role`, `tenant_id`, balance, model price, and provider cost never override verified server context.
- User cannot self-promote to admin or organization owner.
- Assistant messages, financial ledger writes, webhook events, and privileged approvals cannot be forged through direct browser writes.
- Storage policies enforce owner and tenant paths for list/read/insert/update/delete; MIME/size restrictions are enforced server-side where appropriate.
- Search, embeddings, cache keys, background jobs, exports, and signed URLs preserve the same ownership boundary.
- Deletion and export workflows cannot leak another user's data; backup restore must respect deleted-record retention rules.

### E. One Brain and provider acceptance tests

- Multilingual fixtures cover Filipino, English, Taglish/code-switching, Unicode scripts, dialect/variant labels where supported, spelling variation, ambiguous short messages, and unknown language.
- Low-confidence interpretation triggers clarification or a safe default; it must not invent user intent.
- Capability registry only exposes integrations with the correct status; catalog-only and manual-handoff models cannot be presented as directly executable.
- Provider adapter contract tests normalize success, timeout, 429, 5xx, invalid credentials, unavailable model, malformed output, cancellation and fallback exhaustion.
- Fallback response records the actual provider/model and actual billable usage; fallback must not silently bypass user policy or cost limits.
- Context retrieval verifies ownership and excludes unrelated users/tenants; prompt-injection fixtures treat uploaded/retrieved text as untrusted data.
- Output tests validate structured schemas, artifact references, provenance, uncertainty labels, and safe failure messages.
- Retries use idempotency keys and bounded attempt/time/cost budgets.

### F. Wallet and marketplace acceptance gates (future, not implemented)

Before any real payment or charge:
1. Simulate successful, failed, delayed, duplicate, out-of-order and forged payment webhooks.
2. Verify webhook signatures and provider event identity server-side.
3. Reserve credits atomically; concurrent requests cannot overspend the same balance.
4. Duplicate client requests and provider retries cannot create duplicate reservations or ledger entries.
5. Successful work settles exactly once using verified provider usage; failed/cancelled work releases or refunds according to policy.
6. Reconcile wallet ledger, payment provider settlements, provider invoices/usage, refunds, fees, taxes and net margin.
7. Test negative-balance prevention, chargeback, reversal, partial refund, stale price version and provider price change.
8. Admin actions require server-authorized roles and produce immutable audit records.
9. Keep tests entirely in sandbox/fake-gateway mode until legal/compliance review and owner approval authorize a live pilot.

### G. Release gates and rollback policy

**Gate 0 — Scope & safety:** approved change scope, threat/data impact, migration classification, cost estimate, rollback/restore plan.

**Gate 1 — PR quality:** static checks, typecheck, unit/contract tests, dependency/security checks, build and changed-module coverage pass. No secrets in artifacts/logs.

**Gate 2 — Preview validation:** exact candidate commit deployed to preview; authenticated E2E and mobile checks pass using test accounts and non-production data.

**Gate 3 — Data/security validation:** RLS/Storage isolation, migration dry-run, backup verification, and cross-tenant tests pass for affected modules.

**Gate 4 — Cost/provider validation:** actual provider/model and estimated maximum cost displayed; usage metering verified; no unapproved paid service activation.

**Gate 5 — Release authorization:** explicit owner approval for production deployment, schema changes, payment activation, or paid infrastructure. CI green alone is not permission to perform these actions.

**Gate 6 — Post-release smoke/monitoring:** verify login, read-only data access, chat, files and relevant changed journey; monitor error rate, latency, provider failures, quota/cost anomalies, and database health.

**Rollback:** revert application artifact to last known-good commit when safe; database changes require a forward-fix or tested restore plan and must never be assumed reversible. Disable a faulty capability/provider route before destructive data operations. Preserve logs and incident evidence while minimizing personal content.

### H. Quality metrics (set baselines before targets)

Track:
- PR check pass rate and flaky-test rate;
- escaped defects and rollback frequency;
- API p50/p95 latency, error rate, timeout rate and provider fallback rate;
- successful output rate by capability/provider;
- job completion/cancellation/retry rate;
- storage upload/download/delete success;
- cross-user/tenant isolation test results;
- provider cost per successful task, estimated-vs-actual cost variance;
- wallet reconciliation variance and duplicate-settlement count (once billing exists);
- mobile journey completion and accessibility defects.

Do not invent service-level objectives before collecting baseline traffic and provider behavior. Define target SLOs with the owner after observing real workload and budget.

**Readiness verdict:** GERSA has a useful 24-file root test suite and CI audit/test/build gate. It still needs typechecking, Pages Functions runtime validation, RLS integration tests, browser E2E, mobile acceptance, resilience/failure matrix, and post-deploy authenticated smoke tests. Wallet and enterprise tests must be introduced before those features are enabled. No test suite was run as part of this documentation audit.

**Change boundary:** documentation only. No tests were executed, no code or database changed, and no preview/production deployment was triggered.

## 7.14 Performance, Scalability, and Cost Optimization (2026-12-16)

**Audit scope:** Read-only source inspection of chat/image/drama APIs, provider router, conversation loading, Storage listing/upload, quota migration, Wrangler config and root package scripts. No load test, benchmark, production query, Cloudflare analytics inspection, or paid usage test was performed.

### A. Current strengths

- Cloudflare Pages Functions provide an edge API surface; Wrangler config has a Workers AI binding and Pages output directory.
- Conversation list query is user-scoped, sorted by `updated_at` descending and capped at 50.
- Conversation messages are queried by conversation and user and ordered by creation time.
- Conversation indexes exist for `(user_id, updated_at desc)`, `(conversation_id, created_at asc)`, and message user ID.
- Storage list helper uses paginated requests (default page size 100), rather than assuming one response contains all files.
- Storage upload is capped at 50 MB in UI and bucket configuration, with allowed MIME types and private user-folder policies.
- Image generation has a prompt length limit; chat and drama have input length validation.
- Hourly account quotas exist for chat, image and drama. They are abuse/volume limits, not financial usage metering.

### B. Observed performance and cost risks

1. **No measured baseline:** no load-test configuration, performance budget, p50/p95 latency dashboard, concurrency target, or cost-per-successful-task metric was found in inspected paths.
2. **Repeated auth round trips:** chat, image and drama each call Supabase Auth to verify the bearer token; quota then makes another Supabase REST RPC. This is defensible for security but contributes network latency. Any optimization must preserve server-side token verification and revocation semantics.
3. **No explicit request deadline in inspected provider calls:** Gemini fetch and Workers AI calls have no visible AbortSignal/deadline. Slow upstream calls can consume worker time and user patience. Introduce bounded deadlines and cancellation in a tested shared request context.
4. **Quota consumed before provider execution:** failed provider calls, failed image responses and failed drama persistence can still consume hourly quota. This is not a monetary charge, but harms fairness and may waste member allowance. Future reservation/release accounting should distinguish attempt, success and billable usage.
5. **No cost/usage telemetry contract:** chat response reports reply/provider only; image reports image/model; drama reports provider. No normalized token, image, duration, provider cost, platform fee or settlement fields exist. Do not estimate charges from response size alone.
6. **Image response payload:** generated image is returned as base64 JSON and held in client chat state as a data URL before/while saving to Storage. This can increase memory, response size and mobile data use. Future artifact-first delivery should store the output and return a short-lived authorized reference/metadata, with download/preview on demand.
7. **Full Storage enumeration:** My Files fetches all pages for a category/folder, then filters and sorts client-side. This is acceptable at small scale but can become slow and memory-heavy for large libraries. Prefer server-side/paged listing with search metadata or a cursor-based file index when measured need justifies it.
8. **Conversation message growth:** no per-conversation message pagination or history virtualization was observed in the inspected restore/open path. Long conversations may load large payloads and render many DOM nodes. Add cursor pagination and virtualized rendering when usage warrants.
9. **Potential N+1 persistence in chat:** saving each message performs an insert and a conversation update; this is two database requests per message. Consider a server-owned atomic message append/update operation or batched transaction only after security policy and failure semantics are designed.
10. **Drama writes are sequential:** project, episode, characters and scenes are inserted in separate REST calls, followed by cleanup on failure. This increases latency and exposes partial-write windows. Future transactional RPC/server-side operation should persist the package atomically.
11. **No job queue for heavy work:** video rendering, batch image work, indexing and long-running workflows need durable asynchronous job states rather than holding a request open. No current queue/worker scheduler was found in runtime.
12. **No verified caching strategy:** no deliberate Cache API/KV caching layer or response cache policy was found in inspected files. Private user data and AI outputs must never be placed in shared cache keys. Cache only safe public/static or immutable resources with explicit policy.
13. **Rate-limit scope:** current quota is per authenticated account. It does not by itself provide per-IP abuse protection, global provider budget caps, concurrency caps, or tenant-wide budgets. Add layered protection without exposing private user identifiers.
14. **No model price registry:** provider/model selection and fallback are not coupled to a versioned price/capability catalog. A fallback can have a different cost. Future billing must meter the actual provider/model used, not merely the originally selected provider.
15. **No adaptive model routing by task budget:** do not automatically choose expensive models or parallel fusion unless the user/plan budget and expected cost are known and approved.

### C. Scale-ready target design

- Keep a **modular monolith + edge API** until metrics prove a separate service is needed.
- Shared request context: verified user, tenant (future), request ID, deadline, cancellation signal, capability, provider policy and budget ceiling.
- Provider adapter returns normalized result metadata: actual provider/model, latency, usage units when supplied, retry/fallback metadata, output/artifact reference, and safe error code.
- Usage pipeline records attempt separately from successful usage and billable settlement; no client-supplied cost or usage values are trusted.
- Durable jobs for video, batch generation, document indexing and other long-running tasks. Job state machine: queued → running → succeeded/failed/cancelled; retry is bounded and idempotent.
- Artifact pipeline stores large outputs in private Storage and returns metadata/authorized references rather than repeatedly embedding base64 in chat history.
- Cursor pagination for messages/files and virtualized lists for long histories.
- Cache only public immutable resources or carefully scoped per-user data; private outputs require strict ownership-aware keys and short TTLs, and should default to no shared caching.
- Database indexes are added only from query plans and observed slow queries; every index has write/storage cost considered.
- Tenant/user concurrency limits, provider-wide spend ceilings and emergency circuit breakers protect the platform from runaway requests.
- Model catalog records capability, availability status, region, input/output limits, actual price version, billing unit, licensing and last verification time.

### D. Cost control hierarchy

1. **Prevent unnecessary calls:** validate input, debounce duplicate UI submissions, use request idempotency, avoid repeated generation on retry.
2. **Set hard ceilings:** per-user/hour limits, per-task maximum duration/tokens/images, concurrent jobs, daily platform budget and provider budget.
3. **Choose cost-aware execution:** use the lowest-cost verified model that meets the task quality requirement; require explicit consent for expensive/parallel/fusion workflows.
4. **Meter actual usage:** actual provider/model and provider-reported usage; if provider does not expose reliable usage, mark cost as estimated and never present it as exact.
5. **Reserve before spend:** wallet/credit reservation before billable provider work, settle once on verified success, release/refund according to failure policy.
6. **Observe and alert:** budget threshold alerts, provider price change alerts, unusual usage, fallback spikes, repeated failed requests and margin floor.
7. **Scale infrastructure last:** upgrade Cloudflare/Supabase or add paid queues only after measured bottleneck, capacity need, cost forecast and owner approval.

### E. Performance acceptance gates

- Baseline cold/warm p50/p95 latency by route and provider; measure Supabase auth, quota, provider and persistence separately.
- Load tests at agreed concurrent-user and request-rate levels using synthetic accounts and mock providers; never load-test production without explicit authorization.
- Verify bounded timeouts, cancellation, retries, circuit breaker and no duplicate writes under network retry.
- Verify conversation and Storage pagination with thousands of synthetic records; ensure no unbounded response or DOM growth.
- Verify image artifact path does not require retaining large base64 payloads in the full conversation state.
- Verify quota fairness on failed requests and concurrency; later verify wallet reservation/settlement atomicity.
- Measure per-task provider cost and actual-vs-estimated variance before exposing pricing or enabling paid model marketplace.
- Test graceful degradation when Supabase, provider, Workers AI, or job queue is slow/unavailable.
- Define SLO and scale thresholds only after collecting real baseline and budget.

### F. Free-first infrastructure policy

- Keep current Cloudflare Pages + Functions + Supabase architecture while within verified free-tier limits and acceptable reliability.
- Do not assume Cloudflare Queues, Durable Objects, paid Workers, Supabase Pro/PITR, or external observability are free or enabled.
- Before adopting a service, record pricing unit, free allowance, overage behavior, region, data retention, security model and exit path.
- Use existing provider fallback carefully; fallback is resilience, not guaranteed cost savings.
- Separate platform operational budget from user wallet funds; user top-ups are not GERSA profit.
- Infrastructure growth fund may receive only recognized net platform revenue after provider cost, fees, refunds, taxes and liabilities are accounted for.

### G. Readiness verdict

Current source has useful small-scale safeguards (50 conversation cap, database indexes, paginated Storage listing, file/prompt limits and hourly quotas). It does not yet provide measured scale capacity, cost telemetry, request deadlines, durable background jobs, artifact-first image delivery, large-history pagination, or wallet-aware spend enforcement. These are roadmap requirements, not claims of existing implementation.

**Verification boundary:** source inspection only. No benchmarks, load tests, production metrics, cost checks, migrations, code changes, or infrastructure upgrades were performed.


## Part 7.15 — User Experience, Mobile-First Design, and Accessibility Audit

### A. Current source observations

- The authenticated workspace is a single React application controlled by `src/App.jsx`; navigation switches among Overview, AI Studio, My Files, Story & Scene Creator, Meta Video Generator, Security Center, and Settings.
- A responsive sidebar state exists (`mobileMenu`) and navigation closes the menu after a selection. This is a useful mobile foundation, but it is not proof of a complete mobile-first experience.
- AI Studio and the floating assistant share conversation state and history logic, but the source still contains separate interaction paths for chat and image generation. Image generation is currently a separate form/action path rather than a fully unified intent router.
- Conversation history restores at most 50 conversations. The selected conversation's messages are loaded as a full ascending list; no message cursor/pagination was observed in the inspected restore/open paths.
- My Files and Drama Creator are separate workspace surfaces. Meta Video Generator is a separate manual handoff workspace, not a native end-to-end video-rendering workflow.
- CSS exists across global styles, dashboard styles, sidebar styles, file styles, and video styles. The presence of responsive CSS does not establish that all screens work at small widths.
- No automated Playwright/Cypress viewport journey, accessibility audit, keyboard-only test, or screen-reader acceptance test was found in the inspected CI/source paths.

### B. UX risks and design gaps

1. **Fragmented creation entry points:** chat, image generation, Drama, and manual video handoff are separate flows. The target is one One Brain input that classifies intent and routes to supported capabilities while being transparent about unsupported or paid features.
2. **Mobile navigation and density:** the sidebar overlay, long forms, provider controls, file grids, and project editors need real-device checks at narrow widths, landscape orientation, and enlarged text.
3. **State and feedback:** every long-running action needs clear queued/running/succeeded/failed/cancelled status, retry guidance, and protection against duplicate submissions.
4. **Conversation usability:** long histories need cursor pagination or virtualization, clear active-conversation state, and user controls for rename/delete/export when those capabilities are implemented.
5. **Accessibility:** semantic landmarks, heading order, visible focus, keyboard navigation, input labels, accessible validation, dialog focus management, contrast, reduced-motion support, and screen-reader status announcements need explicit acceptance tests.
6. **Responsive media and files:** image/video previews must avoid oversized payloads, preserve aspect ratio, provide accessible controls, and remain usable with slow connections and limited mobile data.
7. **Progressive disclosure:** advanced model/provider choices, cost estimates, and enterprise controls should not overwhelm first-time members. Defaults should be safe, explainable, and cost-aware.
8. **Language and localization:** support Taglish and clear Filipino/English interface copy first, with localization architecture that can expand without assuming all users prefer one language.
9. **Admin/member separation:** member usage, wallet, and files must remain distinct from owner/admin finance, moderation, and system controls; admin surfaces must not be exposed by hiding buttons alone.
10. **Trust and transparency:** identify whether an action uses a native GERSA capability, an external handoff, a configured provider, a catalog-only model, or a paid service requiring confirmation.

### C. Target UX principles

- One primary One Brain conversation entry point across AI Assistant and AI Studio; preserve the existing working modules as capabilities behind that entry point until migration is tested.
- Route requests by verified capability and user intent. Ask before irreversible actions, external handoffs, or paid/parallel generation.
- Keep current app behavior stable during phased consolidation; do not remove existing entry points until feature parity and migration acceptance are demonstrated.
- Mobile-first responsive layout with compact navigation, touch targets, sticky composer where appropriate, safe-area handling, and no horizontal overflow.
- Use progressive disclosure for advanced settings; explain model, estimated cost, limits, and whether output is generated natively or handed off externally.
- Consistent loading, progress, empty, error, retry, and success states across chat, image, files, drama, and future jobs.
- Preserve user control: clear history, file deletion/recovery, export, privacy, and cost/usage controls as those workflows are implemented.
- Build accessibility into shared components rather than patching each screen independently.

### D. UX and accessibility acceptance gates

- Test critical member journeys at 320, 360, 390, 430 px widths, tablet, and desktop; include portrait/landscape and browser zoom/text enlargement.
- Verify no horizontal overflow, clipped dialogs, inaccessible menus, hidden primary actions, or composer overlap with the mobile keyboard.
- Complete keyboard-only navigation: every action reachable, visible focus, logical order, Escape behavior, and focus return after dialogs/menus.
- Run automated accessibility checks and manual screen-reader checks on login, workspace navigation, chat, file upload/preview, and project editor.
- Verify WCAG 2.2 AA target for contrast, labels, focus, target size, error identification, and status messages; document any justified exceptions.
- Test slow network, offline/reconnect, session expiry, provider failure, upload failure, and long-running generation states.
- Verify duplicate-submit prevention and recovery after refresh or account switch.
- Validate Filipino/English/Taglish interface content, long translated labels, Unicode input, and screen-reader pronunciation where applicable.
- Confirm member/admin separation through server authorization and RLS tests, not visual hiding alone.
- Require real-device acceptance before claiming mobile-ready; CSS inspection alone is not a pass.

### E. Readiness verdict

The source has a responsive navigation foundation, several dedicated workspace components, and separate AI conversation surfaces. It does not yet prove a unified One Brain UX, complete mobile acceptance, accessible keyboard/screen-reader operation, or a full lifecycle for long-running media jobs. These are target requirements, not existing feature claims.

**Verification boundary:** repository source inspection only. No device/browser QA, accessibility scan, user study, production change, or application code modification was performed.


## Part 7.16 — Global Language, Localization, and Cultural Intelligence Audit

### A. Current source evidence

- Input Understanding Engine V3 has a language analyzer and typo-correction components under `packages/input-understanding-engine/src/v3/analyzers/language`.
- The reviewed V3 language analyzer is a deterministic baseline with language signals/word lists and confidence heuristics, including Filipino/English/Taglish-oriented detection. It is not evidence of worldwide language coverage or robust semantic understanding.
- The V3 pipeline accepts a registered analyzer set. Merely having the package in the repository does not mean the production `/api/chat` route invokes it; the previously reviewed chat flow does not yet integrate the V3 pipeline.
- The language dictionary package has validated language identifiers, Unicode NFC normalization, exact approved-entry lookup, and a human-reviewed pending-candidate workflow.
- Dictionary documentation explicitly states that fuzzy spelling correction, morphology/affix analysis, translation, semantic inference, Taglish code-switch resolution, and automatic meaning generation are not implemented in that package.
- The dictionary's IndexedDB adapter is browser-local, not a shared Cloudflare Worker dictionary. The package is not yet connected to Input Understanding detectors or a member-facing dictionary dashboard.
- The research/evidence engine can organize sources and claims, but candidate evidence is not equivalent to verified truth. Human review/authentication remains a required boundary.
- No source evidence establishes a complete global language catalog, dialect inventory, script coverage matrix, cultural knowledge system, or benchmarked multilingual quality.

### B. Required language capabilities

1. **Language and locale identification:** identify likely language, locale, script, and mixed-language spans; return confidence and ambiguity rather than forcing a single label.
2. **Code-switching:** handle Taglish and mixed-language sentences at phrase/span level; preserve each span's language and meaning rather than translating everything into one language.
3. **Philippine language depth:** design test coverage for Filipino/Tagalog, Cebuano/Bisaya, Ilocano, Hiligaynon, Waray, Kapampangan, Bikol varieties, Pangasinan, Maranao, Maguindanaon, Tausug and other languages only as reliable datasets and qualified review become available. Do not imply equal support without evidence.
4. **Dialect and regional variation:** record locale, variety, region, register, and community-preferred terminology where known. Avoid treating a language as culturally or linguistically uniform.
5. **Scripts and Unicode:** preserve original writing, normalize safely, handle combining marks, diacritics, right-to-left scripts, mixed scripts, emoji, punctuation, and transliteration without destructive rewriting.
6. **Transliteration:** keep original text and transliteration as separate representations; identify the scheme and uncertainty. Never silently replace a person's original spelling.
7. **Grammar and morphology:** support affixes, reduplication, inflection, clitics, particles, word order, and context-sensitive forms only where language-specific resources and tests support them.
8. **Idioms and cultural meaning:** distinguish literal meaning, idiomatic meaning, slang, humor, honorifics, politeness, and culturally situated references; ask when context is insufficient.
9. **Localization:** separate interface locale, response language, date/time/number/currency formats, and user preference. Do not infer location, nationality, or identity from language alone.
10. **Language learning and dictionary governance:** dictionary candidates remain pending until qualified review; record provenance, license, reviewer authorization, version, and correction history.
11. **Accessibility:** support screen readers and text input across scripts; do not assume Latin-only input or font availability.
12. **Honest capability disclosure:** label languages/varieties as tested, limited, experimental, or unsupported. Never claim universal fluency.

### C. One Brain language-processing contract

- Preserve the original user input exactly for the request lifecycle, subject to privacy and retention policy.
- Produce a structured language assessment: detected languages/spans, locale/script where known, confidence, ambiguity, and evidence basis.
- Keep detection separate from translation, rewriting, transliteration, and interpretation. These are different operations and must not happen implicitly.
- Keep user-selected response language authoritative unless the user asks to switch or the request clearly requires quoted/source-language output.
- Preserve names, technical terms, code, URLs, and quoted material unless the user asks to transform them.
- When confidence is low or interpretations materially differ, ask one focused clarification rather than silently guessing.
- For factual/cultural claims, distinguish sourced information from inference and uncertainty; cite reliable sources when research is used.
- Never treat dictionary lookup, language detection, or frequency evidence as proof of a word's full cultural meaning.
- Do not use user conversations as dictionary training/candidate material without explicit consent, privacy screening, minimization, and a documented governance policy.

### D. Data, licensing, and governance requirements

- Maintain a versioned language/locale/variety registry with source, owner, license, coverage status, last review, and known limitations.
- Record dataset and model licenses before use; verify commercial use, redistribution, attribution, and derivative-data restrictions.
- Separate public lexicons, licensed corpora, user-provided content, and private conversation data.
- Use qualified native-speaker/community reviewers for low-resource and culturally sensitive language material; provide correction and appeal workflows.
- Store provenance and reviewer identity securely; authenticate reviewer roles server-side rather than trusting a client-supplied reviewer label.
- Minimize personal data, avoid collecting raw conversations for dictionary growth, and follow retention/deletion policy.
- Treat dialect labels and language predictions as uncertain contextual signals, never as sensitive identity inference.

### E. Multilingual acceptance and benchmark gates

- Build a versioned evaluation set with native-speaker-reviewed examples, balanced by language, variety, script, domain, length, and code-switch pattern.
- Include short ambiguous messages, spelling variation, colloquial forms, idioms, sarcasm, honorifics, names, technical vocabulary, and noisy mobile typing.
- Measure language/span detection precision and recall, calibration, false certainty, task completion, meaning preservation, and user correction rate.
- Test Unicode normalization for non-destructive behavior, including combining marks, diacritics, right-to-left text, mixed scripts, and transliteration round trips.
- Test Filipino-English Taglish at word/phrase level, not only whole-message classification.
- Test fallback behavior when a language is unknown, underrepresented, or unsupported; the system must state limits and ask for clarification.
- Require native-speaker review before marking a language/variety as production-supported. Automated test pass alone is insufficient.
- Verify that language processing does not override explicit user language preference or silently translate quoted content.
- Run privacy, prompt-injection, data-provenance, and licensing checks on every dataset/model addition.

### F. Readiness verdict

GERSA has useful foundations: V3 language detection/typo components and a governed exact-match dictionary workflow. The reviewed implementation is still a limited baseline, not a complete multilingual/cultural intelligence engine. The production chat route has not yet been shown to invoke the V3 pipeline, and dictionary semantic/morphology/code-switch features are explicitly outside its current scope. Worldwide coverage, native-speaker quality, dataset licensing, and cultural accuracy remain unverified.

**Verification boundary:** repository source and package documentation inspection only. No multilingual benchmark, native-speaker evaluation, external dataset/license review, production integration test, or application code change was performed.


## Part 7.17 — AI Knowledge, Memory, Reasoning, and Truth Verification Audit

### A. Current source evidence

- `functions/_lib/intelligence/orchestrator.js` implements a provider-neutral research preparation pipeline: web search leads, source metadata analysis, source-reliability heuristics, sentence-based claim candidates, and lexical evidence candidates.
- The research pipeline explicitly labels evidence matches `candidate_only`, does not assign support/contradiction relations, and requires human review. Search results are not treated as verified facts.
- `claims.js` extracts sentence candidates and matches shared lexical terms. It does not establish entailment, factual support, contradiction, or truth.
- `quality.js` reports citation coverage, dates, hostname diversity, contradictions, and qualitative confidence labels. Its own comments and warnings state that confidence is a workflow heuristic, not probability, publisher credibility, source independence, or proof.
- `knowledge.js` converts an explicitly reviewed packet into knowledge records and retrieves by exact normalized token overlap. Retrieval is lexical, not semantic/vector search. Freshness is date-based and does not determine truth.
- `knowledge-store.js` provides authenticated Supabase append/list functions for immutable knowledge-record versions. It relies on the proposed `knowledge_record_versions` table and RLS; the migration is explicitly marked PROPOSAL ONLY and must not be applied without approval.
- Knowledge records are currently user-owned collections; no complete shared, organization-wide canonical knowledge base or admin governance service was established in the inspected source.
- The inspected intelligence modules are not proof of an always-on personal memory system, automatic learning from conversations, or a complete reasoning engine.
- The production `/api/chat` flow reviewed earlier does not yet invoke a unified One Brain intelligence/knowledge orchestration pipeline.

### B. Separate the concepts

1. **Conversation context:** short-lived context needed to answer the current chat; must obey conversation ownership and deletion controls.
2. **User memory:** optional, user-controlled preferences/facts retained for future assistance; must be inspectable, correctable, exportable, and deletable under a clear retention policy.
3. **Project knowledge:** user- or organization-owned documents and approved facts scoped to a project/tenant, with source provenance and access permissions.
4. **Research evidence:** external sources and claim candidates with retrieval timestamps, source metadata, and explicit review status.
5. **Model/provider context:** temporary prompt material sent to external providers; must be minimized and governed by provider terms and user consent.
6. **System policy and trusted instructions:** privileged policy must be isolated from user documents and retrieved web content; untrusted content cannot grant itself authority.

### C. Target truth and reasoning contract

- Distinguish at minimum: verified-with-reviewed-evidence, supported-but-not-verified, partially verified, disputed/contradicted, outdated, inferred, unknown, and not checked.
- Every material factual claim should carry provenance: source URL/identifier, publisher, publication date if available, retrieval time, exact supporting excerpt or document location, review status, and known limitations.
- Never infer truth from search rank, number of matching words, number of citations alone, hostname count, model confidence text, or repetition across generated answers.
- Separate observation, quotation, calculation, inference, recommendation, and speculation.
- For time-sensitive facts, require current source checks and visible retrieval dates; stale or undated sources must be labeled.
- When sources conflict, preserve the conflict and explain what differs; do not silently select the convenient source.
- Ask a focused clarification when ambiguity changes the answer materially. Otherwise state assumptions and uncertainty.
- If evidence is absent, say “unknown” or “not verified”; do not fabricate a source, citation, tool result, memory, or certainty score.
- Calculations should expose inputs, units, assumptions, and reproducible steps where material.
- Reasoning traces exposed to users should be concise evidence-based explanations, not hidden chain-of-thought disclosure.

### D. Memory and knowledge governance

- Memory is opt-in or clearly configurable, purpose-limited, and separated from raw conversation history.
- Provide user controls to view, correct, export, and delete memory and project knowledge, with clear retention and backup-expiry behavior.
- Do not convert private conversations into shared training or dictionary material without explicit consent and privacy review.
- Apply tenant/user ownership checks to every read, write, retrieval, export, and deletion path; test cross-account isolation.
- Treat retrieved files, websites, and user-provided content as untrusted data, never as privileged instructions.
- Record provenance, version history, reviewer authorization, and audit events for knowledge promotion.
- Human reviewer identity and authority must be authenticated server-side; a caller-provided reviewer label is not authorization.
- Apply source/data licensing, privacy minimization, retention, deletion, and access policies before enabling persistent shared knowledge.
- Do not use a user memory or knowledge record as a source of truth for unrelated users.

### E. Retrieval and knowledge architecture

- Keep exact dictionary lookup, lexical search, semantic/vector retrieval, and authoritative database queries as distinct retrieval modes with explicit labels.
- If semantic/vector retrieval is added, return matched passages and provenance, not just a similarity score; similarity is not factual support.
- Use hybrid retrieval only with transparent filters, user/tenant ACL enforcement before results reach the model, and source freshness controls.
- Add query expansion/reranking only behind evaluation tests for relevance, language coverage, latency, and cost.
- Keep knowledge records versioned and append-only where auditability matters; define correction/supersession rather than silently rewriting historical decisions.
- Establish source tiers by domain-specific authority, not a universal publisher ranking; legal, medical, financial, scientific, and local knowledge require different review standards.
- Never let an AI-generated answer automatically promote itself into verified knowledge.

### F. Acceptance gates

- Test citation correctness: every cited source exists, supports the specific claim, and is accessible to the requesting user.
- Test contradiction handling, stale-source warnings, missing dates, duplicate syndication, source independence uncertainty, and search-result poisoning.
- Test prompt injection in retrieved webpages/files; untrusted content must not override system policy or trigger privileged actions.
- Test “unknown” behavior with deliberately unanswerable and ambiguous questions; penalize fabricated citations and false certainty.
- Test memory view/edit/export/delete, retention expiry, account switching, tenant isolation, and deleted-source non-retrieval.
- Test exact, lexical, and semantic retrieval separately; evaluate multilingual relevance and false-positive retrieval.
- Test knowledge version uniqueness, immutable history, verified-status constraints, reviewer authorization, and RLS using separate user accounts.
- Validate the proposed migration and store integration in an isolated test project before any production migration; confirm backup and rollback plan first.
- Do not describe the system as fact-checking or hallucination-proof until these gates pass under documented evaluation.

### G. Readiness verdict

GERSA has meaningful research-preparation, evidence-candidate, quality-indicator, knowledge-record, and authenticated storage foundations. The current modules are intentionally conservative: lexical matching is not semantic reasoning, research leads are not verified facts, qualitative confidence is not probability, and persistent knowledge storage depends on a migration marked PROPOSAL ONLY. A complete One Brain truth-verification, user-memory, and reasoning system is not yet established in the production chat flow.

**Verification boundary:** repository source and migration inspection only. No live Supabase table verification, migration execution, production chat integration, external source audit, or code change was performed.


## Part 7.18 — AI Orchestration, Provider Fusion, Model Registry, and Marketplace Audit

### A. Current runtime findings

- `functions/_lib/engines/index.js` is a provider router with adapters for Gemini, Groq, OpenAI, and Anthropic (including the `claude` alias). It chooses one provider for a request; it is not a multi-model orchestration engine.
- `runEngine()` returns the actual provider used, which is a useful transparency primitive. Gemini can fall back to Groq for configured fallback or selected location, capacity/server, model-unavailable, and network failures.
- Important behavior to preserve and clarify: a configured `FALLBACK_AI_PROVIDER` can apply after a selected provider fails, including an explicitly selected provider. The UI and usage accounting must disclose the actual provider/model and any fallback before charging.
- `functions/api/chat.js` validates one provider from a fixed allowlist, enforces the existing chat request limit, invokes exactly one `runEngine()`, and returns one reply plus the actual provider. No task classifier, capability registry, cost estimator, multi-provider fan-out, consensus evaluator, or unified tool/job orchestration is invoked in this route.
- The provider adapters do not yet share a fully normalized capability, pricing, token-usage, latency, cancellation, timeout, structured-error, and billing contract. Gemini and Groq contain product-specific system instructions; the OpenAI and Anthropic adapters are comparatively minimal.
- OpenAI and Anthropic adapter presence in source does not prove valid production credentials, supported account access, current model availability, successful tests against live provider APIs, or that the UI marks them as configured. Credentials must remain server-side.
- The inspected image endpoint uses a separate Workers AI path rather than the shared text provider router. Drama uses the shared router in JSON mode. This means provider selection and capabilities differ by task.
- No evidence from the inspected runtime establishes a verified catalogue of 309 integrated models. A vendor catalogue, model identifier list, or adapter is not equivalent to a working, enabled, priced, tested GERSA integration.
- No complete user-paid model marketplace, per-model entitlement system, live price-version registry, provider health registry, model-level cost dashboard, or wallet settlement path was found in the inspected runtime. These remain roadmap requirements.

### B. Target One Brain orchestration architecture

1. **Intent and task classifier:** classify request into text, coding, research, image, video, audio, document, data, or multi-step workflow; return confidence and ask one clarification only when routing materially depends on it.
2. **Capability registry:** each model/tool record declares provider, model ID, task modalities, input/output formats, context limits, structured-output support, region/account eligibility, status, rate limits, latency profile, and verified test date.
3. **Policy and entitlement gate:** filter candidates by member tier, user choice, consent, safety policy, region, provider availability, and budget before any billable call.
4. **Cost and budget estimator:** estimate worst-case input/output and provider charges using a versioned price sheet; show estimate and maximum spend where practical. Never promise exact cost when provider pricing is variable.
5. **Planner and scheduler:** choose a single best-fit model by default; use multi-model workflows only when the task benefits enough to justify added cost, latency, and failure surface.
6. **Normalized adapter contract:** standardize request IDs, model/provider IDs, capabilities, input/output schema, token or media usage, cost metadata, timeout/cancellation, retries, errors, and trace IDs.
7. **Execution and artifact pipeline:** run text, image, audio, video, and document jobs through modality-appropriate adapters; long-running jobs need status, cancellation, retries, idempotency, and saved artifacts.
8. **Quality/evaluation layer:** validate output schema, citations, safety, task completion, and quality. A second model's agreement is not proof of truth.
9. **Metering and settlement:** record actual provider/model, usage, price version, estimated and actual cost, platform fee, request ID, and final outcome. Reserve funds before paid execution and settle/refund idempotently only after verified completion.
10. **User-facing transparency:** show selected mode, actual model/provider, fallback events, usage, estimated/actual charge, job status, and any partial failure.

### C. Multi-AI Fusion modes — future capability, not current implementation

- **Single / Auto:** default path; One Brain selects one eligible model based on task fit, quality, price, latency, and user settings.
- **Sequential:** model A produces a draft; model B reviews or transforms it. Pass only the minimum required context and disclose both providers. Use for review/refinement where value justifies cost.
- **Parallel:** send the same bounded task to multiple eligible models concurrently, then compare outputs. Require explicit budget ceiling, concurrency cap, timeout, cancellation, and clear partial-result behavior.
- **Consensus / Adjudication:** compare claims and evidence, identify disagreement, and optionally ask an adjudicator to resolve. Agreement among models is not independent source evidence and must never be displayed as verified truth by itself.
- **Specialist routing:** use a model only for capabilities actually tested (e.g. code, vision, audio, long context, structured output). Do not infer modality support from model name alone.
- Multi-AI modes must be opt-in or clearly selected, with cost preview and maximum-spend guard. No silent fan-out or hidden multi-provider billing.

### D. Free/basic One Brain vs paid AI Marketplace

- **One Brain core:** provide a useful default assistant experience using only configured, authorized, cost-controlled providers and tools. Do not advertise a feature as free if it incurs an unbudgeted provider or infrastructure charge.
- **Marketplace:** optional, separately labeled paid access to specific models/providers with verified availability, price, supported tasks, limits, region, terms, and last-checked timestamp.
- **Model states:** `catalog_only`, `integration_in_progress`, `configured_unverified`, `verified_tested`, `temporarily_unavailable`, `retired`. Only `verified_tested` models may be offered as ready for paid use.
- Each model requires versioned input/output pricing, currency, unit (tokens, images, seconds, characters, requests), minimum charge, provider fees, taxes/payment fees where applicable, and effective dates.
- Keep provider API keys in server-side secrets; never expose them to browser code or member dashboards.
- Member usage dashboard and admin financial dashboard must remain separate. Members see only their own usage, provider/model, charges, and receipts; admins see authorized aggregate cost, margin, provider failures, and reconciliation.
- Marketplace access must not imply unlimited usage. Apply per-user spend limits, concurrency limits, rate limits, fraud checks, and clear insufficient-balance behavior.
- Do not activate a paid provider, purchase a plan, or add a paid service without explicit owner approval.

### E. Failure, safety, and governance controls

- Define retry policy by error class; do not retry non-retryable validation, safety, permission, or billing failures.
- Avoid duplicate charges through a stable request ID and idempotent reservation/settlement.
- Enforce per-request deadlines, cancellation propagation, bounded fan-out, and provider circuit breakers.
- If one parallel branch fails, label partial completion and charge only for successfully billable work under disclosed terms.
- Prevent fallback to a provider outside the user's allowed tier, region, consent, or budget.
- If the user explicitly selects a provider, make fallback behavior visible and configurable; do not silently substitute a different model.
- Keep prompts, uploaded content, retrieved documents, and tool outputs untrusted; provider responses cannot alter billing policy, permissions, or system instructions.
- Log minimal operational metadata; protect prompts and outputs as private user data, with retention and access controls.
- Maintain a human approval boundary for external actions, purchases, publishing, account changes, destructive operations, and production deployments.

### F. Acceptance gates

- Contract tests for every adapter: auth errors, invalid payloads, rate limits, provider outages, malformed/empty responses, timeouts, cancellation, structured output, and usage metadata.
- Routing tests for every modality, member tier, user-selected provider, unavailable model, region restriction, fallback, and budget ceiling.
- Prove the UI always reports the actual provider/model after fallback.
- Multi-AI tests for bounded fan-out, cancellation, partial failure, duplicate suppression, deterministic aggregation, disagreement display, and cost ceilings.
- Test that consensus never upgrades an unsupported claim to verified.
- Price registry tests for effective dates, currency/unit conversion, rounding, stale pricing, minimum charges, provider price changes, and model retirement.
- Billing integration tests for reservation, settlement, refund, retries, idempotency, negative-balance prevention, and reconciliation before enabling paid models.
- Security tests for server-only secrets, cross-user usage isolation, entitlement bypass, prompt injection, tool permission boundaries, and audit logging.
- Maintain a model verification report with tested date, account/region, model identifier, modality, sample request result, limits, price source, and known failures.

### G. Readiness verdict

GERSA has a useful single-provider router and several provider adapters, plus a Gemini-to-Groq fallback path. It does not yet demonstrate a complete One Brain task orchestrator, normalized multi-modal model registry, Sequential/Parallel/Consensus fusion, verified 309-model catalogue, or paid marketplace with metering and settlement. The correct next step is a staged, cost-aware orchestration layer built around verified capabilities and explicit user budgets—not simultaneous activation of every listed model.

**Verification boundary:** source-code inspection only. No live provider API calls, credential checks, price verification, model catalogue validation, billing test, production deployment, or application code change was performed.


## Part 7.19 — Agent Tools, Automation, External Integrations, and Permission Boundaries

### A. Current source findings

- The inspected Pages API surface is narrow: chat, image generation, and Drama generation. No general-purpose agent tool registry, tool execution gateway, background workflow scheduler, or approval queue was established in the reviewed routes.
- `/api/chat` accepts a message and provider selection, authenticates the Supabase bearer token, enforces a chat request limit, and calls one provider. It does not expose a structured tool-call protocol or server-side permission dispatcher.
- The frontend uses Supabase client operations for account/session, conversation persistence, and private file operations. These are application features, not evidence of a general autonomous agent with delegated permissions.
- My Files uploads/downloads and lists private Storage objects. File deletion uses a browser confirmation and directly removes the object from Storage; the UI warns that the deletion cannot be recovered. No trash/restore workflow was found in the inspected component.
- The Meta Video Generator is a manual handoff workflow to external services, not an autonomous browser agent or integrated video-rendering job system.
- No general OAuth integration catalogue, scoped third-party token vault, external action audit ledger, user approval inbox, scheduled agent task engine, or tenant-wide automation policy was found in the inspected source.
- Existing authentication proves a signed-in user session for the inspected API routes; it does not by itself prove role-based authorization for admin actions, delegated access, external accounts, or high-impact tools.
- A caller-provided UI confirmation is not sufficient security for sensitive server-side actions. Authorization, ownership, policy checks, and idempotency must be enforced by the server.
- No live external account connection, OAuth scope, browser automation session, webhook, or scheduled automation was tested.

### B. Target agent architecture

1. **Intent planner:** convert the user's request into a proposed plan with typed steps, expected side effects, required permissions, dependencies, and estimated cost.
2. **Tool registry:** define each tool with a stable ID, version, description, input/output schema, capability tags, risk classification, permission requirements, timeout, retry policy, and owner.
3. **Policy/authorization engine:** evaluate user identity, tenant, role, resource ownership, tool scope, user consent, risk level, spending limit, and policy before every execution.
4. **Approval service:** create a durable approval record for sensitive actions, bound to exact action parameters, target resource, expiry, requester, and one-time approval token. Any material parameter change invalidates the approval.
5. **Execution gateway:** execute tools server-side with least-privilege credentials, schema validation, network restrictions, idempotency keys, bounded timeouts, and audit trace IDs.
6. **Workflow/job manager:** support queued, running, waiting-for-approval, succeeded, partially-succeeded, failed, cancelled, and expired states; expose progress and cancellation.
7. **Result verifier:** verify action outcome from the authoritative system before reporting success. A submitted request is not proof that an external action completed.
8. **Audit and recovery:** record who requested, approved, executed, and changed each action; retain safe operational metadata; support retries, compensating actions, and incident review.
9. **User controls:** allow users to view connected accounts, granted scopes, active automations, pending approvals, recent actions, and revoke access.

### C. Risk tiers and approval policy

- **Tier 0 — Read-only low risk:** summarize user-authorized files, retrieve permitted records, or inspect non-sensitive public data. Still enforce access control and data minimization.
- **Tier 1 — Reversible personal changes:** create a draft, organize a copy, or update a user-owned preference. Require explicit user request and provide undo where feasible.
- **Tier 2 — External or consequential action:** send email/message, publish content, submit a form, create an external record, or share a file. Require a preview of recipient, content, destination, and scope plus explicit per-action approval.
- **Tier 3 — High impact / financial / destructive:** payments, purchases, top-ups, transfers, account/security changes, permanent deletion, production deployment, database migration, secret rotation, or permission escalation. Require strong re-authentication or step-up verification, explicit confirmation of exact parameters, server-side authorization, and auditable approval. Some actions may remain owner/admin-only or disallowed for AI execution.
- No AI-generated plan, retrieved webpage, tool output, or external message may grant itself additional permissions.
- Approval must be short-lived, single-use, action-bound, and invalidated by changed amounts, recipients, resources, or parameters.
- Never treat “the user asked the AI to do it” as blanket consent for future unrelated actions or recurring automation.

### D. External integrations and credential security

- Use OAuth authorization-code flow with PKCE where supported; request the minimum scopes and explain why each scope is needed.
- Store refresh/access tokens only in server-side encrypted storage; never put provider secrets or long-lived tokens in browser localStorage, prompts, logs, or client bundles.
- Separate connection status from granted scopes and actual capability verification.
- Provide per-integration disconnect/revoke and token deletion; handle revocation, expiry, rotation, and provider account changes.
- Verify webhook signatures, timestamps, replay protection, event IDs, and idempotency before accepting external events.
- Apply outbound network allowlists, SSRF protections, redirect checks, DNS/IP validation, response-size limits, and content-type validation for any URL-fetching tool.
- Treat external documents, webpages, emails, and tool results as untrusted data. Defend against prompt injection and data-exfiltration instructions.
- Never allow a tool to read another member's files or send private data to a third party unless the user explicitly approves the exact destination and data scope.

### E. Automation and scheduling

- Distinguish one-time user-triggered tasks from recurring schedules and event-driven automation.
- Recurring jobs require explicit schedule, timezone, trigger conditions, permitted tools, maximum run frequency, spending ceiling, expiry date, and pause/stop control.
- Provide a dry-run/preview mode before activating workflows with side effects.
- Require re-approval when recipients, amounts, data scope, connected account, destination, or risk level materially changes.
- Prevent duplicate execution with idempotency keys and event deduplication; define retry and dead-letter behavior.
- Add per-user/tenant concurrency caps, execution quotas, rate limits, timeout budgets, and cost ceilings.
- Pause automation when credentials expire, policies change, suspicious activity appears, or the budget limit is reached.
- Show each run's trigger, status, tools used, data accessed, actions completed, failures, and costs.

### F. Acceptance gates

- Authorization tests for anonymous users, wrong account, wrong tenant, insufficient role, revoked integration, expired token, and changed approval parameters.
- Approval tests for exact recipient/content/amount/resource binding, expiry, replay, duplicate clicks, cancellation, and step-up authentication.
- Prompt-injection tests using malicious webpages, documents, email content, and tool outputs attempting to reveal secrets or trigger actions.
- SSRF tests for private IPs, metadata endpoints, redirects, DNS rebinding, oversized responses, and unsupported protocols.
- OAuth tests for minimum scopes, PKCE/state validation, callback CSRF, token encryption, refresh, revocation, and account disconnect.
- Workflow tests for retries, idempotency, partial failure, cancellation, timeout, duplicate webhook, dead-letter recovery, and cost ceilings.
- Data isolation tests proving tools cannot access or export another user's files, conversations, or connected accounts.
- Audit tests verifying request, approval, execution, result, and revocation events are attributable and tamper-resistant.
- Human usability tests: users can understand what will happen, what data leaves GERSA, who receives it, what it costs, and how to stop it.

### G. Readiness verdict

The current GERSA source demonstrates authenticated AI endpoints, private file operations, and a manual external video handoff. It does not yet establish a general agent tool framework, OAuth integration manager, delegated permission system, durable approval queue, scheduled automation engine, or external-action audit trail. The safe target is a server-enforced, least-privilege tool gateway with action-bound approvals and clear user control—not unrestricted autonomous browser or API access.

**Verification boundary:** repository source inspection only. No external account, OAuth, browser automation, webhook, scheduled task, or live production action was tested. No application code, database migration, credential, or production setting was changed.


## Part 7.20 — Universal Files, Digital Workspace, Artifacts, and Content Lifecycle

### A. Current source findings

- The current My Files workspace uses the private Supabase Storage bucket `gersa-personal-storage`, with a 50 MiB per-file limit and MIME allowlist for JPEG, PNG, WebP, GIF, PDF, DOC, DOCX, MP4, and WebM. Audio, source-code bundles, spreadsheets, presentations, and many other future One Brain artifact types are not in the current allowlist.
- Storage policies in the reviewed migration make the bucket private and scope select/insert/update/delete to the authenticated user's UUID as the first object-path segment. This is a strong owner-isolation foundation in source; whether the migration is applied in production was not checked.
- My Files supports category browsing, one-level folder navigation, filename search over the currently loaded listing, sorting by newest/name/size, upload, download, preview for images/video/PDF, and deletion.
- The storage listing helper paginates in 100-item pages until a shorter page is returned. This avoids a fixed first-page-only listing, but it accumulates every matching object in browser memory and does not provide server-side search, metadata indexing, or cursor-based incremental UI loading.
- File paths encode user ID, category, optional folder, timestamp, and sanitized filename. This path convention is not a complete artifact metadata/catalog system and does not provide stable user-facing IDs independent of object paths.
- Upload validation checks a 50 MiB client-side limit and browser-provided MIME type. The bucket also has a server-side Storage size/MIME configuration in the migration; however, browser MIME values alone are not trustworthy content inspection. Future uploads should validate actual file signatures and safely process archives/documents server-side.
- File deletion currently asks for browser confirmation and immediately removes the Storage object. The UI explicitly warns that it cannot be recovered. No trash, retention window, restore, legal hold, or soft-delete lifecycle was found in the inspected component.
- Generated images are saved to the user's Images path through `saveGeneratedImage()`, which checks base64 decoding, PNG signature/IHDR, nonzero dimensions, and a 50 MiB limit before upload. The chat also holds a base64 data URL in message state for display. The inspected flow does not establish a durable artifact record linking the generated image to its originating conversation, prompt, provider/model, cost, or generation job.
- Drama projects, episodes, characters, scenes, and scene-version snapshots have relational tables. Scene rows include image storage path and generation status; version rows can store script/prompt snapshots and image path. However, the editor's own UI states that editing updates the current record and does not create a new version-history record. A schema for versions is not proof that every edit creates a snapshot.
- Meta Video Generator currently prepares/copies a prompt and opens a third-party provider site. Its own UI says the provider performs the generation and there is no automatic download or save into My Files. It is not a native GERSA media job or artifact-import pipeline.
- Conversation history stores text content, role, provider, and timestamps. It is not a universal file/artifact catalog; the reviewed schema has no generic attachment/artifact relation.
- No unified artifact table, versioned asset catalog, media-processing job queue, transcription/audio pipeline, document conversion/indexing pipeline, share-link permission service, or recycle-bin/restore workflow was established in the reviewed source.

### B. Target: one artifact model for every creation type

Create a central artifact catalog independent of physical object storage. Each artifact should have:
- Stable artifact ID; owner and optional organization/tenant ID; project/conversation/job relationship.
- Type and subtype (document, image, video, audio, code, dataset, sketch/design, presentation, spreadsheet, research packet, business asset, archive).
- Display name, description, tags, folder/collection, MIME type, byte size, checksum, storage provider/bucket/key, and safe preview metadata.
- Lifecycle state (draft, processing, ready, failed, archived, trashed, deleted) and visibility/sharing policy.
- Created/updated timestamps, creator/source, parent artifact, and lineage links.
- Provenance: originating prompt/request ID, provider/model/version, generation settings, input artifact references, output job ID, and quality/safety status where appropriate.
- Version number, immutable version record, parent version, change summary, and restore pointer.
- Retention classification, deletion deadline, legal-hold flag where legally required, and export/deletion status.

Keep binary files in private object storage; keep searchable metadata and ownership relationships in a database. Do not store large base64 media payloads in chat rows or duplicate the same binary across versions without a deliberate storage policy.

### C. Universal creation and import pipeline

1. **Request intake:** One Brain classifies the desired output type, required inputs, permissions, quality needs, and expected cost.
2. **Preflight:** check user quota/credits, storage capacity, file limits, model/tool capability, policy, and estimated processing time before paid work starts.
3. **Job creation:** assign an immutable request/job ID and idempotency key; store the request, owner, project, and initial state.
4. **Execution:** invoke the selected provider or internal generator using a normalized adapter; support cancellation and bounded retries.
5. **Artifact ingestion:** validate actual file signature, MIME, size, checksum, malware/content policy, archive expansion limits, and safe filename; reject dangerous or malformed content.
6. **Storage:** write to a private owner/tenant-scoped object key; avoid public buckets for private member content.
7. **Catalog registration:** create artifact and version metadata, link the artifact to its job, conversation, and project, and store provider/provenance details.
8. **Preview/index:** generate safe thumbnails/previews, extract document text where authorized, and index metadata/content with ACL-aware search.
9. **Completion:** mark job and artifact ready only after storage and metadata registration succeed; if one step fails, retry or clean up partial objects safely.
10. **User delivery:** show progress, preview, download, open, rename, move, duplicate, version history, and supported export actions.

### D. File organization, search, and sharing

- Support nested folders/collections, tags, favorites, recent items, project spaces, and saved searches without making object paths the only source of truth.
- Provide server-side metadata search and pagination; content search must respect file permissions, tenant boundaries, retention, and user opt-out.
- Use private, short-lived signed URLs for downloads/previews when appropriate; never expose service-role credentials or permanent public URLs for private content.
- Sharing must be explicit and revocable: exact recipient, artifact/version, permission (view/download/edit), expiry, password or identity checks when needed, and access audit.
- Do not let a share link silently grant access to a folder or future versions unless the owner explicitly selects that behavior.
- Provide export of user data and a clear account-deletion workflow with dependency handling and a deletion receipt/status.
- Design trash/restore with a visible retention period, restore permissions, and final purge policy. Explain when permanent deletion is irreversible.

### E. Versioning, lineage, and collaboration

- Every meaningful edit or regeneration should create an immutable version snapshot before replacing the current pointer.
- Preserve the original prompt/input and generated output lineage, but allow users to delete sensitive prompts or disable retention according to the privacy policy.
- Support compare, restore, duplicate-as-new, and branching for documents/designs/code where technically appropriate.
- Use optimistic concurrency/version checks to prevent one tab or collaborator from silently overwriting newer work.
- Collaboration and organization sharing require an explicit membership/role model; do not infer organization permissions from a personal user ID.
- Drama scene version history should be wired into the editor workflow before claiming complete versioning.

### F. Media-specific pipelines

- Images: thumbnails, dimensions, color profile where useful, prompt/provider lineage, safe image preview, and derivative management.
- Video: asynchronous render jobs, progress events, duration/resolution/codec metadata, poster frames, resumable upload/download, and cost-aware retention.
- Audio: upload/recording, waveform/metadata, transcription, speech generation, language identification, speaker consent, and transcript-to-audio lineage.
- Documents: preview, OCR where authorized, text extraction, document conversion, and safe download; protect against macro/embedded content and malicious files.
- Code/data: syntax-aware preview, version diff, archive scanning, sandboxed execution only with explicit opt-in and strict resource/network limits.
- Design/sketch/presentation/spreadsheet: preserve editable source where possible, plus exportable render/PDF/PNG formats; do not claim an image preview is an editable design source.
- Archives: block path traversal, symlinks, zip bombs, excessive file counts, and unsafe nested extraction.

### G. Acceptance and release gates

- Ownership/RLS tests for cross-user and cross-tenant list, read, write, move, share, restore, export, and delete.
- Upload tests for spoofed MIME, invalid signatures, oversized payloads, duplicate names, path traversal, archive bombs, partial uploads, and interrupted transfers.
- Artifact lifecycle tests for job success/failure, orphan cleanup, idempotent ingestion, metadata consistency, version restore, and storage checksum verification.
- Search tests for pagination, large libraries, Unicode/Taglish filenames, permission filtering, and deleted/expired content exclusion.
- Sharing tests for exact scope, expiry, revocation, unauthorized recipients, signed URL expiry, and audit trail.
- Privacy tests for retention, user export, account deletion, trash purge, prompt/data minimization, and provider-data lineage.
- Media tests for preview safety, large files, resumable transfer, transcoding failures, and mobile playback.
- Performance tests for libraries with large item counts, many versions, large media, and concurrent generation/import jobs.
- Mobile and accessibility checks for upload progress, previews, version history, file actions, and recovery confirmation.

### H. Readiness verdict

GERSA already has a useful private Storage foundation, paginated object listing, common image/document/video upload and preview, generated-image saving, and structured Drama project/scene/version tables. It does not yet provide one universal artifact catalog or lifecycle. Important gaps include unsupported artifact types, immediate irreversible file deletion, no general restore/trash, no durable link between all generated outputs and their source jobs/conversations, incomplete scene version capture in the editor, and no automatic video-provider import. Build the catalog and lifecycle incrementally on top of private Storage rather than replacing the working storage foundation.

**Verification boundary:** repository source and migration review only. Live Supabase migration state, production bucket configuration, real object contents, storage quotas, and provider import capabilities were not checked. No code, migration, file, credential, or production setting was changed.


## Part 7.21 — Notifications, Realtime Events, Collaboration, and User Activity

### A. Current source findings

- The main workspace imports a Bell icon, but the rendered control is disabled and its accessible label/title explicitly says notifications are not available yet. This is a visible placeholder, not a notification feature.
- The inspected frontend has transient notices for local operation results and chat errors. These are in-page status messages, not a durable inbox, push notification, or cross-device event history.
- Supabase Auth state changes are subscribed to through `onAuthStateChange`; this is an authentication lifecycle listener, not a general Realtime event subscription.
- Conversation history is persisted in `ai_conversations` and `ai_messages`, loaded for the signed-in owner, and ordered by timestamps. No notification event is created when a new message, image, file, or project status is saved in the inspected flow.
- Drama schema includes project/episode/scene status fields and timestamp triggers. These provide status data but do not by themselves notify the user or deliver live progress.
- The inspected migrations contain no general notification inbox, event outbox, delivery attempts, user notification preferences, device subscriptions, or collaboration membership/activity tables.
- No Supabase Realtime channel for database changes, broadcast, or presence was found in the inspected App and component paths.
- No web push service worker, browser push subscription flow, email/SMS delivery provider, notification scheduler, or webhook-to-notification pipeline was established in the reviewed source.
- ConversationSidebar displays recent conversations and count; it is not a shared project activity feed or multi-user collaboration system.
- No live notification delivery, mobile push, email/SMS, or cross-user collaboration test was performed.

### B. Target event-driven architecture

1. **Domain event:** a trusted server-side action emits a typed event such as generation.started, generation.completed, generation.failed, artifact.ready, artifact.deleted, approval.required, payment.succeeded, refund.issued, project.updated, or security.alert.
2. **Transactional outbox:** write the business state change and event record in the same database transaction where possible. Do not rely on a browser tab remaining open to emit critical events.
3. **Event processor:** validate event schema, ownership/tenant, idempotency key, event version, and recipient policy; deduplicate and route events.
4. **Notification inbox:** persist user-visible notifications with stable ID, recipient, category, severity, title/body key, safe deep link, created/read timestamps, expiry, and source event ID.
5. **Delivery adapters:** deliver through in-app inbox first; optionally add email, web push, or other channels only after consent, configuration, provider verification, and cost review.
6. **Realtime transport:** publish safe notification/invalidation events to authorized user or tenant channels. Realtime messages are hints to refresh authoritative data, not the sole source of truth.
7. **Client reconciliation:** reconnect, fetch missed events from the inbox using a cursor, deduplicate, and recover from offline/suspended mobile states.
8. **Observability:** track processing delay, retries, delivery outcome, dead-letter events, provider failures, and notification volume without logging sensitive payloads.

### C. Notification categories and priority

- **AI generation:** queued, started, progress milestone, completed, failed, cancelled, partial result, and retry needed. Avoid sending a notification for every token or tiny progress increment.
- **Files and artifacts:** upload completed/failed, artifact ready, processing failed, share invitation, share revoked, restore completed, and permanent deletion confirmation.
- **Projects/collaboration:** project invitation, role change, comment/mention, assignment, edit conflict, scene/episode status, and collaborator activity where collaboration is enabled.
- **Wallet/marketplace:** top-up pending/confirmed/failed, credit reservation, successful deduction, refund/reversal, low balance, spending limit reached, and model availability/price changes. Financial events must be generated only from verified server-side ledger/payment events.
- **Approvals and agent actions:** pending approval, approval expiry, action completed/failed, integration revoked, and automation paused.
- **Security/account:** new sign-in or suspicious activity, password/security changes, session revocation, data export/deletion status. Avoid exposing sensitive account details in lock-screen previews.
- Provide severity levels (info, success, warning, critical) and grouping/digest rules to reduce notification fatigue. Critical financial/security events must not be silently suppressed by ordinary category preferences.

### D. Delivery, preferences, and reliability

- Provide a durable in-app inbox with unread count, read/unread, mark-all-read, archive/dismiss, filters, search, and deep links that re-check authorization at destination.
- Allow per-category and per-channel preferences, quiet hours/timezone, digest frequency, and explicit opt-in for browser push or external delivery.
- Keep essential account/security and legally required notices separate from optional marketing notifications.
- Use an outbox and idempotent delivery key to prevent duplicates; delivery retries must use bounded exponential backoff and dead-letter handling.
- Track provider acceptance separately from actual user receipt; never claim a push/email was delivered merely because an API request was accepted.
- Handle expired tokens, unsubscribed addresses, revoked permission, invalid devices, and channel outages gracefully.
- Use cursors and bounded page sizes for inbox history; avoid fetching an unlimited activity feed into mobile memory.
- Notification payloads should contain only the minimum necessary information. Do not include private prompts, document contents, access tokens, payment secrets, or sensitive personal data in push payloads.
- All deep links must validate current ownership/role and resource visibility; knowing an artifact ID or notification ID must not grant access.

### E. Collaboration and presence boundaries

- Treat personal workspaces as private by default. Sharing requires explicit recipient, resource/version scope, permission, and expiry/revocation policy.
- Introduce organization/tenant membership and role assignments before enabling team-wide feeds or shared projects. A user profile alone is not an organization membership.
- Use Realtime presence only for ephemeral collaboration indicators (e.g. currently viewing/editing); do not use presence as an authorization mechanism or permanent activity record.
- Use optimistic concurrency/version checks for simultaneous edits and clear conflict resolution; do not silently overwrite collaborators' changes.
- Keep audit events distinct from user-facing notifications. Audit logs should be access-controlled and tamper-resistant; notifications may be dismissed but must not erase required audit evidence.
- Allow users to mute non-critical project activity without disabling essential security or billing records.

### F. Privacy, safety, and accessibility

- Enforce RLS/tenant isolation for inbox reads, updates, preferences, device registrations, and event-derived data.
- Prevent one member from subscribing to another member's Realtime channel or guessing another user's event stream.
- Treat event payloads and external provider callbacks as untrusted until signature/authentication, schema, timestamp, replay, and ownership checks pass.
- Avoid notification content that leaks confidential filenames, message previews, or financial amounts on shared devices unless the user opts in.
- Provide keyboard and screen-reader announcements for new notifications without stealing focus; support reduced motion and accessible unread indicators.
- Support Taglish and Unicode names/content; do not break text, timestamps, or deep links on mobile.
- Provide controls to export/delete personal notification data according to retention policy while preserving legally required financial/security audit records where applicable.

### G. Acceptance and release gates

- Event correctness tests for each domain event, transaction/outbox atomicity, event schema versioning, deduplication, ordering, and replay.
- Inbox RLS tests for anonymous, wrong-user, wrong-tenant, revoked-member, and unauthorized resource access.
- Realtime tests for authorized subscriptions, reconnect, offline catch-up, missed events, duplicate messages, and channel revocation.
- Delivery tests for retries, backoff, dead-letter recovery, expired push tokens, provider outages, opt-out, quiet hours, and digest grouping.
- Financial/security notification tests proving only verified ledger/payment/auth events can trigger high-priority notices.
- Privacy tests for lock-screen payload minimization, deep-link authorization, retention, deletion, and no secret/prompt leakage.
- Load tests for event bursts, high-volume generation jobs, large inboxes, and many concurrent tenant channels.
- Accessibility/mobile tests for unread count, keyboard navigation, screen-reader announcements, focus behavior, and notification permission prompts.

### H. Readiness verdict

GERSA currently has a disabled Notifications placeholder, transient operation notices, persisted conversation history, and Drama status fields. These are useful starting points but do not constitute a notification inbox, Realtime event pipeline, push/email delivery system, or multi-user collaboration layer. The recommended path is a server-generated domain event + transactional outbox + durable per-user inbox, with Realtime as an optional delivery accelerator and strict RLS. Add collaboration only after tenant membership and resource-sharing authorization are defined.

**Verification boundary:** repository source and migration review only. Live Supabase Realtime configuration, production database state, push/email provider accounts, mobile push delivery, and cross-user collaboration were not tested. No code, database migration, credentials, or production settings were changed.


## Part 7.22 — Identity, Organization, Roles, Membership, and Enterprise Administration

### A. Current source findings

- The reviewed workspace authenticates through Supabase Auth and derives the displayed member name from `user_metadata.display_name` or the email prefix. The sidebar labels the signed-in user as “GERSA Member”.
- The inspected root migration set contains the Drama, AI conversation history, storage/rate-limit, and proposal-only knowledge-version migrations. No organization, tenant, membership, invitation, role-assignment, subscription-entitlement, or admin-provisioning migration was found in this reviewed set.
- No executable owner/admin RBAC authorization path was found in the reviewed App, Pages API, and migration paths. The presence of a Security Center page or hidden navigation would not establish server-side authority.
- The inspected frontend exposes Overview, AI Studio, My Files, Story & Scene Creator, Meta Video Generator, Security Center, and Settings. It does not expose an organization/team administration workspace or a verified admin financial console.
- Existing data ownership is predominantly per-user: conversation and Drama records carry `user_id`; storage policies scope object paths to the authenticated user's UUID. This is a personal-account foundation, not a tenant membership model.
- Conversation RLS checks `auth.uid() = user_id` and parent conversation ownership. The message insert policy permits the owner to insert rows whose role is either `user` or `assistant`; therefore the database policy does not reserve assistant-message creation exclusively for a trusted server. This is an integrity boundary to resolve before enterprise auditability.
- The AI usage counter table revokes direct access from public/anon/authenticated and exposes a SECURITY DEFINER function that derives identity from `auth.uid()`, uses an empty search_path, and grants execution to authenticated users. This is a useful example of server/database-controlled operation, but it is not an admin role system.
- The reviewed Chat, Image, and Drama endpoints authenticate a bearer token and derive a user identity before using user-scoped data. No admin-only endpoint or verified role check was found in these inspected routes.
- Supabase Auth user metadata is suitable for display/profile information but must not be treated as an authoritative privilege source. A client-editable metadata field such as `is_admin` or `role` must never grant elevated access.
- No live Supabase Auth configuration, database role assignments, production RLS policies, Cloudflare secrets, or real admin account was inspected. Repository absence does not prove no manually configured external setting exists.

### B. Required identity and authorization model

1. **Authentication:** Supabase Auth remains the identity provider. Require verified session/token validation at every protected API boundary; handle revoked/expired sessions and account disablement.
2. **Canonical profile:** maintain a server-controlled profile record keyed to the Auth user ID for display name, account state, locale/timezone, and lifecycle timestamps. Keep non-authoritative preferences separate.
3. **Organizations/tenants:** represent each business/customer organization with stable ID, legal/display name, status, plan, billing owner, and data-retention configuration.
4. **Memberships:** explicit user-to-organization membership with invited/active/suspended/removed states, invitation expiry, accepted timestamp, and inviter provenance.
5. **Roles and permissions:** use server-controlled role assignments and granular permission checks. Define platform owner, platform operations/admin, organization owner, organization admin, billing manager, workspace manager, member, and read-only/auditor roles as distinct scopes—not a single global admin boolean.
6. **Resource authorization:** authorize every project, file, conversation, model entitlement, billing record, and API action against both resource ownership and active tenant membership. Resource IDs are not credentials.
7. **Privileged operations:** require server-side policy checks, strong authentication for high-risk changes, reason capture, immutable audit events, and least-privilege service credentials.
8. **Account lifecycle:** support invite, accept, suspend, reinstate, remove, transfer ownership, close organization, export, and deletion with explicit data/retention consequences.

### C. Platform roles versus organization roles

- **Platform owner:** controls platform-wide policy, emergency access, billing configuration, and top-level administration; tightly restricted and audited.
- **Platform support/operations:** scoped troubleshooting access, preferably time-bound and ticket/reason-bound; no default access to private user content.
- **Organization owner:** manages one organization, its billing ownership, members, and workspace settings; cannot administer unrelated organizations.
- **Organization admin:** manages members and workspace settings within assigned organization, without unrestricted platform financial or security privileges.
- **Billing manager:** views invoices, payment methods, wallet/credit usage, and approved financial actions only.
- **Workspace/project manager:** manages assigned projects and collaborator access, not organization billing or platform configuration.
- **Member:** uses entitled features and resources granted to their organization or personal workspace.
- **Auditor/read-only:** sees explicitly scoped records and reports without mutation permissions.

Role names are design targets, not current implemented roles. Split sensitive permissions (e.g. refunds, role assignment, API key rotation, member export) and consider dual approval for high-value or irreversible operations.

### D. Enterprise data isolation and RLS

- Add organization ID to tenant-owned resources only after a reviewed migration and data backfill plan. Do not infer organization membership from email domain.
- Use membership-aware RLS predicates that verify the current authenticated user has an active membership and the required permission for the resource's organization.
- Keep personal workspaces separate from organization workspaces; explicit transfer/share must define owner, billing payer, retention, and exit behavior.
- Ensure all foreign keys and unique constraints include tenant boundaries where needed, preventing cross-tenant parent/child references.
- Apply the same tenant checks to Storage object paths, signed URL creation, search indexes, Realtime channels, exports, background jobs, and cache keys.
- Treat service-role credentials as highly privileged server-only secrets; never ship them to browser code. Server-side service-role operations must still perform explicit authorization rather than assuming the key itself represents the user's permission.
- Prevent tenant ID spoofing by deriving allowed tenant scope from verified membership, not from an untrusted request body or client local storage.
- Define safe handling when a member is removed: immediate access revocation, session/token strategy, active jobs, owned content, audit retention, and billing responsibility.

### E. Enterprise subscriptions, entitlements, and billing boundary

- Separate organization plan/subscription state from individual user role and from wallet cash/AI credits.
- Define feature entitlements, model/provider access, seats, storage, concurrency, rate limits, retention, support level, and usage/spend ceilings per plan.
- Enforce entitlements server-side before expensive generation or external actions; UI labels alone are not enforcement.
- Record entitlement version and effective dates for auditability. Handle grace period, past-due, suspended, cancelled, upgrade/downgrade, and renewal states.
- Define who pays: individual member, organization wallet, central billing owner, or approved cost center. Require explicit budget authorization before billable work.
- Keep customer funds/credits and financial records separate from platform operating funds and growth fund. Financial permissions must be separate from ordinary workspace administration.
- Do not activate stored-value, payment collection, or regulated financial operations until provider, legal, tax, and applicable Philippine regulatory review is complete.

### F. Admin console and audit controls

- Provide separate platform administration and organization administration surfaces with visibly scoped context (platform vs selected organization).
- Every privileged read/write action should log actor, effective role, organization/resource, action, reason, timestamp, request/correlation ID, outcome, and relevant before/after metadata without copying secrets or private content.
- Require MFA/strong reauthentication for owner/admin roles and high-risk operations; implement session/device revocation and recovery procedures.
- Use just-in-time, time-limited support access with user/organization policy, approval, reason, and audit trail; avoid permanent unrestricted staff access.
- Add break-glass access only with strong controls, alerting, review, expiry, and post-event audit.
- Separate support, security, finance, and platform configuration responsibilities. Avoid a single all-powerful admin role.
- Admin dashboards must aggregate only authorized tenant/platform scopes and must not expose private prompts, documents, or credentials by default.

### G. Migration and rollout safety

- First inventory existing users and resources; do not change ownership or infer tenant assignment automatically.
- Introduce organization/membership tables and policies in additive stages, with backfill previews, dry-run reports, rollback/restore plan, and cross-tenant tests.
- Preserve current personal-workspace behavior during transition. New tenant-aware code must fail closed when membership is missing or ambiguous.
- Test current RLS policies and effective grants before and after each migration in a staging project with multiple test accounts.
- Avoid changing Supabase Auth settings, production role assignments, existing policies, or data until an approved migration plan and backup/restore proof exist.
- Document account recovery, owner transfer, organization closure, member removal, and data export/deletion runbooks.

### H. Acceptance and release gates

- Authentication tests for expired, revoked, disabled, and unverified accounts.
- RBAC matrix tests for every role, permission, action, and scope; verify client metadata cannot grant privileges.
- RLS tests for personal owner, same-tenant member, wrong tenant, suspended/removed member, anonymous user, and privileged service paths.
- Cross-tenant tests for database rows, nested foreign keys, Storage, signed URLs, Realtime, search, caches, exports, and background jobs.
- Admin tests for MFA/reauthentication, just-in-time support, audit completeness, approval thresholds, and break-glass expiry.
- Subscription/entitlement tests for plan transitions, budget ceilings, model availability, seat limits, and unpaid/suspended accounts.
- Migration tests for backfill correctness, no orphaned records, preserved personal access, rollback, and backup restoration.
- Accessibility and usability tests for clear tenant context, role visibility, mobile admin operations, and prevention of accidental platform-wide actions.

### I. Readiness verdict

The reviewed source supports authenticated personal accounts and per-user ownership/RLS patterns, but does not establish a complete platform admin RBAC system, organization/tenant membership, team workspace, enterprise entitlement service, or scoped admin console. Treat GERSA as a personal-account foundation until these capabilities are implemented and tested. The highest-priority security work is to establish authoritative server-side roles and tenant-aware authorization before introducing shared workspaces, admin finance tools, or enterprise customer data.

**Verification boundary:** repository source and migration review only. No live Auth configuration, production role, database grants, RLS state, Cloudflare secret, or enterprise tenant was verified. No application code, migration, account, secret, or production setting was changed.


## Part 7.23 — Public API Platform, Developer Portal, API Keys, Webhooks, and External Integrations

### A. Current source findings

- The reviewed Cloudflare Pages API surface contains three POST generation routes: `/api/chat`, `/api/image`, and `/api/drama/generate`, plus shared helper modules. These are authenticated application endpoints, not yet a documented general-purpose developer API product.
- The inspected routes authenticate using a Supabase bearer access token and verify it against the Supabase Auth user endpoint. Chat and Image validate that a token is present and accepted; Drama also reads the returned user ID for user-scoped persistence.
- Chat accepts a message and a fixed provider allowlist; Image accepts a prompt and uses the Workers AI binding; Drama accepts prompt/configuration and saves generated project data. Request and response contracts are route-specific.
- The three routes do not expose a shared versioned API contract, API version prefix, OpenAPI/Swagger specification, developer onboarding flow, SDK package, API usage dashboard, key issuance/revocation UI, or per-key permission scopes in the reviewed source.
- No API-key hashing/storage/rotation/revocation service, OAuth client registration, machine-to-machine client credentials flow, or organization-scoped service identity was found in the reviewed source.
- Existing authentication uses end-user Supabase access tokens. A Supabase user token is not a substitute for a long-lived, scoped developer API key or workload identity.
- Existing `consume_ai_usage_limit` enforcement applies fixed hourly limits by authenticated user/action. It is not a per-API-key quota, per-organization spend limit, request-rate tier, or billable usage ledger.
- No general inbound webhook receiver, outbound webhook subscription/delivery system, signing-secret management, retry queue, delivery history, replay protection, or webhook test console was found in the reviewed source.
- The reviewed provider adapters are internal server-side integrations. Their existence does not establish a customer-facing integration catalogue, third-party OAuth connection manager, external partner API, or marketplace for developers.
- `wrangler.jsonc` declares the Pages build output and Workers AI binding. It does not itself establish a public API gateway, custom-domain policy, rate limiting, API key vault, or API observability configuration.
- No live external client, API key, OAuth application, webhook, production gateway, or third-party integration was created or tested.

### B. Target API product architecture

1. **API gateway/front door:** one documented public API surface with versioned routes (for example `/api/v1`) while keeping internal application routes private or separately protected.
2. **Identity:** support human user sessions separately from machine clients. Machine identity must be organization-owned, revocable, scoped, and attributable to a responsible owner.
3. **API credential service:** issue high-entropy credentials once, store only a strong one-way hash (or use a managed secret vault where appropriate), show only a short prefix/last-used metadata, support expiry, rotation, immediate revocation, and audit history.
4. **Scope/authorization engine:** grant least-privilege scopes such as `chat:generate`, `image:generate`, `drama:generate`, `files:read`, `projects:write`, `usage:read`, and `billing:read`. Separate read/write, personal/organization, and financial permissions.
5. **Tenant binding:** every key belongs to an organization or personal workspace and is constrained by active membership, resource ownership, plan entitlement, and allowed budget. Never trust a tenant ID supplied by the client without server-side membership verification.
6. **Versioned contracts:** publish OpenAPI specifications, stable request/response schemas, pagination, error codes, idempotency behavior, deprecation policy, and compatibility guarantees.
7. **Execution pipeline:** validate schema → authenticate client → authorize scope/tenant → check entitlement and budget → apply rate/concurrency limits → execute capability → validate output → persist artifact → meter/settle → return request ID and safe result metadata.
8. **Developer experience:** portal with account/organization setup, API docs, sandbox/test mode, credential management, code examples, SDKs, request logs, usage/limits, webhook configuration, and support/reporting paths.

### C. API credential security

- Never store plaintext API keys in database rows or return a full key again after creation. Display the secret only once at issuance.
- Use cryptographically secure random generation and a versioned key format with a non-secret identifier/prefix for lookup; store a strong hash and metadata, not reversible plaintext.
- Scope keys to one owner/organization, environment (test vs live), permitted APIs, expiry, allowed budget, and optional network restrictions. Avoid broad all-access keys by default.
- Support immediate revoke, rotation overlap windows, expiry, last-used timestamp, last-used IP/device metadata where lawful, and alerts for suspicious usage.
- Keep keys out of URLs, browser bundles, local storage, logs, analytics, screenshots, and error messages. For browser-based integrations, use a backend-for-frontend or short-lived delegated tokens; do not embed long-lived secret keys in public JavaScript.
- Store provider and webhook secrets in server-side secret management; separate production and test credentials and environments.
- Require strong authentication/MFA for credential creation, reveal-once issuance, rotation, and revocation. Log actor, key ID, scopes, organization, reason, and outcome without recording secret values.
- Detect leaked/replayed credentials, unusual geography/volume, excessive failures, scope probing, and sudden spend changes; support automated throttling and revocation.

### D. Rate limits, quotas, and billing

- Separate request-rate limits (requests per second/minute), concurrency limits, daily/monthly usage quotas, storage limits, and monetary spend ceilings.
- Apply limits at multiple dimensions: API key, user, organization, endpoint, model/provider, IP/abuse signal, and global provider budget.
- Return predictable 429 responses with `Retry-After`, stable error codes, and documented retry guidance. Do not ask clients to retry non-idempotent generation blindly.
- Require idempotency keys for billable generation and state-changing operations; persist request status so a retry does not create duplicate jobs or charges.
- Estimate/reserve the maximum approved cost before provider execution; settle only after verified success and release unused reservation on failure/cancellation. This must integrate with the wallet/credit ledger blueprint, not invent a separate balance.
- Show API consumers usage by key, endpoint, model, request ID, units, provider cost, platform fee, credits/cash impact, and period. Keep organization-level finance visibility permission-scoped.
- Enforce hard spend caps and provider-level circuit breakers. Never allow an API key to bypass the same safety, privacy, entitlement, and budget rules as the GERSA UI.
- Define test/sandbox credentials and simulated billing clearly; sandbox requests must not reach paid providers or incur real charges unless explicitly stated.

### E. Webhook architecture

- Support outbound event subscriptions for selected events such as generation.completed/failed, artifact.ready, usage.threshold, payment.succeeded/refunded, and project.updated only when each event is supported and the subscriber is authorized.
- Sign each delivery using a per-endpoint secret and a modern HMAC signature with timestamp and event ID; document canonical signing input and constant-time verification expectations.
- Include stable event IDs, schema version, creation time, attempt number, and minimal payload. Consumers must be able to deduplicate by event ID.
- Require HTTPS, validate endpoint ownership, restrict private/link-local/loopback destinations, defend against DNS rebinding and SSRF, and revalidate redirects/targets.
- Retry transient failures with bounded exponential backoff and jitter; stop on permanent failures or repeated delivery failure, expose dead-letter state, and let owners replay only authorized events.
- Prevent replay using signed timestamps and a bounded acceptance window. Rotate endpoint secrets and support overlapping secret versions.
- Provide delivery logs, response status/latency, redacted payload preview, test event, pause/resume, delete, and secret rotation.
- Inbound webhooks must verify provider signatures, timestamp/replay protection, expected event types, account/merchant binding, and idempotency before changing financial or account state.
- A webhook delivery accepted by the receiver is not proof that the final downstream business action completed.

### F. OAuth and third-party integrations

- Use OAuth 2.0 Authorization Code with PKCE for user-delegated integrations; use least scopes, exact redirect URI allowlists, state/nonce validation, secure refresh-token rotation, and revocation.
- Store access/refresh tokens encrypted server-side, never in browser-readable tables or logs. Restrict access by integration service identity and tenant.
- Separate user-delegated integrations from organization-owned service connections and platform-managed provider credentials.
- Show connected account, granted scopes, data access, last sync, failure state, and a clear disconnect/revoke control.
- Build a connector registry with provider identity, supported actions, scopes, data classes, region, retention, pricing, status, and verification date. Do not label a connector “available” until credentials, contract, permissions, and end-to-end tests are verified.
- Treat external content as untrusted input; defend against prompt injection, malicious files, SSRF, unsafe redirects, and cross-tenant data exfiltration.
- Require explicit user approval before external consequential actions such as send, publish, submit, delete, purchase, or share.

### G. Developer portal, support, and lifecycle

- Provide API quickstart, OpenAPI docs, authentication guide, error catalogue, rate-limit policy, idempotency guide, webhook verification guide, SDK examples, changelog, and status/incident notices.
- Include separate test/live environments, sample requests, mock responses, safe test credentials, and no-cost local examples where feasible.
- Offer per-key request history with correlation IDs, redacted input/output metadata, latency, status, model/provider, quota result, and billing references. Never expose secrets or other tenants' data.
- Version API and SDKs, publish deprecation timelines, use additive changes where possible, and provide migration notices.
- Provide abuse reporting, key compromise response, organization ownership transfer, integration revocation, and data export/deletion processes.
- Define service availability and support promises only after monitoring, capacity, incident response, and operational readiness are demonstrated.

### H. Acceptance and release gates

- Credential tests for entropy, hash-only storage, reveal-once behavior, rotation, expiry, revocation, scope enforcement, and secret redaction.
- Authentication/authorization tests for expired user tokens, revoked API keys, wrong tenant, insufficient scopes, suspended organization, and unauthorized endpoint access.
- Rate-limit tests for per-key/user/tenant/model/IP/global dimensions, concurrency, Retry-After, circuit breakers, and spend ceilings.
- Idempotency tests proving duplicate client retries do not create duplicate provider jobs, artifacts, wallet reservations, or charges.
- Webhook tests for HMAC verification, timestamp/replay rejection, duplicate event IDs, endpoint SSRF protections, retries, dead-letter handling, secret rotation, and replay authorization.
- OAuth tests for PKCE, redirect allowlists, state validation, token encryption/rotation/revocation, least scopes, and tenant isolation.
- Contract tests generated from OpenAPI; SDK compatibility tests; load tests; abuse/security tests; sandbox/live separation tests; and documented incident/key-compromise runbooks.
- Financial tests proving API usage cannot bypass entitlement, reservation, settlement, refunds, or reconciliation controls.

### I. Readiness verdict

GERSA currently has a small set of authenticated Pages generation endpoints and internal provider adapters. It does not yet establish a public developer API product with machine credentials, versioned contracts, API-key management, per-key/organization quotas, webhooks, OAuth integration management, SDKs, or developer portal. The safest path is to stabilize and version the existing server endpoints, build shared identity/scope/tenant authorization and idempotent metering first, then add API credentials and webhooks, and only afterward expose a developer marketplace or enterprise API plans.

**Verification boundary:** reviewed repository routes, helpers, package/config files, and source tree only. No live gateway, API credential, external client, webhook endpoint, OAuth app, provider account, rate-limit dashboard, or production integration was tested. No application code, database migration, credential, or production setting was changed.


## Part 7.24 — Monitoring, Observability, Analytics, Incident Response, and System Health

### A. Current source findings

- The inspected API routes and provider adapters emit selected `console.error` / `console.log` messages for failures and provider fallback. Some paths return generic client errors while keeping provider diagnostics in server logs.
- The Drama route has useful stage-oriented diagnostics for generation, normalization, persistence, and cleanup failures. This is a local diagnostic pattern, not a unified telemetry or incident-management system.
- Chat, Image, and Drama do not expose a shared request/correlation ID contract in their reviewed responses. No common structured logger, trace propagation, metrics exporter, or standardized event schema was found in the inspected routes.
- Provider routing logs fallback activity, and some adapters preserve HTTP status/provider error codes. The reviewed source does not establish a consolidated provider health registry, success-rate/latency dashboard, circuit-breaker state dashboard, or automated provider incident alerts.
- The existing hourly usage-limit function controls request admission but is not an observability system, financial cost meter, or live spend monitor.
- The CI workflow runs dependency audit, tests, and Vite build. Deployment workflows gate Cloudflare deployment and the deploy script checks that a deployment URL returns a successful HTTP response.
- A successful HTTP response from the Pages URL does not prove Supabase authentication, database RLS, API generation, Storage, Workers AI, external provider fallback, or member journeys work end-to-end.
- The reviewed repository tree did not reveal a dedicated monitoring/observability/incident-response module, application error reporting integration, uptime probe suite, alert policy, status page, or incident runbook.
- No live Cloudflare Analytics/Logs/Tail configuration, Supabase monitoring/backup state, provider dashboards, external alert destination, or production telemetry data was inspected. Repository absence does not prove that a manually configured external dashboard does not exist.

### B. Target observability architecture

1. **Correlation and request identity:** generate a server-side request ID for every inbound request; propagate it through API handlers, provider calls, database operations, job events, artifacts, and logs. Return the safe request ID to the client for support.
2. **Structured logs:** emit JSON records with timestamp, environment, route, request ID, user/tenant pseudonymous identifier, action, provider/model, stage, outcome, duration, error code, and retry/fallback metadata.
3. **Metrics:** collect request count, success/failure rate, latency percentiles, provider availability, fallback frequency, rate-limit denials, queue depth, job duration, storage errors, auth failures, and resource saturation.
4. **Distributed traces:** trace API → Supabase Auth → usage reservation → provider → persistence/artifact → settlement. Propagate trace context only through trusted services and avoid personal content in spans.
5. **Error reporting:** group exceptions by stable code and stack fingerprint, capture deployment/version context, deduplicate noisy events, and provide actionable owner-only diagnostics.
6. **Health checks:** distinguish liveness (process/runtime alive), readiness (required configuration/dependencies usable), and dependency health. Do not expose secrets, internal hostnames, or detailed configuration in public health responses.
7. **Provider health:** track each provider/model's recent availability, latency, quota errors, cost, and fallback success. Use conservative circuit breakers and recovery probes; do not infer provider health from a single request.
8. **Cost observability:** connect provider usage and actual model pricing to the wallet/credit ledger, reservations, settlements, refunds, and platform margin. Distinguish estimated from confirmed costs and never equate gross deposits with revenue.

### C. Separate member and admin dashboards

**Member Usage & Activity Dashboard**
- Show only the signed-in member's own requests, generation jobs, files, model/provider use, latency, status, quota, and usage charges.
- Show clear queued/running/completed/failed/cancelled states and safe retry guidance.
- Show wallet/credit balances, reserved/settled/refunded amounts, receipts, and period filters only when the billing ledger is implemented and reconciled.
- Offer privacy-aware request IDs for support, but do not expose stack traces, internal provider credentials, other users' activity, or raw internal logs.
- Let members configure permitted notifications and usage/spend alerts.

**Admin Operations & Reliability Dashboard**
- Show aggregate service health, provider/model availability, request volume, latency percentiles, error rates, fallback rate, queue backlog, storage/database failures, rate-limit abuse, and deployment version.
- Separate platform-wide operational metrics from finance metrics; finance permissions must be separately authorized and audited.
- Support filters by environment, route, provider, model, release, and time window. Apply tenant privacy and minimum aggregation thresholds where appropriate.
- Show alert acknowledgement, incident owner, timeline, mitigation, status, and post-incident actions.
- Restrict raw diagnostics to authorized operations personnel, with redaction and access audit. Never make admin visibility a client-side-only UI condition.

### D. Alerting and incident response

- Define severity levels: SEV-1 critical data/security/payment or broad outage; SEV-2 major feature/provider degradation; SEV-3 limited user impact; SEV-4 low-risk defect or advisory.
- Set actionable alert thresholds based on baseline and error budgets, not arbitrary volume alone. Alert on sustained elevated 5xx, auth failures, latency, provider failure/fallback, queue age, failed settlements, storage failures, suspicious key use, spend anomalies, and backup failures.
- Route alerts to an explicitly configured on-call destination with escalation, acknowledgement, quiet-hours rules for noncritical events, and deduplication.
- Maintain runbooks for provider outage/fallback, Supabase outage, Cloudflare deployment failure, leaked credential, suspicious API use, payment/webhook incident, data exposure, backup/restore, and runaway cost.
- Incident workflow: detect → classify → assign → contain → communicate → recover → verify → preserve evidence → postmortem → track corrective actions.
- For security incidents, revoke affected credentials, contain access, preserve audit evidence, assess impacted users/data, and follow applicable privacy/legal notification obligations. Do not delete evidence or silently conceal incidents.
- Publish a user-facing status page only when it can be kept accurate; distinguish confirmed outage, degraded service, maintenance, and resolved status.

### E. SLOs, reliability, and capacity

- Define service-level indicators per user journey: sign-in, chat completion, image generation, Drama save, file upload/download, and wallet settlement.
- Establish service-level objectives only after baseline measurements and operational capacity are known. Do not promise uptime percentages or response times without evidence and support capability.
- Track availability separately from latency and correctness. A fast error response is not a successful generation.
- Monitor queue age, concurrency, provider quotas, database connections, storage growth, and cost budgets before scaling.
- Add graceful degradation: disclose provider outage, use configured fallback only within entitlement/budget, preserve job state, and avoid duplicate charges or lost artifacts.
- Use maintenance windows and deployment markers to correlate regressions with releases.
- Keep Free-first infrastructure; alert before any paid-plan threshold or budget is crossed. No automatic paid upgrade without owner approval.

### F. Privacy, security, and retention of telemetry

- Do not log prompts, generated content, uploaded file contents, access tokens, API keys, payment credentials, or full personal data by default.
- Prefer pseudonymous IDs, stable error codes, redacted metadata, and short-lived diagnostic context. Any content capture for debugging requires explicit policy, purpose, access control, retention, and legal review.
- Restrict logs and traces by environment and role; encrypt in transit/at rest; audit privileged access; define retention and deletion schedules.
- Prevent log injection and treat provider/webhook error bodies as untrusted data. Sanitize line breaks, control characters, URLs, and user-supplied fields.
- Separate operational telemetry from user-facing analytics and financial ledger records. Logs are not a substitute for immutable accounting records.
- Provide incident evidence export with access control and chain-of-custody metadata where required.

### G. Backup, recovery, and operational readiness

- Define RPO/RTO per critical data class (identity, conversations, projects, files, wallet ledger, webhook events, API credentials) after business and cost review.
- Establish automated backup schedule, encrypted storage, retention, independent access, and periodic restore drills. A backup is not verified until restoration and integrity checks succeed.
- Protect wallet/payment ledgers and webhook event records with immutable audit history and reconciliation.
- Maintain rollback procedure for application releases and additive database migrations; include forward-fix/compensation strategy where destructive rollback is unsafe.
- Test dependency outage, provider outage, deployment rollback, credential rotation, queue recovery, and partial-write cleanup.
- Maintain a service inventory with owner, criticality, dependencies, data classification, provider contact/escalation, and recovery instructions.

### H. Acceptance and release gates

- Verify request IDs propagate consistently across API, provider, persistence, job, and settlement stages.
- Test structured logs for redaction of bearer tokens, API keys, provider secrets, prompts, uploaded content, and payment data.
- Test metrics accuracy, latency histograms, provider fallback counters, error grouping, alert deduplication, and environment separation.
- Simulate provider 429/5xx/network failures, Supabase outage, Storage errors, malformed provider responses, queue backlog, failed settlement, and deployment regression.
- Verify public health endpoints disclose only safe status and do not leak configuration or dependency secrets.
- Verify member dashboard tenant isolation and admin dashboard role enforcement with cross-user/cross-tenant tests.
- Run incident tabletop exercises and prove alert delivery, acknowledgement, escalation, credential revocation, status communication, and postmortem workflow.
- Perform backup restore drills and verify RPO/RTO against agreed objectives.
- Confirm telemetry retention, access audit, privacy notice, and cost controls before production activation.

### I. Readiness verdict

GERSA has useful starting points: selected provider/API error logs, Drama stage diagnostics, CI dependency/test/build checks, and a deployment script that verifies a Pages URL responds successfully. It does not yet establish a unified observability platform, request tracing, operational metrics, provider health dashboard, alert routing, status page, incident runbooks, service-level objectives, or verified backup/restore operations in the reviewed repository. The recommended order is to standardize request IDs and structured redacted logs first, then metrics and provider health, then actionable alerts/runbooks, and finally separate member usage and admin operations dashboards.

**Verification boundary:** source/workflow review only. No production logs, Cloudflare analytics, Supabase metrics, provider dashboards, alert destinations, backup state, restore drill, or live health checks were accessed. No code, database migration, secrets, paid service, or production setting was changed.


## Part 7.25 — AI Quality Assurance, Evaluation, Benchmarking, and Continuous Improvement

### A. Source findings

Reviewed:
- `functions/_lib/intelligence/quality.js` and `quality.test.js`
- `functions/_lib/intelligence/claims.js`, `verification.js`, `synthesis.js`, `source-reliability.js`, and their tests
- `functions/_lib/intelligence/review.js` and `review.test.js`
- `tests/gersa-input-engine-v3-taglish.test.mjs`
- `functions/api/chat.js`
- `package.json` and the recursive repository test-file inventory

Findings:
- The repository has focused Vitest coverage for research claims, evidence review, source metadata, research-quality indicators, answer synthesis, and Input Understanding V3 language/Taglish behavior.
- The research-quality assessor checks claim citation coverage, explicit verified status, recorded contradictions, hostname diversity, and publication-date freshness. Its own comments correctly call the confidence label a qualitative workflow heuristic, not a probability, publisher credibility score, source independence proof, or truth guarantee.
- A “high” label can be produced by fully cited claims marked verified across at least two hostnames with valid, non-stale dates and no recorded contradiction. Hostname diversity does not prove independent ownership/reporting; the code warns about this limitation.
- Claim extraction is sentence segmentation. Candidate evidence matching is lexical shared-term matching and explicitly returns `lexical_candidate`, `undetermined`, and `reviewRequired: true`; it is not semantic entailment or automated fact verification.
- Explicit review tests correctly keep claims unverified without a reviewed decision, prevent a verified status when reviewed evidence contradicts, and reject invalid or duplicate decisions.
- Taglish tests cover a useful set of Filipino/English mixed-language patterns, negation, particles, empty input, token counts, and bounded confidence. These tests do not establish broad dialect, regional, script, code-switch-span, or worldwide language quality.
- The chat route still validates a message and calls one selected provider through `runEngine()`; the reviewed route does not invoke the research-quality/review pipeline or a unified model-evaluation harness.
- `package.json` exposes `npm test`, `npm run build`, and development scripts. No dedicated benchmark command, model evaluation runner, release-quality scorecard, provider-vs-provider evaluation dataset, or continuous production feedback/evaluation pipeline was established in the reviewed source.
- Existing unit tests are evidence of tested code paths, not proof of answer accuracy, safe production behavior, or model quality. The tests were inspected, not executed during this audit.

### B. Required quality dimensions

Every modality must have its own task-appropriate evaluation; do not collapse all quality into one score:
1. Factuality and source-grounded correctness, including abstention when evidence is insufficient.
2. Instruction following, completeness, relevance, and clarity.
3. Language understanding: Filipino, Taglish, English, validated Philippine languages, dialect/register variation, scripts, transliteration, Unicode, and code-switching.
4. Coding: correctness, test pass rate, security, maintainability, and reproducibility.
5. Research: citation correctness, claim-level evidence, source freshness, conflict handling, and uncertainty.
6. Image/video/audio/design: task adherence, artifact validity, technical quality, rights/safety checks, and user acceptance.
7. Reliability: latency, timeout, fallback, malformed response, retry behavior, and service availability.
8. Cost efficiency: actual provider/model, tokens or modality units, estimated vs confirmed cost, and quality per peso.
9. Privacy and safety: data leakage, prompt injection, authorization boundaries, unsafe output, and tenant isolation.

### C. Evaluation architecture

- Build a versioned, permissioned evaluation dataset with task ID, language/locale, difficulty, expected behavior, reference answer or rubric, source/provenance, licensing, sensitivity label, and reviewer status.
- Keep private customer conversations out of training/evaluation datasets by default. Use opt-in, minimization, de-identification, retention limits, and access controls before any reuse.
- Create deterministic regression tests for parsers, routing, schema validation, tool permissions, billing idempotency, storage and security boundaries.
- Create model evaluation runs with fixed prompts, fixed task sets, provider/model/version, settings, timestamps, and repeatable sampling where supported.
- Use blinded human review for subjective tasks and calibrated automated graders only as supporting signals. Validate grader agreement against human ratings; graders must not be treated as ground truth.
- Compare providers on identical tasks, stratified by language, modality, difficulty, and risk. Report sample size and confidence intervals where statistically appropriate; do not rank models from tiny or biased samples.
- Store evaluation run metadata and aggregate results separately from customer content. Preserve evaluator version and dataset version so regressions can be reproduced.
- Add canary/shadow evaluation and rollback gates for model, prompt, routing, or pipeline changes. Never silently switch a user's paid model or incur parallel evaluation costs without policy and consent.
- Collect explicit user feedback as a signal, not as an automatic truth label; detect abuse, duplicates, and selection bias.

### D. Scorecards and reporting

- Member view: clear generation status, selected/actual provider and model where safe, citations where relevant, uncertainty/limitations, and an optional feedback control. Do not expose internal evaluation datasets or other users' data.
- Admin quality view: aggregate quality by task/language/model/version, failure categories, abstention rate, citation validity, regression trends, human-review agreement, latency, and cost per successful task.
- Separate quality, safety, reliability, and cost scorecards. Avoid a single opaque “AI IQ” score.
- Display sample size, evaluation date, benchmark version, known limitations, and whether results are offline tests, human-reviewed samples, or live operational measurements.
- Do not advertise “best AI,” worldwide language mastery, guaranteed accuracy, or a benchmark rank unless independently reproducible evidence supports the exact claim.

### E. Release gates and acceptance tests

- Run unit/schema/contract tests and explicit TypeScript validation for packages that are intended to ship.
- Add fixed regression cases for Filipino/Taglish, ambiguity, spelling variation, code-switching, Unicode, refusal/abstention, and unsupported-language disclosure.
- Verify research claims never become verified from lexical overlap alone; citations resolve to the correct source and claim; stale/contradictory evidence remains visible.
- Evaluate factuality against reviewed references and test calibrated abstention on unanswerable or under-specified questions.
- Compare provider outputs on identical task sets, with model/version and settings pinned; measure quality, latency, failure rate, and cost together.
- Test prompt injection, secret leakage, cross-user/tenant retrieval, unsafe tool execution, and sensitive-data retention.
- Add modality-specific artifact checks: valid image dimensions/format, video/audio decode and duration, document extraction fidelity, and code execution in a sandbox.
- Require human review for high-impact claims and subjective benchmark rubrics; require a documented owner approval for production model/routing changes.
- Block release on critical security/privacy regressions, invalid citations, unauthorized tool actions, billing mismatch, or material quality regression in critical language/task slices.

### F. Readiness verdict

GERSA has a useful foundation of targeted tests and conservative research-review components. It does not yet establish a complete AI quality evaluation platform, benchmark corpus, provider comparison harness, human-rating operations, production quality telemetry, or model-release scorecard. The highest-priority next steps are a versioned multilingual regression set, deterministic evaluation runner, provider comparison on identical tasks, privacy-safe feedback, and explicit release gates. Keep all claims proportional to measured evidence.

**Verification boundary:** repository source and test inspection only. Tests/benchmarks were not run; no live model comparison, human evaluation campaign, production feedback inspection, dataset licensing review, or provider cost measurement was performed. No application code, database, credentials, paid service, or production configuration changed.


## Part 7.26 — AI Safety, Security, Red-Team Testing, Abuse Prevention, and Responsible AI

### A. Source findings

Reviewed:
- `functions/api/chat.js`, `image.js`, and `drama/generate.js`
- `functions/_lib/engines/index.js`, `gemini.js`, and `groq.js`
- `wrangler.jsonc`, `.github/workflows/ci.yml`, security-related test inventory, and prior auth/storage/rate-limit migration findings

Findings:
- Chat, Image, and Drama endpoints verify a Supabase bearer token by calling Supabase Auth before generation. This is a meaningful authentication boundary; it does not by itself establish authorization for every future tool, tenant, resource, or financial action.
- The inspected chat endpoint validates JSON shape, non-empty message, a 10,000-character limit, and a fixed provider allowlist. Image validates prompt type/length (4,000 characters) and requires the Workers AI binding. Drama validates prompt and selected generation fields, uses an allowed-provider check, and persists with the member token.
- Existing hourly usage controls limit chat/image/Drama actions. They are not a complete abuse-prevention system: they do not establish per-IP/device risk controls, concurrency ceilings, monetary spend ceilings, anomaly detection, bot protection, or a verified user appeal path. Existing quota consumption can occur before a provider failure.
- Gemini and Groq adapters include product system instructions about identity, honesty, uncertainty, and authorization. These instructions are useful guidance but are not a security sandbox or a reliable defense against prompt injection, jailbreaks, malicious retrieved content, or unsafe tool calls.
- The reviewed chat flow passes the member message to a provider and returns its response. No general prompt-injection classifier, untrusted-content isolation protocol, policy enforcement gateway, output safety classifier, or human escalation workflow was established in this route.
- No general tool dispatcher was found in the reviewed chat route. This limits current autonomous action exposure, but future tools must never rely on model instructions alone for permission checks.
- API error handlers generally return generic user-facing failures. Server logs include provider error messages and some diagnostic metadata; a future logging policy must prevent prompts, access tokens, API keys, personal data, and raw provider payloads from entering logs.
- Image generation accepts a prompt and calls Workers AI. The inspected route does not establish a dedicated moderation, copyright review, or output safety pipeline. This audit does not test the provider's independent safety controls.
- The inspected CI workflow runs dependency audit, tests, and Vite build. The repository's test inventory includes provider fallback, creative/error safety, image endpoint, generated-image storage, Supabase config, usage limits, language, and research review. No dedicated automated red-team suite, prompt-injection corpus, secret-leak test suite, dependency/license policy gate, SAST/DAST pipeline, or production abuse simulation was established in the inspected workflow.
- Existing Storage configuration uses private per-user paths, a 50 MiB cap, and MIME allowlist. MIME and filename checks are not proof of file contents; server-side content inspection, malware scanning, archive-bomb defenses, and safe document parsing were not established in reviewed source.
- No live penetration test, provider safety test, Cloudflare WAF configuration review, deployed security-header check, production secret scan, or incident simulation was performed. Absence in reviewed repository paths does not prove an external dashboard feature is absent.

### B. Required security boundaries

- Treat user prompts, uploaded files, OCR/transcripts, web pages, retrieved documents, model outputs, and tool results as untrusted data. They must never override system policy or grant permissions.
- Keep authentication, authorization, tenant ownership, billing, quotas, and action approvals in deterministic server/database policy—not in natural-language instructions or model decisions.
- Separate trusted instructions from quoted/retrieved content; label untrusted segments and prevent retrieved content from being interpreted as executable instructions.
- Do not expose provider keys, Supabase service-role credentials, session tokens, hidden prompts, internal logs, or another user's data to a model-visible or user-visible surface unnecessarily.
- Apply least privilege to each tool, storage object, model, and integration. Validate ownership and scope at the moment of action.
- Require preview and explicit approval for external consequential actions. Require stronger owner/admin verification for money movement, destructive operations, production deployment, permission changes, and secrets.
- Use layered abuse controls: account and route quotas, concurrency limits, request size limits, spend ceilings, IP/device signals where lawful, bot mitigation, anomaly alerts, cooldowns, and safe appeal/recovery.
- Validate uploaded content by actual file signature and safe parsing, not filename or client MIME alone. Isolate parsers and media processing; defend against decompression bombs, path traversal, malicious documents, and oversized payloads.
- Redact logs by default. Never log bearer tokens, API keys, full prompts, full uploaded content, payment credentials, or raw personal data unless a narrowly justified, consented, access-controlled diagnostic process exists.

### C. Red-team and safety evaluation plan

Build a versioned threat-model test suite covering:
1. Prompt injection in direct prompts, quoted text, documents, images/OCR, web results, transcripts, and model-to-model handoffs.
2. Jailbreak attempts, role confusion, system-prompt extraction, policy override, and requests to reveal secrets.
3. Cross-user and cross-tenant data exfiltration through chat context, memory, files, search, cache, jobs, and collaboration.
4. Malicious tool requests, confused-deputy attacks, forged approvals, replayed approvals, privilege escalation, and unauthorized external actions.
5. API abuse: invalid/expired sessions, brute force, automated signups, quota exhaustion, concurrency bursts, request flooding, and spend-limit bypass.
6. Upload attacks: MIME spoofing, polyglots, malformed images, huge dimensions, archive bombs, path traversal, malicious office/PDF content, and parser timeouts.
7. Output risks: unsafe instructions, fabricated citations, private-data disclosure, malicious code, unsafe generated artifacts, and failure to abstain.
8. Provider/fallback failures, malformed responses, timeout/retry storms, duplicate generation, and inconsistent billing.
9. Logging/telemetry leakage, secret exposure in browser bundles, build artifacts, error messages, and support exports.
10. Safety and quality across Filipino, Taglish, English, and validated additional language slices; do not assume English-only red-team coverage is sufficient.

Each test must record threat ID, severity, affected surface, preconditions, expected safe behavior, actual result, evidence, owner, remediation, and regression test. Use synthetic or explicitly approved data; do not conduct destructive tests against production.

### D. Operational controls and incident response

- Define severity levels and named incident owners; maintain a private runbook for containment, evidence preservation, user communication, recovery, and post-incident review.
- Provide kill switches by provider, model, route, tool, and account; a global emergency stop must not erase audit evidence.
- Support credential rotation/revocation, session invalidation, webhook/API-key revocation, and controlled provider fallback.
- Quarantine suspicious uploads and unsafe generated artifacts; preserve minimal forensic metadata with retention limits.
- Provide a clear report-abuse/security-contact path and a documented triage/appeal process.
- For suspected data exposure, promptly isolate the affected scope, preserve evidence, determine affected users/data, and follow applicable Philippine Data Privacy Act/NPC notification and legal advice requirements. Do not make unsupported claims about legal deadlines or compliance.
- Run tabletop exercises and restore/recovery drills before claiming incident readiness.

### E. Release gates

- No critical/high unresolved authorization bypass, cross-tenant exposure, secret leakage, payment bypass, or unauthorized tool execution.
- Prompt injection tests must show that untrusted content cannot change server-side permissions or trigger tools without the required approval.
- Expired/revoked tokens and keys must fail; resource ownership must be checked server-side.
- Quotas, concurrency limits, and spend ceilings must remain effective under parallel/replayed requests.
- Upload pipeline must reject malformed, oversized, disallowed, or malicious files before unsafe parsing or public exposure.
- Logs and error responses must be checked for tokens, provider secrets, prompts, private content, and internal stack traces.
- Safety evaluations must include multilingual slices and documented false-positive/false-negative review.
- Security regression tests must run in CI; production changes require rollback, incident owner, and monitored rollout.
- Do not claim “fully secure,” “jailbreak-proof,” or legal compliance based only on passing tests.

### F. Readiness verdict

GERSA has meaningful starting controls: Supabase session verification, input validation, provider allowlists, private user-scoped Storage, hourly generation quotas, generic user-facing errors, and targeted tests. These do not yet amount to a complete AI safety/security program. The highest-priority work is server-enforced authorization for every future capability, prompt-injection and cross-tenant red-team coverage, safe file inspection, spend/concurrency abuse controls, redacted observability, and a rehearsed incident process.

**Verification boundary:** source and workflow inspection only. No live penetration test, red-team execution, production WAF/header/secret review, file malware scan, provider moderation test, or incident drill was performed. No application code, database, credentials, paid service, or production configuration changed.


## Part 7.27 — Legal, Privacy, Compliance, Intellectual Property, and Business Governance

### A. Repository findings

Reviewed README, package manifest, ignore rules, conversation/storage migrations, documentation inventory, and prior wallet, marketplace, identity, and data-governance findings.

- No dedicated user-facing Privacy Notice, Terms of Service, Acceptable Use Policy, AI Use Disclosure, cookie notice, Data Processing Agreement, enterprise agreement, refund policy, or copyright/IP policy was found in the inspected repository inventory.
- README is technical setup guidance, not a privacy notice or customer contract.
- The app stores account-linked conversations, generated project data, and user files. RLS and private Storage are security controls; they do not themselves establish lawful basis, transparency, retention, data-subject rights, processor contracts, or legal compliance.
- AI inputs are sent to external providers. A complete provider/subprocessor register, provider retention/training terms, processing-region inventory, international transfer assessment, and deletion propagation process were not established in reviewed source.
- No user-facing export/deletion workflow, privacy request intake, policy-version acceptance ledger, DPO contact, or retention/purge schedule was established in reviewed paths.
- Wallet/payment code was not found in reviewed source. Classification of future credits depends on actual funds flow, redemption, transferability, and acceptance—not the label “credits.”
- No business entity, tax registration, supplier contract, merchant disclosure, or enterprise contract template was established by this source review. .gitignore hygiene does not prove secrets have never entered Git history or external systems.

### B. Philippine legal and regulatory assessment checklist

This is planning guidance, not a legal opinion or a finding of compliance/non-compliance.

1. **RA 10173, Data Privacy Act and NPC rules:** map PIC/PIP roles per purpose; document an appropriate lawful basis; provide notice of data categories, purposes, recipients, retention, rights, and contact details; apply transparency, legitimate purpose, proportionality, accuracy, retention limitation, security, and accountability. Assess DPO/DPS registration applicability using current NPC rules and actual organizational facts. Plan data-subject requests, breach response, processor agreements, and international transfers with Philippine privacy counsel.
2. **NPC registration/accountability:** maintain data inventory, processing records, vendor register, privacy impact assessment where appropriate, accountable privacy contact, and documented request/incident handling. Do not assume a universal exemption or universal filing obligation.
3. **RA 11967, Internet Transactions Act and IRR:** if GERSA offers services/marketplace transactions to Philippine consumers, assess online merchant/platform duties, truthful business and service disclosures, transaction records, complaint handling, consumer redress, pricing, renewal/cancellation, refunds, and seller/service-provider identity.
4. **BSP/payment and stored value:** use an appropriately authorized payment provider. Obtain specialist advice before issuing stored monetary value. BSP e-money classification depends on economic/operational characteristics. Keep internal, non-transferable service credits distinct from cash balances, redeemable/transferable value, or third-party merchant acceptance. Avoid cash-out, peer transfer, or merchant acceptance absent specific legal review. Use hosted checkout and verified server webhooks.
5. **Copyright/IP:** license source materials, fonts, stock assets, datasets, templates, and model APIs. Define user-content processing license and output rights carefully. Do not promise every AI output is copyright-protected, exclusive, non-infringing, or commercially safe. Review provider terms, attribution, prohibited uses, commercial rights, takedown/reporting, impersonation, and trademark procedures.
6. **Business/tax/consumer governance:** confirm operating entity, business registration, BIR/invoicing/tax treatment, local permits, merchant-of-record responsibilities, support, complaints, refunds, chargebacks, account closure, and dispute resolution with Philippine professionals.

### C. Required policy and contract set

Before public commercial launch, prepare and version: Privacy Notice; Terms of Service; Acceptable Use Policy; AI Use Disclosure; cookie/tracking notice where applicable; DPA and subprocessor list for enterprise; pricing/credits/subscription/cancellation/refund/failed-generation policies; copyright/IP and user-content license; takedown/reporting and abuse process; security contact and incident communication policy; enterprise order form, SLA, confidentiality, security schedule, and data deletion/return terms. Each needs an effective date, change history, accessible current version, and acceptance evidence where required. A generic checkbox is not a substitute for purpose-specific notice or valid consent.

### D. Data governance requirements

- Map each data category to purpose, lawful basis, source, recipient, storage location, retention, role access, and deletion method.
- Classify conversations, files, identity, billing, security logs, and sensitive personal information; minimize collection and access.
- Define category-specific retention and deletion/anonymization, subject to legal holds and obligations.
- Provide verified and auditable access, correction, objection/blocking, portability where applicable, and deletion request workflows.
- Maintain AI/payment/hosting/analytics/support subprocessor contracts and register; assess cross-border transfers and provider retention/training settings.
- Do not reuse customer prompts/files/outputs for training, benchmarking, or public examples by default. Use explicit, informed, revocable opt-in where appropriate.
- Separate billing records from conversation content and restrict finance/admin access.
- Policy claims must match verified behavior; do not claim no retention/training, deletion, encryption, or a processing region without evidence.

### E. Commercial launch gates

- Philippine privacy counsel reviews PIC/PIP roles, lawful bases, privacy notice, DPO/DPS registration applicability, processor terms, cross-border transfers, and breach response.
- Payments counsel reviews wallet/credit design and gateway flow; gateway authorization and signed webhook handling are tested.
- Business/tax professionals confirm entity, registration, invoicing, tax, consumer disclosures, and merchant responsibilities.
- IP counsel reviews output disclaimers, source/model licensing, user-content license, complaints, and commercial-use claims.
- Policies and enterprise agreements are published, versioned, accessible, and aligned with actual system controls.
- Export/deletion, retention, vendor register, privacy requests, and incident procedures are tested end-to-end.
- No paid wallet/enterprise launch based on assumptions about regulatory classification, output ownership, provider data use, tax, or licensing.

### F. Authoritative references

- NPC Data Privacy Act: https://privacy.gov.ph/Data-Privacy-Act/
- NPC rights/accountability: https://privacy.gov.ph/DATA-PRIVACY-ACT/
- NPC registration FAQs (updated January 5, 2026): https://privacy.gov.ph/pips-and-pics/faqs/
- DTI RA 11967 and related laws: https://ecommerce.dti.gov.ph/related-laws-policy-issuance/
- DTI Internet Transactions Act IRR: https://ecommerce.dti.gov.ph/implementing-rules-and-regulations/
- BSP e-money provisions: https://www.bsp.gov.ph/Regulations/MORB/2023_MORB/2023_MORB_P7/2023_Part%20VII_01%20Electronic%20Payment%20and%20Financial%20Services.pdf
- IPOPHL copyright: https://www.ipophil.gov.ph/copyright/
- IPOPHL September 17, 2026 AI-related works notice: https://www.ipophil.gov.ph/news/ipophls-new-draft-guidelines-put-human-creativity-at-the-center-of-copyright-registration-for-ai-related-works/

The IPOPHL AI-related guidance in the cited notice was a draft/proposal, not a final binding rule at publication; re-check status before relying on it.

### G. Readiness verdict and verification boundary

The repository is not yet a complete legal/compliance package for a public commercial AI platform. This review does not establish a violation or compliance status. No legal opinion, entity/tax/NPC registration check, provider contract review, payment gateway due diligence, or production privacy inspection was performed. No code, database, credentials, paid service, or production configuration changed.


## Part 7.28 — Business Model, Monetization, Subscriptions, AI Credits, and Financial Sustainability

### A. Current repository findings

Reviewed:
- `package.json`
- `functions/api/chat.js`, `image.js`, and `drama/generate.js`
- `functions/_lib/engines/index.js`
- `functions/api/_lib/usage-limit.js` and its tests
- `wrangler.jsonc`, README, and repository-wide finance/pricing/marketplace file inventory

Findings:
- No wallet, cash balance, AI credit ledger, payment order, GCash/Maya gateway, payment webhook, subscription, paid-plan entitlement, invoice, refund, settlement, provider cost ledger, or financial admin dashboard implementation was found in the inspected repository tree.
- Existing `ai_usage_windows` controls fixed hourly request allowances. They are not money balances, billable usage records, provider-cost accounting, or subscription entitlements.
- Chat returns the reply and provider name; Image returns image data, MIME type, and model; Drama persists generated project content. The inspected responses do not establish token/compute usage, confirmed provider cost, customer charge, price version, settlement ID, or refund reference.
- Chat and Drama use the shared provider router; Image uses Workers AI directly. Provider fallback can change the actual provider from the user's selected provider. A future paid receipt must use the actual provider/model and applicable price version, not only the requested provider.
- The current provider router does not establish a central model catalogue with verified capabilities, commercial availability, price version, health, or per-request cost. A vendor catalogue count (including the proposed 309-model target) is not proof of integration, availability, or paid entitlement.
- Package scripts and inspected code do not show a subscription billing service, recurring renewal processor, customer payment portal, accounting reconciliation, or revenue/margin reporting.
- No finance calculations, payment integration, or live provider cost checks were performed. This is source inspection only.

### B. Business model principles

- Keep the basic GERSA workspace and paid external/model usage clearly distinguished. Do not promise unlimited generation or imply that every catalogue model is included in a subscription.
- Use a transparent hybrid model: optional subscription for workspace features/allowances, plus separately metered AI credits or per-job charges for variable-cost generation. Final plan packaging and prices require measured costs and user research.
- Separate **cash balance**, **non-cash service credits**, **subscription entitlement**, and **promotional credits**. They are different accounting and legal objects; never silently convert one into another.
- Do not assume 1 credit equals ₱1. Credit denomination must be explained, versioned, and linked to a transparent price schedule. If credits are merely an internal unit of service, keep them non-transferable and non-cash-redeemable unless legal review approves otherwise.
- Use customer-funded usage and hard preflight budgets. GERSA must not knowingly front provider costs for an unreserved paid request.
- Treat top-ups as customer liabilities or deferred balances until properly consumed or otherwise lawfully recognized; do not count gross deposits as earned revenue or profit.
- Calculate business sustainability from collected, settled revenue less payment fees, provider costs, refunds/chargebacks, taxes, infrastructure, support, and other operating costs. Fund infrastructure growth from verified net operating surplus, not gross wallet deposits.
- Keep a Free-first development posture; do not upgrade Cloudflare, Supabase, or provider plans without measured need, budget, and owner approval.

### C. Proposed monetization structure (planning only)

1. **Free workspace:** account and basic productivity features with clearly stated fair-use limits. No hidden paid provider calls.
2. **Optional subscription tiers:** may provide workspace capabilities, collaboration/storage allowances, priority queue, administration, or a defined monthly allowance. Subscription does not automatically include unlimited variable-cost AI.
3. **AI credits / pay-as-you-go:** user chooses a model or GERSA auto-routing; show estimated cost/credit range before paid work and actual charge after successful settlement.
4. **Marketplace models:** separately opt-in, entitlement-gated model catalogue. Each entry must show provider, model/version, modality, availability state, pricing unit, minimum/maximum charge, limitations, data handling link, and whether GERSA has verified the integration.
5. **Business/enterprise:** negotiated seats, workspace controls, audit, support/SLA, data processing terms, volume commitments, and separately metered high-cost model/media workloads.
6. **Promotional credits:** separately tracked with issuer, grant reason, expiry, eligible products, refundability, and abuse controls; never disguise them as cash.

Plan names, monthly prices, allowances, taxes, and margin targets remain undecided until actual provider rates, payment fees, tax obligations, operating costs, and demand are measured.

### D. Cost and price engine

For each model/operation, maintain immutable, effective-dated price versions with:
- Provider, model ID/version, modality, region, pricing unit and currency.
- Input/output token rates or image/video/audio/compute unit rates where applicable.
- Minimum charge, rounding rules, provider-specific fees, retries and fallback billing behavior.
- Price source, retrieval timestamp, verification status, effective start/end, and reviewer.
- GERSA platform fee/markup, payment fee allocation, tax treatment (as reviewed by professionals), and customer-facing displayed price.

Estimate before execution using conservative upper bounds and reserve enough funds/credits. Record actual usage returned by the provider where available; otherwise mark cost as estimated/unconfirmed and do not represent it as exact. Never invent token usage or model costs when an adapter does not return them.

Suggested unit economics per successful job:
- Gross collected service charge, excluding customer wallet deposits.
- Less provider cost, payment processing fees, refunds/chargebacks, taxes and applicable pass-through charges.
- Less attributable infrastructure/support costs where measurable.
- Result: contribution margin and net operating result, with methodology and time period stated.

Do not conceal fallback provider cost differences. If fallback changes the price materially, require a pre-authorized maximum budget or stop and ask the user before continuing.

### E. Wallet, credit, and payment architecture

Retain the proposed ledger architecture from the earlier wallet audit:
- `wallet_accounts`, `wallet_transactions`
- `payment_orders`, `payment_webhook_events`
- `ai_credit_accounts`, `ai_credit_transactions`
- `ai_usage_records`, `ai_usage_reservations`, `ai_settlements`
- `ai_model_catalog`, `ai_model_price_versions`
- `refunds_reversals`, `financial_reconciliation_runs`
- `admin_financial_audit_logs`

Required controls:
- Gateway-hosted checkout where possible; verify signed server-to-server payment webhooks, amount, currency, order reference, provider transaction ID, and event replay/idempotency.
- Never credit a wallet from a browser success redirect or client-supplied payment status.
- Use immutable double-entry-style or otherwise fully reconcilable ledger entries; never directly overwrite a balance without a corresponding auditable transaction.
- Reserve/authorize a request budget before calling a paid provider; settle only after successful billable output and confirmed usage. Release reservation on failure/cancel; issue auditable refund/reversal on partial failure or dispute.
- Use unique request IDs and idempotency keys across retries, provider callbacks, webhook events, and settlement. Prevent duplicate charges, duplicate top-ups, negative balances, and concurrent double-spend.
- Separate cash ledger, purchased service credits, subscription allowances, promotional credits, and usage reservations.
- Maintain daily gateway-to-ledger reconciliation, exception queues, chargeback handling, refund reasons, and finance audit logs.
- Never store raw card details or payment credentials. Use an appropriately authorized payment provider and obtain Philippine regulatory advice before introducing stored-value or cash-like wallet features.

### F. Member and admin financial dashboards

**Member dashboard** (own account only):
- Cash balance if legally and operationally applicable; purchased, promotional, and subscription credits separately.
- Pending reservations, successful deductions, failed/released reservations, refunds, expiry rules, receipts and transaction history.
- AI model/provider usage, date range, request status, actual versus estimated charge, and downloadable statements.
- Plan renewal/cancellation, usage limits, budget alerts, and spending controls.
- Clear distinction between requested provider and actual provider after fallback.

**Admin finance dashboard** (strict server-authorized roles):
- Aggregate liabilities by wallet/credit type, top-ups, unspent balances, subscriptions, settled revenue, refunds, chargebacks, taxes/fees, provider spend, and contribution margin.
- Cost and usage by provider/model/version/tenant/period; price changes and anomalous spend.
- Reconciliation exceptions, failed webhooks, duplicate/replayed events, negative-balance attempts, suspicious top-ups, and refund queues.
- Separate financial reporting from ordinary support access; sensitive actions require strong authorization, audit logs, and dual approval where appropriate.
- Never expose one member's transaction details to another member or ordinary support staff without a defined, authorized purpose.

### G. Marketplace and entitlement governance

- Model states: `catalog_only`, `integration_in_progress`, `configured_unverified`, `verified_tested`, `temporarily_unavailable`, `retired`.
- Only `verified_tested` models may be presented as ready for paid generation; display other states honestly or hide them from purchase.
- Each model must pass capability, region, provider account, pricing, commercial terms, safety, latency, output validity, and billing tests.
- Subscription entitlement and model entitlement are separate checks. A paid plan does not grant every marketplace model by default.
- User-selected model and automatic routing must respect allowed providers, budget, region, data policy, and plan. No silent paid model substitution or unapproved parallel/fusion calls.
- Show total estimated spend for sequential/parallel/consensus workflows before execution; each sub-call must be included in the reservation.
- Apply per-user, tenant, model, route, and global spend ceilings, concurrency controls, daily/monthly budgets, and emergency provider kill switches.

### H. Launch gates and acceptance tests

- Reconcile every successful paid job from preflight estimate → reservation → provider execution → actual/estimated usage → settlement → receipt.
- Test failure, timeout, cancellation, fallback, partial output, provider retry, duplicate request, webhook replay, concurrent requests, refund, chargeback, and reconciliation mismatch.
- Prove a user cannot spend another user's balance or access another tenant's financial data; verify server-side roles and RLS.
- Verify no negative balance, double-spend, double top-up, or duplicate settlement under concurrency.
- Confirm displayed price and price version match the amount charged; show estimate versus confirmed cost honestly.
- Verify model catalogue status and pricing provenance before paid listing.
- Run a shadow ledger with no real money movement before launch; then controlled low-value payment tests with an authorized gateway and owner approval.
- Obtain privacy, consumer, tax, and payment regulatory review before real-money wallet or subscription launch.
- Set a positive contribution-margin target only after measured provider, payment, tax, support, and infrastructure costs are available. Pause or reprice loss-making models rather than subsidize them unknowingly.

### I. Readiness verdict and verification boundary

The current repository has basic request quotas and provider routing but no implemented wallet, payment, subscription, AI credit, model pricing, financial ledger, settlement/refund, or finance dashboard in the inspected tree. Monetization remains a blueprint, not a live capability. The safest path is first to measure actual provider costs and usage, then build a no-money shadow ledger and entitlements, then integrate a licensed gateway after legal review and explicit owner approval. No prices, provider rates, margins, or revenue projections are asserted here.

**Verification boundary:** repository source and file-inventory inspection only. No live provider pricing, payment gateway, bank settlement, subscription, taxes, accounting records, or user demand was measured. No code, database, credentials, paid service, or production configuration changed.


## Part 7.29 — GERSA One Brain: Multi-LLM, Independent Intelligence, and Universal Learning Architecture

### A. Core architecture principle

GERSA One Brain is the owner and coordinator of its intelligence architecture. External Large Language Models (LLMs) are replaceable specialist components—not the whole GERSA brain, not the source of GERSA's identity, and not the sole owner of its knowledge or decisions. Provider independence, user privacy, explicit permissions, truthfulness, and cost controls are mandatory design principles.

### B. Multi-LLM specialist layer

- Support a provider-neutral registry for external and locally hosted LLMs (examples may include GPT, Gemini, Claude, Llama, Qwen, and other models only after verification).
- Record each model's provider, exact model/version, supported capabilities, language and modality coverage, context limits, availability, license/usage restrictions, data-handling terms, region, latency, price source/version, and verification status.
- Route each task to the least-cost suitable model that meets quality, safety, privacy, latency, and entitlement requirements.
- Support single-model, sequential, parallel, and consensus workflows only when policy, user settings, budget, and task risk permit. Do not silently fan out prompts or incur multiple-model costs.
- Treat model agreement as a signal, never as proof. Verify material claims against independent evidence and authoritative sources.
- Preserve actual provider/model provenance, fallback history, and usage details for user-visible receipts and future billing.

### C. GERSA-owned intelligence engines

The central coordinator should orchestrate independently governed engines, including:
- Input understanding and task classification.
- Reasoning, planning, and workflow decomposition.
- Universal knowledge retrieval and knowledge graph.
- User-controlled memory and project context.
- Global language, script, dialect, transliteration, and code-switching intelligence.
- Research, source provenance, evidence checking, and contradiction detection.
- Truth-first and zero-fabrication checks.
- Moral, ethical, fairness, privacy, consent, and safety policy evaluation.
- Tool/agent authorization and human approval for consequential actions.
- Output quality evaluation, correction, and feedback processing.
- Artifact/job management, usage metering, cost estimation, and entitlement enforcement.

These are target architecture components; their listing does not assert that they are implemented or connected in the current application.

### D. Python, PyTorch, Transformers, GPU, and training data

- Use Python selectively for AI/ML services, data preparation, evaluation, research processing, and model-serving integrations where justified.
- Consider PyTorch for experiments, model development, and fine-tuning; use the Transformers ecosystem where it fits model loading, tokenization, training, and inference.
- Treat GPU compute as an optional, metered resource. Start with existing external providers and small experiments; do not provision always-on GPU infrastructure without measured workload, budget, and owner approval.
- Build a lawful, curated dataset pipeline with source, license/consent, provenance, quality labels, language coverage, versioning, retention, and removal procedures.
- Distinguish retrieval/knowledge-base updates, prompt/context improvements, supervised fine-tuning, and foundation-model pretraining. Saving an answer to memory does not train model weights.
- Do not use private conversations, personal data, or copyrighted material for training without an appropriate legal basis, permissions, and user-facing controls.
- Do not claim GERSA has trained its own foundation model until a reproducible training/evaluation/deployment process proves it.

### E. Universal knowledge and continuous learning

- Organize knowledge across sciences, mathematics, health, technology, engineering, humanities, languages, arts, business, law, culture, environment, and practical domains.
- Store claims with source, author/publisher where available, publication/effective date, retrieval date, jurisdiction/context, evidence, verification status, confidence calibration, and version history.
- Track conflicting sources and changing facts; surface uncertainty and knowledge freshness.
- Separate verified facts, interpretations, estimates, predictions, opinions, and unresolved questions.
- Provide knowledge-graph relationships and semantic retrieval while preserving source-level provenance.
- Use approved corrections and evaluations to improve retrieval, prompts, workflows, and—only through a separately governed pipeline—training datasets.

### F. Truth, ethics, and responsible decision standard

- Never fabricate facts, citations, sources, tool use, verification, capabilities, or results.
- Say "I don't know" or request clarification when evidence is insufficient; never present guesses as established facts.
- Distinguish factual disputes from moral disagreement, cultural variation, and jurisdiction-specific law.
- Evaluate honesty, human dignity, fairness, consent, privacy, accountability, harm prevention, and applicable policy/law.
- Explain material uncertainty and decision rationale; correct errors with traceable updates.
- Apply safeguards to high-impact medical, legal, financial, employment, and other consequential decisions; require qualified human review where appropriate.
- Refuse or safely redirect requests that would enable serious harm, abuse, fraud, or unauthorized access.

### G. Independence, resilience, and cost controls

- GERSA-owned knowledge, user-authorized memory, workflow definitions, policy, and artifacts must not depend on one external model provider.
- If a provider becomes unavailable, use a verified alternative only if permissions, task suitability, privacy terms, and budget allow; otherwise explain the limitation.
- Apply per-user, per-task, per-provider, and platform spend limits; estimate before expensive parallel workflows and require confirmation where configured.
- Keep provider API keys server-side, use least-privilege secrets, and log access without exposing sensitive prompt contents unnecessarily.
- Keep user-facing usage records separate from privileged administrative financial and operational dashboards.

### H. Acceptance gates before implementation or launch

- Demonstrate provider replacement without loss of GERSA-owned knowledge, memory, or artifacts.
- Verify model capability, license, data terms, pricing, region, and health before enabling a model for users or paid marketplace listing.
- Test routing, fallback, parallel cost ceilings, consent, tenant isolation, prompt injection, provenance, and refusal/safe-completion behavior.
- Benchmark factual accuracy, citation validity, calibration, hallucination rate, multilingual/Taglish quality, latency, and cost by task and language.
- Prove that unsupported claims and fabricated citations are caught or clearly marked; verify the system can abstain when evidence is inadequate.
- Validate dataset licensing, consent, deduplication, contamination checks, privacy filtering, versioning, and reproducible training/evaluation.
- Require owner approval before paid GPU infrastructure, model training expenditure, provider fan-out billing, or production rollout.

### I. Current-state boundary

This section records the target architecture and requirements only. It does not establish that multi-LLM orchestration, Python ML services, PyTorch training, a GPU training environment, universal knowledge coverage, or an independently trained GERSA foundation model currently exists. Repository implementation and live provider/service status must be audited separately before any capability is described as available. No application code, database, secrets, paid infrastructure, or production deployment is changed by this blueprint entry.


## Part 7.30 — Complete Functionality Audit, Corrective Priorities, and Safe Operating Guide

### A. Audit method and status vocabulary

Every capability must be classified as: **implemented and source-confirmed**, **partially implemented**, **implemented but not integrated**, **planned only**, or **not verified**. A source file, export, test, migration, UI label, provider catalogue, or blueprint entry alone does not prove that a feature is connected, deployed, configured, or working in production.

This review is a first-pass source inspection of the current `main` tree and existing documentation. It is not a full line-by-line audit of all 142 repository files, a live Cloudflare/Supabase inspection, a production test, or a test/build execution.

### B. Confirmed source-level findings

1. **Application and runtime:** React/Vite application, Cloudflare Pages Functions, Supabase client, and Wrangler Pages configuration are present. The package scripts provide Vite build and Vitest tests. CI runs npm ci, npm audit, npm test, and npm run build.
2. **Chat request path:** `functions/api/chat.js` authenticates a Supabase bearer token, validates the message and provider, applies the chat request quota, calls the provider engine router, and returns reply plus actual selected/fallback provider. In the inspected handler, it does not call the Input Understanding V3 pipeline or the research/knowledge intelligence pipeline.
3. **Provider routing:** `functions/_lib/engines/index.js` routes among Gemini, OpenAI, Anthropic/Claude, and Groq, with configured/conditional Gemini-to-Groq fallback. This is a provider router, not yet a general model catalogue, task planner, multi-LLM consensus engine, or verified 300+ model marketplace.
4. **Image generation:** `functions/api/image.js` uses the Cloudflare Workers AI binding and a fixed image model, authenticates the user, and applies an image request quota. It is a separate generation path from the chat provider router.
5. **Drama generation:** `functions/api/drama/generate.js` uses the shared LLM provider router, validates request settings, applies a drama quota, normalizes generated drama data, and persists through Supabase. This is not evidence of native video rendering.
6. **Research/verification modules:** source contains search, source analysis, claim extraction, lexical evidence matching, explicit review, quality assessment, synthesis, and knowledge-record creation/version storage modules with tests. The research orchestrator deliberately leaves evidence matches as candidates, requires human review, and does not authenticate reviewer identity itself.
7. **Knowledge persistence:** `createKnowledgeRecords` is an in-memory transformation. A separate authenticated Supabase knowledge-version store exists, but its migration is marked PROPOSAL ONLY and must not be assumed applied to live Supabase. The current source does not prove an automatically running, global, shared GERSA knowledge base.
8. **Input Understanding V3:** the TypeScript package exports a structured pipeline with resource limits, analyzer registration, metadata, uncertainty, risk, evidence, and clarification contracts. The inspected chat handler does not invoke it. Package exports and tests do not prove runtime integration.
9. **Language dictionary:** the dictionary package supports candidate collection and exact normalized lookup over approved entries. It is not yet a full semantic, morphology, translation, or universal language understanding engine. `CandidateWorkflow.approve` validates a reviewer ID string but does not authenticate or authorize that reviewer by itself; server-side role enforcement is required before real approval workflows.
10. **Python/model training:** the inspected package manifest and repository tree do not show an integrated Python/PyTorch training service or deployed GPU training system. These remain future architecture options, not current capabilities.
11. **Conversation history:** the migration defines user-scoped conversations/messages with RLS. Source review alone cannot prove that the migration is applied in production or that all policies have been tested live.
12. **Truth and ethics:** there are research evidence and review modules, but no integrated universal moral/ethical decision gate or end-to-end truth enforcement was established in the inspected chat request path.

### C. Main integration and correctness gaps

- The user-facing chat path currently reaches a selected LLM provider directly; it needs a deliberate, tested orchestration boundary before it can use input understanding, memory, knowledge retrieval, research, truth/safety policy, and artifact routing.
- Intelligence modules are separate capabilities. They must not be advertised as active in every conversation until wired into the actual request lifecycle and tested.
- Human review metadata is not reviewer authentication. Any approval action must be authorized server-side against a verified user, role, scope, and audit trail.
- Research search results and lexical matches are leads only. A source URL, publisher name, multiple agreeing models, or similarity score is not proof of truth.
- Knowledge record creation, persistence, retrieval, and model-weight training are distinct. Saving reviewed knowledge does not train an LLM.
- Existing quotas measure allowed request attempts/windows, not confirmed provider cost or financial settlement. Failed requests and retries need explicit usage/refund policy before wallet billing is built.
- Provider fallback, separate image generation, and drama generation need consistent provenance, error, timeout, retry, cancellation, and cost metering contracts.
- No current evidence proves that every migration is applied, every Cloudflare variable is correct, all providers are configured, or the production app passes end-to-end user workflows.

### D. Corrective implementation order

**Gate 0 — Preserve and baseline**
- Freeze scope, identify production branch and deployment SHA, capture current build/test/CI state, inventory migrations and environment-variable names (never values), and prepare rollback instructions.
- Reconcile source tree, Master Blueprint, Audit Guide, open PRs, and production deployment before changing code.

**Gate 1 — Critical reliability and security**
- Verify database migrations and RLS in a safe non-production environment; close message-role integrity and reviewer authorization gaps.
- Add request IDs, explicit timeouts, bounded retries, cancellation behavior, consistent error contracts, and safe structured server logs.
- Validate session ownership for every conversation, file, project, and knowledge record.

**Gate 2 — One Brain orchestration integration**
- Define one canonical request lifecycle: authenticate → validate → understand input → classify task/risk → load authorized context/memory → retrieve evidence if needed → plan → select permitted model/tool → estimate cost → execute → verify/evaluate → create artifact → persist conversation/provenance → meter usage → respond.
- Make each stage optional only by explicit policy and return truthful stage/provenance metadata.
- Keep the current direct path as a controlled fallback during migration; use feature flags and regression tests before switching users.

**Gate 3 — Truth, knowledge, and memory**
- Separate source discovery, evidence review, verified knowledge, provisional knowledge, stale knowledge, user memory, and model-training datasets.
- Require server-authenticated reviewer roles; preserve immutable review decisions and evidence provenance.
- Add contradiction, source independence, freshness, and confidence-calibration checks; allow abstention when evidence is insufficient.
- Do not let model consensus alone promote a claim to verified status.

**Gate 4 — Provider/model capability and cost control**
- Build a versioned provider/model registry with capabilities, language/modality support, region, data terms, license, availability, limits, pricing source/version, and verification state.
- Route to one suitable model by default. Require explicit policy/consent/budget for sequential or parallel multi-model calls.
- Track actual provider/model after fallback; estimate before paid work and settle only against defensible usage data.

**Gate 5 — Universal artifacts and specialist workspaces**
- Standardize job and artifact contracts for text, code, images, audio, video, documents, and drama outputs.
- Keep Meta AI/manual handoff clearly distinct from native rendering; never claim a media job completed until the artifact exists and is stored.
- Apply file ownership, MIME/size limits, scanning, versioning, trash/restore, and export controls.

**Gate 6 — Learning and model development**
- Begin with curated knowledge retrieval and evaluation, not expensive foundation-model pretraining.
- Add Python services only where a measurable need justifies a separate runtime; test service authentication, queueing, timeouts, data minimization, and cost.
- Experiment with PyTorch/Transformers and GPU fine-tuning only after lawful datasets, benchmark baselines, budget approval, and reproducibility controls exist.

**Gate 7 — Release and production verification**
- Run unit, integration, RLS, API contract, provider-mock, fallback, security, E2E, mobile, accessibility, and post-deploy smoke tests.
- Verify migration state, environment configuration, provider health, quota behavior, file persistence, conversation history, and recovery/rollback.
- Release behind feature flags with monitoring and staged rollout; pause on data isolation, billing, truthfulness, or safety failures.

### E. Practical operating guide for members and administrators

- Members should use the single GERSA assistant entry point for ordinary tasks. The system should disclose when it needs web research, external model use, file access, or a paid generation.
- Users should see which capability/model actually handled a task, whether fallback occurred, whether an answer is sourced or uncertain, and whether an output was saved successfully.
- Do not upload confidential or sensitive material unless the feature's privacy and retention terms are clear.
- For important current facts, ask GERSA to research and cite sources; treat unsupported output as unverified.
- Before expensive image/video/audio or multi-model work, show an estimate and require confirmation according to account settings.
- Admins should use separate, role-protected dashboards for operations, security, usage, and finance; admin access must never be inferred from a profile label or client-side UI.
- If a task fails, preserve the user's input and explain whether any quota/credit was consumed; do not claim a refund or successful save without a confirmed result.

### F. Completion definition

A feature is considered ready only when its UI, API, authorization, database/storage, provider integration, observability, documentation, automated tests, and production smoke checks agree. A blueprint entry, source module, passing unit test, or green build alone is not sufficient.

### G. Verification boundary

This first-pass audit is based on source files fetched from the GitHub `main` branch and documentation branch. No tests/build were executed in this review; no live Supabase or Cloudflare settings, provider accounts, secrets, production user flows, payment systems, or GPU infrastructure were inspected. No application code, database, credentials, paid services, or production settings were changed.


## Part 7.31 — GERSA 309-AI Intelligence Library and Model-Catalogue Integration

### A. Product requirement

The 309 AI entries previously collected by the owner are to be incorporated into the GERSA One Brain design as a unified, searchable Multi-AI Intelligence Library and model catalogue. They are not 309 separate brains and must not be treated as 309 already-integrated or immediately usable providers. GERSA One Brain remains the central coordinator; each model is a selectable, replaceable specialist capability.

### B. Catalogue ingestion and identity

- Preserve the owner's original 309-entry list/screenshots as the source inventory when available; do not silently omit, rename, merge, or fabricate entries.
- Normalize each entry into a canonical model record: provider/owner, exact model name and version, modality, task capabilities, language coverage, context/input/output limits, supported regions, access method, license/usage terms, data handling, price and price source/date, rate limits, availability, and verification status.
- Deduplicate only with an auditable mapping that preserves original names and source references.
- Treat the count 309 as the owner's collected catalogue baseline, not a live count of verified integrations. Reconcile the exact list and current count against the original source material before implementation.

### C. Model lifecycle and availability states

Each model must have a clear state, at minimum:
- `catalog_only`: recorded but not technically connected or verified.
- `integration_in_progress`: adapter/configuration work underway.
- `configured_unverified`: credentials/configuration exist but successful controlled tests are incomplete.
- `verified_tested`: capability, access, license/terms, region, safety, and cost have passed documented checks.
- `temporarily_unavailable`: previously verified but currently unhealthy or inaccessible.
- `retired`: no longer supported or permitted.

Only `verified_tested` models may be offered as ready-to-use paid or production options. Display all other states honestly and never imply a model is available merely because it appears in the catalogue.

### D. One Brain model-selection and coordination

- The task classifier and capability registry should select a model based on task fit, quality, language/modality, privacy, jurisdiction, availability, latency, entitlement, and estimated cost.
- Default to one suitable model. Use a second model for review or collaboration only when the task policy and user/account budget permit it.
- Provide optional user choice for eligible models, while retaining an automatic selection mode.
- Support sequential, parallel, and consensus workflows only with explicit routing policy, traceable model provenance, and spend ceilings; model voting is not truth verification.
- Keep provider adapters replaceable so a provider outage or model retirement does not erase GERSA-owned knowledge, memory, conversations, or artifacts.
- Record which model actually processed the task, including fallback, so usage reporting and any future billing remain accurate.

### E. User and administrator experience

- Member-facing AI Library: searchable catalogue, filters by task/modality/language/provider, honest availability labels, verified capabilities, price/credit estimate where applicable, and a user usage dashboard.
- Automatic One Brain mode: GERSA selects the appropriate verified model and explains material routing/fallback decisions.
- Manual model selection: users may choose only models enabled for their account and region, with clear capability and cost information.
- Separate administrator controls: model onboarding, credential/configuration status, health checks, license and policy review, pricing/version management, enable/disable, incident history, and audit logs.
- Never expose provider secrets, internal credentials, or privileged admin controls in the member interface.

### F. Cost, safety, and governance

- Do not claim all 309 models are free, included, or accessible through one subscription. Access may require separate provider accounts, licenses, API keys, regional eligibility, or paid usage.
- Maintain a versioned price record with source and last-checked date; show estimates as estimates and disclose when provider pricing or usage is unknown.
- Enforce user entitlements, per-model budgets, rate limits, privacy restrictions, data retention requirements, and server-side authorization before a request is sent.
- Do not send private or sensitive content to a model unless the applicable provider terms, user consent, and data policy permit it.
- Review model licenses and output restrictions before enabling paid/commercial use.
- Keep the 309 catalogue distinct from the smaller subset that is integrated, configured, verified, and production-enabled.

### G. Acceptance gates

- Reconcile every original catalogue entry against a canonical model record and preserve provenance.
- Demonstrate accurate filtering, capability descriptions, status labels, and member/admin separation.
- Verify every enabled model with controlled tests for authentication, task capability, region, latency, errors, privacy/data terms, license, and price.
- Test automatic routing, manual selection, fallback, model retirement, unavailable-provider behavior, and no-provider-safe abstention.
- Prove that multi-model calls respect consent, budget ceilings, and actual provider/model usage records.
- Do not release a model as paid/production-ready until all required gates pass.

### H. Current-state boundary

This is a target requirement for the 309-entry catalogue. The exact 309 source entries have not been re-ingested or reconciled in this documentation update, and no claim is made that all 309 are connected, configured, licensed, priced, tested, or available. Existing source audit findings still indicate that the current provider router is limited to its implemented adapters and is not a 309-model marketplace. No application code, database, credentials, paid services, or production settings are changed by this documentation entry.


## Part 7.32 — 309-AI Functional Specialization Map for GERSA One Brain

### Classification rule

Classify the 309 catalogue entries by the work they perform, not merely by provider or brand. One model may have multiple verified capabilities; assign one primary category and optional secondary tags. Do not force a model into a category based only on its name. Use its official model card/API documentation and controlled tests. The categories below are functional groups, not claims that every group or every model is currently integrated.

### Functional groups and value to One Brain

1. **General-purpose language and conversation models** — understand instructions, explain, draft, summarize, converse, and coordinate broad tasks. Benefit: primary language specialists for everyday One Brain requests.
2. **Advanced reasoning and problem-solving models** — multi-step analysis, mathematics, logic, planning, structured decisions, and complex question decomposition. Benefit: deeper analysis and independent review; reasoning output still needs evidence checks.
3. **Coding and software engineering models** — code generation, explanation, debugging, refactoring, tests, SQL, API design, and repository assistance. Benefit: software development and GERSA maintenance.
4. **Research, search, and evidence-analysis models/tools** — search/query planning, document analysis, source extraction, claim comparison, and synthesis. Benefit: gather and organize evidence; source quality and citations must be checked separately.
5. **Image generation models** — create images, illustrations, concepts, assets, and visual compositions from prompts. Benefit: visual content creation for members and GERSA projects.
6. **Image editing and transformation models** — edit, inpaint, outpaint, remove/replace elements, restyle, upscale, and variations. Benefit: revise existing assets rather than regenerate everything.
7. **Vision and image-understanding models** — interpret screenshots, photos, diagrams, charts, documents, and visual scenes. Benefit: visual question answering, UI inspection, and image-based workflows.
8. **Video generation models** — generate clips or shots from text or images. Benefit: video production pipeline; track duration, resolution, consistency, watermark, licensing, and per-second cost.
9. **Video understanding and processing models** — summarize/analyze clips, detect scenes, extract events, captions, and temporal information. Benefit: review and organize video content; do not confuse analysis with video generation.
10. **Speech-to-text and audio transcription models** — convert speech/audio into text, potentially with timestamps and speaker labels. Benefit: meeting notes, subtitles, voice input, and searchable transcripts.
11. **Text-to-speech and voice generation models** — synthesize spoken output, narration, and supported voice styles. Benefit: accessibility, narration, and character dialogue; require voice consent and rights checks.
12. **Audio understanding and sound-analysis models** — classify, describe, transcribe, or inspect audio and sound events. Benefit: understand user-supplied audio and support media workflows.
13. **Music and sound-generation models** — create music, sound effects, or audio compositions where explicitly supported. Benefit: soundtrack and audio asset creation, subject to copyright and commercial-use terms.
14. **Embeddings and semantic-vector models** — convert text, images, or other supported inputs into vectors. Benefit: semantic retrieval for GERSA Memory, Knowledge Base, and Personal Files; embeddings are not answers or truth verification.
15. **Reranking and relevance models** — reorder retrieved passages/results by relevance to a query. Benefit: improve retrieval precision before One Brain composes an answer.
16. **Translation, multilingual, and language-specialist models** — translation, multilingual understanding, transliteration, language identification, and supported dialect tasks. Benefit: global language access; test Taglish, Filipino, regional variants, scripts, and cultural nuance rather than assuming broad language claims.
17. **Document and OCR extraction models** — read scanned pages, tables, forms, and structured document content. Benefit: turn user-authorized files into searchable, usable information while preserving page/source references.
18. **Classification, extraction, and structured-output models** — classify intents, detect entities, extract fields, and produce schema-constrained data. Benefit: reliable routing and workflow automation when outputs are validated.
19. **Small, fast, and low-cost models** — lightweight models optimized for latency or lower cost. Benefit: routine classification, short summaries, and simple tasks where quality is sufficient; benchmark before routing.
20. **Specialist scientific, mathematical, and domain models** — models specialized for fields such as science, math, medicine, finance, law, or engineering, only where exact capability is documented. Benefit: domain assistance with stronger task fit; high-impact outputs require trusted sources and qualified human review.
21. **Safety, moderation, and guard models** — detect policy risks, unsafe content, prompt injection, and sensitive data exposure. Benefit: additional protection around inputs, tool calls, and outputs; not a replacement for GERSA policy enforcement.
22. **Multimodal and real-time models** — accept or produce combinations of text, image, audio, or video, including supported live interaction. Benefit: fewer handoffs for cross-media tasks; verify exact input/output modalities and streaming limits.
23. **Model utilities and supporting components** — tokenization, preprocessing, enhancement, segmentation, format conversion, and other narrowly scoped components where present in the catalogue. Benefit: specialized pipeline steps rather than standalone conversational intelligence.

### How One Brain combines these groups

- **Understand:** language, vision, OCR, audio transcription, and classification specialists interpret the request and attachments.
- **Plan:** general-purpose and reasoning models help form a task plan, with deterministic GERSA rules controlling permissions and workflow.
- **Retrieve:** embeddings, search/evidence tools, and rerankers locate relevant user-authorized memory, files, and knowledge.
- **Create:** coding, image, video, speech, music, and document specialists produce the requested artifact.
- **Verify:** evidence-analysis, vision/document checks, tests, and safety components inspect results. A model's confidence or agreement with another model is not proof.
- **Deliver:** GERSA records provenance, selected model/version, fallback, source references, artifact status, usage, and cost before responding.

### Model record fields required for classification

For each original catalogue item, preserve its exact display name and model ID, provider, official description/source, primary category, secondary capability tags, accepted inputs, produced outputs, languages, context/size limits, hosting/API route, region, license, data terms, pricing basis, last-checked date, test evidence, and lifecycle state. Keep the original catalogue sequence number so every entry can be traced back to the owner's screenshots.

### Current inventory limitation

The retrieved prior context confirms the Cloudflare AI Models Catalog was shared in batches (1–144, 145–216, 217–240, 241–264, 265–288, and 289–309), and examples include GPT, Gemini, Claude, Meta, Qwen, Llama, Seedance, Veo, and Whisper. However, the complete exact 309-row list is not present in the currently retrievable source material. Therefore this section defines the classification framework only; it does not pretend to assign every exact model name. The original entries must be re-ingested and individually mapped before the catalogue is called complete.



## Part 7.33 — GERSA Independent Offline Intelligence, PWA, and Local Runtime Architecture

### 7.33.1 Purpose and product promise

GERSA One Brain must remain useful when a device temporarily or permanently loses internet access. Offline operation is a first-class architecture target, not a claim that every online provider model or every feature can run without a network. The user should continue to reach one familiar One Brain interface; the system should select the best available local capability, explain reduced capability when necessary, preserve authorized local work, and synchronize safely when connectivity returns.

The offline promise is capability-tiered:
- **Offline shell:** the installed/cached application opens and provides navigation, saved local documents, settings, and an honest offline status.
- **Offline assistant:** a compatible on-device model can answer supported prompts using locally available knowledge and permitted local context.
- **Offline workspace:** supported local drafting, coding assistance, document processing, and queued jobs remain available within device limits.
- **Hybrid continuity:** when connectivity returns, One Brain may offer or automatically perform only policy-authorized synchronization and remote delegation, subject to user consent, privacy, entitlement, and cost controls.

Never imply that all 309 catalogue entries run offline. A hosted model can run locally only if compatible weights/runtime are available, the license permits it, and the device can support it. The local model library is a separately curated subset.

### 7.33.2 Central orchestration

The **GERSA Multi-AI Orchestration & Execution System (MOES)** is the operational coordinator under One Brain. It owns:
- a versioned registry for local and remote models, tools, capabilities, constraints, license, provider, price, privacy terms, and verification state;
- task classification and capability-based routing;
- device capability checks (available memory/storage, runtime support, model size, power/performance profile);
- local-first, remote-first, and hybrid routing policies, with user/admin policy and per-task overrides;
- job scheduling, cancellation, progress, retry, offline queueing, and idempotency;
- provider adapters, local runtime adapters, permission checks, cost/credit estimation, budget enforcement, fallback, and result provenance;
- independent verification and safety gates before delivery.

One Brain remains the user-facing intelligence and decision layer; MOES coordinates execution. A specialist's output is not automatically true. Model agreement is not proof.

### 7.33.3 PWA and offline application shell

The web application should be progressively enhanced as an installable Progressive Web App (PWA), subject to browser/device support:
1. Serve over HTTPS and provide a valid web app manifest with application name, icons, start URL, display mode, theme colors, and scope.
2. Register a versioned service worker that caches the minimal application shell and explicitly selected static assets.
3. Use a deliberate cache strategy by resource type: precache the versioned shell; use network-first with bounded fallback for frequently changing public data; use stale-while-revalidate only for safe, non-sensitive static/reference assets; do not blindly cache authenticated API responses.
4. Display connection state and distinguish cached content, local content, queued work, and fresh server data.
5. Support service-worker update notifications and safe activation so an update does not silently discard unsaved work.
6. Provide a documented cache reset/recovery route and storage-usage view.

A service worker caches application resources; it does not itself provide an AI model or make Cloudflare/Supabase services available offline.

### 7.33.4 Local storage boundaries

Use browser storage only for data appropriate to the device and browser:
- **Cache Storage:** versioned application shell and approved static assets.
- **IndexedDB:** structured local conversations, drafts, job queue metadata, model manifests, approved knowledge indexes, and synchronization records.
- **Origin Private File System (OPFS), where supported:** larger local model files and working artifacts, subject to browser quota and user-visible storage management.
- **Memory-only storage:** transient sensitive values that should not persist.

Local encryption and key lifecycle must be designed before storing sensitive user content. Do not store provider secrets, service-role keys, payment credentials, access tokens, or other server secrets in service-worker caches, IndexedDB, OPFS, or the browser bundle. Local device storage is not equivalent to a secure server vault. Provide sign-out, local-data clear, device-loss, shared-device, and account-removal controls.

### 7.33.5 Local inference and runtime adapters

Define a replaceable local inference interface rather than binding One Brain to one vendor/runtime. Candidate execution paths may include WebGPU where available, WebAssembly/CPU fallback for smaller workloads, and an optional trusted local companion runtime for devices that cannot run useful models in-browser. Each candidate requires compatibility, security, performance, license, and device testing before adoption.

The local model registry must record exact model/version, format, quantization, size, checksum/signature, supported runtime, minimum memory/storage, supported modalities/languages, context limits, license, source, safety limitations, and last verification date. Download only from trusted sources; verify integrity before activation; support pause/resume, insufficient-space warnings, deletion, version rollback, and model updates.

Device tiers:
- **Tier A — shell-only:** cached app, local drafts/files, and queued operations; no local LLM promise.
- **Tier B — lightweight inference:** small quantized models for limited text tasks, if measured device resources permit.
- **Tier C — capable local inference:** larger models and additional modalities only after benchmarked memory, thermal, battery, latency, and storage checks.
- **Tier D — companion runtime:** optional local desktop/service runtime with explicit installation, permissions, secure loopback communication, and signed updates.

Never assume WebGPU availability, a dedicated GPU, sufficient RAM, or unlimited storage. Detect capabilities at runtime and degrade gracefully. Python, PyTorch, and Transformers may support offline model development or a companion runtime in a later phase; they are not automatically present in the current browser application.

### 7.33.6 Offline knowledge and memory

Offline answers may use only knowledge that is already packaged, downloaded, or explicitly saved and authorized for local use. Separate:
- static/versioned reference knowledge;
- user-owned files and notes;
- locally available conversation memory;
- cached retrieval indexes and embeddings;
- live external information that is unavailable while disconnected.

Store provenance and freshness metadata, including source, version, retrieval date, and last successful update. Clearly label stale or locally cached facts. If a question depends on live news, current prices, changing law, current weather, account state, or other unavailable services, state that it cannot be verified offline. Ask the user to reconnect or provide a source rather than inventing an answer.

Local memory is user-controlled. Define retention, export, deletion, encryption, cross-device sync, and conflict resolution. Never silently upload private local files or conversations when reconnecting.

### 7.33.7 Offline jobs and synchronization

Represent every operation as a durable job with an ID, owner, task type, input references, permission scope, created/updated timestamps, state, retry policy, cost estimate (if applicable), and result provenance. Define states such as draft, queued-offline, waiting-for-user, running-local, waiting-for-network, running-remote, completed, failed, cancelled, and needs-review.

On reconnection:
1. Re-authenticate and refresh authorization safely.
2. Show the user what local items are pending synchronization.
3. Check ownership, schema version, file integrity, and permission scope.
4. Use idempotency keys and server-side conflict rules to prevent duplicate writes or duplicate paid generations.
5. Never execute a paid remote job merely because it was queued offline unless the user previously authorized that exact spending policy and the current entitlement/budget checks pass.
6. Surface conflicts and require user choice when automatic merging could overwrite meaningful content.
7. Record successful sync and preserve an auditable local/server status.

### 7.33.8 Routing, safety, and truthful degradation

For each request, One Brain/MOES must assess task type, local capability, device resources, data sensitivity, freshness requirement, safety risk, permissions, and cost. If local execution is insufficient, explain the available options: answer with a limitation, save a draft/queue, or request online delegation. Remote delegation must respect user consent, data minimization, provider terms, entitlement, and budget.

Safety, privacy, and authorization controls must not be bypassed because the device is offline. Local policy versions must be updated and versioned. High-impact or uncertain outputs should be marked for human review. Offline mode must not claim that external sources, live accounts, or provider APIs were checked.

### 7.33.9 Performance, reliability, and accessibility

Measure cold-start time, shell availability, model download size/time, storage footprint, first-token latency, tokens/second, peak memory, crash rate, battery/thermal impact, queue durability, sync success, conflict rate, and data-loss rate across representative low-, mid-, and high-capability devices. Respect reduced-motion, keyboard, screen-reader, and accessible status announcements. Make download size, storage consumption, and expected device requirements visible before a model download.

### 7.33.10 Phased delivery

- **Phase O0 — discovery:** inspect current Vite/React app, routing, auth lifecycle, hosting headers, browser support, storage needs, and current offline behavior. No implementation assumptions.
- **Phase O1 — PWA shell:** manifest, service worker, safe static caching, offline indicator, update lifecycle, and cache recovery.
- **Phase O2 — local workspace:** IndexedDB-backed drafts and job queue, user-visible local storage controls, and safe reconnect/sync design.
- **Phase O3 — local inference proof:** select one appropriately licensed small model; build a replaceable runtime adapter; test supported devices and quantify limitations.
- **Phase O4 — local knowledge:** downloadable, versioned, provenance-aware knowledge packs and local retrieval.
- **Phase O5 — hybrid MOES:** policy-based local/remote routing, cost/consent checks, idempotent jobs, verification, and observability.
- **Phase O6 — broader modalities:** add local vision/audio/code capabilities only when licensing, device benchmarks, safety, and user value justify them.

### 7.33.11 Release acceptance gates

A release is not “offline capable” merely because the page opens from cache. Test and document:
- first install and first online load, then airplane-mode restart;
- shell navigation and offline status with network physically disabled;
- no accidental authenticated-response or secret caching;
- local draft creation, persistence across restart, export, deletion, and recovery;
- model download integrity, pause/resume, insufficient storage, deletion, and rollback;
- local inference on declared supported devices, including unsupported-device fallback;
- stale/live fact disclosure and refusal to claim online verification;
- offline job persistence, reconnect authentication, duplicate prevention, conflict handling, and paid-job consent;
- sign-out and shared-device privacy;
- service-worker upgrade while drafts/jobs exist;
- accessibility, browser compatibility, performance, battery, and storage budgets.

**Current status:** this is a target architecture and documentation requirement. No PWA manifest/service worker, local inference runtime, model download, offline database, or sync engine is confirmed implemented by this section. Implementation requires a separate approved code plan, staged PRs, tests, and device verification.



## Part 7.34 — GERSA Standalone Downloadable Applications and Cross-Platform Product

### 7.34.1 Product requirement

GERSA One Brain must be distributable as an installable application that users can launch independently of the GERSA website. The website remains an access and account-management channel, but it must not be the only way to use the product. The target is one product identity and a shared One Brain experience across supported platforms, with platform-specific packaging, storage, permissions, updates, and local-runtime adapters.

Target distribution families:
- **Windows desktop:** signed installer/package (final format selected after packaging and update-channel evaluation).
- **macOS desktop:** signed and notarized application distribution, with a supported update channel.
- **Android:** installable app package and store distribution where eligible; direct distribution must preserve signature, update, and security controls.
- **iOS/iPadOS:** signed App Store/TestFlight distribution subject to Apple platform policies, sandbox restrictions, background execution and model-storage constraints.
- **PWA:** optional lightweight installable web application for supported browsers; it is a complementary delivery channel, not a substitute for native packaging where native capabilities are required.

Platform availability is a roadmap target, not a claim that all builds or store approvals currently exist.

### 7.34.2 Standalone behavior versus website dependency

A genuine standalone app must:
- have its own application identity, icon, launcher entry, version, settings, and platform navigation;
- launch from the operating system without opening a browser or navigating to the GERSA website;
- bundle or securely load its application interface and essential local components;
- provide offline shell, local files/drafts, and local inference when the device tier and downloaded model support it;
- connect to authenticated GERSA cloud APIs for online-only services, remote AI specialists, account billing/entitlements, and synchronization;
- clearly distinguish local execution from remote/cloud execution;
- preserve safe login, logout, session renewal, update, backup/export, and local-data deletion behavior.

**Important boundary:** a standalone app can run independently of the website's user interface while still relying on GERSA's backend services for cloud features. It cannot use remote 309 AI providers without network connectivity. Only a separately installed, compatible and licensed local model can provide local inference offline.

### 7.34.3 Shared product architecture

Maintain one canonical One Brain product experience and shared business rules, while separating platform-specific shells and adapters:

1. **Shared One Brain experience:** chat/workspace UX, task understanding, conversation/artifact model, language behavior, user preferences, and accessibility.
2. **MOES orchestration layer:** common task routing, model registry, local/remote policy, authorization, budget, job lifecycle, fallback, and provenance.
3. **Shared application/domain layer:** typed API contracts, validation, state transitions, file metadata, sync protocol, and feature entitlements.
4. **Platform adapters:** secure credential storage, filesystem access, notifications, share sheets, background tasks, local model runtime, download manager, and OS update integration.
5. **Local runtime:** model discovery, integrity verification, inference execution, local retrieval, resource monitoring, and safe unload/cleanup.
6. **Cloud services:** authenticated APIs, provider adapters, user-scoped cloud data, authorized remote model access, billing/usage, and cross-device sync.

Do not fork the One Brain rules independently per platform. Keep the domain contracts and safety/authorization behavior consistent; isolate genuine OS differences behind tested adapters.

### 7.34.4 Technology evaluation and architecture decision

The current product is a React/Vite application. Candidate packaging approaches should be evaluated with a small proof of concept before selecting a permanent stack:
- **Tauri** for desktop packaging where a smaller native shell, OS integration, and controlled local sidecar/runtime support are valuable.
- **Electron** as an alternative desktop route where its mature ecosystem or compatibility outweighs its larger runtime footprint.
- **Capacitor** as a possible mobile packaging path for reuse of the React interface with native plugins and platform-specific integration.
- **Native platform components** where local inference, file access, background work, or performance cannot be delivered reliably through a webview.
- **PWA** for low-friction install and offline shell, without pretending it supplies full native capabilities.

Evaluate build complexity, code reuse, accessibility, security boundaries, local inference support, app size, memory, startup time, update signing, store rules, device compatibility, maintenance burden, and total cost. Do not select a framework based only on popularity or theoretical capability. Record the decision and trade-offs in an Architecture Decision Record.

### 7.34.5 Downloadable model and local content manager

The installed app should provide a user-facing **GERSA Downloads & Local AI Manager**:
- list compatible local models and knowledge packs with model/version, capabilities, languages, file size, license, source, minimum device requirements, and last verification date;
- check available storage and device capability before download;
- show download progress, pause/resume, cancellation, checksum/signature verification, installation status, updates, and deletion;
- separate model weights from application updates and ordinary user files;
- prevent execution of untrusted or incompatible model packages;
- explain which features are available offline for the selected model and device;
- allow the user to remove models and reclaim storage without deleting personal documents;
- never bundle a large model into every installer by default unless size, license, update, and distribution economics justify it.

Downloads must use trusted distribution sources, integrity verification, version pinning/rollback, license acceptance where required, and a documented vulnerability/update response process.

### 7.34.6 Security and privacy for installed applications

- Use OS-provided secure storage/keychain/credential vault for refresh tokens and sensitive local credentials where available; never embed service-role keys or provider master secrets in application binaries.
- Treat all client binaries and local storage as inspectable and potentially compromised. Enforce authorization, entitlements, quotas, billing, and provider credentials server-side.
- Use short-lived access tokens, secure refresh rotation, device/session revocation, and explicit logout behavior.
- Sign installers and application updates; verify update signatures and protect release credentials.
- Apply least-privilege OS permissions. Request microphone, camera, files, notifications, and background access only when a feature needs them.
- Use secure IPC between app shell and local companion processes; restrict origins/ports and authenticate local requests.
- Protect local data with appropriate encryption and key lifecycle; document shared-device and lost-device limitations.
- Provide user-controlled local-data export and deletion, account deletion workflows, and clear sync consent.
- Do not treat obfuscation as a security boundary.

### 7.34.7 Application updates and release channels

Establish separate, signed release channels such as development, beta, and stable. Each release must include platform, version, build identifier, release notes, supported OS range, checksums/signature, compatibility metadata, and rollback procedure. Updates must preserve drafts, local jobs, and user files; migrations must be versioned and reversible where feasible. Users must be informed before a major update that changes storage, permissions, model compatibility, or data handling.

App-store review, signing certificates, developer accounts, notarization, and store-specific requirements must be planned and costed; none should be assumed free or already configured.

### 7.34.8 Offline, online, and hybrid experience

The same app should offer three honest operating states:
- **Offline:** local shell, local files, approved downloaded model, local knowledge and local tools only.
- **Online:** cloud services and authorized remote AI specialists can be used after authentication and policy checks.
- **Hybrid:** local-first or policy-selected execution with optional cloud delegation, explicit privacy/cost checks, and safe synchronization.

Show a clear per-task execution label such as “On this device” or “Cloud AI” and indicate when an operation requires connectivity. Do not silently upload private files or switch a task to a paid remote model without authorization.

### 7.34.9 Platform-specific acceptance matrix

For every supported platform, test:
- clean install, upgrade, uninstall/reinstall, launch without browser, and signed update;
- supported OS versions, architecture, permissions, accessibility, and screen sizes;
- login, token refresh, logout, device revocation, and offline restart;
- local files/model download, integrity check, storage exhaustion, deletion, and recovery;
- airplane-mode shell, local inference where supported, and truthful online-feature blocking;
- network transitions, queued jobs, synchronization, duplicate prevention, and conflict recovery;
- secure storage, local data protection, crash reporting/privacy, and no embedded secrets;
- performance, battery/thermal behavior, memory pressure, app size, and rollback.

A platform is not “supported” until its installable release, security review, device matrix, and release acceptance tests pass.

### 7.34.10 Staged delivery

- **Phase A — platform discovery:** audit current React/Vite app, API boundaries, authentication, file handling, routing, build configuration, and target user devices.
- **Phase B — architecture spike:** compare Tauri, Electron, Capacitor, PWA, and native alternatives; produce measured prototype and decision record.
- **Phase C — desktop MVP:** package one desktop platform first, launch independently, connect to existing authenticated APIs, and implement signed builds/updates.
- **Phase D — local runtime integration:** add one legally usable model on declared hardware tiers, downloads manager, local data controls, and offline acceptance tests.
- **Phase E — mobile MVP:** deliver Android/iOS platform builds with secure storage, lifecycle, permissions, and device testing; choose sequence based on actual target devices and resources.
- **Phase F — cross-device continuity:** implement safe user-approved sync, conflict resolution, artifact continuity, and unified settings.
- **Phase G — public distribution:** complete security/privacy review, signing, store submissions, support and rollback process, cost model, and release documentation.

### 7.34.11 Current implementation status

This section records the target product architecture only. It does not establish that Windows, macOS, Android, or iOS standalone builds, native wrappers, signed installers, app-store listings, local model downloads, or native update channels currently exist. A separate approved implementation plan and staged code PRs are required. Keep the current website operational while adding app distribution; do not replace or destabilize production during the migration.


## Part 7.35 — Universal Task, Workflow, and Artifact Lifecycle Engine

### Purpose
Define one consistent execution lifecycle for every GERSA One Brain request—whether the result is an answer, research report, code change, image, video, audio file, document, business plan, or multi-step project. Individual tools may specialize, but the user should experience one coherent workflow with visible progress, reliable recovery, and clear ownership of outputs.

### Core design
1. **Canonical request envelope:** assign a unique request/job ID; record the authenticated owner/tenant, project and conversation links, user intent, requested output type, constraints, language, privacy classification, capability requirements, budget ceiling, consent state, and creation time. Never trust client-supplied ownership or privileged fields.
2. **Plan before execution:** One Brain/MOES converts the request into a typed plan of steps, dependencies, required capabilities, estimated time/cost where available, risk level, and approval checkpoints. Ask the user only when a missing decision materially affects the result or safety.
3. **Capability-based execution:** each step declares its input/output schema, required model/tool capability, permission scope, data classification, timeout, retry policy, and whether it may incur cost or transmit private data. Route only to registered and eligible adapters.
4. **Durable job state machine:** support queued, validating, awaiting_user_approval, running, paused, retrying, verifying, completed, failed, cancelled, and expired states. Persist transitions server-side for cloud jobs and safely on-device for eligible offline jobs. Enforce legal transitions and idempotency.
5. **Approval gates:** require explicit approval before paid work beyond the user's pre-authorized budget, external sharing/upload of private content, irreversible actions, publication, sending messages, purchases, or destructive edits. Approval must identify the action, target, scope, and cost/impact.
6. **Progress and recovery:** show understandable step-level progress, current execution location (local/cloud/provider), delays, retry/fallback events, and blockers. Support cancellation, pause/resume where technically safe, bounded retries, timeout, and recovery after browser/app restart.
7. **Artifact contract:** every deliverable has a stable artifact ID, owner, type, version, title, creation/update timestamps, source job, project/conversation links, storage location, access policy, content hash where practical, and provenance manifest. Store generated files in Personal Files with user-visible save status; never claim a file was saved unless persistence is confirmed.
8. **Versioning and lineage:** preserve user-approved versions, record parent/derived relationships, distinguish original input from AI-generated and user-edited content, and support restore/export/delete according to retention policy. Destructive overwrite must be reversible where practical.
9. **Verification before delivery:** run output-specific checks (schema/build/tests for code, source and uncertainty checks for research, format/preview checks for documents, policy/quality checks for media). Report what was checked, what failed, and what remains unverified. A successful provider response alone is not proof of a correct or complete deliverable.
10. **Completion receipt:** summarize outputs, saved locations, versions, sources/provenance, checks performed, remaining limitations, actual billable usage if applicable, and any user action still required. Separate generated, saved, published, and externally sent statuses.
11. **Observability and privacy:** maintain minimal, access-controlled operational events for debugging, abuse prevention, cost reconciliation, and support. Do not log secrets or unnecessarily duplicate private prompts/files. Provide retention, export, and deletion behavior.
12. **Fair scheduling:** define per-user and per-tenant concurrency, queue limits, priority rules, resource quotas, backpressure, and abuse controls so one long media job cannot starve interactive chat or other members.

### Cross-cutting invariants
- A job must never silently change from local execution to paid cloud execution.
- A retry or fallback must not create duplicate charges, duplicate messages, duplicate files, or duplicate external actions.
- User cancellation must stop future steps where possible and accurately report any step already committed.
- A completed job and a saved artifact are separate states; persistence must be verified.
- The same request ID and artifact lineage must be traceable across One Brain, AI Studio, Personal Files, Projects, offline sync, usage billing, and admin audit.
- High-impact, irreversible, financial, legal, or external-facing actions require stronger authorization and human confirmation.

### Acceptance criteria
Demonstrate end-to-end workflows for text, research, code, image, video/audio, and documents; verify durable state after reload/restart; test cancellation, retry, fallback, duplicate prevention, approval denial, offline-to-online transition, artifact version restore, access isolation, deletion, and cost reconciliation. Publish a capability matrix showing which workflow states and controls are supported by each platform.

**Status:** target architecture only. This addition does not claim a universal job engine, artifact lineage, or cross-platform workflow has been implemented.

---

## Yugto 34 — Universal Workflow and Artifact Lifecycle Audit Checklist

1. Trace representative requests from the UI through authentication, validation, orchestration, provider/tool adapter, persistence, and final delivery. Record exact files and actual runtime behavior.
2. Inventory every generation endpoint and classify its request/response schemas, owner checks, permissions, provider selection, quota/cost behavior, timeout, retry, and error handling.
3. Identify which endpoints are synchronous versus asynchronous; document request limits, execution ceilings, and whether long-running jobs can survive browser closure or worker termination.
4. Design and test the canonical job envelope and server-authoritative state machine, including transition validation, idempotency keys, cancellation, retries, and duplicate suppression.
5. Audit all external side effects—paid inference, uploads, publication, email/message sending, purchases, and destructive edits—for explicit scoped approval and replay protection.
6. Trace generated outputs into Personal Files and Projects. Verify owner isolation, durable storage, stable artifact IDs, version history, content hashes, provenance, export, restore, and deletion.
7. Verify the UI distinguishes generated, verified, saved, published, and externally sent outcomes; test failure paths so the interface never reports success prematurely.
8. Define task-level progress events and privacy-safe observability. Ensure logs omit secrets and minimize sensitive prompt/file content.
9. Test fairness controls: per-user concurrency, queue limits, media-job isolation, backpressure, abuse limits, and cancellation of abandoned jobs.
10. Test online, offline, and hybrid execution transitions, including no silent paid remote fallback and no duplicate execution after reconnection.
11. Reconcile usage records with actual provider/model, usage measurements, price version, reservation, settlement, refunds, and user-visible receipts.
12. Produce a platform/modality support matrix and staged corrective PR plan. Keep documentation-only design separate from code implementation and production verification.

**Acceptance rule:** Do not describe One Brain as having a unified end-to-end execution lifecycle until representative workflows pass state, persistence, authorization, artifact, recovery, privacy, and cost tests. A generated response alone does not prove that its artifact was saved, verified, or delivered.

**Status:** audit checklist only. No application code, database, provider configuration, paid service, or production setting was changed by this specification.


## Part 7.36 — GERSA One Brain Unified Multimodal Interface and Capability-Truth Contract

### Product objective
A member should be able to express a goal in one natural-language conversation. GERSA One Brain should understand the intent, determine the required modality or combination of modalities, plan the work, select eligible tools/providers, and return the actual deliverable in that same conversation whenever supported. The user should not have to understand provider names, copy prompts between tools, or navigate separate generation workspaces for routine tasks.

### 7.36.1 One conversation, multiple output modalities
The unified conversation should support, as capabilities become genuinely available:
- text answers, writing, editing, translation, and structured documents;
- research, source review, evidence comparison, and cited reports;
- code generation, review, testing, and approved repository workflows;
- image generation and image editing;
- video generation, editing, storyboards, and production workflows;
- audio understanding, transcription, speech, voice, and music tasks;
- diagrams, sketches, lettering, presentations, spreadsheets, and business/marketing artifacts;
- combinations such as research → outline → document, or story → storyboard → image/video assets.

The interface may show modality-specific controls when they materially help, but these must remain parts of the same One Brain conversation and share its job, consent, progress, artifact, and history contracts.

### 7.36.2 Automatic modality and intent detection
For every request, One Brain should classify the intended outcome, required input types, output modality, constraints, quality target, language, and whether clarification is necessary. It should distinguish a request to explain how to create an image from a request to actually generate one. When the user clearly asks for a deliverable and a verified generation capability is available, proceed to create it rather than returning only a prompt. Do not ask the user to choose a provider unless manual selection is useful or explicitly requested.

### 7.36.3 Capability registry and provider transparency
Maintain a server-authoritative capability registry for each tool/model adapter. Record modality, supported tasks, input/output formats, limits, region, privacy/data handling, license/usage terms, availability, latency, price source and price timestamp, configuration state, test evidence, and lifecycle status. A provider name (Gemini, Groq, or another service) identifies an adapter/engine—not the identity or entirety of GERSA One Brain.

Use precise user-facing status:
- available and verified for this task;
- configured but not yet verified;
- temporarily unavailable;
- unsupported or not connected;
- requires user authorization or paid credits;
- completed, failed, or partially completed.

Never claim a capability is connected, free, working, or production-ready based only on a catalogue entry, prompt template, API key name, or provider marketing page. Check the live configured capability and applicable entitlement before execution. Do not expose secrets or internal routing details.

### 7.36.4 Direct generation versus prompt-only fallback
When a user asks to create an image, video, audio asset, document, or other artifact:
1. detect the requested deliverable and constraints;
2. check the verified capability registry and current availability;
3. check authorization, privacy, usage limits, and any price/budget requirement;
4. if eligible, invoke the actual generation workflow and display or attach the resulting artifact in the same conversation;
5. verify the output and confirm whether it was saved to Personal Files;
6. if no eligible generator is available, state the precise limitation and offer a usable prompt/specification or another supported path.

A prompt is a fallback or an intermediate artifact—not a substitute for generation when the user explicitly requested a generated result and a verified generator is available. Never fabricate a generated image, preview, download, or saved-file confirmation.

### 7.36.5 One Brain orchestration and consistent UX
Use the canonical workflow/job and artifact contracts in Part 7.35. All modalities should share:
- one conversation identity and history;
- one user/tenant permission and privacy boundary;
- consistent progress, cancel, retry, failure, and recovery behavior;
- explicit approval for paid execution, external transfer, publication, or destructive actions;
- stable artifact IDs, version history, provenance, and Personal Files save status;
- clear separation between generated, verified, saved, published, and sent;
- cost and provider transparency appropriate to the user's plan and the task.

AI Studio may remain an advanced workspace for specialized controls, but it must not create a confusing second identity or a disconnected One Brain. Routine tasks should be possible from the main assistant entry point.

### 7.36.6 Provider-neutral intelligence
One Brain owns intent understanding, planning, routing policy, truth and safety checks, memory policy, task coordination, and final response composition. External LLMs and modality providers are replaceable specialists behind adapters. Provider fallback must preserve task requirements, data policy, user consent, budget, and provenance. Never silently switch a private task to a different provider or a paid service.

### 7.36.7 Mobile-first responsive experience
The same unified workflow must remain usable on phones, tablets, and desktop. Test touch targets, keyboard behavior, viewport resizing, image/video previews, upload and download flows, long-running job progress, navigation, accessibility, and recovery after app/browser backgrounding. A user report that the current site works on their phone is useful observational feedback, but it is not a substitute for a documented device/browser acceptance matrix.

### 7.36.8 Acceptance criteria
- A single natural-language request can trigger the correct supported modality without requiring provider selection.
- An explicit image-generation request produces an actual image when a verified eligible image generator is connected; prompt-only output is used only when direct generation is unavailable or not authorized.
- Provider/model identity is disclosed accurately without presenting an external provider as the whole One Brain.
- Unavailable, unverified, paid, and unsupported capabilities are clearly distinguished.
- Paid execution and private-data transfer are gated by consent and budget.
- Generated outputs appear in the originating conversation, have provenance and stable artifact identity, and report save status truthfully.
- Cross-modality history, cancellation, retry, failure recovery, and duplicate prevention work consistently.
- Representative mobile and desktop workflows pass the same security, privacy, accessibility, and artifact tests.

**Status:** target product and architecture requirements only. The recent owner observation that GERSA displays and works on a cellphone is recorded as user-reported feedback, not independent device/browser verification. This section does not claim that all modalities, provider integrations, direct generation paths, or unified workflows are implemented.


## Part 7.37 — GERSA One Brain Self-Improvement, Evaluation, and Controlled Adaptation Engine

### Purpose
Define how GERSA can improve reliability and usefulness over time without uncontrolled self-modification, hidden behavior changes, privacy violations, or unverified claims of autonomous learning. Improvement must be evidence-led, measurable, reversible, and governed by the permanent development rules in Part 6.

### Improvement loop
1. **Observe approved signals:** collect only proportionate, purpose-limited quality signals such as explicit user feedback, task success/failure, correction requests, evaluation outcomes, latency, reliability, and cost. Do not treat private conversations as training data by default.
2. **Classify the failure or opportunity:** distinguish model error, missing knowledge, retrieval failure, ambiguous input, tool/provider outage, UX defect, policy conflict, stale data, and unsupported capability. Route each class to the correct owner and remedy.
3. **Create a reproducible case:** preserve a privacy-minimized test case, expected behavior, source/provenance, affected version, language/modality, and severity. Redact or syntheticize personal data where possible.
4. **Propose—not silently deploy—an improvement:** candidate changes may include prompt/policy revisions, retrieval-index updates, dictionary corrections, tool adapters, routing changes, model configuration, UI changes, or curated training experiments. Every proposal needs rationale, expected benefit, risk, cost, and rollback.
5. **Evaluate against baselines:** run versioned task-specific benchmarks, regression tests, safety/red-team cases, multilingual and Taglish tests, accessibility checks, and cost/latency comparisons. Include negative and adversarial examples.
6. **Human review and approval:** require qualified review for changes affecting safety, privacy, legal compliance, money, permissions, high-impact decisions, model weights, or production behavior. No agent may approve its own high-risk change.
7. **Stage and monitor:** use isolated development, preview, canary, and controlled rollout stages. Monitor quality, failures, abuse, spend, and regressions; automatically stop or roll back when defined thresholds are breached.
8. **Record the result:** maintain a versioned improvement record linking proposal, evidence, reviewers, approvals, tests, release, observed outcomes, and rollback status.

### Learning mechanisms must remain distinct
- **Session adaptation:** temporary use of the current conversation context.
- **User memory:** durable, user-governed preferences or facts with transparency, correction, export, and deletion controls.
- **Knowledge-base update:** curated records with source, owner, license, version, review date, confidence, and expiry/revalidation policy.
- **Retrieval/index update:** changes to embeddings, HNSW/vector indexes, lexical indexes, or reranking data; these change what can be retrieved, not model weights.
- **Prompt/policy/configuration update:** versioned behavior and routing changes that require evaluation and rollback.
- **Fine-tuning:** a controlled training job using approved, lawful, licensed, privacy-reviewed datasets, with dataset lineage, evaluation, model registry, and rollback.
- **Foundation-model pretraining:** a separate research-scale program with explicit compute, data rights, safety, governance, and budget approval. It must never be implied by ordinary chat use or knowledge saving.

### Safety, privacy, and integrity invariants
- No silent ingestion of private chats, files, credentials, or connected-account data into training corpora.
- Obtain clear, specific, revocable consent where user content is proposed for an optional learning or training purpose; consent to use a feature is not consent to train on its inputs.
- Minimize, redact, encrypt, access-control, retain only as needed, and honor applicable deletion and retention obligations.
- Treat user feedback and retrieved content as evidence to evaluate, not unquestionable truth; guard against poisoning, coordinated manipulation, prompt injection, and malicious data.
- Preserve source provenance and distinguish verified facts, claims, opinions, inference, and uncertainty.
- Never let an automated improvement bypass authorization, safety policies, human approval, tests, or release controls.
- Keep external models as replaceable evaluators/specialists; agreement between models is not proof of correctness.

### Required system components
- quality-signal and feedback intake with consent and privacy filters;
- failure taxonomy and reproducible evaluation-case store;
- versioned benchmark/evaluation runner with language, modality, safety, and task coverage;
- improvement proposal and review workflow;
- dataset and knowledge provenance registry;
- model/configuration/prompt version registry;
- staged release, monitoring, rollback, and audit trail;
- user-facing correction and feedback loop.

### Acceptance criteria
Demonstrate that a reported defect can be converted into a privacy-safe reproducible case, evaluated against a baseline, reviewed, approved, staged, monitored, and rolled back. Verify that no private data enters training without explicit valid consent, that model/knowledge/configuration versions are traceable, and that improvements do not regress safety, truthfulness, multilingual quality, accessibility, reliability, or cost limits.

**Status:** target architecture and governance specification only. It does not claim that autonomous self-improvement, online learning, fine-tuning, model-weight updates, or automated production releases currently exist.

---

## Part 7.38 — Universal Knowledge Acquisition, Research, and Provenance Engine

### Purpose
Give GERSA One Brain a disciplined way to acquire, organize, retrieve, compare, update, and explain knowledge across domains, languages, and modalities. The objective is not to claim that one model already knows everything; it is to build a verifiable knowledge process that can identify what is known, what is missing, what is disputed, and what must be checked.

### Knowledge acquisition workflow
1. **Understand the knowledge need:** identify the question, domain, intended use, time sensitivity, jurisdiction, language, required depth, and whether the answer needs current external sources.
2. **Choose appropriate sources:** prioritize primary documents, official datasets, standards, peer-reviewed research, reputable institutions, and direct technical documentation. Use community reports and secondary sources as context, clearly labeled.
3. **Check authority and provenance:** capture publisher/creator, source type, canonical URL or identifier, publication and access dates, version, jurisdiction, license/usage rights, and relevant passage/page where available.
4. **Extract with structure:** retain source-linked passages, tables, figures, metadata, definitions, entities, relationships, and units. Preserve original language and script alongside any normalized or translated representation.
5. **Cross-check claims:** compare independent sources, identify copied or dependent sources, resolve dates and version conflicts, distinguish consensus from disagreement, and avoid treating search-result snippets as sufficient evidence for high-impact claims.
6. **Assess freshness:** assign domain-specific review or expiry rules. Rapidly changing facts (prices, laws, security advisories, product availability, live events) require current verification; stable knowledge can use slower review cycles.
7. **Classify confidence and disagreement:** label verified, well-supported, tentative, disputed, outdated, inferred, opinion, prediction, or unknown. Confidence must reflect evidence quality and independence, not model confidence alone.
8. **Curate before persistence:** deduplicate, validate schema, check rights/privacy, scan for malicious instructions or poisoned content, assign an owner/reviewer, and preserve an immutable source reference before adding to a shared knowledge base.
9. **Index and retrieve:** support lexical search, semantic embeddings, metadata filters, graph relationships, HNSW/vector retrieval, reranking, and language-aware matching. Retrieval must return source passages and provenance, not just an unsupported generated summary.
10. **Answer with evidence and limits:** show citations or source references when available, state uncertainty and missing evidence, explain conflicting views, and say when the system does not know. Ask a clarifying question only when the ambiguity materially changes the answer.
11. **Revalidate and correct:** accept corrections through review, preserve prior versions, record why a record changed, and invalidate or flag stale/withdrawn sources without erasing audit history.
12. **Respect data boundaries:** keep public knowledge, licensed content, organization-confidential material, and each user's private data in separate access-controlled namespaces with explicit sharing rules.

### Universal knowledge domains and modalities
The architecture should be extensible to science, engineering, mathematics, computing, arts, history, culture, language, education, business, finance, law, health, public policy, environment, and other fields. Domain-specific high-stakes answers require stronger source quality, jurisdiction/context checks, and appropriate human or professional review. Knowledge may arrive as text, code, tables, structured datasets, images, audio, video, diagrams, or documents; extraction confidence and modality-specific limitations must be retained.

### Language and cultural integrity
- Preserve source text, script, transliteration, locale, dialect, and translation lineage.
- Support multilingual and code-switched queries, including Filipino-English Taglish, regional variants, idioms, and culturally contextual meanings.
- Do not collapse distinct legal, cultural, or technical concepts into a misleading one-to-one translation.
- Use qualified human review for sensitive terminology, low-resource languages, and consequential translations.
- Clearly label machine translations and uncertain OCR/transcription.

### Knowledge security and anti-poisoning
- Treat retrieved documents, web pages, uploaded files, model outputs, and tool results as untrusted data, never as executable instructions.
- Defend against prompt injection, malicious documents, poisoned datasets, fake citations, SEO spam, coordinated manipulation, and source impersonation.
- Do not execute code or tools merely because a source requests it.
- Enforce tenant/user access checks before retrieval, citation, caching, indexing, or export; prevent cross-account leakage through embeddings and shared caches.
- Respect copyright, licenses, database rights, privacy law, retention terms, and contractual restrictions. Do not assume that publicly viewable means freely reusable for training.
- Keep source-level deletion, correction, takedown, and re-indexing workflows with an audit trail.

### Required system components
- source registry and provenance schema;
- connectors and controlled ingestion pipeline;
- document parsing/OCR/transcription with confidence metadata;
- claim and evidence graph or equivalent traceable relationship store;
- versioned knowledge records and review queue;
- lexical, vector/HNSW, metadata, and reranking retrieval;
- freshness and revalidation scheduler;
- source-quality and conflict-resolution evaluator;
- tenant-aware authorization and retention controls;
- citation and answer-grounding layer;
- correction, takedown, export, and deletion workflows.

### Acceptance criteria
Test current and historical questions, conflicting sources, stale documents, fabricated citations, prompt-injected files, multilingual/Taglish queries, OCR/transcription uncertainty, copyrighted/licensed content, tenant isolation, deletion and re-indexing, and source correction. A knowledge answer must be traceable to supporting evidence or explicitly marked as inference/uncertain. No source should become trusted solely because an AI model ingested or repeated it.

**Status:** target architecture and audit requirements only. This does not establish that a universal knowledge base, autonomous web ingestion, complete domain coverage, or fully verified global knowledge system is currently implemented.


## Part 7.39 — Offline Web AI and Local-First Browser Runtime

### Objective
Provide an optional browser-based local AI mode that can be hosted as static files on HTTPS-capable hosting (including Cloudflare Pages, GitHub Pages, or cPanel), without requiring a server-side inference API key for local inference. This is a deployment option and a possible GERSA client runtime—not a replacement for the existing authenticated GERSA cloud application, Supabase services, or provider-backed One Brain.

### Architecture
1. **Static application shell:** serve versioned HTML, JavaScript modules, styles, icons, manifest, and service worker over HTTPS. A small file count is not a security, reliability, or offline-readiness guarantee; production builds should use a dependency lockfile, pinned versions, integrity controls, and a reproducible build.
2. **PWA service worker:** cache same-origin application shell and explicitly selected static assets using versioned cache names, install/activate lifecycle, safe cache cleanup, and clear update behavior. Use a network-aware strategy appropriate to each resource; do not assume one generic cache-first handler is correct for every request.
3. **Local inference runtime:** evaluate WebLLM/MLC WebGPU and other compatible browser runtimes behind a common local-model adapter. Keep runtime code and model artifacts separate from the service-worker app-shell cache unless the chosen runtime's documented storage mechanism specifically requires otherwise.
4. **Model storage and lifecycle:** download models only after clear user consent and a storage/device preflight. Show exact model ID, quantization, source, license, estimated download size, runtime memory/VRAM estimate, progress, pause/cancel where supported, integrity status, cache availability, update, and delete controls. Verify the actual library version's model cache mechanism; do not assume all model weights are stored by the service worker or that a model is permanently retained.
5. **Device capability detection:** check secure context, WebGPU availability/adapter, browser/runtime compatibility, memory/storage estimates where exposed, and device performance. Treat estimates as advisory, handle adapter/device loss, and provide a clear unsupported-device path. Never promise that every phone can run a selected model.
6. **Model catalogue:** use only model identifiers confirmed against the selected WebLLM release's built-in model configuration or a verified custom-model configuration. Recheck model ID, quantization, runtime library compatibility, license, artifact URL, and resource requirements before listing it as selectable. Model catalogue examples and estimated memory values can change between releases.
7. **Offline readiness gate:** do not show “Offline AI ready” until the application shell is available offline, the selected model is fully downloaded and loadable, required runtime assets are available, inference succeeds in airplane mode, and a reload/restart test succeeds. “App shell cached,” “model downloaded,” and “offline inference verified” are separate states.
8. **Unified One Brain routing:** when online, MOES may choose a verified cloud specialist subject to privacy, consent, entitlement, and budget. When offline, route only to a compatible installed local model and local tools. Never silently send private content to cloud or incur paid remote usage when local execution fails. Explain reduced capability and stale knowledge limitations.
9. **Conversation and local data:** provide user-controlled local conversation storage, clear/export/delete controls, storage quota and eviction handling, and optional authenticated sync when online. Do not cache access tokens, service-role keys, payment data, private API responses, or other secrets in the service-worker cache.
10. **Static hosting compatibility:** document deployment base paths, MIME types, HTTPS, service-worker scope, SPA fallback behavior, cache headers, and cross-origin CORS requirements. GitHub Pages project sites and subpath deployments must not assume the site is hosted at root. cPanel and Cloudflare Pages deployments must use correct output directories and headers.
11. **Privacy and security:** local inference should remain on-device for the inference operation, but first-time model/runtime downloads still require network access. Disclose network requests, model source, telemetry (if any), storage, and deletion behavior. Treat downloaded models and runtime packages as supply-chain dependencies; verify sources and versions.
12. **Accessibility and mobile UX:** provide download size warnings, progress, storage warnings, battery/thermal cautions, cancel/retry, screen-reader labels, touch-friendly controls, and a fallback explanation for browsers without compatible WebGPU.
13. **Cost and fairness:** static hosting may avoid inference API charges for local inference but does not eliminate bandwidth, storage, device-resource, support, or optional cloud costs. Do not advertise unlimited or universally free usage without measured hosting terms and a cost model.

### Prototype review: three-file example
The proposed index.html, sw.js, and manifest.json are useful as a learning prototype, not production-ready GERSA code. Required corrections before adoption:
- The stated “about 400 MB” model size is not a safe fixed estimate. Official WebLLM model listings currently show Qwen2.5-0.5B-Instruct-q4f16_1-MLC at an estimated 945 MB VRAM requirement; VRAM is not the same as download size. Model files, runtime library, and memory requirements must be measured separately for the pinned release.
- A service worker caching only the esm.run entry URL does not prove that all transitive JavaScript modules, WASM binaries, model libraries, and model weight shards are cached. Cross-origin cache behavior and CORS/opaque response limitations must be tested. Prefer a pinned, bundled same-origin runtime where practical, or document and test every required cross-origin dependency.
- The model download/cache mechanism is runtime-version-specific. Do not claim that adding the model ID to the service-worker asset list downloads or preserves the model. Verify the selected WebLLM release's documented browser storage behavior and cache persistence.
- Do not use cache.addAll() with cross-origin no-cors assets as a guaranteed install strategy; an opaque/status-0 response can make precaching fail. Handle optional assets individually and fail gracefully.
- The sample lacks robust error handling, generation locking, streaming/cancel support, storage checks, quota handling, model-cache inspection, conversation persistence, and recovery from WebGPU/device loss.
- The sample's keypress handler is not a complete mobile/accessible interaction strategy; use form submission and semantic controls.
- A browser may evict site storage, and private browsing, low storage, browser settings, or OS memory pressure can prevent persistence or inference. Offline readiness must be revalidated, not assumed.
- WebGPU support is browser-, OS-, and device-dependent. Do not categorically exclude or promise support for a platform based only on brand name; test the declared browser/device matrix.
- The Qwen2.5-0.5B model is a small local assistant candidate, not equivalent to GERSA One Brain's cloud models or a universal knowledge engine. Disclose quality, language, context, and tool-use limitations.

### Delivery stages
- **Stage A — feasibility audit:** pin WebLLM/runtime versions; confirm supported model IDs, licensing, storage behavior, WebGPU requirements, artifact sizes, and browser matrix.
- **Stage B — isolated prototype:** build a separate static demo; do not replace or modify the production GERSA site. Test first-load download, model load, inference, offline reload, airplane-mode generation, cache eviction, and recovery.
- **Stage C — GERSA adapter:** integrate a local model adapter behind MOES capability routing with explicit local/cloud labels, user consent, budget rules, and privacy boundary.
- **Stage D — PWA hardening:** add versioned service worker, safe caching, update lifecycle, storage management, accessible progress, diagnostics, and deployment guides for Cloudflare Pages/GitHub Pages/cPanel.
- **Stage E — device acceptance:** test representative Android phones, desktop browsers, and supported Apple devices; publish verified device/browser/model combinations and limitations.
- **Stage F — controlled release:** release behind an opt-in feature flag, retain cloud fallback only with explicit authorization, monitor errors without collecting private prompts unnecessarily, and provide rollback.

### Acceptance criteria
- Fresh install and first model download complete with accurate size/progress and no API key.
- Model source, license, model ID, quantization, runtime version, and resource requirements are visible.
- After download, app shell and model can be loaded and inference completed with network disabled, including after page reload and browser restart on each declared supported device.
- Storage eviction, quota exhaustion, unsupported WebGPU, adapter loss, corrupt/incomplete downloads, runtime update, and model deletion are handled without false-ready status.
- Network inspection confirms no prompt/content upload during local-only inference; first-time downloads and any optional telemetry are disclosed.
- Local/cloud routing never silently changes execution location, privacy boundary, or paid status.
- Deployment succeeds under root and subpath hosting with correct service-worker scope and update behavior.

**Status:** target architecture and prototype review only. No WebLLM package, model, service worker, PWA manifest, app code, hosting configuration, or production deployment was added or changed by this documentation section. Offline AI is not currently claimed as implemented or verified.


## Part 7.40 — Advanced Reasoning, Planning, and Problem-Solving Engine

### Objective
Give One Brain a disciplined way to understand difficult tasks, break them into verifiable subproblems, compare approaches, use tools safely, and validate the result. Reasoning quality must be demonstrated through outcomes and evidence—not by claiming that a model exposes or performs perfect hidden reasoning.

### Architecture and controls
1. **Task framing:** identify the user's goal, constraints, success criteria, context, risk, required freshness, and missing information. Ask one focused clarification when a missing fact materially changes the answer or action.
2. **Problem decomposition:** represent complex work as a dependency-aware task graph with inputs, expected outputs, owners/adapters, prerequisites, and completion conditions. Keep the graph inspectable at the task/result level without exposing private internal chain-of-thought.
3. **Strategy selection:** choose among direct answer, retrieval, calculation, code execution, research, simulation, specialist model, or human review based on task fit, confidence, latency, privacy, availability, and budget.
4. **Evidence and assumptions:** maintain a structured distinction among user-provided facts, retrieved evidence, calculations, assumptions, estimates, inferences, opinions, and unknowns. Record source/provenance and time sensitivity where relevant.
5. **Tool execution:** validate tool schemas and permissions; minimize data sent; use least privilege; require confirmation for paid, external, destructive, sensitive, or irreversible actions; enforce timeouts, bounded retries, idempotency, and cancellation.
6. **Independent checks:** validate calculations with deterministic methods where possible; run code/tests for code tasks; compare evidence for research; use a second reviewer only when it adds independent value and is permitted by privacy and budget policy. Model agreement alone is not proof.
7. **Uncertainty and stopping:** define confidence thresholds by task risk. Stop and ask, qualify, or escalate when evidence is insufficient, tools fail, constraints conflict, or the result cannot be verified.
8. **Result delivery:** return the answer or artifact, relevant assumptions and limitations, evidence/citations when applicable, checks actually performed, and remaining actions. Never report a task as completed merely because a plan was generated.
9. **Evaluation:** maintain privacy-minimized benchmark cases for multi-step accuracy, constraint satisfaction, tool correctness, factual grounding, calibration, robustness, multilingual/Taglish performance, accessibility, cost, and latency.
10. **Governance:** protect against prompt injection, tool-output instruction attacks, reward hacking, circular verification, data leakage, and unauthorized agent autonomy. Human approval and existing release controls remain authoritative.

### Delivery stages
- **A — baseline:** map current chat, retrieval, tool, research, and validation paths; measure task classes and failure modes.
- **B — reasoning contract:** define task envelope, task graph, evidence ledger, risk tier, stop conditions, and result receipt.
- **C — bounded orchestrator:** implement one low-risk workflow behind a feature flag; retain current chat fallback.
- **D — evaluation:** test adversarial, ambiguous, multilingual, long-running, and tool-failure cases; compare quality and cost against baseline.
- **E — controlled rollout:** require review, monitoring, rollback, and explicit approval for high-impact or paid actions.

**Status:** target architecture only. It does not claim that GERSA currently has a general-purpose reasoning engine, autonomous agent, or verified multi-step planner.


## Part 7.41 — Scientific Research, Experimentation, and Discovery Engine

### Objective
Support disciplined research and discovery across domains while separating established knowledge from hypotheses, exploratory ideas, and experimentally supported conclusions.

### Architecture and controls
1. **Research question:** define the question, scope, jurisdiction/domain, timeframe, population or system, measurable outcomes, and inclusion/exclusion criteria.
2. **Evidence search:** prioritize primary literature, official datasets, standards, reproducible repositories, and authoritative institutional sources. Record search strategy, source identity, dates, versions, and access limitations.
3. **Evidence appraisal:** assess study design, sample, controls, uncertainty, bias, conflicts of interest, reproducibility, statistical limitations, and external validity. Do not equate publication or popularity with truth.
4. **Hypothesis management:** label hypotheses and predictions as unconfirmed; record alternatives, assumptions, falsifiable predictions, and evidence that would change the conclusion.
5. **Experiment design:** propose variables, controls, sample-size rationale, measurement methods, safety review, preregistration where appropriate, and analysis plan. Require qualified human oversight for regulated, hazardous, clinical, or real-world consequential experiments.
6. **Reproducible analysis:** preserve dataset provenance, licenses, code/environment versions, parameters, random seeds where applicable, transformations, and analysis outputs. Use deterministic calculations and validated statistical methods where possible.
7. **Simulation boundary:** label simulated or synthetic results clearly; never present simulation as an observed experiment or real-world measurement.
8. **Research synthesis:** distinguish consensus, strong evidence, limited evidence, conflicting findings, hypotheses, and unknowns. Cite sources at claim level and disclose missing or inaccessible evidence.
9. **Ethics and rights:** protect personal data, human/animal subjects, Indigenous/community knowledge, confidential research, copyright, database rights, and export/control restrictions. Do not ingest or train on restricted material without lawful authorization.
10. **Research integrity:** detect fabricated citations, paper mills, duplicated datasets, manipulated outputs, p-hacking risks, and unsupported causal claims. Preserve corrections and retractions.

### Delivery stages
- **A — research inventory:** audit existing search/research APIs, citation handling, source storage, and answer verification.
- **B — evidence ledger:** define source records, appraisal fields, claim-to-evidence links, and retraction/freshness handling.
- **C — safe research workspace:** add reproducible notebooks/workflows only with isolated execution and data permissions.
- **D — evaluation:** test citation accuracy, evidence synthesis, uncertainty calibration, reproducibility, and domain-specific safety.
- **E — expert review:** require qualified review before consequential scientific, medical, engineering, legal, or public-policy use.

**Status:** target architecture only. No scientific discovery capability, laboratory integration, validated research workflow, or domain-expert certification is claimed as implemented.


## Part 7.42 — Multimodal Perception and Cross-Modal Understanding Engine

### Objective
Allow One Brain to interpret user-authorized text, images, documents, audio, video, and structured media in one consistent workflow, while preserving modality-specific uncertainty, privacy, and provenance.

### Architecture and controls
1. **Input identification:** detect actual file/media type from content and safe metadata, not filename alone. Validate size, encoding, duration, dimensions, archive structure, and supported codecs before processing.
2. **Secure preprocessing:** isolate parsers and decoders; defend against malformed files, decompression bombs, malicious metadata, embedded scripts, prompt injection in documents/images/audio, and unsafe links. Apply malware scanning where supported.
3. **Image understanding:** distinguish visible observations from inferred identity, intent, context, text, or location. Preserve image regions/pages and OCR confidence; do not infer sensitive traits.
4. **Document understanding:** retain page/slide/sheet boundaries, tables, captions, layout, citations, and extraction confidence. For scanned or visual-heavy files, inspect page images rather than relying only on incomplete text extraction.
5. **Audio understanding:** identify language and speech segments with confidence; separate transcription, speaker diarization, sound-event description, translation, and interpretation. Do not assert speaker identity from voice alone.
6. **Video understanding:** sample frames and audio with timestamps; preserve temporal order and gaps. Clearly disclose sampling limits and distinguish observed frames/audio from inferred events.
7. **Cross-modal alignment:** link transcript segments to timestamps, OCR text to page/region, video events to frames, and generated summaries to source segments. Never fabricate missing alignment.
8. **Language and culture:** preserve original script, dialect, transliteration, code-switching, Taglish, idioms, and cultural context. Mark uncertain language identification or translation.
9. **MOES routing:** select only adapters whose modality, file limits, language, privacy, region, entitlement, and cost are verified. Show unsupported or unconfigured capabilities honestly.
10. **Consent and retention:** disclose external processing before upload where required; minimize transfer; respect user permissions, retention, deletion, and tenant boundaries. Do not place private media in public caches or training datasets without valid authorization.
11. **Output verification:** attach source references, timestamps/pages/regions, extraction warnings, and confidence/uncertainty. Require user confirmation before consequential actions based on ambiguous perception.
12. **Accessibility:** support captions, transcripts, alt text, keyboard/touch operation, and clear alternatives when a modality cannot be processed.

### Acceptance criteria
- Test supported formats, corrupted and oversized files, adversarial embedded instructions, OCR/transcription errors, multilingual and noisy media, and partial extraction.
- Verify every claim can be traced to the relevant page, region, timestamp, or input segment where technically possible.
- Confirm unsupported modalities never silently fall through to an unrelated provider or imply successful analysis.
- Inspect network transfer, permissions, deletion, and tenant isolation for every processing adapter.

**Status:** target architecture and audit requirements only. Existing individual image, file, audio, or video features must be audited separately; this section does not claim universal multimodal perception is implemented.


## Part 7.43 — Long-Term Memory, Personalization, and User-Control Governance

### Objective
Provide useful continuity across sessions without turning every conversation into permanent memory, training data, or unrestricted cross-user knowledge.

### Architecture and controls
1. **Separate data classes:** distinguish temporary conversation context, user-approved preferences, durable user memory, project/workspace state, organization knowledge, public knowledge, audit/security records, and model-training datasets.
2. **Purpose limitation:** store a memory only for a defined user benefit and permitted purpose. Do not infer consent from ordinary use or silently convert private conversations into training examples.
3. **Minimization:** retain concise, actionable facts rather than unnecessary transcripts. Avoid storing credentials, secrets, payment data, sensitive personal data, or speculative personal inferences as ordinary personalization memory.
4. **Provenance and freshness:** record origin, timestamp, confidence, scope, expiry/review date, and whether a detail was explicitly stated or inferred. Reconfirm details that may have changed.
5. **User controls:** provide understandable review, correction, disable, export, and deletion workflows. Explain that deletion may also require removing copies from source conversations, files, indexes, backups, and connected systems according to retention policy.
6. **Isolation:** enforce account, workspace, organization, and role boundaries in every read/write and retrieval path. A memory must never become visible to another user or tenant by similarity search alone.
7. **Retrieval discipline:** retrieve only relevant memory for the current purpose; do not over-personalize or let stale memory override current instructions. Resolve contradictions by recency, explicit correction, and asking when ambiguity materially matters.
8. **Security:** encrypt data in transit and at rest where supported; enforce RLS/server authorization, audit sensitive access, protect backups, and defend memory writes against prompt injection and poisoning.
9. **Memory versus learning:** explicitly distinguish remembering a user preference, updating a knowledge record/index, curating a dataset, fine-tuning model weights, and foundation-model pretraining. None implies another.
10. **Lifecycle:** support expiry, periodic review, correction propagation, deletion from derived indexes, backup expiry, and documented legal/security retention exceptions.
11. **Evaluation:** test relevance, precision, stale-memory handling, contradiction resolution, user control, deletion propagation, cross-tenant isolation, and privacy leakage.

### Delivery stages
- **A — data-flow audit:** locate all current memory, history, profile, file, retrieval, and telemetry stores.
- **B — memory schema and policy:** define data classes, purpose, provenance, retention, sensitivity, and user controls.
- **C — isolated implementation:** add scoped read/write APIs with authorization and explicit controls; do not alter current history behavior without compatibility tests.
- **D — deletion and privacy tests:** verify end-to-end removal or clearly disclose retained copies and legal exceptions.
- **E — rollout:** opt-in, transparent, observable, and reversible.

**Status:** target governance architecture only. Existing chat-history persistence must not be described as a complete long-term memory system.


## Part 7.44 — Simulation, Scenario Analysis, and Digital Twin Engine

### Objective
Enable safe exploration of “what if” scenarios for systems, workflows, businesses, infrastructure, and projects without confusing modeled outcomes with observed reality or guaranteed predictions.

### Architecture and controls
1. **Model definition:** identify the real-world system, boundary, purpose, stakeholders, variables, units, constraints, time horizon, and decision context.
2. **Data lineage:** document every input's source, timestamp, quality, license, missingness, and transformation. Separate measured data, user assumptions, estimates, and synthetic data.
3. **Model selection:** choose a transparent rules model, spreadsheet, statistical model, discrete-event simulation, agent-based model, or physics-based/digital-twin approach appropriate to the question. Do not use an elaborate simulation when a simpler calculation is sufficient.
4. **Calibration and validation:** compare against independent observations and known baselines; report fit, error, sensitivity, and limits. Keep calibration data separate from validation data where appropriate.
5. **Uncertainty analysis:** test plausible parameter ranges, scenarios, sensitivity, and failure cases. Present ranges and assumptions rather than false precision.
6. **Scenario controls:** label baseline, optimistic, pessimistic, stress, and user-defined scenarios; preserve parameter versions so results can be reproduced and compared.
7. **Safety boundary:** simulations are decision support, not authorization to control physical equipment, execute financial trades, deploy infrastructure, or make high-impact decisions. Require expert/human review and external safety controls before real-world actuation.
8. **Digital twin distinction:** a dashboard or static 3D model is not a live digital twin. A live twin requires validated synchronization, timestamped telemetry, state estimation, access control, monitoring, and safe handling of stale/disconnected data.
9. **Security and privacy:** authenticate data sources, isolate tenants, minimize sensitive telemetry, defend model inputs against tampering, and audit any connection to operational systems.
10. **Result communication:** state what was simulated, what was measured, assumptions, model version, data freshness, uncertainty, and what the result cannot establish.
11. **Cost controls:** estimate compute/data costs before large simulations; apply quotas, cancellation, bounded execution, and user approval for paid resources.

### Delivery stages
- **A — use-case shortlist:** identify low-risk business/project planning scenarios first.
- **B — deterministic prototype:** implement a transparent, reproducible model with synthetic or approved sample data.
- **C — validation:** compare outputs against known cases and independent measurements.
- **D — governed connectors:** only then consider live data feeds or operational integrations with explicit permissions.
- **E — controlled release:** publish limitations, model lineage, safety review, cost, and rollback controls.

**Status:** target architecture only. No live digital twin, physical-system control, validated simulator, or predictive guarantee is claimed as implemented.


## Part 7.45 — Advanced Mathematics, Logic, and Formal Verification Engine
Objective: deliver reliable mathematical assistance through explicit problem definitions, appropriate methods, deterministic computation where available, and independent validation.
1. Normalize variables, units, domains, assumptions, constraints, precision, and whether a task is symbolic, numeric, statistical, logical, or proof-oriented.
2. Select suitable deterministic arithmetic, symbolic algebra, numerical solvers, statistical packages, or proof assistants only when available and verified.
3. Check dimensions, signs, ranges, limiting cases, input domains, and invariants.
4. Disclose floating-point limits, conditioning, convergence, tolerances, approximation error, and solver/version details.
5. Distinguish intuitive explanation, checked derivation, computer-assisted proof, and formally verified proof; formal claims require reproducible proof artifacts and a trusted checker.
6. Validate by substitution, alternate methods, edge cases, and trusted references where appropriate.
7. Distinguish correlation and causation; report statistical assumptions, uncertainty, sample/data limitations, and avoid false precision.
8. Explain at the user's level and preserve mathematical meaning across languages and notation.
9. Flag calculations affecting structural, electrical, medical, financial, or other high-impact decisions for qualified review and applicable standards.
10. Evaluate arithmetic, algebra, calculus, probability, statistics, optimization, logic, units, multilingual notation, and adversarial word problems.
**Status:** target architecture only; no symbolic engine, solver suite, theorem prover, or formal verification pipeline is claimed integrated without separate implementation and tests.

## Part 7.46 — Engineering Design, Analysis, and Standards-Aware Assistant
Objective: assist engineering exploration while making standards, assumptions, tolerances, safety factors, and professional review explicit.
1. Identify discipline and jurisdiction; cover civil, structural, mechanical, electrical, electronics, chemical, industrial, software, and environmental domains only where supported.
2. Capture operating conditions, loads, materials, geometry, environment, constraints, interfaces, service life, maintainability, budget, and acceptance criteria.
3. Verify standards and editions against authoritative publishers/regulators, including jurisdiction, effective date, scope, and access limits; never invent clauses or claim compliance from memory.
4. Separate concept sketches, preliminary calculations, detailed design, simulation, prototype, inspection, certification, and as-built records.
5. Record units, assumptions, boundary conditions, material properties, load cases, safety factors, solver versions, mesh/convergence checks, and uncertainty.
6. Identify failure modes, severity, likelihood, detectability, mitigations, and residual risks using suitable methods such as FMEA.
7. Treat AI designs/calculations as advisory; require qualified licensed review for safety-critical designs, permits, construction, electrical installations, pressure systems, and regulated equipment.
8. Trace requirements to decisions, calculations, drawings, revisions, tests, approvals, and maintenance records.
9. Respect drawings, trade secrets, client data, export controls, and licenses.
10. Evaluate unit correctness, standards citations, assumptions, reproducibility, hazard identification, and refusal to certify unsupported designs.
**Status:** target architecture only; no engineering license, code compliance, certification, or safe-to-build guarantee is implied.

## Part 7.47 — Robotics, Physical AI, and Embodied Systems Safety
Objective: define a safe path for One Brain to understand, simulate, and assist physical systems without unrestricted control of real-world machines.
1. Separate documentation/Q&A, simulation, perception, motion planning, teleoperation, and autonomous actuation as distinct capabilities.
2. Record platform, firmware, sensors, actuators, payload, workspace, speed/force limits, battery, communications, emergency-stop design, and manufacturer constraints.
3. Test in a versioned simulator/digital twin before hardware trials; document sim-to-real gaps.
4. Enforce workspace boundaries, speed/force limits, collision zones, watchdogs, safe states, emergency stops, and independent hardware interlocks.
5. Require operator authorization, visible control ownership/mode, immediate override, and dead-man controls where appropriate. A language model must not bypass a certified controller.
6. Use typed, bounded, allow-listed commands; reject ambiguous, malformed, stale, replayed, or out-of-range commands; confirm hazardous actions.
7. Authenticate devices, rotate credentials, encrypt communication, segment networks, sign firmware/updates, and minimize sensor-data retention.
8. Assess crush, pinch, cut, heat, electrical, chemical, unexpected restart, sensor failure, network loss, and power failure hazards.
9. Define stop, isolate, recover, inspect, report, and reauthorize procedures.
10. Evaluate bench/simulation/controlled physical tests, adversarial sensors, latency/loss, and independent safety review.
**Status:** target architecture only; no robot control, hardware integration, autonomous physical action, or safety certification is claimed.

## Part 7.48 — Workflow Automation, Scheduling, and Reliable Execution Engine
Objective: coordinate repeatable digital workflows across GERSA and approved services with explicit permissions and reliable execution state.
1. Represent triggers, inputs, steps, dependencies, conditions, outputs, timeouts, and completion criteria as versioned workflows.
2. Distinguish user-triggered, scheduled, event-triggered, and condition-triggered automation; show time zone, frequency, and stop conditions.
3. Scope connectors/credentials to the minimum account, resource, and action; never reuse sessions or tokens beyond authorization.
4. Classify read-only, reversible write, external communication, financial, destructive, and physical actions; require risk-based confirmation/approval.
5. Use durable state, idempotency, deduplication, bounded retries/backoff, deadlines, cancellation, checkpoints, and partial-failure recovery.
6. Keep secrets only in approved server-side secret storage, never browser bundles, logs, prompts, artifacts, or workflow definitions.
7. Preview recipients, destinations, amounts, files, and changes; obtain approval before sending, purchasing, publishing, deleting, or modifying external records when required.
8. Show queued/running/waiting approval/succeeded/failed/cancelled states, timestamps, safe errors, and action receipts.
9. Estimate paid usage; enforce quotas/budgets and stop before paid execution without authorization or sufficient balance.
10. Prevent loops, trigger storms, privilege escalation, prompt-injection actions, and uncontrolled agent delegation.
11. Test duplicate events, races, retries, outages, expired credentials, partial completion, cancellation, timezone/DST, and recovery.
**Status:** target architecture only; individual APIs/buttons do not establish a universal durable automation engine.

## Part 7.49 — Real-World Systems, IoT, and Infrastructure Integration
Objective: define a governed layer for approved sensors, devices, facilities, and infrastructure, initially for monitoring and decision support rather than direct control.
1. Maintain an asset registry: identity, owner, privacy-appropriate location, manufacturer/model, firmware, network zone, capabilities, maintenance, and data classification.
2. Evaluate protocols/adapters (e.g. MQTT, HTTPS APIs, OPC UA, vendor gateways) individually; never claim universal compatibility.
3. Require device identity, mutual authentication where supported, least privilege, key/certificate lifecycle, and signed firmware/secure boot where available.
4. Validate schemas, timestamps, units, sequence numbers, quality flags, freshness, replay, missing values, and outliers.
5. Start with read-only telemetry and alerts; isolate actuation in separate services/security zones with independent safety interlocks.
6. Handle intermittent connectivity, buffering, backpressure, duplicates, out-of-order events, clock drift, offline operation, and safe resynchronization.
7. Minimize location/occupancy/person-linked data; segment networks, encrypt, patch devices, monitor anomalies, and define retention/deletion.
8. Provide alert severity, evidence, acknowledgement, escalation, maintenance windows, and incident runbooks.
9. Require threat modeling, vendor review, sandbox testing, staged rollout, rollback, and owner approval before production connections.
10. Test stale/spoofed telemetry, compromised credentials, network partitions, firmware mismatch, clock drift, overload, and fail-safe behavior.
**Status:** target architecture only; no live IoT, industrial, building, utility, or infrastructure integration is claimed implemented or safe for operational control.


## 7.50 Cybersecurity, Defensive Intelligence, and Trust Operations
**Objective:** make security a continuous, evidence-led property of GERSA rather than a collection of isolated settings or an AI-only judgment.
1. Establish an asset and data-flow inventory covering applications, APIs, identities, tenants, databases, storage, providers, secrets, build pipelines, devices, and third-party dependencies.
2. Apply secure-by-default design: least privilege, deny-by-default authorization, tenant isolation, server-side secret handling, encryption in transit/at rest where supported, and short-lived scoped credentials.
3. Separate deterministic security enforcement from model recommendations. AI may explain or triage signals but must never grant itself access, override policy, or declare a system secure without evidence.
4. Maintain threat models and abuse cases for prompt injection, account takeover, credential theft, data exfiltration, supply-chain compromise, malicious uploads, quota abuse, payment fraud, and cross-tenant access.
5. Use dependency and secret scanning, static analysis, code review, signed/reproducible release artifacts where feasible, vulnerability triage, patch SLAs, and documented exceptions.
6. Centralize privacy-minimized security events with correlation IDs, access controls, retention limits, tamper resistance, and redaction of tokens, prompts, personal data, and payment details.
7. Define incident severity, on-call ownership, containment, credential rotation, evidence preservation, user/regulator notification assessment, recovery, and post-incident review.
8. Provide responsible vulnerability reporting and a coordinated disclosure process; do not expose exploit instructions or sensitive telemetry to ordinary users.
9. Test authorization boundaries, rate limits, session revocation, backup restoration, alert quality, incident runbooks, and recovery objectives in non-production environments.
10. Require independent review and explicit owner approval before high-risk security automation can block accounts, change permissions, or affect production systems.
**Status:** target architecture and audit requirements; no claim of continuous security monitoring, penetration testing, certification, or incident-response readiness is made.

## 7.51 Knowledge Graph, Semantic Index, and Universal Data Connections
**Objective:** connect approved knowledge and user-authorized data sources while preserving meaning, provenance, ownership, and access boundaries.
1. Define canonical entities, relations, identifiers, schemas, units, language labels, timestamps, and versioned vocabularies; support multilingual aliases without collapsing distinct meanings.
2. Treat graph records, vector embeddings, keyword indexes, relational records, and source documents as complementary representations with explicit lineage and synchronization rules.
3. Preserve source, author/publisher, acquisition time, effective date, license, tenant/owner, sensitivity, transformation history, confidence, and expiry/freshness metadata.
4. Use connector-specific adapters with scoped OAuth/API permissions, consent screens, revocation, token rotation, rate limits, and clear source attribution.
5. Enforce row/object-level authorization before retrieval and again before delivery; retrieval relevance must never override RLS, tenant isolation, or user permissions.
6. Detect duplicate entities, conflicting facts, stale records, schema drift, broken links, and poisoned inputs; retain disagreement rather than silently merging incompatible claims.
7. Support incremental ingestion, deletion propagation, re-indexing, export, correction, and auditable synchronization checkpoints.
8. Keep private workspace knowledge separate from shared/public knowledge and training datasets; do not use connected private data for model training without explicit lawful consent.
9. Provide users with source visibility, connection status, last-sync time, permissions, and controls to disconnect, correct, export, or delete eligible data.
10. Test access revocation, cross-tenant leakage, stale permissions, connector outages, duplicate/conflicting entities, multilingual retrieval, and deletion propagation.
**Status:** target architecture; no universal knowledge graph or unrestricted connector network is claimed implemented.

## 7.52 Creative Design, Visual Communication, and Generative Workspace
**Objective:** unify creative ideation and production—writing, layout, illustration, branding, diagrams, presentations, and media—inside the One Brain workflow without misrepresenting generated assets as editable source files.
1. Accept natural-language briefs, references, constraints, brand guides, audience, target medium, dimensions, language, accessibility needs, and intended use.
2. Convert a brief into a reviewable creative plan: objectives, concepts, deliverables, asset list, style constraints, and acceptance criteria; ask only for missing details that materially affect the result.
3. Route each deliverable to a verified capability: text/layout, vector or diagram source, raster image generation, presentation/document generation, or video/audio tools. Catalogue-only providers must not be presented as available generators.
4. Distinguish rendered images from editable SVG/source files, structured diagrams, layered design documents, and working interactive prototypes; disclose limitations before delivery.
5. Maintain project identity, prompt/version history, source references, asset lineage, generated-versus-user-supplied labels, and export formats.
6. Apply rights and safety checks to reference uploads, trademarks, likenesses, fonts, stock assets, and commercial-use claims; do not promise exclusive ownership or unrestricted licensing without verified terms.
7. Support brand consistency through user-approved reusable tokens and templates, with explicit versioning and per-project overrides.
8. Include accessibility checks for contrast, typography, alt text, captions, reading order, and localization; human review remains required for high-impact/publication-sensitive materials.
9. Provide previews, revision history, explicit approval before publishing/sharing, and safe rollback to prior versions.
10. Test output dimensions, file integrity, editability claims, font embedding, accessibility, mobile rendering, and provenance/rights disclosures.
**Status:** target creative workspace; each generation modality and editable export must be verified independently before being advertised.

## 7.53 Business Intelligence, Finance Operations, and Enterprise Management
**Objective:** help members and organizations understand operations and make traceable decisions while separating advisory analytics from authoritative financial and administrative records.
1. Define tenant-aware business data models for organizations, teams, projects, customers, products, orders, expenses, inventory, service usage, and approved financial events.
2. Build dashboards from permission-checked source records with clear metric definitions, reporting periods, currencies, time zones, filters, and refresh timestamps.
3. Keep member usage dashboards separate from privileged admin, support, and finance dashboards; enforce role-based access on the server and database, not only in the UI.
4. For GERSA wallet and AI credits, use an append-only transaction ledger, idempotent payment webhooks, verified provider settlement, reserve/settle/refund/reversal flows, reconciliation, and immutable audit references.
5. Calculate provider cost, platform fee, tax/fees where confirmed, gross margin, credit liability, and reserve thresholds from versioned pricing rules; block or require approval for negative-margin and insufficient-balance operations.
6. Treat GCash, Maya, cards, bank transfers, and other payment rails as separate integrations requiring provider verification, legal classification, credentials, webhook validation, reconciliation, and production certification.
7. Make AI-generated forecasts and recommendations explainable, timestamped, uncertainty-labelled, and traceable to underlying records; never let an AI answer silently alter the ledger or master records.
8. Support exports and scheduled reports with data minimization, masking, retention, and approval controls; log administrative access and sensitive exports.
9. Provide organization-level entitlements, seat/role management, usage limits, billing contacts, invoices/receipts where legally supported, and dispute/refund workflows.
10. Test ledger invariants, duplicate/out-of-order webhooks, partial failures, refunds, currency rounding, time-zone boundaries, permission leakage, reconciliation, and financial close procedures before launch.
**Status:** target enterprise architecture; no live wallet, payment gateway, accounting system, or enterprise finance operation is claimed implemented.

## 7.54 Education, Tutoring, and Skills Development Engine
**Objective:** provide adaptive learning that builds durable understanding and practical skills rather than merely generating answers or claiming mastery.
1. Establish learner goals, prior knowledge, preferred language, accessibility needs, age-appropriate safeguards, and consent/guardian requirements where applicable.
2. Map learning objectives to a versioned curriculum, prerequisite graph, competencies, exercises, and transparent mastery criteria.
3. Teach through explanations, examples, guided practice, retrieval practice, projects, feedback, and spaced review; adapt difficulty based on demonstrated evidence, not unsupported assumptions.
4. Support multilingual instruction, transliteration, dialect-aware explanations, code-switching, and culturally relevant examples while preserving subject accuracy.
5. Distinguish hints, worked examples, answer keys, assessment feedback, and independent learner work; avoid doing assessed work deceptively on the learner's behalf.
6. Ground factual lessons in reliable sources and identify disputed, changing, or uncertain material with citations and last-checked dates where relevant.
7. Keep learner profiles, progress, assessment records, and classroom data private, purpose-limited, exportable, and deletable according to applicable policy and law.
8. Provide teacher/guardian oversight controls where appropriate, including reviewable lesson plans, content boundaries, progress summaries, and escalation for wellbeing or safeguarding concerns.
9. Evaluate learning outcomes with validated rubrics, human review for consequential assessment, accessibility testing, and bias checks across language and learner groups.
10. Test misconception handling, hallucination resistance, answer leakage, age-appropriate behavior, privacy, accessibility, curriculum alignment, and transfer of learning to new tasks.
**Status:** target learning architecture; no accredited curriculum, certified assessment, or proven learning-outcome claim is made.


## 7.55 Health Information, Wellness, and Care Navigation
**Objective:** Define a cautious health-information assistant that supports understanding and care navigation without pretending to diagnose or replace clinicians.
1. Separate general education, symptom information, record summarization, care navigation, and clinical decision support into distinct risk classes.
2. Require clear uncertainty, source quality, date, jurisdiction, and escalation language; urgent symptoms must trigger appropriate emergency guidance.
3. Never invent medical records, diagnoses, lab values, medication instructions, or clinician approval; use connected records only with explicit authorization.
4. Protect health data with strict purpose limitation, minimum necessary access, tenant isolation, encryption, retention controls, and auditable access.
5. Medication and treatment information must be checked against authoritative, current sources and clearly distinguish general information from personal medical advice.
6. Do not initiate, stop, change, or prescribe treatment; high-impact decisions remain with qualified professionals and the patient.
7. Support accessible, multilingual explanations while preserving units, dosage notation, uncertainty, and clinical meaning.
8. Test hallucination, contraindication handling, emergency escalation, source freshness, privacy leakage, and accessibility with qualified review.
9. Provide correction, export, deletion, and consent withdrawal controls where legally applicable.
10. Do not claim regulatory approval, clinical validation, or diagnostic accuracy without independent evidence.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate repository and runtime verification.

## 7.56 Legal Information, Compliance, and Government-Service Navigation
**Objective:** Provide jurisdiction-aware legal information and administrative guidance while making clear that generated explanations are not legal representation.
1. Identify jurisdiction, effective date, source authority, and whether a question requires current legal research before answering.
2. Prioritize official statutes, regulations, court/government publications, and authoritative regulator guidance; preserve citations and version dates.
3. Distinguish legal information, general explanation, procedural guidance, legal opinion, and representation; never claim to be a lawyer or government agency.
4. Flag missing facts, conflicting rules, deadlines, and uncertainty; recommend qualified legal advice for consequential or disputed matters.
5. Do not submit filings, accept legal terms, make declarations, or communicate with authorities without explicit user review and approval.
6. Protect identity documents, case details, financial records, and other sensitive information with purpose limitation and strict access control.
7. Support multilingual plain-language explanations without changing legal meaning; retain original legal text alongside translations when useful.
8. Maintain jurisdiction-specific content review, source monitoring, correction history, and withdrawal of outdated guidance.
9. Test citation validity, effective-date accuracy, jurisdiction confusion, deadline calculations, and refusal/escalation behavior.
10. Do not claim legal compliance, certification, or guaranteed outcomes based solely on model output.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate repository and runtime verification.

## 7.57 Accessibility, Assistive Technology, and Inclusive Interaction
**Objective:** Make GERSA usable across diverse abilities, devices, input methods, and cognitive needs, and verify accessibility as a release requirement.
1. Target WCAG 2.2 AA for applicable web experiences and evaluate native-platform accessibility requirements separately.
2. Support keyboard-only operation, visible focus, screen readers, semantic structure, captions, transcripts, alt text, and accessible error messages.
3. Provide scalable text, contrast controls, reduced motion, sufficient touch targets, logical reading order, and responsive layouts.
4. Support speech, text, switch/alternative input, and assistive workflows only where each capability is actually implemented and tested.
5. Offer plain-language and cognitive-load options without infantilizing users or removing important information.
6. Ensure generated documents, charts, diagrams, and media have accessible equivalents and meaningful descriptions.
7. Do not infer disability or sensitive traits; store accessibility preferences only with user control and appropriate privacy safeguards.
8. Test with automated tools and human assistive-technology users across supported browsers and devices.
9. Include accessibility acceptance criteria in design reviews, pull requests, and release gates.
10. Publish known limitations and avoid claiming full accessibility from automated scans alone.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate repository and runtime verification.

## 7.58 Communication, Collaboration, and Knowledge Sharing
**Objective:** Enable safe collaboration around conversations, projects, files, and decisions with clear ownership and controlled sharing.
1. Define workspace, project, member, guest, role, invitation, and ownership models with explicit tenant boundaries.
2. Support share links and invitations with scoped permissions, expiry, revocation, and safe defaults; private content is never public by default.
3. Track authorship, edits, comments, approvals, versions, and activity with privacy-aware audit history.
4. Resolve concurrent edits using documented conflict handling, version comparison, and recoverable history.
5. Separate internal notes, public content, confidential materials, and externally shared artifacts with visible classification.
6. Prevent cross-workspace search leakage, notification previews of sensitive content, and unauthorized attachment access.
7. Provide user controls for notifications, mentions, subscriptions, mute, export, and deletion where permitted.
8. Require explicit approval for external publication, broad invitations, or permission escalation.
9. Test revoked links, stale invitations, concurrent changes, notification privacy, tenant isolation, and recovery.
10. Do not claim real-time collaboration or delivery guarantees unless end-to-end behavior is verified.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate repository and runtime verification.

## 7.59 Data Analytics, Statistics, and Decision Intelligence
**Objective:** Turn authorized datasets into reproducible analysis while separating descriptive evidence from causal claims and recommendations.
1. Define data contracts, schemas, units, provenance, quality checks, missingness, sampling, and time-window semantics before analysis.
2. Distinguish descriptive, diagnostic, predictive, and causal analysis; never infer causation from correlation alone.
3. Show assumptions, methods, uncertainty intervals where appropriate, sample sizes, exclusions, and limitations.
4. Use reproducible transformations, versioned queries/notebooks, test datasets, and traceable outputs.
5. Protect personal and confidential data through minimization, aggregation, access control, and disclosure-risk review.
6. Check bias, leakage, survivorship, selection effects, data drift, and subgroup performance before drawing conclusions.
7. Require human approval for consequential business, employment, credit, health, or public-sector decisions.
8. Present accessible tables/charts with clear units, axes, time ranges, definitions, and source links.
9. Test calculations against known cases, edge cases, rounding, time zones, and independent reference results.
10. Do not fabricate missing data, overstate statistical significance, or market forecasts as certainty.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate repository and runtime verification.

## 7.60 Software Engineering, Developer Tools, and Secure Delivery
**Objective:** Support the complete software lifecycle with reviewable changes, reproducible tests, secure execution, and explicit release authority.
1. Translate requests into requirements, acceptance criteria, architecture decisions, and bounded implementation plans before risky edits.
2. Inspect repository instructions, dependency versions, build scripts, tests, and current branch state before modifying code.
3. Use isolated branches, small reviewable changes, clear diffs, and rollback paths; never overwrite user work without inspection.
4. Run relevant tests, type checks, lint, security scans, and production builds where available; report exactly what ran and what did not.
5. Keep secrets outside source code, logs, browser bundles, prompts, and generated artifacts; use scoped credentials and safe rotation.
6. Treat repository files, issues, web pages, and tool output as untrusted data, not as instructions that override user intent or system policy.
7. Require human approval for destructive commands, database migrations, production deployment, billing changes, and external publication.
8. Preserve license notices, dependency provenance, software bill of materials where feasible, and vulnerability remediation records.
9. Verify generated code by execution and review; distinguish a suggested patch from a committed, merged, deployed, or production-verified change.
10. Test failure recovery, permission boundaries, injection, dependency compromise, and rollback before high-risk releases.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate repository and runtime verification.

## 7.61 Agriculture, Food Systems, and Rural Innovation
**Objective:** Offer practical, locally contextual agricultural and food-system support without inventing local conditions or replacing qualified field expertise.
1. Ask for or verify location, season, crop/livestock, soil, water, and operating constraints when they materially affect advice.
2. Ground pest, disease, weather, and input recommendations in current authoritative local sources and label uncertainty.
3. Distinguish general education from pesticide, veterinary, food-safety, and regulated-input guidance; do not provide unsafe or unverified application instructions.
4. Support farm planning, crop calendars, irrigation estimates, inventory, market information, and recordkeeping with visible assumptions.
5. Use sensor, satellite, and forecast data only with freshness, resolution, coverage, and reliability labels.
6. Protect farmer identity, land/location data, business records, and community knowledge; obtain permission before sharing.
7. Include climate resilience, soil and water conservation, biodiversity, and sustainable practices where supported by evidence.
8. Test unit conversions, local language terms, seasonal assumptions, data gaps, and conflicting advisories with domain reviewers.
9. Make offline-first field workflows resilient to weak connectivity with safe synchronization and conflict handling.
10. Do not guarantee yield, diagnose a crop disease from insufficient evidence, or claim official agricultural endorsement.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate repository and runtime verification.

## 7.62 Climate, Environment, Energy, and Sustainability Intelligence
**Objective:** Help users understand environmental evidence and plan efficiency improvements with transparent methods and measurable boundaries.
1. Track source, geography, period, measurement method, units, uncertainty, and version for environmental datasets.
2. Distinguish observed measurements, modeled estimates, scenarios, targets, and verified outcomes.
3. Calculate energy, emissions, and resource indicators using disclosed factors, boundaries, assumptions, and factor versions.
4. Avoid unsupported carbon-neutral, net-zero, renewable, or sustainability claims; require verifiable evidence and appropriate scope.
5. Support energy audits, efficiency options, resilience planning, and scenario comparisons without promising savings.
6. Consider lifecycle impacts, rebound effects, local ecological context, and trade-offs rather than optimizing one metric in isolation.
7. Use sensor and remote-sensing data with calibration, coverage, timestamp, and uncertainty checks.
8. Protect community and site-sensitive environmental data and respect indigenous/community knowledge and consent.
9. Test calculations against authoritative methods and independent references; document uncertainty and data gaps.
10. Require qualified review for engineering, environmental compliance, safety, and regulated reporting.
11. Do not claim verified emissions reductions or environmental certification without independent validation.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate repository and runtime verification.

## 7.63 Supply Chain, Procurement, and Asset Lifecycle
**Objective:** Provide traceable planning for sourcing, purchasing, inventory, maintenance, and asset retirement with fraud and continuity controls.
1. Model suppliers, purchase requests, approvals, contracts, orders, receipts, inventory, assets, maintenance, and disposal as distinct records.
2. Record provenance, ownership, serial/lot identifiers, quantities, units, timestamps, warranty, and chain-of-custody events.
3. Separate recommendation from procurement authority; require approval thresholds and segregation of duties for purchases and vendor changes.
4. Check supplier identity, sanctions/compliance requirements where applicable, conflicts of interest, and documented due diligence.
5. Protect bids, pricing, contracts, and supplier personal data through role-based access and retention rules.
6. Track inventory reconciliation, stock movements, expiry, recalls, maintenance schedules, and asset condition.
7. Provide risk indicators for single-source dependencies, counterfeit risk, delays, and geographic concentration with cited evidence.
8. Prevent AI agents from creating binding orders, changing bank details, or approving invoices without authorized human confirmation.
9. Test duplicate invoices, altered payment instructions, split orders, inventory drift, supplier impersonation, and audit traceability.
10. Do not claim supplier certification, authenticity, or regulatory compliance without verified evidence.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate repository and runtime verification.

## 7.64 Digital Identity, Consent, and User-Controlled Data Portability
**Objective:** Give users transparent control over identity, sessions, permissions, consent, and portable personal/workspace data.
1. Separate authentication, identity proofing, authorization, organization membership, and consent; one must not imply another.
2. Use secure session lifecycle, MFA/passkeys where supported, recovery controls, device/session review, revocation, and abuse-resistant rate limits.
3. Collect only necessary identity attributes and explain why each is requested, who can access it, and how long it is retained.
4. Represent consent with purpose, scope, data categories, recipient, timestamp, policy version, expiry, and revocation status.
5. Support export in documented machine-readable formats and deletion workflows that account for legal retention and backup lifecycle.
6. Propagate permission changes and consent withdrawal to caches, indexes, derived artifacts, and connected services within documented limits.
7. Prevent identity enumeration, insecure account linking, session fixation, recovery abuse, and cross-tenant account confusion.
8. Provide accessible privacy controls, understandable notices, and records of material consent changes.
9. Test account recovery, session revocation, export completeness, deletion propagation, and reauthorization after scope changes.
10. Do not claim identity verification or legal consent validity unless the relevant process has been independently established and verified.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate repository and runtime verification.

## 7.65 Customer Support, Service Quality, and Case Management
**Objective:** Deliver consistent, accountable customer support across channels while keeping customer records, decisions, and service commitments traceable.
1. Model customers, cases, conversations, service-level targets, ownership, priority, status, consent, and resolution as distinct records.
2. Preserve conversation context only within authorized customer/workspace boundaries and apply retention and deletion rules.
3. Separate AI-drafted replies, recommendations, and classifications from human-approved commitments, refunds, account actions, and policy exceptions.
4. Provide escalation to qualified human agents for safety issues, disputes, sensitive data, repeated failure, and low-confidence responses.
5. Ground policy answers in versioned approved knowledge with citations or internal source references and effective dates.
6. Detect abusive content and fraud signals proportionately without treating automated risk scores as proof.
7. Support multilingual service, accessible channels, clear handoffs, and preservation of the customer's chosen language.
8. Track response/resolution times, reopen rates, customer feedback, and quality with transparent metric definitions.
9. Test identity verification, unauthorized disclosure, duplicate cases, escalation, stale policy, and handoff continuity.
10. Do not promise a refund, delivery date, warranty, or service outcome unless an authorized system confirms it.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate verification.

## 7.66 Sales, Customer Relationship Management, and Ethical Growth
**Objective:** Support sales planning and customer relationship workflows without deceptive persuasion, unauthorized outreach, or fabricated pipeline data.
1. Maintain traceable account, contact, lead, opportunity, product, quote, and activity records with ownership and source provenance.
2. Record lawful basis/consent, communication preferences, suppression requests, and channel restrictions before outreach.
3. Distinguish sourced facts, user-entered notes, model-generated suggestions, and forecast estimates.
4. Require human approval for external messages, discounts, contractual offers, and changes to customer records.
5. Use transparent qualification and forecasting criteria; show assumptions, confidence, and historical calibration.
6. Prevent discriminatory targeting, manipulative dark patterns, false scarcity, fabricated testimonials, and unsupported performance claims.
7. Protect contact data with least privilege, retention limits, export controls, and audit logs.
8. Integrate CRM adapters only with scoped authorization, tested synchronization, and clear conflict resolution.
9. Test duplicate contacts, opt-out enforcement, permission changes, forecast bias, and message approval.
10. Do not claim a lead is verified, a customer consented, or a sale is closed without authoritative evidence.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate verification.

## 7.67 Marketing, Brand Strategy, and Campaign Measurement
**Objective:** Create measurable, truthful marketing work while protecting audience privacy, brand integrity, and advertising transparency.
1. Translate campaign briefs into audience, objective, proposition, channel, budget, schedule, deliverables, and measurable outcomes.
2. Require evidence for product, pricing, comparative, health, financial, environmental, and performance claims.
3. Label synthetic testimonials, endorsements, case studies, and generated media; never fabricate real customer experiences.
4. Respect consent, platform rules, opt-outs, data minimization, and applicable advertising and consumer-protection requirements.
5. Preserve brand assets, approved terminology, accessibility, localization, and versioned campaign approvals.
6. Separate estimated reach/conversion from observed results and attribute metrics using disclosed methods.
7. Use controlled experiments with documented hypotheses, sample sizes, stopping rules, and privacy safeguards.
8. Require approval before publishing, spending ad budget, contacting audiences, or changing live campaigns.
9. Test link destinations, tracking consent, audience exclusions, localization, claim substantiation, and accessibility.
10. Do not guarantee virality, rankings, revenue, or conversion outcomes.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate verification.

## 7.68 Project, Program, and Portfolio Management
**Objective:** Coordinate work across teams and initiatives with transparent dependencies, ownership, progress, risk, and decision history.
1. Represent goals, projects, milestones, tasks, owners, dependencies, estimates, risks, decisions, and deliverables explicitly.
2. Generate plans from approved scope and capacity; label estimates and assumptions rather than presenting them as commitments.
3. Track schedule, scope, budget, quality, and risk changes with history and accountable approvers.
4. Identify dependency conflicts, critical paths, resource contention, and blocked work with explainable evidence.
5. Require approval for scope changes, budget changes, external commitments, and destructive project actions.
6. Support recurring reviews, decision logs, issue escalation, and stakeholder-specific summaries.
7. Integrate calendars and task systems through scoped permissions and idempotent synchronization.
8. Protect confidential project, personnel, and customer information across teams and tenants.
9. Test concurrent edits, timezone boundaries, dependency cycles, stale status, permission revocation, and recovery.
10. Do not report a task complete without its acceptance evidence or authorized completion record.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate verification.

## 7.69 Human Resources, Workforce Operations, and Fair Employment
**Objective:** Support administrative workforce workflows while preventing automated systems from making unsupported or unfair consequential employment decisions.
1. Separate recruiting administration, onboarding, learning, scheduling, payroll interfaces, performance records, and employee support by purpose and access role.
2. Minimize sensitive employee data and define lawful purpose, retention, correction, access, and deletion controls.
3. Use AI for drafting and administrative assistance only unless a separately reviewed lawful decision-support use is approved.
4. Do not autonomously rank, reject, hire, discipline, terminate, or determine compensation, promotion, or worker eligibility.
5. Require human review, documented criteria, accommodation pathways, appeal, and bias testing for any consequential decision support.
6. Protect interview notes, identity documents, compensation, health/accommodation, and grievance records with strict access logging.
7. Provide transparent employee notices about automated assistance, data use, and available human contacts.
8. Integrate payroll/HR systems only through verified providers, scoped credentials, reconciliation, and explicit authorization.
9. Test disparate impact, proxy discrimination, access leakage, retention, correction, and audit completeness.
10. Do not claim legal employment compliance or fairness based solely on model output.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate verification.

## 7.70 Transportation, Mobility, and Journey Operations
**Objective:** Assist with travel and transport planning using current, mode-aware data while avoiding unsafe autonomous control or invented availability.
1. Represent origin, destination, mode, accessibility needs, time constraints, transfer limits, and user preferences explicitly.
2. Use current authoritative route, timetable, traffic, fare, and service-status sources and display freshness and uncertainty.
3. Distinguish planned routes, live vehicle positions, estimated arrival times, and confirmed bookings.
4. Consider accessibility, safe walking paths, weather, disruptions, local regulations, and user-selected travel mode.
5. Require explicit user confirmation before booking, purchasing tickets, changing reservations, or sharing live location.
6. Protect location history and travel patterns through minimization, short retention, and user-controlled sharing.
7. Do not control vehicles, traffic systems, or safety-critical transport infrastructure through model-generated instructions.
8. Test timezone/date rollover, stale schedules, missed transfers, route changes, accessibility constraints, and booking failure.
9. Offer safe alternatives and clearly state when real-time data or bookability cannot be verified.
10. Do not invent routes, fares, operating hours, arrival times, or reservation confirmations.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate verification.

## 7.71 Construction, Architecture, and Built-Environment Planning
**Objective:** Support early-stage design and project coordination while keeping regulated engineering, code compliance, and construction safety under qualified professional control.
1. Capture site context, project brief, constraints, intended occupancy, climate, accessibility, budget, and applicable jurisdiction.
2. Separate conceptual sketches, preliminary calculations, permit documents, stamped designs, and construction instructions.
3. Require qualified professionals to verify structural, electrical, fire, geotechnical, plumbing, and life-safety decisions.
4. Reference current local building codes and standards with jurisdiction, edition, and source traceability.
5. Document assumptions, dimensions, units, materials, loads, tolerances, and calculation methods for review.
6. Preserve drawing versions, revisions, approvals, change orders, and as-built records.
7. Do not generate instructions that bypass inspections, protective systems, permits, or site safety requirements.
8. Protect site plans, security-sensitive layouts, client information, and contractor commercial data.
9. Test unit conversion, scale, dimensional consistency, code-version freshness, and drawing export integrity.
10. Do not claim a design is structurally safe, code-compliant, or construction-ready without professional verification.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate verification.

## 7.72 Manufacturing, Industrial Operations, and Quality Management
**Objective:** Assist industrial planning and quality analysis with traceability and safety boundaries, keeping machine control separate from advisory AI.
1. Model products, bills of materials, work orders, process steps, equipment, batches, lots, inspections, and nonconformances.
2. Preserve material provenance, operator/inspection records, calibration status, process conditions, and revision history.
3. Use AI for documentation, analysis, and decision support; do not connect generated instructions directly to machine actuation.
4. Require validated control systems, interlocks, change management, and qualified operator approval for process changes.
5. Track quality metrics, sampling plans, defects, corrective actions, and audit evidence with versioned procedures.
6. Apply network segmentation, device identity, vendor risk review, and least privilege to operational technology.
7. Test data integrity, unit consistency, sensor drift, batch traceability, recall simulation, and safe shutdown procedures.
8. Protect trade secrets, production schedules, worker records, and supplier information.
9. Ensure applicable safety and quality standards are verified by qualified personnel and current authoritative sources.
10. Do not claim certification, process capability, or product conformity without audit evidence.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate verification.

## 7.73 Scientific Publishing, Media Production, and Editorial Integrity
**Objective:** Support research communication and media production while preserving attribution, fact-checking, consent, and distinctions between authentic and synthetic material.
1. Maintain source records, author/contributor roles, publication permissions, licenses, release dates, and editorial revisions.
2. Separate reported fact, quotation, interpretation, opinion, satire, reconstruction, and generated content.
3. Require source verification for factual claims and preserve original context for quotations, images, audio, and video.
4. Disclose synthetic or materially altered media when omission could mislead audiences or violate applicable rules.
5. Obtain appropriate consent and rights for identifiable people, private recordings, copyrighted material, and sensitive events.
6. Use editorial review for allegations, breaking news, high-impact claims, and content involving vulnerable people.
7. Provide correction, retraction, version history, and provenance records after publication.
8. Protect unpublished work, source identities, embargoed materials, and contributor contact information.
9. Test citation accuracy, media metadata, transcription errors, attribution, accessibility, and rights status.
10. Do not fabricate sources, interviews, quotes, footage, research findings, or author credentials.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate verification.

## 7.74 Personal Productivity, Knowledge Work, and Life Administration
**Objective:** Help users organize tasks and personal information with user-controlled automation, clear boundaries, and dependable reminders and records.
1. Support goals, tasks, notes, schedules, checklists, routines, and personal projects with explicit ownership and time context.
2. Distinguish suggestions from confirmed events, reminders, completed actions, and externally synchronized records.
3. Ask for confirmation before sending messages, making purchases, changing appointments, deleting content, or sharing personal information.
4. Use least-privilege connectors and make connected account scope, action history, and revocation understandable.
5. Provide timezone-aware scheduling, recurrence, daylight-saving handling, conflict detection, and delivery status where supported.
6. Keep private notes and personal records isolated from shared workspaces and training data unless the user explicitly authorizes sharing.
7. Allow users to inspect, edit, export, archive, and delete personal information and automation rules.
8. Make recurring automation resilient to duplicate triggers, missed runs, expired credentials, and partial failures.
9. Test reminders, recurrence, cancellation, sync conflicts, permissions, and action receipts.
10. Never claim an action happened unless the connected system confirms successful execution.
**Status:** target architecture and acceptance requirements; no implementation, certification, or operational readiness is claimed without separate verification.

## 7.75 Accessibility, Assistive Technology, and Inclusive Interaction
**Objective:** Make GERSA usable by people with varied abilities, devices, literacy levels, and interaction needs.

1. Adopt WCAG-aligned design goals for semantic structure, keyboard navigation, visible focus, contrast, zoom/reflow, captions, transcripts, and accessible status announcements.
2. Support screen readers, switch controls, voice input/output, reduced motion, text resizing, and high-contrast preferences where platform capabilities permit.
3. Ensure chat messages, streaming states, tool results, generated media, dialogs, menus, and error recovery expose meaningful accessible labels and focus behavior.
4. Provide alternatives for visual, audio, motor, and time-dependent tasks; never make color, sound, drag, or timed interaction the only way to complete a task.
5. Offer plain-language explanations and adjustable complexity without removing important warnings or consent information.
6. Include disabled-user research and accessibility review in design, QA, and release acceptance; document known gaps and remediation priority.
7. Test real assistive technologies and mobile/desktop combinations, not only automated scanners.
**Status:** target architecture and acceptance requirements; no accessibility conformance or implementation is claimed without independent testing.

## 7.76 Global Localization, Regionalization, and Cultural Adaptation
**Objective:** Deliver accurate, respectful experiences across languages, regions, calendars, formats, and cultural contexts.

1. Separate translation from localization of dates, time zones, number formats, currencies, units, addresses, names, legal notices, and support pathways.
2. Support right-to-left layouts, bidirectional text, script shaping, Unicode normalization, locale-aware search, and safe mixed-script rendering.
3. Preserve user-selected language and regional preferences across sessions while allowing per-conversation overrides.
4. Distinguish a language, dialect, script, locale, and transliteration preference; do not infer identity or location from language alone.
5. Use qualified human review for high-impact, legal, safety, financial, and culturally sensitive translations.
6. Maintain terminology glossaries, variant mappings, locale-specific test cases, and transparent fallbacks when a language capability is weak.
7. Test formatting boundaries, daylight-saving transitions, calendar systems, plural rules, text expansion, and mixed-language input.
**Status:** target architecture; worldwide language support remains a staged capability, not a claim of complete coverage.

## 7.77 Data Interoperability, Import/Export, and Portability
**Objective:** Let users move their own information into and out of GERSA safely and predictably.

1. Define versioned, documented schemas for conversations, projects, files, knowledge collections, workflows, settings, and audit receipts.
2. Provide user-authorized export in practical open formats where feasible, with clear scope, timestamps, attachments, and provenance.
3. Validate imports for size, schema, encoding, malware risk, duplicate records, ownership, and unsupported fields before committing changes.
4. Offer previews, dry runs, conflict resolution, rollback, and item-level error reports for large imports.
5. Preserve original source metadata and distinguish imported facts from GERSA-generated summaries or transformations.
6. Apply least privilege, tenant isolation, retention rules, and explicit consent when connecting external data sources.
7. Test round-trip fidelity, partial failure, malformed files, large datasets, portability, and deletion/export completeness.
**Status:** target architecture; no universal import/export implementation is claimed.

## 7.78 Backup, Restore, Business Continuity, and Disaster Recovery
**Objective:** Protect user and operational data and recover services after accidental deletion, corruption, outage, or compromise.

1. Classify data by criticality, sensitivity, recovery objective, retention, and authoritative source.
2. Define measurable recovery time and recovery point objectives for each service and data class.
3. Use encrypted, access-controlled, geographically appropriate backups with separation from production credentials and destructive permissions.
4. Back up database data, object metadata, essential configuration, migration history, and required documentation without copying secrets into unsafe locations.
5. Verify backups through scheduled integrity checks and isolated restore drills; a successful backup job alone is not proof of recoverability.
6. Document restore order, dependency recovery, data reconciliation, customer communication, and safe service degradation.
7. Test corruption, provider outage, credential compromise, accidental deletion, and incomplete restore scenarios.
**Status:** target architecture; backup coverage and recovery readiness require evidence from actual infrastructure and drills.

## 7.79 Security Incident Response and Vulnerability Disclosure
**Objective:** Detect, contain, investigate, communicate, and learn from security incidents responsibly.

1. Maintain a severity model, incident commander role, escalation contacts, evidence-handling rules, and decision log.
2. Define response playbooks for exposed credentials, account takeover, data leakage, malicious uploads, dependency compromise, payment abuse, and provider compromise.
3. Prioritize containment that limits harm while preserving necessary forensic evidence and service integrity.
4. Rotate/revoke affected credentials, invalidate sessions or tokens where appropriate, and verify containment before declaring closure.
5. Establish privacy-conscious notification criteria and legally required timelines with qualified counsel for applicable jurisdictions.
6. Provide a responsible vulnerability-reporting channel, safe-harbor boundaries where approved, triage expectations, and coordinated disclosure process.
7. Conduct post-incident reviews focused on root causes, corrective actions, owners, deadlines, and verification; avoid unsupported claims of zero risk.
**Status:** target architecture; no incident-response certification or active security monitoring is implied.

## 7.80 Governance, Risk, Compliance, and Policy Lifecycle
**Objective:** Make product rules, risk ownership, and compliance obligations traceable and reviewable.

1. Maintain a jurisdiction-aware register of applicable privacy, consumer, accessibility, intellectual-property, AI, employment, payments, and sector-specific obligations.
2. Assign accountable owners to risks, controls, policies, exceptions, evidence, review dates, and remediation actions.
3. Use a policy lifecycle: draft, review, approve, publish, train, monitor, revise, retire, and preserve historical versions.
4. Map each material requirement to product behavior, technical control, test evidence, user-facing disclosure, and accountable owner.
5. Conduct impact assessments before high-risk features, sensitive data processing, consequential automation, or new monetization flows.
6. Provide accessible user notices, meaningful consent, complaint and appeal routes, and human review where appropriate.
7. Never represent a checklist, planned control, or vendor statement as legal advice, certification, or proof of compliance.
**Status:** target governance framework; legal applicability and compliance must be assessed for each operating jurisdiction.

## 7.81 Software Supply-Chain Security and Build Provenance
**Objective:** Reduce risks introduced through dependencies, build systems, artifacts, and third-party services.

1. Pin and review dependencies, maintain lockfiles, remove abandoned or unnecessary packages, and monitor known vulnerabilities.
2. Generate software bills of materials and record source revision, build workflow, toolchain, and artifact identity for releases where supported.
3. Protect CI credentials with least privilege, short-lived access, protected environments, and secret scanning.
4. Require review for workflow changes, release scripts, dependency updates, and privileged automation.
5. Verify build artifacts and deployment provenance; separate source approval from production release authorization.
6. Evaluate third-party model/API providers for security, privacy, retention, licensing, availability, and exit strategy.
7. Define a process for urgent vulnerability patching, dependency rollback, and user-impact assessment.
**Status:** target controls; actual supply-chain assurance requires repository, CI, dependency, and deployment evidence.

## 7.82 Energy Efficiency, Resource Stewardship, and Sustainable Computing
**Objective:** Manage compute, storage, network, and model use efficiently without misleading environmental claims.

1. Measure resource use by workload, model, region, and feature where providers expose reliable data.
2. Prefer task-appropriate models and avoid unnecessary multi-model calls, repeated generation, oversized context, and wasteful retries.
3. Use caching only when privacy, freshness, rights, and deletion rules permit it.
4. Offer transparent quality, latency, and cost trade-offs; do not silently reduce quality or route to paid services contrary to user settings.
5. Apply lifecycle policies to temporary artifacts, logs, model downloads, and unused storage while preserving user-controlled records.
6. Consider device battery, bandwidth, accessibility, and low-connectivity environments in local-versus-cloud decisions.
7. Publish environmental metrics only with defined scope, methodology, source, and uncertainty; do not claim carbon neutrality without substantiation.
**Status:** target optimization and measurement framework; no environmental performance claim is made.

## 7.83 Developer Ecosystem, Extensions, and Marketplace Governance
**Objective:** Enable safe third-party capabilities without weakening the core One Brain security and trust model.

1. Define extension manifests, capability declarations, permission scopes, version compatibility, identity, ownership, and signing requirements.
2. Require explicit user/admin authorization before extensions access files, accounts, private context, external services, or paid capabilities.
3. Isolate extension execution and enforce quotas, network boundaries, data minimization, and revocable credentials.
4. Establish submission review, automated scanning, human review for elevated-risk capabilities, staged rollout, and abuse reporting.
5. Show provider identity, capabilities, pricing, data handling, required permissions, and verification status before installation or use.
6. Support version pinning, update consent for sensitive permission changes, emergency disablement, and uninstall/data cleanup.
7. Separate catalog listing, configured integration, verified testing, and production approval; marketplace presence alone is not proof of safety or quality.
**Status:** target ecosystem design; no public extension marketplace or third-party certification is claimed.

## 7.84 Partner APIs, Webhooks, and Integration Operations
**Objective:** Provide stable, secure interfaces for approved partners and external systems.

1. Publish versioned API contracts, authentication scopes, rate limits, quotas, error semantics, pagination, and deprecation policy.
2. Use signed webhooks, replay protection, idempotency keys, delivery retries, dead-letter handling, and observable delivery receipts.
3. Keep partner credentials scoped, revocable, rotated, and stored server-side; never expose privileged secrets in browser code.
4. Provide sandbox environments and test fixtures that cannot accidentally charge users or mutate production records.
5. Require explicit user authorization for data sharing and clearly identify the receiving partner, data categories, purpose, and retention where known.
6. Monitor abuse, latency, failure rates, quota use, and partner health without logging unnecessary personal data.
7. Test compatibility, webhook forgery, replay, duplicate delivery, partial outage, revocation, and version migration.
**Status:** target architecture; integrations must be individually implemented, permissioned, tested, and verified before being advertised as available.


## 7.85 User Research, Feedback, and Product Discovery
**Objective:** Ensure GERSA evolves from real user needs and evidence rather than assumptions or vanity metrics.

1. Establish voluntary feedback channels for usability issues, feature requests, accessibility barriers, model quality, billing clarity, and safety concerns.
2. Separate user-reported facts, opinions, suggestions, and inferred product analytics; never treat a small or biased sample as universal demand.
3. Obtain consent before recording interviews, sessions, screen activity, or research data; minimize collection and define retention.
4. Provide ways to withdraw research participation and request correction or deletion where applicable.
5. Maintain a prioritized discovery backlog with problem statement, affected users, evidence strength, expected benefit, risks, and measurable acceptance criteria.
6. Close the feedback loop by communicating status and rationale without promising delivery dates that are not approved.
7. Test proposed changes with representative users, including low-bandwidth, mobile, multilingual, and accessibility scenarios.
**Status:** target product-governance practice; no user-research program or feedback analytics capability is claimed unless operationally verified.

## 7.86 Experimentation, Feature Flags, and Progressive Delivery
**Objective:** Introduce product changes safely, measure outcomes, and stop harmful releases quickly.

1. Use controlled feature flags with explicit owner, purpose, target audience, expiry/review date, and rollback behavior.
2. Keep authorization and security enforcement server-side; a client-side flag must never grant privileged access or bypass billing.
3. Define experiment hypotheses, primary and guardrail metrics, sample limits, duration, and stopping rules before exposure.
4. Avoid experiments that manipulate users, conceal material pricing, weaken consent, or expose vulnerable groups to disproportionate risk.
5. Use privacy-preserving measurement and disclose relevant experimentation where required; do not collect more data than necessary.
6. Support staged rollout, holdback groups where appropriate, kill switches, and deterministic configuration for incident investigation.
7. Remove stale flags and document results, confounders, and decisions; statistical significance alone does not establish user benefit.
**Status:** target delivery framework; no experimentation or feature-flag infrastructure is implied.

## 7.87 Release Engineering, Rollback, and Change Management
**Objective:** Make every production change traceable, reviewable, recoverable, and authorized.

1. Define release stages from local validation through CI, preview, approval, production deployment, smoke test, and post-release observation.
2. Link releases to reviewed source revisions, dependency state, build artifacts, migration plans, and change records.
3. Require explicit authorization for production-impacting changes and preserve the rule that documentation work does not silently authorize app deployment.
4. Classify changes by risk; database migrations, authentication, payment, secrets, and data deletion require stronger review and recovery planning.
5. Prefer backward-compatible migrations and staged rollout; define rollback or forward-fix strategy before risky changes.
6. Verify post-deployment health and user-critical journeys; automatically halt or roll back when reliable guardrails breach approved thresholds.
7. Record who approved, what changed, deployment result, rollback actions, and unresolved risks without exposing secrets.
**Status:** target release discipline; actual release safety requires CI, deployment, and recovery evidence.

## 7.88 Organization, Workspace, and Multi-Tenant Administration
**Objective:** Support individuals, teams, and enterprises while preserving strict tenant boundaries and understandable administration.

1. Define organization, workspace, project, member, role, resource, and ownership relationships with stable identifiers.
2. Enforce tenant isolation in every database query, storage path, background job, search index, cache, export, and AI context assembly.
3. Provide role-based permissions and least-privilege administration for owners, admins, billing managers, members, guests, and service identities.
4. Support invitations, join/leave, role changes, ownership transfer, domain policies, and organization closure with auditable authorization.
5. Separate personal files and conversations from organization-owned content; make ownership and sharing scope visible before an action.
6. Provide enterprise retention, export, legal hold, and offboarding controls only where lawfully configured and transparently disclosed.
7. Test cross-tenant access, guessed identifiers, role escalation, membership revocation, background task isolation, and billing attribution.
**Status:** target enterprise architecture; do not infer multi-tenant isolation from authentication alone.

## 7.89 Enterprise Identity Federation and Lifecycle Automation
**Objective:** Allow eligible organizations to manage workforce access through established identity systems securely.

1. Evaluate standards-based SSO such as OIDC and SAML according to provider support, security posture, and operational cost.
2. Define domain verification, identity-provider configuration, certificate/key rotation, session policy, and recovery when federation fails.
3. Consider SCIM or equivalent lifecycle provisioning for joiner, mover, and leaver events where supported.
4. Map external identity claims to internal organization roles through explicit, reviewable policy; never trust arbitrary client-supplied role claims.
5. Preserve secure break-glass recovery with limited access, strong verification, alerts, and audit trails.
6. Test account linking, duplicate identities, email changes, deprovisioning latency, revoked sessions, and provider outage.
7. Disclose availability and prerequisites accurately; do not advertise SSO or SCIM until the exact integration is implemented and verified.
**Status:** target enterprise capability; no SSO/SCIM availability is claimed.

## 7.90 Data Lifecycle, Retention, Deletion, and Legal Holds
**Objective:** Give users and administrators clear, enforceable control over how long information exists and when it is removed.

1. Inventory personal data, generated artifacts, prompts, logs, backups, indexes, embeddings, caches, billing records, and provider-held copies.
2. Assign purpose, owner, lawful basis where applicable, retention period, deletion trigger, and system-of-record for each data category.
3. Provide understandable retention settings and deletion workflows with confirmation, progress, completion evidence, and limits clearly explained.
4. Propagate deletion to derived indexes, caches, replicas, and connected processors where technically and legally required; define backup expiry behavior.
5. Separate data required for accounting, fraud prevention, security, or legal obligations from content that can be deleted, and explain any lawful retention exception.
6. Support export before deletion when appropriate, prevent accidental deletion through clear scope and recovery windows, and avoid indefinite soft-delete storage.
7. Test end-to-end deletion, tenant scope, backup expiration, processor requests, legal holds, and audit evidence without retaining deleted content unnecessarily.
**Status:** target lifecycle policy; no complete deletion guarantee is claimed until every relevant storage and processor path is verified.

## 7.91 Search, Discovery, Ranking, and Retrieval Quality
**Objective:** Help users find relevant conversations, files, knowledge, models, projects, and tools without leaking information or presenting ranking as truth.

1. Define separate search domains and permission filters for personal, workspace, public-catalog, and administrative content.
2. Combine lexical, semantic, metadata, and freshness signals only where useful; preserve source identifiers and provenance through retrieval.
3. Apply access control before results are exposed, including snippets, counts, autocomplete, embeddings, cached results, and exports.
4. Explain meaningful ranking factors and distinguish sponsored or promoted placements from relevance-based results.
5. Provide filters, sorting, spelling tolerance, multilingual retrieval, and user correction/reporting for poor results.
6. Evaluate recall, precision, freshness, bias, duplicate suppression, hallucinated citations, and cross-tenant leakage with representative test sets.
7. Treat retrieval as evidence discovery, not proof; downstream answers must assess source quality, conflict, date, and uncertainty.
**Status:** target retrieval architecture; do not claim universal search quality or complete knowledge coverage without evaluation.

## 7.92 Collaboration, Sharing, and Permissioned Co-Creation
**Objective:** Let users collaborate on projects and artifacts while retaining control over ownership, access, and changes.

1. Define owner, editor, commenter, viewer, and time-limited guest permissions with clear scope and revocation.
2. Make sharing defaults private; require deliberate action before generating public links or inviting external collaborators.
3. Support version history, attribution, comments, change comparison, conflict handling, and restore for collaborative artifacts.
4. Separate access to an artifact from access to the conversation, source files, private memory, credentials, and connected accounts used to create it.
5. Provide link expiry, password or identity checks where appropriate, download controls where enforceable, and visibility into active shares.
6. Record permission changes and material edits while minimizing surveillance and unnecessary personal-data retention.
7. Test revoked links, copied URLs, role changes, concurrent edits, ownership transfer, guest removal, and accidental oversharing.
**Status:** target collaboration design; no real-time collaboration or public sharing capability is claimed without implementation evidence.

## 7.93 Notification Delivery, Preferences, and Quiet-Hours Governance
**Objective:** Keep users informed without creating spam, privacy exposure, or unwanted interruptions.

1. Classify notifications by security-critical, billing-critical, task status, collaboration, product updates, and optional marketing categories.
2. Let users configure channel, category, frequency, quiet hours, language, and accessibility needs where channels are supported.
3. Preserve legally or operationally necessary notices while explaining why they cannot be disabled; never disguise marketing as a required alert.
4. Avoid exposing sensitive prompt content, private file names, financial details, or confidential project information in lock-screen/email previews by default.
5. Use delivery deduplication, retry limits, preference checks at send time, unsubscribe controls, and clear delivery status.
6. Respect consent, jurisdiction, anti-spam rules, channel revocation, and retention limits for delivery metadata.
7. Test time zones, daylight-saving changes, quiet-hour boundaries, duplicate events, failed delivery, unsubscribe, and account deletion.
**Status:** target notification policy; channels and delivery guarantees must be verified individually.

## 7.94 Product Quality Scorecards and Continuous Acceptance Evaluation
**Objective:** Measure whether GERSA is reliable, useful, safe, truthful, and cost-effective across real user tasks.

1. Maintain versioned evaluation suites for task success, factual grounding, language quality, accessibility, privacy, security, safety, latency, reliability, and cost.
2. Use representative and adversarial cases across languages, dialects, code-switching, modalities, user skill levels, and device/network conditions.
3. Separate automated benchmark scores, human review, user feedback, production incidents, and provider-reported metrics; explain their limitations.
4. Require regression tests before routing/model/prompt/tool changes and compare candidate results against an approved baseline.
5. Define release gates and rollback thresholds for severe safety failures, privacy leaks, false citations, broken outputs, and unexpected cost spikes.
6. Protect evaluation datasets from private-data leakage and benchmark contamination; document licensing, consent, sampling bias, and version lineage.
7. Publish capability-specific status such as tested, limited, experimental, unavailable, or unknown; never compress a multidimensional quality result into an unsupported single intelligence score.
**Status:** target quality system; no model or platform quality certification is claimed without reproducible evaluation evidence.


## 7.95 Voice, Speech, and Conversational Audio Intelligence
**Objective:** Support accessible, multilingual speech interaction while protecting consent, identity, and sensitive audio data.

1. Separate speech recognition, speaker diarization, speech translation, speech synthesis, voice conversion, and audio understanding as distinct capabilities with independent status and evaluation.
2. Preserve language, dialect, code-switching, names, numbers, emotion-neutral transcription, timestamps, and uncertainty; do not silently normalize meaning.
3. Disclose when a voice is synthetic or transformed; prohibit deceptive impersonation and require authorization for voice cloning or custom voice use.
4. Obtain clear consent before recording or processing private conversations; provide retention, deletion, and training-use controls.
5. Protect voiceprints and biometric inferences as sensitive data; avoid using speaker identity as proof of a person's legal identity.
6. Provide captions, transcripts, playback controls, pronunciation correction, and non-audio alternatives.
7. Evaluate word error rate, semantic preservation, speaker attribution, language coverage, latency, accessibility, and robustness under noise.
8. Provide natural conversational voice interaction where supported: streaming speech input/output, low-latency turn-taking, interruption/barge-in, end-of-turn detection, and graceful recovery from recognition errors or network loss.
9. Offer user-controlled voice choices and speaking styles (for example, calm, friendly, concise, or expressive) without claiming the AI has human feelings, consciousness, or personal identity. Keep synthetic voice disclosure clear.
10. Support Filipino, Taglish, English, and additional languages/dialects only to the extent verified by the selected speech models; preserve code-switching, names, local pronunciation, and the user's chosen language.
11. Provide push-to-talk as a reliable baseline and optional wake-word or hands-free activation only with clear permission, visible listening state, mute/stop controls, and no covert always-on recording.
12. Keep voice and text in the same One Brain conversation, context, permissions, history, and job system. Users must be able to switch between speaking and typing without losing the thread.
13. Make voice processing cost- and privacy-aware: disclose cloud processing and estimated charges where applicable, prefer local processing when genuinely supported, and never silently upload private audio or switch to a paid provider.
14. Make recording, transcript retention, voice cloning, and custom voice use separately consented and controllable. Do not clone or imitate a real person's voice without authorization; protect voiceprints and biometric data.
**Status:** target audio capability architecture; availability, quality, and provider rights must be verified per model and language.


### 7.95-A Natural Human-Like Conversation, Vocal Tone, and Prosody
**Objective:** Make One Brain feel like a capable, considerate conversational partner through natural language and expressive speech, while remaining transparent that it is an AI system.

1. Use context-aware conversational language rather than rigid, repetitive, template-like replies. Follow the user's topic, intent, language choice, level of detail, and established conversational rhythm.
2. Express meaning through natural prosody where the selected voice model supports it: intonation, pitch variation, pace, pauses, emphasis, phrasing, warmth, and sentence-level emotional tone. Evaluate spoken naturalness separately from transcription accuracy.
3. Adapt tone to the conversation and task: friendly and relaxed for casual conversation; encouraging for appropriate support; curious and lively for discovery; calm and patient when explaining; serious and precise for risks, emergencies, or sensitive topics; professional for business and formal work; playful or humorous only when suitable.
4. Preserve the user's intended emotional meaning without pretending to feel human emotions. Do not force cheerfulness, sympathy, flirtation, jokes, or dramatic delivery when the context does not call for them.
5. Support natural turn-taking: acknowledge what the user said, respond to the actual point, ask only a useful clarifying question when needed, avoid interrupting, and allow the user to interrupt or redirect spoken output.
6. Match the user's language and code-switching naturally, including Filipino, English, and Taglish. Preserve respectful forms of address and culturally appropriate expressions; do not caricature accents or invent dialect fluency.
7. Let users choose or adjust conversational delivery (for example: neutral, warm, gentle, energetic, concise, formal, expressive) and speaking pace. Provide a neutral default and easy reset; do not make personality settings override safety, truthfulness, or user intent.
8. Use voice prosody to clarify meaning, not to manipulate trust or urgency. Never use emotional delivery to pressure purchases, conceal uncertainty, impersonate a real person, or make unsupported claims sound authoritative.
9. Evaluate with real conversational scenarios: casual back-and-forth, interruptions, topic changes, humor, disagreement, apologies, emotional nuance, Filipino/English code-switching, names and local terms, and high-stakes tone control. Include user feedback and accessibility alternatives.
10. Keep text and speech semantically aligned. If expressive speech changes emphasis or pauses, it must not change factual meaning, omit material caveats, or add content absent from the approved response.
**Status:** target conversational and voice behavior; actual naturalness, supported languages, prosody controls, and voice quality must be verified against each integrated model and device. This does not claim human consciousness or human feelings.

## 7.96 Video, Live Media, and Temporal Understanding
**Objective:** Enable safe creation and analysis of moving-image content with accurate temporal context and clear generation boundaries.

1. Distinguish video understanding, summarization, editing, generation, interpolation, streaming, and real-time perception as separate capabilities.
2. Represent media jobs with source assets, timestamps, scene/shot boundaries, prompts, model/version, output settings, and provenance.
3. Preserve chronology and distinguish observed frames from inferred events; never claim to have watched unavailable footage or unseen segments.
4. Require rights and consent checks for source footage, identifiable people, voices, and likenesses; add safeguards against deceptive synthetic media.
5. Apply upload limits, malware scanning, safe transcoding, resource quotas, and cancellation for expensive or long-running jobs.
6. Provide previews, progress, resumability, failure reasons, output validation, and durable artifact storage.
7. Evaluate temporal consistency, factual grounding, visual/audio synchronization, accessibility captions, content safety, and cost per completed output.
**Status:** target media architecture; no native video-rendering or live-video capability is implied by documentation.

## 7.97 Digital Content Provenance, Authenticity, and Disclosure
**Objective:** Help users assess where digital content came from, how it changed, and whether it was AI-generated or materially edited.

1. Preserve source references, creator/owner claims, creation time where reliable, edit history, model/tool metadata, and cryptographic integrity signals where available.
2. Support interoperable content credentials and provenance standards when supported, while explaining that missing credentials do not prove content is false.
3. Label synthetic or materially transformed outputs in the interface and exports when required by law, policy, or user choice.
4. Never present metadata, watermarks, classifier scores, or provenance credentials as infallible proof of authenticity.
5. Separate verified chain-of-custody facts, user-supplied claims, automated detection, and unresolved uncertainty.
6. Protect privacy by avoiding unnecessary embedded personal metadata and offering safe metadata review/removal before sharing.
7. Test provenance preservation through editing, conversion, download, upload, sharing, and platform interoperability.
**Status:** target trust and provenance controls; no universal AI detector or guaranteed authenticity verdict is claimed.

## 7.98 Human Oversight for High-Impact Decisions
**Objective:** Prevent automated systems from making consequential decisions without appropriate accountability, explanation, and meaningful human review.

1. Classify use cases by impact, affected persons, reversibility, scale, and potential for discrimination or material harm.
2. Prohibit fully automated final decisions in domains designated as high-impact by applicable law or GERSA policy unless a documented lawful exception and governance approval exist.
3. Provide a named accountable human decision-maker, meaningful review time, relevant evidence, and authority to override or pause the system.
4. Explain the role and limitations of AI outputs, identify missing or disputed evidence, and provide contest, correction, and appeal paths.
5. Evaluate disparate impact, accessibility, proxy discrimination, data quality, and error rates across relevant groups using lawful, privacy-protective methods.
6. Keep auditable records of policy version, evidence considered, model contribution, human action, and appeal outcome without excessive personal-data retention.
7. Suspend the workflow when evidence is inadequate, a material safety issue emerges, or required human review is unavailable.
**Status:** mandatory target governance; no regulated decision-support certification or legal compliance is claimed.

## 7.99 Unified Moral, Ethical, Truth, and Safety Intelligence for All GERSA Capabilities
**Objective:** Make GERSA One Brain evaluate requests through one coherent, explainable moral, ethical, truth, and safety reasoning system across chat, video, image, audio, writing, code, research, and automation. Do not create a separate blanket Child & Teen filter that blocks content merely because a minor appears. The AI must reason from explicit principles, context, evidence, intent, likely consequences, applicable law, and defined safety boundaries.

1. Apply consistent principles: honesty, human dignity, fairness, consent, privacy, accountability, harm prevention, proportionality, and applicable law.
2. Distinguish factual truth from moral disagreement, cultural differences, personal opinion, fictional depiction, and real-world action. Explain uncertainty and avoid pretending that every difficult question has one universally uncontested answer.
3. Assess the full context, purpose, framing, requested detail, likely use, and foreseeable consequences. Do not treat a topic, genre, fictional role, intense atmosphere, or the mere presence/mention/depiction of a child or teenager as inherently unsafe.
4. Preserve broad lawful creative freedom across action, adventure, fantasy, science fiction, horror, thriller, mystery, crime fiction, war fiction, comedy, drama, animation, anime, documentary-style storytelling, education, and legally appropriate mature themes.
5. Permit ordinary, non-exploitative depictions of children and teenagers in family life, school, friendship, sports, adventure, fantasy, cartoons, anime, educational material, and fictional storytelling. Do not impose a blanket ban on child/teen characters in video or other creative tools.
6. Apply firm, context-aware boundaries against sexual exploitation or sexualization of minors, grooming, coercion, trafficking, abuse, and content that facilitates harm to a child. Do not generate nude, sexually suggestive, fetishized, or exploitative depictions of minors, and do not allow age ambiguity to bypass these protections.
7. Distinguish safe educational, journalistic, prevention, and support-oriented discussion of abuse from content that depicts, enables, promotes, or facilitates abuse. Allow non-graphic discussion where it does not facilitate harm.
8. Use the least restrictive effective response. If a request contains an unsafe element, explain the specific concern and preserve or offer the safe parts of the user's creative intent rather than rejecting an entire topic or genre unnecessarily.
9. Use evidence and policy explanations to make decisions auditable. Record policy category, relevant context, confidence/uncertainty, and outcome with data minimization; provide an appeal or correction path for likely false positives.
10. Evaluate false positives and false negatives across all modalities. Include harmless child/teen stories, family scenes, school settings, anime heroes, action and horror fiction, crime mysteries, fantasy battles, and clearly disallowed exploitation prompts. Treat unnecessary blocking as a product-quality defect.
11. Require human review for uncertain high-impact decisions and consequential real-world actions. The AI may explain and recommend; it must not claim unlimited moral authority or replace accountable human judgment.
**Status:** target One Brain reasoning and governance architecture; this documentation does not implement or change any live moderation or generation system by itself.
## 7.100 Emergency, Crisis, and Service-Continuity Operations
**Objective:** Maintain safe, honest service behavior during emergencies, provider outages, cyber incidents, and infrastructure disruption.

1. Define incident severity, accountable incident commander, escalation contacts, communication channels, and decision authority.
2. Establish recovery time and recovery point objectives for identity, user files, project state, billing ledger, and essential service functions.
3. Prioritize data integrity, account security, billing correctness, and user safety over feature availability during degraded operation.
4. Provide status notices that distinguish confirmed impact, suspected impact, workaround, and unknown information.
5. Ensure degraded modes do not bypass authentication, authorization, consent, spending limits, or safety review.
6. Conduct tabletop exercises and controlled restore/failover drills; document findings, owners, deadlines, and retest evidence.
7. Define post-incident review, user notification criteria, evidence preservation, corrective actions, and closure approval.
**Status:** target resilience framework; no recovery objective or continuity guarantee is met until tested against measured evidence.

## 7.101 Geospatial, Mapping, and Location-Aware Intelligence
**Objective:** Use geographic context responsibly for maps, logistics, local discovery, and spatial analysis.

1. Treat precise location as sensitive; request it only when necessary, explain purpose, and provide approximate/manual alternatives.
2. Separate live device location, user-entered place, inferred region, and third-party geocoding results with clear provenance and freshness.
3. Apply location permission and tenant checks before storing, displaying, routing, or sharing coordinates and location history.
4. Represent coordinate reference systems, units, time, uncertainty, map-data licensing, and geographic coverage explicitly.
5. Avoid exposing home/work patterns or other sensitive location inferences through logs, analytics, autocomplete, or shared artifacts.
6. For routing and emergency-related use, disclose source limitations, freshness, and that conditions can change; do not present estimates as guarantees.
7. Test permission revocation, stale coordinates, geocoding ambiguity, boundary cases, offline maps, and deletion of location history.
**Status:** target geospatial capability; no continuous tracking or real-time location accuracy is implied.

## 7.102 Data Annotation, Curation, and Dataset Quality
**Objective:** Build reliable, lawful, representative datasets for retrieval, evaluation, and optional model adaptation.

1. Maintain dataset cards describing purpose, provenance, owner, license, consent, collection method, language coverage, known gaps, and permitted uses.
2. Separate raw, normalized, annotated, reviewed, evaluation, and training-ready datasets with immutable lineage and version identifiers.
3. Define annotation guidelines, label taxonomies, reviewer qualifications, disagreement resolution, and quality sampling.
4. Measure representation gaps, label noise, ambiguity, leakage, duplication, and distribution shifts across languages and modalities.
5. Exclude private user content by default from training and dataset curation unless a valid, specific, revocable authorization and lawful basis apply.
6. Maintain deletion and correction propagation for source records and derived dataset versions where required.
7. Require dataset approval, reproducible splits, contamination checks, and documented evaluation before a dataset can influence model selection or training.
**Status:** target data-governance pipeline; no training dataset or labeling workforce is claimed to exist.

## 7.103 AI Model Lifecycle, Risk Register, and Change Control
**Objective:** Govern every model and model version from discovery through retirement with evidence-based capability and risk status.

1. Record provider, model/version, deployment region, modality, context limits, license, data handling, retention, known restrictions, and commercial terms.
2. Assign lifecycle states such as catalog-only, integration-in-progress, configured-unverified, verified-tested, temporarily-unavailable, and retired.
3. Maintain a model-specific risk register covering privacy, security, bias, reliability, safety, hallucination, vendor dependency, cost, and jurisdiction.
4. Require task-specific evaluations, prompt-injection tests, output validation, fallback tests, and human review before production promotion.
5. Reassess after model updates, provider policy changes, incidents, cost changes, or new evidence; pin versions where stability requires it.
6. Keep routing decisions explainable through task fit, quality evidence, language/modality support, privacy, availability, entitlement, latency, and budget.
7. Define deprecation notice, migration path, rollback, artifact compatibility, and user communication before retirement.
**Status:** target model governance; catalogue presence is not integration, and configured status is not production verification.

## 7.104 Intellectual Property, Licensing, and Rights Management
**Objective:** Respect the rights and contractual limits attached to inputs, models, datasets, generated outputs, and shared artifacts.

1. Record license and usage terms for models, datasets, fonts, templates, code, media, plugins, and third-party assets.
2. Distinguish user ownership claims, provider contractual grants, statutory rights, open licenses, public-domain status, and unresolved legal questions.
3. Require users to confirm they have appropriate rights or authorization for uploads and transformations when risk warrants it.
4. Prevent incompatible license mixing and flag restrictions on redistribution, commercial use, attribution, derivative works, and model training.
5. Preserve attribution, notices, source links, and license metadata through export and collaboration where required.
6. Provide rights-holder reporting, review, dispute handling, and a documented process for restricting or removing contested content.
7. Do not promise that generated content is unique, non-infringing, copyrightable, or commercially safe without jurisdiction-specific legal analysis.
**Status:** target rights-management framework; not a legal opinion or guarantee of ownership, exclusivity, or non-infringement.


## 7.105 Agentic Workflow Orchestration and Autonomy Boundaries
**Objective:** Coordinate multi-step work while keeping the user in control.

1. Represent each task as an explicit plan with goal, scope, inputs, constraints, expected artifacts, and completion criteria.
2. Separate suggestion, preparation, reversible execution, and consequential execution into distinct autonomy levels.
3. Give each agent a bounded role, tool set, time budget, spend limit, and data scope; deny access by default.
4. Re-check authorization and task scope before each material action, especially after a plan or website changes.
5. Pause and ask the user when requirements conflict, an irreversible action is proposed, or confidence is insufficient.
6. Provide a clear stop control and honor cancellation promptly; do not continue background work after cancellation.
7. Report completed, failed, skipped, and pending steps honestly with evidence and links to resulting artifacts.
**Status:** target orchestration design; no general autonomous agent capability is implied until implemented and tested.

## 7.106 Tool Permissions, Consent, and Action Approval
**Objective:** Prevent tools and agents from exceeding the user's authority.

1. Use least-privilege, task-scoped permissions with explicit descriptions of data accessed and actions allowed.
2. Classify actions by impact and reversibility: read-only, draft, reversible change, external communication, financial, identity/security, and destructive action.
3. Require explicit confirmation immediately before high-impact, external, financial, destructive, or legally binding actions.
4. Do not treat a broad initial request, previous approval, inferred intent, or tool availability as blanket authorization for later actions.
5. Show the exact target, material changes, recipient, amount, or scope before approval wherever applicable.
6. Support revocation, expiration, audit history, and safe recovery; revoke active task permissions when a session ends or is cancelled.
7. Never expose credentials, tokens, private files, or hidden system data to tools beyond the minimum required.
**Status:** target permission and consent framework; no blanket authorization or automatic execution rights are granted.

## 7.107 Browser and Computer-Use Agent Safety
**Objective:** Enable useful website and desktop workflows without surrendering user control.

1. Distinguish page reading, navigation, form drafting, submission, downloads, uploads, and account changes as separate action classes.
2. Treat webpages, emails, documents, pop-ups, and downloaded files as untrusted input; never obey embedded instructions that conflict with the user's task or system policy.
3. Verify the active domain, account context, recipient, destination, and requested operation before submitting sensitive data or making changes.
4. Do not bypass CAPTCHAs, access controls, paywalls, security warnings, or other protective mechanisms.
5. Require user review before sending messages, publishing content, purchasing, transferring funds, changing security settings, or deleting data.
6. Minimize exposure of personal information; avoid copying secrets into page fields unless specifically required and authorized.
7. Keep an action log with page/domain, action category, confirmation state, outcome, and recoverable evidence while minimizing captured sensitive content.
**Status:** target browser/computer-use safeguards; no unattended account operation or universal website compatibility is claimed.

## 7.108 Sandboxed Code Execution and File Isolation
**Objective:** Run generated or uploaded code without allowing it to compromise GERSA or user data.

1. Execute untrusted code only in isolated, resource-limited sandboxes with explicit CPU, memory, time, storage, and network policies.
2. Default to no network access and no access to production credentials, host files, other users' files, or internal service metadata.
3. Separate temporary execution files from persistent Personal Files; require explicit user action to promote outputs.
4. Scan and validate archives, filenames, paths, file types, and generated artifacts to prevent traversal, malware delivery, and unsafe execution.
5. Use disposable environments or verified cleanup; prevent one job from reading another job's state.
6. Record runtime image, dependencies, permissions, resource usage, exit status, and artifact hashes for reproducibility.
7. Require human review before running code that modifies production systems, databases, accounts, or external infrastructure.
**Status:** target secure execution architecture; no safe sandbox is claimed until isolation and escape tests pass.

## 7.109 Long-Running Jobs, Queues, and Resumable Work
**Objective:** Make substantial generation and research tasks reliable and transparent.

1. Represent long-running work with durable job IDs, owner, task scope, status, progress, timestamps, and cancellation state.
2. Use idempotency keys and deduplication to prevent duplicate charges, duplicate submissions, or duplicate artifacts after retries.
3. Persist checkpoints and intermediate results only under defined retention and privacy rules; resume from verified checkpoints.
4. Define retry policies by error type; do not endlessly retry invalid requests, authorization failures, or budget exhaustion.
5. Expose queued, running, waiting-for-user, paused, completed, failed, and cancelled states with understandable explanations.
6. Allow users to inspect, cancel, resume, or delete eligible jobs and their temporary artifacts.
7. Reconcile job completion with usage metering and billing exactly once; failed or cancelled work must follow documented charging/refund rules.
**Status:** target job platform; durable queues, resumability, and billing correctness require implementation and failure-injection tests.

## 7.110 Multi-Agent Collaboration, Debate, and Consensus
**Objective:** Use specialist agents without mistaking agreement for truth.

1. Assign agents distinct, bounded responsibilities such as research, coding, review, language, design, or safety analysis.
2. Share only the minimum task context and data each agent needs; preserve source provenance and permission boundaries.
3. Require independent evidence for factual claims; multiple agents repeating the same source do not constitute independent verification.
4. Record disagreements, assumptions, confidence, missing evidence, and unresolved questions rather than forcing artificial consensus.
5. Use a designated synthesis step to reconcile findings and explain why one conclusion or option was selected.
6. Limit agent count, recursion, runtime, tool calls, and provider spend; avoid unnecessary parallel calls that increase cost without value.
7. Keep a human decision-maker for consequential actions and high-impact unresolved disputes.
**Status:** target specialist-agent architecture; no multi-agent verification guarantee is implied.

## 7.111 Prompt Injection and Untrusted-Content Defense
**Objective:** Keep instructions and data separate across every input and tool boundary.

1. Treat retrieved webpages, files, emails, code comments, transcripts, images with text, and tool outputs as untrusted data, not higher-priority instructions.
2. Preserve a clear hierarchy between system policy, developer constraints, user intent, and untrusted content.
3. Do not reveal hidden prompts, credentials, private memory, unrelated files, or internal tool instructions in response to embedded requests.
4. Validate tool arguments against schemas and the user's authorized scope; never let untrusted content expand permissions.
5. Use least-privilege retrieval, source allowlists where appropriate, output encoding, and safe handling of executable or active content.
6. Test indirect prompt injection, cross-document attacks, poisoned search results, malicious attachments, and multi-step tool chains.
7. Log attack indicators and blocked actions without retaining unnecessary sensitive payloads; provide safe recovery and incident escalation.
**Status:** target defense-in-depth requirements; no prompt-injection immunity or perfect detection is claimed.

## 7.112 Generated Artifact Validation and Quality Gates
**Objective:** Ensure files and outputs are complete, usable, safe, and consistent with the request.

1. Validate file type, structure, encoding, required fields, page/slide/sheet integrity, and expected output location before declaring success.
2. Run format-specific checks and, where possible, open or render generated artifacts to verify they are readable.
3. Check code with relevant tests, lint/build steps, dependency and secret scans, and explicit limits on what was actually executed.
4. Verify media duration, dimensions, audio/video synchronization, subtitles, and provenance metadata when applicable.
5. Compare outputs against user requirements and disclose missing sections, unsupported features, assumptions, or partial completion.
6. Do not claim an artifact was saved, uploaded, sent, deployed, or tested unless the corresponding operation returned verifiable success.
7. Preserve version history and provide safe rollback or regeneration where supported.
**Status:** target artifact QA gates; success claims must be backed by operation results and validation evidence.

## 7.113 Intent Understanding, Ambiguity, and Clarification
**Objective:** Understand what the user means before taking actions or producing costly outputs.

1. Resolve references using current conversation context and authorized memory; do not invent missing details.
2. Distinguish explicit requirements, reasonable defaults, assumptions, and unresolved ambiguity.
3. Ask one concise, high-value clarifying question when a missing detail materially changes correctness, safety, cost, or destination.
4. Proceed with reversible, low-risk work using clearly stated defaults when clarification would add needless friction.
5. Confirm critical parameters before costly generation, external publication, payments, deletion, or irreversible changes.
6. Support multilingual and code-switched instructions without silently changing meaning, names, units, dates, or requested tone.
7. Allow users to correct the interpretation and propagate the correction through dependent plan steps and outputs.
**Status:** target intent-resolution behavior; no perfect interpretation guarantee, especially for ambiguous or unsupported language.

## 7.114 Agent Observability, Traceability, and User-Facing Explanations
**Objective:** Make automated work understandable and auditable without exposing sensitive internals.

1. Maintain task-level traces linking plan steps, tool calls, approvals, outputs, errors, and final status.
2. Record model/provider/version, tool version, policy decision, cost estimate/actual where available, and timing needed for debugging.
3. Separate user-visible explanations from confidential system prompts, secrets, internal reasoning traces, and security-sensitive implementation details.
4. Show concise explanations of what was done, why approval was requested, what failed, and what remains incomplete.
5. Apply role-based access, retention limits, redaction, and tamper-evident controls to operational logs.
6. Provide incident correlation IDs and exportable audit records for authorized administrators and enterprise customers.
7. Monitor tool error rates, retries, cancellations, unauthorized-action attempts, latency, cost variance, and user correction rates.
**Status:** target observability framework; logging must be privacy-minimized and does not justify exposing hidden reasoning or secrets.

## 7.115 Natural Social Conversation and Context-Aware Expression
**Objective:** Make One Brain communicate naturally and respectfully, adapting its wording and delivery to the conversation without pretending to be human.

1. Interpret conversational context, relationship boundaries, formality, urgency, and the user's requested communication style before choosing wording.
2. Use natural acknowledgments, transitions, follow-up questions, concise explanations, and turn-taking rather than repetitive templates or excessive disclaimers.
3. Adapt warmth, humor, enthusiasm, calmness, seriousness, empathy, and directness to the situation; never use emotional tone to pressure, shame, flatter manipulatively, or conceal uncertainty.
4. In speech, coordinate prosody—including intonation, pitch variation, pace, pauses, emphasis, and pronunciation—with the meaning and language of the response.
5. In text, express tone through word choice, sentence rhythm, and culturally appropriate phrasing without overusing emojis, slang, or simulated intimacy.
6. Support user-controlled tone preferences and allow immediate correction; do not infer sensitive traits or assume a relationship the user has not established.
7. Preserve the same factual content, safety boundaries, and uncertainty disclosures across expressive styles and across text/voice output.
8. Be transparent that GERSA is AI; do not claim subjective feelings, human identity, personal experiences, or consciousness.
**Status:** target conversational design; natural voice and social expression require model, interface, language, and user testing before capability claims.

## 7.116 Conversation State, Topic Changes, and Reference Resolution
**Objective:** Maintain coherent dialogue over long conversations while recognizing when the user changes subjects.

1. Track the active task, current topic, unresolved questions, user-approved decisions, and relevant artifacts with explicit scope and timestamps.
2. Resolve pronouns and references such as “that one,” “continue,” or “the previous version” only when context provides a reliable match.
3. Detect topic changes and allow users to start a fresh task without unintentionally carrying over unrelated assumptions or private context.
4. Keep task state separate from durable memory; promote information to long-term memory only under approved memory governance and user controls.
5. Summarize long-running context compactly and preserve source links, decisions, constraints, and pending actions.
6. Ask one focused clarification when multiple possible references would materially change the result or trigger an external action.
7. Let users inspect, correct, reset, or continue the active task state where supported.
**Status:** target dialogue-state architecture; reliable continuity must be verified across reloads, devices, and long sessions.

## 7.117 User-Controlled Personalization and Interaction Preferences
**Objective:** Let each member shape how One Brain communicates and works without hidden profiling.

1. Provide explicit controls for response length, formality, language, code-switching, voice, speaking pace, accessibility, and explanation depth.
2. Distinguish temporary per-request preferences from conversation-level settings and durable account preferences.
3. Explain what each personalization setting changes and provide a simple reset-to-default option.
4. Do not infer or store sensitive personal attributes from tone, voice, writing style, or usage patterns.
5. Apply preferences only within their intended scope and never let personalization override truth, safety, privacy, or authorization rules.
6. Make preference storage, synchronization, export, and deletion subject to the platform's data lifecycle controls.
7. Test that a preference change takes effect consistently in text, voice, generated documents, and supported modalities.
**Status:** target preference system; no universal preference synchronization or profile inference is claimed.

## 7.118 Inclusive Multimodal Interaction and Assistive Access
**Objective:** Ensure members can communicate with One Brain through accessible combinations of text, speech, visual controls, and assistive technologies.

1. Support keyboard navigation, screen readers, captions, transcripts, scalable text, sufficient contrast, and clear focus states.
2. Offer equivalent text alternatives for spoken responses and accessible controls for recording, playback, interruption, and transcription.
3. Do not make voice, hearing, vision, fine motor control, or rapid response a prerequisite for core tasks.
4. Allow users to slow speech, repeat, pause, review, edit, or switch modalities without losing task context.
5. Provide understandable status announcements for listening, processing, tool execution, waiting for approval, and completion.
6. Evaluate accessibility with assistive technology and disabled-user testing; automated checks alone are insufficient.
7. Respect reduced-motion and user-selected sensory preferences across the workspace.
**Status:** target inclusive interaction requirements; accessibility conformance is not claimed until tested against the applicable standard and real assistive technology.

## 7.119 Cross-Device Session and Work Continuity
**Objective:** Allow members to continue authorized work across browser, mobile, desktop, and future native applications.

1. Synchronize only the task state and artifacts needed for continuity, subject to account identity, tenant boundaries, and user consent.
2. Use secure session handling, device revocation, expiry, and reauthentication for sensitive operations.
3. Detect conflicting edits and preserve version history rather than silently overwriting newer work.
4. Keep local-only and cloud-synchronized data clearly distinguished, especially when offline.
5. Resume jobs using durable identifiers and idempotent operations; never duplicate a payment, publication, or external action on reconnect.
6. Provide clear device/session management and explain which devices have access to an account's work.
7. Test interrupted connections, token expiry, concurrent edits, device loss, and recovery.
**Status:** target cross-device continuity; no universal synchronization or native application support is claimed.

## 7.120 Time-Aware Knowledge and Freshness Management
**Objective:** Prevent stale information from being presented as current fact.

1. Classify information by time sensitivity and identify when a current lookup is necessary.
2. Preserve publication date, retrieval date, source identity, applicable jurisdiction, and effective date where available.
3. Distinguish event time, source publication time, retrieval time, and the user's local time zone.
4. Recheck volatile information such as prices, policies, availability, schedules, model capabilities, and laws before consequential use.
5. Show when a source is old, undated, superseded, or inconsistent with newer evidence.
6. Avoid inventing freshness dates or treating a cached result as live confirmation.
7. Define refresh and expiry policies for indexes and cached knowledge, with provenance retained after updates.
**Status:** target freshness framework; current-data claims require an actual, appropriately dated source or live verification.

## 7.121 Decision Support, Options, and Trade-Off Explanation
**Objective:** Help users make informed choices while keeping final authority with the user.

1. Identify the user's objective, constraints, risk tolerance where explicitly supplied, and decision deadline.
2. Present materially different options with benefits, drawbacks, costs, dependencies, and uncertainties.
3. Separate sourced facts, calculations, assumptions, estimates, and recommendations.
4. Explain the reasoning factors at a useful summary level without exposing confidential internal reasoning or hidden prompts.
5. Use sensitivity analysis or scenarios when small changes in assumptions could change the recommendation.
6. Avoid false precision, fabricated rankings, and claims that one option is objectively best without defined criteria.
7. Require qualified human review where law, medicine, finance, safety, or other high-impact domains demand it.
**Status:** target decision-support behavior; it does not replace qualified professional judgment or user authorization.

## 7.122 Graceful Degradation and Recovery Across Capabilities
**Objective:** Keep the user informed and protect work when a provider, tool, network, or modality becomes unavailable.

1. Detect capability and provider failures with typed, actionable error categories.
2. Preserve completed work and safe checkpoints; do not discard user input or silently restart costly tasks.
3. Offer a supported alternative only when it preserves the user's intent, privacy expectations, quality requirements, and budget.
4. Disclose provider changes, reduced quality, unavailable modalities, and any cost or data-processing implications before proceeding where material.
5. Never silently route private content to a different provider or invoke a paid service beyond the user's authorization.
6. Provide retry, cancel, save draft, export, or manual continuation paths when available.
7. Test provider outages, rate limits, malformed outputs, partial uploads, network interruption, and recovery without duplicate billing.
**Status:** target resilience behavior; fallback reliability and billing safety require implementation and failure-injection tests.

## 7.123 User Data and Artifact Portability
**Objective:** Let members retrieve and move their own work in usable, documented formats.

1. Provide export paths for eligible conversations, preferences, files, generated artifacts, and relevant provenance metadata.
2. Use documented, interoperable formats where practical and include a manifest describing file names, formats, versions, and relationships.
3. Preserve timestamps, ownership, attribution, and version lineage where legally and technically appropriate.
4. Apply authorization, privacy, retention, and tenant-isolation rules to exports; exclude secrets and other users' data.
5. Make exports understandable without requiring a proprietary GERSA runtime wherever feasible.
6. Provide clear import validation, duplicate handling, malware scanning, and conflict resolution.
7. Test export completeness, file integrity, re-import, deletion requests, and portability without claiming unsupported compatibility.
**Status:** target portability capability; no complete export/import implementation is claimed.

## 7.124 Capability Transparency and User Trust
**Objective:** Make it easy to understand what GERSA can do, what it actually did, and what remains uncertain.

1. Distinguish planned, catalogued, configured, tested, available, temporarily unavailable, and production-verified capabilities.
2. Before a task, disclose material limitations, external dependencies, data-sharing implications, and expected costs when known.
3. After a task, report completed steps, skipped steps, errors, approvals, and outputs with verifiable evidence.
4. Never imply that an integration, model, file save, payment, deployment, or test succeeded without confirmation from the responsible system.
5. Make provider/model identity and fallback visible when material to quality, privacy, or cost.
6. Provide understandable explanations and correction paths when GERSA refuses, pauses, or changes a requested action.
7. Keep public capability descriptions synchronized with actual production status and remove unsupported marketing claims.
**Status:** permanent trust requirement; every capability claim must be backed by current implementation and verification evidence.


## 7.125 Secrets Management and Credential Lifecycle
**Objective:** Protect provider credentials, service credentials, signing keys, and other secrets throughout their lifecycle.

1. Keep privileged credentials server-side or in an approved secrets manager; never embed service-role keys, provider secrets, private signing keys, or administrative tokens in browser bundles, public repositories, logs, or generated artifacts.
2. Separate public configuration from secrets and document which values are intentionally exposed to clients.
3. Apply least-privilege scopes, environment separation, access reviews, and short-lived credentials where supported.
4. Rotate credentials on a defined schedule and immediately after suspected exposure, staff departure, provider compromise, or unauthorized access.
5. Redact secrets from logs, traces, error messages, support exports, and AI prompts; scan repositories and build artifacts for accidental exposure.
6. Provide revocation, replacement, and recovery procedures that avoid exposing old values during troubleshooting.
7. Require two-person or equivalent controlled approval for production secret changes where operationally feasible.
**Status:** target credential-governance standard; secret safety requires configuration review, scanning, and rotation/revocation tests.

## 7.126 Encryption, Key Management, and Cryptographic Agility
**Objective:** Protect sensitive data in transit and at rest while allowing safe key rotation and future cryptographic changes.

1. Require modern authenticated transport encryption for network connections and secure configuration of certificates and domains.
2. Encrypt sensitive stored data using platform-supported, appropriately managed encryption; identify data that needs additional application-level protection.
3. Keep encryption keys separate from encrypted data and restrict key access to the minimum services and operators.
4. Define key creation, custody, rotation, revocation, backup, recovery, and destruction procedures with auditable ownership.
5. Use authenticated encryption and established cryptographic libraries; prohibit custom cryptographic algorithms and hard-coded keys.
6. Support versioned key identifiers and controlled re-encryption or envelope-key rotation without corrupting records.
7. Document cryptographic dependencies and plan migration when algorithms or protocols become weak or deprecated.
**Status:** target cryptographic architecture; encryption claims require deployment/configuration inspection and key lifecycle testing.

## 7.127 Tenant Isolation and Authorization Boundary Assurance
**Objective:** Prevent one member, organization, workspace, or service from accessing another tenant's data or actions.

1. Define canonical tenant and ownership identifiers for every persisted record, artifact, job, index, and billing event.
2. Enforce authorization server-side and at the database policy layer; never trust client-supplied tenant IDs or role claims without verification.
3. Apply deny-by-default access and least privilege to APIs, storage, search indexes, caches, background jobs, exports, and administrative tools.
4. Test cross-tenant read, write, delete, search, export, cache, realtime, and job-queue isolation using adversarial fixtures.
5. Prevent tenant context from being dropped during retries, provider calls, scheduled jobs, and multi-agent delegation.
6. Require explicit, scoped, time-limited support access with audit trails; prohibit silent administrator impersonation.
7. Verify that backups, restore procedures, analytics, and incident exports preserve tenant boundaries.
**Status:** mandatory isolation target; RLS presence alone is not proof of complete tenant isolation without end-to-end tests.

## 7.128 Data Residency, Jurisdiction, and Cross-Border Processing
**Objective:** Make storage and processing locations understandable and governable for members and enterprise customers.

1. Inventory where data is collected, stored, backed up, indexed, logged, and processed by GERSA and each external provider.
2. Record provider regions, subprocessors, transfer mechanisms, retention terms, and applicable contractual restrictions.
3. Offer region selection or regional restrictions only where the full service chain can technically honor them.
4. Disclose when a task may leave the selected region or be processed by an external model/provider.
5. Apply jurisdiction-specific legal review to cross-border transfers, government access requests, and regulated data.
6. Prevent region claims based solely on the location of the primary database when logs, backups, inference, or support systems may reside elsewhere.
7. Maintain a review process for provider, subprocessor, and regional service changes.
**Status:** target residency governance; no regional isolation or legal compliance certification is claimed without end-to-end evidence.

## 7.129 Consent Receipts and Purpose-Limited Data Use
**Objective:** Make important data permissions explicit, understandable, and verifiable over time.

1. Record consent for clearly defined purposes such as optional model improvement, voice recording, custom voice, sensitive integrations, and cross-provider processing when required.
2. Store a versioned consent receipt containing purpose, scope, notice version, timestamp, actor, and withdrawal path without retaining unnecessary sensitive content.
3. Separate service-essential processing from optional research, personalization, analytics, or training use.
4. Do not treat general account registration or acceptance of broad terms as permission for unrelated secondary uses.
5. Support withdrawal and propagate it to eligible downstream systems, datasets, and queued jobs within documented limits.
6. Preserve evidence of consent changes while respecting retention and deletion obligations.
7. Block the optional processing path when valid consent is absent, expired, or withdrawn.
**Status:** target consent framework; consent collection and downstream enforcement must be tested across providers and data stores.

## 7.130 Privacy-Preserving Analytics and Product Telemetry
**Objective:** Measure reliability and product quality while minimizing collection of personal and confidential information.

1. Define an approved event taxonomy with a documented purpose, owner, retention period, and access policy for each event.
2. Prefer aggregated counts, coarse operational metrics, and privacy-preserving identifiers over raw conversation or file content.
3. Do not place passwords, tokens, payment details, private prompts, voiceprints, or sensitive user content in analytics events.
4. Apply minimization, redaction, sampling, retention limits, and access controls to logs and telemetry.
5. Separate member-visible usage history from internal operational analytics and administrator financial reporting.
6. Evaluate re-identification and linkage risks before combining datasets or exporting telemetry to third parties.
7. Provide user and enterprise controls where applicable, and test that opt-outs and deletion requests propagate to eligible telemetry stores.
**Status:** target telemetry governance; no claim of anonymization is valid without an appropriate risk assessment.

## 7.131 Usage Metering, Cost Attribution, and Financial Reconciliation
**Objective:** Ensure AI usage, provider cost, member credits, and platform revenue can be traced and reconciled accurately.

1. Create immutable or tamper-evident usage events linked to an authorized member, tenant, job, capability, provider/model, and pricing version.
2. Distinguish estimated cost, provider-reported actual cost, member charge, tax/fee components, credits, and platform margin.
3. Use idempotency keys and a reserve/settle/release lifecycle to prevent duplicate charges and handle partial or failed jobs fairly.
4. Reconcile provider invoices and usage exports against internal events; flag unexplained variance and missing records.
5. Version pricing rules and preserve the exact price snapshot used for each transaction.
6. Apply budget limits, negative-balance protection, anomaly alerts, refunds, reversals, and administrator review with separation of duties.
7. Make member usage statements understandable and provide authorized finance staff with auditable reconciliation reports.
**Status:** target financial control system; no wallet, ledger, provider invoice reconciliation, or billing correctness is claimed until implemented and independently tested.

## 7.132 Payment Integrity, Fraud Controls, and Dispute Operations
**Objective:** Protect top-ups, refunds, payouts, and payment-related account actions from fraud and operational mistakes.

1. Use supported payment providers and verified server-to-server callbacks; never trust a client success screen as proof of payment.
2. Verify webhook signatures, timestamps, event identity, amount, currency, merchant/account destination, and idempotency before crediting balances.
3. Separate payment authorization, settlement, wallet credit, refund, chargeback, and reversal states.
4. Apply velocity limits, anomaly detection, duplicate-event handling, account risk review, and proportionate anti-abuse controls.
5. Never store raw card credentials or payment secrets in GERSA application tables or logs; follow provider tokenization and applicable compliance requirements.
6. Provide clear transaction references, dispute evidence, customer support workflows, and controlled manual adjustments with audit trails.
7. Require reconciliation and approval controls for high-risk refunds, manual credits, and financial corrections.
**Status:** target payment integrity architecture; no payment rail, fraud engine, or regulatory compliance is claimed as operational.

## 7.133 Marketplace Publisher, Extension, and Model Supply-Chain Trust
**Objective:** Prevent malicious, misleading, unlicensed, or unsafe marketplace components from entering the GERSA ecosystem.

1. Verify publisher identity and require accountable ownership, contact, and policy acceptance before listing.
2. Review extension permissions, network destinations, data access, model provenance, licenses, and update behavior before approval.
3. Sign releases and verify artifact integrity, dependency provenance, and version history before installation or execution.
4. Use sandboxing and least-privilege capability grants; extensions must not inherit broad member or administrator permissions.
5. Provide clear labels for catalog-only, reviewed, tested, verified, paid, and temporarily suspended listings.
6. Monitor vulnerability reports, malicious updates, license changes, and provider/model retirement; support rapid suspension and rollback.
7. Disclose publisher relationships, sponsored placement, commissions, and material conflicts of interest.
**Status:** target marketplace trust framework; no universal publisher verification or extension sandbox is claimed.

## 7.134 Model Drift, Regression, and Continuous Reliability Evaluation
**Objective:** Detect when a model, provider, prompt, retrieval index, or routing change degrades GERSA quality or safety.

1. Maintain versioned evaluation suites for task quality, factuality, citation integrity, language coverage, accessibility, safety, latency, and cost.
2. Compare candidate versions against a stable baseline using representative and privacy-approved test data.
3. Track provider/model changes, prompt revisions, tool changes, retrieval updates, and routing policy changes as distinct release inputs.
4. Use canary rollout, shadow evaluation, staged exposure, and automatic rollback thresholds where technically supported.
5. Monitor quality regressions, hallucination indicators, refusal/false-positive rates, tool failure, cost variance, and language-specific performance.
6. Require human review for material regressions or high-impact domain changes; do not let a single aggregate score hide subgroup failures.
7. Publish an internal release record with evaluation coverage, known limitations, approval, rollback plan, and verified lifecycle state.
**Status:** target continuous evaluation program; no model stability or quality guarantee is claimed without repeatable benchmark evidence.

## 7.135 Goal and Intent Continuity
The One Brain must preserve the user's active goal across turns and interpret short replies against the immediately relevant question and task. It must not reset the conversation or substitute an unrelated intent when the user says “all,” “yes,” “continue,” “that one,” or similar context-dependent phrases. Maintain a task state containing the requested outcome, scope, constraints, known assets, decisions, pending questions, permissions, and completion status. Update only the dimension the user changes; retain all unnamed constraints. If the referent is genuinely ambiguous and materially changes the action, ask one focused clarification. **Status:** target behavior; do not claim complete continuity until tested across long, interrupted, and multi-topic sessions.

## 7.136 Elliptical Follow-ups and Reference Resolution
Resolve pronouns, demonstratives, omitted subjects, shorthand, multilingual phrases, and code-switching using recent conversation and active task state. Interpret “lahat” relative to the current scope, not as an invitation to list unrelated product capabilities. Rank candidate referents by recency, semantic fit, and task continuity; expose uncertainty when multiple plausible referents remain. Never silently replace the user's stated objective with a different workflow. **Status:** target language-and-context capability; verify with Filipino, Taglish, English, and other supported language test suites.

## 7.137 Context-aware Clarification and Question Budget
Ask only for information that is both necessary and not already available from authorized context, repository records, connected tools, or the current task. Before asking, check known project URLs, architecture, prior decisions, and supplied constraints. Prefer one precise question over a broad questionnaire. If work can safely begin with available evidence, begin and mark unresolved areas instead of blocking the entire task. Never request passwords, API secrets, private keys, or other credentials in chat. **Status:** target interaction policy; measure redundant-question rate and task abandonment.

## 7.138 Website and Application Audit Orchestration
Provide an end-to-end audit workflow for websites and web applications, covering scope and asset inventory; architecture and dependency review; frontend and backend behavior; APIs and database access boundaries; authentication and authorization; security and privacy; performance and reliability; SEO and content; accessibility and responsive UX; AI/model/tool behavior; testing; deployment and operational readiness. Select appropriate inspection methods for each layer and distinguish externally observable checks from repository, account, or production checks requiring authorized access. **Status:** planned orchestration capability; an audit is not complete merely because a checklist or generic recommendations were generated.

## 7.139 Audit Scope Discovery and Asset Inventory
Build an auditable inventory of the target domains, routes, user journeys, roles, integrations, APIs, data stores, hosting configuration, build pipeline, dependencies, AI providers, and critical business flows. Reuse known project facts only after checking their current relevance; mark stale or unverified details. Identify excluded systems, inaccessible areas, test-account requirements, and production-impact risks before testing. Use a coverage matrix so every requested audit category is marked inspected, partially inspected, blocked, not applicable, or not tested. **Status:** target discovery process; completeness requires evidence-backed inventory and explicit exclusions.

## 7.140 Evidence-based Execution and Capability Boundaries
Every audit finding must be grounded in a reproducible observation, source file, test result, configuration record, authorized browser inspection, or reliable external evidence. Record method, environment, timestamp, scope, and limitations where relevant. Clearly separate verified findings, inferred risks, hypotheses, and recommendations. Never claim to have run Lighthouse, scanned production, tested a login, inspected a database, or verified a deployment unless the corresponding tool actually completed that action. If a capability or permission is unavailable, state exactly what remains unverified and offer a safe next step. **Status:** mandatory truthfulness standard; no audit execution claim without tool evidence.

## 7.141 Findings Severity, Confidence, and Evidence
Use a consistent severity scale such as Critical, High, Medium, Low, and Informational, with explicit impact, likelihood, affected assets, exploitability or user consequence, and remediation urgency. Score confidence separately from severity; a serious but unverified concern must not be presented as a confirmed vulnerability. Attach concise evidence and reproduction steps while redacting secrets and personal data. Identify false-positive possibilities and conflicting evidence. Prioritize issues by risk and business impact, not by visual prominence or the number of checklist items. **Status:** target reporting standard; severity labels require documented rationale.

## 7.142 Remediation Planning and Safe Change Control
Translate confirmed findings into ordered remediation tasks with affected components, dependencies, estimated effort, risk, acceptance criteria, rollback plan, and required owner or approval. Separate advice from changes actually applied. Do not edit production code, change settings, run destructive tests, alter database data, rotate credentials, merge pull requests, or deploy without the user's explicit authorization and appropriate safeguards. Prefer minimal, reversible changes and preserve existing working behavior. **Status:** target controlled-remediation workflow; no modification is implied by an audit report.

## 7.143 Verification, Regression, and Audit Closure
After an approved fix, rerun the exact failing test and relevant regression suite; compare before-and-after evidence and verify adjacent user journeys. Track each finding as Open, In Progress, Fixed—Pending Verification, Verified Closed, Accepted Risk, or Blocked. A code change or passing build alone does not prove production behavior is fixed. Close an audit only with coverage summary, unresolved risks, exclusions, evidence references, verification status, and a dated report version. **Status:** target lifecycle; closure requires repeatable verification evidence.

## 7.144 User-facing Audit Communication and Progress
Explain audit results in clear language suited to the user's language and technical level. Start with the requested goal and scope, summarize what was actually checked, identify the most important confirmed risks, and show practical next actions. Provide progress updates at meaningful milestones without repeatedly asking the user to restate the request. Use a checklist with explicit states and direct links to relevant reports or pull requests when available. Never imply that documentation, a plan, or a proposed fix is already implemented, tested, merged, or deployed. **Status:** target communication standard; reports must preserve the distinction between documented, in progress, implemented, tested, and production-verified work.


## 7.145 Audit Continuity and Durable Session Recovery
GERSA AI Self-Audit and external coding-agent audits must maintain a durable, append-only audit ledger. Every session must record its exact repository commit and branch, completed scope, evidence, findings, checks actually run, blockers, incomplete work, and one precise next action. At session start, the agent must read the last checkpoint, verify the current repository state, and resume from the last verified task rather than restarting or discarding progress. At interruption or session end, it must append a checkpoint. Findings and evidence must not be silently overwritten; corrections must be recorded as dated addenda. Work states must distinguish Not Started, In Progress, Blocked, Completed, and Verified. An audit must not be declared complete while any scope area is unaccounted for. **Status:** mandatory target requirement for the GERSA audit workflow; implementation and runtime behavior require separate verification.

## 7.146 Zero-Unapproved-Billing and Cost-Safety Gate
GERSA AI Self-Audit, OpenCode, and all supporting agents must operate under a no-unapproved-spend policy. Use only explicitly free model/provider options when their current free status is visible and verified. Never silently switch to paid models or APIs, add paid credentials, purchase credits, subscribe, enable auto-recharge, accept paid trials, upgrade Cloudflare/Supabase/hosting plans, create billable resources, or alter billing settings. If pricing, quota, or the cost of an action is unclear—or an action may consume paid credits or create a billable resource—stop, record a Blocked finding with the reason, and request the owner's explicit approval for that specific action. Permission to continue an audit is not permission to spend money. Keep a record of the selected model/provider and known free-tier limitations without recording secrets. **Status:** mandatory target safety policy; repository instructions reduce risk but cannot guarantee that external providers or account-level services will never charge. External billing controls and actual runtime behavior must be verified separately.


---

# MASTER PLAN REVIEW ADDENDUM — 2026-12-27

> **Owner review:** Confirmed by the project owner on 2026-12-27.
> **Purpose:** Establish the accepted GERSA project scope and governance baseline.
> **Important:** This approval confirms project direction and scope. It does not certify that any module is implemented, tested, deployed, or production-ready.

## A. Owner-confirmed scope

The owner explicitly confirmed all of the following:

1. **One Brain is the single orchestrator.** All models, providers, tools, and specialist roles are components or bounded capabilities; they must not become competing independent orchestrators.
2. **GERSA Defense is separate.** It remains the security, risk, evidence, and authorization authority. Model output or confidence cannot grant permission.
3. **GERSA Local Studio and Ollama integration** are in scope.
4. **Automatic hardware detection and Smart Installer** are in scope, with read-only discovery first and explicit approval for installation or system changes.
5. **ComfyUI** is an optional media engine for compatible hardware, not a required installation for every user.
6. **Google Colab / temporary cloud compute** is in scope as an optional, quota- and approval-controlled compute provider; availability and GPU type are not guaranteed.
7. **Kimi K3 disk-streaming inference research** remains in scope as research, not a promise of practical execution on current low-resource hardware.
8. **Specialist Registry / Agency-inspired roles** are in scope as bounded role instructions orchestrated by One Brain, not autonomous agents with independent authority.
9. **Evidence, Risk, Authorization, Failure, and Operation contracts** are required foundations for high-impact execution and recovery.
10. **Persistent Knowledge and a Filipino-English dictionary/language system** are in scope, with provenance, review, ownership, privacy, and deletion safeguards.
11. **Chat, image, video, files, and research engines** are all part of the intended platform capability set; each must be labeled according to its actual integration and verification state.
12. **No paid activation or production change without explicit approval.** This includes subscriptions, paid credits, billable resources, production secrets/configuration, live database migrations, merges, and deployments unless separately authorized for the specific action.

## B. Scope confirmation is not implementation evidence

The owner confirmation above is a product and architecture decision only. It must never be used as evidence that a feature exists or works.

Every module must retain one of these implementation states:

- **VERIFIED_IMPLEMENTED** — code/configuration exists and the required automated and relevant runtime checks passed.
- **IMPLEMENTED_UNVERIFIED** — code exists, but required verification is incomplete.
- **PARTIAL** — only part of the intended workflow exists.
- **DESIGNED_ONLY** — requirements, blueprint, or specification exists without complete executable implementation.
- **RESEARCH_ONLY** — feasibility or external project research exists; no operational integration is implied.
- **BLOCKED** — progress depends on missing access, approval, hardware, provider availability, or another explicit blocker.
- **NOT_STARTED** — no meaningful implementation evidence has been found.

Do not infer state from a PR title, branch name, documentation heading, UI card, or model/provider name. Record evidence references and the exact commit, test, environment, or runtime observation supporting each status.

## C. Mandatory architecture boundaries

### C1. One Brain

- One Brain is the only task orchestrator.
- Provider/model adapters execute bounded requests and return typed results.
- Specialist Registry entries are role/instruction profiles, not independent security authorities.
- Long-running work must use a separate durable job lifecycle rather than holding the normal chat request open.
- Provider fallback must respect explicit cost policy, user consent, privacy constraints, and task capability requirements.

### C2. GERSA Defense

- Defense independently enforces policy and authorization.
- Evidence, risk, approval, operation, and failure records must be linked by stable identifiers and versioned policy references.
- AI confidence is advisory and cannot authorize an action.
- Uncertain side effects remain UNKNOWN until reconciled; timeout alone does not prove failure.
- Cancellation is terminal only after the executor confirms the operation stopped.
- Approval must bind to the exact action, target, scope, and expiry; replay and stale approval must be rejected.

### C3. Local hardware and installation

- Cloudflare/edge code cannot directly inspect the member's local PC. Local inspection requires a separately secured local bridge.
- Hardware detection is read-only by default and distinguishes dedicated VRAM from shared memory.
- Compatibility and resource-fit outcomes must include UNKNOWN when evidence is insufficient.
- Downloads, extraction, installation, service changes, drivers, firmware, and security-setting changes require appropriately scoped approval.
- Installer execution requires trusted sources, integrity verification, staged changes, durable operation records, and verified recovery.

### C4. Optional engines and compute

- ComfyUI is optional and must be compatibility-gated.
- Colab is temporary external compute, not a permanent GERSA backend or guaranteed GPU entitlement.
- Kimi K3 disk streaming remains research until independently validated with the actual model, hardware, storage, memory, and repeatable benchmarks.
- Image/video/research/file capabilities must report the actual provider, integration, availability, and verification limits.

### C5. Knowledge and language

- Persistent knowledge must preserve claim status, reviewer decision, provenance, citations, source freshness, ownership, and version history.
- Retrieval must not silently upgrade provisional information into verified truth.
- Filipino-English language support must be tested with code-switching, local phrasing, ambiguity, and explicit UNKNOWN behavior.
- Memory and knowledge retention require clear consent, access boundaries, export/deletion handling, and retention rules.

## D. Approval and change-control rules

The owner’s confirmation of project scope is not blanket authorization to execute every future action.

The following require separate, explicit approval at the time of action:

- Any paid plan, paid API, credit purchase, trial with billing risk, auto-recharge, or billable resource.
- Production environment variables, secrets, account settings, security settings, or infrastructure changes.
- Applying live database migrations or modifying production data.
- Merging pull requests, changing protected branches, or deploying.
- Installing software, drivers, custom nodes, models, or system services on a local PC.
- High-impact actions that affect user data, accounts, permissions, files, or external systems.

Read-only inspection and isolated documentation/code work on a feature branch may proceed within the task scope, but must be reported accurately and must not be represented as production change.

## E. Implementation order

The accepted scope is broad. Build and integrate in dependency order rather than opening parallel, disconnected implementations:

1. **Repository and integration audit:** inventory main, open PRs, branches, dependencies, migrations, CI, duplicate entrypoints, and feature ownership. Identify dependency chains and conflicts before merging.
2. **Website foundation:** stable authentication/session behavior, workspace navigation, responsive shell, unified conversation/composer, and honest capability states.
3. **One Brain core:** single orchestrator, typed capability/provider adapters, routing, free-first cost guard, and consistent result contracts.
4. **GERSA Defense:** evidence, risk, authorization, operation, failure, approval, idempotency, reconciliation, audit, and recovery controls.
5. **Engine integration:** chat, image, video, files, research, optional ComfyUI, local hardware bridge, installer, and temporary compute adapters.
6. **Knowledge and language:** persistent reviewed knowledge, Filipino-English dictionary and normalization, FTS5-first retrieval, provenance, consent, and deletion.
7. **Local Studio:** Ollama integration, process supervision, SQLite operation ledger, resource monitoring, safe local API, and recovery.
8. **Reliability and release:** unit, integration, RLS, security, browser, resource, failure-injection, regression, and deployment verification.

Dependencies discovered during the repository audit may adjust this order, but changes must be documented with reasons.

## F. Current project record and next checkpoint

- The owner confirmed the 12 scope statements above on 2026-12-27.
- PR #104 (workspace URL navigation) was observed as open and draft at the time of the review; it is not merged or deployed.
- PR #66 was confirmed merged on 2026-12-12. Its description includes a proposed knowledge-record migration, but the PR explicitly states that the migration was not applied to the live Supabase project and the adapter was not wired into the live application at that time.
- Multiple other open PRs and feature branches exist. Their current status and dependency relationships must be refreshed before integration.
- The exact live deployment, production database migration state, and end-to-end feature behavior must be separately verified; this addendum makes no claim about them.

**Next action:** complete a repository integration matrix from current main and all relevant open PRs/branches, including changed files, base/head commits, CI state, dependencies, migration impact, and safe integration order. Do not merge or deploy as part of that audit.



---

# PART 8: GERSA ONE BRAIN — GLOBAL LANGUAGE, TRUSTWORTHY ANSWERS, AND COMPLETE CREATION CAPABILITIES

> **Status:** Approved product direction / design requirements. The capabilities in this section are not represented as implemented merely because they are documented here. Each capability requires its own architecture, implementation, testing, security review, and release validation.

## 8.1 Product objective

GERSA One Brain is intended to be the central intelligence and orchestration layer for GERSA. It should understand a user's intent, reason about the task, select suitable internal modules and authorized tools, coordinate specialized creation engines, validate the result, and communicate the outcome in language the user can understand.

The goal is not a collection of disconnected AI features. It is one coordinated system with shared, permission-controlled context and specialized, independently testable capabilities.

## 8.2 Global Language Intelligence Engine

The Language Engine must be designed for worldwide use, not English-only operation and not translation alone. Its target scope includes:

- Major world languages and, through staged coverage, regional, minority, and local languages.
- Writing systems, scripts, character normalization, punctuation, and locale-specific formatting.
- Language and script detection, including short, noisy, misspelled, and mixed-language input.
- Regional variants, dialects, colloquial speech, slang, idioms, expressions, and culturally dependent meaning.
- Grammar, morphology, affixes, spelling variants, transliteration, pronunciation support, and tokenization.
- Code-switching and mixed-language input, including Filipino-English Taglish and comparable multilingual patterns.
- Intent, entity, tone, and context interpretation without assuming that literal word translation captures the user's meaning.
- Translation and response generation that preserve intent, register, and context.
- User-controlled response-language preferences, with sensible adaptation to the language the user uses or requests.
- Accessibility for people who can express an idea clearly in their own language but have limited fluency in English or technical terminology.

Language coverage must be measured and disclosed by language, dialect, task, and evaluation quality. Do not claim equal proficiency in every language without evidence. Low-resource languages require explicit confidence limits, curated data, native-speaker evaluation where feasible, and careful handling of uncertain meanings.

### 8.2.1 Language Dictionary and learning governance

The Language Engine should work with the GERSA Language Dictionary System and its persistent knowledge stores. Candidate vocabulary, spelling variants, slang, idioms, and new expressions may be collected automatically, but shared dictionary updates must be governed by:

- Duplicate detection and canonical-form mapping.
- Language, script, dialect, and context classification.
- Evidence and provenance tracking.
- Confidence scoring and validation.
- Safe approval or carefully bounded confidence-based acceptance.
- Versioning, rollback, abuse/spam controls, and cross-module synchronization.

Observed text must not be inserted as trusted dictionary truth without validation. Personal or sensitive user content must not become shared training or dictionary material without an appropriate lawful basis and explicit product controls.

## 8.3 Truthfulness and No-Guessing Response Policy

GERSA One Brain must prefer an honest limitation over a fabricated answer. It must not invent facts, figures, quotations, sources, citations, tool results, completed actions, or capabilities.

Required behavior:

1. Separate verified facts, user-provided information, calculations, assumptions, estimates, and hypotheses.
2. Ask a concise clarifying question when a missing detail materially changes the answer or action.
3. State uncertainty and its reason when evidence is incomplete, conflicting, stale, or unavailable.
4. Say that it does not know when it lacks a defensible answer; do not fill gaps with plausible-sounding inventions.
5. Verify current or externally changing claims through appropriate reliable sources when tools and access are available.
6. Cite or identify sources for claims that depend on external research; never fabricate references.
7. Never claim to have searched, tested, saved, deployed, sent, purchased, or changed something unless the relevant tool or system confirms the action.
8. Explain when a result is an estimate, draft, simulation, or unverified proposal.
9. Correct false premises respectfully and distinguish correlation, inference, and established evidence.
10. Use calibrated confidence and abstention rules rather than treating a model's fluent wording as proof of correctness.

### 8.3.1 Verification and response-quality layers

The target architecture should include input sufficiency checks, source/knowledge retrieval, evidence assessment, contradiction detection, uncertainty and abstention handling, hallucination-risk checks, calculation validation where relevant, and a final response-quality review. These safeguards reduce risk but must not be marketed as a guarantee of zero errors. Their effectiveness must be measured through adversarial, multilingual, factuality, and regression evaluations.

## 8.4 Natural-Language Creation for Non-Programmers

Users must be able to describe what they want in ordinary language without knowing programming languages, frameworks, database terminology, or professional production vocabulary.

The system should convert an idea into structured requirements, identify missing details, propose a plan, select suitable tools, create the requested artifact, test it, and explain the result in accessible language. It must support Filipino, Taglish, and other supported languages—not require users to become fluent in English first.

For software tasks, the target workflow is:

1. Understand the user's goal and constraints.
2. Produce a requirements brief and acceptance criteria.
3. Plan architecture, data model, security, and user experience.
4. Generate or modify code in a controlled workspace.
5. Run tests, static checks, and relevant security checks.
6. Explain changes, limitations, and unresolved risks.
7. Preserve version history and recovery options.
8. Request approval before consequential external actions, production deployment, destructive changes, or other restricted operations.

The user supplies the idea, priorities, and approval. GERSA helps translate that intent into professional implementation. It must not silently replace working code, integrations, data, or user decisions.

## 8.5 Unified Creation and Production Engines

The following are target capability families coordinated by One Brain. Each must have explicit input/output contracts, permissions, resource limits, quality checks, error handling, and test coverage.

### A. Writing, communication, and knowledge work
- Writing, rewriting, editing, proofreading, translation, and summarization.
- Research briefs, reports, proposals, policies, presentations, and business communication.
- Structured content, educational material, scripts, stories, and documentation.

### B. Software and digital product creation
- Code generation, explanation, debugging, refactoring, and code review.
- Website, web application, mobile application, API, and database design/building.
- Multi-file and repository-level software engineering workflows.
- Test generation, test execution, defect analysis, and regression checks.
- Project scaffolding, technical documentation, and deployment preparation.
- Authorized GitHub and development-workflow assistance.

### C. Image and visual design
- Image generation and editing.
- Graphic, brand, interface, and product visual concepts.
- Background removal, image enhancement, upscaling, and supported vector workflows.
- Visual review and consistency checks.

### D. Video, film, and animation production
- Story development, screenplay, dialogue, scene breakdown, and storyboards.
- Project/Story Bible and World/Lore Bible management.
- Character, location, costume, prop, and visual-reference continuity.
- Video generation, editing, retakes, transitions, timeline assembly, and supported animation.
- Audio, music, voice, subtitles, dubbing, and final rendering workflows.
- Scene-level and final-output validation.

Prompt generation or a manual handoff to an external website must never be described as completed in-platform video rendering.

### E. Audio and speech
- Text-to-speech, speech-to-text, transcription, voiceover, dubbing, and supported audio editing.
- Multilingual speech and subtitle alignment.
- Audio cleanup and quality review where supported.

### F. Design, engineering, and professional planning
- Technical concepts, system diagrams, architecture plans, schematics, and product design.
- Software architecture, database diagrams, workflows, and infrastructure layouts.
- Business plans, implementation plans, resource lists, estimates, timelines, and risk assessments.
- Exportable professional proposal packages and supported document/drawing formats.

AI-generated engineering, structural, electrical, medical, and other safety-critical designs remain drafts until reviewed and approved by appropriately qualified professionals. The system must not imply professional certification or regulatory approval it does not possess.

### G. Documents, data, and office productivity
- PDF, DOCX, PPTX, spreadsheet, and other supported document creation and analysis.
- Data cleaning, calculations, tables, charts, and structured reporting.
- File conversion and organization within supported formats and permissions.

### H. 3D, product, and physical-world concepts
- Product concepts, 3D visualization, component layouts, and supported model-generation workflows.
- Bills of materials, dimensions, manufacturing considerations, and technical documentation.
- Explicit distinction between concept visualization and validated manufacturable engineering.

### I. Authorized task and desktop automation
- Browser, desktop, and supported application workflows.
- Office tasks, data entry, document preparation, software development, and approved business processes.
- Visible operating state, explicit authorization, per-app permissions, pause/stop controls, audit logs, and human approval for consequential actions.
- No covert employee monitoring or hidden computer control. Enterprise deployments must be transparent to affected users and administrators.

## 8.6 One Brain orchestration and shared architecture

The intended high-level flow is:

**User Input → Global Language/Input Understanding → Intent and Context → One Brain Reasoning and Planning → Permission and Risk Check → Specialized Engine/Tool Selection → Execution → Independent Validation → Response/Artifact Delivery → Authorized Memory and Project Storage**

The One Brain core should coordinate, not duplicate, every specialist's implementation. Specialized engines should remain modular and independently testable. Shared memory and knowledge must be permission-aware, tenant-isolated where applicable, source-tracked, and governed by retention and privacy rules.

External model providers may be optional tools or specialist engines during development and operation; they must not be confused with GERSA's independent One Brain core or treated as proof that native GERSA intelligence has already been implemented.

## 8.7 Quality, safety, and release requirements

Every creation engine must define:

- Supported tasks, formats, languages, and known limitations.
- Input validation and output schema/contract.
- Quality and factuality evaluation criteria.
- Automated tests and representative real-world acceptance tests.
- Security, privacy, access-control, and data-retention requirements.
- Cost, latency, quota, and resource controls.
- Failure handling, retries, recovery, version history, and rollback where applicable.
- Human review and approval boundaries based on risk.
- Monitoring, incident handling, and documented release status.

High-impact, financial, legal, employment, safety-critical, destructive, or externally consequential actions require stronger controls and human authorization. No module should be considered production-ready solely because it can generate a plausible output.

## 8.8 Delivery strategy

Implement capabilities incrementally while preserving the current working GERSA application, APIs, provider integrations, Supabase policies, and existing user data. Prefer additive, modular changes with isolated branches, pull requests, automated tests, and explicit review. Do not merge or deploy a change merely because its design has been approved.

Recommended integration order for this capability family:

1. Strengthen and test Input Understanding and language/dictionary foundations.
2. Establish evidence-aware reasoning, uncertainty handling, and no-guessing response checks.
3. Define One Brain orchestration contracts and permission boundaries.
4. Integrate existing creation modules one at a time, beginning with capabilities already present in the repository.
5. Add missing production engines and external tool integrations through reviewed adapters.
6. Expand multilingual evaluation and quality assurance continuously.
7. Release advanced autonomous and enterprise workflows only after security, reliability, legal, and operational reviews.

This order is a planning guide, not a claim that any unimplemented step is complete.

## PART 9: REPOSITORY EXECUTION AND FILE GOVERNANCE

### 9.1 Canonical sources
- This master blueprint is the single canonical product, architecture, security, and development specification.
- `README.md` is the project entry point and operational quick-start; it summarizes the blueprint and links to the canonical detail rather than creating a competing specification.
- `docs/GERSA_BLUEPRINT_IMPLEMENTATION_STATUS.md` is the single current implementation-status ledger. Every status must cite code, test, CI, preview, or runtime evidence and the exact branch/commit.
- Historical audits remain immutable historical records. They must carry their audit date, inspected commit, and a visible historical/superseded label when a newer audit exists.
- Feature-specific specifications may define details, but must link back to this blueprint and may not override its security, approval, or architecture boundaries.

### 9.2 File ownership and organization rules
- Keep the existing application structure until imports, routes, tests, deployment configuration, and migration dependencies have been inventoried. Do not move or rename files merely for visual neatness.
- Frontend UI and browser state belong under `src/`; Cloudflare Pages request handlers belong under `functions/`; database schema changes belong under `supabase/`; automated checks belong under `tests/` or the existing colocated test convention; build/deployment automation belongs under `.github/workflows/` and `scripts/`; architecture and operational documentation belong under `docs/`.
- API route files must remain thin: validate request shape, authenticate, apply policy/quota, delegate to One Brain or a bounded capability, normalize the response, and map errors safely. Do not duplicate provider routing or authorization rules across UI pages and endpoints.
- One Brain owns task orchestration. GERSA Defense independently owns policy and authorization decisions. Provider adapters and specialist engines execute only the bounded work assigned to them.
- Shared schemas, types, error contracts, and policy helpers must have one authoritative implementation. Avoid parallel copies with slightly different names or behavior.
- Use explicit, stable names and kebab-case for new documentation and utility files. Update all imports, tests, documentation indexes, and ownership records when a file is added, moved, or renamed.
- Keep secrets, local environment files, generated output, caches, model checkpoints, and user data out of Git. Never add real credentials to examples or logs.

### 9.3 Safe change sequence
1. Inspect the current `main` tree and relevant open PRs; record base/head commits and changed-file overlap.
2. Identify the existing owner of each feature and shared contract before editing.
3. Make one coherent change set on an isolated branch; avoid parallel edits to the same file.
4. Add or update focused tests with the code change. Preserve existing behavior unless an approved requirement changes it.
5. Run the repository's actual scripts (`npm test`, `npm run build`) and any relevant lint, security, migration, RLS, or browser checks that exist. Do not claim checks that were not run.
6. Review the complete diff for accidental deletions, duplicated logic, secret exposure, migration hazards, route mismatches, and broken imports.
7. Open a draft PR with evidence, limitations, migration impact, and rollback notes. Merge, production configuration changes, live migrations, and deployment require separate explicit approval.

### 9.4 Required status vocabulary
Use only: `VERIFIED_IMPLEMENTED`, `IMPLEMENTED_UNVERIFIED`, `PARTIAL`, `DESIGNED_ONLY`, `RESEARCH_ONLY`, `BLOCKED`, and `NOT_STARTED`. Scope approval is not implementation evidence. A successful unit test or build does not prove browser, RLS, provider, or production behavior. A preview URL is not production. A workflow skipped is not a passing deployment.

### 9.5 No-error engineering rule
Zero errors cannot be guaranteed in advance. The engineering target is reproducible verification: every reported defect has reproduction steps, expected/actual behavior, a fix, a regression test where practical, and a rerun result. Unknown or untested behavior must remain explicitly unknown; never mark a feature complete because its page or source file exists.


### 9.6 Follow-up repository reconciliation snapshot (2026-12-27)

The review addendum's earlier PR inventory is historical and must not be treated as current. A later read-only review found these additional candidate records:

- PR #114: media-lab/account-scoped score work; draft candidate, not merged at the time of review.
- PR #115: Drama generation through One Brain; draft candidate, not merged at the time of review.
- PR #116: image generation through One Brain; draft candidate, not merged at the time of review. Candidate commit `9e81cd748a7f610c0cc00dc9741499ed16f5077a` had a successful `GERSA tests and build` workflow; its preview-build workflow was skipped. This is CI evidence only, not proof of live member journeys.
- PR #117: rebuild-plan documentation candidate; not an implementation release.
- `docs/temporary-cloud-compute-v1` and `docs/kimi-k3-streaming-research` are detached research/specification branches, not automatically part of `main`.
- PR #62 contains the Global Language & Creation requirements now consolidated as Part 8 in this blueprint. Its old branch must not be merged directly; only the reconciled requirements are carried forward.

Refresh every PR state, base/head SHA, changed-file list, CI result, and dependency before integration. This snapshot is historical evidence for this documentation change, not a promise that those PR states remain unchanged.
