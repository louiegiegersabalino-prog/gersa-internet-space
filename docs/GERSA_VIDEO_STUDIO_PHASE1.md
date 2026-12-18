# GERSA Video Studio — implementation phase 1

**Branch:** `feat/gersa-video-studio-foundation`  
**Base:** PR #93 head `590edb1352ed2cdd68eea4dca65bb4143dda7892`  
**Scope:** Additive member-facing storyboard and production-planning foundation. This document does not authorize merge, deployment, paid services, or database changes.

## Implemented in this phase

- Reframed the existing manual media test lab as **GERSA Video Studio** with Meta AI as the first provider test option.
- Added a project brief with title, creative idea, visual style, aspect-ratio target, resolution target, frame-rate target, and container target.
- Added a scene builder with up to 40 ordered scenes, title, duration, camera direction, action, visual-generation prompt, and audio/dialogue notes.
- Added scene reorder and removal controls.
- Added browser-local draft persistence scoped by signed-in user ID. This is local to the current browser/device; it is not cloud sync or a server backup.
- Added production-plan preview, copy, and plain-text export.
- Added a direct navigation link to the existing My Files area. My Files already supports private account-scoped uploads of supported image/video formats, including MP4 and WEBM, up to 50 MB per file.
- Added manual provider handoff options for Meta AI (default first test), Kling AI, Runway, and Google Vids / Veo, plus a per-provider result scorecard. The member copies the production plan and generates manually; GERSA does not automatically transfer private files or prompts.
- Added pure helper tests for scene defaults, normalization bounds, reordering, and production-plan export.

## Explicit limitations

- This phase does **not** render or edit video inside GERSA.
- The scene list is a storyboard/pre-production sequence, not a media timeline with clip tracks.
- No automatic extraction of media from My Files into a scene is implemented yet.
- No cloud project table, database migration, RLS policy change, or cross-device draft synchronization was added.
- No audio assembly, transitions, captions renderer, MP4/WEBM encoder, or final video export exists yet.
- Resolution, frame-rate, aspect-ratio and container fields are requested output targets only. The external provider may not support the exact selected values.
- No paid API, subscription, billing, external editor, or automatic provider integration was connected. Provider access and free credits depend on each account and region; users must check charges before generating.

## Recommended next phases

1. Verify the storyboard on desktop and mobile and test local draft restore/export.
2. Add a safe media picker that references the user's existing private My Files assets, without exposing public URLs or weakening storage policies.
3. Design a real clip timeline and preview model.
4. Select a rendering engine only after checking capability, license, device/resource requirements, and cost. Do not enable a paid service without explicit owner approval.
5. Add audio assembly, captions, transitions, rendering queue, progress, cancellation, and export only when the engine is validated.
6. Add cloud-synced project persistence only after a separate schema/RLS review and approval.

## Release boundary

Changes remain on a separate feature branch and should be reviewed through a pull request. Do not merge or deploy automatically. No production data, auth roles, Cloudflare settings, or Supabase policies were changed.
