# GERSA Visual Engine — 2D Prototype

This is an isolated, static prototype served from `/gersa-visual-engine/`. It does not alter the React workspace, One Brain APIs, database schema, authentication, storage, provider settings, or production configuration.

## Included in this first slice

- Browser-local 1024 × 640 canvas
- Freehand pen, line, rectangle, ellipse, text, and eraser tools
- Import PNG, JPEG, and WebP images for local editing/overlays
- Undo (last 25 canvas states), clear, and PNG export
- Responsive editor layout

## Explicitly not connected yet

- AI image generation or image-to-image editing
- One Brain capability registration or API routes
- Cloud project persistence, member storage, or account sync
- 3D scene editing / model export
- Paid providers, API keys, external scripts, or third-party services

## Design direction

Keep this as a separate specialist prototype. Once the browser workflow is accepted, define a versioned Visual Engine capability contract and connect it through the existing One Brain production composition. Do not create a second router, auth system, quota system, database, or storage layer.
