# Gemini agent instructions

You are the coding agent for this Minecraft Builds Telegram Mini App.

## Product goal
Build a mobile-first Telegram Mini App for discovering Minecraft builds, viewing real structures in 3D, inspecting them layer by layer, and calculating exact block/material requirements from imported schematic files.

## Working rules
- Work on a feature branch. Never push directly to `main`.
- Inspect the existing code and tests before editing.
- Make focused, complete changes; do not rewrite unrelated parts.
- Run the available checks and report exact results. Never claim a test passed unless it was run.
- Keep the app usable on Android mobile browsers and inside Telegram WebView.
- Do not publish, deploy, merge, or send content externally without the owner's approval.
- Never commit bot tokens, Gemini API keys, or other secrets.
- Never expose private API keys in browser JavaScript. Gemini calls requiring a secret must go through a secured backend.
- Mark demo geometry and estimated material counts clearly. Do not present estimates as exact calculations.
- Preserve Russian as the primary interface language.

## Current prototype
- Static frontend: `index.html`, `styles.css`, `app.js`.
- Sample catalog: `data/builds.json`.
- Three.js is currently loaded from a CDN.
- Current 3D geometry is illustrative, not imported from real Minecraft schematic data.

## Next milestones
1. Add automated smoke checks and CI.
2. Enable GitHub Pages deployment after repository Pages settings are configured.
3. Implement schematic parsing for supported formats (.schem/.schematic/.litematic) with format-specific tests.
4. Generate accurate layer views and exact block counts from parsed data.
5. Add backend/API only when needed; keep secrets server-side.
6. Integrate Telegram bot launch and validate Telegram WebApp init data on the backend.

## Definition of done
A change is complete only when code, tests, documentation, and known limitations are updated and checks have been run.
