// Turn what a learner types (a/b, ^, sqrt, pi ...) into display markup.
function groupLeft(s: string, end: number): number { // start index of operand ending at end (exclusive)
  let j = end;
  if (s[j - 1] === ')') { let d = 0; for (let m = j - 1; m >= 0; m--) { if (s[m] === ')') d++; if (s[m] === '(') { d--; if (d === 0) { j = m; while (j > 0 && /[a-z√]/i.test(s[j - 1])) j--; break; } } } if (j === end) return -1; }
  else while (j > 0 && /[A-Za-z0-9.π]/.test(s[j - 1])) j--;
  if (s[j - 1] === '^') { j--; if (s[j - 1] === ')') return groupLeft(s, j); while (j > 0 && /[A-Za-z0-9.π]/.test(s[j - 1])) j--; }
  return j;
}
function groupRight(s: string, start: number): number { // end index (exclusive) of operand starting at start
  let j = start;
  while (j < s.length && /[a-z√]/i.test(s[j]) && s[j + 1] !== undefined && /[a-z√]/i.test(s[j + 1]) ) j++;
  if (s[j] === '(' ) { let d = 0; for (let m = j; m < s.length; m++) { if (s[m] === '(') d++; if (s[m] === ')') { d--; if (d === 0) return m + 1; } } return -1; }
  if (s[start] === '-') j = start + 1;
  const m = s.slice(j).match(/^[A-Za-z0-9.π]+/); if (!m) return -1;
  let e = j + m[0].length; const sup = s.slice(e).match(/^\^(-?\d+|\([^)]*\))/); if (sup) e += sup[0].length;
  return e;
}
export function typeset(raw: string): string {
  let s = raw.replace(/√\(/g, 'sqrt(').replace(/√(\d+(?:\.\d+)?|[a-zA-Z])/g, 'sqrt($1)').replace(/\*/g, '·');
  s = s.replace(/[⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + (m.startsWith('⁻') ? '-' : '') + m.replace(/⁻/g, '').split('').map(d => '0123456789'['⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)]).join(''));
  let guard = 0;
  for (;;) {
    const i = s.indexOf('/'); if (i < 0 || guard++ > 20) break;
    const a = groupLeft(s, i), b = groupRight(s, i + 1);
    if (a < 0 || b < 0 || a === i) { s = s.slice(0, i) + '\u2044' + s.slice(i + 1); continue; }
    let num = s.slice(a, i), den = s.slice(i + 1, b);
    if (num.startsWith('(') && num.endsWith(')')) num = num.slice(1, -1);
    if (den.startsWith('(') && den.endsWith(')')) den = den.slice(1, -1);
    s = s.slice(0, a) + `@(${num}|${den})` + s.slice(b);
  }
  return s.replace(/\u2044/g, '/').replace(/(?<=[\w)])-(?=[\w(])/g, '\u2212');
}
export const needsTypeset = (raw: string) => /[\/^√*]|sqrt|pi|[⁰¹²³⁴⁵⁶⁷⁸⁹]/i.test(raw);
