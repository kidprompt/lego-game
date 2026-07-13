@../instruction/CLAUDE.md

# lego-game

## Notes specific to this project

- A React (Vite + `@cloudflare/vite-plugin`) free-build Lego brick sandbox, deployed as a Cloudflare Worker serving static assets (no backend/API, no `main` entry point in `wrangler.jsonc`).
- Real 3D scene via `@react-three/fiber` + `@react-three/drei` (`OrbitControls`) + `three`, not a 2D/CSS mockup — drag to orbit the camera, scroll to zoom, bricks physically stack in height. `src/grid.js` holds pure, framework-free grid math (world↔grid conversion, per-cell height tracking, placement/removal legality) so it's testable independent of React/Three; `src/Scene.jsx` is the r3f scene (baseplate, `Brick`/`BrickMesh`, lighting, controls); `src/App.jsx` owns state (bricks, selected color/shape, build/erase mode) and the 2D sidebar.
- Stacking model: each grid cell (x, y) has a height (`heightAt` in `grid.js`) equal to the number of brick layers stacked there. Placing a footprint requires every cell it covers to be at the *same* height (`placementLevel` returns `null` otherwise) — this keeps bricks resting flat instead of floating over uneven ground, at the cost of disallowing bridging gaps (real Lego allows a brick to overhang if anchored elsewhere; this sandbox doesn't model that).
- Removal only allows the topmost brick in its footprint (`isTopmost`) — otherwise removing a lower brick would leave whatever was stacked on it floating with no supporting geometry underneath.
- Click-to-place / click-to-remove is mode-based (`Build` vs `Erase` toggle in the sidebar), not click-target-based like an earlier 2D version of this game — in 3D a click can land on the baseplate *or* the side/top of an existing brick, so there's no clean "empty cell vs. occupied cell" split the way there was on a flat grid. In Erase mode, clicking any brick removes it (if legal); Build mode places/stacks regardless of what was clicked.
- The baseplate's stud texture is a `THREE.CanvasTexture` generated at runtime from a 2D `<canvas>` (see `useBaseplateTexture` in `Scene.jsx`) rather than a downloaded image or per-stud geometry — keeps it dependency-free and cheap.
- Gotcha for future debugging: react-three-fiber's synthetic click needs a real pointerdown → pointerup → click sequence with correct `pointerId`/`buttons` on the *same* target to fire — a hand-built single `MouseEvent('click', ...)` (e.g. from a test script) silently no-ops with no console error. `onPointerMove` fires fine from a single synthetic event, which is what makes this confusing to debug — the raycasting isn't broken, only the click gesture is more particular. Real user input (mouse/touch) always produces a well-formed sequence, so this only bites synthetic/automated testing.
- `npm run dev` — local dev via Vite, Cloudflare-runtime-aware through the plugin.
- `npm run deploy` — builds (`vite build`) then `wrangler deploy`s the static assets.
