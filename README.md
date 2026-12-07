# scitools

A small, dependency-free web workspace for research mind maps and radar charts.

## Tools

- **Mind maps:** edit titles and notes directly on the canvas. Add connected ideas with a card's **+ Branch** button or press Tab while the card itself is focused. Click **Link**, then another idea, to connect them. Double-click empty canvas space for a new idea. The canvas is infinite: drag card padding or its grip to move it anywhere, including above or left of the starting view. Drag the background, scroll, or use the arrow keys to pan; Ctrl/Cmd + mouse wheel (or pinch) zooms around the pointer, and **Fit** frames every idea. The view is remembered on this device. Double-click a connection to remove it. Undo/redo buttons and Ctrl/Cmd+Z restore edits, movements, additions and deletions. Research references and colours remain available in the sidebar.
- **Radar charts:** compare multiple named, colour-coded experiments on shared axes. Use **+ Experiment** to copy the selected experiment, then choose its name, colour and independent values. All experiments are overlaid with a colour key and distinct line patterns; the key is included in PNG and SVG exports. Variables are added, renamed and removed across every experiment. Each has a 0–10 slider in 0.1 steps or an exact decimal field. At least three axes are required. Old saved charts migrate to Experiment 1 without losing values. The chart and legend grow to fit their labels.
- **Export:** tightly cropped SVGs and high-resolution PNGs with white or transparent backgrounds. Include or omit the document title and research. Exported cards are sized to their wrapped text, so short ideas stay compact and long notes are never cut off. PNGs default to 3× resolution; exceptionally large images are automatically reduced to fit browser canvas limits. Use SVG for lossless scaling of very large projects.
- **Menus and motion:** popups close when clicking outside them or pressing Esc. Cards, connections, menus, panels and toasts animate briefly; motion is disabled when the system requests reduced motion.
- **Local work:** autosave in browser storage and JSON project backups. No account, tracking, API keys, backend or external runtime dependencies. Save project files for durable backups; clearing browser storage removes autosaved work.

## Run locally

Requires Node.js 20+ for the build/tests and Python 3 for the development server.

```sh
npm test
npm run build
npm start
```

Open http://localhost:8145. Serve through HTTP rather than opening the HTML as a local file, because ES modules need an HTTP origin.

## Deploy to GitHub Pages

The repository includes `.github/workflows/pages.yml`, which tests, builds and deploys the static `dist/` folder on pushes to `main`.

1. Create a public repository named `scitools` and push this project to `main`.
2. In repository Settings → Pages, set the source to **GitHub Actions**.
3. Run the **Deploy scitools to GitHub Pages** workflow, or push a new commit.

Live site: https://blahajcoding.github.io/scitools/

Repository: https://github.com/blahajcoding/scitools

## Documents

Use PNG with the 3× preset for Word, Google Docs and slide decks. Use SVG when your document editor supports it, especially for large maps or charts. The exported graphic includes the document title unless **Include title** is unchecked; app controls, canvas dots and selection outlines are excluded. Transparent mode removes the page background but keeps card colours.

## Tests and current verification

`npm test` covers XML escaping, decimal values, long labels, variable counts up to 200, growing export bounds, research and title inclusion, export card heights, negative canvas coordinates, empty maps, safe colours, branch placement, connection validation and boundaries, undo/redo and removal of the promotional heading. `npm run build` copies the static files without a bundler.

GitHub Actions uses its preinstalled Chrome with the dependency-free `browser-smoke.mjs` script to verify canvas editing, infinite-canvas panning and zooming, popup dismissal, branching, links, undo/redo, properties, colours, radar values, independent experiments, shared variables, SVG decoding, canvas PNG encoding and mobile layout. The sandbox's local browser is still missing libraries. The repository deploys only after unit tests and Chrome smoke tests pass.
