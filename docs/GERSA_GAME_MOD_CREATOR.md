# GERSA Game Mod Creator — product and safety blueprint

**Status:** Blueprint only; not implemented or connected to external services.
**Principle:** Free/open-source first. No paid API, paid hosting, billing, or external upload without explicit owner approval.

## Purpose

GERSA Game Mod Creator is a specialist workspace orchestrated by GERSA One Brain. It helps a member plan a mod, generate source files and assets, validate the project, and package a downloadable project. It must not claim that a mod is install-ready until the target project has actually built and passed the relevant validation.

## Supported project setup

The creator should collect and persist:
- Game and target edition (for example Minecraft Java vs Bedrock; do not mix their mod formats).
- Exact game version and compatible runtime/toolchain version.
- Loader/platform: Fabric, Forge, NeoForge, or server plugin platforms such as Paper/Spigot only when supported.
- Project name, package/namespace, mod ID, license choice, dependencies, and target environment (client, server, or both).
- Requested features, gameplay behavior, configuration options, permissions, and compatibility constraints.

A compatibility matrix must be maintained by game version, loader, and toolchain. Do not generate a Fabric project while labeling it Forge/NeoForge, or claim cross-loader compatibility without separate builds and tests.

## Generation workflow

1. **Understand:** One Brain clarifies the game/version/loader and converts the request into a feature specification.
2. **Plan:** Produce a file tree, dependency list, API usage plan, asset list, and implementation checklist.
3. **Generate:** Create source files, configuration, metadata, recipes/registries, and assets appropriate to the chosen platform.
4. **Validate:** Run static checks and, where a secure build runner exists, compile/build against the exact selected toolchain. Report warnings and errors.
5. **Package:** Produce a ZIP containing source, build files, assets, README, license, and reproducible build instructions.
6. **Deliver:** Save the project to the member's private My Files area and provide a downloadable artifact.

## Important creator capabilities

- Prompt-to-mod specification and code generation with clear file-by-file explanations.
- File tree preview and editable source files.
- Templates for common features (items, blocks, entities, recipes, commands, events, GUIs, configuration) only when supported by the selected loader/version.
- Asset creation or import for textures, icons, sounds, and models; preserve source/license/provenance metadata.
- Dependency/version compatibility checks and warnings for conflicting mods.
- Build logs, validation status, and reproducible build instructions.
- Project versioning, safe regeneration of selected files, and diff/restore before overwriting user edits.
- Downloadable source ZIP; optional compiled artifact only after a successful build.

## Security and trust requirements

- Treat prompts, imported archives, source code, build scripts, and mod dependencies as untrusted input.
- Do not execute generated or uploaded code on the web request process. Use an isolated, resource-limited build runner with no secrets and restricted network access.
- Scan archive paths to prevent zip-slip/path traversal; reject symlinks or unsafe paths where unsupported.
- Enforce file-size, CPU, memory, execution-time, and dependency limits.
- Pin dependency versions and verify package sources/checksums where possible. Flag unknown or abandoned dependencies.
- Never include API keys, service-role keys, user tokens, or environment secrets in generated projects or build logs.
- Require user review before installing, publishing, or distributing a mod.
- Keep projects private and owner-scoped in Supabase Storage/RLS. Do not make project buckets public by default.

## Truthful status labels

Use distinct states:
- **Draft generated:** source files were created but not built.
- **Static checks passed:** lint/schema/basic checks passed; no claim of successful game launch.
- **Build passed:** the exact configured build command completed successfully.
- **Runtime tested:** launched in a controlled matching game/loader environment and the declared test passed.
- **Install-ready:** only after build and required runtime checks succeed for the stated target version.

If no build runner or game runtime is available, say so clearly and provide manual build/test instructions. Never fabricate test output or a successful build.

## Architecture boundaries

- One Brain handles intent understanding, clarification, task planning, and safe tool routing.
- Game Mod Creator owns project files, code/assets, compatibility checks, build logs, and ZIP packaging.
- A dedicated server-side job API coordinates isolated builds; long-running builds must not run inside a normal Pages request.
- Admin-only operational dashboards may show global build usage, queue health, abuse signals, and resource consumption. Members can see only their own projects and jobs.
- Start with local file generation and static validation. Add remote builds only after the isolated runner, resource controls, privacy review, and cost ceiling are approved.

## Suggested delivery stages

A. Project specification, loader/version matrix, file-tree preview, and source generation.
B. Safe ZIP packaging, private My Files storage, versioning, and downloadable source.
C. Static validation and dependency/security checks.
D. Isolated build runner with strict resource and network limits.
E. Runtime testing, templates, and supported asset-generation workflows.

## Reference inspiration

The reviewed AI Minecraft mod-maker listings demonstrate useful interaction patterns: natural-language mod requests, game/loader selection, no-code onboarding, template-based generation, and downloadable project artifacts. Treat third-party product claims as inspiration only; do not assume their generated code is correct, compatible, free, or licensed for reuse. GERSA should generate its own implementation and validate against official loader/game documentation.
