# GERSA AI Audit — Continuity and Billing Guardrails

## Continuity protection
- Keep a durable, append-only progress ledger.
- Read the last checkpoint before starting or resuming.
- Record branch, commit SHA, working-tree state, inspected areas, evidence, test outcomes, blockers, and the exact next action.
- Resume from the last verified task. Do not discard uncommitted work, reset, overwrite findings, or mark incomplete work as complete.
- Keep a clear distinction between Not started, In progress, Blocked, Completed, and Verified.
- Before interruption or ending a session, append a checkpoint. If a session ends unexpectedly, resume from the most recent checkpoint and revalidate repository state.

## Billing protection
- DeepSeek V4.1 Flash Free may be used only while OpenCode currently identifies that exact model as Free.
- No paid model, API key, credit purchase, subscription, auto-recharge, paid trial, plan upgrade, or usage-based paid action is authorized.
- Do not change Cloudflare, Supabase, GitHub, hosting, AI Gateway, Workers AI, storage, or any service billing setting.
- Do not run or approve any action that might create billable resources, deploy paid infrastructure, or consume paid credits. Record it as Blocked and ask the owner.
- If free availability or pricing is unclear, stop. Never silently fall back to a paid provider.
- Do not open checkout/payment flows, enter payment details, or change billing settings.

## Important limitation
OpenCode project permissions and written instructions reduce risk but cannot guarantee that every external website, connected tool, model provider, or account action is incapable of billing. Absolute no-charge operation requires the operator to keep paid integrations disconnected/unused and to stop whenever a step may incur cost. This workflow does not authorize billing changes.

## Owner approval gate
Any future paid action requires a separate, explicit approval from the GERSA owner for that specific action. General permission to continue the audit is not permission to spend money.
