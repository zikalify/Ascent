// Tiny expression parser/evaluator used to check algebra answers by numeric equivalence.
export type Env = Record<string, number>;
type Tok = { t: 'num' | 'id' | 'op'; v: string };

export function normalise(s: string): string {
  return s
    .replace(/[−–—]/g, '-').replace(/[×·∙]/g, '*').replace(/÷/g, '/').replace(/√/g, 'sqrt').replace(/π/g, 'pi')
    .replace(/[⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^(' + m.replace(/⁻/g, '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, d => '0123456789'['⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)]) + ')').replace(/\s+/g, '').replace(/\*\*/g, '^').toLowerCase();
}

const FUNCS = ['arcsin', 'arccos', 'arctan', 'sqrt', 'sin', 'cos', 'tan', 'exp', 'ln', 'log', 'abs'];
const FN: Record<string, (x: number) => number> = { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: Math.log, log: Math.log10, abs: Math.abs, arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan };
export interface Opts { e?: boolean }

function tokenise(s: string): Tok[] | null {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      const txt = s.slice(i, j);
      if ((txt.match(/\./g) || []).length > 1 || txt === '.') return null;
      out.push({ t: 'num', v: txt });
      i = j;
    } else if (/[a-z]/.test(c)) {
      const fn = FUNCS.find(f => s.startsWith(f, i));
      if (fn) { out.push({ t: 'id', v: fn }); i += fn.length; }
      else if (s.startsWith('pi', i)) { out.push({ t: 'id', v: 'pi' }); i += 2; }
      else { out.push({ t: 'id', v: c }); i++; }
    } else if ('+-*/^()'.includes(c)) { out.push({ t: 'op', v: c }); i++; }
    else return null;
  }
  return out;
}

export interface Parsed { eval: (env: Env) => number; vars: string[] }

export function parseExpr(raw: string, opts: Opts = {}): Parsed | null {
  let s = normalise(raw);
  if (s.includes('=')) s = s.slice(s.lastIndexOf('=') + 1);
  if (!s) return null;
  const tk = tokenise(s);
  if (!tk) return null;
  const toks: Tok[] = tk;
  let p = 0;
  const vars = new Set<string>();
  type F = (e: Env) => number;
  const peek = () => toks[p];
  const isOp = (v: string) => peek() && peek().t === 'op' && peek().v === v;
  const startsFactor = () => { const k = peek(); return !!k && (k.t === 'num' || k.t === 'id' || (k.t === 'op' && k.v === '(')); };
  function expr(): F {
    let l = term();
    while (isOp('+') || isOp('-')) {
      const op = toks[p++].v; const r = term(); const a = l;
      l = op === '+' ? e => a(e) + r(e) : e => a(e) - r(e);
    }
    return l;
  }
  function term(): F {
    let l = unary();
    for (;;) {
      if (isOp('*') || isOp('/')) {
        const op = toks[p++].v; const r = unary(); const a = l;
        l = op === '*' ? e => a(e) * r(e) : e => a(e) / r(e);
      } else if (startsFactor()) {
        const r = power(); const a = l; l = e => a(e) * r(e);
      } else break;
    }
    return l;
  }
  function unary(): F {
    if (isOp('-')) { p++; const a = unary(); return e => -a(e); }
    if (isOp('+')) { p++; return unary(); }
    return power();
  }
  function power(): F {
    const b = atom();
    if (isOp('^')) {
      p++;
      const ex = isOp('-') ? (p++, (() => { const a = power(); return (e: Env) => -a(e); })()) : power();
      return e => Math.pow(b(e), ex(e));
    }
    return b;
  }
  function atom(): F {
    const k = toks[p++];
    if (!k) throw new Error('eof');
    if (k.t === 'num') { const v = parseFloat(k.v); return () => v; }
    if (k.t === 'id') {
      if (k.v === 'pi') return () => Math.PI;
      if (FN[k.v]) {
        const f = FN[k.v];
        if (!isOp('(')) { const a = power(); return e => f(a(e)); }
        p++; const a = expr(); if (!isOp(')')) throw new Error('paren'); p++;
        return e => f(a(e));
      }
      if (k.v === 'e' && opts.e) return () => Math.E;
      vars.add(k.v); const n = k.v; return e => (e[n] ?? NaN);
    }
    if (k.v === '(') { const a = expr(); if (!isOp(')')) throw new Error('paren'); p++; return a; }
    throw new Error('bad');
  }
  try {
    const f = expr();
    if (p !== toks.length) return null;
    return { eval: f, vars: [...vars] };
  } catch { return null; }
}

export function numberValue(raw: string, opts: Opts = {}): number | null {
  const pe = parseExpr(raw, opts);
  if (!pe || pe.vars.length) return null;
  const v = pe.eval({});
  return Number.isFinite(v) ? v : null;
}

export function equivalent(a: Parsed, b: Parsed): boolean {
  const vars = [...new Set([...a.vars, ...b.vars])];
  const pts = [0.7, 1.3, 2.1, 3.7, 1.9, 2.9];
  for (let i = 0; i < 6; i++) {
    const env: Env = {};
    vars.forEach((v, j) => { env[v] = pts[(i + j * 2) % pts.length] + (i * 0.13) + j * 0.31; });
    const x = a.eval(env), y = b.eval(env);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    if (Math.abs(x - y) > 1e-6 * Math.max(1, Math.abs(x), Math.abs(y))) return false;
  }
  return true;
}
