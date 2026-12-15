import { Q, Rng, Skill } from './types';
import { Fr, fr, fadd, fmulF, fdivF, frS, frVal, iS, MINUS, numQ, fracQ, pickNZ } from './t2';

type Gen = (t: number, r: Rng) => Q;
const sk = (id: string, name: string, topic: string, lo: number, hi: number, pre: string[], title: string, steps: string[], tip: string, gen: Gen): Skill => ({ id, name, topic, lo, hi, pre, guide: { title, steps, tip }, gen });
const sg = (n: number, first = false) => first ? (n < 0 ? MINUS : '') : (n < 0 ? ` ${MINUS} ` : ' + ');
const coef = (n: number) => Math.abs(n) === 1 ? '' : String(Math.abs(n));
const signedCoef = (n: number) => (n < 0 ? MINUS : '') + coef(n);
const EXACT = { useE: true, pad: 'calc' as const, mustMatch: /[e]|ln|pi|sqrt/, mustMsg: 'Give the exact value, not a decimal.' };

// ---------- limits ----------
const limits = sk('limits', 'Limits', 'Analysis', 10.2, 12.4, ['diff'], 'Limits, step by step',
  ['A limit asks what value a function approaches as x gets close to some number, even if the function is not defined right there.', 'First move: just try substituting. If the function behaves, that is the answer. Example: the limit of x^2 + 3 as x approaches 2 is 4 + 3 = 7.', 'If substituting gives 0/0 (both top and bottom of a fraction go to 0), you need another step. Sometimes there is a hidden factor to cancel.', 'Example: the limit of (x^2 - 1)/(x - 1) as x approaches 1. Substituting gives 0/0, so factor the top: (x - 1)(x + 1)/(x - 1).', 'Cancel the common factor: the limit is the limit of x + 1, which is 2.', 'Later, limits as x grows without bound: divide top and bottom by the highest power of x, and remember 1/x, 1/x^2 and so on all shrink to 0.'], 'Type the number, or a fraction like 3/2.',
  (t, r) => {
    const v = r.f();
    if (t < 0.3 || v < 0.2) { const a = pickNZ(r, -4, 4); return numQ(`Evaluate @lim(x→${iS(a)}) @(x^2 ${MINUS} ${a * a}|x ${a < 0 ? '+' : MINUS} ${Math.abs(a)}).`, 2 * a, [`Factor: x² − ${a * a} = (x ${a < 0 ? '+' : MINUS} ${Math.abs(a)})(x ${a < 0 ? MINUS : '+'} ${Math.abs(a)}).`, `We are looking near x = ${iS(a)}, not substituting at the original missing point. At all those nearby points you can cancel (x ${a < 0 ? '+' : MINUS} ${Math.abs(a)}): the limit of x ${a < 0 ? MINUS : '+'} ${Math.abs(a)} is ${iS(2 * a)}.`], { meta: { t: 'diffsq', a } }); }
    if (t < 0.5 || v < 0.4) { const k = pickNZ(r, -5, 6); return numQ(`Evaluate @lim(x→0) @(sin(${signedCoef(k)}x)|x).`, k, [`Write it as ${iS(k)} × sin(${signedCoef(k)}x)/(${signedCoef(k)}x).`, `sin(u)/u → 1 as u → 0.`, `The limit is ${iS(k)}.`], { meta: { t: 'sinx', k } }); }
    if (t < 0.65 || v < 0.55) { const k = pickNZ(r, 1, 5); return fracQ(`Evaluate @lim(x→0) @(1 ${MINUS} cos(${coef(k)}x)|x^2).`, fr(k * k, 2), ['Use 1 − cos u ≈ u²/2 for small u.', `So (1 − cos(${k}x))/x² → ${k}²/2.`], { meta: { t: 'cos', k } }); }
    if (t < 0.8 || v < 0.7) { const n = r.i(3, 5), a = r.i(1, 3); return numQ(`Evaluate @lim(x→${a}) @(x^${n} ${MINUS} ${a ** n}|x ${MINUS} ${a}).`, n * a ** (n - 1), [`This is the derivative of xⁿ at x = ${a}.`, `d/dx of x^${n} is ${n}x^${n - 1}.`, `${n}(${a})^${n - 1} = ${n * a ** (n - 1)}.`], { meta: { t: 'poly', n, a } }); }
    if (v < 0.85) { const a = r.i(2, 6), b = r.i(1, 5), c = r.i(2, 5), d = r.i(-4, 4); return fracQ(`Evaluate @lim(x→∞) @(${a}x^2 + ${b}x|${c}x^2 ${d < 0 ? MINUS : '+'} ${Math.abs(d) + 1}).`, fr(a, c), ['Divide top and bottom by x².', `The terms with x in the denominator go to 0, leaving ${a}/${c}.`], { meta: { t: 'ratinf', a, b, c, d: d } }); }
    if (v < 0.93) { const k = pickNZ(r, -3, 4); return { prompt: `Evaluate @lim(x→∞) (1 ${k < 0 ? MINUS : '+'} @(${Math.abs(k)}|x))^x.`, kind: 'expr', ans: `e^${k}`, disp: `e^${iS(k)}`, steps: ['This is the standard limit (1 + k/x)^x → e^k.', `Here k = ${iS(k)}.`], meta: { t: 'einf', k }, ...EXACT }; }
    return fracQ(`Evaluate @lim(x→0) @(e^x ${MINUS} 1 ${MINUS} x|x^2).`, fr(1, 2), ['The numerator is 0 at x = 0, and so is x², so use L’Hôpital.', 'Differentiate: (eˣ − 1)/(2x), still 0/0. Again: eˣ/2 → 1/2.'], { meta: { t: 'lhop' } });
  });

// ---------- series ----------
const series = sk('series', 'Sums of infinite series', 'Analysis', 10.4, 12.2, ['seq'], 'Geometric and arithmetic series',
  ['A series is a sum of a list of numbers. An arithmetic series adds a fixed step each time; a geometric series multiplies by a fixed ratio r each time.', 'Geometric: a + ar + ar^2 + ... The first n terms add to a(1 - r^n)/(1 - r).', 'Example: 3 + 6 + 12 + 24 + 48. Here a = 3 and r = 2, with n = 5 terms. The sum is 3(1 - 32)/(1 - 2) = 3 × 31 = 93.', 'If the terms shrink (|r| < 1), the endless sum settles to a/(1 - r). Example: 1 + 1/2 + 1/4 + ... has a = 1, r = 1/2, so it sums to 1/(1 - 1/2) = 2.', 'For a nonzero first term, if |r| ≥ 1 the terms do not shrink to zero, so the sum diverges.', 'Arithmetic: 1 + 2 + 3 + ... + n = n(n + 1)/2. So 1 to 100 is 100 × 101/2 = 5050.'], 'Type the number, or a fraction like 3/4.',
  (t, r) => {
    const v = r.f();
    if (v < 0.4) { const p = r.i(1, 4), q = p + r.i(1, 5); const a = r.i(1, 7); const neg = r.f() < 0.4; const rr = fr(neg ? -p : p, q); const s = fmulF(fr(a), fdivF(fr(1), fr(q - (neg ? -p : p), q)));
      return fracQ(`Find @sum(n=0|∞) ${a}(${neg ? MINUS : ''}@(${p}|${q}))^n.`, s, [`This is geometric with first term ${a} and ratio ${frS(rr)}.`, `The multiplier has size below 1, so the powers shrink to zero. Call the sum S. Multiplying it by the ratio r shifts it forward one term, so S − rS leaves only the first term. Divide the first term by 1 − r.`, `${a} ÷ (1 − (${frS(rr)})) = ${frS(s)}.`], { meta: { t: 'geo', a, r: [neg ? -p : p, q] } }); }
    if (v < 0.7) { const k = r.i(1, 3); let s = fr(0); for (let i = 1; i <= k; i++) s = fadd(s, fr(1, i)); s = fmulF(s, fr(1, k));
      return fracQ(`Find @sum(n=1|∞) @(1|n(n + ${k})).`, s, [`1/(n(n+${k})) = (1/${k})(1/n − 1/(n+${k})).`, `Each negative fraction cancels a later positive fraction. Only the first ${k} positive fractions remain; the leftover terms far to the right tend to zero.\n@(1|${k}) × (${Array.from({length:k},(_,i)=>i===0?'1':`@(1|${i+1})`).join(' + ')})`, `= ${frS(s)}.`], { meta: { t: 'tele', k } }); }
    const q = r.i(2, 5); const s = fr(q, (q - 1) * (q - 1));
    return fracQ(`Find @sum(n=1|∞) @(n|${q}^n).`, s, [`The factor n can be read as counting n copies of the same power. Group the first copy of every term, then the second copy of terms starting at n = 2, and so on. This adds geometric sums and gives r/(1 − r)² with r = 1/${q}.`, `(1/${q}) ÷ (1 − 1/${q})² = ${frS(s)}.`], { meta: { t: 'nrn', q } });
  });

const convint = sk('convint', 'Interval of convergence', 'Analysis', 11, 13, ['series'], "Interval of convergence",
  ["A power series adds terms that contain successively higher powers of x − a, where a is its center. Check for which x the sum settles to a finite value. The ratio test finds where the magnitude of one term divided by the preceding term approaches a number less than 1. Here it gives the open region |(x − a)/b| < 1, or a − b < x < a + b. Check both endpoints separately: the ratio test does not decide them.", "At the endpoints (x − a)/b becomes −1 on the left and 1 on the right. Substitute each value, including any extra factor (−1)^n.", "If the terms do not go to 0, the series diverges. The harmonic series Σ1/n diverges; the alternating harmonic series Σ(−1)^n/n converges; Σ1/n² converges even without alternating signs.", "Example: Σ(x − 2)^n/(3^n n) gives −1 < x < 5. At −1 it alternates with terms shrinking to 0, so include −1. At 5 it is harmonic, so exclude 5. The interval is [−1, 5)."], "Enter both endpoints. Use a square bracket to include one and a round bracket to exclude it.",
  (t, r) => {
    const a = r.i(-2, 3), b = r.i(1, 4), p = r.pick([0, 1, 1, 2]), alt = p === 1 && r.f() < 0.5;
    const lo = a - b, hi = a + b;
    let lc = false, hc = false;
    if (p === 0) { lc = false; hc = false; } else if (p === 1) { if (alt) { lc = false; hc = true; } else { lc = true; hc = false; } } else { lc = true; hc = true; }
    const xa = a === 0 ? 'x' : `(x ${a < 0 ? '+' : MINUS} ${Math.abs(a)})`;
    const num = `${alt ? '(−1)^n' : ''}${xa}^n`, den = `${p === 0 ? '' : p === 1 ? 'n' : 'n^2'}${p === 0 ? '' : ' '}${b}^n`.trim();
    const start = p === 0 ? 0 : 1;
    const endpoint = (included: boolean) => p === 0 ? 'the terms do not tend to 0, so it diverges.' : p === 2 ? 'the terms have magnitudes 1/n², so it converges absolutely.' : included ? 'the signs alternate and 1/n decreases to 0, so it converges.' : 'the series is harmonic (Σ1/n), so it diverges.';
    const br = (l: boolean, h: boolean) => `${l ? '[' : '('}${iS(lo)}, ${iS(hi)}${h ? ']' : ')'}`;
    return { prompt: `Find the interval of convergence of @sum(n=${start}|∞) @(${num}|${den}).`, kind: 'interval', ans: { lo, hi, lc, hc }, disp: br(lc, hc), note: 'Tap a round or square end to switch between excluded and included.', steps: [`Compare the size of each term with the previous one. For large n the ratio tends to |(x − (${iS(a)}))/${b}|. The series converges where this is less than 1, so x must be less than ${b} units from ${iS(a)}. Test each endpoint separately.\n${iS(lo)} < x < ${iS(hi)}`, `At x = ${iS(lo)}: ${endpoint(lc)}`, `At x = ${iS(hi)}: ${endpoint(hc)}`, `Interval: ${br(lc, hc)}.`], meta: { t: 'convint', a, b, p, alt } };
  });

// ---------- Taylor ----------
const taylor = sk('taylor', 'Taylor series coefficients', 'Analysis', 11, 13, ['diff', 'series'], 'Taylor series',
  ['A Taylor series rebuilds a function as an endless polynomial from its derivatives at one point. Near that point, a few terms already give a good approximation.', 'The first terms of e^x about 0: 1 + x + x^2/2 + x^3/6 + ... (each term divides by n factorial).', 'The coefficient of x^n in a series is the number multiplying x^n.', 'Example: the coefficient of x^2 in the Taylor series of e^x about 0 is 1/2.', 'About 0 these are called Maclaurin series. cos x is 1 - x^2/2 + x^4/24 - ... and sin x is x - x^3/6 + ...', 'Example: the coefficient of x^3 in the series of sin x is -1/6.'], 'Type the coefficient as a fraction like 1/6 or -1/6.',
  (t, r) => {
    const v = r.f(); const a = pickNZ(r, -3, 3);
    const fact = (n: number): number => n <= 1 ? 1 : n * fact(n - 1);
    if (v < 0.25) { const k = r.i(2, 5); return fracQ(`Find the coefficient of x^${k} in the Taylor series of e^(${signedCoef(a)}x) about x = 0.`, fr(a ** k, fact(k)), [`eˣ = Σ xⁿ/n!, so e^(${signedCoef(a)}x) = Σ (${iS(a)})ⁿ xⁿ/n!.`, `For n = ${k}: (${iS(a)})^${k}/${k}! = ${frS(fr(a ** k, fact(k)))}.`], { meta: { t: 'exp', a, k } }); }
    if (v < 0.45) { const k = r.i(2, 6); return fracQ(`Find the coefficient of x^${k} in the Taylor series of @(1|1 ${a < 0 ? '+' : MINUS} ${coef(a)}x) about x = 0.`, fr(a ** k), [`1/(1 − u) = Σ uⁿ with u = ${signedCoef(a)}x.`, `The coefficient is the number multiplying x^${k}. The term u^${k} becomes (${iS(a)}x)^${k}, so multiply ${k} copies of ${iS(a)} to get it.\n(${iS(a)})^${k} = ${iS(a**k)}`], { meta: { t: 'geo', a, k } }); }
    if (v < 0.65) { const k = r.i(2, 6); const c = (k % 2 === 1 ? 1 : -1) * a ** k; return fracQ(`Find the coefficient of x^${k} in the Taylor series of ln(1${sg(a)}${coef(a)}x) about x = 0.`, fr(c, k), ['ln(1 + u) = Σ (−1)ⁿ⁺¹ uⁿ/n.', `With u = ${signedCoef(a)}x and n = ${k}: (−1)^${k + 1}(${iS(a)})^${k}/${k} = ${frS(fr(c, k))}.`], { meta: { t: 'ln', a, k } }); }
    if (v < 0.85) { const k = r.pick([1, 3, 5]), cos = false; void cos; const c = ((k - 1) / 2 % 2 === 0 ? 1 : -1) * a ** k; return fracQ(`Find the coefficient of x^${k} in the Taylor series of sin(${signedCoef(a)}x) about x = 0.`, fr(c, fact(k)), ['sin u = u − u³/3! + u⁵/5! − ...', `Replace u by ${signedCoef(a)}x and read off x^${k}: ${frS(fr(c, fact(k)))}.`], { meta: { t: 'sin', a, k } }); }
    const m = r.pick([[1, 2], [-1, 2], [-1, 1], [-2, 1], [1, 3]]); const k = r.i(2, 4);
    let c = fr(1); for (let i = 1; i <= k; i++) c = fmulF(c, fr((m[0] - (i - 1) * m[1]), m[1] * i));
    return fracQ(`Find the coefficient of x^${k} in the Taylor series of (1 + x)^(@(${m[0] < 0 ? MINUS : ''}${Math.abs(m[0])}|${m[1]})) about x = 0.`, c, ['To get the coefficient of xⁿ in (1 + x)^m, multiply n factors: start with m, then subtract 1 to get each next factor. Divide their product by n! (1 × 2 × … × n).\nC(m, n) = @(m(m − 1)⋯(m − n + 1)|n!)', `Here m = ${frS(fr(m[0], m[1]))} and n = ${k}. Multiply the ${k} factors and divide by ${k}! = ${fact(k)}.\n@(${Array.from({length:k}, (_,j)=>`(${frS(fr(m[0]-j*m[1],m[1]))})`).join(' × ')}|${fact(k)}) = ${frS(c)}`], { meta: { t: 'binom', m, k } });
  });

// ---------- multivariable ----------
const partial = sk('partial', 'Partial derivatives', 'Analysis', 10.2, 11.8, ['diff'], 'Partial derivatives',
  ['For a function of two letters, f(x, y), a partial derivative is the slope in just one direction: differentiate with respect to x while treating y as a fixed number, or the other way round.', 'The notation f_x means "differentiate with respect to x", and f_y means with respect to y.', 'Example: f = x^2 y + 3y. For f_x, treat y as a constant: x^2 differentiates to 2x, and 3y has no x at all, so f_x = 2xy.', 'For f_y, treat x as the constant: x^2 y differentiates to x^2, and 3y to 3, so f_y = x^2 + 3.', 'Example: at the point (1, 2), f_x = 2 × 1 × 2 = 4.', 'Second partials repeat the process: f_xy means differentiate by x and then by y. The order does not change the result for the functions here.'], 'Type the number, or a fraction like 3/2.',
  (t, r) => {
    const terms = Array.from({ length: 3 }, () => ({ c: pickNZ(r, -4, 5), p: r.i(0, 3), q: r.i(0, 3) }));
    const f = (x: number, y: number) => terms.reduce((s, tm) => s + tm.c * x ** tm.p * y ** tm.q, 0);
    void f;
    const show = terms.map((tm, i) => `${sg(tm.c, i === 0)}${Math.abs(tm.c) === 1 && (tm.p || tm.q) ? '' : Math.abs(tm.c)}${tm.p ? 'x' + (tm.p > 1 ? '^' + tm.p : '') : ''}${tm.q ? 'y' + (tm.q > 1 ? '^' + tm.q : '') : ''}`).join('');
    const x0 = r.i(-2, 3), y0 = r.i(-2, 3); const kind = t < 0.4 ? 'x' : t < 0.7 ? 'y' : 'xy';
    const d = (x: number, y: number) => terms.reduce((s, tm) => {
      if (kind === 'x') return s + (tm.p ? tm.c * tm.p * x ** (tm.p - 1) * y ** tm.q : 0);
      if (kind === 'y') return s + (tm.q ? tm.c * tm.q * x ** tm.p * y ** (tm.q - 1) : 0);
      return s + (tm.p && tm.q ? tm.c * tm.p * tm.q * x ** (tm.p - 1) * y ** (tm.q - 1) : 0);
    }, 0);
    const sym = kind === 'x' ? '@(∂f|∂x)' : kind === 'y' ? '@(∂f|∂y)' : '@(∂²f|∂x∂y)';
    return numQ(`Let f(x, y) = ${show}. Find ${sym} at (${iS(x0)}, ${iS(y0)}).`, d(x0, y0), [`Differentiate ${kind === 'xy' ? 'once in each direction' : `in the ${kind} direction`}. Leave the other letter alone. Any term missing a letter you differentiate against drops out.`, `Put in the given x and y after differentiating.\n${terms.map(({c,p,q})=>{ const X=kind!=='y', Y=kind!=='x'; return (X&&!p||Y&&!q) ? '0' : `(${iS(c*(X?p:1)*(Y?q:1))}) × (${iS(x0)})^${p-Number(X)} × (${iS(y0)})^${q-Number(Y)}`.replace(/ × \([−\d]+\)\^0/g,''); }).join(' + ')} = ${iS(d(x0,y0))}`, `The value is ${iS(d(x0, y0))}.`], { meta: { t: 'partial', terms, kind, x0, y0 } });
  });

const dbl = sk('dblint', 'Double integrals', 'Analysis', 11, 12.8, ['integ', 'partial'], 'Double integrals',
  ['A double integral adds up a function f(x, y) over a flat region. For a nonnegative function it gives the volume under its surface. Work it as two ordinary integrals, inside out.', 'Over a rectangle, integrate with respect to one letter at a time, treating the other as a constant.', 'Example: the integral of x + y over x from 0 to 1 and y from 0 to 2. Inner integral (x, holding y fixed): integrate x to get x^2/2, and y behaves as a constant so it gives xy. Evaluate from 0 to 1: 1/2 + y.', 'Outer integral: integrate 1/2 + y with respect to y from 0 to 2: y/2 + y^2/2, which at 2 is 1 + 2 = 3 (and 0 at 0). The answer is 3.', 'The dx dy at the end just tells you which letter is integrated first: work from the inside out.'], 'Type the number, or a fraction like 3/2.',
  (t, r) => {
    const n = t < 0.5 ? 1 : 2; const a = r.i(1, 3), b = r.i(1, 3);
    const terms = Array.from({ length: n }, () => ({ c: pickNZ(r, -3, 5), p: r.i(0, 2), q: r.i(0, 2) }));
    let s = fr(0); for (const tm of terms) s = fadd(s, fr(tm.c * a ** (tm.p + 1) * b ** (tm.q + 1), (tm.p + 1) * (tm.q + 1)));
    const show = terms.map((tm, i) => `${sg(tm.c, i === 0)}${Math.abs(tm.c) === 1 && (tm.p || tm.q) ? '' : Math.abs(tm.c)}${tm.p ? 'x' + (tm.p > 1 ? '^' + tm.p : '') : ''}${tm.q ? 'y' + (tm.q > 1 ? '^' + tm.q : '') : ''}`).join('');
    return fracQ(`Evaluate @int(0|${a}) @int(0|${b}) (${show}) dy dx.`, s, ['The dy is first, so integrate in y while keeping x fixed. Then integrate the result in x. Each integration adds 1 to the relevant exponent and divides by that new exponent.', ...terms.map(({c,p,q})=>`For this term the lower endpoints give zero. Put ${b} into the new y power and ${a} into the new x power.\n@(${iS(c)} × ${b}^${q+1} × ${a}^${p+1}|${q+1} × ${p+1}) = ${frS(fr(c*a**(p+1)*b**(q+1),(q+1)*(p+1)))}`), `Add the term results: ${frS(s)}.`], { meta: { t: 'dbl', terms, a, b } });
  });

// ---------- exact definite integrals ----------
const dint = sk('dint', 'Exact definite integrals', 'Analysis', 10.2, 12.6, ['integ'], 'Definite integrals',
  ['A definite integral is the signed area between a curve and the x-axis, between two x values. Areas below the axis count negative.', 'The method: integrate to find an antiderivative F, then work out F(top) - F(bottom).', 'Example: the integral of 2x + 1 from 0 to 3. The antiderivative is x^2 + x.', 'At the top: 3^2 + 3 = 12. At the bottom: 0. So the area is 12 - 0 = 12.', 'Example: the integral of x^2 from 0 to 2 is [x^3/3] from 0 to 2, which is 8/3 - 0 = 8/3.', 'The constant +c from indefinite integration cancels in the subtraction, so leave it out here.'], 'Give the exact value: a number or fraction when possible, or use e, ln or π if needed.',
  (t, r) => {
    const v = r.f();
    if (v < 0.22) { const a = r.i(-2, 1), b = a + r.i(1, 3), p = pickNZ(r, -3, 4), q = r.i(-4, 4), c = r.i(-5, 5);
      const F = (x: number) => fr(p * x ** 3, 3); void F;
      const val = fadd(fadd(fr(p * (b ** 3 - a ** 3), 3), fr(q * (b * b - a * a), 2)), fr(c * (b - a)));
      return fracQ(`Evaluate @int(${iS(a)}|${b}) (${iS(p)}x² ${sg(q)}${Math.abs(q)}x ${sg(c)}${Math.abs(c)}) dx.`, val, [`An antiderivative is ${iS(p)}x³/3 ${sg(q)}${Math.abs(q)}x²/2 ${sg(c)}${Math.abs(c)}x.`, `Put the upper endpoint ${b} into the antiderivative and subtract its value at the lower endpoint ${iS(a)}. The same constant would appear at both ends, so it cancels.`, `The result is ${frS(val)}.`], { meta: { t: 'poly', a, b, p, q, c } }); }
    if (v < 0.4) { const k = pickNZ(r, -3, 4); return { prompt: `Evaluate @int(0|1) e^(${signedCoef(k)}x) dx.`, kind: 'expr', ans: `(e^${k}-1)/${k}`, disp: `@(e^${iS(k)} ${MINUS} 1|${k})`.replace('@(e^-', `@(e^${MINUS}`), steps: [`An antiderivative is e^(${signedCoef(k)}x)/${iS(k)}.`, `At 1 minus at 0: (e^${iS(k)} − 1)/${iS(k)}.`], meta: { t: 'exp', k }, ...EXACT }; }
    if (v < 0.55) { const m = r.i(2, 9); return { prompt: `Evaluate @int(1|${m}) @(1|x) dx.`, kind: 'expr', ans: `ln(${m})`, disp: `ln ${m}`, steps: ['On this positive interval, an antiderivative of 1/x is ln x.', `ln ${m} − ln 1 = ln ${m}.`], meta: { t: 'ln', m }, ...EXACT }; }
    if (v < 0.7) { const k = pickNZ(r, 1, 3); return { prompt: `Evaluate @int(0|1) x e^(${signedCoef(k)}x) dx.`, kind: 'expr', ans: `((${k}-1)*e^${k}+1)/${k * k}`, disp: k === 1 ? '1' : `@(${k - 1 === 1 ? '' : k - 1}e^${k} + 1|${k * k})`, steps: ['By parts with u = x and dv = eᵏˣ dx: x eᵏˣ/k − ∫eᵏˣ/k dx.', `= [x e^(${signedCoef(k)}x)/${k} − e^(${signedCoef(k)}x)/${k * k}] from 0 to 1.`, `= ((${k} − 1)e^${k} + 1)/${k * k}${k === 1 ? ' = 1' : ''}.`], meta: { t: 'xexp', k }, ...EXACT, ...(k === 1 ? { mustMatch: undefined } : {}) }; }
    if (v < 0.82) { const a = r.i(1, 3); return { prompt: `Evaluate @int(0|${a}) 2x e^(x^2) dx.`, kind: 'expr', ans: `e^${a * a}-1`, disp: `e^${a * a} ${MINUS} 1`, steps: ['Let u = x². Then du = 2x dx.', `The integral becomes ∫ eᵘ du from 0 to ${a * a}.`, `= e^${a * a} − 1.`], meta: { t: 'subexp', a }, ...EXACT }; }
    if (v < 0.92) { const a = r.i(1, 4); return { prompt: `Evaluate @int(0|${a}) @(2x|x^2 + 1) dx.`, kind: 'expr', ans: `ln(${a * a + 1})`, disp: `ln ${a * a + 1}`, steps: ['Let u = x² + 1. Then du = 2x dx.', `The integral becomes ∫ du/u from 1 to ${a * a + 1}.`, `= ln ${a * a + 1}.`], meta: { t: 'subln', a }, ...EXACT }; }
    return { prompt: `Evaluate @int(0|π) x sin(x) dx.`, kind: 'expr', ans: 'pi', disp: 'π', steps: ['By parts with u = x, dv = sin x dx: −x cos x + ∫cos x dx.', '[−x cos x + sin x] from 0 to π = π.'], meta: { t: 'xsin' }, ...EXACT };
  });

const improper = sk('improper', 'Improper integrals', 'Analysis', 11.2, 13, ['dint', 'limits'], 'Improper integrals',
  ['An improper integral reaches to infinity, or hits a value where the function blows up. Treat the awkward end as a limit.', 'Example: the integral of 1/x^2 from 1 to infinity. Replace infinity with t: integrate to get [-1/x] from 1 to t, which is 1 - 1/t.', 'As t grows, 1/t shrinks to 0, so the integral is 1. It converges.', 'The same shape with 1/x gives ln(t) - 0, which grows forever: that one diverges.', 'A blow-up at an endpoint, like the integral of 1/sqrt(x) from 0 to 1, is handled the same way: approach the bad end and see if the values settle. This one settles to 2.'], 'Type the number if it converges, or a fraction like 3/2.',
  (t, r) => {
    const v = r.f();
    if (v < 0.4) { const p = r.i(2, 6); return fracQ(`Evaluate @int(1|∞) @(1|x^${p}) dx.`, fr(1, p - 1), [`∫ x^(−${p}) dx = x^(${1 - p})/(${1 - p}).`, `As the upper limit → ∞ the term goes to 0, leaving 1/${p - 1}.`], { meta: { t: 'pow', p } }); }
    if (v < 0.7) { const k = r.i(2, 7); return fracQ(`Evaluate @int(0|∞) e^(${MINUS}${k}x) dx.`, fr(1, k), [`An antiderivative is −e^(−${k}x)/${k}.`, `At ∞ it is 0, at 0 it is −1/${k}. The difference is 1/${k}.`], { meta: { t: 'expk', k } }); }
    const n = r.i(1, 5); let f = 1; for (let i = 2; i <= n; i++) f *= i;
    return numQ(`Evaluate @int(0|∞) x^${n} e^(${MINUS}x) dx.`, f, [`Use integration by parts with the power of x as u and the exponential as dv. Both endpoint terms vanish when the power is positive. This lowers the power by 1 and multiplies the new integral by the old power.`, `Repeat until only @int(0|∞) e^(−x) dx remains. That last integral is 1.\n${Array.from({length:n},(_,i)=>n-i).join(' × ')} × 1 = ${f}`], { meta: { t: 'gamma', n } });
  });

// ---------- ODEs ----------
const ode = sk('ode', 'Differential equations', 'Analysis', 10.6, 12.6, ['dint'], 'Separable differential equations',
  ['A differential equation links y to its derivative dy/dx. Solving it means finding the function y(x) behind it.', 'A separable one lets you split the letters: all the y parts with dy on one side, all the x parts with dx on the other, then integrate both sides.', 'Example: dy/dx = 2x with y(0) = 1. Split: dy = 2x dx. Integrate both sides: y = x^2 + c.', 'Use the starting value to pin down c: y(0) = 1 means 1 = 0 + c, so c = 1 and y = x^2 + 1.', 'A starting value like y(0) = 1 is called an initial condition: it picks one solution out of the family.', 'Example: dy/dx = y grows at its own rate, and its solution is y = A e^x (e is the number about 2.718). With y(0) = 3, A = 3, so y = 3e^x and y(1) = 3e.'], 'Type the answer as a number or in terms of e, like 3e or 2e^2.',
  (t, r) => {
    const v = r.f();
    if (v < 0.35) { const k = pickNZ(r, -3, 3), c = pickNZ(r, 1, 5); return { prompt: `y′ = ${signedCoef(k)}y with y(0) = ${c}. Find y(1).`, kind: 'expr', ans: `${c}*e^${k}`, disp: `${c}e^${iS(k)}`, steps: [`Differentiating e^(${signedCoef(k)}x) multiplies it by ${iS(k)}. That is exactly the rate rule, so try y = Ce^(${signedCoef(k)}x) and find C from the starting value.`, `y(0) = ${c} gives C = ${c}.`, `y(1) = ${c}e^${iS(k)}.`], meta: { t: 'lin', k, c }, ...EXACT }; }
    if (v < 0.6) { const a = pickNZ(r, 1, 4), c = pickNZ(r, 1, 4); return { prompt: `y′ = ${a}xy with y(0) = ${c}. Find y(1).`, kind: 'expr', ans: `${c}*e^(${a}/2)`, disp: `${c}e^(@(${a}|2))`, steps: [`Divide by y near the positive starting value. Put the y part with dy and keep the x part with dx.\n@(dy|y) = ${a}x dx`, `Integrate both sides. The left gives ln(y), and the right gives ${a}x²/2 plus a constant. Raising e to both sides removes the log. Call the resulting multiplier A.\ny = Ae^(${a}x²/2)`, `At x = 0 the exponential is 1, so A = ${c}. Now put x = 1 to answer the question.\ny(1) = ${c}e^(@(${a}|2))`], meta: { t: 'sep', a, c }, ...EXACT }; }
    if (v < 0.8) { let r1 = r.i(-3, 3), r2 = r.i(-3, 3); if (r1 === r2) r2 = r1 + 2; const b = -(r1 + r2), c = r1 * r2; const s = [r1, r2].sort((x, y) => x - y);
      return { prompt: `Find the roots of the characteristic equation of y″ ${sg(b)}${Math.abs(b)}y′ ${sg(c)}${Math.abs(c)}y = 0.`, kind: 'set', ans: s, disp: s.map(iS).join(', '), note: 'Separate the roots with commas.', steps: [`Try a solution e^(rx). Each derivative brings out a factor r. The exponential never vanishes, so divide it out and solve this quadratic.\nr² ${sg(b)}${Math.abs(b)}r ${sg(c)}${Math.abs(c)} = 0.`, `It factors as (r ${s[0] <= 0 ? '+' : MINUS} ${Math.abs(s[0])})(r ${s[1] <= 0 ? '+' : MINUS} ${Math.abs(s[1])}) = 0.`, `The roots are ${s.map(iS).join(' and ')}.`], meta: { t: 'char', b, c } }; }
    let r1 = r.i(-2, 2), r2 = r.i(-2, 2); if (r1 === r2) r2 = r1 + 1;
    const b = -(r1 + r2), c = r1 * r2;
    const prompt = `y″${b === 0 ? '' : `${sg(b)}${Math.abs(b) === 1 ? '' : Math.abs(b)}y′`}${c === 0 ? '' : `${sg(c)}${Math.abs(c) === 1 ? '' : Math.abs(c)}y`} = 0, y(0) = 1, y′(0) = 0. Find y(1).`;
    if (c === 0) {
      const nonzero = r1 || r2;
      return { prompt, kind: 'num', ans: 1, disp: '1', tol: 0, steps: [`The roots are 0 and ${iS(nonzero)}. The zero root supplies the constant part since e⁰ = 1. Write y = A + Be^(${iS(nonzero)}x).`, `At x = 0, y′(0) = ${iS(nonzero)}B = 0. Since ${iS(nonzero)} is not zero, B = 0.`, 'Then y(0) = A = 1. The solution is constant, so y(1) = 1 too.'], meta: { t: 'ode2', r1, r2 } };
    }
    return { prompt, kind: 'expr', ans: `((${r2})*e^(${r1})-(${r1})*e^(${r2}))/((${r2})-(${r1}))`, disp: `@(${iS(r2)}e^${iS(r1)} ${MINUS} ${r1 < 0 ? '(' + iS(r1) + ')' : r1}e^${iS(r2)}|${iS(r2 - r1)})`, steps: [`Roots: r = ${iS(r1)} and r = ${iS(r2)}, so y = Ae^(${iS(r1)}x) + Be^(${iS(r2)}x).`, `y(0) = 1: A + B = 1. y′(0) = 0: ${iS(r1)}A + ${iS(r2)}B = 0.`, `Solving: A = ${iS(r2)}/${iS(r2 - r1)}, B = ${iS(-r1)}/${iS(r2 - r1)}. Then y(1) = Ae^${iS(r1)} + Be^${iS(r2)}.`], meta: { t: 'ode2', r1, r2 }, ...EXACT };
  });

// ---------- Fourier / Laplace / residues ----------
const laplace = sk('laplace', 'Laplace transforms', 'Analysis', 12.4, 14.4, ['improper'], 'Laplace transforms',
  ['The Laplace transform rewrites a function f(t) as a new function F(s). It turns calculus problems into algebra, which is why engineers use it.', 'The transforms worth memorising: 1 becomes 1/s; t becomes 1/s^2; t^n becomes n!/s^(n+1); e^(at) becomes 1/(s - a).', 'Example: the Laplace transform of t^2 is 2!/s^3 = 2/s^3. At s = 2 its value is 2/8 = 1/4.', 'Linearity means you can split sums and pull out constants: the transform of 3t + 2 is 3/s^2 + 2/s.', 'Example: the transform of e^(3t) is 1/(s - 3).'], 'Enter the value at the given s as a number or simplified fraction.',
  (t, r) => {
    const n = r.i(1, 4), s = r.i(2, 5); let f = 1; for (let i = 2; i <= n; i++) f *= i;
    if (r.f() < 0.5) return fracQ(`Find L{t^${n}} at s = ${s}, where L{f}(s) = @int(0|∞) f(t)e^(${MINUS}st) dt.`, fr(f, s ** (n + 1)), [`For the transform, integrate t^${n} times e^(−${s}t) from zero to infinity. Each integration by parts lowers the power by one and gives a factor of the old power divided by ${s}. The final exponential integral gives one more factor of 1/${s}.`, `Multiply those factors.\n@(${n}!|${s}^${n+1}) = @(${f}|${s**(n+1)}) = ${frS(fr(f,s**(n+1)))}`], { meta: { t: 'tn', n, s } });
    const a = r.i(-2, 1), s2 = s + 2; return fracQ(`Find L{${a === 0 ? '1' : `e^(${signedCoef(a)}t)`}} at s = ${s2}, where L{f}(s) = @int(0|∞) f(t)e^(${MINUS}st) dt.`.replace('e^(t)', 'e^t'), fr(1, s2 - a), [`Multiply the two exponentials by adding their exponents. The integrand becomes e^(−${s2-a}t).`, `An antiderivative is −e^(−${s2-a}t)/${s2-a}. Its value tends to zero at infinity and at zero it is −1/${s2-a}. Subtract those endpoint values.\n0 − (−@(1|${s2-a})) = ${frS(fr(1,s2-a))}`], { meta: { t: 'eat', a, s: s2 } });
  });

const fourier = sk('fourier', 'Fourier coefficients', 'Analysis', 13, 15, ['dint', 'improper'], 'Fourier coefficients',
  ['A Fourier series rebuilds a repeating function as a sum of sines and cosines. The coefficients a_n and b_n measure how much of each wave is in the mix.', 'On the interval -π to π, the formulas are a_n = (1/π) × the integral of f(x) cos(nx) dx, and b_n the same with sin(nx).', 'A shortcut: an even function (mirror image about the vertical axis, like x^2) has all b_n = 0. An odd function (like x) has all a_n = 0, including a_0.', 'Example: f(x) = x on -π to π is odd, so every a_n is 0, and b_1 works out to 2.', 'The constant term is a_0/2, the average value of the function over the interval. The coefficient a_0 itself is twice that average.'], 'Type the coefficient asked for, as a number or fraction.',
  (t, r) => { const n = r.i(1, 7); const c = fr(2 * (n % 2 === 1 ? 1 : -1), n); return fracQ(`The Fourier series of f(x) = x on (−π, π) is a₀/2 + Σ(aₙcos(nx) + bₙsin(nx)). Find b_${n}.`, c, [`Find the sine coefficient of frequency ${n}. Multiply the function by that sine wave, integrate over the full period, and divide by π.\nb_${n} = @(1|π) @int(−π|π) x sin(${n}x) dx`, `Take u = x and v = −cos(${n}x)/${n}. The antiderivative is −x cos(${n}x)/${n} + sin(${n}x)/${n ** 2}.`, `At both endpoints sin(${n}π) = sin(−${n}π) = 0 and cos(${n}π) = cos(−${n}π) = ${n % 2 === 1 ? '−1' : '1'}.`, `Only the first term of the antiderivative survives. The endpoints are opposites, so subtracting the lower one doubles the upper one. Divide by π to get the sine coefficient.\nb_${n} = ${n%2 ? '' : '−'}@(2π|${n}π) = ${frS(c)}`], { meta: { t: 'fourier', n } }); });

const residue = sk('residue', 'Residues', 'Analysis', 13.2, 15.2, ['limits'], 'Residues of a pole',
  ['A pole is a point where a function blows up like a negative power, for example z = 1 in 1/(z - 1). The residue is the coefficient multiplying 1/(z - 1) in a local expansion around 1.', 'For a simple pole at z = a (one factor of (z - a) in the denominator), the residue is the limit of (z - a) × f(z) as z approaches a: multiply out the bad factor and substitute.', 'Example: the residue of 3/(z - 2) at z = 2. Multiply by (z - 2): just 3. So the residue is 3.', 'Example: the residue of (z + 1)/(z - 1) at z = 1. Multiply by (z - 1) and substitute z = 1: (1 + 1) = 2.', 'Example: e^z/(z - 2) at z = 2 gives e^2.', 'For a positively oriented simple closed loop, the residue theorem gives the contour integral as 2πi times the sum of residues at isolated poles inside, provided the function is analytic elsewhere on and within the loop.'], 'Enter the residue as a whole number or a simplified fraction.',
  (t, r) => {
    let a = r.i(-3, 3), b = r.i(-3, 3); if (a === b) b = a + 2;
    const p0 = r.i(-3, 4), p1 = r.i(-2, 3), p2 = r.i(0, 2); const P = (z: number) => p0 + p1 * z + p2 * z * z;
    const val = fr(P(a), a - b);
    const num = [p2 ? `${coef(p2)}z²` : '', p1 ? `${p2 ? sg(p1) : (p1 < 0 ? MINUS : '')}${coef(p1)}z` : '', p0 ? `${p2 || p1 ? sg(p0) : (p0 < 0 ? MINUS : '')}${Math.abs(p0)}` : ''].join('') || '0';
    const fac = (c: number) => `(z ${c <= 0 ? '+' : MINUS} ${Math.abs(c)})`;
    return fracQ(`Find the residue of f(z) = @(${num}|${a === 0 ? 'z' : fac(a)}${b === 0 ? 'z' : fac(b)}) at z = ${iS(a)}.`, val, [`Multiply by ${a === 0 ? 'z' : fac(a)} to cancel that factor, then set z = ${iS(a)}.`, `With that factor gone, put ${iS(a)} into the top and the remaining bottom. The top is ${iS(P(a))} and the bottom is ${iS(a-b)}.\n@(${iS(P(a))}|${iS(a-b)}) = ${frS(val)}`, `Residue = ${frS(val)}.${P(a) === 0 ? ' The factor cancels completely, so the point is removable.' : ''}`], { meta: { t: 'residue', a, b, p: [p0, p1, p2] } });
  });

// ---------- complex numbers ----------
const cmul = (a: number[], b: number[]) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cplx = sk('cplx', 'Complex numbers', 'Analysis', 10, 11.8, ['quad'], 'Complex numbers',
  ['A complex number is written a + bi, where i is the square root of -1 (so i^2 = -1) and a and b are ordinary numbers.', 'Add and subtract by combining matching parts: (2 + 3i) + (1 - i) = 3 + 2i.', 'Multiply out like brackets, then replace i^2 with -1: (2 + i)(1 + 3i) = 2 + 6i + i + 3i^2 = 2 + 7i - 3 = -1 + 7i.', 'The modulus |a + bi| is its distance from the origin: sqrt(a^2 + b^2). So |3 + 4i| = 5.', 'The conjugate of a + bi is a - bi, and multiplying a complex number by its conjugate gives its modulus squared: (3 + 4i)(3 - 4i) = 25.', 'To divide, multiply top and bottom by the conjugate of the bottom.'], 'For a complex result enter the real part first, then the imaginary coefficient without i. For a modulus enter one number.',
  (t, r) => {
    const v = r.f(); const z = [pickNZ(r, -5, 6), pickNZ(r, -5, 6)], w = [pickNZ(r, -4, 5), pickNZ(r, -4, 5)];
    const zs = (c: number[]) => `${iS(c[0])} ${c[1] < 0 ? MINUS : '+'} ${Math.abs(c[1]) === 1 ? '' : Math.abs(c[1])}i`;
    const ans = (c: number[]) => ({ kind: 'complex' as const, ans: c, disp: `${iS(c[0])} ${c[1] < 0 ? MINUS : '+'} ${Math.abs(c[1])}i`, note: 'Enter the real part, then the imaginary part.' });
    if (v < 0.35) { const p = cmul(z, w); return { prompt: `Find (${zs(z)})(${zs(w)}).`, ...ans(p), steps: [`Real part: (${iS(z[0])})(${iS(w[0])}) − (${iS(z[1])})(${iS(w[1])}) = ${iS(p[0])}.`, `Imaginary part: (${iS(z[0])})(${iS(w[1])}) + (${iS(z[1])})(${iS(w[0])}) = ${iS(p[1])}.`], meta: { t: 'cmul', z, w } }; }
    if (v < 0.6) { const trip = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25]]); const sa = r.pick([1, -1]), sb = r.pick([1, -1]); return numQ(`Find the modulus of ${iS(sa * trip[0])} ${sb < 0 ? MINUS : '+'} ${trip[1]}i.`, trip[2], [`|a + bi| = √(a² + b²) = √(${trip[0] ** 2} + ${trip[1] ** 2}).`, `= √${trip[2] ** 2} = ${trip[2]}.`], { meta: { t: 'cmod', a: sa * trip[0], b: sb * trip[1], m: trip[2] } }); }
    if (v < 0.8) { const n = r.i(2, 6); let p = [1, 0]; for (let i = 0; i < n; i++) p = cmul(p, [1, 1]); return { prompt: `Find (1 + i)^${n}.`, ...ans(p), steps: ['(1 + i)² = 2i.', `Each pair of factors 1 + i makes 2i. There are ${Math.floor(n/2)} pairs${n%2 ? ' and one extra factor' : ''}. Multiply those and use i² = −1 whenever two i factors meet.`, `(1 + i)^${n} = ${p[0]} ${p[1] < 0 ? MINUS : '+'} ${Math.abs(p[1])}i.`], meta: { t: 'cpow', n } }; }
    const D = w[0] * w[0] + w[1] * w[1]; if (D === 0) return { prompt: `Find (${zs(z)})(${zs([1, 2])}).`, ...ans(cmul(z, [1, 2])), steps: ['Expand.'], meta: { t: 'cmul', z, w: [1, 2] } };
    const num = cmul(z, [w[0], -w[1]]); const re = fr(num[0], D), im = fr(num[1], D);
    return { prompt: `Find @(${zs(z)}|${zs(w)}) in the form a + bi.`, kind: 'complex', ans: [frVal(re), frVal(im)], disp: `${frS(re)} ${im.n < 0 ? MINUS : '+'} ${frS(fr(Math.abs(im.n), im.d))}i`, note: 'Enter a and b as integers or fractions.', steps: [`Multiply top and bottom by the conjugate ${zs([w[0], -w[1]])}.`, `The conjugate flips the sign of the imaginary part. The imaginary terms on the bottom cancel, and i² is −1.\n(${iS(w[0])})² + (${iS(w[1])})² = ${D}`, `Top: ${iS(num[0])} ${num[1] < 0 ? MINUS : '+'} ${Math.abs(num[1])}i. Divide by ${D}.`], meta: { t: 'cdiv', z, w } };
  });

const cargument = sk('carg', 'Argument of a complex number', 'Analysis', 10.8, 12.4, ['cplx', 'trigv'], 'Argument of a complex number',
  ['A complex number a + bi sits at the point (a, b) in the plane. Its modulus is its distance from 0; its argument is the angle the line from 0 makes with the positive x-axis, measured in radians (π radians = 180°).', 'The argument comes from the tangent: angle = tan^-1(b/a), with care for which quarter of the plane the point is in.', 'The arguments of special points: a positive real like 5 has argument 0; a negative real like -3 has argument π; a positive imaginary like 4i has argument π/2; -2i has -π/2.', 'Example: the argument of 1 + i. The point is (1, 1), at 45°, so the argument is π/4.', 'Example: the argument of -1 + i. The point is at 135°, so the argument is 3π/4.'], 'Type the answer as a multiple of π, like pi/4 or 3pi/4.',
  (t, r) => {
    const s = [[1, 1], [-1, 1], [-1, -1], [1, -1]][r.i(0, 3)]; const n = t < 0.4 ? 1 : r.i(2, 7);
    let eighths = 0; const base = Math.round(Math.atan2(s[1], s[0]) / (Math.PI / 4)); eighths = base * n; eighths = ((eighths + 3) % 8 + 8) % 8 - 3; if (eighths <= -4) eighths += 8; if (eighths === -4) eighths = 4;
    // eighths is angle in units of pi/4, in (-4, 4]
    const ans = fr(eighths, 4); const w = `(${iS(s[0])} ${s[1] < 0 ? MINUS : '+'} i)`;
    return { prompt: `Find the argument of ${n === 1 ? w.slice(1, -1) : `${w}^${n}`}, in the range −π < θ ≤ π.`, kind: 'expr', ans: `${eighths}*pi/4`, disp: ans.n === 0 ? '0' : ans.d === 1 ? 'π' : (ans.n < 0 ? MINUS : '') + `@(${Math.abs(ans.n) === 1 ? '' : Math.abs(ans.n)}π|${ans.d})`, note: 'Give the exact value, using π.', useE: true, pad: 'calc', mustMatch: /pi|^0$/, mustMsg: 'Give the exact value using π, or 0 when the argument is zero.', steps: [`arg(${iS(s[0])} ${s[1] < 0 ? MINUS : '+'} i) = ${iS(base)}π/4.`, `Multiply the argument by ${n}: ${iS(base * n)}π/4.`, `A full turn is 2π, or 8 lots of π/4. Add or subtract full turns until the angle is greater than −π and at most π.\nθ = ${eighths===0 ? '0' : eighths===4 ? 'π' : `${iS(eighths)}π/4`}`], meta: { t: 'carg', s, n } };
  });

export const skillsAN: Skill[] = [partial, limits, series, cplx, cargument, dint, dbl, taylor, ode, convint, improper, laplace, fourier, residue];
void iS;
