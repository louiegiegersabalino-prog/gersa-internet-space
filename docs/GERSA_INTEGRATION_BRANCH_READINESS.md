# GERSA Integration Branch Readiness

## Foundation and preserved behavior

This integration branch is based on the One Brain production implementation from PR #87. It retains the production /api/chat handler and its One Brain orchestration, bounded owned-conversation context, image result response, attachment hydration, optional attachment-column fallback, and stale conversation-load protection.

## Ported work

- Admin-only Self-Audit middleware and handler from PR #90.
- Separate Admin Dashboard and Self-Audit UI components.
- Server-managed Supabase app_metadata.role === admin checks in the UI gate, middleware, and handler.
- Admin isolation and endpoint authorization regression tests.
- Mobile layout safety CSS from PR #88.
- One shared composer component used by Overview, AI Studio, and the floating Assistant.
- One shared conversation message renderer used by the same three entry points.
- The separate Image button was removed. Image requests must be expressed in the same chat box and are handled through the One Brain /api/chat response path.

## Important security boundary

No user account is automatically promoted to administrator. A member-editable user_metadata role is not trusted. The intended operator must be provisioned through an approved trusted server-side Supabase Auth Admin process. No service-role key is stored in browser code, repository files, or this branch.

## Verification status

- Static source integration completed on this branch.
- Latest verified head `13d75ae002e4f9adeb72a2dd4aca3ffbab0a8d8b`: GitHub CI passed; 64 test files and 518 tests passed; `npm audit --audit-level=high` reported zero vulnerabilities; Vite production build completed successfully.
- The Pages preview-build workflow was skipped because its explicit `CLOUDFLARE_PREVIEW_DEPLOY_ENABLED == 'true'` gate was not enabled. That workflow only builds and uploads a one-day preview bundle; it does not itself deploy a Cloudflare Pages preview.
- The production browser session was confirmed as a signed-in ordinary member. This verifies the member workspace is reachable, but it is not an authenticated admin test and it is not a real-device mobile test.
- Unit tests verify that a server-managed `app_metadata.role === 'admin'` is required and that member-editable `user_metadata.role` cannot grant access. A real admin session and member denial against the deployed endpoint remain to be verified.
- Desktop and mobile browser acceptance remains required; CSS import is not proof of real-device behavior. The earlier phone preview was blocked by Cloudflare Access before reaching the GERSA login.
- The attachment-column migration remains a separate database operation and must not be applied automatically as part of this code integration. The private storage bucket and per-user policies are defined in the earlier storage migration; the live database state has not been inspected.
- No production deployment, database migration, billing change, or administrator role change is included.