import { Q, Rng, Skill, makeRng } from './types';
import { skills1, gcd } from './skills1';
import { skills2 } from './skills2';
import { skills3 } from './skills3';
import { skillsLA } from './sk_la';
import { skillsAN } from './sk_an';
import { skillsNT } from './sk_nt';
import { skills6 } from './skills6';
import { equivalent, normalise, numberValue, parseExpr } from './expr';
import { REQUIRED } from './progression-map';

export const SKILLS: Skill[] = [...skills1, ...skills2, ...skills3, ...skills6, ...skillsLA, ...skillsAN, ...skillsNT].map(s => ({ ...s, pre: REQUIRED[s.id] }));
export const SKILL_BY_ID: Record<string, Skill> = Object.fromEntries(SKILLS.map(s => [s.id, s]));

// Reject broken maps before the app can put a learner behind an impossible gate.
const checked = new Set<string>(), checking = new Set<string>();
function assertNode(id: string) {
  if (checked.has(id)) return;
  if (checking.has(id) || !Object.prototype.hasOwnProperty.call(SKILL_BY_ID, id) || !Array.isArray(REQUIRED[id])) throw new Error(`Invalid prerequisite: ${id}`);
  checking.add(id);
  if (new Set(REQUIRED[id]).size !== REQUIRED[id].length) throw new Error(`Duplicate prerequisite: ${id}`);
  for (const parent of REQUIRED[id]) assertNode(parent);
  checking.delete(id); checked.add(id);
}
if (Object.keys(REQUIRED).length !== SKILLS.length) throw new Error('Incomplete skill map');
for (const id of Object.keys(REQUIRED)) assertNode(id);

// ---------------- Answer checking ----------------
export type Verdict = { status: 'correct' | 'wrong' | 'retry'; msg?: string };

function parseList(s: string): number[] | null {
  const cleaned = normalise(s).replace(/[a-z]=/g, ',').replace(/and|or/g, ',').replace(/[;:|]/g, ',').replace(/[()°]/g, '');
  const parts = cleaned.split(',').map(p => p.trim()).filter(Boolean);
  if (!parts.length) return null;
  const out: number[] = [];
  for (const p of parts) { const v = numberValue(p); if (v === null) return null; out.push(v); }
  return out;
}

const INF = /^([+-]?)(∞|inf|infinity)$/;
function cellValue(raw: string, opts?: { e?: boolean }): number | null {
  const t = normalise(String(raw)).replace(/[£$€₱¥₹₩%°]/g, '');
  const m = t.match(INF); if (m) return m[1] === '-' ? -Infinity : Infinity;
  return numberValue(t, opts);
}
const near = (a: number, b: number, tol = 1e-6) => (a === b) || Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

function checkWidget(q: Q, input: string): Verdict {
  let data: any;
  try { data = input ? JSON.parse(input) : null; } catch { data = null; }
  const need: Verdict = { status: 'retry', msg: 'Fill every box.' };
  const bad: Verdict = { status: 'retry', msg: "Can't read that answer." };
  if (q.kind === 'matrix' || q.kind === 'tuple' || q.kind === 'complex') {
    const want: number[] = q.kind === 'matrix' ? (q.ans as number[][]).flat() : (q.ans as number[]);
    const cells: string[] = Array.isArray(data) ? data : [];
    if (cells.length !== want.length || cells.some(c => !String(c ?? '').trim())) return need;
    const got = cells.map(c => cellValue(c));
    if (got.some(v => v === null)) return bad;
    return got.every((v, i) => near(v as number, want[i], q.tol ?? 1e-6)) ? { status: 'correct' } : { status: 'wrong' };
  }
  if (q.kind === 'interval') {
    if (!data || !String(data.lo ?? '').trim() || !String(data.hi ?? '').trim()) return need;
    const lo = cellValue(data.lo), hi = cellValue(data.hi);
    if (lo === null || hi === null) return bad;
    if ((lo === -Infinity && data.lc) || (hi === Infinity && data.hc)) return { status: 'retry', msg: 'Infinity is never included. Use a round parenthesis.' };
    const a = q.ans as { lo: number; hi: number; lc: boolean; hc: boolean };
    const okEnds = near(lo, a.lo) && near(hi, a.hi);
    const okBr = (!isFinite(a.lo) || !!data.lc === a.lc) && (!isFinite(a.hi) || !!data.hc === a.hc);
    return okEnds && okBr ? { status: 'correct' } : { status: 'wrong' };
  }
  if (q.kind === 'plot') {
    const pts: number[][] = data && Array.isArray(data.pts) ? data.pts : [];
    if (q.plot!.mode === 'line') {
      if (pts.length < 2) return { status: 'retry', msg: 'Place two points to draw the line.' };
      const { m, c } = q.ans as { m: number; c: number };
      return pts.every(([x, y]) => Math.abs(y - (m * x + c)) < 1e-9) ? { status: 'correct' } : { status: 'wrong' };
    }
    const want = q.ans as number[][];
    if (!pts.length) return { status: 'retry', msg: 'Place your points on the graph.' };
    const key = (p: number[]) => `${p[0]},${p[1]}`;
    const A = new Set(pts.map(key)), B = new Set(want.map(key));
    return A.size === B.size && [...A].every(k => B.has(k)) ? { status: 'correct' } : { status: 'wrong' };
  }
  return bad;
}

export function checkAnswer(q: Q, raw: string, mcIndex?: number): Verdict {
  const input = raw.trim();
  if (q.kind === 'matrix' || q.kind === 'tuple' || q.kind === 'complex' || q.kind === 'interval' || q.kind === 'plot') return checkWidget(q, input);
  if (q.kind === 'mc') return mcIndex === q.ans ? { status: 'correct' } : { status: 'wrong' };
  if (!input) return { status: 'retry', msg: 'Enter an answer.' };
  const bad: Verdict = { status: 'retry', msg: "Can't read that answer." };
  if (q.kind === 'num') {
    let s = normalise(input).replace(/^[a-z]=/, '').replace(/[£$€₱¥₹₩%°]/g, '');
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    s = s.replace(/(cm|mm|km|m|kg|g|h|hours?|min|mins|s)?(\^?[23]|²|³)?(\/(h|s|hr))?$/, (m) => (/^\d/.test(m) ? m : ''));
    s = s.replace(/^(-?\d+),(\d{1,2}|\d{4,})$/, '$1.$2'); // decimal comma from some phone keyboards
    const v = numberValue(s, { e: q.useE });
    if (v === null) return bad;
    const tol = q.tol ?? 1e-6;
    return Math.abs(v - (q.ans as number)) <= tol + 1e-9 ? { status: 'correct' } : { status: 'wrong' };
  }
  if (q.kind === 'frac') {
    const s = normalise(input).replace(/\s/g, '');
    const [n, d] = q.ans as number[];
    const m = s.match(/^(-?\d+)\/(\d+)$/);
    if (m) {
      const a = parseInt(m[1]), b = parseInt(m[2]);
      if (b === 0) return bad;
      if (a * d !== n * b) return { status: 'wrong' };
      if (gcd(a, b) !== 1 && b !== 1) return { status: 'retry', msg: 'Not fully simplified.' };
      return { status: 'correct' };
    }
    if (/^-?\d+$/.test(s)) return parseInt(s) * d === n ? { status: 'correct' } : { status: 'wrong' };
    const v = numberValue(s);
    if (v !== null && s.includes('.')) return Math.abs(v - n / d) < 1e-9 ? { status: 'retry', msg: 'Give it as a fraction, like 3/4.' } : { status: 'wrong' };
    return bad;
  }
  if (q.kind === 'sf') {
    const s = normalise(input).replace(/\^?\(?(-?\d+)\)?$/, '^$1').replace(/x10/g, '*10').replace(/\*10\^?/, 'E');
    const m = normalise(input).match(/^(-?[\d.]+)\*?(?:x)?10\^\(?(-?\d+)\)?$/) || normalise(input).match(/^(-?[\d.]+)\*10\^\(?(-?\d+)\)?$/) || normalise(input).match(/^(-?[\d.]+)x10\^\(?(-?\d+)\)?$/);
    void s;
    if (!m) return { status: 'retry', msg: 'Write it like 3.2 x 10^4.' };
    const a = parseFloat(m[1]), n = parseInt(m[2]);
    const [A, N] = q.ans as number[];
    if (a < 1 || a >= 10) return { status: 'retry', msg: 'In scientific notation the first number must be at least 1 and less than 10.' };
    return Math.abs(a - A) < 1e-9 && n === N ? { status: 'correct' } : { status: 'wrong' };
  }
  if (q.kind === 'set' || q.kind === 'list') {
    const got = parseList(input);
    if (!got) return bad;
    const want = q.ans as number[];
    if (q.kind === 'list') return got.length === want.length && got.every((v, i) => Math.abs(v - want[i]) < 1e-6) ? { status: 'correct' } : { status: 'wrong' };
    const A = [...new Set(got.map(v => Math.round(v * 1e6) / 1e6))].sort((a, b) => a - b), B = [...new Set(want.map(v => Math.round(v * 1e6) / 1e6))].sort((a, b) => a - b);
    return A.length === B.length && A.every((v, i) => Math.abs(v - B[i]) < 1e-6) ? { status: 'correct' } : { status: 'wrong' };
  }
  // expr
  const eo = { e: q.useE };
  const got = parseExpr(input, eo), want = parseExpr(q.ans as string, eo);
  if (!got || !want) return bad;
  const n = normalise(input);
  if (q.mustMatch && !q.mustMatch.test(n.includes('=') ? n.slice(n.lastIndexOf('=') + 1) : n)) {
    return equivalent(got, want) ? { status: 'retry', msg: q.mustMsg || 'Wrong form.' } : { status: 'wrong' };
  }
  return equivalent(got, want) ? { status: 'correct' } : { status: 'wrong' };
}

// ---------------- Adaptive model ----------------
export interface SkillState { t: number; n: number; c: number; last: number; w: number } // ability, attempts, correct, last-seen index, wrong streak
export interface Model { g: number; gn: number; idx: number; skills: Record<string, SkillState>; hist: number[]; streak: number; best: number; recent: string[]; rq?: string[]; rr?: { i: string; o: number }[]; passes?: { version: 1; distinct: Record<string, string[]>; catchUp?: string } }

export const MAXG = 16;
export const K = 1.15; // logistic slope
export const TARGET = 0.72; // aim for ~72% chance of being right: hard enough to learn, easy enough to stay in flow
const sig = (x: number) => 1 / (1 + Math.exp(-x));
export const pCorrect = (ability: number, level: number) => sig(K * (ability - level));

export function newModel(): Model {
  return { g: 3, gn: 0, idx: 0, skills: {}, hist: [3], streak: 0, best: 0, recent: [], rq: [], rr: [] };
}
const ss = (m: Model, id: string): SkillState => m.skills[id] || { t: m.g, n: 0, c: 0, last: -99, w: 0 };

export interface Pick { skill: Skill; level: number; t: number; reason: string; kind: 'frontier' | 'review' | 'easier' | 'foundation' | 'new' | 'practice' }

export const REQUIRED_CORRECT = 5;
export const evidence = (m: Model, id: string): string[] => m.passes?.version === 1 ? m.passes.distinct[id] ?? [] : [];
export const passCount = (m: Model, id: string): number => evidence(m,id).length;
export const hasPass = (m: Model, id: string): boolean => passCount(m,id) >= REQUIRED_CORRECT;
export function missingPrereqs(m: Model, s: Skill): Skill[] {
  return s.pre.filter(id => !hasPass(m,id)).map(id => SKILL_BY_ID[id]);
}
export function skillAvailable(m: Model, s?: Skill): boolean {
  if (!s || !Object.prototype.hasOwnProperty.call(SKILL_BY_ID,s.id)) return false;
  return (s.id !== 'plotline' || m.g >= 6.1) && missingPrereqs(m, SKILL_BY_ID[s.id]).length === 0;
}

// Some source generators combine beginner and later methods. Limit these branches
// while the earlier method or an added dependency is still being learned.
export function variantLimit(m: Model, id: string): number {
  if (id === 'addsub' && !hasPass(m,id) && m.g < 4) return Math.min(.5, .08 + .1 * passCount(m,id));
  if (id === 'prob' && (!hasPass(m,id) || !hasPass(m,'fmul'))) return .39;
  if (id === 'vol' && (!hasPass(m,id) || !hasPass(m,'circle'))) return .49;
  if (id === 'vec' && !hasPass(m,'linear')) return .33;
  if (id === 'vec' && !hasPass(m,id)) return .33;
  if (id === 'counting' && (!hasPass(m,id) || !hasPass(m,'divi'))) return .69;
  if (id === 'trigv' && !hasPass(m,id)) return .49;
  if (id === 'fadd' && !hasPass(m,'hcflcm')) return .24;
  return 1;
}

// A new seed, currency or wording alone does not create a different question.
export function questionIdentity(q: Q): string {
  const upper = q.prompt.replace(/[£$€₱¥₹₩]/g, '').replace(/−/g, '-').replace(/\p{Extended_Pictographic}|️/gu,'').trim();
  const binary = upper.match(/^(?:what is\s+|work out\s+)?(\d+)\s*([+−\-×·*])\s*(\d+)(?:\s*=\s*\?)?\??$/i);
  if (binary) {
    const [,a,op,b] = binary;
    const operator = op.replace(/[×·]/,'*');
    return `arithmetic:${operator}:${operator === '-' ? [a,b].join(':') : [a,b].sort((a,b)=>Number(a)-Number(b)).join(':')}`;
  }
  const choices = q.kind === 'mc' ? [...(q.choices ?? [])].sort() : undefined;
  return JSON.stringify([upper.toLowerCase().replace(/\s+/g,' '), q.visual, choices]);
}

// Prior totals do not prove unaided answers. A returning player can requalify
// toward one recent skill for which their saved level is still high enough.
export function activeCatchUp(m: Model): Skill | undefined {
  const id = m.passes?.version === 1 ? m.passes.catchUp : [...m.recent].reverse().find(id => {
    const s = SKILL_BY_ID[id];
    return s?.pre.length && s.lo <= m.g + .9 && (id !== 'plotline' || m.g >= 6.1) && m.skills[id]?.n >= 3 && m.skills[id]?.c > 0;
  });
  const target = id ? SKILL_BY_ID[id] : undefined;
  return target && !hasPass(m,target.id) ? target : undefined;
}
function catchUpTarget(m: Model): Set<string> {
  const target = activeCatchUp(m);
  const route = new Set<string>();
  if (!target) return route;
  const walk = (id: string) => {
    if (hasPass(m,id) || route.has(id)) return;
    route.add(id); for (const parent of REQUIRED[id]) walk(parent);
  };
  walk(target.id);
  return route;
}

export function chooseNext(m: Model, r: Rng): Pick {
  const lastId = m.recent[m.recent.length - 1];
  const route = catchUpTarget(m);
  const atLevel = SKILLS.filter(s => (s.lo <= m.g + .9 || route.has(s.id)) && skillAvailable(m,s));
  const current = atLevel.length ? atLevel : SKILLS.filter(s => skillAvailable(m,s));
  const alternate = current.filter(s => s.id !== lastId);
  const cands = alternate.length ? alternate : current;
  const prevWrong = lastId ? ss(m, lastId).w : 0;
  // 1. After repeated misses, step back to a weaker building block (diagnose), or ease off.
  if (lastId && prevWrong >= 2 && skillAvailable(m, SKILL_BY_ID[lastId])) {
    const sk = SKILL_BY_ID[lastId];
    const pre = sk.pre.map(id => SKILL_BY_ID[id]).filter(s => s && cands.includes(s)).sort((a, b) => ss(m, a.id).t - ss(m, b.id).t);
    if (pre.length && r.f() < 0.75) {
      const p = pre[0];
      return build(m, p, 'foundation', `You've missed a couple of ${sk.name.toLowerCase()} questions, so let's check a building block: ${p.name.toLowerCase()}.`, r, -0.2);
    }
    if (cands.includes(sk)) return build(m, sk, 'easier', `Let's take ${sk.name.toLowerCase()} down a notch and rebuild from there.`, r, -0.9);
  }
  // 2. Score every unlocked skill.
  const toward = cands.filter(s => route.has(s.id));
  const scored = (toward.length ? toward : cands).map(s => {
    const st = ss(m, s.id);
    const unc = 1 / (1 + st.n * 0.45); // how little we know about this skill
    const room = st.t < s.hi + 0.5 ? 1 : 0.15; // is there anything left to learn here
    const ago = m.idx - st.last; const stale = st.n === 0 ? 1 : Math.min(1, ago / 14);
    const nearFrontier = Math.max(0, 1 - Math.abs(s.lo + (s.hi - s.lo) / 2 - m.g) / 4); // suits the learner's overall level
    const weak = st.n > 1 && st.c / st.n < 0.55 ? 0.6 : 0;
    const lowPre = s.pre.some(id => { const p = ss(m, id); return p.n > 1 && p.t < SKILL_BY_ID[id].lo + 0.3; }) ? -0.5 : 0; // do not rush ahead of weak foundations
    const w = 0.15 + 1.1 * unc + 0.9 * stale + 0.9 * nearFrontier + weak + lowPre + (hasPass(m,s.id) ? 0 : 1.6);
    return { s, w: Math.max(0.05, w * room), st };
  });
  const total = scored.reduce((a, b) => a + b.w, 0);
  let x = r.f() * total; let chosen = scored[0];
  for (const c of scored) { x -= c.w; if (x <= 0) { chosen = c; break; } }
  const { s, st } = chosen;
  if (st.n === 0) return build(m, s, 'new', `New skill to calibrate: ${s.name.toLowerCase()}. This tells the engine where you are with it.`, r, 0);
  const ago = m.idx - st.last;
  if (st.t >= s.hi && ago > 8) return build(m, s, 'review', `Quick refresher on ${s.name.toLowerCase()} to keep it fresh.`, r, 0.4);
  if (m.streak >= 3 && r.f() < 0.5) return build(m, s, 'frontier', `You're on a ${m.streak} streak, so the engine is pushing the difficulty up.`, r, 0.5);
  return build(m, s, 'frontier', `Chosen to sit just past your comfort zone for ${s.name.toLowerCase()}.`, r, 0);
}

function build(m: Model, s: Skill, kind: Pick['kind'], reason: string, r: Rng, shift: number): Pick {
  const st = ss(m, s.id);
  const base = st.n === 0 ? (m.g + st.t) / 2 : st.t * 0.7 + m.g * 0.3 * (st.n < 3 ? 1 : 0.2) + st.t * (st.n < 3 ? 0 : 0.3);
  // level where the chance of success is about TARGET
  let level = base - Math.log(TARGET / (1 - TARGET)) / K + shift + (r.f() - 0.5) * 0.7;
  level = Math.max(s.lo, Math.min(s.lo + (s.hi-s.lo)*variantLimit(m,s.id), level));
  const t = s.hi === s.lo ? 0 : (level - s.lo) / (s.hi - s.lo);
  return { skill: s, level, t: Math.max(0, Math.min(1, t)), reason, kind };
}

export function practicePick(m: Model, s: Skill, r: Rng): Pick {
  if (!skillAvailable(m,s)) return chooseNext(m,r);
  return build(m, SKILL_BY_ID[s.id], 'practice', `Practice: ${s.name.toLowerCase()}.`, r, 0);
}

export function record(m: Model, pick: Pick, correct: boolean, usedGuide: boolean, question?: Q): { next: Model; delta: number} {
  const next: Model = JSON.parse(JSON.stringify(m));
  if (!skillAvailable(m,pick.skill)) return { next, delta: 0 };
  const goal = activeCatchUp(m);
  const neutral = !!goal;
  // Persist the migration decision on the first finished question, even if skipped.
  // Future normal play must not turn into catch-up based on newer recent history.
  if (!next.passes || next.passes.version !== 1) next.passes = { version: 1, distinct: {}, ...(goal ? {catchUp:goal.id} : {}) };
  if (question && question.steps.length && correct && !usedGuide && pick.kind !== 'practice' && !hasPass(m,pick.skill.id)) {
    const identity = questionIdentity(question);
    const prior = evidence(m,pick.skill.id);
    if (!prior.includes(identity)) {
      next.passes.distinct[pick.skill.id] = [...prior,identity];
    }
  }
  const st = ss(next, pick.skill.id);
  const weight = correct && usedGuide ? 0.6 : 1; // opening the guide first counts for less
  const score = correct ? weight : 0;
  // skill ability: Elo-style update, big steps while we know little, smaller as evidence builds
  const pS = pCorrect(st.t, pick.level);
  const kS = Math.max(0.28, 1.5 / Math.sqrt(1 + st.n * 0.9));
  st.t = Math.max(0.5, Math.min(MAXG + 1, st.t + kS * (score - pS)));
  // global ability: slower, anchored on difficulty of what was answered
  const pG = pCorrect(next.g, pick.level);
  const kG = Math.max(0.12, 0.6 / Math.sqrt(1 + next.gn * 0.25));
  const gOld = next.g;
  if (!neutral) next.g = Math.max(1, Math.min(MAXG, next.g + kG * (score - pG)));
  // a sustained run of right answers means the real level is further up: take bigger steps (right answers only)
  if (correct && !usedGuide && m.streak >= 2 && pick.level >= m.g - 0.75) {
    const boost = Math.min(1, 0.25 * (m.streak - 1));
    if (!neutral) next.g = Math.min(MAXG, next.g + boost * (1 - pG));
    st.t = Math.min(MAXG + 1, st.t + boost * (1 - pS));
  }
  if (!neutral) next.gn += 1;
  if (goal && hasPass(next,goal.id)) delete next.passes.catchUp;
  // a right answer on something hard is evidence the building blocks are fine
  if (correct) for (const id of pick.skill.pre) { const p = ss(next, id); if (p.n > 0) { p.t = Math.min(MAXG + 1, p.t + 0.06); next.skills[id] = p; } }
  st.n += 1; if (correct) st.c += 1; st.last = next.idx; st.w = correct ? 0 : st.w + 1;
  next.skills[pick.skill.id] = st;
  next.idx += 1;
  next.streak = correct ? next.streak + 1 : 0; next.best = Math.max(next.best, next.streak);
  next.recent = [...next.recent.slice(-5), pick.skill.id];
  next.rr = [...(next.rr ?? []).slice(-79), { i: pick.skill.id, o: correct ? 1 : 0 }];
  if (!neutral) next.hist = [...next.hist.slice(-79), Math.round(next.g * 100) / 100];
  return { next, delta: next.g - gOld };
}

const M = '\u2212';
export const tidy = (x: string, mul = '\u00d7'): string => x
  .replace(/\+ -(?=[\d(a-z])/g, M + ' ')
  .replace(/ - /g, ' ' + M + ' ')
  .replace(/(^|[\s(=,])-(?=[\d(a-z])/g, '$1' + M)
  .replace(/(\d) x (?=[\d\u2212(-])/g, '$1 ' + mul + ' ')
  .replace(/(?<=[\d)]) x (?=[\d(])/g, ' ' + mul + ' ')
  .replace(/(^|[^\d.\w])1([a-z])\b/g, '$1$2');
// Foundation skills write multiplication as x; from pre-university up it becomes a middle dot.
export const mulFor = (s: Skill): string => ((s.lo + s.hi) / 2 < 7 ? '\u00d7' : '\u00b7');
// The dot convention follows the difficulty of the question actually served, not the skill.
export const mulForLevel = (level: number): string => (level < 7 ? '\u00d7' : '\u00b7');
export const withMul = (x: string, mul: string): string => (mul === '\u00d7' ? x : x.replace(/ \u00d7 /g, ' ' + mul + ' ').replace(/(?<=\d)x(?=\d)/g, mul));
export const tidyQ = (q: Q, mul = '\u00d7'): Q => ({ ...q, calc: /decimal place|nearest|significant/i.test(q.prompt), prompt: withMul(tidy(q.prompt, mul), mul), steps: q.steps.map(x => withMul(tidy(x, mul), mul)), disp: q.kind === 'expr' ? withMul(q.disp, mul) : withMul(tidy(q.disp, mul), mul), note: q.note ? withMul(q.note, mul) : q.note, choices: q.choices?.map(x => withMul(tidy(x, mul), mul)) });
export function makeQuestion(p: Pick, seed: number): Q {
  return tidyQ(p.skill.gen(p.t, makeRng(seed)), mulForLevel(p.level));
}
export { makeRng };
