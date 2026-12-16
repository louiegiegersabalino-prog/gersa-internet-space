# GERSA Autonomous Defensive Security — AI Audit Scope

**Status:** Planned requirement; not implemented or production-enabled.  
**Audit role:** OpenCode + DeepSeek V4.1 Flash Free, only while the exact model is visibly marked Free.  
**Runtime boundary:** OpenCode is a development-time audit and coding agent. It is not a 24/7 production security service.

## 1. Objective

Design and evaluate a layered defensive system that detects suspicious activity, applies narrowly scoped defensive controls, protects legitimate users, records security events, and supports safe recovery. The goal is to reduce response time without relying on an AI model to write and deploy code during an active attack.

No system can guarantee that every attack will be detected or blocked. Findings must state coverage, confidence, false-positive risk, and remaining limitations.

## 2. Defense layers to audit

1. **Edge / traffic protection**
   - Review existing Cloudflare configuration and available plan capabilities without changing settings.
   - Evaluate managed WAF protections, rate limiting, bot challenges, DDoS protections, and narrowly scoped temporary blocks where available.
   - Do not assume a feature is enabled or included in the current plan; verify before recommending implementation.
2. **Application and API protection**
   - Validate authentication and authorization server-side on every protected route.
   - Review input schemas, request size limits, origin/CSRF protections where applicable, safe error handling, and abuse/rate-limit controls.
   - Ensure public endpoints cannot invoke privileged actions or bypass ownership checks.
3. **Identity and account protection**
   - Review login abuse controls, session/token handling, role assignment, admin-only routes, account recovery, and privilege escalation paths.
   - Never promote an account or alter roles during the audit.
4. **Data and storage protection**
   - Review Supabase RLS, Storage policies, tenant/user ownership, upload validation, file access, and secret handling from source only.
   - Never inspect private user uploads or production records; never apply migrations or SQL.
5. **Detection and observability**
   - Identify security-relevant events, safe structured logs, correlation identifiers, alert thresholds, retention needs, and privacy limits.
   - Do not log passwords, tokens, cookies, raw secrets, or private user content.
6. **Incident response and recovery**
   - Define severity-based response playbooks, temporary containment, owner notification, evidence preservation, rollback, backup/restore validation, and post-incident review.
   - Avoid irreversible or broad blocks that could lock out legitimate users.

## 3. Autonomous response policy

Automation must be deterministic, least-privilege, reversible, and bounded:

- Allow automatic low-risk actions only when supported by verified signals and pre-approved rules (for example, rate limiting or a short-lived challenge).
- Prefer challenge or temporary, narrowly scoped throttling over permanent IP/account blocking.
- Require stronger evidence and/or owner approval for account suspension, admin changes, broad network blocks, data deletion, configuration changes, or production code changes.
- Include allowlists and safe handling for trusted health checks, deployment systems, and legitimate shared-network users.
- Add expiry, rollback, audit logging, and a way to review/undo false positives.
- Fail safely: if detection confidence is low or telemetry is unavailable, alert and preserve service rather than taking destructive action.
- Never retaliate, attack back, scan third-party systems without authorization, or attempt to compromise an alleged attacker.

## 4. OpenCode + DeepSeek responsibilities

Allowed development-time tasks:
- Read-only source and configuration review with secrets/private data excluded.
- Explain vulnerabilities with exact file/line evidence and reproducible, safe validation steps.
- Propose defensive patches and focused regression tests.
- Review security changes for false positives, bypasses, and impact on existing working features.
- Update audit records and continuity checkpoints.

Not allowed during the initial audit:
- Editing application code or tests.
- Running destructive tests, exploit payloads against production, load tests, or unapproved scanners.
- Applying migrations, changing account roles, changing Cloudflare/Supabase settings, deploying, merging, or pushing.
- Sending secrets, credentials, private user content, or production records to the model.

DeepSeek/OpenCode must not be represented as the live traffic firewall or as an always-on production agent. Production enforcement belongs in validated edge/server-side controls and separately approved runtime components.

## 5. Billing and continuity guardrails

- Use only DeepSeek V4.1 Flash Free while OpenCode visibly marks that exact model as Free.
- No paid model/API, API key, credits, subscription, auto-recharge, paid trial, usage-based paid action, plan upgrade, or paid add-on.
- Do not silently fall back to a paid model if free access is unavailable or rate-limited.
- Do not change Cloudflare, Supabase, GitHub, hosting, AI Gateway, Workers AI, storage, or billing settings.
- If a security check or proposed control may incur cost, change a billable resource, or require a paid tier, mark it Blocked and ask the owner.
- Maintain append-only progress checkpoints so an interrupted audit resumes from the last verified point.

These guardrails reduce risk but cannot guarantee that an external service will never charge. The operator must keep paid integrations unused and stop whenever pricing or billing impact is unclear.

## 6. Required audit evidence

For each security finding, record:
- Finding ID, subsystem, severity, confidence, and status.
- Exact commit SHA and source file/line evidence.
- Attack precondition and affected trust boundary, described safely.
- Whether the issue is confirmed, suspected, blocked, or not tested.
- Expected user impact and false-positive/availability risk.
- Recommended defensive control, dependencies, cost/plan implications, and owner approval gate.
- Regression tests and rollback/recovery evidence required before release.

## 7. Acceptance gates before any production activation

- [ ] Threat model and asset inventory reviewed.
- [ ] Authentication, authorization, RLS, Storage, API, upload, and secret boundaries reviewed.
- [ ] Existing Cloudflare protections and plan eligibility verified without changing settings.
- [ ] Detection rules evaluated against representative benign and malicious test cases in an isolated environment.
- [ ] False-positive and legitimate-user lockout tests pass.
- [ ] Temporary action expiry, allowlisting, audit trail, alerting, and rollback are demonstrated.
- [ ] No secrets or private user data are sent to the coding model.
- [ ] No paid service or billable control is enabled without separate explicit approval.
- [ ] Existing features and user journeys pass regression tests.
- [ ] Owner reviews the complete findings and explicitly approves each production change.

## 8. Current implementation truth

This document records a target requirement and audit plan only. It does not prove that automated detection, blocking, alerting, Cloudflare rules, or incident response automation currently exist or are enabled. Those capabilities must be inspected and independently verified before any status is upgraded to code-present, test-passed, preview-verified, or production-verified.
