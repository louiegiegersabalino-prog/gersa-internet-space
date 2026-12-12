# GERSA Global Security Baseline

**Status:** Initial hardening baseline; not a security certification.  
**Applies to:** GERSA Internet Space web application and its future company workspaces.  
**Hosting:** Cloudflare Pages / Pages Functions with Supabase services.

## Security principles

1. **Defense in depth:** browser, edge, API, identity, database, storage, provider integrations, operations, and people/process controls must reinforce one another.
2. **Least privilege:** each member, company tenant, service, and automation receives only the access required for its task.
3. **Tenant isolation:** company workspaces and personal data must be isolated at both API and database boundaries. UI filtering alone is never authorization.
4. **Secrets stay server-side:** provider keys, service-role keys, signing secrets, and privileged credentials must never enter Vite variables, browser bundles, logs, URLs, or Git history. A Supabase publishable/legacy anon key may be public only with correctly enforced RLS.
5. **Fail closed for sensitive operations:** missing configuration, invalid identity, failed authorization, or unavailable policy checks must not grant access.
6. **Human control:** high-impact actions, billing, account/security changes, data exports/deletion, and autonomous computer actions require explicit authorization and auditable controls.
7. **No unsupported security claims:** a passing unit test or configured header is not proof that production is secure.

## Initial static response-header baseline

The Pages static asset header file sets:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Strict-Transport-Security: max-age=31536000`
- `X-Permitted-Cross-Domain-Policies: none`
- `Permissions-Policy` disables camera and geolocation access by default while leaving microphone permission available for a future user-initiated voice feature.

The same baseline headers are also applied to Cloudflare Pages Function responses through `functions/_middleware.js`. API paths additionally receive `Cache-Control: no-store` to avoid shared caching of authentication-dependent or private responses. Vitest tests cover the middleware behavior. These code-level tests do not replace verification against a deployed preview.

A strict Content Security Policy is intentionally deferred until all legitimate script, style, image, font, auth, and connection origins are inventoried and tested. An incorrect CSP can break sign-in, AI features, or user content; do not add broad unsafe exceptions as a shortcut.

## Required security work before global / enterprise launch

### Identity and account security
- Verify email lifecycle, password reset, session refresh, logout, account deletion, and recovery flows.
- Add MFA/passkeys and secure recovery for members; require stronger authentication for company administrators.
- Review session lifetime, token storage, revocation, device/session management, and suspicious-login controls.
- Add abuse-resistant login, signup, reset, and verification rate limits.

### Authorization and tenant isolation
- Review every table, view, RPC, Storage bucket, and API route for RLS and ownership checks.
- Add company/tenant IDs and membership-role checks before any multi-tenant release.
- Test cross-user and cross-tenant read, write, update, delete, and export attempts.
- Ensure privileged service credentials are never exposed to the client.
- Use database constraints and transaction boundaries for security-sensitive writes.

### API and AI safety
- Enforce request size, schema, content-type, and method validation at every endpoint.
- Apply per-account, per-IP/edge, and per-tenant abuse controls appropriate to each endpoint.
- Set provider timeouts, bounded retries, output limits, and safe error responses.
- Treat user prompts, uploaded files, retrieved web pages, tool output, and model output as untrusted input.
- Defend against prompt injection, tool misuse, data exfiltration, and unauthorized actions with explicit tool permissions and confirmation gates.
- Redact credentials, tokens, prompts containing sensitive data, and provider payloads from logs.

### Files and data protection
- Keep private storage private; validate file size, actual content/type, ownership, and download authorization.
- Add malware scanning/quarantine for uploaded files before broad file-sharing or enterprise workflows.
- Define retention, backup, restore, export, deletion, and incident response procedures.
- Encrypt data in transit and at rest; evaluate field-level encryption for particularly sensitive data.
- Minimize collection and document purposes, lawful basis, retention, processors, and user rights under applicable privacy laws, including the Philippine Data Privacy Act where applicable.

### Supply chain and release security
- Keep dependency audit, tests, and build as required CI checks.
- Add secret scanning, code scanning, dependency review, and pinned/verified third-party GitHub Actions.
- Protect the production branch with required reviews and passing checks; use separate preview and production credentials.
- Generate and retain release artifacts and deployment records; verify rollback procedures.
- Run authenticated integration tests against isolated non-production services.

### Operations and enterprise readiness
- Centralize security logs and alerts without storing secrets or unnecessary personal content.
- Define incident severity, response owners, containment, notification, recovery, and post-incident review.
- Establish tenant-aware audit logs for administrator and automation actions.
- Use permission tiers: Read Only, Assisted Work, Supervised Execution, and Restricted Autonomous.
- Provide visible pause/stop controls and approval gates for destructive, external, financial, or high-impact actions.
- Complete independent penetration testing and privacy/legal review before enterprise claims or launch.

## Current verified repository observations (code inspection only)

- Supabase authentication is checked by the chat and image API routes through the Supabase Auth user endpoint.
- AI endpoints call a database-backed per-account hourly usage-limit RPC.
- Personal Storage migration defines a private bucket and owner-folder policies.
- CI runs dependency audit at the high severity threshold, Vitest tests, and a production build.
- Pages deployment workflows are gated by repository environment variables.

These are code-level observations only. They do not confirm that the matching migrations are applied in production, Cloudflare settings are correct, runtime behavior is safe, or every database object has correct RLS.

## Release gates

A feature is not marked secure because code exists. Mark it **Passed** only after reproducible tests against the deployed or isolated target environment. Mark unknown controls **Not Tested**. Critical authorization, secret exposure, cross-tenant access, or data-loss failures block release.
