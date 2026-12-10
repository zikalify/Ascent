# Ascent — Adaptive Maths Trainer (standalone)

A self-contained copy of the Ascent maths trainer: 92 skills from number basics
to graduate maths, each with a step-by-step guide that assumes no prior knowledge.

## Run it

Serve the folder with any static file server and open index.html:

    npx serve .
    # or
    python3 -m http.server

Opening index.html directly from disk mostly works too, but a server is needed
for the offline service worker and app icons.

## Contents

- index.html, manifest.webmanifest, sw.js — the app shell (sw.js caches
  everything for offline use; cache version ascent-v15)
- dist/app.js, dist/app.css — the built app
- icons/ — app icons
- src/ — the TypeScript source (for reference; not needed to run)
- build.mjs — rebuilds dist/ from src/ (npm install, then node build.mjs)
