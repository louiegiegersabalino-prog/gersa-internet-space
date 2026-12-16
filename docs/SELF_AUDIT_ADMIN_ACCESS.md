# GERSA Self-Audit — internal admin access

The Self-Audit is displayed only inside a separate `/admin` Admin Dashboard. It is not a member-workspace section and cannot be invoked from ordinary GERSA chat. Every request to `/api/self-audit` is restricted to trusted GERSA administrators.

## Authorization rule

- The server verifies the bearer token with Supabase Auth.
- Access is granted only when the verified user's server-managed `app_metadata.role` is exactly `admin`.
- `user_metadata`, client-side state, hidden navigation links, email addresses, and request parameters are never accepted as proof of administrator status.
- Missing, invalid, or unknown roles are denied by default. Unauthorized requests receive a not-found response so the private endpoint is not advertised.
- The `/admin` route checks the signed-in session's server-managed `app_metadata.role` before rendering the Admin Dashboard. This is a user-interface gate, not the security boundary.
- The authorization middleware covers the Self-Audit endpoint, including trailing-slash variants. The endpoint handler independently checks `app_metadata.role` again as defense in depth.
- Reports are returned with no-store cache headers. This feature does not persist a separate audit-report archive.

## Administrator provisioning

No member is automatically promoted by this feature. Assign `app_metadata.role = "admin"` only to the intended operator account using a trusted server-side Supabase Auth Admin API process or another approved privileged administration path. Never put a service-role key in the browser, a Vite variable, a repository file, or a chat message. Do not set the role in a member-editable `user_metadata` field.

Before granting access, verify the account identity through the trusted operator process. After assigning the role, have the administrator sign out and sign back in so the refreshed Supabase session includes the updated app metadata. To revoke access, remove or change the server-managed role; the next API request will be denied.

## Verification required before production

- Confirm an ordinary member cannot see an Admin Dashboard entry in the workspace profile menu or open `/admin`.
- Confirm the Admin Dashboard is separate from the member workspace and only contains internal admin tools.
- Confirm ordinary member chat cannot trigger Self-Audit.
- Confirm a member receives a denial from direct API requests, including trailing-slash requests.
- Confirm a forged `user_metadata.role = "admin"` does not grant access.
- Confirm the intended operator with server-managed `app_metadata.role = "admin"` can open `/admin` and run an audit.
- Confirm ordinary chat, files, projects, image generation, and other member routes still work.
- Run CI and authenticated browser tests before merging. This PR does not change production or assign any administrator role.
