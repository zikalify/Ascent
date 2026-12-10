// Standalone build for the Ascent maths trainer zip.
// Bundles src/main.tsx with a local shim for @instinct/files.
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'fs';

mkdirSync('dist', { recursive: true });
mkdirSync('shim', { recursive: true });

writeFileSync('shim/instinct-files.ts', `
import React, { useState, useEffect } from 'react';
export function FileRouter({ children }: { children: React.ReactNode }) { return React.createElement(React.Fragment, null, children); }
export function useLocalState<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void, boolean] {
  const [val, setVal] = useState<T>(() => {
    try { const s = localStorage.getItem(key); if (s != null) return JSON.parse(s); } catch { /* ignore */ }
    return initial;
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ } }, [key, val]);
  return [val, setVal, { ready: true }];
}
`);

await build({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  outfile: 'dist/app.js',
  format: 'iife',
  minify: true,
  jsx: 'automatic',
  alias: { '@instinct/files': './shim/instinct-files.ts' },
  loader: { '.png': 'dataurl', '.jpg': 'dataurl' },
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'info',
});
await build({
  entryPoints: ['src/style.css'],
  bundle: true,
  outfile: 'dist/app.css',
  minify: true,
  logLevel: 'info',
});
console.log('built');
