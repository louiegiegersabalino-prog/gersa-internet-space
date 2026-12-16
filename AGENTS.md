# GERSA OpenCode Development Rules

## First task: full website audit

Before any coding task, read these files in this exact order:

1. `docs/OPENCODE_FIRST_AUDIT_WORKFLOW.md`
2. `docs/GERSA_COMPLETE_MASTER_BLUEPRINT.md`
3. `docs/GERSA_REPOSITORY_AUDIT.md`
4. The current audit record under `docs/audits/2026-12-gersa-full-website-audit/`

Use OpenCode with the **DeepSeek V4.1 Flash Free** model only when it is visibly listed as a free option in `/models`. Never select a paid variant, connect a paid API key, purchase credits, enable auto-recharge, or silently switch providers. If the free option is unavailable, rate-limited, or asks for payment, stop and report that limitation.

## Additive-only and preservation rules

- Preserve every existing feature and working behavior. Add only; do not replace, remove, rewrite, or refactor completed functionality as part of an audit.
- The first full audit is read-only. Do not edit application code, tests, SQL migrations, configuration, deployment settings, or user data.
- The only permitted write location during the audit is `docs/audits/**`, for recording evidence-based audit notes and reports.
- Do not modify `main`, push branches, merge pull requests, deploy production, run database migrations, change Supabase roles, or alter Cloudflare/Supabase settings.
- Do not run destructive tests, cleanup commands, resets, deletes, or commands that mutate production or user data.
- Never claim a finding is fixed or verified unless the corresponding change and verification actually occurred.

## Privacy and secret handling

Never read, print, summarize, upload, or send to the model:
- `.env`, `.env.*`, `.dev.vars`, API keys, access tokens, passwords, cookies, private keys, certificates, or credential stores.
- Supabase service-role credentials, Cloudflare secrets, GitHub secrets, or authentication files.
- Private user uploads, personal files, private conversation content, or production database records.
- Contents of secret/private folders or local runtime credential directories.

Inspect source code and migration files as text only. A schema or migration review does not authorize applying SQL or connecting to production data. Do not ask the user to paste secrets into chat or the repository.

During the audit, use Plan mode for source inspection. When recording the completed findings, switch to Build mode only for the report-writing step; the project permissions allow edits only under `docs/audits/**`. Never switch modes to bypass the file restrictions.

## Evidence and reporting

- Record the exact commit SHA, file paths, line ranges, commands, test results, timestamps, and limitations for each finding.
- Separate source-code observations, automated test results, preview/browser observations, and production-verified facts.
- Use separate statuses: documented, code-present, test-passed, preview-verified, and production-verified. Never treat a blueprint checkbox as proof of implementation.
- Classify each finding by severity (Critical/High/Medium/Low/Info) and confidence (High/Medium/Low).
- Each finding must include evidence, impact, reproduction or validation method, affected area, and a safe recommendation.
- Mark inaccessible or untested areas as blocked/not tested; do not guess.
- Keep audit reports and progress notes under `docs/audits/2026-12-gersa-full-website-audit/`.

## Change approval

After the audit report is complete, stop and present the findings. Wait for the owner to choose and approve any remediation. Approved changes must use a separate branch, remain additive-only, preserve current behavior, include regression tests, and be reviewed before any merge or deployment.


## Continuity and billing safety (mandatory for every AI audit)

- Maintain an append-only `progress.md` in the audit folder. At the start of every session, read it and the latest report files; at the end, append a checkpoint with completed work, evidence, blockers, pending work, and the exact next action.
- Never restart from zero when a prior checkpoint exists. Resume from the last verified checkpoint and re-check the current commit/working-tree state first.
- Never overwrite or discard audit findings. Corrections must be appended with a dated note and a reference to the original entry.
- Keep a task ledger with statuses: Not started / In progress / Blocked / Completed / Verified. "Completed" and "Verified" must be evidence-backed.
- No paid service, paid model, paid API, credit purchase, subscription, auto-recharge, usage-based paid action, Cloudflare/Supabase plan upgrade, paid add-on, or billing-setting change may be initiated.
- Use only a model explicitly shown as Free in the current OpenCode model picker. If free availability, quota, or pricing is unclear, stop and ask the owner; never silently switch to a paid provider.
- Do not open billing/checkout pages to make changes, enter payment details, accept paid trials, or authorize charges.
- If a command, test, integration, or website action may incur cost or change a billable resource, do not run it. Record it as blocked pending explicit owner approval.
- OpenCode permissions are a guardrail, not a guarantee against every external service charge. The operator must also avoid paid integrations and verify no paid model/API is selected.
