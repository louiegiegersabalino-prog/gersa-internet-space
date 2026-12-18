# GERSA PWA and offline scope

## Implemented in this branch

- A web app manifest with GERSA name, theme, standalone display mode, and the existing SVG brand icon.
- Production-only service worker registration.
- A small offline app shell cache for the public homepage, manifest, favicon, and same-origin versioned Vite assets.
- Network-first navigation with the cached public homepage as the offline fallback.
- Cloudflare Pages baseline security headers.
- The service worker does not intercept non-GET requests, cross-origin requests, `/api/*`, or `/auth/*`.

## Deliberately not cached

- Supabase requests or authentication sessions.
- Access tokens, secrets, or account information.
- Private My Files objects or generated images.
- Conversation history, drama projects, or other member records.
- API responses and AI outputs.

This boundary is intentional: an offline shell must not accidentally turn private account data into shared browser cache entries.

## Not implemented yet

- Offline sign-in or account recovery.
- Offline access to private files or conversation history.
- Background synchronization or queued uploads.
- Local AI inference or downloadable model weights.
- Native Windows, macOS, Android, or iOS applications.
- Full installability validation across browsers and operating systems.

The current PWA work provides a cached public shell only. GERSA AI still needs an internet connection, valid account session, configured provider, and available usage quota.
