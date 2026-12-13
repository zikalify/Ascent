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
// No-calculator steps for p% of an amount: build it from 10%, 5%, 2.5% and 1% pieces.
const pctSteps = (p: number, base: number): string[] => {
  if (p === 50 || p === 25) {
    const split = p === 50 ? 2 : 4;
    return [`${p}% means ${p} out of 100. That is ${p === 50 ? 'one half' : 'one quarter'}, so divide the whole by ${split}.\n${fmt(base)} ÷ ${split} = ${fmt(base / split)}`];
  }
  const ten = base / 10, five = ten / 2, twofive = five / 2, one = base / 100;
  const parts: string[] = [];
  const vals: number[] = [];
  let rem = p;
  const tens = Math.floor(rem / 10 + 1e-9);
  if (tens) { if (tens > 1) parts.push(`${tens * 10}% is ${tens} x ${fmt(ten)} = ${fmt(tens * ten)}`); vals.push(tens * ten); rem -= tens * 10; }
  if (rem >= 5) { parts.push(`5% is half of 10%: ${fmt(ten)} ÷ 2 = ${fmt(five)}`); vals.push(five); rem -= 5; }
  if (rem >= 2.5) { parts.push(`2.5% is half of that: ${fmt(five)} ÷ 2 = ${fmt(twofive)}`); vals.push(twofive); rem -= 2.5; }
  if (rem > 1e-9) { parts.push(`1% is one hundredth of the whole: ${fmt(base)} ÷ 100 = ${fmt(one)}${rem === 1 ? "" : `. Take ${fmt(rem)} of those parts: ${fmt(rem)} × ${fmt(one)} = ${fmt(rem * one)}`}`); vals.push(rem * one); }
  const lines = [`Split ${fmt(p)}% into amounts that are easy to find. Start with 10%, or one tenth of the whole.\n${fmt(base)} ÷ 10 = ${fmt(ten)}`];
  if (parts.length) lines.push(...parts.map(s => s[0].toUpperCase() + s.slice(1) + '.'));
  if (vals.length > 1) lines.push(`Add the pieces: ${vals.map(v => fmt(v)).join(' + ')} = ${fmt((base * p) / 100)}.`);
  return lines;
};

// ---------- Number ----------
const addsub: Skill = {
  id: 'addsub', name: 'Adding & subtracting', topic: 'Number', lo: 1, hi: 3, pre: [],
  guide: { title: 'Add and subtract whole numbers', steps: ['Adding and subtracting are the two basic moves: adding puts amounts together, subtracting takes away or finds the gap between two numbers.', 'Example: What is 256 + 78? Line the numbers up so the units sit under the units, the tens under the tens.', 'Add the right-hand column first: 6 + 8 = 14. Write down the 4 and carry the 1 ten into the next column.', 'Next column: 5 + 7 + the carried 1 = 13. Write down 3, carry 1. Last column: 2 + 0 + 1 = 3. So 256 + 78 = 334.', 'A quicker trick for your head: round one number to a ten. 256 + 80 = 336, and you added 2 too many, so take it off: 336 - 2 = 334.', 'Subtracting works column by column too, borrowing from the next column when the top digit is too small. Or count up from the smaller number to the bigger one.', 'Always ask whether the answer looks a sensible size: adding two three-digit numbers should give something in the hundreds.'], tip: 'Subtraction undoes addition, so check a subtraction by adding your answer back on.' },
  gen: (t, r) => {
    const mag = Math.max(10, Math.round(10 ** (1.1 + t * 2.4)));
    const a = r.i(mag, mag * 4), b = r.i(Math.max(4, Math.ceil(mag / 2)), mag * 3);
    if (r.f() < 0.5) {
      const b10 = Math.round(b / 10) * 10, d = b10 - b;
      return num(r.pick([`What is ${a} + ${b}?`, `${a} + ${b} = ?`]), a + b, [`Use a nearby multiple of 10 because it is easier to add. Replace ${b} with ${b10} for now.\n${a} + ${b10} = ${a + b10}`, d === 0 ? `No rounding was needed, so the sum is ${a + b}.` : `We added ${Math.abs(d)} ${d > 0 ? 'too much' : 'too little'}, so ${d > 0 ? 'take it off' : 'add it back'}: ${a + b10} ${d > 0 ? '-' : '+'} ${Math.abs(d)} = ${a + b}.`]);
    }
    const hi = Math.max(a, b) + r.i(0, 5), lo = Math.min(a, b);
    // Count up by place value so each jump can be done in your head.
    const stops = [lo, Math.min(hi, Math.ceil(lo / 10) * 10), Math.floor(hi / 10) * 10, hi].filter((v, i, all) => i === 0 || v > Math.max(...all.slice(0, i)));
    const jumps = stops.slice(1).map((v, i) => v - stops[i]);
    const steps = jumps.length ? [`Subtraction here asks how far apart the two numbers are. Start at ${lo} and count up to ${hi}.`, ...jumps.map((j, i) => `Jump from ${stops[i]} to ${stops[i + 1]}.\n${stops[i]} + ${j} = ${stops[i + 1]}`), `The jumps together give the gap.\n${hi} − ${lo} = ${jumps.join(' + ')}${jumps.length > 1 ? ` = ${hi - lo}` : ''}`] : [`The two numbers are the same, so there is no gap.\n${hi} − ${lo} = 0`];
    return num(`What is ${hi} - ${lo}?`, hi - lo, steps, { visual: t < 0.3 && hi < 40 ? { k: 'emoji', items: [{ e: '🍎', n: hi }] } : undefined });
  },
};
const mult: Skill = {
  id: 'mult', name: 'Multiplying', topic: 'Number', lo: 1.5, hi: 4, pre: ['addsub'],
  guide: { title: 'Multiply whole numbers', steps: ['Multiplying is fast repeated adding: 4 × 3 means 4 + 4 + 4, which is 12. The times tables up to 12 × 12 are worth memorising because everything else builds on them.', 'Example: What is 23 × 6? Split 23 into 20 + 3, because tens are easy to multiply.', 'Multiply the parts separately: 20 × 6 = 120 and 3 × 6 = 18.', 'Add the parts back together: 120 + 18 = 138. So 23 × 6 = 138.', 'Later, two bigger numbers like 23 × 14: split the second number too. 23 × 10 = 230 and 23 × 4 = 92, then 230 + 92 = 322.', 'Estimate first to catch slips: 23 × 6 is near 20 × 6 = 120, so an answer like 1,380 must be wrong.'] },
  gen: (t, r) => {
    setCur(r);
    let a: number, b: number;
    if (t < 0.3) { a = r.i(2, 12); b = r.i(2, 12); }
    else if (t < 0.65) { a = r.i(12, 99); b = r.i(3, 9); }
    else { a = r.i(12, 99); b = r.i(11, 49 + lerp(t, 0, 50)); }
    const tens = Math.floor(b / 10) * 10, ones = b - tens;
    const small = Math.min(a, b), big = Math.max(a, b), lead = Math.floor(big / 10) * 10, tail = big - lead;
    const steps = b < 10 && a >= 10 ? [
      `Split ${a} into tens and ones. Multiplying each piece by ${b} and adding gives the same total.`,
      `${lead} × ${b} = ${lead * b}`, `${tail} × ${b} = ${tail * b}`, `${lead * b} + ${tail * b} = ${a * b}`
    ] : tens && ones ? [`Split ${b} into ${tens} + ${ones}.`, `${a} x ${tens} = ${a * tens} and ${a} x ${ones} = ${a * ones}.`, `${a * tens} + ${a * ones} = ${a * b}.`] : b >= 10 ? [`${b} is ${b / 10} groups of 10. Find ${a} times ${b / 10}, then multiply by 10.\n${a} × ${b / 10} = ${a * b / 10}\n${a * b / 10} × 10 = ${a * b}`] : [`Think of ${small} equal groups of ${big}. Add the groups to see why the product is ${a * b}.\n${Array(small).fill(big).join(' + ')} = ${a * b}`];
    return num(`What is ${a} x ${b}?`, a * b, steps);
  },
};
const divi: Skill = {
  id: 'divi', name: 'Dividing', topic: 'Number', lo: 2, hi: 4.5, pre: ['mult'],
  guide: { title: 'Divide whole numbers', steps: ['Dividing means sharing into equal parts. 12 ÷ 3 asks: if 12 things are shared equally between 3 people, how many each? The answer is 4.', 'Division is multiplication backwards. So 12 ÷ 3 is the same question as "what times 3 makes 12?"', 'Example: What is 96 ÷ 8? Ask what times 8 makes 96. 10 × 8 = 80, and 96 - 80 = 16, and 16 is 2 × 8. So 10 + 2 = 12.', 'So 96 ÷ 8 = 12. Check it by multiplying back: 12 × 8 = 96, which is where you started.', 'Money questions work the same way: $96 shared between 8 friends is 96 ÷ 8 = $12 each.'], tip: 'Always finish by multiplying your answer by the divisor: you should get back the number you started with.' },
  gen: (t, r) => {
    setCur(r);
    const b = r.i(2, 3 + lerp(t, 6, 10)), q = r.i(3, 8 + Math.round(t * 90));
    const a = b * q;
    const tens = Math.floor(q / 10) * 10, ones = q - tens;
    const steps = [`Ask how many groups of ${b} fit into ${a}.`, ...(tens ? [`Start with ${tens} groups.\n${tens} × ${b} = ${tens * b}\n${a} − ${tens * b} = ${ones * b}`, ...(ones ? [`The amount left makes another ${ones} groups.\n${ones} × ${b} = ${ones * b}`] : []), `Count all the groups.\n${tens} + ${ones} = ${q}`] : [`Use the ${b} times table or count up in ${b}s until you get to ${a}. That is ${q} groups.\n${q} × ${b} = ${a}`]), `${a} ÷ ${b} = ${q}`];
    if (r.f() < 0.4) return num(`${money(a)} is shared equally between ${b} friends 🎉. How much does each friend get?`, q, [...steps, `Each friend gets ${money(q)}.`], { unit: CUR });
    return num(`What is ${a} ÷ ${b}?`, q, steps);
  },
};
const negs: Skill = {
  id: 'negs', name: 'Negative numbers', topic: 'Number', lo: 2, hi: 4.5, pre: ['addsub'],
  guide: { title: 'Work with negative numbers', steps: ['A negative number is below zero, like -3. Picture a number line: adding moves right, subtracting moves left.', 'Example: the temperature is 2°C and drops 5 degrees. Dropping means subtracting: 2 - 5. Move 5 steps left from 2 and you pass zero, landing on -3°C.', 'Two signs next to each other change into one. Subtracting a negative becomes adding: 5 - (-3) = 5 + 3 = 8. (Taking away a debt makes you richer.)', 'Adding a negative becomes subtracting: 5 + (-3) = 5 - 3 = 2.', 'Multiplying or dividing: same signs give a positive answer, different signs give a negative one. So (-3) × (-4) = 12, but (-3) × 4 = -12.', 'Work the size out first, then fix the sign: for (-3) × 4, do 3 × 4 = 12, then different signs make it -12.'], tip: 'Put negative numbers in brackets when you write them, like (-3), so the signs never get lost.' },
  gen: (t, r) => {
    if (t < 0.35) {
      const start = r.i(-6, 8), drop = r.i(5, 14);
      return num(`The temperature 🌡️ is ${start}°C. It drops by ${drop} degrees. What is the new temperature?`, start - drop, [`A temperature drop moves down the scale. Subtract the size of the drop from the starting temperature.\n${start} − ${drop} = ${start-drop}`, `On the number line, move ${drop} steps left from ${start}: ${start - drop}°C.`], { unit: '°C', visual: { k: 'thermo', vals: [start, start - drop] } });
    }
    if (t < 0.7) {
      const a = r.i(-12, 15), b = r.i(-12, -2);
      return num(`Work out ${a} - ${sg(b)}.`, a - b, [`Subtracting undoes a move. Adding ${b} would move ${-b} left on a number line, so subtracting it moves ${-b} right.\n${a} − ${sg(b)} = ${a} + ${-b}`, `${a} + ${-b} = ${a - b}.`]);
    }
    const a = r.i(-12, -2), b = r.i(2, 12) * (r.f() < 0.5 ? -1 : 1);
    return num(`Work out ${sg(a)} x ${sg(b)}.`, a * b, [`Multiply the sizes: ${Math.abs(a)} x ${Math.abs(b)} = ${Math.abs(a * b)}.`, `Signs: ${a < 0 ? 'negative' : 'positive'} x ${b < 0 ? 'negative' : 'positive'} gives ${a * b < 0 ? 'negative' : 'positive'}.`, `Answer: ${a * b}.`]);
  },
};
const bidmas: Skill = {
  id: 'bidmas', name: 'Order of operations', topic: 'Number', lo: 3, hi: 5.5, pre: ['mult', 'negs'],
  guide: { title: 'Order of operations', steps: ['When a sum mixes +, -, ×, ÷ and brackets, everyone agrees to do it in a fixed order so there is one right answer.', 'The order is: brackets first, then powers (like 3^2), then × and ÷, then + and - last.', 'Example: Work out 2 + 3 × 4. Multiply before adding: 3 × 4 = 12. Then 2 + 12 = 14. (Not 5 × 4 = 20: the × jumps the queue.)', 'Brackets beat everything: (2 + 3) × 4 = 5 × 4 = 20, because the brackets say "do me first".', 'Powers come straight after brackets: in 2^2 + 3 × (1 + 4), do the bracket (5), then the power (2^2 = 4), then the multiply (3 × 5 = 15), then add: 4 + 15 = 19.', '× and ÷ are equals: if both appear, work left to right. Same for + and -.'], tip: 'Rewrite the whole line after each step so nothing gets dropped on the way.' },
  gen: (t, r) => {
    if (t < 0.4) {
      const a = r.i(2, 9), b = r.i(2, 9), c = r.i(2, 9);
      return num(`Work out ${a} + ${b} x ${c}.`, a + b * c, [`The multiplication is one piece on the right of the plus sign. Work out that piece before adding.\n${b} × ${c} = ${b*c}`, `${a} + ${b * c} = ${a + b * c}.`]);
    }
    if (t < 0.75) {
      const a = r.i(2, 9), b = r.i(2, 9), c = r.i(2, 6), d = r.i(2, 9);
      return num(`Work out (${a} + ${b}) x ${c} - ${d}.`, (a + b) * c - d, [`The brackets group the addition into one number. Work that out before multiplying.\n${a} + ${b} = ${a+b}`, `${a + b} x ${c} = ${(a + b) * c}.`, `${(a + b) * c} - ${d} = ${(a + b) * c - d}.`]);
    }
    const a = r.i(2, 6), b = r.i(2, 5), c = r.i(1, 9), d = r.i(2, 4), e = r.i(2, 9);
    const v = a ** 2 + b * (c + d) - e;
    return num(`Work out ${a}^2 + ${b} x (${c} + ${d}) - ${e}.`, v, [`Do the addition inside the brackets first.\n${c} + ${d} = ${c+d}`, `The raised 2 says to multiply ${a} by itself. Do that before combining the pieces.\n${a}^2 = ${a} × ${a} = ${a*a}`, `Multiply: ${b} x ${c + d} = ${b * (c + d)}.`, `${a * a} + ${b * (c + d)} - ${e} = ${v}.`]);
  },
};
const hcflcm: Skill = {
  id: 'hcflcm', name: 'Factors, multiples & primes', topic: 'Number', lo: 3.5, hi: 6, pre: ['mult', 'divi'],
  guide: { title: 'Factors, multiples, GCD and LCM', steps: ['A factor of a number divides it exactly: 3 is a factor of 12 because 12 ÷ 3 = 4 exactly. A multiple of a number is in its times table: 12, 24, 36 are multiples of 12.', 'A prime number has exactly two factors: 1 and itself. 2, 3, 5, 7, 11 are prime; 12 is not.', 'To count the factors of a number, list them in pairs. For 36: 1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6. That is 9 factors (count 6 once).', 'The GCD (greatest common divisor) of two numbers is the biggest number that divides both. Example: the factors of 12 are 1, 2, 3, 4, 6, 12 and the factors of 18 are 1, 2, 3, 6, 9, 18, so the GCD is 6.', 'The LCM (least common multiple) is the smallest number in both times tables. For 4 and 6: multiples of 4 go 4, 8, 12, ... and 6 goes 6, 12, ... so the LCM is 12.', 'Handy link: LCM = the two numbers multiplied, divided by their GCD. For 12 and 18: 12 × 18 ÷ 6 = 36.'] },
  gen: (t, r) => {
    if (t < 0.3) {
      const n = r.pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 48, 60]);
      const f: number[] = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i);
      return num(`How many factors does ${n} have? (Count 1 and ${n} too.)`, f.length, [`Find pairs that multiply to ${n}: ${f.slice(0, Math.ceil(f.length / 2)).map((k, i) => `${k} × ${f[f.length - i - 1]}`).join(', ')}. Count a repeated middle number only once.`, `That is ${f.length} factors.`]);
    }
    const g = r.pick([2, 3, 4, 5, 6, 8, 9, 12].filter(x => x <= 3 + t * 9)), x = r.i(2, 6 + Math.round(t * 6)), y = r.i(2, 6 + Math.round(t * 6));
    const cx = x === y ? x + 1 : x;
    const a = g * cx, b = g * y;
    const G = gcd(a, b);
    if (r.f() < 0.5) return num(`Find the greatest common divisor (GCD) of ${a} and ${b}.`, G, [`Factors of ${a}: ${Array.from({ length: a }, (_, i) => i + 1).filter(i => a % i === 0).join(', ')}.`, `Factors of ${b}: ${Array.from({ length: b }, (_, i) => i + 1).filter(i => b % i === 0).join(', ')}.`, `The biggest one in both lists is ${G}.`]);
    return num(`Find the least common multiple (LCM) of ${a} and ${b}.`, lcm(a, b), [`We want the first positive number in both times tables. The biggest number that divides both ${a} and ${b} is ${G}: that is their greatest common divisor.`, `Divide ${a} by that shared factor so we do not count it twice. Then multiply by ${b}.\n${a} ÷ ${G} = ${a / G}\n${a / G} × ${b} = ${lcm(a, b)}`]);
  },
};
const powers: Skill = {
  id: 'powers', name: 'Powers & roots', topic: 'Number', lo: 3.5, hi: 6.5, pre: ['mult'],
  guide: { title: 'Powers and roots', steps: ['A power means repeated multiplication: 3^4 (said "3 to the power 4") means 3 × 3 × 3 × 3 = 81. The little number counts how many times.', 'A square is the power 2: 5^2 = 5 × 5 = 25. A cube is the power 3: 2^3 = 2 × 2 × 2 = 8.', 'A square root undoes a square. sqrt(25) = 5 because 5 × 5 = 25. It asks "which number times itself makes this?"', 'Any nonzero base to the power 0 is 1. A base to the power 1 is just the base.', 'Example: What is 2^5? Multiply five copies of 2: 2 × 2 × 2 × 2 × 2 = 32.', 'Later, questions mix powers of the same number. Multiplying: add the powers, so 2^3 × 2^4 = 2^7. Dividing: subtract them, so 2^5 ÷ 2^2 = 2^3.'], tip: 'Type powers with ^, so 3 squared is typed 3^2 and a square root is typed sqrt(25).' },
  gen: (t, r) => {
    if (t < 0.3) { const n = r.i(3, 15); return num(`What is ${n}^2?`, n * n, [`${n}^2 = ${n} x ${n} = ${n * n}.`]); }
    if (t < 0.55) { const n = r.i(3, 15); return num(`What is sqrt(${n * n})?`, n, [`Which number times itself makes ${n * n}? ${n} x ${n} = ${n * n}.`]); }
    if (t < 0.8) { const b = r.i(2, 5), p = r.i(3, 6 - (b > 3 ? 2 : 0)); return num(`What is ${b}^${p}?`, b ** p, [`The raised number ${p} tells you to multiply ${p} copies of ${b}.`, Array.from({ length: p }, () => b).join(' x ') + ` = ${b ** p}.`]); }
    const b = r.i(2, 9), m = r.i(2, 9), n = r.i(2, 9);
    if (r.f() < 0.5) return num(`${b}^${m} x ${b}^${n} = ${b}^k. What is k?`, m + n, [`Both powers use the same base, ${b}. One group has ${m} copies of it and the other has ${n}. Multiplying the groups joins those copies.`, `${m} + ${n} = ${m + n}.`]);
    const big = Math.max(m, n) + r.i(1, 4);
    return num(`${b}^${big} ÷ ${b}^${m} = ${b}^k. What is k?`, big - m, [`Cancel ${m} matching factors of ${b} from the top and bottom. Count how many copies of ${b} are left on top.`, `${big} - ${m} = ${big - m}.`]);
  },
};
const stdform: Skill = {
  id: 'stdform', name: 'Scientific notation', topic: 'Number', lo: 5.5, hi: 7.5, pre: ['powers'],
  guide: { title: 'Scientific notation', steps: ['Scientific notation writes a very big or very small number as a × 10^n: a number at least 1 and less than 10, times a power of ten.', 'Example: write 45,000 in scientific notation. Move the decimal point (it starts at the end: 45000.) left until the number is between 1 and 10: 4.5. You moved 4 places.', 'That 4 becomes the power: 45,000 = 4.5 × 10^4. It works because 10^4 = 10,000 and 4.5 × 10,000 = 45,000.', 'Numbers at least 10 give a positive power. From 1 up to but not including 10 the power is zero. Positive numbers below 1 give a negative power: 0.0032 = 3.2 × 10^-3, because the point moved 3 places the other way.', 'To check, multiply back out: 3.2 × 10^-3 means 3.2 ÷ 1000 = 0.0032.'], tip: 'Type it like 3.2 x 10^4 (a plain x or * is fine).' },
  gen: (t, r) => {
    const a = Math.round((1 + r.f() * 8.9) * 10) / 10;
    const n = r.pick([-6, -5, -4, -3, 3, 4, 5, 6, 7]);
    const value = a * 10 ** n;
    const shown = n < 0 ? value.toFixed(-n + 1).replace(/0+$/, '') : fmt(Math.round(value));
    return { prompt: `Write ${shown} in scientific notation.`, kind: 'sf', ans: [a, n], disp: `${a} x 10^${n}`, note: 'Format: a x 10^n', steps: [`Move the decimal point ${Math.abs(n)} places ${n > 0 ? 'left' : 'right'} to leave one nonzero digit before it. That gives ${a}.`, `To get the original number back, ${n > 0 ? 'multiply' : 'divide'} by 10 once per move. That gives the ${n > 0 ? 'positive' : 'negative'} exponent ${n}.`, `${shown} = ${a} x 10^${n}.`] };
  },
};

// ---------- Fractions, decimals, percentages ----------
const fsimp: Skill = {
  id: 'fsimp', name: 'Simplifying fractions', topic: 'Fractions', lo: 2.5, hi: 4.5, pre: ['divi', 'hcflcm'],
  guide: { title: 'Simplify a fraction', steps: ['A fraction like @(6|8) shows a top number (how many parts you have) over a bottom number (how many parts make a whole).', 'Simplifying a fraction means writing the same amount with smaller numbers: @(6|8) is the same amount as @(3|4), just neater.', 'Example: Simplify @(6|8). Find a number that divides both top and bottom: 6 and 8 both divide by 2.', 'Divide both by it: 6 ÷ 2 = 3 and 8 ÷ 2 = 4, so @(6|8) = @(3|4). Dividing top and bottom by the same number never changes the amount.', 'Stop when no number greater than 1 divides both. 3 and 4 share no factor greater than 1, so @(3|4) is fully simplified.', 'If you can spot the biggest shared number (the GCD), divide by it in one go: for @(12|18) the GCD is 6, giving @(2|3) straight away.'], tip: 'Type fractions like 3/4, with the top number first.' },
  gen: (t, r) => {
    const g = r.i(2, 3 + lerp(t, 3, 9)); let n = r.i(1, 9), d = r.i(2, 12);
    while (gcd(n, d) !== 1 || n === d) { n = r.i(1, 9); d = r.i(2, 12); }
    const N = n * g, D = d * g;
    return { prompt: `Simplify ${fr(N, D)}.`, kind: 'frac', ans: [n, d], disp: `${n}/${d}`, note: 'Give your answer as a fraction in its simplest form, like 3/4', steps: [`The top and bottom both divide exactly by ${g}. Regrouping ${g} old pieces into one new piece makes both counts smaller without changing how much we have.`, `Divide both by ${g}.\n${N} ÷ ${g} = ${n}\n${D} ÷ ${g} = ${d}`, `So ${fr(N, D)} = ${fr(n, d)}.`] };
  },
};
const fadd: Skill = {
  id: 'fadd', name: 'Adding & subtracting fractions', topic: 'Fractions', lo: 3.5, hi: 6, pre: ['fsimp'],
  guide: { title: 'Add and subtract fractions', steps: ['Fractions can only be added or subtracted directly when their bottom numbers (the denominators) match, because then the parts are the same size.', 'Same bottom already: @(2|7) + @(3|7) = @(5|7). Add the tops, keep the bottom.', 'Example with different bottoms: Work out @(1|2) + @(1|3). Halves and thirds are different-sized parts, so rewrite both as sixths first.', '2 and 3 both divide into 6, so use 6 as the new bottom. @(1|2) = @(3|6) (top and bottom × 3) and @(1|3) = @(2|6) (top and bottom × 2).', 'Now add: @(3|6) + @(2|6) = @(5|6).', 'Subtracting works the same way once the bottoms match: @(3|4) - @(1|6) = @(9|12) - @(2|12) = @(7|12).', 'Simplify at the end if you can.'], tip: 'Type the answer like 5/6. An improper fraction (top bigger than bottom, like 9/8) is fine.' },
  gen: (t, r) => {
    let d1 = r.i(3, 8), d2 = t < 0.25 ? d1 : r.pick([2, 3, 4, 5, 6, 8, 10, 12].filter(x => x !== d1));
    if (t > 0.5 && d1 === d2) d2 = d1 + 1;
    const n1 = r.i(1, d1 - 1), n2 = r.i(1, d2 - 1);
    const L = lcm(d1, d2); const sub = r.f() < 0.4 && n1 * (L / d1) !== n2 * (L / d2);
    let a = n1 * (L / d1), b = n2 * (L / d2);
    let [x, y, X, Y] = [n1, d1, n2, d2];
    if (sub && a < b) { [a, b] = [b, a]; [x, y, X, Y] = [X, Y, x, y]; }
    const top = sub ? a - b : a + b; const g = gcd(top, L);
    const steps = d1 === d2 ? [`The bottom numbers already match, so the pieces are the same size. ${sub ? 'Subtract' : 'Add'} the numbers on top and keep the bottom.\n${fr(x, y)} ${sub ? '−' : '+'} ${fr(X, Y)} = ${fr(top, L)}`] : [`Choose ${L} as the new bottom because both ${y} and ${Y} divide it exactly. Now every piece will be the same size.`, `Multiply the top and bottom of each fraction by the same number so its value stays the same.\n${fr(x, y)} = @(${x} × ${L / y}|${y} × ${L / y}) = ${fr(a, L)}\n${fr(X, Y)} = @(${X} × ${L / Y}|${Y} × ${L / Y}) = ${fr(b, L)}`, `Keep the bottom. ${sub ? 'Subtract' : 'Add'} the tops to count the pieces.\n${fr(a, L)} ${sub ? '−' : '+'} ${fr(b, L)} = ${fr(top, L)}`];
    if (g > 1) steps.push(`Both numbers divide by ${g}. The share stays the same when you divide both.\n${fr(top, L)} = ${L / g === 1 ? top / g : fr(top / g, L / g)}`);
    return { prompt: `Work out ${fr(x, y)} ${sub ? '-' : '+'} ${fr(X, Y)}.`, kind: 'frac', ans: [top / g, L / g], disp: L / g === 1 ? `${top / g}` : `${top / g}/${L / g}`, note: 'Simplest form, like 7/12 (improper is fine, e.g. 9/8)', steps };
  },
};
const fmul: Skill = {
  id: 'fmul', name: 'Multiplying & dividing fractions', topic: 'Fractions', lo: 4, hi: 6.5, pre: ['fsimp'],
  guide: { title: 'Multiply and divide fractions', steps: ['Multiplying fractions is the friendliest operation: multiply the tops, multiply the bottoms. Example: @(2|3) × @(4|5) = @(8|15), because 2 × 4 = 8 and 3 × 5 = 15.', 'No matching bottoms needed. That only matters for adding.', 'Dividing by a fraction means multiplying by it flipped upside down. Example: @(2|3) ÷ @(4|5).', 'Keep the first fraction, flip the second to @(5|4), and change ÷ to ×: @(2|3) × @(5|4) = @(10|12).', 'Simplify at the end: @(10|12) = @(5|6).', 'Later, cancel early to keep numbers small: if a top and a bottom share a factor, divide it out before multiplying.'], tip: 'Type the answer like 5/6, in its simplest form.' },
  gen: (t, r) => {
    const d1 = r.i(2, 9), d2 = r.i(2, 9), n1 = r.i(1, d1 - 1), n2 = r.i(1, d2 - 1);
    const div = t > 0.4 && r.f() < 0.55;
    const N = div ? n1 * d2 : n1 * n2, D = div ? d1 * n2 : d1 * d2; const g = gcd(N, D);
    const steps = div ? [`Dividing by a fraction asks how many of that fraction fit. Keep the first fraction. Turn division into multiplication by flipping the second fraction.\n${fr(n1, d1)} ÷ ${fr(n2, d2)} = ${fr(n1, d1)} × ${fr(d2, n2)}`, `Multiply the two top numbers, then the two bottom numbers.\n${fr(n1, d1)} × ${fr(d2, n2)} = @(${n1} × ${d2}|${d1} × ${n2}) = ${fr(N, D)}`] : [`A fraction times a fraction asks for a share of a share. Multiply the tops to count the pieces taken. Multiply the bottoms to count how many of those pieces make a whole.\n${n1} × ${n2} = ${N}\n${d1} × ${d2} = ${D}`, `That gives ${fr(N, D)}.`];
    if (g > 1) steps.push(`Simplify by ${g}: ${fr(N / g, D / g)}.`);
    return { prompt: `Work out ${fr(n1, d1)} ${div ? '÷' : 'x'} ${fr(n2, d2)}.`, kind: 'frac', ans: [N / g, D / g], disp: D / g === 1 ? `${N / g}` : `${N / g}/${D / g}`, note: 'Simplest form, like 3/10', steps };
  },
};
const fof: Skill = {
  id: 'fof', name: 'Fraction of an amount', topic: 'Fractions', lo: 2.5, hi: 4.5, pre: ['divi'],
  guide: { title: 'Find a fraction of an amount', steps: ['"A fraction of an amount" means take that share of it. @(3|4) of 20 means: split 20 into 4 equal parts and take 3 of them.', 'Example: What is @(3|4) of 20? First find one part: 20 ÷ 4 = 5.', 'Then take 3 parts: 3 × 5 = 15. So @(3|4) of 20 is 15.', 'The two moves are always divide by the bottom, then multiply by the top.', 'Check the size: a fraction below 1 should give an answer smaller than the amount you started with. 15 is less than 20, so it looks right.'] },
  gen: (t, r) => {
    setCur(r);
    const d = r.pick([2, 3, 4, 5, 6, 8, 10]), n = r.i(1, d - 1), part = r.i(2, 6 + Math.round(t * 18)); const amt = d * part;
    const ctx = r.pick(['🍕 pizza slices', '🍪 cookies', '⚽ players', '🎟️ tickets']);
    return num(`What is ${fr(n, d)} of ${amt}? (${ctx.split(' ')[0]})`, n * part, [`The bottom number ${d} tells us to split ${amt} into ${d} equal parts. Work out the size of one part.\n${amt} ÷ ${d} = ${part}`, `${n} ${n === 1 ? 'part' : 'parts'}: ${n} x ${part} = ${n * part}.`]);
  },
};
const perc: Skill = {
  id: 'perc', name: 'Percentage of an amount', topic: 'Percentages', lo: 3, hi: 5.5, pre: ['fof'],
  guide: { title: 'Percentage of an amount', steps: ['A percentage is a fraction out of 100: 20% means 20 out of every 100. So 20% of €450 is 20 hundredths of it.', 'The easy way is to build it from 10%. Example: What is 20% of €450? 10% is a tenth: 450 ÷ 10 = 45.', '20% is two of those: 2 × 45 = 90. So 20% of €450 is €90.', 'Awkward percentages break into smaller pieces: 5% is half of 10%, 2.5% is half again, and 1% is the amount ÷ 100. So 12% of €200 is 10% (20) plus 1% (2) plus 1% (2), which is 24.', 'Quarters are even quicker: 25% is a quarter (divide by 4), 50% is a half, 75% is a half plus a quarter. So 75% of €80 is 40 + 20 = €60.'], tip: 'Just type the number: the unit is already shown next to the answer box.' },
  gen: (t, r) => {
    setCur(r);
    const p = t < 0.35 ? r.pick([10, 20, 25, 50, 5]) : r.pick([15, 35, 12, 8, 45, 60, 17.5, 2.5, 65]);
    const base = r.pick([40, 60, 80, 120, 200, 240, 360, 450, 800, 1200]);
    const v = (base * p) / 100;
    return num(`What is ${p}% of ${money(base)}? 🏷️`, v, pctSteps(p, base), { unit: CUR });
  },
};
const fdp: Skill = {
  id: 'fdp', name: 'Fractions, decimals & percentages', topic: 'Percentages', lo: 2.5, hi: 4.5, pre: ['fsimp', 'divi'],
  guide: {"title": "Convert between fractions, decimals and percentages", "steps": ["Percent means out of 100. The bottom number of a fraction tells you how many equal parts make the whole. The top tells you how many of those parts you have. Find the percent for one part, then take as many parts as the top number says.", "Halve for halves, quarters and eighths. Half of 100% is 50%; half of 50% is 25%; half of 25% is 12.5% (half of 24 is 12 and half of 1 is 0.5). So 3 eighths are 12.5% + 12.5% + 12.5% = 37.5%.", "Tenths are 10% each. A fifth is two tenths, so it's 20%. A twentieth is half a tenth, so it's 5%. Three fifths are 20% + 20% + 20% = 60%.", "Four lots of 25 make 100. So one twenty-fifth is 4%, and 11 twenty-fifths are 11 × 4% = 44%.", "To write a percent as a decimal, think in parts out of 100. The second place after the dot counts hundredths: 7% is 7 hundredths, or 0.07. If you have 37.5 out of 100, multiply both numbers by 10: that's 375 out of 1,000, or 0.375."]},
  gen: (t, r) => {
    setCur(r);
    const f = r.pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 8], [3, 8], [7, 10], [9, 20], [11, 25], [7, 20]]);
    const [n, d] = f; const dec = n / d, percent = n * 100 / d;
    if (t < 0.5) {
      const from: Record<number, string> = {"2": "There are two equal parts. Half of 100% is 50%, so one part is 50%.", "4": "Half of 100% is 50%. Half of 50% is 25%, so one quarter is 25%.", "5": "Ten equal parts are 10% each. One fifth is two of those parts: 10% + 10% = 20%.", "8": "Half of 100% is 50%, half of 50% is 25%, and half of 25% is 12.5%. To halve 25, halve 24 to get 12 and halve 1 to get 0.5.", "10": "Ten equal parts make 100%, so each tenth is 10%.", "20": "One tenth is 10%. One twentieth is half a tenth, so it is 5%.", "25": "Four lots of 25 make 100, so each twenty-fifth is 4 out of 100, or 4%."};
      return num(`Write ${fr(n, d)} as a percentage.`, dec * 100, [from[d], `Take ${n} ${n === 1 ? 'part' : 'parts'}: ${n} × ${fmt(100 / d)}% = ${fmt(dec * 100)}%.`], { unit: '%' });
    }
    return num(`Write ${fmt(dec * 100)}% as a decimal.`, dec, Number.isInteger(percent)
      ? [`${fmt(dec * 100)}% means ${fmt(dec * 100)} out of 100.`, `Divide by 100: each digit moves two places right in the place-value table. The second place after the point is hundredths.\n${fmt(percent)} ÷ 100 = ${fmt(dec)}`]
      : [`${fmt(dec * 100)}% means ${fmt(dec * 100)} out of 100.`, `Multiply the top and bottom by 10 to get ${Math.round(dec * 1000)} out of 1,000. That's ${Math.round(dec * 1000)} thousandths, or ${fmt(dec)}.`]);
  },
};
const pchg: Skill = {
  id: 'pchg', name: 'Percentage change', topic: 'Percentages', lo: 5, hi: 7.5, pre: ['perc'],
  guide: { title: 'Percentage change', steps: ['A percentage change grows or shrinks an amount. The no-calculator way is to find the percentage of the amount, then add it on or take it off.', 'Example: a jacket costs €80 and is reduced by 25%. 25% is a quarter: 80 ÷ 4 = 20. Take it off: 80 - 20 = €60.', 'Build other percentages from 10%: a 15% rise on €120 is 10% (12) plus 5% (6), so €18 more, giving €138.', 'Backwards questions give the new price and ask for the original. After a p% cut you are paying (100 - p)% of the original, and that percentage is a fraction: 95% = 19/20, 75% = 3/4, 80% = 4/5.', 'Example: after a 5% discount a coat costs ¥114. You are paying 19/20 of the original. Split the price into 19 parts: 114 ÷ 19 = 6 exactly. The original is 20 of those parts: 20 × 6 = ¥120.', 'This app picks numbers that divide cleanly, so when the new price divides exactly by the top of the fraction (95 → 19, 90 → 9, 75 → 3, 80 → 4), that is your way in.', 'Later, repeated change repeats the steps: €100 at 10% compound interest is 100 → 110 → 121 after two years.'], tip: 'Just type the number: the unit is already shown next to the answer box.' },
  gen: (t, r) => {
    setCur(r);
    const p = r.pick([5, 10, 12, 15, 20, 25, 30, 40]);
    if (t < 0.4) {
      const base = r.pick([50, 80, 120, 200, 250, 400, 640]);
      const up = r.f() < 0.5;
      const change = (base * p) / 100;
      const ans = up ? base + change : base - change;
      return num(`A jacket costs ${money(base)}. ${up ? 'The shop raises the price' : 'In a sale, the price drops'} by ${p}%. What is the new price?`, ans, [...pctSteps(p, base), `${up ? 'Add it on' : 'Take it off'}: ${fmt(base)} ${up ? '+' : '-'} ${fmt(change)} = ${fmt(ans)}.`], { unit: CUR });
    }
    if (t < 0.75) {
      // fraction trick stays clean: the original is a multiple of 100/gcd(100-p, 100), so the discounted price splits exactly
      const g0 = gcd(100 - p, 100), a = (100 - p) / g0, b = 100 / g0;
      const base = b * r.i(Math.max(2, Math.ceil(40 / b)), Math.floor(800 / b));
      const now = (base * (100 - p)) / 100;
      return num(`After a ${p}% discount a coat costs ${money(now)}. What was the original price? 🧥`, base, [`The full price was 100%. After the cut, this price covers only ${100 - p}% of the original. Write that as a fraction out of 100 and simplify by dividing both numbers by ${g0}.\n100% − ${p}% = ${100 - p}%\n${100 - p}% = ${fr(100 - p, 100)} = ${fr(a, b)}`, `Split ${fmt(now)} into ${a} parts: ${fmt(now)} ÷ ${a} = ${fmt(now / a)}.`, `The original is ${b} parts: ${fmt(now / a)} x ${b} = ${fmt(base)}.`], { unit: CUR });
    }
    const base = r.pick([50, 80, 120, 200, 250, 400, 640]);
    const yrs = r.i(2, 3), m = 1 + p / 100; const v = base * m ** yrs;
    return num(`${money(base)} is invested at ${p}% compound interest per year. How much is it worth after ${yrs} years? (to 2 decimal places)`, Math.round(v * 100) / 100, [`Each year keeps 100% of the starting balance and adds ${p}%. That is ${100 + p}%, or ${fmt(m)} times that year’s starting balance.`, ...Array.from({ length: yrs }, (_, i) => `Year ${i + 1}: use the balance at the end of the previous year, without rounding it to cents.\n${fmt(base * m ** i, 8)} × ${fmt(m)} = ${fmt(base * m ** (i + 1), 8)}`), `Round only now, to two digits after the decimal point.\n${(Math.round(v * 100) / 100).toFixed(2)}`], { unit: CUR, tol: 1e-6 });
  },
};
const ratio: Skill = {
  id: 'ratio', name: 'Ratio & sharing', topic: 'Ratio', lo: 4, hi: 6.5, pre: ['fof', 'divi'],
  guide: { title: 'Ratio and sharing', steps: ['A ratio like 3:2 says how an amount is split: 3 parts to one person for every 2 parts to another.', 'Example: €50 is shared between Ana and Ben in the ratio 3:2. Add the parts first: 3 + 2 = 5 parts altogether.', 'Find one part: 50 ÷ 5 = 10. So each part is €10.', 'Ana gets 3 parts: 3 × 10 = €30. Ben gets 2 parts: 2 × 10 = €20. Check: 30 + 20 = 50, the full amount.', 'A larger part count gives a larger share. If the part counts match, the shares are equal.', 'Later, questions ask you to simplify a ratio instead: divide both sides by the biggest number that divides both, like a fraction. 12:18 = 2:3.'], tip: 'For a simplified ratio type the two numbers, like 2:3 (typing 2, 3 works too).' },
  gen: (t, r) => {
    setCur(r);
    const a = r.i(1, 5), b = r.i(2, 7 - (a > 3 ? 1 : 0)); const parts = a + b; const one = r.i(2, 5 + Math.round(t * 20)); const total = parts * one;
    if (t < 0.45 || r.f() < 0.4) { const w = r.pick(['bigger', 'smaller']); const ans = w === 'bigger' ? Math.max(a, b) * one : Math.min(a, b) * one; return num(`${money(total)} is shared between Ana and Ben in the ratio ${a}:${b}. How much is ${a === b ? 'each equal share' : `the ${w} share`}?`, ans, [`The ratio gives Ana ${a} parts and Ben ${b}, all the same size. Add them to get the total number of parts.\n${a} + ${b} = ${parts}`, `Divide the full amount into that many equal parts.\n${total} ÷ ${parts} = ${one}`, `${a === b ? 'Both shares are equal' : `The ${w} share uses ${w === 'bigger' ? 'more' : 'fewer'} parts`}. Multiply one part by the number of parts in that share.\n${w === 'bigger' ? Math.max(a, b) : Math.min(a, b)} × ${one} = ${ans}`], { unit: CUR }); }
    const g = gcd(a * 6, b * 6); const A = a * 6, B = b * 6;
    return { prompt: `Simplify the ratio ${A}:${B}. Give it as two numbers.`, kind: 'list', ans: [A / g, B / g], disp: `${A / g}:${B / g}`, note: 'Like 2:3 (you can type 2, 3)', steps: [`Divide both by the GCD, ${g}.`, `${A}:${B} = ${A / g}:${B / g}.`] };
  },
};
const speed: Skill = {
  id: 'speed', name: 'Speed, distance & time', topic: 'Ratio', lo: 4.5, hi: 7, pre: ['divi', 'mult'],
  guide: { title: 'Speed, distance and time', steps: ['Speed tells you how much distance is covered in each unit of time. 60 km/h means 60 km every hour.', 'The three link up: distance = speed × time. Example: a car at 60 km/h for 2 hours goes 60 × 2 = 120 km.', 'Cover up the one you want: speed = distance ÷ time (240 km in 3 hours is 240 ÷ 3 = 80 km/h), and time = distance ÷ speed.', 'The units must match. If the speed is per hour, the time must be in hours: 30 minutes is 0.5 hours, 45 minutes is 0.75.', 'Example: a cyclist at 40 km/h for 30 minutes goes 40 × 0.5 = 20 km.'], tip: 'Just type the number: the unit is already shown next to the answer box.' },
  gen: (t, r) => {
    const s = r.pick([30, 40, 45, 50, 60, 80]), h = r.pick([1.5, 2, 2.5, 3, 4]); const d = s * h;
    const k = r.i(0, 2);
    if (k === 0 || t < 0.3) return num(`A car 🚗 travels at ${s} km/h for ${h} hours. How far does it go?`, d, [`The speed gives the distance in one hour. Multiply by the number of hours to get the whole distance.`, `${s} x ${h} = ${d} km.`], { unit: 'km' });
    if (k === 1) return num(`A train 🚆 covers ${d} km in ${h} hours. What is its average speed in km/h?`, s, [`Average speed is the distance per hour. Share the full distance across the time taken to find the distance for one hour.`, `${d} ÷ ${h} = ${s} km/h.`], { unit: 'km/h' });
    const mins = r.pick([20, 30, 45, 90]); const dd = (s * mins) / 60;
    return num(`A cyclist 🚴 rides at ${s} km/h. How far do they go in ${mins} minutes?`, dd, [`Change ${mins} minutes to hours: ${mins} ÷ 60 = ${fr(mins / gcd(mins, 60), 60 / gcd(mins, 60))} hours.`, `Start with the distance covered in an hour and take that fraction of it.\n${s} × ${fr(mins / gcd(mins, 60), 60 / gcd(mins, 60))} = ${fmt(dd)} km`], { unit: 'km' });
  },
};
export const skills1: Skill[] = [addsub, mult, divi, negs, bidmas, hcflcm, powers, stdform, fsimp, fadd, fmul, fof, perc, fdp, pchg, ratio, speed];
export { sg, sgn, money, lerp, num };
