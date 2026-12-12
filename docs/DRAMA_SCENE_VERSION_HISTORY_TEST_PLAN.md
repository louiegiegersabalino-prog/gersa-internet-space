# Drama Scene Version History — Safe Test Plan

This checklist is for a disposable, non-production Supabase project only. It does not authorize or describe applying the migration to the live GERSA project.

## 1. Prepare an isolated test environment

- Create or select a separate Supabase project used only for testing.
- Confirm its project URL is different from the production project URL.
- In the GitHub `preview-build` environment, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the isolated test project only before enabling a non-draft Pages preview.
- Do not copy production service-role keys into frontend variables. The browser must use only the publishable/anon key.
- Keep production environment variables and Cloudflare production settings unchanged.

## 2. Apply migrations to the test project

Apply the existing Drama Creator foundation migration first:

1. `supabase/migrations/20261210000100_create_drama_creator_foundation.sql`
2. `supabase/migrations/20261212000000_drama_scene_version_history.sql`

Do not apply either migration to production as part of this test.

## 3. Prepare test accounts and data

- Create two authenticated test users, Owner A and Owner B, in the isolated project.
- Sign in as Owner A and create a Drama project with at least one episode and one scene.
- Record the scene's initial version number (expected initial value: 1).
- Sign in as Owner B in a separate browser session.

## 4. Verify expected behavior

| Test | Action | Expected result |
| --- | --- | --- |
| First revision | As Owner A, edit and save a scene | Save succeeds; scene version increments from 1 to 2 |
| Snapshot | Open scene history as Owner A | Version 1 appears with the pre-edit title, purpose, location, time, duration, action, dialogue, and prompts |
| Second revision | Edit and save the same scene again | Save succeeds; version increments to 3 and version 2 is recorded |
| Stale edit | Open the same scene in two Owner A sessions; save from session 1, then save the old draft from session 2 | Second save is rejected as stale; unsaved draft remains visible and is not silently discarded |
| Owner isolation | As Owner B, attempt to view Owner A's project and scene history | Owner A's records are not visible or accessible |
| Direct snapshot insert | As an authenticated client, attempt a direct insert into `drama_scene_versions` | Insert is rejected; snapshots are created only through the owner-checked revision RPC |
| Unauthenticated call | Call the revision RPC without a signed-in user | Request is rejected |

## 5. Record evidence before considering rollout

- Record the test project reference (never its secret keys), migration application result, test account labels, and pass/fail result for each row.
- Capture relevant browser console/network errors without including access tokens or personal data.
- If any test fails, stop and fix it on a feature branch; do not work around the failure by weakening RLS or granting client write access to the history table.
- Confirm the preview build is using the isolated test project's URL before testing any create, edit, or delete operation.

## Release gate

Scene version history is not production-ready solely because static tests and the website build pass. Require successful runtime verification of every test above, a final code/security review, and explicit approval before any production migration or deployment.
