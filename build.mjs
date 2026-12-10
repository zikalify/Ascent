// Build: node build.mjs  (needs esbuild; React is taken from kit.js, path below)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const esbuild = require(process.env.ESBUILD || '/usr/lib/node_modules/tsx/node_modules/esbuild');
const kit = process.env.KIT || '/skills/platform/files/render/page-kit/kit.js';
const names = ['useState','useEffect','useLayoutEffect','useMemo','useCallback','useRef','useId','useReducer','useContext','createElement','createContext','Fragment','forwardRef','memo','Children','isValidElement','cloneElement','StrictMode'];
const shims = {
  react: `import { React } from ${JSON.stringify(kit)}; export default React; export const { ${names.join(',')} } = React;`,
  'react/jsx-runtime': `import { ReactJsxRuntime as j } from ${JSON.stringify(kit)}; export const { jsx, jsxs, Fragment } = j;`,
  'react-dom/client': `import { ReactDomClient as d } from ${JSON.stringify(kit)}; export const { createRoot } = d;`,
};
await esbuild.build({
  entryPoints: ['src/main.tsx'], bundle: true, minify: true, format: 'iife', outfile: 'dist/app.js', jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'info',
  plugins: [{ name: 'shim', setup(b) {
    b.onResolve({ filter: /^(react|react\/jsx-runtime|react-dom\/client)$/ }, a => ({ path: a.path, namespace: 'shim' }));
    b.onLoad({ filter: /.*/, namespace: 'shim' }, a => ({ contents: shims[a.path], loader: 'js', resolveDir: '/' }));
  } }],
});
await esbuild.build({ entryPoints: ['src/style.css'], bundle: true, minify: true, outfile: 'dist/app.css', loader: { '.css': 'css' }, logLevel: 'info' });
console.log('Done');
