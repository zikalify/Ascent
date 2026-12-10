import { build } from 'esbuild';
await build({ entryPoints: ['src/main.tsx'], bundle: true, outdir: 'dist', entryNames: 'app', jsx: 'automatic', minify: true, target: ['es2020'], format: 'iife', logLevel: 'info' });
