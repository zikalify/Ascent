import { build } from 'esbuild';
await build({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  outdir: 'dist',
  alias: { '@instinct/files': './shim/files.tsx' },
  jsx: 'transform',
  define: { 'process.env.NODE_ENV': '"production"' },
  minify: true,
  target: ['es2020'],
  loader: { '.woff2': 'file', '.png': 'file' },
});
console.log('built');
