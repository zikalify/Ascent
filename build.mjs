// Build: node build.mjs  (needs esbuild; React comes from the page kit)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const esbuild = require(process.env.ESBUILD || '/usr/lib/node_modules/tsx/node_modules/esbuild');
const kit = process.env.KIT || '/skills/platform/files/render/page-kit/kit.js';
const names = ['useState','useEffect','useLayoutEffect','useMemo','useCallback','useRef','useId','useReducer','useContext','createElement','createContext','Fragment','forwardRef','memo','Children','isValidElement','cloneElement','StrictMode'];
const shims = {
  react: `import { React } from 'page-kit'; export default React; export const { ${names.join(',')} } = React;`,
  'react/jsx-runtime': `import { ReactJsxRuntime as j } from 'page-kit'; export const { jsx, jsxs, Fragment } = j;`,
  'react-dom/client': `import { ReactDomClient as d } from 'page-kit'; export const { createRoot } = d;`,
};
const shimPlugin = {
  name: 'react-shims',
  setup(b) {
    b.onResolve({ filter: /^page-kit$/ }, () => ({ path: kit }));
    for (const [mod, code] of Object.entries(shims)) {
      b.onResolve({ filter: new RegExp('^' + mod.replace(/\//g, '\\/') + '$') }, () => ({ path: mod, namespace: 'shim' }));
      b.onLoad({ filter: /.*/, namespace: 'shim' }, (a) => (a.path === mod ? { contents: code, loader: 'js' } : null));
    }
  },
};
await esbuild.build({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  outdir: 'dist',
  entryNames: 'app',
  jsx: 'automatic',
  minify: true,
  target: ['es2020'],
  loader: { '.woff2': 'file', '.png': 'file' },
  plugins: [shimPlugin],
  logLevel: 'info',
});
console.log('built');
