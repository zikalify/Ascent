import React, { useRef, useState } from 'react';
import { Q } from './types';
import { MathText, needsTypeset, typeset } from './mathtext';

export interface Key { label: string; ins: string; back?: number }
const K = (label: string, ins = label, back = 0): Key => ({ label, ins, back });
const CURSYM = /^[£$€₱¥₹₩]$/;
const BASE: Record<string, Key[]> = {
  num: [K('−'), K('/'), K('.'), K('%')], frac: [K('/'), K('−')], set: [K('−'), K(','), K('/'), K('.')], list: [K('−'), K(','), K(':'), K('.')], sf: [K('×10^', '×10^'), K('−'), K('.')],
  matrix: [K('−'), K('/'), K('.')], tuple: [K('−'), K('/'), K('.')], complex: [K('−'), K('/'), K('.')], interval: [K('−'), K('/'), K('.'), K('∞')],
};
const CALC: Key[] = [K('@(a|b)', '/'), K('x^2', '²'), K('x^n', '^()', 1), K('√', '√()', 1), K('π')];

// Number pad where the answer is only digits, minus, dot, slash or comma (the on-screen keys supply what a phone number pad leaves out); full keyboard for letters and expressions.
export const modeFor = (q: Q): 'decimal' | undefined => (['num', 'frac', 'sf', 'set', 'list'].includes(q.kind) && !q.pad && !q.useE ? 'decimal' : undefined);
export function keysFor(q: Q): Key[] {
  let keys: Key[] = (BASE[q.kind] || []).slice();
  if (q.kind === 'num' && (q.unit === '%' || !/%|percent|probab/i.test(q.prompt))) keys = keys.filter(k => k.label !== '%');
  if (q.kind === 'expr') {
    const re = /(?<![a-z])[a-z](?![a-z])/g;
    const fromAns = typeof q.ans === 'string' ? ((q.ans.replace(/sqrt|pi/g, '').match(re)) || []) : [];
    const fromPrompt = (q.prompt.match(re) || []).filter(c => c !== 'a');
    const vars = Array.from(new Set([...fromAns, ...fromPrompt])).filter(c => !(q.useE && c === 'e')).sort();
    const letters = vars.length ? vars : ['x'];
    keys = [...letters.map(l => K(l)), K('+'), K('−'), K('('), K(')'), K('@(a|b)', '/'), K('x^n', '^()', 1), K('√', '√()', 1), K('π')];
    if (q.useE) keys.splice(letters.length, 0, K('e'), K('ln', 'ln()', 1));
  }
  if (q.pad === 'calc') {
    keys = [...CALC, ...(q.useE ? [K('e'), K('ln', 'ln()', 1)] : []), K('('), K(')'), K('−'), K('+'), K('.')];
  }
  return keys;
}

// Insert text at the caret of a real input and let React see it.
export function insertInto(el: HTMLInputElement, txt: string, back = 0) {
  const s = el.selectionStart ?? el.value.length, e = el.selectionEnd ?? s;
  const v = el.value.slice(0, s) + txt + el.value.slice(e);
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, v);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  const p = s + txt.length - back;
  requestAnimationFrame(() => { el.focus(); el.setSelectionRange(p, p); });
}

export function Keypad({ keys, target }: { keys: Key[]; target: () => HTMLInputElement | null }) {
  if (!keys.length) return null;
  return (
    <div className="mq-keys">
      {keys.map(k => (
        <button type="button" key={k.label + k.ins} className="mq-key" onMouseDown={e => e.preventDefault()} onClick={() => { const el = target(); if (el) insertInto(el, k.ins, k.back); }}>
          <MathText text={k.label} />
        </button>
      ))}
    </div>
  );
}

const parseArr = (v: string, n: number): string[] => { try { const a = JSON.parse(v); if (Array.isArray(a)) return Array.from({ length: n }, (_, i) => String(a[i] ?? '')); } catch { /* empty */ } return Array(n).fill(''); };

interface Common { q: Q; value: string; onChange: (v: string) => void; disabled: boolean; onSubmit: () => void; inputRef: React.RefObject<HTMLInputElement | null> }

function Cell({ v, set, disabled, onSubmit, label, first, w }: { v: string; set: (s: string) => void; disabled: boolean; onSubmit: () => void; label: string; first?: boolean; w?: number }) {
  return <input className="mq-cell" inputMode="decimal" style={w ? { width: w } : undefined} value={v} disabled={disabled} autoFocus={first} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label={label} onChange={e => set(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); onSubmit(); } }} />;
}

function useCells(value: string, n: number, onChange: (v: string) => void) {
  const cells = parseArr(value, n);
  return { cells, set: (i: number, s: string) => { const c = cells.slice(); c[i] = s; onChange(JSON.stringify(c)); } };
}

function MatrixInput({ q, value, onChange, disabled, onSubmit, wrap }: Common & { wrap: React.RefObject<HTMLDivElement | null> }) {
  const [r, c] = q.dims!; const { cells, set } = useCells(value, r * c, onChange);
  return (
    <div className="mq-widget" ref={wrap}>
      <div className="mq-matin"><span className="mq-bra l" /><table><tbody>{Array.from({ length: r }, (_, i) => <tr key={i}>{Array.from({ length: c }, (_, j) => <td key={j}><Cell v={cells[i * c + j]} set={s => set(i * c + j, s)} disabled={disabled} onSubmit={onSubmit} label={`Row ${i + 1}, column ${j + 1}`} first={i === 0 && j === 0} /></td>)}</tr>)}</tbody></table><span className="mq-bra r" /></div>
    </div>
  );
}

function TupleInput({ q, value, onChange, disabled, onSubmit, wrap }: Common & { wrap: React.RefObject<HTMLDivElement | null> }) {
  const complex = q.kind === 'complex'; const n = complex ? 2 : (q.ans as number[]).length;
  const { cells, set } = useCells(value, n, onChange);
  if (complex) return (
    <div className="mq-widget" ref={wrap}><div className="mq-cx"><Cell v={cells[0]} set={s => set(0, s)} disabled={disabled} onSubmit={onSubmit} label="Real part" first /><span>+</span><Cell v={cells[1]} set={s => set(1, s)} disabled={disabled} onSubmit={onSubmit} label="Imaginary part" /><i>i</i></div></div>
  );
  if (q.col) return (
    <div className="mq-widget" ref={wrap}><div className="mq-matin"><span className="mq-bra l" /><table><tbody>{cells.map((c, i) => <tr key={i}><td><Cell v={c} set={s => set(i, s)} disabled={disabled} onSubmit={onSubmit} label={`Component ${i + 1}`} first={i === 0} /></td></tr>)}</tbody></table><span className="mq-bra r" /></div></div>
  );
  return (
    <div className="mq-widget" ref={wrap}><div className="mq-tup"><span className="mq-par">(</span>{cells.map((c, i) => <React.Fragment key={i}>{i > 0 && <span className="mq-sep">,</span>}<Cell v={c} set={s => set(i, s)} disabled={disabled} onSubmit={onSubmit} label={`Component ${i + 1}`} first={i === 0} w={64} /></React.Fragment>)}<span className="mq-par">)</span></div></div>
  );
}

function IntervalInput({ value, onChange, disabled, onSubmit, wrap }: Common & { wrap: React.RefObject<HTMLDivElement | null> }) {
  let d: { lc: boolean; hc: boolean; lo: string; hi: string } = { lc: false, hc: false, lo: '', hi: '' };
  try { d = { ...d, ...JSON.parse(value || '{}') }; } catch { /* empty */ }
  const up = (p: Partial<typeof d>) => onChange(JSON.stringify({ ...d, ...p }));
  return (
    <div className="mq-widget" ref={wrap}>
      <div className="mq-iv">
        <button type="button" className="mq-br" disabled={disabled} aria-label={d.lc ? 'Closed bracket, tap for open' : 'Open bracket, tap for closed'} onClick={() => up({ lc: !d.lc })}>{d.lc ? '[' : '('}</button>
        <Cell v={d.lo} set={s => up({ lo: s })} disabled={disabled} onSubmit={onSubmit} label="Lower end" first w={72} />
        <span className="mq-sep">,</span>
        <Cell v={d.hi} set={s => up({ hi: s })} disabled={disabled} onSubmit={onSubmit} label="Upper end" w={72} />
        <button type="button" className="mq-br" disabled={disabled} aria-label={d.hc ? 'Closed bracket, tap for open' : 'Open bracket, tap for closed'} onClick={() => up({ hc: !d.hc })}>{d.hc ? ']' : ')'}</button>
      </div>
    </div>
  );
}

// ---------- Graph plotting ----------
const S = 26, PAD = 22;
function PlotInput({ q, value, onChange, disabled }: Common) {
  const sp = q.plot!; const [x0, x1] = sp.xr, [y0, y1] = sp.yr;
  const W = (x1 - x0) * S + PAD * 2, H = (y1 - y0) * S + PAD * 2;
  const px = (x: number) => PAD + (x - x0) * S, py = (y: number) => PAD + (y1 - y) * S;
  let pts: number[][] = []; try { pts = JSON.parse(value || '{}').pts || []; } catch { /* empty */ }
  const max = sp.mode === 'line' ? 2 : (sp.max ?? 6);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ i: number; moved: boolean } | null>(null);
  const [hot, setHot] = useState<number | null>(null);
  const put = (p: number[][]) => onChange(JSON.stringify({ pts: p }));
  const snap = (e: React.PointerEvent) => {
    const b = svg.current!.getBoundingClientRect();
    const sx = ((e.clientX - b.left) / b.width) * W, sy = ((e.clientY - b.top) / b.height) * H;
    const x = Math.max(x0, Math.min(x1, Math.round((sx - PAD) / S + x0))), y = Math.max(y0, Math.min(y1, Math.round(y1 - (sy - PAD) / S)));
    return { x, y, sx, sy };
  };
  const down = (e: React.PointerEvent) => {
    if (disabled) return;
    e.preventDefault(); (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    const { x, y, sx, sy } = snap(e);
    let hit = -1, best = 16;
    pts.forEach((p, i) => { const d = Math.hypot(px(p[0]) - sx, py(p[1]) - sy); if (d < best) { best = d; hit = i; } });
    if (hit >= 0) { drag.current = { i: hit, moved: false }; setHot(hit); return; }
    if (pts.length < max) { const n = [...pts, [x, y]]; put(n); drag.current = { i: n.length - 1, moved: true }; setHot(n.length - 1); return; }
    // full: move the nearest point here
    let near = 0, nd = 1e9; pts.forEach((p, i) => { const d = Math.hypot(px(p[0]) - sx, py(p[1]) - sy); if (d < nd) { nd = d; near = i; } });
    const n = pts.map((p, i) => i === near ? [x, y] : p); put(n); drag.current = { i: near, moved: true }; setHot(near);
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current; if (!d || disabled) return;
    const { x, y } = snap(e);
    if (pts[d.i] && (pts[d.i][0] !== x || pts[d.i][1] !== y)) { d.moved = true; put(pts.map((p, i) => i === d.i ? [x, y] : p)); }
  };
  const up = () => {
    const d = drag.current; drag.current = null; setHot(null);
    if (d && !d.moved && sp.mode === 'points') put(pts.filter((_, i) => i !== d.i));
  };
  const lineEnds = (a: number[], b: number[]) => {
    if (a[0] === b[0]) return a[1] === b[1] ? null : [[a[0], y0], [a[0], y1]];
    const m = (b[1] - a[1]) / (b[0] - a[0]), c = a[1] - m * a[0];
    return [[x0, m * x0 + c], [x1, m * x1 + c]];
  };
  const target = disabled ? q.ans : null;
  const gl = [] as React.ReactNode[];
  for (let x = x0; x <= x1; x++) gl.push(<line key={'x' + x} x1={px(x)} x2={px(x)} y1={py(y0)} y2={py(y1)} className={x === 0 ? 'mq-ax' : 'mq-gl'} />);
  for (let y = y0; y <= y1; y++) gl.push(<line key={'y' + y} y1={py(y)} y2={py(y)} x1={px(x0)} x2={px(x1)} className={y === 0 ? 'mq-ax' : 'mq-gl'} />);
  const step = Math.max(x1 - x0, y1 - y0) > 12 ? 2 : 1;
  const ends = pts.length >= 2 && sp.mode === 'line' ? lineEnds(pts[0], pts[1]) : null;
  const tEnds = target && sp.mode === 'line' ? lineEnds([0, (target as { c: number }).c], [1, (target as { m: number; c: number }).m + (target as { c: number }).c]) : null;
  return (
    <div className="mq-widget">
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="mq-plot" role="img" aria-label="Graph, tap to place points" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <rect x={px(x0)} y={py(y1)} width={(x1 - x0) * S} height={(y1 - y0) * S} className="mq-plotbg" />
        {gl}
        {Array.from({ length: Math.floor((x1 - x0) / step) + 1 }, (_, i) => x0 + i * step).filter(v => v !== 0).map(v => <text key={'tx' + v} x={px(v)} y={py(Math.max(y0, Math.min(0, y1))) + 13} textAnchor="middle" className="mq-tick">{v < 0 ? '\u2212' + -v : v}</text>)}
        {Array.from({ length: Math.floor((y1 - y0) / step) + 1 }, (_, i) => y0 + i * step).filter(v => v !== 0).map(v => <text key={'ty' + v} x={px(Math.max(x0, Math.min(0, x1))) - 5} y={py(v) + 4} textAnchor="end" className="mq-tick">{v < 0 ? '\u2212' + -v : v}</text>)}
        <text x={px(x1) + 4} y={py(0) - 4} className="mq-axl">x</text><text x={px(0) + 5} y={py(y1) + 2} className="mq-axl">y</text>
        {tEnds && <line x1={px(tEnds[0][0])} y1={py(tEnds[0][1])} x2={px(tEnds[1][0])} y2={py(tEnds[1][1])} className="mq-tline" />}
        {target && sp.mode === 'points' && (target as number[][]).map((p, i) => <circle key={'t' + i} cx={px(p[0])} cy={py(p[1])} r={10} className="mq-tpt" />)}
        {ends && <line x1={px(ends[0][0])} y1={py(ends[0][1])} x2={px(ends[1][0])} y2={py(ends[1][1])} className="mq-uline" />}
        {pts.map((p, i) => <g key={i}><circle cx={px(p[0])} cy={py(p[1])} r={hot === i ? 9 : 7} className="mq-upt" /></g>)}
      </svg>
      <div className="mq-coords">{pts.length ? pts.map((p, i) => <span key={i}>({p[0] < 0 ? '\u2212' + -p[0] : p[0]}, {p[1] < 0 ? '\u2212' + -p[1] : p[1]})</span>) : <span className="mq-muted">No points yet</span>}</div>
    </div>
  );
}

// ---------- Main answer area ----------
export function AnswerArea({ q, value, onChange, disabled, onSubmit, inputRef }: Common) {
  const wrap = useRef<HTMLDivElement>(null);
  const kind = q.kind;
  const lastCell = useRef<HTMLInputElement | null>(null);
  const target = (): HTMLInputElement | null => {
    const a = document.activeElement as HTMLElement | null;
    if (kind === 'matrix' || kind === 'tuple' || kind === 'complex' || kind === 'interval') {
      if (a && a.tagName === 'INPUT' && wrap.current?.contains(a)) return a as HTMLInputElement;
      return lastCell.current ?? (wrap.current?.querySelector('input') as HTMLInputElement | null);
    }
    return inputRef.current;
  };
  const common = { q, value, onChange, disabled, onSubmit, inputRef };
  const keys = keysFor(q);
  if (kind === 'plot') return <PlotInput {...common} />;
  const onFocusCap = (e: React.FocusEvent) => { if ((e.target as HTMLElement).tagName === 'INPUT') lastCell.current = e.target as HTMLInputElement; };
  if (kind === 'matrix' || kind === 'tuple' || kind === 'complex' || kind === 'interval') {
    return (
      <div onFocusCapture={onFocusCap}>
        {kind === 'matrix' ? <MatrixInput {...common} wrap={wrap} /> : kind === 'interval' ? <IntervalInput {...common} wrap={wrap} /> : <TupleInput {...common} wrap={wrap} />}
        {!disabled && <Keypad keys={keys} target={target} />}
      </div>
    );
  }
  const braces = kind === 'set';
  const unitPre = q.unit && CURSYM.test(q.unit);
  const unitSuf = q.unit && !unitPre;
  return (
    <>
      <div className="mq-inputrow">
        <div className={braces || q.unit ? 'mq-setin' : undefined}>
          {braces && <span className="mq-par">{'{'}</span>}
          {unitPre && <span className="mq-unit"><MathText text={q.unit!} /></span>}
          <input ref={inputRef} className="mq-input" inputMode={modeFor(q)} value={value} disabled={disabled} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" placeholder="Your answer" onChange={e => onChange(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); onSubmit(); } }} aria-label={q.unit ? `Your answer in ${q.unit}` : 'Your answer'} />
          {braces && <span className="mq-par">{'}'}</span>}
          {unitSuf && <span className="mq-unit"><MathText text={q.unit!} /></span>}
        </div>
        {needsTypeset(value) && <div className="mq-typeset" aria-hidden><MathText text={typeset(value)} /></div>}
      </div>
      {!disabled && <Keypad keys={keys} target={target} />}
    </>
  );
}
