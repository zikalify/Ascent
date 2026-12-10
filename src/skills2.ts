import { Q, Skill } from './types';
import { fmt, fr, gcd, lerp, money, num } from './skills1';

const term = (c: number, v = 'x', first = false) => {
  if (c === 0) return '';
  const a = Math.abs(c), co = a === 1 && v ? '' : `${a}`;
  const s = `${co}${v}`;
  return first ? (c < 0 ? `-${s}` : s) : c < 0 ? ` - ${s}` : ` + ${s}`;
};
const poly = (cs: [number, string][]) => { let out = ''; let first = true; for (const [c, v] of cs) { if (c === 0) continue; out += term(c, v, first); first = false; } return out || '0'; };
const lin = (m: number, c: number, v = 'x') => poly([[m, v], [c, '']]).replace(/\s\+\s?$/, '');
const expAns = (cs: [number, string][]) => poly(cs);

// ---------- Algebra ----------
const subst: Skill = {
  id: 'subst', name: 'Substituting into formulas', topic: 'Algebra', lo: 3.5, hi: 6, pre: ['negs', 'bidmas'],
  guide: { title: 'Substitute values into an expression', steps: ['Replace each letter with its value, using parentheses, especially for negatives.', 'Follow the order of operations.', 'Write each step on its own line.'] },
  gen: (t, r) => {
    const a = r.i(2, 6), b = r.i(2, 9);
    if (t < 0.4) { const c = r.i(1, 9); return num(`Work out ${a}x + ${c} when x = ${b}.`, a * b + c, [`Replace x with ${b}: ${a} x ${b} + ${c}.`, `${a * b} + ${c} = ${a * b + c}.`]); }
    if (t < 0.75) { const x = r.i(-5, -2), c = r.i(1, 9); return num(`Work out ${a}x^2 - ${c} when x = ${x}.`, a * x * x - c, [`Replace x with (${x}): ${a} x (${x})^2 - ${c}.`, `(${x})^2 = ${x * x}, so ${a} x ${x * x} - ${c} = ${a * x * x - c}.`]); }
    const x = r.i(-4, 4), y = r.i(-4, 5), c = r.i(2, 5);
    return num(`Work out ${c}x^2 - ${a}xy + y when x = ${x} and y = ${y}.`, c * x * x - a * x * y + y, [`Substitute: ${c} × (${x})^2 - ${a} × (${x}) × (${y}) + (${y}).`, `${c * x * x} - (${a * x * y}) + (${y}) = ${c * x * x - a * x * y + y}.`]);
  },
};
const simplify: Skill = {
  id: 'simplify', name: 'Collecting like terms', topic: 'Algebra', lo: 4, hi: 6, pre: ['negs'],
  guide: { title: 'Simplify an expression', steps: ['Spot like terms: same letter and same power (3x and 5x, but not 3x and 3x^2).', 'Add or subtract the numbers in front, keeping the sign with each term.', 'Write the answer neatly, usually with the highest power first.'], tip: 'Type powers with ^, e.g. 3x^2 + 2x.' },
  gen: (t, r) => {
    const a = r.i(2, 9), b = r.i(1, 7), c = r.i(1, 9), d = r.i(-6, 8) || 3;
    if (t < 0.5) { const e = r.i(1, 6); const A = a + e; return { prompt: `Simplify ${a}x + ${b}y + ${e}x - ${c}y.`, kind: 'expr', ans: poly([[A, 'x'], [b - c, 'y']]), disp: poly([[A, 'x'], [b - c, 'y']]), steps: [`x terms: ${a}x + ${e}x = ${A}x.`, `y terms: ${b}y - ${c}y = ${b - c}y.`, `Answer: ${poly([[A, 'x'], [b - c, 'y']])}.`] }; }
    const e = r.i(1, 5), f = r.i(2, 7);
    const sq = a - e, lx = d + f;
    return { prompt: `Simplify ${a}x^2 + ${f}x - ${e}x^2 + ${d < 0 ? `(${d})` : d}x + ${c}.`, kind: 'expr', ans: poly([[sq, 'x^2'], [lx, 'x'], [c, '']]), disp: poly([[sq, 'x^2'], [lx, 'x'], [c, '']]), steps: [`x^2 terms: ${a} - ${e} = ${sq}.`, `x terms: ${f} + (${d}) = ${lx}.`, `Number: ${c}.`, `Answer: ${poly([[sq, 'x^2'], [lx, 'x'], [c, '']])}.`] };
  },
};
const expand: Skill = {
  id: 'expand', name: 'Expanding expressions', topic: 'Algebra', lo: 5, hi: 7.5, pre: ['simplify'],
  guide: { title: 'Expand an expression', steps: ['Multiply every term inside the parenthesis by the term outside.', 'Two parentheses: multiply each term in the first by each term in the second (FOIL or the grid).', 'Collect like terms at the end. Watch the signs.'] },
  gen: (t, r) => {
    if (t < 0.4) { const a = r.i(2, 9), b = r.i(2, 9), c = r.i(-8, 8) || 4; return { prompt: `Expand ${a}(${b}x ${c < 0 ? '-' : '+'} ${Math.abs(c)}).`, kind: 'expr', ans: poly([[a * b, 'x'], [a * c, '']]), disp: poly([[a * b, 'x'], [a * c, '']]), steps: [`${a} x ${b}x = ${a * b}x.`, `${a} x ${c < 0 ? '(' + c + ')' : c} = ${a * c}.`, `Answer: ${poly([[a * b, 'x'], [a * c, '']])}.`] }; }
    const p = r.i(-7, 7) || 2, q = r.i(-7, 7) || 3;
    if (t < 0.75) return { prompt: `Expand and simplify (x ${p < 0 ? '-' : '+'} ${Math.abs(p)})(x ${q < 0 ? '-' : '+'} ${Math.abs(q)}).`, kind: 'expr', ans: poly([[1, 'x^2'], [p + q, 'x'], [p * q, '']]), disp: poly([[1, 'x^2'], [p + q, 'x'], [p * q, '']]), steps: [`x × x = x^2. x × ${q} = ${q}x and ${p} × x = ${p}x.`, `${p} × ${q} = ${p * q}.`, `Collect: ${poly([[1, 'x^2'], [p + q, 'x'], [p * q, '']])}.`] };
    const a = r.i(2, 4), b = r.i(1, 5);
    return { prompt: `Expand and simplify (${a}x ${p < 0 ? '-' : '+'} ${Math.abs(p)})(x ${q < 0 ? '-' : '+'} ${b}).`, kind: 'expr', ans: poly([[a, 'x^2'], [a * b + p, 'x'], [p * b, '']]), disp: poly([[a, 'x^2'], [a * b + p, 'x'], [p * b, '']]), steps: [`${a}x × x = ${a}x^2. ${a}x × ${b} = ${a * b}x. ${p} × x = ${p}x. ${p} × ${b} = ${p * b}.`, `Collect x terms: ${a * b}x + (${p})x = ${a * b + p}x.`, `Answer: ${poly([[a, 'x^2'], [a * b + p, 'x'], [p * b, '']])}.`] };
  },
};
const linear: Skill = {
  id: 'linear', name: 'Solving linear equations', topic: 'Algebra', lo: 4.5, hi: 7, pre: ['negs', 'simplify'],
  guide: { title: 'Solve a linear equation', steps: ['Whatever you do to one side, do to the other.', 'Collect the x terms on one side and numbers on the other (undo + and - first).', 'Then divide by the number in front of x.', 'Check by substituting your answer back in.'], tip: 'You can enter fractions like 3/2 or decimals.' },
  gen: (t, r) => {
    const x = r.i(-9, 12);
    if (t < 0.35) { const a = r.i(2, 9), b = r.i(1, 15); return num(`Solve ${a}x + ${b} = ${a * x + b}.`, x, [`Subtract ${b} from both sides: ${a}x = ${a * x}.`, `Divide by ${a}: x = ${x}.`], { note: 'x =' }); }
    if (t < 0.75) { const a = r.i(4, 9), c = r.i(1, a - 1), b = r.i(-9, 9), d = (a - c) * x + b; return num(`Solve ${a}x + ${b} = ${c}x + ${d}.`, x, [`Subtract ${c}x from both sides: ${a - c}x + ${b} = ${d}.`, `Subtract ${b}: ${a - c}x = ${d - b}.`, `Divide by ${a - c}: x = ${x}.`], { note: 'x =' }); }
    const a = r.i(2, 5), b = r.i(1, 6), c = r.i(2, 4), d = r.i(1, 7);
    const rhs = a * (x + b) - c * (x - d); // a(x+b) - c(x-d) = rhs
    const coef = a - c, k = a * b + c * d; const sol = (rhs - k) / coef;
    if (coef === 0) return linear.gen(0.2, r);
    return num(`Solve ${a}(x + ${b}) - ${c}(x - ${d}) = ${rhs}.`, sol, [`Expand: ${a}x + ${a * b} - ${c}x + ${c * d} = ${rhs}.`, `Collect: ${coef}x + ${k} = ${rhs}.`, `${coef}x = ${rhs - k}, so x = ${fmt(sol, 4)}.`], { note: 'x =', tol: 0.001 });
  },
};
const factor: Skill = {
  id: 'factorise', name: 'Factoring', topic: 'Algebra', lo: 6, hi: 8.5, pre: ['expand'],
  guide: { title: 'Factor an expression', steps: ['First take out any common factor.', 'x^2 + bx + c: find two numbers that multiply to c and add to b.', 'Difference of two squares: x^2 - a^2 = (x - a)(x + a).', 'For ax^2 + bx + c, multiply a × c, find the pair that adds to b, split the middle term, factor in pairs.', 'Always expand your answer to check.'], tip: 'Type parentheses, e.g. (x+2)(x+3).' },
  gen: (t, r) => {
    const mustMatch = /\(/; const mustMsg = 'Write it with parentheses, fully factored.';
    if (t < 0.25) { let b = r.i(2, 9), c = r.i(2, 9); while (gcd(b, c) !== 1) { b = r.i(2, 9); c = r.i(2, 9); } const g = r.i(2, 6); return { prompt: `Factor fully ${poly([[g * b, 'x'], [g * c, '']])}.`, kind: 'expr', ans: `${g}(${b}x+${c})`, disp: `${g}(${poly([[b, 'x'], [c, '']])})`, mustMatch, mustMsg, steps: [`Both terms divide by ${g}.`, `${g * b}x ÷ ${g} = ${b}x and ${g * c} ÷ ${g} = ${c}.`, `Answer: ${g}(${poly([[b, 'x'], [c, '']])}).`] }; }
    if (t < 0.6) { const p = r.i(-8, 8) || 2, q = r.i(-8, 8) || -3; return { prompt: `Factor ${poly([[1, 'x^2'], [p + q, 'x'], [p * q, '']])}.`, kind: 'expr', ans: `(x+${p})(x+${q})`, disp: `(x ${p < 0 ? '-' : '+'} ${Math.abs(p)})(x ${q < 0 ? '-' : '+'} ${Math.abs(q)})`, mustMatch, mustMsg, steps: [`Find two numbers that multiply to ${p * q} and add to ${p + q}.`, `${p} and ${q} work: ${p} x ${q} = ${p * q}, ${p} + ${q} = ${p + q}.`, `Answer: (x ${p < 0 ? '-' : '+'} ${Math.abs(p)})(x ${q < 0 ? '-' : '+'} ${Math.abs(q)}).`] }; }
    if (t < 0.8) { const a = r.i(2, 12); return { prompt: `Factor x^2 - ${a * a}.`, kind: 'expr', ans: `(x-${a})(x+${a})`, disp: `(x - ${a})(x + ${a})`, mustMatch, mustMsg, steps: [`This is a difference of two squares: x^2 - ${a}^2.`, `It factors to (x - ${a})(x + ${a}).`] }; }
    const a = r.pick([2, 3]), p = r.i(1, 5), q = r.i(1, 5) * (r.f() < 0.5 ? -1 : 1); // (ax+p)(x+q)
    const A = a, B = a * q + p, C = p * q;
    return { prompt: `Factor ${poly([[A, 'x^2'], [B, 'x'], [C, '']])}.`, kind: 'expr', ans: `(${a}x+${p})(x+${q})`, disp: `(${a}x + ${p})(x ${q < 0 ? '-' : '+'} ${Math.abs(q)})`, mustMatch, mustMsg, steps: [`Multiply a × c: ${A} × ${C} = ${A * C}. Find two numbers that multiply to ${A * C} and add to ${B}.`, `They are ${a * q} and ${p}. Split the middle: ${poly([[A, 'x^2'], [a * q, 'x'], [p, 'x'], [C, '']])}.`, `Factor in pairs: ${a}x(x ${q < 0 ? '-' : '+'} ${Math.abs(q)}) + ${p}(x ${q < 0 ? '-' : '+'} ${Math.abs(q)}) = (${a}x + ${p})(x ${q < 0 ? '-' : '+'} ${Math.abs(q)}).`] };
  },
};
const quad: Skill = {
  id: 'quad', name: 'Solving quadratics', topic: 'Algebra', lo: 6.5, hi: 9, pre: ['factorise', 'linear'],
  guide: { title: 'Solve a quadratic equation', steps: ['Rearrange to ax^2 + bx + c = 0.', 'Factor and set each parenthesis to 0. Or use the formula x = (-b ± sqrt(b^2 - 4ac)) ÷ 2a.', 'Check the discriminant b^2 - 4ac: positive gives two answers, zero gives one.', 'Give both solutions.'], tip: 'Enter both answers separated by a comma, e.g. 2, -5.' },
  gen: (t, r) => {
    const p = r.i(-8, 8) || 3, q = r.i(-8, 8) || -2;
    if (t < 0.5) return { prompt: `Solve ${poly([[1, 'x^2'], [-(p + q), 'x'], [p * q, '']])} = 0.`, kind: 'set', ans: [p, q], disp: p === q ? `${p}` : `${p}, ${q}`, note: 'Give all solutions, separated by commas', steps: [`Factor: (x ${-p < 0 ? '-' : '+'} ${Math.abs(p)})(x ${-q < 0 ? '-' : '+'} ${Math.abs(q)}) = 0.`, `Each parenthesis can be 0: x = ${p} or x = ${q}.`] };
    const a = r.pick([2, 3]); const B = a * (p + q) * -1 ; // a(x-p)(x-q)
    return { prompt: `Solve ${poly([[a, 'x^2'], [B, 'x'], [a * p * q, '']])} = 0.`, kind: 'set', ans: [p, q], disp: p === q ? `${p}` : `${p}, ${q}`, note: 'Give all solutions, separated by commas', steps: [`Divide everything by ${a}: ${poly([[1, 'x^2'], [-(p + q), 'x'], [p * q, '']])} = 0.`, `Factor: (x ${-p < 0 ? '-' : '+'} ${Math.abs(p)})(x ${-q < 0 ? '-' : '+'} ${Math.abs(q)}) = 0.`, `x = ${p} or x = ${q}.`] };
  },
};
const simult: Skill = {
  id: 'simult', name: 'Simultaneous equations', topic: 'Algebra', lo: 7, hi: 8.5, pre: ['linear'],
  guide: { title: 'Solve simultaneous equations', steps: ['Make the coefficients of one letter match (multiply an equation if needed).', 'Add or subtract the equations to eliminate that letter.', 'Solve for the other letter, then substitute back to find the first.', 'Check in both original equations.'], tip: 'Enter x first, then y: 3, -1.' },
  gen: (t, r) => {
    const x = r.i(-5, 6), y = r.i(-5, 6), a = r.i(1, 4), b = r.i(1, 4), c = r.i(1, 4) , d = r.i(1, 4) * (r.f() < 0.5 ? -1 : 1);
    if (a * d - b * c === 0) return simult.gen(t, r);
    const e1 = a * x + b * y, e2 = c * x + d * y;
    const L = (p: number, q: number) => `${p === 1 ? '' : p}x ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}y`;
    return { prompt: `Solve the simultaneous equations: ${L(a, b)} = ${e1} and ${L(c, d)} = ${e2}.`, kind: 'list', ans: [x, y], disp: `${x}, ${y}`, note: 'Give x then y, like 2, -1', steps: [`Make the x coefficients equal: multiply the first by ${c} and the second by ${a}.`, `Subtract to eliminate x and solve for y: y = ${y}.`, `Substitute y = ${y} into the first equation: x = ${x}.`, `Check in the second: ${c} x ${x} + (${d}) x ${y} = ${e2}.`] };
  },
};
const rearr: Skill = {
  id: 'rearr', name: 'Changing the subject', topic: 'Algebra', lo: 6, hi: 8, pre: ['linear'],
  guide: { title: 'Change the subject of a formula', steps: ['Treat it like solving an equation: the letter you want ends up alone.', 'Undo operations in reverse order: first + and -, then x and ÷, then powers or roots.', 'Do the same thing to both sides each time.'], tip: 'Type like (v-u)/t.' },
  gen: (t, r) => {
    const LETS = 'abcdfghkmnpqrstuvwxy'.split('');
    if (t < 0.4) {
      const [S, R, A, M] = r.shuffle(LETS);
      return { prompt: `Make ${S} the subject of ${R} = ${A} + ${S}${M}.`, kind: 'expr', ans: `(${R}-${A})/${M}`, disp: `(${R} - ${A})/${M}`, steps: [`Subtract ${A} from both sides: ${R} - ${A} = ${S}${M}.`, `Divide both sides by ${M}: ${S} = (${R} - ${A})/${M}.`] };
    }
    if (t < 0.75) {
      const k = r.i(2, 9); const [S, R, A] = r.shuffle(LETS);
      return { prompt: `Make ${S} the subject of ${R} = ${k}${S} + ${A}.`, kind: 'expr', ans: `(${R}-${A})/${k}`, disp: `(${R} - ${A})/${k}`, steps: [`Subtract ${A}: ${R} - ${A} = ${k}${S}.`, `Divide by ${k}: ${S} = (${R} - ${A})/${k}.`] };
    }
    const note = 'Use sqrt( ) and π or pi';
    const [S, R, B] = r.shuffle(LETS);
    const variant = r.i(1, 3);
    if (variant === 1) return { prompt: `Make ${S} the subject of ${R} = π${S}^2 (${S} positive).`, kind: 'expr', ans: `sqrt(${R}/pi)`, disp: `sqrt(${R}/π)`, steps: [`Divide by π: ${R}/π = ${S}^2.`, `Square root both sides: ${S} = sqrt(${R}/π).`], note };
    if (variant === 2) { const k = r.i(2, 9); return { prompt: `Make ${S} the subject of ${R} = ${k}π${S}^2 (${S} positive).`, kind: 'expr', ans: `sqrt(${R}/(${k}pi))`, disp: `sqrt(${R}/(${k}π))`, steps: [`Divide by ${k}π: ${R}/(${k}π) = ${S}^2.`, `Square root both sides: ${S} = sqrt(${R}/(${k}π)).`], note }; }
    return { prompt: `Make ${S} the subject of ${R} = π${S}^2${B} (${S} positive).`, kind: 'expr', ans: `sqrt(${R}/(pi${B}))`, disp: `sqrt(${R}/(π${B}))`, steps: [`Divide by π${B}: ${R}/(π${B}) = ${S}^2.`, `Square root both sides: ${S} = sqrt(${R}/(π${B})).`], note };
  },
};
const ineq: Skill = {
  id: 'ineq', name: 'Inequalities', topic: 'Algebra', lo: 5.5, hi: 7.5, pre: ['linear'],
  guide: { title: 'Solve a linear inequality', steps: ['Solve it like an equation, keeping the inequality sign.', 'If you multiply or divide by a negative number, flip the sign.', 'Read the sign as a sentence: x > 3 means x is greater than 3.'] },
  gen: (t, r) => {
    const a = r.i(2, 6), x = r.pick([-4, -3, -2, -1, 2, 3, 4, 5, 6, 7]), b = r.i(1, 9); const neg = t > 0.55; const A = neg ? -a : a; const rhs = A * x + b;
    const sign = r.pick(['>', '<']);
    const ans = (neg ? (sign === '>' ? '<' : '>') : sign);
    const opts = [`x ${ans} ${x}`, `x ${ans === '>' ? '<' : '>'} ${x}`, `x ${ans} ${-x}`, `x ${ans} ${x + (x + 1 === -x ? 2 : 1)}`];
    const order = r.shuffle([0, 1, 2, 3]);
    return { prompt: `Solve ${A === -1 ? '-' : A}x + ${b} ${sign} ${rhs}.`, kind: 'mc', ans: order.indexOf(0), choices: order.map(i => opts[i]), disp: opts[0], steps: [`Subtract ${b}: ${A}x ${sign} ${A * x}.`, neg ? `Divide by ${A} (negative), so flip the sign: x ${ans} ${x}.` : `Divide by ${A}: x ${ans} ${x}.`] };
  },
};
const seq: Skill = {
  id: 'seq', name: 'Sequences', topic: 'Algebra', lo: 4.5, hi: 7.5, pre: ['negs', 'simplify'],
  guide: { title: 'Sequences and the nth term', steps: ['Find the common difference between terms.', 'For a linear sequence the nth term is dn + c, where d is the difference.', 'Find c by comparing dn to the first term: c = first term - d.', 'Check with n = 1 and n = 2.'], tip: 'Type like 3n+2.' },
  gen: (t, r) => {
    const d = r.i(2, 9) * (t > 0.6 && r.f() < 0.4 ? -1 : 1), c = r.i(-5, 9), terms = [1, 2, 3, 4].map(n => d * n + c);
    if (t < 0.35) return num(`Find the next term: ${terms.join(', ')}, ...`, d * 5 + c, [`Differences are all ${d}.`, `${terms[3]} ${d < 0 ? '-' : '+'} ${Math.abs(d)} = ${d * 5 + c}.`]);
    if (t < 0.8) return { prompt: `Find the nth term of ${terms.join(', ')}, ...`, kind: 'expr', ans: poly([[d, 'n'], [c, '']]), disp: poly([[d, 'n'], [c, '']]), steps: [`Common difference: ${d}, so start with ${d}n.`, `${d} x 1 = ${d} but the first term is ${terms[0]}, so add ${c}.`, `nth term = ${poly([[d, 'n'], [c, '']])}.`] };
    const n = r.i(20, 60);
    return num(`The nth term of a sequence is ${poly([[d, 'n'], [c, '']])}. What is the ${n}th term?`, d * n + c, [`Replace n with ${n}: ${d} x ${n} ${c < 0 ? '-' : '+'} ${Math.abs(c)}.`, `${d * n} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${d * n + c}.`]);
  },
};
export const skills2: Skill[] = [subst, simplify, expand, linear, factor, quad, simult, rearr, ineq, seq];
export { poly, lin, term, expAns };
