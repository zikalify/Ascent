import React from 'react';

function matchClose(s: string, open: number): number {
  let d = 0;
  for (let i = open; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')') { d--; if (d === 0) return i; } }
  return -1;
}
function prettify(s: string): string {
  return s
    .replace(/(?<=[\d)]) x (?=[\d(])/g, ' × ')
    .replace(/(?<=\d)x(?=\d)/g, '×')
    .replace(/(?<= )-(?= )/g, '−')
    .replace(/(?<=[( ])-(?=\d)/g, '−')
    .replace(/\bpi\b/g, 'π');
}

function splitTop(s: string, sep: string): string[] {
  const out: string[] = []; let d = 0, cur = '';
  for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === sep && d === 0) { out.push(cur); cur = ''; } else cur += ch; }
  out.push(cur); return out;
}

export function renderMath(src: string, keyBase = 'm'): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let buf = '';
  let k = 0;
  const flush = () => { if (buf) { out.push(prettify(buf)); buf = ''; } };
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === '@' && src[i + 1] === '(') {
      const end = matchClose(src, i + 1);
      if (end > 0) {
        const inner = src.slice(i + 2, end); const bar = inner.indexOf('|');
        flush();
        out.push(<span className="mq-frac" key={`${keyBase}f${k++}`}><span>{renderMath(inner.slice(0, bar), `${keyBase}n${k}`)}</span><span>{renderMath(inner.slice(bar + 1), `${keyBase}d${k}`)}</span></span>);
        i = end + 1; continue;
      }
    }
    if (c === '@' && (src.startsWith('@mat(', i) || src.startsWith('@det(', i))) {
      const isDet = src.startsWith('@det(', i);
      const end = matchClose(src, i + 4);
      if (end > 0) {
        const rows = splitTop(src.slice(i + 5, end), ';').map(r => splitTop(r, ','));
        flush();
        out.push(<span className={'mq-mat' + (isDet ? ' is-det' : '')} key={`${keyBase}M${k++}`}><table><tbody>{rows.map((row, ri) => <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{renderMath(cell, `${keyBase}c${k}${ri}${ci}`)}</td>)}</tr>)}</tbody></table></span>);
        i = end + 1; continue;
      }
    }
    if (c === '@' && (src.startsWith('@int(', i) || src.startsWith('@sum(', i) || src.startsWith('@lim(', i))) {
      const kind = src.slice(i + 1, i + 4);
      const end = matchClose(src, i + 4);
      if (end > 0) {
        const parts = splitTop(src.slice(i + 5, end), '|'); // lower | upper
        flush();
        if (kind === 'lim') out.push(<span className="mq-op mq-lim" key={`${keyBase}L${k++}`}><span>lim</span><span className="mq-lo">{renderMath(parts[0], `${keyBase}l${k}`)}</span></span>);
        else out.push(<span className="mq-op" key={`${keyBase}O${k++}`}><span className="mq-up">{renderMath(parts[1] ?? '', `${keyBase}u${k}`)}</span><span className={'mq-glyph' + (kind === 'int' ? ' is-int' : '')}>{kind === 'int' ? '∫' : '∑'}</span><span className="mq-lo">{renderMath(parts[0], `${keyBase}d${k}`)}</span></span>);
        i = end + 1; continue;
      }
    }
    if (c === '_') {
      if (src[i + 1] === '(') {
        const end = matchClose(src, i + 1);
        if (end > 0) { flush(); out.push(<sub key={`${keyBase}b${k++}`}>{renderMath(src.slice(i + 2, end), `${keyBase}B${k}`)}</sub>); i = end + 1; continue; }
      }
      const m = src.slice(i + 1).match(/^(-?\d+|[A-Za-z])/);
      if (m) { flush(); out.push(<sub key={`${keyBase}b${k++}`}>{m[1].replace('-', '−')}</sub>); i += 1 + m[1].length; continue; }
    }
    if (c === '^') {
      if (src[i + 1] === '(') {
        const end = matchClose(src, i + 1);
        if (end > 0) { flush(); out.push(<sup key={`${keyBase}s${k++}`}>{renderMath(src.slice(i + 2, end), `${keyBase}p${k}`)}</sup>); i = end + 1; continue; }
      }
      const m = src.slice(i + 1).match(/^(-?\d+|[A-Za-z])/);
      if (m) { flush(); out.push(<sup key={`${keyBase}s${k++}`}>{m[1].replace('-', '−')}</sup>); i += 1 + m[1].length; continue; }
    }
    if (src.startsWith('sqrt(', i)) {
      const end = matchClose(src, i + 4);
      if (end > 0) { flush(); out.push(<span className="mq-rad" key={`${keyBase}r${k++}`}>√<span className="mq-radc">{renderMath(src.slice(i + 5, end), `${keyBase}q${k}`)}</span></span>); i = end + 1; continue; }
    }
    buf += c; i++;
  }
  flush();
  return out;
}

export const MathText: React.FC<{ text: string; className?: string }> = ({ text, className }) => <span className={className}>{renderMath(text)}</span>;


export { typeset, needsTypeset } from './typeset';
