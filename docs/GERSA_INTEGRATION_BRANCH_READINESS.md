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
- Automated CI, dependency audit, and production build must pass on the final head before merge.
- Authenticated browser tests must verify that a normal member cannot open /admin or call /api/self-audit, including trailing-slash requests.
- An authorized admin session must be tested only after the operator role is explicitly provisioned.
- Desktop and mobile browser acceptance remains required; CSS import is not proof of real-device behavior.
- The attachment storage migration is still a separate database operation and must not be applied automatically as part of this code integration.
- No production deployment, database migration, billing change, or administrator role change is included.