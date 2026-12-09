import { Q, Rng } from './types';

export const gcdN = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };
export interface Fr { n: number; d: number }
export const fr = (n: number, d = 1): Fr => { if (d < 0) { n = -n; d = -d; } const g = gcdN(n, d) || 1; return { n: n / g, d: d / g }; };
export const fadd = (a: Fr, b: Fr) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
export const fsub = (a: Fr, b: Fr) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
export const fmulF = (a: Fr, b: Fr) => fr(a.n * b.n, a.d * b.d);
export const fdivF = (a: Fr, b: Fr) => fr(a.n * b.d, a.d * b.n);
export const frVal = (a: Fr) => a.n / a.d;
export const MINUS = '\u2212';
// markup for a rational number: integers plain, fractions as stacked fractions
export const frS = (a: Fr): string => a.d === 1 ? (a.n < 0 ? MINUS + -a.n : String(a.n)) : (a.n < 0 ? MINUS : '') + `@(${Math.abs(a.n)}|${a.d})`;
export const iS = (n: number): string => n < 0 ? MINUS + -n : String(n);
// signed term helpers for writing polynomials
export const sgn = (n: number) => (n < 0 ? ` ${MINUS} ` : ' + ');
export const absN = (n: number) => String(Math.abs(n));
export const mat = (rows: string[][]) => `@mat(${rows.map(r => r.join(',')).join(';')})`;
export const det = (rows: string[][]) => `@det(${rows.map(r => r.join(',')).join(';')})`;
export const intMat = (m: number[][]) => mat(m.map(r => r.map(iS)));
export const frMat = (m: Fr[][]) => mat(m.map(r => r.map(frS)));
export const lcm = (a: number, b: number) => (a / gcdN(a, b)) * b;
export const fnum = (n: number, dp = 4) => String(Math.round(n * 10 ** dp) / 10 ** dp);
export const lerp = (t: number, a: number, b: number) => Math.round(a + (b - a) * t);

export const numQ = (prompt: string, ans: number, steps: string[], extra: Partial<Q> = {}): Q =>
  ({ prompt, kind: 'num', ans, disp: iS(ans), steps, ...extra });
export const fracQ = (prompt: string, a: Fr, steps: string[], extra: Partial<Q> = {}): Q =>
  ({ prompt, kind: 'frac', ans: [a.n, a.d], disp: frS(a), steps, note: 'Give the answer as a fully simplified fraction, such as 3/4.', ...extra });
export const pickNZ = (r: Rng, a: number, b: number) => { let v = 0; while (!v) v = r.i(a, b); return v; };
