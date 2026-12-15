export type Visual =
  | { k: 'rect'; w: string; h: string; ask?: string }
  | { k: 'lshape'; W: string; H: string; w: string; h: string }
  | { k: 'rtri'; v: string; b: string; c: string; ang?: string }
  | { k: 'tri3'; angles: [string, string, string] }
  | { k: 'straight'; angles: [string, string] }
  | { k: 'circle'; label: string; mode: 'r' | 'd' }
  | { k: 'graph'; line?: { m: number; c: number }; unitGrid?: boolean; pts?: { x: number; y: number; label?: string }[]; xr: [number, number]; yr: [number, number] }
  | { k: 'bars'; labels: string[]; values: number[]; step: number; unit?: string }
  | { k: 'table'; head: string[]; rows: (string | number)[][] }
  | { k: 'emoji'; items: { e: string; n: number }[] }
  | { k: 'cuboid'; l: string; w: string; h: string }
  | { k: 'cyl'; r: string; h: string }
  | { k: 'thermo'; vals: number[] };

export type Kind = 'num' | 'frac' | 'expr' | 'set' | 'list' | 'mc' | 'sf' | 'matrix' | 'tuple' | 'complex' | 'interval' | 'plot';

export interface PlotSpec { mode: 'line' | 'points'; xr: [number, number]; yr: [number, number]; max?: number; fn?: string }

export interface Q {
  prompt: string;
  kind: Kind;
  ans: any; // number for num; [n,d] for frac; list for set/list; expression for expr; index for mc; [a,n] for sf
  disp: string; // answer as text shown to the learner
  steps: string[]; // worked solution for this exact question
  visual?: Visual;
  choices?: string[];
  note?: string; // answer-format instruction
  unit?: string; // placeholder hint
  tol?: number;
  dims?: [number, number]; // matrix rows, cols
  col?: boolean; // tuple shown as a column vector
  keys?: 'radical'; // only the symbol needed for numeric radical answers
  pad?: 'calc'; // maths keypad
  useE?: boolean; // e is the constant 2.718...
  plot?: PlotSpec;
  calc?: boolean; // a calculator is allowed (the answer is a rounded decimal)
  meta?: any; // parameters for independent verification
  mustMatch?: RegExp;
  mustMsg?: string;
}

export interface Skill {
  id: string;
  name: string; // short style name, e.g. "Adding fractions"
  topic: string;
  lo: number; // difficulty band on the global 1-10 scale
  hi: number;
  pre: string[]; // building-block skills
  guide: { title: string; steps: string[]; tip?: string };
  gen: (t: number, r: Rng) => Q; // t = position inside the band, 0..1
}

export interface Rng {
  f: () => number;
  i: (a: number, b: number) => number;
  pick: <T>(a: T[]) => T;
  shuffle: <T>(a: T[]) => T[];
}

export function makeRng(seed: number): Rng {
  let s = seed >>> 0;
  const f = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const i = (a: number, b: number) => a + Math.floor(f() * (b - a + 1));
  const pick = <T,>(a: T[]) => a[Math.floor(f() * a.length)];
  const shuffle = <T,>(a: T[]) => { const x = a.slice(); for (let k = x.length - 1; k > 0; k--) { const j = Math.floor(f() * (k + 1)); [x[k], x[j]] = [x[j], x[k]]; } return x; };
  return { f, i, pick, shuffle };
}
