import { Q, Rng, Skill } from './types';

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
export const fmt = (n: number, dp = 6): string => {
  const v = Math.round(n * 10 ** dp) / 10 ** dp;
  return (Object.is(v, -0) ? 0 : v).toString();
};
export const fr = (n: number, d: number) => `@(${n}|${d})`;
const sg = (n: number) => (n < 0 ? `(${n})` : `${n}`);
const sgn = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);
const CURS = ['$', '€', '£', '₱', '¥', '₹', '₩'];
let CUR = '$';
const setCur = (r: { pick: <T>(a: T[]) => T }) => { CUR = r.pick(CURS); };
const money = (n: number) => `${CUR}${fmt(n, 2)}`;
const lerp = (t: number, a: number, b: number) => Math.round(a + t * (b - a));
const num = (prompt: string, ans: number, steps: string[], extra: Partial<Q> = {}): Q => ({ prompt, kind: 'num', ans, disp: fmt(ans), steps, ...extra });

// ---------- Number ----------
const addsub: Skill = {
  id: 'addsub', name: 'Adding & subtracting', topic: 'Number', lo: 1, hi: 3, pre: [],
  guide: { title: 'Add and subtract with whole numbers', steps: ['Line up the numbers by place value (units under units).', 'Work from the right. Carry or borrow when a column goes over 9 or under 0.', 'Or round one number to the nearest 10, do the easy sum, then correct it.', 'Check: does your answer look sensible in size?'], tip: 'Subtraction undoes addition, so add your answer back to check.' },
  gen: (t, r) => {
    const mag = Math.max(10, Math.round(10 ** (1.1 + t * 2.4)));
    const a = r.i(mag, mag * 4), b = r.i(Math.max(4, Math.ceil(mag / 2)), mag * 3);
    if (r.f() < 0.5) {
      const b10 = Math.round(b / 10) * 10, d = b10 - b;
      return num(r.pick([`What is ${a} + ${b}?`, `${a} + ${b} = ?`]), a + b, [`Round ${b} to ${b10}: ${a} + ${b10} = ${a + b10}.`, `We added ${Math.abs(d)} ${d > 0 ? 'too much' : 'too little'}, so ${d > 0 ? 'take it off' : 'add it back'}: ${a + b10} ${d > 0 ? '-' : '+'} ${Math.abs(d)} = ${a + b}.`]);
    }
    const hi = Math.max(a, b) + r.i(0, 5), lo = Math.min(a, b);
    return num(`What is ${hi} - ${lo}?`, hi - lo, [`Count up from ${lo} to ${hi}, or subtract column by column.`, `${hi} - ${lo} = ${hi - lo}.`], { visual: t < 0.3 && hi < 40 ? { k: 'emoji', items: [{ e: '🍎', n: hi }] } : undefined });
  },
};
const mult: Skill = {
  id: 'mult', name: 'Multiplying', topic: 'Number', lo: 1.5, hi: 4, pre: ['addsub'],
  guide: { title: 'Multiply whole numbers', steps: ['Know your tables up to 12 x 12 instantly.', 'For bigger numbers, split one number: 23 x 6 = 20 x 6 + 3 x 6.', 'For two big numbers use the grid (area) method, then add the pieces.', 'Estimate first by rounding, to catch slips.'] },
  gen: (t, r) => {
    setCur(r);
    let a: number, b: number;
    if (t < 0.3) { a = r.i(2, 12); b = r.i(2, 12); }
    else if (t < 0.65) { a = r.i(12, 99); b = r.i(3, 9); }
    else { a = r.i(12, 99); b = r.i(11, 49 + lerp(t, 0, 50)); }
    const tens = Math.floor(b / 10) * 10, ones = b - tens;
    const steps = tens && ones ? [`Split ${b} into ${tens} + ${ones}.`, `${a} x ${tens} = ${a * tens} and ${a} x ${ones} = ${a * ones}.`, `${a * tens} + ${a * ones} = ${a * b}.`] : [`${a} x ${b} = ${a * b}.`];
    return num(`What is ${a} x ${b}?`, a * b, steps);
  },
};
const divi: Skill = {
  id: 'divi', name: 'Dividing', topic: 'Number', lo: 2, hi: 4.5, pre: ['mult'],
  guide: { title: 'Divide whole numbers', steps: ['Ask: what times the divisor gives the number? Division is multiplication backwards.', 'For long division, work left to right: divide, multiply, subtract, bring down.', 'Check by multiplying your answer by the divisor.'] },
  gen: (t, r) => {
    setCur(r);
    const b = r.i(2, 3 + lerp(t, 6, 10)), q = r.i(3, 8 + Math.round(t * 90));
    const a = b * q;
    if (r.f() < 0.4) return num(`${money(a)} is shared equally between ${b} friends 🎉. How much does each friend get?`, q, [`Share ${a} into ${b} equal parts: ${a} ÷ ${b} = ${q}.`, `Check: ${q} x ${b} = ${a}.`], { unit: CUR });
    return num(`What is ${a} ÷ ${b}?`, q, [`How many ${b}s fit in ${a}? ${q} x ${b} = ${a}.`, `So ${a} ÷ ${b} = ${q}.`]);
  },
};
const negs: Skill = {
  id: 'negs', name: 'Negative numbers', topic: 'Number', lo: 2, hi: 4.5, pre: ['addsub'],
  guide: { title: 'Work with negative numbers', steps: ['Picture a number line. Adding moves right, subtracting moves left.', 'Subtracting a negative is the same as adding: 5 - (-3) = 5 + 3.', 'Multiplying or dividing: same signs give positive, different signs give negative.'], tip: 'Put negatives in parentheses so signs do not get lost.' },
  gen: (t, r) => {
    if (t < 0.35) {
      const start = r.i(-6, 8), drop = r.i(5, 14);
      return num(`The temperature 🌡️ is ${start}°C. It drops by ${drop} degrees. What is the new temperature?`, start - drop, [`Dropping means subtracting: ${start} - ${drop}.`, `On the number line, move ${drop} steps left from ${start}: ${start - drop}°C.`], { unit: '°C', visual: { k: 'thermo', vals: [start, start - drop] } });
    }
    if (t < 0.7) {
      const a = r.i(-12, 15), b = r.i(-12, -2);
      return num(`Work out ${a} - ${sg(b)}.`, a - b, [`Subtracting a negative becomes adding: ${a} + ${-b}.`, `${a} + ${-b} = ${a - b}.`]);
    }
    const a = r.i(-12, -2), b = r.i(2, 12) * (r.f() < 0.5 ? -1 : 1);
    return num(`Work out ${sg(a)} x ${sg(b)}.`, a * b, [`Multiply the sizes: ${Math.abs(a)} x ${Math.abs(b)} = ${Math.abs(a * b)}.`, `Signs: ${a < 0 ? 'negative' : 'positive'} x ${b < 0 ? 'negative' : 'positive'} gives ${a * b < 0 ? 'negative' : 'positive'}.`, `Answer: ${a * b}.`]);
  },
};
const bidmas: Skill = {
  id: 'bidmas', name: 'Order of operations', topic: 'Number', lo: 3, hi: 5.5, pre: ['mult', 'negs'],
  guide: { title: 'Order of operations', steps: ['Parentheses first, then exponents (powers).', 'Then multiplication and division, left to right.', 'Last, addition and subtraction, left to right.', 'Rewrite the expression after every step so nothing gets lost.'], tip: 'Multiplication does not beat division, they share a level.' },
  gen: (t, r) => {
    if (t < 0.4) {
      const a = r.i(2, 9), b = r.i(2, 9), c = r.i(2, 9);
      return num(`Work out ${a} + ${b} x ${c}.`, a + b * c, [`Multiply before adding: ${b} x ${c} = ${b * c}.`, `${a} + ${b * c} = ${a + b * c}.`]);
    }
    if (t < 0.75) {
      const a = r.i(2, 9), b = r.i(2, 9), c = r.i(2, 6), d = r.i(2, 9);
      return num(`Work out (${a} + ${b}) x ${c} - ${d}.`, (a + b) * c - d, [`Parentheses first: ${a} + ${b} = ${a + b}.`, `${a + b} x ${c} = ${(a + b) * c}.`, `${(a + b) * c} - ${d} = ${(a + b) * c - d}.`]);
    }
    const a = r.i(2, 6), b = r.i(2, 5), c = r.i(1, 9), d = r.i(2, 4), e = r.i(2, 9);
    const v = a ** 2 + b * (c + d) - e;
    return num(`Work out ${a}^2 + ${b} x (${c} + ${d}) - ${e}.`, v, [`Parentheses: ${c} + ${d} = ${c + d}.`, `Exponents: ${a}^2 = ${a * a}.`, `Multiply: ${b} x ${c + d} = ${b * (c + d)}.`, `${a * a} + ${b * (c + d)} - ${e} = ${v}.`]);
  },
};
const hcflcm: Skill = {
  id: 'hcflcm', name: 'Factors, multiples & primes', topic: 'Number', lo: 3.5, hi: 6, pre: ['mult', 'divi'],
  guide: { title: 'Factors, multiples, GCD and LCM', steps: ['Factors divide into a number exactly. Multiples are in its times table.', 'List factors in pairs, e.g. 1 x 36, 2 x 18, 3 x 12 ...', 'GCD (greatest common divisor): the biggest number that divides both. LCM (least common multiple): the smallest number both divide into.', 'Prime factor trees make both easy: GCD takes the shared primes, LCM takes every prime at its highest power.'] },
  gen: (t, r) => {
    if (t < 0.3) {
      const n = r.pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 48, 60]);
      const f: number[] = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i);
      return num(`How many factors does ${n} have? (Count 1 and ${n} too.)`, f.length, [`List them in pairs: ${f.join(', ')}.`, `That is ${f.length} factors.`]);
    }
    const g = r.pick([2, 3, 4, 5, 6, 8, 9, 12].filter(x => x <= 3 + t * 9)), x = r.i(2, 6 + Math.round(t * 6)), y = r.i(2, 6 + Math.round(t * 6));
    const cx = x === y ? x + 1 : x;
    const a = g * cx, b = g * y;
    const G = gcd(a, b);
    if (r.f() < 0.5) return num(`Find the greatest common divisor (GCD) of ${a} and ${b}.`, G, [`Factors of ${a}: ${Array.from({ length: a }, (_, i) => i + 1).filter(i => a % i === 0).join(', ')}.`, `Factors of ${b}: ${Array.from({ length: b }, (_, i) => i + 1).filter(i => b % i === 0).join(', ')}.`, `The biggest one in both lists is ${G}.`]);
    return num(`Find the least common multiple (LCM) of ${a} and ${b}.`, lcm(a, b), [`GCD is ${G}.`, `LCM = ${a} x ${b} ÷ GCD = ${a * b} ÷ ${G} = ${lcm(a, b)}.`]);
  },
};
const powers: Skill = {
  id: 'powers', name: 'Powers & roots', topic: 'Number', lo: 3.5, hi: 6.5, pre: ['mult'],
  guide: { title: 'Powers, roots and index laws', steps: ['a^n means a multiplied by itself n times. a^0 = 1.', 'A square root undoes a square: sqrt(49) = 7 because 7 x 7 = 49.', 'Same base, multiply: add the powers. Divide: subtract. Power of a power: multiply.'] },
  gen: (t, r) => {
    if (t < 0.3) { const n = r.i(3, 15); return num(`What is ${n}^2?`, n * n, [`${n}^2 = ${n} x ${n} = ${n * n}.`]); }
    if (t < 0.55) { const n = r.i(3, 15); return num(`What is sqrt(${n * n})?`, n, [`Which number times itself makes ${n * n}? ${n} x ${n} = ${n * n}.`]); }
    if (t < 0.8) { const b = r.i(2, 5), p = r.i(3, 6 - (b > 3 ? 2 : 0)); return num(`What is ${b}^${p}?`, b ** p, [`Multiply ${b} by itself ${p} times.`, Array.from({ length: p }, () => b).join(' x ') + ` = ${b ** p}.`]); }
    const b = r.i(2, 9), m = r.i(2, 9), n = r.i(2, 9);
    if (r.f() < 0.5) return num(`${b}^${m} x ${b}^${n} = ${b}^k. What is k?`, m + n, [`Same base, so add the powers.`, `${m} + ${n} = ${m + n}.`]);
    const big = Math.max(m, n) + r.i(1, 4);
    return num(`${b}^${big} ÷ ${b}^${m} = ${b}^k. What is k?`, big - m, [`Same base, so subtract the powers.`, `${big} - ${m} = ${big - m}.`]);
  },
};
const stdform: Skill = {
  id: 'stdform', name: 'Scientific notation', topic: 'Number', lo: 5.5, hi: 7.5, pre: ['powers'],
  guide: { title: 'Scientific notation', steps: ['Scientific notation is a x 10^n with 1 ≤ a < 10.', 'Move the decimal point until you have a number between 1 and 10. Count the moves: that is n.', 'Big numbers have positive n. Numbers below 1 have negative n.'], tip: 'Type it like 3.2 x 10^4 (you can use x or *).' },
  gen: (t, r) => {
    const a = Math.round((1 + r.f() * 8.9) * 10) / 10;
    const n = r.pick([-6, -5, -4, -3, 3, 4, 5, 6, 7]);
    const value = a * 10 ** n;
    const shown = n < 0 ? value.toFixed(-n + 1).replace(/0+$/, '') : fmt(Math.round(value));
    return { prompt: `Write ${shown} in scientific notation.`, kind: 'sf', ans: [a, n], disp: `${a} x 10^${n}`, note: 'Format: a x 10^n', steps: [`Move the decimal point to get ${a} (a number between 1 and 10).`, `That is ${Math.abs(n)} places ${n > 0 ? 'to the left, so n is positive' : 'to the right, so n is negative'}.`, `${shown} = ${a} x 10^${n}.`] };
  },
};

// ---------- Fractions, decimals, percentages ----------
const fsimp: Skill = {
  id: 'fsimp', name: 'Simplifying fractions', topic: 'Fractions', lo: 2.5, hi: 4.5, pre: ['divi', 'hcflcm'],
  guide: { title: 'Simplify a fraction', steps: ['Find a number that divides into both top and bottom.', 'Divide both by it. Repeat until no common factor is left.', 'Quickest: divide by the GCD in one go.'], tip: 'Enter fractions like 3/4.' },
  gen: (t, r) => {
    const g = r.i(2, 3 + lerp(t, 3, 9)); let n = r.i(1, 9), d = r.i(2, 12);
    while (gcd(n, d) !== 1 || n === d) { n = r.i(1, 9); d = r.i(2, 12); }
    const N = n * g, D = d * g;
    return { prompt: `Simplify ${fr(N, D)}.`, kind: 'frac', ans: [n, d], disp: `${n}/${d}`, note: 'Give your answer as a fraction in its simplest form, like 3/4', steps: [`${N} and ${D} both divide by ${g}.`, `${N} ÷ ${g} = ${n} and ${D} ÷ ${g} = ${d}.`, `So ${fr(N, D)} = ${fr(n, d)}.`] };
  },
};
const fadd: Skill = {
  id: 'fadd', name: 'Adding & subtracting fractions', topic: 'Fractions', lo: 3.5, hi: 6, pre: ['fsimp'],
  guide: { title: 'Add or subtract fractions', steps: ['The bottoms (denominators) must match. If not, find a common denominator (the LCM).', 'Convert each fraction, changing the top by the same factor.', 'Add or subtract the tops only. Keep the bottom.', 'Simplify the result.'] },
  gen: (t, r) => {
    let d1 = r.i(3, 8), d2 = t < 0.25 ? d1 : r.pick([2, 3, 4, 5, 6, 8, 10, 12].filter(x => x !== d1));
    if (t > 0.5 && d1 === d2) d2 = d1 + 1;
    const n1 = r.i(1, d1 - 1), n2 = r.i(1, d2 - 1);
    const L = lcm(d1, d2); const sub = r.f() < 0.4 && n1 * (L / d1) !== n2 * (L / d2);
    let a = n1 * (L / d1), b = n2 * (L / d2);
    let [x, y, X, Y] = [n1, d1, n2, d2];
    if (sub && a < b) { [a, b] = [b, a]; [x, y, X, Y] = [X, Y, x, y]; }
    const top = sub ? a - b : a + b; const g = gcd(top, L);
    const steps = d1 === d2 ? [`Same denominator, so ${sub ? 'subtract' : 'add'} the tops: ${x} ${sub ? '-' : '+'} ${X} = ${top}.`] : [`Common denominator: ${L}.`, `${fr(x, y)} = ${fr(a, L)} and ${fr(X, Y)} = ${fr(b, L)}.`, `${a} ${sub ? '-' : '+'} ${b} = ${top}, giving ${fr(top, L)}.`];
    if (g > 1) steps.push(`Simplify by ${g}: ${fr(top / g, L / g)}.`);
    return { prompt: `Work out ${fr(x, y)} ${sub ? '-' : '+'} ${fr(X, Y)}.`, kind: 'frac', ans: [top / g, L / g], disp: L / g === 1 ? `${top / g}` : `${top / g}/${L / g}`, note: 'Simplest form, like 7/12 (improper is fine, e.g. 9/8)', steps };
  },
};
const fmul: Skill = {
  id: 'fmul', name: 'Multiplying & dividing fractions', topic: 'Fractions', lo: 4, hi: 6.5, pre: ['fsimp'],
  guide: { title: 'Multiply or divide fractions', steps: ['Multiply: tops x tops, bottoms x bottoms. Cancel first to keep numbers small.', 'Divide: keep the first fraction, flip the second, then multiply (Keep, Flip, Change).', 'Simplify at the end.'] },
  gen: (t, r) => {
    const d1 = r.i(2, 9), d2 = r.i(2, 9), n1 = r.i(1, d1 - 1), n2 = r.i(1, d2 - 1);
    const div = t > 0.4 && r.f() < 0.55;
    const N = div ? n1 * d2 : n1 * n2, D = div ? d1 * n2 : d1 * d2; const g = gcd(N, D);
    const steps = div ? [`Keep ${fr(n1, d1)}, flip ${fr(n2, d2)} to ${fr(d2, n2)}, change ÷ to x.`, `${fr(n1, d1)} x ${fr(d2, n2)} = ${fr(N, D)}.`] : [`Tops: ${n1} x ${n2} = ${N}. Bottoms: ${d1} x ${d2} = ${D}.`, `That gives ${fr(N, D)}.`];
    if (g > 1) steps.push(`Simplify by ${g}: ${fr(N / g, D / g)}.`);
    return { prompt: `Work out ${fr(n1, d1)} ${div ? '÷' : 'x'} ${fr(n2, d2)}.`, kind: 'frac', ans: [N / g, D / g], disp: D / g === 1 ? `${N / g}` : `${N / g}/${D / g}`, note: 'Simplest form, like 3/10', steps };
  },
};
const fof: Skill = {
  id: 'fof', name: 'Fraction of an amount', topic: 'Fractions', lo: 2.5, hi: 4.5, pre: ['divi'],
  guide: { title: 'Find a fraction of an amount', steps: ['Divide the amount by the bottom number to get one part.', 'Multiply by the top number.', 'Check: is the answer smaller than the whole when the fraction is below 1?'] },
  gen: (t, r) => {
    setCur(r);
    const d = r.pick([2, 3, 4, 5, 6, 8, 10]), n = r.i(1, d - 1), part = r.i(2, 6 + Math.round(t * 18)); const amt = d * part;
    const ctx = r.pick(['🍕 pizza slices', '🍪 cookies', '⚽ players', '🎟️ tickets']);
    return num(`What is ${fr(n, d)} of ${amt}? (${ctx.split(' ')[0]})`, n * part, [`One part: ${amt} ÷ ${d} = ${part}.`, `${n} ${n === 1 ? 'part' : 'parts'}: ${n} x ${part} = ${n * part}.`]);
  },
};
const perc: Skill = {
  id: 'perc', name: 'Percentage of an amount', topic: 'Percentages', lo: 3, hi: 5.5, pre: ['fof'],
  guide: { title: 'Percentage of an amount', steps: ['Find 10% by dividing by 10, and 1% by dividing by 100.', 'Build the percentage from those: 35% = 10% + 10% + 10% + 5%.', 'Or use a multiplier: 35% = 0.35, so multiply the amount by 0.35.'] },
  gen: (t, r) => {
    setCur(r);
    const p = t < 0.35 ? r.pick([10, 20, 25, 50, 5]) : r.pick([15, 35, 12, 8, 45, 60, 17.5, 2.5, 65]);
    const base = r.pick([40, 60, 80, 120, 200, 240, 360, 450, 800, 1200]);
    const v = (base * p) / 100;
    return num(`What is ${p}% of ${money(base)}? 🏷️`, v, [`${p}% as a decimal is ${p / 100}.`, `${base} x ${p / 100} = ${fmt(v)}.`], { unit: CUR });
  },
};
const fdp: Skill = {
  id: 'fdp', name: 'Fractions, decimals & percentages', topic: 'Percentages', lo: 2.5, hi: 4.5, pre: ['fsimp', 'divi'],
  guide: { title: 'Convert between fractions, decimals and percentages', steps: ['Fraction to decimal: divide top by bottom.', 'Decimal to percentage: multiply by 100.', 'Percentage to fraction: put over 100 and simplify.'] },
  gen: (t, r) => {
    setCur(r);
    const f = r.pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 8], [3, 8], [7, 10], [9, 20], [11, 25], [7, 20]]);
    const [n, d] = f; const dec = n / d;
    if (t < 0.5) return num(`Write ${fr(n, d)} as a percentage.`, dec * 100, [`${n} ÷ ${d} = ${fmt(dec)}.`, `x 100 gives ${fmt(dec * 100)}%.`], { unit: '%' });
    return num(`Write ${fmt(dec * 100)}% as a decimal.`, dec, [`Divide the percentage by 100.`, `${fmt(dec * 100)} ÷ 100 = ${fmt(dec)}.`]);
  },
};
const pchg: Skill = {
  id: 'pchg', name: 'Percentage change', topic: 'Percentages', lo: 5, hi: 7.5, pre: ['perc'],
  guide: { title: 'Percentage change and reverse percentages', steps: ['Increase by p%: multiply by 1 + p/100. Decrease: multiply by 1 - p/100.', 'Reverse: the new amount equals the multiplier times the original, so divide by the multiplier.', 'Repeated change: multiply the multipliers (compound interest).'] },
  gen: (t, r) => {
    setCur(r);
    const p = r.pick([5, 10, 12, 15, 20, 25, 30, 40]), base = r.pick([50, 80, 120, 200, 250, 400, 640]);
    if (t < 0.4) { const up = r.f() < 0.5; const m = 1 + (up ? p : -p) / 100; return num(`A jacket costs ${money(base)}. In a sale ${up ? 'the price rises' : 'it is reduced'} by ${p}%. What is the new price?`, base * m, [`Multiplier: 1 ${up ? '+' : '-'} ${p / 100} = ${fmt(m)}.`, `${base} x ${fmt(m)} = ${fmt(base * m)}.`], { unit: CUR }); }
    if (t < 0.75) { const m = 1 - p / 100; const now = base * m; return num(`After a ${p}% discount a coat costs ${money(now)}. What was the original price? 🧥`, base, [`${100 - p}% of the original is ${money(now)}. Multiplier ${fmt(m)}.`, `Original = ${fmt(now)} ÷ ${fmt(m)} = ${fmt(base)}.`], { unit: CUR }); }
    const yrs = r.i(2, 3), m = 1 + p / 100; const v = base * m ** yrs;
    return num(`${money(base)} is invested at ${p}% compound interest per year. How much is it worth after ${yrs} years? (to 2 decimal places)`, Math.round(v * 100) / 100, [`Yearly multiplier ${fmt(m)}.`, `${base} x ${fmt(m)}^${yrs} = ${fmt(v, 4)}.`, `Rounded: ${fmt(v, 2)}.`], { unit: CUR, tol: 0.011 });
  },
};
const ratio: Skill = {
  id: 'ratio', name: 'Ratio & sharing', topic: 'Ratio', lo: 4, hi: 6.5, pre: ['fof', 'divi'],
  guide: { title: 'Ratio problems', steps: ['Add the parts of the ratio to get the total number of parts.', 'Divide the total amount by the number of parts: that is one part.', 'Multiply by each share. Check the shares add back to the total.'] },
  gen: (t, r) => {
    setCur(r);
    const a = r.i(1, 5), b = r.i(2, 7 - (a > 3 ? 1 : 0)); const parts = a + b; const one = r.i(2, 5 + Math.round(t * 20)); const total = parts * one;
    if (t < 0.45 || r.f() < 0.4) { const w = r.pick(['bigger', 'smaller']); const ans = w === 'bigger' ? Math.max(a, b) * one : Math.min(a, b) * one; return num(`${money(total)} is shared between Ana and Ben in the ratio ${a}:${b}. How much is the ${w} share?`, ans, [`Parts: ${a} + ${b} = ${parts}.`, `One part: ${total} ÷ ${parts} = ${one}.`, `${w === 'bigger' ? Math.max(a, b) : Math.min(a, b)} x ${one} = ${ans}.`], { unit: CUR }); }
    const g = gcd(a * 6, b * 6); const A = a * 6, B = b * 6;
    return { prompt: `Simplify the ratio ${A}:${B}. Give it as two numbers.`, kind: 'list', ans: [A / g, B / g], disp: `${A / g}:${B / g}`, note: 'Like 2:3 (you can type 2, 3)', steps: [`Divide both by the GCD, ${g}.`, `${A}:${B} = ${A / g}:${B / g}.`] };
  },
};
const speed: Skill = {
  id: 'speed', name: 'Speed, distance & time', topic: 'Ratio', lo: 4.5, hi: 7, pre: ['divi', 'mult'],
  guide: { title: 'Speed, distance and time', steps: ['Use the triangle: Distance on top, Speed and Time below. Cover what you want.', 'Distance = Speed x Time. Speed = Distance ÷ Time. Time = Distance ÷ Speed.', 'Make the time units match the speed units. 30 minutes = 0.5 hours.'] },
  gen: (t, r) => {
    const s = r.pick([30, 40, 45, 50, 60, 80]), h = r.pick([1.5, 2, 2.5, 3, 4]); const d = s * h;
    const k = r.i(0, 2);
    if (k === 0 || t < 0.3) return num(`A car 🚗 travels at ${s} km/h for ${h} hours. How far does it go?`, d, [`Distance = speed x time.`, `${s} x ${h} = ${d} km.`], { unit: 'km' });
    if (k === 1) return num(`A train 🚆 covers ${d} km in ${h} hours. What is its average speed in km/h?`, s, [`Speed = distance ÷ time.`, `${d} ÷ ${h} = ${s} km/h.`], { unit: 'km/h' });
    const mins = r.pick([20, 30, 45, 90]); const dd = (s * mins) / 60;
    return num(`A cyclist 🚴 rides at ${s} km/h. How far do they go in ${mins} minutes?`, dd, [`Change ${mins} minutes to hours: ${mins} ÷ 60 = ${fmt(mins / 60)}.`, `Distance = ${s} x ${fmt(mins / 60)} = ${fmt(dd)} km.`], { unit: 'km' });
  },
};
export const skills1: Skill[] = [addsub, mult, divi, negs, bidmas, hcflcm, powers, stdform, fsimp, fadd, fmul, fof, perc, fdp, pchg, ratio, speed];
export { sg, sgn, money, lerp, num };
