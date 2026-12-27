# GERSA Repository Integration Audit — 2026-12-27

> Read-only GitHub audit. This document records observed repository state and recommended sequencing; it does not authorize merges, deployments, production settings changes, or live database migrations.

## 1. Snapshot

- Repository: `louiegiegersabalino-prog/gersa-internet-space`
- Main HEAD observed: `af4c8381a49a2fecaac7f182300ead233b02c46e`
- Open pull requests returned by GitHub: 23 (including quota-ordering PR #106 and provider-policy PR #107).
- Branch listing was paginated: 112 branches returned across two pages. Of these, 23 are heads of currently open PRs; 89 have no matching open PR head. A branch without an open PR is not automatically stale or safe to delete.
- No merge or deployment was performed during this audit.

## 2. Open PR inventory

| PR | Title / scope | Base | Current head check summary | Integration note |
|---|---|---|---|---|
| #107 | Owner-approved provider fallback and member provider allowlist | main | Tests/build passed: 66 files, 568 tests; production build success; Pages success; preview build skipped | Includes quota-ordering #106, removes hardcoded Groq from Drama Creator, and extends Self-Audit; draft only. |
| #106 | Apply usage quotas after One Brain capability routing | main | Tests/build passed: 64 files, 530 tests; production build success; Pages success; preview build skipped | Narrower P1 remediation PR; draft only, no merge/deployment. |
| #105 | Owner-confirmed master plan baseline | main | Tests/build success; Pages check success; preview build skipped | Documentation-only; current audit is being recorded alongside it. |
| #104 | Workspace URL navigation | main | Tests/build success; Pages check success; preview build skipped | Candidate after section-ID, auth-refresh, Back/Forward, and /admin browser checks. |
| #102 | Remove obsolete duplicate engine entrypoints | main | Tests/build success; Pages check success; preview build skipped | Inspect imports/runtime consumers before accepting deletions. |
| #101 | Free-first Smart Router and owner-approved fallback | main | Tests/build success on current head; Pages check success | Shares engine registry area with #96; do not integrate independently without reconciling policy. |
| #99 | Video job terminal transitions/output validation | #94 video branch | Pages check success only; no test/build check on current head | Stacked dependency on #94; needs CI and disposable PostgreSQL verification. |
| #98 | Baseline security headers | integration branch | Pages check success only; no test/build check on current head | Overlaps header/middleware work in #64 and #92. |
| #97 | CI for integration PRs | integration branch | Tests/build success; Pages check success | Workflow change; verify base branch still exists and is the intended integration target. |
| #96 | Server-side paid-provider guard | integration branch | Pages check success only; no test/build check on current head | Shares provider/engine files with #101; requires current CI run. |
| #94 | Free-first Video Studio foundation | integration branch | Tests/build success; Pages check success | Large feature branch; current PR body says no real video renderer/provider is connected. |
| #92 | Unified conversation + admin-only Self-Audit | main | Tests/build and desktop/mobile browser smoke checks success; Pages check success | Consolidates #90 and #91 by its PR description; GitHub currently reports mergeable=false. |
| #91 | Shared chat composer | main | Tests/build success; Pages check success | Included in #92 integration branch per PR description; avoid duplicate merge. |
| #90 | Admin-only Self-Audit | main | Tests/build and desktop/mobile browser smoke checks success; Pages check success | Superseded/combined by #92 according to its description; GitHub currently reports mergeable=false. |
| #88 | Mobile layout safety | main | Tests/build success; Pages check success | Candidate independent UI hardening; inspect overlap with #92's App/styles files. |
| #86 | Persist generated image attachments | main | Tests/build success; Pages check success | Review migration and storage ownership with image/chat integration before merge. |
| #83 | Automatic image creation UI | main | Tests/build success; Pages check success | Explicitly depends on #82 and #69; do not merge before backend dependency is integrated. |
| #82 | One Brain automatic image backend | #69 One Brain branch | Tests/build success; Pages check success | Stacked on #69; its own checks pass, but it still depends on resolving/integrating #69 first. |
| #70 | Brand artwork background | main | Tests/build success; Pages check success | Low-dependency visual change; check asset availability and design direction. |
| #69 | One Brain core foundation | main | Current head test/build check failed; Pages check success | Foundational dependency for #82/#83; PR description's older success claim does not override current head failure. |
| #64 | Global security hardening baseline | main | Tests/build success; Pages check success | Overlaps #98 and #92 header/middleware work; reconcile into one reviewed security baseline. |
| #63 | Drama scene version history | main | Earlier head passed tests/build; latest RLS-hardening head has no fresh CI run; GitHub reports dirty/non-rebaseable | Latest draft revokes direct scene UPDATE and narrows RLS; reconcile stale base and rerun CI before merge consideration. No live migration. |
| #62 | One Brain global language/creation requirements | main | Tests/build success; Pages check success | Documentation; reconcile with current master blueprint and owner-confirmed scope. |

### CI interpretation

- A successful Pages check is not the same as a passing test/build suite.
- A skipped preview-build check is not a test failure; it means that particular preview step did not run.
- PR #69 has a failed test/build check on the observed head commit. PR #82's own observed head checks pass; it remains dependent on #69. The PR #69 description cites an earlier successful run; the current head result takes precedence.
- PR #96, #98, and #99 currently show Pages success but no test/build check on their observed heads.
- CI success does not prove live Supabase migrations, authenticated admin access, paid-provider cost behavior, or real provider generation.



## 2A. GitHub mergeability snapshot

GitHub's mergeability metadata was refreshed during this audit. It is a snapshot and can change as branches move.

- **Reported dirty / not rebaseable:** #69, #83, #90, #92. These are not safe merge candidates in their current state.
- **Reported clean / mergeable:** #82, #96, #97, #98, #99, #101, #102, #104, #64.
- **Unknown at query time:** #70, #63, #62, #88, #86, #91. Re-query after GitHub computes mergeability.
- **#94:** reported clean/mergeable but not rebaseable; inspect its base/commit topology before integration.
- **#105:** reported mergeable but blocked because it is a draft PR.

A clean mergeability flag is not approval to merge and does not replace CI, diff review, migration review, or owner approval. A dirty state must be resolved on a feature/integration branch before any merge consideration.



## 2B. Closed PR history and what is already integrated

The closed-PR endpoint returned 84 PRs. Across the 111 current branch names, 83 have at least one closed-PR head match; some branches also have open PRs. Closed does not always mean merged, so inspect the `merged_at` value and PR body.

### Confirmed merged work relevant to current scope

- **#93 — merged 2026-12-22:** integrated One Brain into `/api/chat`, shared chat composer/renderer/history, admin-only Self-Audit, mobile safety, image generation path, conditional Brave research, and video-prompt/manual-handoff behavior. The current `main` source was re-read during this audit and contains `createProductionOneBrain` in `functions/api/chat.js`, image response handling in `src/App.jsx`, `ChatComposer`, `AdminDashboard`, and the One Brain production composition. This means One Brain is already integrated as a bounded server-side orchestrator; it is not merely a standalone unconnected foundation.
- **#81 — merged:** authenticated One Brain chat adapter; later integration was further consolidated by #93.
- **#66 — merged:** GERSA Intelligence Engine foundation.
- **#48 — merged:** dictionary engine main sync. Closed PR #4 explicitly says it was superseded by #48.
- **#54 — merged:** validated Drama Creator input limits. Closed PR #53 explicitly says it was superseded by #54.
- **#47 — merged:** Meta AI Video Generator workspace. Closed PR #39 explicitly says it was superseded by #47.
- **#84 — merged:** AI Media Generator Test Lab.
- **#103 — merged:** Windows integration test stability.

### Open PRs that appear duplicated or superseded by merged #93

These must not be merged blindly. The merged #93 file list and current `main` source overlap substantially with them:

- #90 admin-only Self-Audit.
- #91 shared chat composer.
- #92 unified conversation/admin workspace.
- #69 One Brain core foundation.
- #82 One Brain image backend (stacked on #69).
- #83 automatic image UI (declares dependencies on #69/#82).
- #86 generated-image attachment persistence.
- #88 mobile layout safety.

The correct next step is a file-level comparison against current `main` and #93's merged commit. If their code is already present, retain the PR/branch for traceability and mark it superseded rather than merging duplicate changes. If a unique fix is missing, extract only that change into a fresh, small PR.

### Closed but not merged — review for unique, unreleased work

- **#87 — One Brain live-core batch:** closed without merge. Its PR description contains a broad set of features that overlap with #93 (One Brain, image, research, dictionary, history and reliability). Do not assume every line was included; compare its unique diff with current main.
- **#95 — earlier Smart Router foundation:** closed without merge; later #101 is the current open free-first router candidate.
- **#100 — central dispatcher prototype:** closed without merge; current main already contains the bounded One Brain core. Treat as research/prototype unless a unique missing capability is found.
- **#4 — dictionary lookup:** closed without merge and explicitly superseded by merged #48.
- **#39 — Meta Video workspace:** closed without merge and explicitly superseded by merged #47.
- **#53 — Drama input limits:** closed without merge and explicitly superseded by merged #54.

### Other current branches

There are 28 branch names in the current 111-branch inventory with no matching closed-PR head in the returned closed-PR page, including the Kimi K3 and temporary cloud-compute research branches, language dictionary work, knowledge-intelligence work, and multiple UI/Drama/My Files experiments. Some of these also have open PRs or may have a PR outside the returned page. Do not delete or archive them without a full PR-history and commit-ancestry check.

## 2C. Current-main One Brain status correction

The earlier PR #69 description said that its foundation alone did not connect to the live chat endpoint. That statement describes PR #69's own scope, not the current repository state after later merges.

Current `main` has a One Brain production composition connected to `/api/chat`:
- The endpoint authenticates the member, validates the request, checks conversation ownership/history, enforces chat usage limits, then invokes `createProductionOneBrain`.
- The production composition registers text workflows, conditional Workers AI image generation, video-prompt preparation/manual handoff, and conditional Brave Search research.
- The frontend handles One Brain image responses and uses a shared composer/message flow.
- Audio, native document generation, 3D, external automation, and native video rendering remain unconnected according to the merged #93 capability snapshot.
- The image-attachment migration is present in the merged code path but its live Supabase application remains unverified/not authorized by this audit.

**New P1 audit finding from the merged #93 code audit:** chat quota is consumed before One Brain determines whether the request needs clarification or maps to an unavailable capability. That can consume a chat allowance without executing provider work. Any fix must separate classification/planning from execution or otherwise reserve quota at the correct point; do not simply move the quota call after the current `brain.process()`, because that would run the provider before quota approval.

**Cost-policy gap to re-check on current main:** the member UI defaults to Automatic (Gemini primary, Groq fallback) and visibly disables OpenAI/Anthropic, but `functions/api/chat.js` and the Drama Creator provider validator still allow Gemini, OpenAI, Anthropic/Claude, and Groq at the server boundary. The current engine also permits automatic Gemini→Groq fallback when a Groq key exists for selected failure classes, and accepts a configured fallback without the explicit owner-approval flag proposed in #101. UI-disabled options are not a server security boundary. Actual secret values/runtime provider usage were not inspected, so this is a code-path risk, not a claim that paid providers were used. The owner-confirmed policy requires cost-unknown provider use and cross-provider fallback to remain blocked until explicit approval. PR #96/#101 contain candidate policy work but are not merged.



## 2D. Additional current-main capability-boundary findings

- A standalone authenticated `/api/image` endpoint remains in `functions/api/image.js`. It directly calls the shared image-generation helper and enforces the image quota, separate from the One Brain chat route. A code search of current main found no frontend `/api/image` call; references were limited to documentation, Self-Audit source lists, and tests. This suggests it may be a legacy/direct capability endpoint, but do not remove it until external clients or integrations are ruled out. If One Brain must be the only public orchestrator, decide whether this endpoint should be retired, made internal, or routed through a signed One Brain capability context.
- The current Self-Audit AI consistency scan lists One Brain, engine, and image files but does not yet list the new `functions/api/_lib/provider-policy.js`, provider registry, or router failure policy. The audit could therefore miss regressions in the new provider boundary. Add these files and a static policy check before treating Self-Audit as evidence of provider-cost-policy compliance.
- The runtime provider-key inventory in Self-Audit reports configured keys, not member-route authorization. A configured OpenAI/Anthropic key must not be interpreted as an enabled member provider.

## 3. Dependency and overlap clusters

### A. One Brain and image generation

Dependency chain declared by the PRs:

`#69 One Brain foundation → #82 image backend → #83 automatic image UI`

Observed risks:
- #69 current head test/build failed in two tests: member-safe provider error handling returned HTTP 200 where the test expected 502; video intent routing returned `creative` instead of `video_generation`.
- #82 is stacked on #69 and its own current head test/build checks pass.
- #83 has passing checks but explicitly depends on #69 and #82; GitHub reports its current PR state as dirty/non-rebaseable.
- The foundation PR states it is not yet connected to the live chat endpoint/UI by itself.

Recommended order:
1. Diagnose and repair #69; rerun full CI.
2. Rebase/refresh #82 against the accepted #69 result; rerun full CI and endpoint/quota tests.
3. Verify #83 against the actual response contract and private image persistence.
4. Only then consider an integrated review.

### B. Unified conversation and admin dashboard

- #90 implements the admin-only Self-Audit boundary.
- #91 implements the shared composer.
- #92 says it combines #90 and #91 and uses a shared conversation renderer.
- #90 and #92 modify many of the same files; #92 also changes broader app shell, API middleware, PWA, and tests.
- #92's latest head checks passed, including desktop/mobile browser smoke tests, but GitHub reports its current PR state as dirty/non-rebaseable and the PR itself lists authenticated administrator browser verification as outstanding.

Recommended order:
1. Treat #92 as the consolidated integration candidate, not as an automatic merge.
2. Compare #92's full diff against current main and resolve stale-base/conflict state.
3. Verify the admin-only server boundary and authenticated admin flow before release.
4. Keep #90/#91 as traceable source PRs; do not merge them separately if #92 fully supersedes their changes.

### C. Video generation/job lifecycle

Declared dependency:
`#94 Video Studio foundation → #99 terminal-transition hardening`

Observed:
- #94 has passing test/build checks.
- #94 explicitly says there is no verified free video-render API/GPU renderer connected; Generate Video remains disabled.
- #99 adds important SQL/JS lifecycle safeguards but its current head has no test/build check.
- #99 introduces/updates migration and PostgreSQL integration test files.

Recommended order:
1. Verify #94 against current intended integration base.
2. Run #99 JavaScript tests and disposable PostgreSQL migration/integration tests.
3. Review reservation capacity, reconciliation, terminal confirmation, ownership, and private-output validation.
4. Do not enable a provider or reservation gate merely because the job schema exists.

### D. Provider cost policy and engine registry

- #101 adds a free-first provider registry and gated fallback.
- #96 adds server-side provider allowlisting and cost guard.
- Both change `functions/_lib/engines/index.js` and related routing/provider-policy surfaces.
- #101 current head test/build passes.
- #96 current head has no test/build check.

Important policy conflict found in the actual source:
- #96's current engine fallback can select Groq automatically when a Groq key exists and a recoverable Gemini error occurs; it does not require the explicit owner approval flag.
- #101 requires the exact server-side flag `GERSA_ALLOW_PROVIDER_FALLBACK=true` before cross-provider fallback and classifies failures before routing. This is more consistent with the owner-confirmed no-paid-activation-without-approval rule.
- #96 also adds a server-side chat allowlist for Gemini/Groq before quota consumption. Preserve that boundary when consolidating #101's metadata registry; registry metadata for OpenAI/Anthropic must not silently make those providers selectable.

Recommended order:
1. Use #101's explicit fallback-approval gate as the fallback policy baseline.
2. Preserve #96's Gemini/Groq-only member chat allowlist and fail-closed validation before quota consumption.
3. Keep OpenAI/Anthropic metadata-only/manual-only and unavailable to member chat until pricing, billing approval, and server policy are explicitly reviewed.
4. Add tests proving fallback is impossible without the exact approval flag and unsupported member provider selection fails before quota consumption.
5. Integrate one canonical provider policy and registry, not parallel allowlists.

### E. Security headers and middleware

- #64 changes root middleware and static headers.
- #98 changes API middleware and static headers.
- #92 also changes API middleware and `public/_headers`.
- #64 current head checks pass; #98 has only Pages success on its current head; #92 has passing test/build and browser checks.

Recommended order:
1. Compare exact final headers and middleware behavior across all three.
2. Preserve fail-closed authorization behavior and `Cache-Control: no-store` for authenticated/user-specific APIs.
3. Do not add CSP/HSTS without a separate compatibility/domain audit.
4. Consolidate into one security-header implementation and one regression suite.

### F. Chat/image attachment persistence

- #86 adds attachment persistence and a Supabase migration.
- #82 adds the image generation backend.
- #83 adds automatic image UI and references private My Files storage.
- #92 includes shared image preview/download/storage-state rendering.

Recommended order:
1. Verify ownership/RLS and private object path conventions.
2. Align the persisted message schema with One Brain's image result contract.
3. Ensure text-only responses do not consume image quota and image requests are charged exactly once.
4. Test retry, duplicate delivery, missing object, and unauthorized download behavior.

## 4. Other main-targeted work

- #104 workspace URL navigation: tests/build pass on current head; needs authenticated browser acceptance.
- #88 mobile layout safety: tests/build pass; inspect overlap with #92's shell/styles.
- #70 brand background: tests/build pass; verify asset and visual consistency.
- #63 Drama scene version history: tests/build pass, but migration requires independent schema/RLS review before production application.
- #62 language/creation requirements: documentation should be reconciled into the canonical blueprint.
- #102 duplicate engine entrypoint removal: tests/build pass; verify no imports or deployment references depend on removed files.

## 5. Branch backlog not represented by an open PR

The 89 branches without a matching open PR head include numerous research/documentation and feature branches for:
- Temporary cloud compute and Kimi K3 disk-streaming research.
- Filipino-English dictionary and dictionary lookup/storage workflows.
- One Brain knowledge intelligence and smart router foundations.
- Local/AI Studio chat hardening, error diagnostics, and response JSON guards.
- Drama Creator data, story, scene, character-consistency, and recovery features.
- My Files private storage, pagination, search/preview, download, and network recovery.
- Video generator workspace/navigation.
- UI/home artwork/workspace variants.
- Cloudflare build/deployment configuration and production-readiness audits.

“No open PR head found” does not mean the branch is unused, safe to delete, or already merged. Check closed/merged PR history and commit ancestry before cleanup.

## 6. Recommended integration sequence

1. **Refresh main and establish a stable integration base.** Confirm branch existence and current SHAs for all PR base branches.
2. **Fix One Brain foundation (#69) first.** Its current head check failure blocks the image dependency chain.
3. **Reconcile provider policy (#96/#101).** One shared registry and one approval policy.
4. **Validate unified conversation (#92).** Treat #90/#91 as source components; resolve stale base and complete admin acceptance.
5. **Consolidate security headers (#64/#98/#92).**
6. **Integrate video (#94/#99) only after independent SQL integration verification.**
7. **Integrate image persistence/UI (#86/#82/#83) after One Brain and schema contracts align.**
8. **Integrate independent UI improvements (#104/#88/#70) with browser regression tests.**
9. **Review Drama migration (#63), dictionary branches, and knowledge branches separately.**
10. **Close/merge/archive stale branches only after commit ancestry and closed-PR history are checked.**

## 7. Explicit non-actions

This audit did not:
- Merge or close any PR.
- Push to `main`.
- Deploy production.
- Apply any Supabase migration.
- Change Cloudflare/Supabase settings, secrets, billing, or provider keys.
- Enable a paid provider or fallback.
- Install software on the user's PC.



### P1 quota-ordering remediation candidate — PR #106

A new draft feature PR was created on `fix/one-brain-quota-after-routing`:
- Splits One Brain `prepare()` from one-shot capability `execute()`.
- Runs deterministic understanding/routing before quota enforcement.
- Returns clarification, unavailable-capability, and pending-approval outcomes without consuming chat quota.
- Uses the existing image quota only for image-generation/drawing/sketching/lettering; avoids also consuming chat quota.
- Keeps chat quota enforcement before text-backed provider execution.
- Adds core and API tests for prepare/execute and quota ordering.

PR: https://github.com/louiegiegersabalino-prog/gersa-internet-space/pull/106

The current head `829197b9accf2b30143924d94698b7b4d0f5614d` passed GitHub Actions: 64 test files and 530 tests passed, dependency inspection passed, and the production build succeeded. Cloudflare Pages check succeeded; the separate eligible preview-build step was skipped by its gate. PR #107 includes this implementation plus provider policy as a superset. Review must still confirm the policy and browser/runtime behavior. This remains a draft PR; no merge or production deployment has occurred.



### Provider approval remediation — PR #107

PR: https://github.com/louiegiegersabalino-prog/gersa-internet-space/pull/107

- Shared server-side member-provider policy now allows only Gemini and Groq for chat and Drama Creator.
- OpenAI/Anthropic adapters remain in the internal registry but are rejected by member APIs until separately approved.
- Cross-provider fallback now requires `GERSA_ALLOW_PROVIDER_FALLBACK=true` and is limited to a configured Groq fallback after explicitly recoverable Gemini failures.
- Generic network errors/timeouts are not fallback-eligible because the upstream may have accepted the original request; retrying could duplicate work or charges.
- The local environment example defaults the approval flag to false; no production setting or secret was changed.
- The member UI now labels fallback as owner-approved only.

The latest PR #107 head `80b0340ab43e6d36be6b73663fa67486bdeddda2` passed 66 test files / 568 tests, dependency inspection, production build, and Cloudflare Pages checks; the eligible preview-build step was skipped by its gate. It also removes the Drama Creator hardcoded Groq provider and extends Self-Audit to check provider and quota policy. This is a draft PR. It includes the #106 quota-ordering commits as a superset; #106 remains a narrower standalone PR. Neither PR was merged or deployed. PR #105 (this documentation branch) also passed 64 test files / 520 tests, production build, and Cloudflare Pages checks; its preview-build step was skipped by the workflow gate.

## 8. Next verification gates

Before recommending any merge, produce a per-PR gate record with:
- Latest base/head SHA and whether the base branch exists.
- Full diff against current main or the approved integration base.
- File overlap and dependency graph.
- Latest test/build/browser check result on the exact head SHA.
- Migration list and RLS/ownership impact.
- Runtime/provider capability and billing behavior.
- Rollback/reconciliation plan for stateful changes.
- Explicit owner approval for merge/deploy/production actions.
