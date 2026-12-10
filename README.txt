Ascent: adaptive maths trainer (standalone installable web app)

Run: serve this folder over HTTPS (or localhost), e.g. `python3 -m http.server`, then open index.html.
Install on Android: open the hosted URL in Chrome, menu > Install app. Works offline after the first load.
Progress is stored in the browser (localStorage).

index.html, manifest.webmanifest, sw.js, favicon.ico, apple-touch-icon.png, icons/ : app shell
dist/app.js, dist/app.css : built app
src/ : source (React + TypeScript). Adaptive engine: src/engine.ts. Question generators: src/skills*.ts, src/sk_*.ts.
Rebuild: node build.mjs (needs esbuild; React comes from a JS file exporting React, ReactJsxRuntime and ReactDomClient, set via the KIT env var).
