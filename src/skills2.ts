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
const br = (n: number) => n < 0 ? `(${n})` : `${n}`;

// ---------- Algebra ----------
const subst: Skill = {
  id: 'subst', name: 'Substituting into formulas', topic: 'Algebra', lo: 3.5, hi: 6, pre: ['negs', 'bidmas'],
  guide: { title: 'Substitute values into an expression', steps: ['An expression is a string of numbers and letters, like 3x + 2. The letter stands in for a number, and substituting means swapping the letter for the number you are given.', 'Example: Work out 3x + 2 when x = 5. Replace x with 5. It helps to write it in brackets: 3(5) + 2.', 'Now work it out, multiplying before adding: 3 × 5 = 15, then 15 + 2 = 17.', 'Put negative numbers in brackets too, so the signs stay clear: 2x^2 when x = -3 becomes 2 × (-3)^2.', 'Mind the order: (-3)^2 = (-3) × (-3) = 9 (the square of a negative is positive), so 2 × 9 = 18.', 'Write each step on its own line and there is nowhere for a slip to hide.'], tip: 'Enter the value after putting in the given numbers.' },
  gen: (t, r) => {
    const a = r.i(2, 6), b = r.i(2, 9);
    if (t < 0.4) { const c = r.i(1, 9); return num(`Work out ${a}x + ${c} when x = ${b}.`, a * b + c, [`Put ${b} in place of x. The number next to x means multiply.\n${a} × ${b} + ${c}`, `Multiply before adding.\n${a} × ${b} = ${a * b}\n${a * b} + ${c} = ${a * b + c}`]); }
    if (t < 0.75) { const x = r.i(-5, -2), c = r.i(1, 9); return num(`Work out ${a}x^2 - ${c} when x = ${x}.`, a * x * x - c, [`Replace x with (${x}): ${a} x (${x})^2 - ${c}.`, `(${x})^2 = ${x * x}, so ${a} x ${x * x} - ${c} = ${a * x * x - c}.`]); }
    const x = r.i(-4, 4), y = r.i(-4, 5), c = r.i(2, 5);
    return num(`Work out ${c}x^2 - ${a}xy + y when x = ${x} and y = ${y}.`, c * x * x - a * x * y + y, [`Replace every x with ${x} and every y with ${y}. Brackets keep a negative sign attached to its number.\n${c} × (${x})^2 − ${a} × ${br(x)} × ${br(y)} + ${br(y)}`, `Square first, then multiply the groups.\n(${x})^2 = ${x * x}\n${c} × ${x * x} = ${c * x * x}\n${a} × ${br(x)} × ${br(y)} = ${a * x * y}`, `Now subtract and add in order.\n${c * x * x} − ${br(a * x * y)} + ${br(y)} = ${c * x * x - a * x * y + y}`]);
  },
};
const simplify: Skill = {
  id: 'simplify', name: 'Collecting like terms', topic: 'Algebra', lo: 4, hi: 6, pre: ['negs'],
  guide: { title: 'Simplify an expression, step by step', steps: ['An expression is a string of numbers and letters, like 4x + 2y + 3x - 5y. "Simplify" means tidy it up: rewrite it in as few pieces as possible.', 'Each piece is called a term. A term is a number on its own (like 4) or a number with a letter (like 3x). The + and - signs separate the terms, and the sign belongs to the term after it, so in 4x - 5y the second term is -5y.', 'A letter just stands in for a number, and 3x means 3 × that number.', 'Two terms are "like" when their letter part matches exactly. 4x and 3x are like terms. 4x and 4y are not, and x and x^2 are not, because x^2 means x × x. Plain numbers are always like each other.', 'Collecting like terms means adding or subtracting the numbers in front of the matching terms. The letter part never changes.', 'Example: Simplify 4x + 2y + 3x - 5y. Find the matching terms first: 4x and 3x are the x terms; 2y and -5y are the y terms.', 'Collect the x terms: 4 + 3 = 7, so 4x + 3x = 7x. It works like counting: 4 of something plus 3 more of the same thing makes 7.', 'Collect the y terms: 2 - 5 = -3, so 2y - 5y = -3y.', 'Put the collected terms together: 4x + 2y + 3x - 5y = 7x - 3y.', 'Stop when nothing matches. 7x and 3y are not like terms, so 7x - 3y is the finished answer.'], tip: 'Type powers with ^, so x squared is typed x^2. And remember, x and x^2 cannot be collected together.' },
  gen: (t, r) => {
    const a = r.i(2, 9), b = r.i(1, 7), c = r.i(1, 9), d = r.i(-6, 8) || 3;
    if (t < 0.5) { const e = r.i(1, 6); const A = a + e; return { prompt: `Simplify ${a}x + ${b}y + ${e}x - ${c}y.`, kind: 'expr', ans: poly([[A, 'x'], [b - c, 'y']]), disp: poly([[A, 'x'], [b - c, 'y']]), steps: [`These two terms both count copies of x. Add the numbers in front.\n${a}x + ${e}x = ${A}x`, `Now count copies of y separately.\n${poly([[b, 'y'], [-c, 'y']])} = ${term(b - c, 'y', true) || '0'}`, `Answer: ${poly([[A, 'x'], [b - c, 'y']])}.`] }; }
    const e = r.i(1, 5), f = r.i(2, 7);
    const sq = a - e, lx = d + f;
    return { prompt: `Simplify ${a}x^2 + ${f}x - ${e}x^2 + ${d < 0 ? `(${d})` : d}x + ${c}.`, kind: 'expr', ans: poly([[sq, 'x^2'], [lx, 'x'], [c, '']]), disp: poly([[sq, 'x^2'], [lx, 'x'], [c, '']]), steps: [`The squared terms count copies of x². Combine them separately from the x terms.\n${poly([[a, 'x²'], [-e, 'x²']])} = ${term(sq, 'x²', true) || '0'}`, `Next combine the x terms.\n${f}x + (${term(d, 'x', true)}) = ${term(lx, 'x', true) || '0'}`, `The plain number ${c} has no matching term, so leave it as it is.`, `Answer: ${poly([[sq, 'x^2'], [lx, 'x'], [c, '']])}.`] };
  },
};
const expand: Skill = {
  id: 'expand', name: 'Expanding expressions', topic: 'Algebra', lo: 5, hi: 7.5, pre: ['simplify'],
  guide: { title: 'Expand an expression, step by step', steps: ['An expression is a string of numbers and letters, like 3(2x + 5). "Expand" means multiply out: get rid of the brackets.', 'Brackets group things into one package. The number right in front of the brackets multiplies every piece inside, not just the first one. In 3(2x + 5), the 3 multiplies both 2x and 5.', 'Each piece inside is called a term, so here the terms are 2x and 5.', 'To multiply a term with a letter, multiply the numbers and keep the letter on the end: 3 × 2x = 6x, because 3 × 2 = 6.', 'Example: Expand 3(2x + 5). First multiply 3 by the first term: 3 × 2x = 6x.', 'Then multiply 3 by the second term: 3 × 5 = 15.', 'Add the two signed results: 3(2x + 5) = 6x + 15.', 'A minus inside the brackets carries through: 3(2x - 5) = 6x - 15, because 3 × (-5) = -15.', 'A letter in front works the same way: x(x + 4) = x × x + x × 4 = x^2 + 4x. (x × x is written x^2, said "x squared".)', 'Later, questions get two sets of brackets, like (x + 2)(x + 3). Multiply each term in the first by each term in the second (x × x = x^2, x × 3 = 3x, 2 × x = 2x, 2 × 3 = 6), then collect the matching terms: x^2 + 3x + 2x + 6 = x^2 + 5x + 6.'], tip: 'The most common slip is multiplying only the first term: 3(2x + 5) is not 6x + 5. The 3 has to reach the 5 as well.' },
  gen: (t, r) => {
    if (t < 0.4) { const a = r.i(2, 9), b = r.i(2, 9), c = r.i(-8, 8) || 4; return { prompt: `Expand ${a}(${b}x ${c < 0 ? '-' : '+'} ${Math.abs(c)}).`, kind: 'expr', ans: poly([[a * b, 'x'], [a * c, '']]), disp: poly([[a * b, 'x'], [a * c, '']]), steps: [`${a} x ${b}x = ${a * b}x.`, `${a} x ${c < 0 ? '(' + c + ')' : c} = ${a * c}.`, `Answer: ${poly([[a * b, 'x'], [a * c, '']])}.`] }; }
    const p = r.i(-7, 7) || 2, q = r.i(-7, 7) || 3;
    if (t < 0.75) return { prompt: `Expand and simplify (x ${p < 0 ? '-' : '+'} ${Math.abs(p)})(x ${q < 0 ? '-' : '+'} ${Math.abs(q)}).`, kind: 'expr', ans: poly([[1, 'x^2'], [p + q, 'x'], [p * q, '']]), disp: poly([[1, 'x^2'], [p + q, 'x'], [p * q, '']]), steps: [`Multiply each part of the first bracket by each part of the second. That gives four products.\nx × x = x²\nx × ${br(q)} = ${term(q, 'x', true)}\n${br(p)} × x = ${term(p, 'x', true)}\n${br(p)} × ${br(q)} = ${p * q}`, `Only the two x terms match. Add their multipliers and keep the square and the plain number as they are.\n${poly([[1, 'x²'], [q, 'x'], [p, 'x'], [p * q, '']])} = ${poly([[1, 'x²'], [p + q, 'x'], [p * q, '']])}`] };
    const a = r.i(2, 4), b = r.i(1, 5) * (q < 0 ? -1 : 1);
    return { prompt: `Expand and simplify (${a}x ${p < 0 ? '-' : '+'} ${Math.abs(p)})(x ${b < 0 ? '-' : '+'} ${Math.abs(b)}).`, kind: 'expr', ans: poly([[a, 'x^2'], [a * b + p, 'x'], [p * b, '']]), disp: poly([[a, 'x^2'], [a * b + p, 'x'], [p * b, '']]), steps: [`${a}x × x = ${a}x^2. ${a}x × ${b} = ${a * b}x. ${p} × x = ${p}x. ${p} × ${b} = ${p * b}.`, `Collect x terms: ${a * b}x + (${p})x = ${a * b + p}x.`, `Answer: ${poly([[a, 'x^2'], [a * b + p, 'x'], [p * b, '']])}.`] };
  },
};
const linear: Skill = {
  id: 'linear', name: 'Solving linear equations', topic: 'Algebra', lo: 4.5, hi: 7, pre: ['negs', 'simplify'],
  guide: { title: 'Solve a linear equation', steps: ['An equation says two things are equal, with a letter (usually x) standing for a number you do not know yet. Solving it means finding that number.', 'The one rule: whatever you do to one side, do to the other. The equation then stays true, like a balanced set of scales.', 'Example: Solve 3x + 4 = 19. You want x on its own, so undo what is around it. The +4 goes first: subtract 4 from both sides, giving 3x = 15.', 'Now undo the ×3: divide both sides by 3, giving x = 5.', 'Check it in the original: 3 × 5 + 4 = 19. It works, so x = 5 is right.', 'Undo things in reverse order of how they were done to x: + and - first, then × and ÷.', 'Later, x appears on both sides, like 5x + 2 = 2x + 11. Collect the x terms on one side first: subtract 2x from both sides to get 3x + 2 = 11, then carry on as before: x = 3.'], tip: 'You can type fractions like 3/2 or decimals if x does not come out whole.' },
  gen: (t, r) => {
    const x = r.i(-9, 12);
    if (t < 0.35) { const a = r.i(2, 9), b = r.i(1, 15); return num(`Solve ${a}x + ${b} = ${a * x + b}.`, x, [`Subtract ${b} from both sides: ${a}x = ${a * x}.`, `The left side is ${a} times x. Divide both sides by ${a} to leave x on its own.\nx = ${a * x} ÷ ${a} = ${x}`], { note: 'x =' }); }
    if (t < 0.75) { const a = r.i(4, 9), c = r.i(1, a - 1), b = r.i(-9, 9), d = (a - c) * x + b; return num(`Solve ${a}x + ${b} = ${c}x + ${d}.`, x, [`Subtract ${c}x from both sides: ${a - c}x + ${b} = ${d}.`, `${b < 0 ? 'Add' : 'Subtract'} ${Math.abs(b)} on both sides to get the x part on its own.\n${term(a-c, 'x', true)} = ${d} − ${br(b)} = ${d-b}`, `Divide both sides by ${a - c}.\nx = ${d-b} ÷ ${a-c} = ${x}`], { note: 'x =' }); }
    const a = r.i(2, 5), b = r.i(1, 6), c = r.i(2, 4), d = r.i(1, 7);
    const rhs = a * (x + b) - c * (x - d); // a(x+b) - c(x-d) = rhs
    const coef = a - c, k = a * b + c * d; const sol = (rhs - k) / coef;
    if (coef === 0) return linear.gen(0.2, r);
    const numr = rhs - k;
    return num(`Solve ${a}(x + ${b}) - ${c}(x - ${d}) = ${rhs}.`, sol, [`Expand: ${a}x + ${a * b} - ${c}x + ${c * d} = ${rhs}.`, `Bring the x parts together and the plain numbers together.\n${term(coef, 'x', true)} + ${k} = ${rhs}`, `Subtract ${k} from both sides, then divide by the number in front of x.\n${term(coef, 'x', true)} = ${rhs} − ${k} = ${numr}\nx = ${numr} ÷ ${br(coef)} = ${sol}`], { note: 'x =', tol: 0.001 });
  },
};
const factor: Skill = {
  id: 'factorise', name: 'Factoring', topic: 'Algebra', lo: 6, hi: 8.5, pre: ['expand'],
  guide: { title: 'Factor an expression, step by step', steps: ['An expression is a string of numbers and letters, like 14x + 4. "Factor" means pull out whatever its parts share and write it outside a pair of brackets: the exact opposite of expanding (multiplying out).', 'Example: Factor fully 14x + 4. The parts, called terms, are 14x and 4.', 'A factor of a number is anything that divides it exactly. 2 is a factor of 14 because 14 ÷ 2 = 7 exactly.', 'Find the biggest number that is a factor of every term. 14 and 4 both divide by 2, and nothing bigger works, so the common factor is 2.', 'Write that number in front of a pair of brackets: 2( ).', 'Fill the brackets by dividing each term by the number outside: 14x ÷ 2 = 7x, and 4 ÷ 2 = 2. That gives 2(7x + 2).', '"Fully" means nothing left inside the brackets still shares a factor. 7x and 2 share nothing, so 2(7x + 2) is the finished answer.', 'Always check by multiplying back out: 2 × 7x = 14x and 2 × 2 = 4, so 2(7x + 2) = 14x + 4, which matches the question.', 'Letters can be common factors too: 6x^2 + 3x = 3x(2x + 1), because 3x divides both terms exactly.', 'Later you will meet ones like x^2 + 5x + 6. Find two numbers that multiply to the last number (6) and add to the middle one (5): that is 3 and 2, so x^2 + 5x + 6 = (x + 3)(x + 2).', 'One more pattern for later: x^2 minus a square, like x^2 - 9, always factors to (x - 3)(x + 3).'], tip: 'Type brackets in your answer, e.g. (x+2)(x+3). Multiplying your answer back out is the fastest way to catch a slip.' },
  gen: (t, r) => {
    const mustMatch = /\(/; const mustMsg = 'Write it with parentheses, fully factored.';
    if (t < 0.25) { let b = r.i(2, 9), c = r.i(2, 9); while (gcd(b, c) !== 1) { b = r.i(2, 9); c = r.i(2, 9); } const g = r.i(2, 6); return { prompt: `Factor fully ${poly([[g * b, 'x'], [g * c, '']])}.`, kind: 'expr', ans: `${g}(${b}x+${c})`, disp: `${g}(${poly([[b, 'x'], [c, '']])})`, mustMatch, mustMsg, steps: [`Both terms divide by ${g}.`, `${g * b}x ÷ ${g} = ${b}x and ${g * c} ÷ ${g} = ${c}.`, `Answer: ${g}(${poly([[b, 'x'], [c, '']])}).`] }; }
    if (t < 0.6) { const p = r.i(-8, 8) || 2, q = r.i(-8, 8) || -3; return { prompt: `Factor ${poly([[1, 'x^2'], [p + q, 'x'], [p * q, '']])}.`, kind: 'expr', ans: `(x+${p})(x+${q})`, disp: `(x ${p < 0 ? '-' : '+'} ${Math.abs(p)})(x ${q < 0 ? '-' : '+'} ${Math.abs(q)})`, mustMatch, mustMsg, steps: [`Find two numbers that multiply to ${p * q} and add to ${p + q}.`, `${p} and ${q} work. Their product gives the plain number, and their sum gives the number in front of x.\n${br(p)} × ${br(q)} = ${p * q}\n${p} + ${br(q)} = ${p + q}`, `Answer: (x ${p < 0 ? '-' : '+'} ${Math.abs(p)})(x ${q < 0 ? '-' : '+'} ${Math.abs(q)}).`] }; }
    if (t < 0.8) { const a = r.i(2, 12); return { prompt: `Factor x^2 - ${a * a}.`, kind: 'expr', ans: `(x-${a})(x+${a})`, disp: `(x - ${a})(x + ${a})`, mustMatch, mustMsg, steps: [`This is a difference of two squares: x^2 - ${a}^2.`, `It factors to (x - ${a})(x + ${a}).`] }; }
    const a = r.pick([2, 3]), p = r.i(1, 5), q = r.i(1, 5) * (r.f() < 0.5 ? -1 : 1); // (ax+p)(x+q)
    const A = a, B = a * q + p, C = p * q;
    return { prompt: `Factor ${poly([[A, 'x^2'], [B, 'x'], [C, '']])}.`, kind: 'expr', ans: `(${a}x+${p})(x+${q})`, disp: `(${a}x + ${p})(x ${q < 0 ? '-' : '+'} ${Math.abs(q)})`, mustMatch, mustMsg, steps: [`Multiply a × c: ${A} × ${C} = ${A * C}. Find two numbers that multiply to ${A * C} and add to ${B}.`, `They are ${a * q} and ${p}. Split the middle: ${poly([[A, 'x^2'], [a * q, 'x'], [p, 'x'], [C, '']])}.`, `Factor in pairs: ${a}x(x ${q < 0 ? '-' : '+'} ${Math.abs(q)}) + ${p}(x ${q < 0 ? '-' : '+'} ${Math.abs(q)}) = (${a}x + ${p})(x ${q < 0 ? '-' : '+'} ${Math.abs(q)}).`] };
  },
};
const quad: Skill = {
  id: 'quad', name: 'Solving quadratics', topic: 'Algebra', lo: 6.5, hi: 9, pre: ['factorise', 'linear'],
  guide: { title: 'Solve a quadratic equation', steps: ['A quadratic equation has an x^2 in it, like x^2 - 5x + 6 = 0. It usually has two answers, and the way in is factoring (writing it as two brackets).', 'First get everything on one side so the other side is 0.', 'Example: Solve x^2 - 5x + 6 = 0. Look for two numbers that multiply to 6 and add to -5. That is -2 and -3.', 'That lets you write the equation as (x - 2)(x - 3) = 0. (Check by multiplying out if you like.)', 'Two things multiplied make 0 only if one of them is 0. So x - 2 = 0 or x - 3 = 0.', 'Solve each piece: x = 2 or x = 3. Both are answers.', 'Later, everything may have a number in front of x^2, like 2x^2 - 10x + 12 = 0. Divide the whole equation by that number first (here by 2), then factor as before.'], tip: 'Enter all distinct solutions, separated by a comma when there is more than one.' },
  gen: (t, r) => {
    const p = r.i(-8, 8) || 3, q = r.i(-8, 8) || -2;
    if (t < 0.5) return { prompt: `Solve ${poly([[1, 'x^2'], [-(p + q), 'x'], [p * q, '']])} = 0.`, kind: 'set', ans: [p, q], disp: p === q ? `${p}` : `${p}, ${q}`, note: 'Give all solutions, separated by commas', steps: [`Factor: (x ${-p < 0 ? '-' : '+'} ${Math.abs(p)})(x ${-q < 0 ? '-' : '+'} ${Math.abs(q)}) = 0.`, `Two factors can only multiply to zero if at least one is zero. Set each bracket equal to zero and solve it separately. ${p === q ? `The same bracket appears twice, so x = ${p} is the only answer.` : `The first gives x = ${p} and the second gives x = ${q}.`}`] };
    const a = r.pick([2, 3]); const B = a * (p + q) * -1 ; // a(x-p)(x-q)
    return { prompt: `Solve ${poly([[a, 'x^2'], [B, 'x'], [a * p * q, '']])} = 0.`, kind: 'set', ans: [p, q], disp: p === q ? `${p}` : `${p}, ${q}`, note: 'Give all solutions, separated by commas', steps: [`Divide everything by ${a}: ${poly([[1, 'x^2'], [-(p + q), 'x'], [p * q, '']])} = 0.`, `Factor: (x ${-p < 0 ? '-' : '+'} ${Math.abs(p)})(x ${-q < 0 ? '-' : '+'} ${Math.abs(q)}) = 0.`, `For the product to be zero, at least one bracket must be zero. ${p === q ? `Both brackets give the same answer, x = ${p}.` : `Solve them separately to get x = ${p} or x = ${q}.`}`] };
  },
};
const simult: Skill = {
  id: 'simult', name: 'Simultaneous equations', topic: 'Algebra', lo: 7, hi: 8.5, pre: ['linear'],
  guide: { title: 'Find two numbers that fit both equations', steps: [
    'An equation says two amounts are equal. Here you have two equations with the same two unknown numbers, x and y. You need one value for x and one for y that fit both equations.',
    'Try these two equations. The term 4x means four times x. Both equations have the same 4x, so we can get rid of it without multiplying anything.\n4x + y = 5\n4x − 2y = −10',
    'Subtract the second equation from the first: subtract left side from left side, and right side from right side. This keeps the two sides equal. The x parts cancel because 4x − 4x = 0.',
    'Subtracting a negative is the same as adding. Do the y parts and the right sides separately.\ny − (−2y) = y + 2y = 3y\n5 − (−10) = 5 + 10 = 15',
    'That leaves 3y = 15. Divide both sides by 3 to find y.\ny = 15 ÷ 3 = 5',
    'Put 5 in place of y in the first equation. Subtract 5 from both sides, then divide by 4.\n4x + 5 = 5\n4x = 0\nx = 0',
    'Check the second equation with those same two numbers. It gives −10 as required.\n4 × 0 − 2 × 5 = −10',
    'If the equations have opposite terms such as + 2y and − 2y, add the equations to cancel them. If nothing cancels yet, multiply both sides of one or both equations until the parts you want to remove match. For example, if one has 2x and the other has 3x, multiply the first equation by 3 and the second by 2 to make 6x in both.'
  ], tip: 'Enter x first, then y, separated by a comma. For this example, type 0, 5.' },
  gen: (t, r) => {
    const x = r.i(-5, 6), y = r.i(-5, 6), a = r.i(1, 4), b = r.i(1, 4), c = r.i(1, 4) , d = r.i(1, 4) * (r.f() < 0.5 ? -1 : 1);
    if (a * d - b * c === 0) return simult.gen(t, r);
    const e1 = a * x + b * y, e2 = c * x + d * y;
    const L = (p: number, q: number) => `${p === 1 ? '' : p}x ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}y`;
    const bracket = (v: number | string) => String(v).startsWith('-') ? `(${v})` : `${v}`;
    const yTerm = (v: number) => term(v, 'y', true) || '0';
    const prod = (v: number, w: number) => v === 1 ? bracket(w) : `${bracket(v)} × ${bracket(w)}`;
    const sameX = a === c, oppositeY = b === -d, sameY = b === d;
    const steps = ['Find one value for x and one for y that make both equations true. Start by looking for a letter you can remove.'];
    if (sameX || (!oppositeY && !sameY)) {
      const g = gcd(a, c), u = c / g, v = a / g;
      const A = a * u, B = b * u, D = d * v, E = e1 * u, F = e2 * v;
      if (sameX) steps.push(`Both equations already have ${term(a, 'x', true)}, so subtract them as they are.`);
      else {
        steps.push(`Make the x parts match so they cancel when we subtract. Multiply both sides of each equation that needs changing.`);
        if (u > 1) steps.push(`Multiply the first equation by ${u}.\n${L(A, B)} = ${E}`);
        if (v > 1) steps.push(`Multiply the second equation by ${v}.\n${L(A, D)} = ${F}`);
      }
      steps.push(`Subtract the second left side from the first and do the same on the right. The x parts cancel.\n${yTerm(B)} − ${bracket(yTerm(D))}${D < 0 ? ` = ${yTerm(B)} + ${yTerm(-D)}` : ''} = ${yTerm(B - D)}\n${E} − ${bracket(F)}${F < 0 ? ` = ${E} + ${-F}` : ''} = ${E - F}`);
      steps.push(`Divide both sides by ${B - D} to get y on its own.\n${yTerm(B - D)} = ${E - F}\ny = ${E - F} ÷ ${bracket(B - D)} = ${y}`);
      steps.push(`Go back to the first equation and replace y with ${y}. Then take the y amount off both sides.\n${term(a, 'x', true)} + ${prod(b,y)} = ${e1}\n${term(a, 'x', true)} = ${e1} − ${bracket(b * y)} = ${a * x}`);
      steps.push(a === 1 ? `The x is already on its own, so x = ${x}.` : `Divide both sides by ${a}.\nx = ${a * x} ÷ ${a} = ${x}`);
    } else {
      const m = oppositeY ? 1 : -1, op = oppositeY ? '+' : '−';
      steps.push(`${oppositeY ? 'Add the two equations because their y parts are opposites' : 'Subtract the second equation because the y parts match'}. Do it on both sides. The y parts cancel.\n${term(a, 'x', true)} ${op} ${term(c, 'x', true)} = ${term(a + m * c, 'x', true)}\n${e1} ${op} ${bracket(e2)} = ${e1 + m * e2}`);
      steps.push(`Now divide the right side by the number multiplying x.\nx = ${e1 + m * e2} ÷ ${bracket(a + m * c)} = ${x}`);
      steps.push(`Put that number in place of x in the first equation. Take the x amount off both sides.\n${a} × ${bracket(x)} + ${yTerm(b)} = ${e1}\n${yTerm(b)} = ${e1} − ${bracket(a * x)} = ${b * y}`);
      steps.push(b === 1 ? `The y is already on its own, so y = ${y}.` : `Divide both sides by ${b}.\ny = ${b * y} ÷ ${b} = ${y}`);
    }
    steps.push(`Check both original equations using the same values. Both right sides match.\n${prod(a,x)} + ${prod(b,y)} = ${e1}\n${prod(c,x)} ${d < 0 ? '−' : '+'} ${prod(Math.abs(d),y)} = ${e2}`);
    return { prompt: `Solve the simultaneous equations: ${L(a, b)} = ${e1} and ${L(c, d)} = ${e2}.`, kind: 'list', ans: [x, y], disp: `${x}, ${y}`, note: 'Give x then y, like 2, -1', steps };
  },
};
const rearr: Skill = {
  id: 'rearr', name: 'Changing the subject', topic: 'Algebra', lo: 6, hi: 8, pre: ['linear'],
  guide: { title: 'Change the subject of a formula', steps: ['A formula links letters, like v = u + at. The subject is the letter on its own on the left (here v). "Make t the subject" means rewrite the formula so it starts t = ...', 'Treat it exactly like solving an equation: do the same thing to both sides, and undo what is around the letter you want.', 'Example: Make t the subject of v = u + at. Undo the +u first: subtract u from both sides, giving v - u = at.', 'Now undo the ×a: divide both sides by a (assuming a is not zero), giving t = (v - u)/a.', 'Undo the outermost operation first. In this example the last thing done to at was adding u, so subtract u before dividing. If a bracket was multiplied last, divide first.', 'Later, the letter is squared, like A = πr^2. Divide by π first: A/π = r^2. Then take the square root of both sides: r = sqrt(A/π).'], tip: 'Type your answer with brackets and slashes, like (v-u)/t, and sqrt( ) for a square root.' },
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
    if (variant === 1) return { prompt: `Make ${S} the subject of ${R} = π${S}^2 (${S} positive).`, kind: 'expr', ans: `sqrt(${R}/pi)`, disp: `sqrt(${R}/π)`, steps: [`Divide by π: ${R}/π = ${S}^2.`, `The question says ${S} is positive, so keep the positive square root: ${S} = sqrt(${R}/π).`], note };
    if (variant === 2) { const k = r.i(2, 9); return { prompt: `Make ${S} the subject of ${R} = ${k}π${S}^2 (${S} positive).`, kind: 'expr', ans: `sqrt(${R}/(${k}pi))`, disp: `sqrt(${R}/(${k}π))`, steps: [`Divide by ${k}π: ${R}/(${k}π) = ${S}^2.`, `The question says ${S} is positive, so keep the positive square root: ${S} = sqrt(${R}/(${k}π)).`], note }; }
    return { prompt: `Make ${S} the subject of ${R} = π${S}^2${B} (${S} positive).`, kind: 'expr', ans: `sqrt(${R}/(pi${B}))`, disp: `sqrt(${R}/(π${B}))`, steps: [`Divide by π${B}: ${R}/(π${B}) = ${S}^2.`, `The question says ${S} is positive, so keep the positive square root: ${S} = sqrt(${R}/(π${B})).`], note };
  },
};
const ineq: Skill = {
  id: 'ineq', name: 'Inequalities', topic: 'Algebra', lo: 5.5, hi: 7.5, pre: ['linear'],
  guide: { title: 'Solve an inequality', steps: ['An inequality is like an equation but the sides are not equal: > means "greater than" and < means "less than". x > 3 says x is any number above 3.', 'Solve it exactly like an equation, keeping the sign: same thing to both sides.', 'Example: Solve 2x + 3 > 11. Subtract 3 from both sides: 2x > 8. Divide by 2: x > 4.', 'There is one trap: multiplying or dividing by a negative number flips the sign round. (2 < 3 is true, but multiplying by -1 gives -2 > -3.)', 'Example: Solve -2x + 3 > 11. Subtract 3: -2x > 8. Divide by -2 and flip the sign: x < -4.'] },
  gen: (t, r) => {
    const a = r.i(2, 6), x = r.pick([-4, -3, -2, -1, 2, 3, 4, 5, 6, 7]), b = r.i(1, 9); const neg = t > 0.55; const A = neg ? -a : a; const rhs = A * x + b;
    const sign = r.pick(['>', '<']);
    const ans = (neg ? (sign === '>' ? '<' : '>') : sign);
    const opts = [`x ${ans} ${x}`, `x ${ans === '>' ? '<' : '>'} ${x}`, `x ${ans} ${-x}`, `x ${ans} ${x + (x + 1 === -x ? 2 : 1)}`];
    const order = r.shuffle([0, 1, 2, 3]);
    return { prompt: `Solve ${A === -1 ? '-' : A}x + ${b} ${sign} ${rhs}.`, kind: 'mc', ans: order.indexOf(0), choices: order.map(i => opts[i]), disp: opts[0], steps: [`Subtract ${b} from both sides to leave only the x term on the left. Subtracting the same amount keeps the order.\n${A}x ${sign} ${A * x}`, neg ? `Divide both sides by ${A}. Dividing by a negative reverses the order, so flip the sign.\nx ${ans} ${x}` : `Divide both sides by ${A}. It is positive, so keep the sign the same.\nx ${ans} ${x}`] };
  },
};
const seq: Skill = {
  id: 'seq', name: 'Sequences', topic: 'Algebra', lo: 4.5, hi: 7.5, pre: ['negs', 'simplify'],
  guide: { title: 'Sequences and the nth term', steps: ['A sequence is a list of numbers following a rule, like 5, 8, 11, 14, ... The rule here is "add 3 each time".', 'To find the next term, look at the gaps between terms. Here every gap is 3, so the next term is 14 + 3 = 17.', 'The nth term is a formula that makes any term from its position n: put in n = 1 for the first, n = 2 for the second, and so on.', 'Example: find the nth term of 5, 8, 11, 14. The gaps are all 3, so start with 3n.', 'Test it: n = 1 gives 3, but the first term is 5. You are 2 short, so add 2: the nth term is 3n + 2.', 'Check with n = 2: 3 × 2 + 2 = 8, which matches the second term.', 'Later, questions give the formula and ask for a term far down the list: for the 50th term just put n = 50 into it.'], tip: 'Type the nth term like 3n+2.' },
  gen: (t, r) => {
    const d = r.i(2, 9) * (t > 0.6 && r.f() < 0.4 ? -1 : 1), c = r.i(-5, 9), terms = [1, 2, 3, 4].map(n => d * n + c);
    if (t < 0.35) return num(`Find the next term: ${terms.join(', ')}, ...`, d * 5 + c, [`Subtract the first number from the second to find the size of a step. Check the next gap is the same.\n${terms[1]} − ${br(terms[0])} = ${d}\n${terms[2]} − ${br(terms[1])} = ${d}`, `${terms[3]} ${d < 0 ? '-' : '+'} ${Math.abs(d)} = ${d * 5 + c}.`]);
    if (t < 0.8) return { prompt: `Find the nth term of ${terms.join(', ')}, ...`, kind: 'expr', ans: poly([[d, 'n'], [c, '']]), disp: poly([[d, 'n'], [c, '']]), steps: [`The number changes by ${d} each step, so ${term(d, 'n', true)} gives the right sized steps. At n = 1 the formula gives ${d}, but we need ${terms[0]}.`, `Find the difference and adjust the formula by that amount.\n${terms[0]} − ${br(d)} = ${c}`, `nth term = ${poly([[d, 'n'], [c, '']])}.`] };
    const n = r.i(20, 60);
    return num(`The nth term of a sequence is ${poly([[d, 'n'], [c, '']])}. What is the ${n}th term?`, d * n + c, [`The term number is the position in the list. Put ${n} in place of n, multiply first and then adjust by the plain number.\n${d} × ${n} ${c < 0 ? '−' : '+'} ${Math.abs(c)}`, `${d * n} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${d * n + c}.`]);
  },
};
export const skills2: Skill[] = [subst, simplify, expand, linear, factor, quad, simult, rearr, ineq, seq];
export { poly, lin, term, expAns };
