// Presentation only. The engine still receives its original strings and answer data.
export type MathLine = { text: string; kind?: 'formula' | 'expression' | 'ask' | 'prose-suffix' };

export function questionLayout(prompt: string): MathLine[] {
  const subject = prompt.match(/^(Make [a-z] the subject of) (.+?)(\s+\([a-z] positive\))?\.$/);
  if (subject) return [
    { text: subject[1] },
    { text: subject[2], kind: 'expression' },
    { text: (subject[3] ?? '') + '.', kind: 'prose-suffix' },
  ];
  const fourier = prompt.match(/^(The Fourier series of f\(x\) = x on \(−π, π\) is) .+\. (Find b_\d+\.)$/);
  if (fourier) return [
    { text: `${fourier[1]}:` },
    { text: '@(a_0|2) + @sum(n = 1|∞) @keep([a_n cos(nx)) @keep(+ b_n sin(nx)]).', kind: 'formula' },
    { text: fourier[2], kind: 'ask' },
  ];
  const simultaneous = prompt.match(/^(Solve the simultaneous equations:) (.+) and (.+)\.$/);
  if (simultaneous) return [{ text: simultaneous[1] }, { text: simultaneous[2], kind: 'formula' }, { text: simultaneous[3] + '.', kind: 'formula' }];

  const definition = prompt.match(/^(.+?)\. ((?:Find|What is|How many) .+[?.])$/);
  if (definition && /@|[=^≡≤≥⇔²³]|\b\([−\dπ]/.test(definition[1])) {
    return [{ text: definition[1] + '.' }, { text: definition[2], kind: 'ask' }];
  }
  // Function-heavy notation benefits from a separate line. Keep ordinary short
  // mental-arithmetic questions and prose in the original reading flow.
  const symbolic = prompt.match(/^((?:Find the interval of convergence of|Work out|Evaluate|Solve|Expand and simplify|Expand|Simplify|Factor fully|Factor|Find) )(.+)$/);
  if (symbolic && /^(?:@(?:int|lim|sum|mat|det)\(|∫ |\S+\s[+−×·÷=<>≤≥]\s)/.test(symbolic[2]) &&
      !/\b(?:where|when|from|of|for|as|with|in the|and|or)\b/.test(symbolic[2]) &&
      (symbolic[2].length > 19 || /@(?:int|lim|sum|mat|det)\(/.test(symbolic[2]))) {
    return [{ text: symbolic[1].trimEnd() }, { text: symbolic[2], kind: 'formula' }];
  }
  return [{ text: prompt }];
}

export function stepLayout(text: string): MathLine[] {
  // The worked rearrangement is an equation by construction, even when a
  // randomly generated product spells an English word (e.g. as or to).
  const rearranged = text.match(/^(Subtract [a-z] from both sides:) ([a-z] [−-] [a-z] = [a-z]{2})\.$/);
  if (rearranged) return [{ text: rearranged[1] }, { text: rearranged[2], kind: 'expression' }, { text: '.', kind: 'prose-suffix' }];
  if (text.includes('\n')) return text.split('\n').map((line, i) => ({ text: line, kind: (i > 0 || /^[\d(−@=]|[a-z]\s*=|sqrt\(/.test(line)) && isMathTail(line) ? 'formula' : undefined }));
  if (text === 'bₙ = (1/π) ∫ x sin(nx) dx. Integrate by parts.') return [
    { text: 'Start with the sine coefficient:' },
    { text: 'b_n = @(1|π) @int(−π|π) x sin(nx) dx.', kind: 'formula' },
    { text: 'Integrate by parts.' },
  ];
  if (text === 'bₙ = 2(−1)^(n+1)/n.') return [{ text: 'b_n = @(2(−1)^(n + 1)|n).', kind: 'formula' }];
  if (text.startsWith('On the interval -π to π, the formulas are a_n')) return [
    { text: 'On the interval (−π, π), use cosine for a_n and sine for b_n:' },
    { text: 'a_n = @(1|π) @int(−π|π) f(x) cos(nx) dx', kind: 'formula' },
    { text: 'b_n = @(1|π) @int(−π|π) f(x) sin(nx) dx', kind: 'formula' },
  ];
  // Preserve the structure of worked steps: their operation first, then the line of maths.
  const split = text.match(/^([^:]{2,60}:) (.+)$/);
  if (split && isMathTail(split[2]) && /[=≈≡≤≥→]|@(?:mat|det|int|sum|lim)\(/.test(split[2]) &&
      (split[2].length > 19 || /@(?:mat|det|int|sum|lim)\(/.test(split[2])) &&
      /^(?:[\d(\[−+@=∫]|[\p{L}](?:[\s_^′″]|\())/u.test(split[2])) {
    return [{ text: split[1] }, { text: split[2], kind: 'formula' }];
  }
  return [{ text, kind: /^=\s/.test(text) ? 'formula' : undefined }];
}

export type MathPart = { text: string; kind: 'prose' | 'symbol' | 'expression' };

// Recognise notation before styling it. In particular, the article "a" and the
// pronoun "I" aren't variables just because they occupy one character.
const MATH_WORD = /^(?:sin|cos|tan|csc|sec|cot|arcsin|arccos|arctan|arg|mod|lim|log|ln|sqrt|exp|det|lcm|gcd|Var|GL|SL|diag|Re|Im|pi|dx|dy|dz|dt|dr|du|dv|df|dy dx)$/;
const OP = /^[=+−×·÷*/^_<>≤≥≈≠≡±→⇒⇔∧∨⊕¬∣∥|!%°′″]+/;
const GLYPH = /^[√∏ᵢπφθλμΣ∑∫∂∞χσρτβΔℝℤℕ½¼¾₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵃᵇᵐᵖᵠˣʸ✓]/u;
const WORD = /^[A-Za-z]+(?:['’][A-Za-z]+)*/;
const NUM = /^(?:\d+(?:\.\d+)?|\.\d+)/;
const MARKER = /^@(?:mat|det|int|sum|lim|keep)?\(/;
const NUM_UNIT = /^(?:(?:km\/h|km|cm[²³]?|mm|m[²³]?|kg|g|hours?|minutes?|mins?|seconds?)\b|[%°])/;

function closeOf(s: string, at: number) {
  let level = 0;
  for (let i = at; i < s.length; i++) { if (s[i] === '(') level++; if (s[i] === ')' && --level === 0) return i; }
  return -1;
}

// Common compact terms used in lesson prose, plus products in an active
// expression. Never treat every two-letter English word as a product.
const COMPACT = /^(?:ab|ac|ad|at|ba|bc|bi|ce|di|dh|eg|ei|fg|fh|mx|np|st|xy|xz|yx|yz|zx|zy)$/i;
const PROSE_PAIR = /^(?:am|an|as|at|be|by|do|go|he|if|in|is|it|me|my|no|of|on|or|so|th|to|up|us|we)$/i;
const MODIFIER = /^[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵃᵇᵐᵖᵠˣʸᵢ₀-₉^=_′″]/u;
const FORMULA_LABEL = /^(?:GCD|LCM|trace|determinant)\b/i;
const LABELLED_EXPRESSION = /^(?:Distance = speed [×·] time|speed = distance ÷ time|time = distance ÷ speed|(?:Area = )?length [×·] width|(?:Area = )?½ [×·] base [×·] height|\(1 ÷ determinant\) [×·] \[\[[^\n]+?\]\]|Opposite ÷ adjacent = 1|probability = the number of outcomes you want ÷ the total number of outcomes|sin of the angle = opposite ÷ hypotenuse|cos = adjacent ÷ hypotenuse|tan = opposite ÷ adjacent|area of the end [×·] length|slope = change in y ÷ change in x|[Δ]₁ = gcd of all entries = [−-]?\d+|P\(red\) = [\d/]+)/i;

function mathToken(s: string, at: number, inRun = false): { end: number; kind: 'atom' | 'op' | 'punct' | 'struct' } | null {
  const t = s.slice(at), marker = t.match(MARKER);
  if (marker) { const end = closeOf(s, at + marker[0].length - 1); if (end >= 0) return { end: end + 1, kind: 'struct' }; }
  const labelled = t.match(LABELLED_EXPRESSION);
  if (labelled && (at === 0 || !/[\p{L}]/u.test(s[at - 1]))) return { end: at + labelled[0].length, kind: 'struct' };
  const label = t.match(FORMULA_LABEL);
  if (label && (/^(?:\s*=\s*[−-]?\d|\s*\()/u.test(t.slice(label[0].length)) || inRun && /^(?:GCD|LCM)$/.test(label[0]))) return { end: at + label[0].length, kind: 'atom' };
  if (/^(?:…|\.\.\.)/.test(t) && inRun && /[+−×·÷=,-]\s*$/.test(s.slice(0, at))) return { end: at + (t[0] === '…' ? 1 : 3), kind: 'struct' };
  if (/^[()\[\]{},]/.test(t)) return { end: at + 1, kind: 'punct' };
  if (/^[£$€₱¥₹₩]/.test(t) && NUM.test(t.slice(1))) return { end: at + 1 + t.slice(1).match(NUM)![0].length, kind: 'atom' };
  const number = t.match(NUM);
  if (number) {
    let end = at + number[0].length;
    const unit = s.slice(end).match(/^(\s*)(.*)/)?.[0] ?? '';
    const suffix = unit.trimStart().match(NUM_UNIT);
    // An adjacent m followed by an operator can be multiplication, not metres.
    if (suffix && (unit !== unit.trimStart() || /^[%°]/.test(suffix[0]))) end += unit.length - unit.trimStart().length + suffix[0].length;
    return { end, kind: 'atom' };
  }
  const abs = t.match(/^\|[^|]+\|/);
  if (abs && !/[A-Za-z]{3,}/.test(abs[0])) return { end: at + abs[0].length, kind: 'struct' };
  const op = t.match(OP);
  if (op || /^-(?=\s|[\d(]|\p{L})/u.test(t) || /^:(?=\d)/.test(t)) return { end: at + (op?.[0].length ?? 1), kind: 'op' };
  if (GLYPH.test(t)) return { end: at + 1, kind: 'atom' };
  if (t.startsWith('sqrt(')) { const end = closeOf(s, at + 4); if (end >= 0) return { end: end + 1, kind: 'struct' }; }
  const word = t.match(WORD)?.[0];
  if (!word) return null;
  if (/^[A-Z]$/.test(word) && (t[1] === ' ' && /^[A-Z][a-z]/.test(t.slice(2)) && /^\s+(?:square|prism|line|circle|parabola|formula|matrix|function)\b/i.test(t.slice(1)) || /^-(?:shaped|step|axis|digit|th)\b/.test(t.slice(1)))) return null;
  if (word.length === 1 || MATH_WORD.test(word) || /^(?:AB|BA)$/.test(word)) return { end: at + word.length, kind: 'atom' };
  // Coefficients before a root, and compact products in formulae.
  if (/^[a-zA-Z]sqrt\(/.test(t)) return { end: at + 1, kind: 'atom' };
  if (word.length >= 2 && word.length <= 3 && /^[A-Za-z]+$/.test(word)) {
    const before = s.slice(0, at).trimEnd().slice(-1);
    const after = s.slice(at + word.length);
    const modified = MODIFIER.test(after);
    const attached = /[=+−^_(]/.test(s[at - 1] ?? '');
    const nextOperator = /^\s*[=+−×·÷<>≤≥≈≡]/.test(after);
    const afterOperator = inRun && /[=+−×·÷<>≤≥≈*/^-]/.test(before);
    const compact = /^(?:ab|ad|bc|bi|xy|xz|yx|yz|zx|zy|np)$/.test(word) || (COMPACT.test(word) && (afterOperator || nextOperator && !PROSE_PAIR.test(word) || attached));
    if (modified || word.length === 2 && (compact || !PROSE_PAIR.test(word) && (attached || nextOperator || afterOperator))) return { end: at + word.length, kind: 'struct' };
  }
  return null;
}

// A long worked-step tail may mix equations and prose. Only promote the
// whole tail to a formula when the tokenizer found no prose inside it.
function isMathTail(text: string): boolean {
  return distinguishMath(text).every(p => p.kind !== 'prose' || !/[\p{L}\p{N}]/u.test(p.text));
}

export function distinguishMath(source: string): MathPart[] {
  const out: MathPart[] = [];
  let prose = '';
  const flush = () => { if (prose) { out.push({ text: prose, kind: 'prose' }); prose = ''; } };
  for (let i = 0; i < source.length;) {
    const hit = mathToken(source, i);
    if (source[i] === ',' || source[i] === '.' && !/\d/.test(source[i + 1] ?? '')) { prose += source[i++]; continue; }
    if (!hit) { const text = source.slice(i).match(WORD)?.[0] ?? source[i]; prose += text; i += text.length; continue; }
    let e = i, depth = 0, signal = 0, atoms = 0, meaningful = i, struct = false;
    for (let at = i; at < source.length;) {
      const part = mathToken(source, at, atoms > 0);
      if (part && at > i && source[at] === '(' && /^\(\s*(?:(?:[Aa]\s+[A-Za-z]{2,}\b|[A-Za-z]\s+(?:is|positive)\b)|(?:about|here|it|not|said|same|the|where|which)\b|[−-]?\d+\s+or\b)/.test(source.slice(at)) && source[at - 1] === ' ') break;
      if (part && at > i && source[at] === ',' && depth === 0 && /^(?:,\s*(?:[A-Za-z]{3,}\b|[A-Za-z]\s*=|[([]|[−-]?\d+(?:\.\d+)?\s+(?!(?:cm|mm|km|kg|m|g)\b)[A-Za-z]{2,}\b))/.test(source.slice(at))) break;
      if (!part) break;
      const raw = source.slice(at, part.end);
      if (part.kind === 'punct') {
        if (/^[([{]$/.test(raw)) depth++;
        if (/^[)\]}]$/.test(raw)) { if (depth === 0) break; depth--; }
        if (raw !== ',' && depth === 0) { signal++; meaningful = part.end; }
      }
      if (part.kind === 'atom' || part.kind === 'struct') {
        // A spaced article is prose unless followed by an actual maths operator.
        if (/^[aAI]$/.test(raw) && (at === 0 || /[\s(,]/.test(source[at - 1])) &&
            /^(?:\s+[A-Za-z]{2,}\b|\s+\d)/.test(source.slice(part.end)) && !/^\s+(?:sqrt|mod|sin|cos|tan|ln)\b/.test(source.slice(part.end)) &&
            (atoms === 0 || !/[=+−×·÷*/^_(<≥≈]/.test(source.slice(i, at).trimEnd().slice(-1)))) break;
        atoms++; meaningful = part.end; struct ||= part.kind === 'struct';
        if (part.kind === 'struct' || GLYPH.test(raw) && raw !== 'π') signal += 2;
        if (atoms > 1 && at === e && /[\dA-Za-z)]/.test(source[at - 1] ?? '')) signal++;
      }
      if (part.kind === 'op') { signal++; if (/^[!%°′″]+$/.test(raw)) meaningful = part.end;
        if (raw === '=' && /^\s*\?/.test(source.slice(part.end))) { meaningful = part.end + source.slice(part.end).match(/^\s*\?/)![0].length; break; } }
      e = part.end;
      at = e + (source.slice(e).match(/^\s+/)?.[0].length ?? 0);
    }
    if (i === meaningful || atoms === 0 || depth > 0 && hit.kind === 'punct') {
      // Standalone operators used as words, e.g. “> means greater than”.
      if (hit.kind === 'op' && !/^[-'’]$/.test(source.slice(i, hit.end)) && !/^[\w\s]*https?:/i.test(source.slice(i - 6, i + 8))) { flush(); out.push({ text: source.slice(i, hit.end), kind: 'symbol' }); i = hit.end; }
      else { prose += source.slice(i, hit.end); i = hit.end; }
      continue;
    }
    const math = source.slice(i, meaningful);
    // Keep plain contextual numbers, lone variables, and labels visually distinct inline.
    const strong = struct || /^(?:AB|BA)$/.test(math) || signal >= 1 && (/[@√^=<>≤≥≈≠≡→⇒⇔∧∨⊕¬±+−×·÷*/₀-₉⁰-⁹]/u.test(math) || atoms > 1) && !/^[-−]?\d+(?:\.\d+)?(?:\s+[a-z]+)?[%°]?$/.test(math);
    flush(); out.push({ text: math, kind: strong ? 'expression' : 'symbol' }); i = meaningful;
  }
  flush();
  return out;
}
