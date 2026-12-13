import React from 'react';
import { distinguishMath, type MathLine } from './math-layout';

function matchClose(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')' && --depth === 0) return i;
  }
  return -1;
}

function splitTop(s: string, sep: string): string[] {
  const out: string[] = []; let depth = 0, start = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') depth--;
    else if (s[i] === sep && depth === 0) { out.push(s.slice(start, i)); start = i + 1; }
  }
  return [...out, s.slice(start)];
}

function prettify(s: string): string {
  return s.replace(/(?<=[\d)]) x (?=[\d(])/g, ' × ')
    .replace(/(?<=\d)x(?=\d)/g, '×')
    .replace(/ - /g, ' − ')
    .replace(/(^|[\s(=,])-(?=[\dπ])/g, '$1−')
    .replace(/\bpi\b/g, 'π');
}

// Accept simple written fractions in the lesson copy. Deliberately leave ambiguous
// constructions, units such as km/h, and raw typing instructions alone.
const knownAtom = /^(?:\d+(?:\.\d+)?[A-Za-zπ]?|[A-Za-zπ]|d[yxut]|∂[fxyut]|[A-Za-zπ]?[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵐˣʸ]+)(?:\^(?:[−-]?\d+|[A-Za-z])|_(?:\d+|[A-Za-z]))?[!′″]?$/u;
const atomRun = /^[\wπ∂.⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵐˣʸ^!′″-]+/u;
const fnSuffix = /(?:^|[^\p{L}])(sin|cos|tan|ln|log|sqrt)(?:_[A-Za-z\d]+)?$/u;
function operandLeft(s: string, end: number): number {
  if (s[end - 1] === ')') {
    let depth = 0;
    for (let i = end - 1; i >= 0; i--) {
      if (s[i] === ')') depth++;
      if (s[i] === '(' && --depth === 0) {
        const prefix = s.slice(0, i);
        const fn = prefix.match(fnSuffix);
        if (fn) return i - fn[0].replace(/^[^\p{L}]/u, '').length;
        if (s[i - 1] === '^') return operandLeft(s, i - 1);
        // Do not absorb one factor of a product or a function with an unknown name.
        return i > 0 && /[\p{L}\d)]/u.test(s[i - 1]) ? -1 : i;
      }
    }
    return -1;
  }
  const hit = s.slice(0, end).match(/[\wπ∂.⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵐˣʸ^!′″]+$/u);
  if (!hit) return -1;
  const start = end - hit[0].length;
  if (/[−-]/.test(s[start - 1] ?? '') && s[start - 2] === '^') return operandLeft(s, start - 2);
  if (!knownAtom.test(hit[0]) || /[\p{L}^]/u.test(s[start - 1] ?? '')) return -1;
  return start;
}
function operandRight(s: string, start: number): number {
  if (/[−-]/.test(s[start] ?? '')) start++;
  let end = start;
  if (s[start] === '(') {
    end = matchClose(s, start) + 1;
    if (end <= start) return -1;
  } else {
    const fn = s.slice(start).match(/^(?:sin|cos|tan|ln|log|sqrt)\(/);
    if (fn) {
      end = matchClose(s, start + fn[0].length - 1) + 1;
      if (end <= start) return -1;
    } else {
      let word = s.slice(start).match(atomRun)?.[0] ?? '';
      word = word.replace(/\.+$/, '');
      if (!knownAtom.test(word)) return -1;
      end = start + word.length;
    }
  }
  if (s.startsWith('^(', end)) {
    const close = matchClose(s, end + 1);
    if (close >= 0) end = close + 1;
  }
  return end;
}

const stripGroup = (s: string) => (s[0] === '(' && matchClose(s, 0) === s.length - 1 ? s.slice(1, -1) : s);
function writtenFractions(text: string): string {
  let out = '', start = 0;
  for (let i = 0; i < text.length; i++) {
    const marker = text.slice(i).match(/^@(?:mat|det|int|sum|lim|keep)?\(/);
    if (marker) {
      const close = matchClose(text, i + marker[0].length - 1);
      if (close >= 0) { i = close; continue; }
    }
    if (text[i] !== '/') continue;
    const a = operandLeft(text, i), b = operandRight(text, i + 1);
    if (a < start || b <= i + 1 || text[a - 1] === '/' || /[/\w(]/.test(text[b] ?? '')) continue;
    if (['a/b', 'and/or', 'true/false', 'min/max'].includes(text.slice(a, b))) continue;
    out += text.slice(start, a) + `@(${stripGroup(text.slice(a, i))}|${stripGroup(text.slice(i + 1, b))})`;
    i = b - 1; start = b;
  }
  return out + text.slice(start);
}

function presentationSrc(s: string, literal: boolean): string {
  if (literal) return s;
  return writtenFractions(s
    .replace(/\[\s*\[([^\[\]]+)](\s*,\s*\[[^\[\]]+])+\s*]/g, x => '@mat(' + [...x.matchAll(/\[([^\[\]]+)\]/g)].map(m => m[1].trim()).join(';') + ')')
    .replace(/\b([fF])_([xy]{1,2})\b/g, '$1_($2)')
    .replace(/√(?=\()/g, 'sqrt')
    .replace(/√(\d+(?:\.\d+)?|[A-Za-z])(?![\p{L}])/gu, 'sqrt($1)'));
}

// Short tuples, intervals and simple function arguments are a typographical unit.
// Do not glue prose parentheticals or long lists that need to wrap.
const shortGroup = /^[\[(]([\dA-Za-zπ∞+−.°_₀-₉\-]+(?:[ ,]+[\dA-Za-zπ∞+−.°_₀-₉\-]+){0,3})[\])]/u;
const proseWord = /[A-Za-z]{2,}/;
export function renderMath(src: string, keyBase = 'm', depth = 0): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let buf = '', k = 0;
  const flush = () => { if (buf) { out.push(prettify(buf)); buf = ''; } };
  const sub = (s: string) => renderMath(s, `${keyBase}${k++}-`, depth + 1);
  const add = (node: React.ReactNode) => { flush(); out.push(<React.Fragment key={`${keyBase}r${k++}`}>{node}</React.Fragment>); };
  for (let i = 0; i < src.length;) {
    const c = src[i];
    const marker = c === '@' ? src.slice(i).match(/^@(mat|det|int|sum|lim|keep)?\(/) : null;
    if (marker) {
      const open = i + marker[0].length - 1;
      const end = matchClose(src, open);
      if (end >= 0) {
        const inner = src.slice(open + 1, end), kind = marker[1];
        const parts = splitTop(inner, '|');
        if (!kind && parts.length === 2) {
          add(<span className="mq-frac"><span>{sub(parts[0])}</span><span>{sub(parts[1])}</span></span>);
          i = end + 1; continue;
        }
        if (kind === 'keep') {
          add(<span className="mq-atom">{sub(inner)}</span>);
          i = end + 1; continue;
        }
        if (kind === 'mat' || kind === 'det') {
          const rows = splitTop(inner, ';').map(r => splitTop(r, ','));
          add(<span className={'mq-mat' + (kind === 'det' ? ' is-det' : '')}><span className="mq-mat-grid" style={{ gridTemplateColumns: `repeat(${rows[0].length}, auto)` }}>{rows.flatMap((row, ri) => row.map((cell, ci) => <span key={`${ri}-${ci}`}>{sub(cell.trim())}</span>))}</span></span>);
          i = end + 1; continue;
        }
        if (kind === 'lim' || kind === 'int' || kind === 'sum') {
          add(kind === 'lim'
            ? <span className="mq-op mq-lim"><span>lim</span><span className="mq-lo">{sub(parts[0])}</span></span>
            : <span className="mq-op"><span className="mq-up">{sub(parts[1] ?? '')}</span><span className={'mq-glyph' + (kind === 'int' ? ' is-int' : '')}>{kind === 'int' ? '∫' : '∑'}</span><span className="mq-lo">{sub(parts[0])}</span></span>);
          i = end + 1; continue;
        }
      }
    }
    if (c === '_' || c === '^') {
      const close = src[i + 1] === '(' ? matchClose(src, i + 1) : -1;
      const m = src.slice(i + 1).match(/^([−-]?\d+|[\p{L}])/u);
      const content = close >= 0 ? src.slice(i + 2, close) : m?.[0];
      if (content) {
        add(c === '_' ? <sub>{sub(content.replace(/^[-]/, '−'))}</sub> : <sup>{sub(content.replace(/^[-]/, '−'))}</sup>);
        i = close >= 0 ? close + 1 : i + 1 + content.length; continue;
      }
    }
    if (src.startsWith('sqrt(', i)) {
      const end = matchClose(src, i + 4);
      if (end >= 0) {
        // Keep adjacent coefficients with their roots while preserving prose spaces.
        const coefficient = buf.match(/(?:^|[^\p{L}\d.])((?:\d+(?:\.\d+)?[A-Za-zπ]?|[A-Za-zπ]))$/u)?.[1] ?? '';
        buf = buf.slice(0, buf.length - coefficient.length);
        add(<span className="mq-atom mq-rad">{coefficient}<span className="mq-root-shape"><span className="mq-root-text">√</span><svg className="mq-root-ink" aria-hidden="true" width="100%" height="100%">
          <svg width=".68em" height="100%" viewBox="0 0 14 24" preserveAspectRatio="none"><path d="M1 14 L4 12.5 L7 22 L12.5 1.6 L14 1.6" /></svg>
          <line x1=".61em" x2="100%" y1="6.67%" y2="6.67%" />
        </svg><span className="mq-radc">{sub(src.slice(i + 5, end))}</span></span></span>);
        i = end + 1; continue;
      }
    }
    if (depth === 0 && (c === '(' || c === '[')) {
      const group = src.slice(i).match(shortGroup);
      if (group && group[0].length < 22 && !proseWord.test(group[1])) {
        // Keep a function name with its arguments, if the name is present.
        const fn = buf.match(/(?:^|\b)([a-zA-Z]|sin|cos|tan|ln|log|arg|gcd|lcm|det)$/)?.[1] ?? '';
        if (fn) buf = buf.slice(0, -fn.length);
        add(<span className="mq-atom">{sub(fn + group[0])}</span>);
        i += group[0].length; continue;
      }
    }
    buf += c; i++;
  }
  flush();
  return out;
}

export function MathText({ text, className, literal = false }: { text: string; className?: string; literal?: boolean }) {
  return <span className={className}>{renderMath(presentationSrc(text, literal))}</span>;
}

const expressionClass = (text: string) => `mq-expression${text.length <= 29 ? ' is-short' : ''}`;

export function MathProse({ text, literal = false }: { text: string; literal?: boolean }) {
  const parts = distinguishMath(text);
  return <>{parts.map((p, i) => {
    if (p.kind === 'prose') {
      const prev = parts[i - 1];
      return !literal && prev?.kind === 'expression' && prev.text.length <= 29 ? p.text.replace(/^[.,;:!?]+/, '') : p.text;
    }
    if (literal) return <code key={i} className="mq-entry-syntax">{p.text}</code>;
    const node = <MathText key={i} text={p.text} className={p.kind === 'expression' ? expressionClass(p.text) : 'mq-symbol'} />;
    const next = parts[i + 1];
    const punctuation = next?.kind === 'prose' ? next.text.match(/^[.,;:!?]+/)?.[0] : undefined;
    return p.kind === 'expression' && p.text.length <= 29 && punctuation ? <span key={i} className="mq-math-with-suffix">{node}{punctuation}</span> : node;
  })}</>;
}

export function MathLines({ lines }: { lines: MathLine[] }) {
  return <>{lines.map(({ text, kind }, i) => {
    if (kind === 'prose-suffix' && lines[i - 1]?.kind === 'expression' && !text.startsWith(' ')) return null;
    const suffix = lines[i + 1];
    const punctuation = suffix?.kind === 'prose-suffix' && !suffix.text.startsWith(' ') ? suffix.text : '';
    return <React.Fragment key={i}>{i > 0 && kind !== 'prose-suffix' ? ' ' : null}{kind === 'formula' ?
      <MathText text={text} className="mq-line mq-line-formula" /> : kind === 'expression' ?
      <span className={text.length <= 29 ? 'mq-math-with-suffix' : undefined}><MathText text={text} className={expressionClass(text)} />{punctuation}</span> :
      <span className={kind === 'ask' ? 'mq-line mq-line-ask' : undefined}><MathProse text={text} /></span>}
    </React.Fragment>;
  })}</>;

}

export { typeset, needsTypeset } from './typeset';
