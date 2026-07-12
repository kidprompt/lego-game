@../instruction/CLAUDE.md

# lego-game

## Notes specific to this project

- A React (Vite + `@cloudflare/vite-plugin`) free-build Lego brick sandbox, deployed as a Cloudflare Worker serving static assets (no backend/API, no `main` entry point in `wrangler.jsonc`).
- No canvas or 3D library — the baseplate and bricks are plain positioned `<div>`s in `src/App.jsx`, styled in `src/App.css`. The baseplate's stud texture is a repeating CSS `radial-gradient` background rather than one DOM node per stud (216 cells) for the plate itself; each *brick* does render one `.stud` div per stud since brick footprints vary and there are far fewer of them on screen at once.
- Click handling computes the target grid cell directly from the click event's own coordinates (`cellFromEvent`) rather than relying on a `hover` state set by a prior `mousemove`. Originally it read from `hover`, which meant a click with no preceding pointer movement over the baseplate (first click on a fresh page load, or any input path that fires `click` without `mousemove`) silently did nothing. `hover` is now only used to render the placement ghost preview.
- Click-to-place / click-to-remove is unified: clicking an empty valid cell places a brick using the selected color+shape; clicking any cell already covered by a brick removes that brick, regardless of the currently selected shape/color.
- `npm run dev` — local dev via Vite, Cloudflare-runtime-aware through the plugin.
- `npm run deploy` — builds (`vite build`) then `wrangler deploy`s the static assets.
