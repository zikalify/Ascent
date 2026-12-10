Ascent: adaptive maths trainer (standalone installable web app)

Run: serve this folder over HTTPS (or localhost), e.g. `python3 -m http.server`, open index.html.
Install on Android: open the hosted URL in Chrome, menu > Install app. Works offline after the first load.
Progress is stored in the browser (localStorage) under the key 'mq.model.v1'.

STORAGE CONTRACT: never rename or re-prefix the storage keys. An update must
always find the existing save; generation 18 broke this and wiped visible
progress. src/instinct-shim.ts migrates saves left under the old 'ascent:'
prefix back to the bare keys. Release gate: before shipping an update, verify
an existing save survives it.

index.html, manifest.webmanifest, sw.js, favicon.ico, apple-touch-icon.png, icons/ : app shell
dist/app.js, dist/app.css : built app
src/ : source (React + TypeScript). Adaptive engine: src/engine.ts. Question generators: src/skills1-3.ts.
Rebuild: node build.mjs (needs esbuild; React comes from a JS file exporting React, ReactJsxRuntime and ReactDomClient, set via the KIT env var).
