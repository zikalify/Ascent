import { Q, Rng, Skill } from './types';
import { Fr, fr, fadd, fmulF, fdivF, frS, frVal, iS, MINUS, numQ, fracQ, pickNZ } from './t2';

type Gen = (t: number, r: Rng) => Q;
const sk = (id: string, name: string, topic: string, lo: number, hi: number, pre: string[], title: string, steps: string[], tip: string, gen: Gen): Skill => ({ id, name, topic, lo, hi, pre, guide: { title, steps, tip }, gen });
const sg = (n: number, first = false) => first ? (n < 0 ? MINUS : '') : (n < 0 ? ` ${MINUS} ` : ' + ');
const coef = (n: number) => Math.abs(n) === 1 ? '' : String(Math.abs(n));
const EXACT = { useE: true, pad: 'calc' as const, mustMatch: /[e]|ln|pi|sqrt/, mustMsg: 'Give the exact value, not a decimal.' };

// ---------- limits ----------
const limits = sk('limits', 'Limits', 'Analysis', 10.2, 12.4, ['diff'], 'Evaluating limits',
  ['If direct substitution gives 0/0, factor or use a standard limit.', 'Standard limits: sin(x)/x → 1, (1 − cos x)/x² → 1/2, (eˣ − 1)/x → 1 as x → 0.', 'As x → ∞, divide top and bottom by the highest power. (1 + k/x)ˣ → eᵏ.'], 'L’Hôpital: if 0/0 or ∞/∞, differentiate top and bottom separately.',
  (t, r) => {
    const v = r.f();
    if (t < 0.3 || v < 0.2) { const a = pickNZ(r, -4, 4); return numQ(`Evaluate @lim(x→${iS(a)}) @(x^2 ${MINUS} ${a * a}|x ${a < 0 ? '+' : MINUS} ${Math.abs(a)}).`, 2 * a, [`Factor: x² − ${a * a} = (x − ${iS(a)})(x + ${iS(a)}).`.replace('− -', '+ '), `Cancel (x ${a < 0 ? '+' : MINUS} ${Math.abs(a)}): the limit of x + ${iS(a)} is ${iS(2 * a)}.`], { meta: { t: 'diffsq', a } }); }
    if (t < 0.5 || v < 0.4) { const k = pickNZ(r, -5, 6); return numQ(`Evaluate @lim(x→0) @(sin(${coef(k)}x)|x).`, k, [`Write it as ${iS(k)} × sin(${coef(k)}x)/(${coef(k)}x).`, `sin(u)/u → 1 as u → 0.`, `The limit is ${iS(k)}.`], { meta: { t: 'sinx', k } }); }
    if (t < 0.65 || v < 0.55) { const k = pickNZ(r, 1, 5); return fracQ(`Evaluate @lim(x→0) @(1 ${MINUS} cos(${coef(k)}x)|x^2).`, fr(k * k, 2), ['Use 1 − cos u ≈ u²/2 for small u.', `So (1 − cos(${k}x))/x² → ${k}²/2.`], { meta: { t: 'cos', k } }); }
    if (t < 0.8 || v < 0.7) { const n = r.i(3, 5), a = r.i(1, 3); return numQ(`Evaluate @lim(x→${a}) @(x^${n} ${MINUS} ${a ** n}|x ${MINUS} ${a}).`, n * a ** (n - 1), [`This is the derivative of xⁿ at x = ${a}.`, `d/dx of x^${n} is ${n}x^${n - 1}.`, `${n}(${a})^${n - 1} = ${n * a ** (n - 1)}.`], { meta: { t: 'poly', n, a } }); }
    if (v < 0.85) { const a = r.i(2, 6), b = r.i(1, 5), c = r.i(2, 5), d = r.i(-4, 4); return fracQ(`Evaluate @lim(x→∞) @(${a}x^2 + ${b}x|${c}x^2 ${d < 0 ? MINUS : '+'} ${Math.abs(d) + 1}).`, fr(a, c), ['Divide top and bottom by x².', `The terms with x in the denominator go to 0, leaving ${a}/${c}.`], { meta: { t: 'ratinf', a, b, c, d: d } }); }
    if (v < 0.93) { const k = pickNZ(r, -3, 4); return { prompt: `Evaluate @lim(x→∞) (1 ${k < 0 ? MINUS : '+'} @(${Math.abs(k)}|x))^x.`, kind: 'expr', ans: `e^${k}`, disp: `e^${iS(k)}`, steps: ['This is the standard limit (1 + k/x)^x → e^k.', `Here k = ${iS(k)}.`], meta: { t: 'einf', k }, ...EXACT }; }
    return fracQ(`Evaluate @lim(x→0) @(e^x ${MINUS} 1 ${MINUS} x|x^2).`, fr(1, 2), ['The numerator is 0 at x = 0, and so is x², so use L’Hôpital.', 'Differentiate: (eˣ − 1)/(2x), still 0/0. Again: eˣ/2 → 1/2.'], { meta: { t: 'lhop' } });
  });

// ---------- series ----------
const series = sk('series', 'Sums of infinite series', 'Analysis', 10.4, 12.2, ['seq'], 'Summing series',
  ['Geometric series: a + ar + ar² + ... = a/(1 − r) when |r| < 1.', 'Telescoping: write 1/(n(n+k)) = (1/k)(1/n − 1/(n+k)) and cancel.', 'Σ n rⁿ = r/(1 − r)² for |r| < 1.'], 'Check |r| < 1 before using the geometric formula.',
  (t, r) => {
    const v = r.f();
    if (v < 0.4) { const p = r.i(1, 4), q = p + r.i(1, 5); const a = r.i(1, 7); const neg = r.f() < 0.4; const rr = fr(neg ? -p : p, q); const s = fmulF(fr(a), fdivF(fr(1), fr(q - (neg ? -p : p), q)));
      return fracQ(`Find @sum(n=0|∞) ${a}(${neg ? MINUS : ''}@(${p}|${q}))^n.`, s, [`This is geometric with first term ${a} and ratio ${frS(rr)}.`, `|r| < 1, so the sum is a/(1 − r).`, `${a} ÷ (1 − (${frS(rr)})) = ${frS(s)}.`], { meta: { t: 'geo', a, r: [neg ? -p : p, q] } }); }
    if (v < 0.7) { const k = r.i(1, 3); let s = fr(0); for (let i = 1; i <= k; i++) s = fadd(s, fr(1, i)); s = fmulF(s, fr(1, k));
      return fracQ(`Find @sum(n=1|∞) @(1|n(n + ${k})).`, s, [`1/(n(n+${k})) = (1/${k})(1/n − 1/(n+${k})).`, `The sum telescopes, leaving (1/${k})(1 + 1/2 + ... + 1/${k}).`, `= ${frS(s)}.`], { meta: { t: 'tele', k } }); }
    const q = r.i(2, 5); const s = fr(q, (q - 1) * (q - 1));
    return fracQ(`Find @sum(n=1|∞) @(n|${q}^n).`, s, [`Σ n rⁿ = r/(1 − r)² with r = 1/${q}.`, `(1/${q}) ÷ (1 − 1/${q})² = ${frS(s)}.`], { meta: { t: 'nrn', q } });
  });

const convint = sk('convint', 'Interval of convergence', 'Analysis', 11, 13, ['series'], 'Power series: radius and endpoints',
  ['Ratio test: find R from |aₙ₊₁/aₙ| → 1/R. The series converges for |x − a| < R.', 'Then test each endpoint separately.', 'Σ1/n diverges, Σ1/n² converges, and an alternating Σ(−1)ⁿ/n converges.'], 'Round: endpoint excluded. Square: included.',
  (t, r) => {
    const a = r.i(-2, 3), b = r.i(1, 4), p = r.pick([0, 1, 1, 2]), alt = p === 1 && r.f() < 0.5;
    const lo = a - b, hi = a + b;
    let lc = false, hc = false;
    if (p === 0) { lc = false; hc = false; } else if (p === 1) { if (alt) { lc = false; hc = true; } else { lc = true; hc = false; } } else { lc = true; hc = true; }
    const xa = a === 0 ? 'x' : `(x ${a < 0 ? '+' : MINUS} ${Math.abs(a)})`;
    const num = `${alt ? '(−1)^n' : ''}${xa}^n`, den = `${p === 0 ? '' : p === 1 ? 'n' : 'n^2'}${p === 0 ? '' : ' '}${b}^n`.trim();
    const start = p === 0 ? 0 : 1;
    const br = (l: boolean, h: boolean) => `${l ? '[' : '('}${iS(lo)}, ${iS(hi)}${h ? ']' : ')'}`;
    return { prompt: `Find the interval of convergence of @sum(n=${start}|∞) @(${num}|${den}).`, kind: 'interval', ans: { lo, hi, lc, hc }, disp: br(lc, hc), note: 'Tap a round or square end to switch between excluded and included.', steps: [`The ratio test gives R = ${b}, so it converges for ${iS(a - b)} < x < ${iS(a + b)}.`, `At x = ${iS(lo)}: ${hc === lc && p !== 1 ? (p === 0 ? 'the terms do not go to 0, so it diverges.' : 'it converges absolutely like Σ1/n².') : (lc ? (alt ? 'the series is Σ1/n, which diverges.' : 'the series is alternating Σ(−1)ⁿ/n, which converges.') : (p === 0 ? 'the terms do not go to 0, so it diverges.' : 'the series is Σ1/n, which diverges.'))}`, `At x = ${iS(hi)}: ${hc ? (p === 2 ? 'converges like Σ1/n².' : 'the series is alternating, so it converges.') : (p === 0 ? 'the terms do not go to 0, so it diverges.' : 'the series is Σ1/n, which diverges.')}`, `Interval: ${br(lc, hc)}.`], meta: { t: 'convint', a, b, p, alt } };
  });

// ---------- Taylor ----------
const taylor = sk('taylor', 'Taylor series coefficients', 'Analysis', 11, 13, ['diff', 'series'], 'Reading off a Taylor coefficient',
  ['Start from a known series: eˣ = Σ xⁿ/n!, 1/(1 − x) = Σ xⁿ, ln(1 + x) = Σ (−1)ⁿ⁺¹ xⁿ/n, sin x and cos x.', 'Replace x by ax in the series.', 'Read off the coefficient of xᵏ.'], 'The coefficient of xᵏ in f is f⁽ᵏ⁾(0)/k!.',
  (t, r) => {
    const v = r.f(); const a = pickNZ(r, -3, 3);
    const fact = (n: number): number => n <= 1 ? 1 : n * fact(n - 1);
    if (v < 0.25) { const k = r.i(2, 5); return fracQ(`Find the coefficient of x^${k} in the Taylor series of e^(${coef(a)}x) about x = 0.`, fr(a ** k, fact(k)), [`eˣ = Σ xⁿ/n!, so e^(${coef(a)}x) = Σ (${iS(a)})ⁿ xⁿ/n!.`, `For n = ${k}: (${iS(a)})^${k}/${k}! = ${frS(fr(a ** k, fact(k)))}.`], { meta: { t: 'exp', a, k } }); }
    if (v < 0.45) { const k = r.i(2, 6); return fracQ(`Find the coefficient of x^${k} in the Taylor series of @(1|1 ${MINUS} ${coef(a)}x) about x = 0.`, fr(a ** k), [`1/(1 − u) = Σ uⁿ with u = ${coef(a)}x.`, `The coefficient of x^${k} is (${iS(a)})^${k} = ${iS(a ** k)}.`], { meta: { t: 'geo', a, k } }); }
    if (v < 0.65) { const k = r.i(2, 6); const c = (k % 2 === 1 ? 1 : -1) * a ** k; return fracQ(`Find the coefficient of x^${k} in the Taylor series of ln(1 + ${coef(a)}x) about x = 0.`, fr(c, k), ['ln(1 + u) = Σ (−1)ⁿ⁺¹ uⁿ/n.', `With u = ${coef(a)}x and n = ${k}: (−1)^${k + 1}(${iS(a)})^${k}/${k} = ${frS(fr(c, k))}.`], { meta: { t: 'ln', a, k } }); }
    if (v < 0.85) { const k = r.pick([1, 3, 5]), cos = false; void cos; const c = ((k - 1) / 2 % 2 === 0 ? 1 : -1) * a ** k; return fracQ(`Find the coefficient of x^${k} in the Taylor series of sin(${coef(a)}x) about x = 0.`, fr(c, fact(k)), ['sin u = u − u³/3! + u⁵/5! − ...', `Replace u by ${coef(a)}x and read off x^${k}: ${frS(fr(c, fact(k)))}.`], { meta: { t: 'sin', a, k } }); }
    const m = r.pick([[1, 2], [-1, 2], [-1, 1], [-2, 1], [1, 3]]); const k = r.i(2, 4);
    let c = fr(1); for (let i = 1; i <= k; i++) c = fmulF(c, fr((m[0] - (i - 1) * m[1]), m[1] * i));
    return fracQ(`Find the coefficient of x^${k} in the Taylor series of (1 + x)^(@(${m[0] < 0 ? MINUS : ''}${Math.abs(m[0])}|${m[1]})) about x = 0.`, c, ['The binomial series: (1 + x)^m = Σ C(m, n) xⁿ with C(m, n) = m(m−1)...(m−n+1)/n!.', `With m = ${frS(fr(m[0], m[1]))} and n = ${k} this is ${frS(c)}.`], { meta: { t: 'binom', m, k } });
  });

// ---------- multivariable ----------
const partial = sk('partial', 'Partial derivatives', 'Analysis', 10.2, 11.8, ['diff'], 'Partial derivatives',
  ['To find f_x treat y as a constant and differentiate with respect to x.', 'For the mixed partial f_xy, differentiate with respect to x, then y.', 'Substitute the point at the end.'], 'The order of mixed partials does not matter for these functions.',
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
    return numQ(`Let f(x, y) = ${show}. Find ${sym} at (${iS(x0)}, ${iS(y0)}).`, d(x0, y0), [`Differentiate each term, treating ${kind === 'x' ? 'y' : kind === 'y' ? 'x' : 'the other variable'} as constant where needed.`, `Substitute x = ${iS(x0)}, y = ${iS(y0)}.`, `The value is ${iS(d(x0, y0))}.`], { meta: { t: 'partial', terms, kind, x0, y0 } });
  });

const dbl = sk('dblint', 'Double integrals', 'Analysis', 11, 12.8, ['integ', 'partial'], 'Double integrals over a rectangle',
  ['Integrate the inner variable first, treating the other as a constant.', 'Then integrate the result over the outer variable.', 'For a product like xᵖyᵠ over [0, a] × [0, b]: aᵖ⁺¹bᵠ⁺¹ / ((p+1)(q+1)).'], 'For a rectangle, the integral of a sum is the sum of the integrals.',
  (t, r) => {
    const n = t < 0.5 ? 1 : 2; const a = r.i(1, 3), b = r.i(1, 3);
    const terms = Array.from({ length: n }, () => ({ c: pickNZ(r, -3, 5), p: r.i(0, 2), q: r.i(0, 2) }));
    let s = fr(0); for (const tm of terms) s = fadd(s, fr(tm.c * a ** (tm.p + 1) * b ** (tm.q + 1), (tm.p + 1) * (tm.q + 1)));
    const show = terms.map((tm, i) => `${sg(tm.c, i === 0)}${Math.abs(tm.c) === 1 && (tm.p || tm.q) ? '' : Math.abs(tm.c)}${tm.p ? 'x' + (tm.p > 1 ? '^' + tm.p : '') : ''}${tm.q ? 'y' + (tm.q > 1 ? '^' + tm.q : '') : ''}`).join('');
    return fracQ(`Evaluate @int(0|${a}) @int(0|${b}) (${show}) dy dx.`, s, ['Integrate each term: ∫₀ᵃ ∫₀ᵇ cxᵖyᵠ dy dx = c aᵖ⁺¹ bᵠ⁺¹/((p+1)(q+1)).', `Add the results: ${frS(s)}.`], { meta: { t: 'dbl', terms, a, b } });
  });

// ---------- exact definite integrals ----------
const dint = sk('dint', 'Exact definite integrals', 'Analysis', 10.2, 12.6, ['integ'], 'Definite integrals with exact answers',
  ['Find an antiderivative F, then evaluate F(upper) − F(lower).', 'Standard ones: ∫eᵏˣ dx = eᵏˣ/k, ∫dx/x = ln x, ∫sin, ∫cos.', 'By parts: ∫u dv = uv − ∫v du. Substitution: let u be the inner function.'], 'Leave answers exact: use e, π and ln, not decimals.',
  (t, r) => {
    const v = r.f();
    if (v < 0.22) { const a = r.i(-2, 1), b = a + r.i(1, 3), p = pickNZ(r, -3, 4), q = r.i(-4, 4), c = r.i(-5, 5);
      const F = (x: number) => fr(p * x ** 3, 3); void F;
      const val = fadd(fadd(fr(p * (b ** 3 - a ** 3), 3), fr(q * (b * b - a * a), 2)), fr(c * (b - a)));
      return fracQ(`Evaluate @int(${iS(a)}|${b}) (${iS(p)}x² ${sg(q)}${Math.abs(q)}x ${sg(c)}${Math.abs(c)}) dx.`, val, [`An antiderivative is ${iS(p)}x³/3 ${sg(q)}${Math.abs(q)}x²/2 ${sg(c)}${Math.abs(c)}x.`, `Evaluate at ${b} and subtract the value at ${iS(a)}.`, `The result is ${frS(val)}.`], { meta: { t: 'poly', a, b, p, q, c } }); }
    if (v < 0.4) { const k = pickNZ(r, -3, 4); if (k === 1) return numQ('Evaluate @int(0|1) e^x dx.', 0, [], { meta: { t: 'trap' } }); return { prompt: `Evaluate @int(0|1) e^(${coef(k)}x) dx.`, kind: 'expr', ans: `(e^${k}-1)/${k}`, disp: `@(e^${iS(k)} ${MINUS} 1|${k})`.replace('@(e^-', `@(e^${MINUS}`), steps: [`An antiderivative is e^(${coef(k)}x)/${iS(k)}.`, `At 1 minus at 0: (e^${iS(k)} − 1)/${iS(k)}.`], meta: { t: 'exp', k }, ...EXACT }; }
    if (v < 0.55) { const m = r.i(2, 9); return { prompt: `Evaluate @int(1|${m}) @(1|x) dx.`, kind: 'expr', ans: `ln(${m})`, disp: `ln ${m}`, steps: ['An antiderivative of 1/x is ln x.', `ln ${m} − ln 1 = ln ${m}.`], meta: { t: 'ln', m }, ...EXACT }; }
    if (v < 0.7) { const k = pickNZ(r, 1, 3); return { prompt: `Evaluate @int(0|1) x e^(${coef(k)}x) dx.`, kind: 'expr', ans: `((${k}-1)*e^${k}+1)/${k * k}`, disp: `@((${k - 1 === 0 ? '' : (k - 1) + ''}${k - 1 === 0 ? '0' : 'e^' + k} + 1|${k * k})`.replace(/^@\(\(0 \+ 1\|/, '@(1|').replace('(0 + 1', '1'), steps: ['By parts with u = x and dv = eᵏˣ dx: x eᵏˣ/k − ∫eᵏˣ/k dx.', `= [x e^(${coef(k)}x)/${k} − e^(${coef(k)}x)/${k * k}] from 0 to 1.`, `= ((${k} − 1)e^${k} + 1)/${k * k}.`], meta: { t: 'xexp', k }, ...EXACT }; }
    if (v < 0.82) { const a = r.i(1, 3); return { prompt: `Evaluate @int(0|${a}) 2x e^(x^2) dx.`, kind: 'expr', ans: `e^${a * a}-1`, disp: `e^${a * a} ${MINUS} 1`, steps: ['Let u = x². Then du = 2x dx.', `The integral becomes ∫ eᵘ du from 0 to ${a * a}.`, `= e^${a * a} − 1.`], meta: { t: 'subexp', a }, ...EXACT }; }
    if (v < 0.92) { const a = r.i(1, 4); return { prompt: `Evaluate @int(0|${a}) @(2x|x^2 + 1) dx.`, kind: 'expr', ans: `ln(${a * a + 1})`, disp: `ln ${a * a + 1}`, steps: ['Let u = x² + 1. Then du = 2x dx.', `The integral becomes ∫ du/u from 1 to ${a * a + 1}.`, `= ln ${a * a + 1}.`], meta: { t: 'subln', a }, ...EXACT }; }
    return { prompt: `Evaluate @int(0|π) x sin(x) dx.`, kind: 'expr', ans: 'pi', disp: 'π', steps: ['By parts with u = x, dv = sin x dx: −x cos x + ∫cos x dx.', '[−x cos x + sin x] from 0 to π = π.'], meta: { t: 'xsin' }, ...EXACT };
  });

const improper = sk('improper', 'Improper integrals', 'Analysis', 11.2, 13, ['dint', 'limits'], 'Integrals out to infinity',
  ['Replace ∞ by a limit: ∫ from a to ∞ = lim as b → ∞ of ∫ from a to b.', '∫ from 1 to ∞ of x⁻ᵖ dx = 1/(p − 1) when p > 1.', '∫ from 0 to ∞ of e⁻ᵏˣ dx = 1/k. ∫ from 0 to ∞ of xⁿ e⁻ˣ dx = n!.'], 'If the limit is infinite the integral diverges. All of these converge.',
  (t, r) => {
    const v = r.f();
    if (v < 0.4) { const p = r.i(2, 6); return fracQ(`Evaluate @int(1|∞) @(1|x^${p}) dx.`, fr(1, p - 1), [`∫ x^(−${p}) dx = x^(${1 - p})/(${1 - p}).`, `As the upper limit → ∞ the term goes to 0, leaving 1/${p - 1}.`], { meta: { t: 'pow', p } }); }
    if (v < 0.7) { const k = r.i(2, 7); return fracQ(`Evaluate @int(0|∞) e^(${MINUS}${k}x) dx.`, fr(1, k), [`An antiderivative is −e^(−${k}x)/${k}.`, `At ∞ it is 0, at 0 it is −1/${k}. The difference is 1/${k}.`], { meta: { t: 'expk', k } }); }
    const n = r.i(1, 5); let f = 1; for (let i = 2; i <= n; i++) f *= i;
    return numQ(`Evaluate @int(0|∞) x^${n} e^(${MINUS}x) dx.`, f, [`This is the Gamma integral: ∫ xⁿ e⁻ˣ dx = n! with n = ${n}.`, `${n}! = ${f}.`], { meta: { t: 'gamma', n } });
  });

// ---------- ODEs ----------
const ode = sk('ode', 'Differential equations', 'Analysis', 10.6, 12.6, ['dint'], 'Solving differential equations',
  ['Separable: move all y to one side, all x to the other, and integrate both.', 'y′ = ky has solution y = Ce^(kx).', 'Second order y″ + by′ + cy = 0: solve r² + br + c = 0 and use e^(r₁x), e^(r₂x).'], 'Use the starting value to find the constant.',
  (t, r) => {
    const v = r.f();
    if (v < 0.35) { const k = pickNZ(r, -3, 3), c = pickNZ(r, 1, 5); return { prompt: `y′ = ${coef(k)}y with y(0) = ${c}. Find y(1).`, kind: 'expr', ans: `${c}*e^${k}`, disp: `${c}e^${iS(k)}`, steps: [`The solution is y = Ce^(${coef(k)}x).`, `y(0) = ${c} gives C = ${c}.`, `y(1) = ${c}e^${iS(k)}.`], meta: { t: 'lin', k, c }, ...EXACT }; }
    if (v < 0.6) { const a = pickNZ(r, 1, 4), c = pickNZ(r, 1, 4); return { prompt: `y′ = ${coef(a)}xy with y(0) = ${c}. Find y(1).`, kind: 'expr', ans: `${c}*e^(${a}/2)`, disp: `${c}e^(@(${a}|2))`, steps: ['Separate: dy/y = ' + coef(a) + 'x dx.', `Integrate: ln y = ${a}x²/2 + C, so y = Ce^(${a}x²/2).`, `y(0) = ${c} gives C = ${c}, so y(1) = ${c}e^(${a}/2).`], meta: { t: 'sep', a, c }, ...EXACT }; }
    if (v < 0.8) { let r1 = r.i(-3, 3), r2 = r.i(-3, 3); if (r1 === r2) r2 = r1 + 2; const b = -(r1 + r2), c = r1 * r2; const s = [r1, r2].sort((x, y) => x - y);
      return { prompt: `Find the roots of the characteristic equation of y″ ${sg(b)}${Math.abs(b)}y′ ${sg(c)}${Math.abs(c)}y = 0.`, kind: 'set', ans: s, disp: s.map(iS).join(', '), note: 'Separate the roots with commas.', steps: [`The characteristic equation is r² ${sg(b)}${Math.abs(b)}r ${sg(c)}${Math.abs(c)} = 0.`, `It factors as (r ${s[0] <= 0 ? '+' : MINUS} ${Math.abs(s[0])})(r ${s[1] <= 0 ? '+' : MINUS} ${Math.abs(s[1])}) = 0.`, `The roots are ${s.map(iS).join(' and ')}.`], meta: { t: 'char', b, c } }; }
    let r1 = r.i(-2, 2), r2 = r.i(-2, 2); if (r1 === r2) r2 = r1 + 1;
    const b = -(r1 + r2), c = r1 * r2;
    return { prompt: `y″ ${sg(b)}${Math.abs(b)}y′ ${sg(c)}${Math.abs(c)}y = 0, y(0) = 1, y′(0) = 0. Find y(1).`, kind: 'expr', ans: `((${r2})*e^(${r1})-(${r1})*e^(${r2}))/((${r2})-(${r1}))`, disp: `@(${iS(r2)}e^${iS(r1)} ${MINUS} ${r1 < 0 ? '(' + iS(r1) + ')' : r1}e^${iS(r2)}|${iS(r2 - r1)})`, steps: [`Roots: r = ${iS(r1)} and r = ${iS(r2)}, so y = Ae^(${iS(r1)}x) + Be^(${iS(r2)}x).`, `y(0) = 1: A + B = 1. y′(0) = 0: ${iS(r1)}A + ${iS(r2)}B = 0.`, `Solving: A = ${iS(r2)}/${iS(r2 - r1)}, B = ${iS(-r1)}/${iS(r2 - r1)}. Then y(1) = Ae^${iS(r1)} + Be^${iS(r2)}.`], meta: { t: 'ode2', r1, r2 }, ...EXACT };
  });

// ---------- Fourier / Laplace / residues ----------
const laplace = sk('laplace', 'Laplace transforms', 'Analysis', 12.4, 14.4, ['improper'], 'Laplace transform at a point',
  ['The Laplace transform is L{f}(s) = ∫₀^∞ f(t) e⁻ˢᵗ dt.', 'L{tⁿ} = n!/sⁿ⁺¹ and L{eᵃᵗ} = 1/(s − a).', 'Substitute the value of s at the end.'], 'The transform of eᵃᵗ needs s > a.',
  (t, r) => {
    const n = r.i(1, 4), s = r.i(2, 5); let f = 1; for (let i = 2; i <= n; i++) f *= i;
    if (r.f() < 0.5) return fracQ(`Find L{t^${n}} at s = ${s}, where L{f}(s) = @int(0|∞) f(t)e^(${MINUS}st) dt.`, fr(f, s ** (n + 1)), [`L{tⁿ} = n!/sⁿ⁺¹.`, `${n}!/${s}^${n + 1} = ${frS(fr(f, s ** (n + 1)))}.`], { meta: { t: 'tn', n, s } });
    const a = r.i(-2, 1), s2 = s + 2; return fracQ(`Find L{e^(${coef(a) === '' ? '' : iS(a)}t)} at s = ${s2}, where L{f}(s) = @int(0|∞) f(t)e^(${MINUS}st) dt.`.replace('e^(t)', 'e^t'), fr(1, s2 - a), [`L{eᵃᵗ} = 1/(s − a) with a = ${iS(a)}.`, `1/(${s2} − (${iS(a)})) = ${frS(fr(1, s2 - a))}.`], { meta: { t: 'eat', a, s: s2 } });
  });

const fourier = sk('fourier', 'Fourier coefficients', 'Analysis', 13, 15, ['dint', 'improper'], 'Fourier sine coefficients',
  ['For f(x) = x on (−π, π), bₙ = (1/π) ∫ x sin(nx) dx over (−π, π).', 'Integrate by parts to get bₙ = 2(−1)ⁿ⁺¹/n.', 'Substitute n.'], 'x is odd, so every aₙ is 0 and only the sine terms remain.',
  (t, r) => { const n = r.i(1, 7); const c = fr(2 * (n % 2 === 1 ? 1 : -1), n); return fracQ(`The Fourier series of f(x) = x on (−π, π) is a₀/2 + Σ(aₙcos(nx) + bₙsin(nx)). Find b_${n}.`, c, ['bₙ = (1/π) ∫ x sin(nx) dx. Integrate by parts.', `bₙ = 2(−1)^(n+1)/n.`, `For n = ${n}: ${frS(c)}.`], { meta: { t: 'fourier', n } }); });

const residue = sk('residue', 'Residues', 'Analysis', 13.2, 15.2, ['limits'], 'Residue at a simple pole',
  ['At a simple pole z = a of f(z) = P(z)/((z − a)(z − b)), the residue is P(a)/(a − b).', 'This is the limit of (z − a)f(z) as z → a.', 'The contour integral is 2πi times the sum of residues inside.'], 'Residue at a simple pole: cover up the factor and substitute.',
  (t, r) => {
    let a = r.i(-3, 3), b = r.i(-3, 3); if (a === b) b = a + 2;
    const p0 = r.i(-3, 4), p1 = r.i(-2, 3), p2 = r.i(0, 2); const P = (z: number) => p0 + p1 * z + p2 * z * z;
    const val = fr(P(a), a - b);
    const num = [p2 ? `${coef(p2)}z²` : '', p1 ? `${p2 ? sg(p1) : (p1 < 0 ? MINUS : '')}${coef(p1)}z` : '', p0 ? `${p2 || p1 ? sg(p0) : (p0 < 0 ? MINUS : '')}${Math.abs(p0)}` : ''].join('') || '0';
    const fac = (c: number) => `(z ${c <= 0 ? '+' : MINUS} ${Math.abs(c)})`;
    return fracQ(`Find the residue of f(z) = @(${num}|${a === 0 ? 'z' : fac(a)}${b === 0 ? 'z' : fac(b)}) at z = ${iS(a)}.`, val, [`Cover up the factor (z ${a <= 0 ? '+' : MINUS} ${Math.abs(a)}) and set z = ${iS(a)}.`, `P(${iS(a)}) = ${iS(P(a))} and the other factor is ${iS(a - b)}.`, `Residue = ${frS(val)}.`], { meta: { t: 'residue', a, b, p: [p0, p1, p2] } });
  });

// ---------- complex numbers ----------
const cmul = (a: number[], b: number[]) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cplx = sk('cplx', 'Complex numbers', 'Analysis', 10, 11.8, ['quad'], 'Arithmetic with complex numbers',
  ['i² = −1.', 'Multiply: (a + bi)(c + di) = (ac − bd) + (ad + bc)i.', 'Divide: multiply top and bottom by the conjugate of the bottom.'], 'The modulus of a + bi is √(a² + b²).',
  (t, r) => {
    const v = r.f(); const z = [pickNZ(r, -5, 6), pickNZ(r, -5, 6)], w = [pickNZ(r, -4, 5), pickNZ(r, -4, 5)];
    const zs = (c: number[]) => `${iS(c[0])} ${c[1] < 0 ? MINUS : '+'} ${Math.abs(c[1]) === 1 ? '' : Math.abs(c[1])}i`;
    const ans = (c: number[]) => ({ kind: 'complex' as const, ans: c, disp: `${iS(c[0])} ${c[1] < 0 ? MINUS : '+'} ${Math.abs(c[1])}i`, note: 'Enter the real part, then the imaginary part.' });
    if (v < 0.35) { const p = cmul(z, w); return { prompt: `Find (${zs(z)})(${zs(w)}).`, ...ans(p), steps: [`Real part: (${iS(z[0])})(${iS(w[0])}) − (${iS(z[1])})(${iS(w[1])}) = ${iS(p[0])}.`, `Imaginary part: (${iS(z[0])})(${iS(w[1])}) + (${iS(z[1])})(${iS(w[0])}) = ${iS(p[1])}.`], meta: { t: 'cmul', z, w } }; }
    if (v < 0.6) { const trip = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25]]); const sa = r.pick([1, -1]), sb = r.pick([1, -1]); return numQ(`Find the modulus of ${iS(sa * trip[0])} ${sb < 0 ? MINUS : '+'} ${trip[1]}i.`, trip[2], [`|a + bi| = √(a² + b²) = √(${trip[0] ** 2} + ${trip[1] ** 2}).`, `= √${trip[2] ** 2} = ${trip[2]}.`], { meta: { t: 'cmod', a: sa * trip[0], b: sb * trip[1], m: trip[2] } }); }
    if (v < 0.8) { const n = r.i(2, 6); let p = [1, 0]; for (let i = 0; i < n; i++) p = cmul(p, [1, 1]); return { prompt: `Find (1 + i)^${n}.`, ...ans(p), steps: ['(1 + i)² = 2i.', `Use powers of 2i to reach the ${n}th power.`, `(1 + i)^${n} = ${p[0]} ${p[1] < 0 ? MINUS : '+'} ${Math.abs(p[1])}i.`], meta: { t: 'cpow', n } }; }
    const D = w[0] * w[0] + w[1] * w[1]; if (D === 0) return { prompt: `Find (${zs(z)})(${zs([1, 2])}).`, ...ans(cmul(z, [1, 2])), steps: ['Expand.'], meta: { t: 'cmul', z, w: [1, 2] } };
    const num = cmul(z, [w[0], -w[1]]); const re = fr(num[0], D), im = fr(num[1], D);
    return { prompt: `Find @(${zs(z)}|${zs(w)}) in the form a + bi.`, kind: 'complex', ans: [frVal(re), frVal(im)], disp: `${frS(re)} ${im.n < 0 ? MINUS : '+'} ${frS(fr(Math.abs(im.n), im.d))}i`, note: 'Enter a and b as integers or fractions.', steps: [`Multiply top and bottom by the conjugate ${zs([w[0], -w[1]])}.`, `Bottom: ${w[0]}² + ${w[1]}² = ${D}.`, `Top: ${iS(num[0])} ${num[1] < 0 ? MINUS : '+'} ${Math.abs(num[1])}i. Divide by ${D}.`], meta: { t: 'cdiv', z, w } };
  });

const cargument = sk('carg', 'Argument of a complex number', 'Analysis', 10.8, 12.4, ['cplx', 'trigv'], 'Argument and De Moivre',
  ['The argument is the angle from the positive real axis, between −π and π.', 'arg(1 + i) = π/4. Multiplying complex numbers adds their arguments.', 'Reduce the total angle back into (−π, π].'], 'Draw the number on an Argand diagram to pick the right quadrant.',
  (t, r) => {
    const s = [[1, 1], [-1, 1], [-1, -1], [1, -1]][r.i(0, 3)]; const n = t < 0.4 ? 1 : r.i(2, 7);
    let eighths = 0; const base = Math.round(Math.atan2(s[1], s[0]) / (Math.PI / 4)); eighths = base * n; eighths = ((eighths + 3) % 8 + 8) % 8 - 3; if (eighths <= -4) eighths += 8; if (eighths === -4) eighths = 4;
    // eighths is angle in units of pi/4, in (-4, 4]
    const ans = fr(eighths, 4); const w = `(${iS(s[0])} ${s[1] < 0 ? MINUS : '+'} i)`;
    return { prompt: `Find the argument of ${n === 1 ? w.slice(1, -1) : `${w}^${n}`}, in the range −π < θ ≤ π.`, kind: 'expr', ans: `${eighths}*pi/4`, disp: ans.n === 0 ? '0' : ans.n === 4 && ans.d === 1 ? 'π' : (ans.n < 0 ? MINUS : '') + (Math.abs(ans.n) === 1 && ans.d === 1 ? '' : '') + `@(${Math.abs(ans.n) === 1 ? '' : Math.abs(ans.n)}π|${ans.d})`, note: 'Give the exact value, using π.', useE: true, pad: 'calc', mustMatch: /pi|^0$/, mustMsg: 'Give the exact value using π.', steps: [`arg(${iS(s[0])} ${s[1] < 0 ? MINUS : '+'} i) = ${iS(base)}π/4.`, `Multiply the argument by ${n}: ${iS(base * n)}π/4.`, `Reduce into (−π, π]: ${eighths}π/4.`], meta: { t: 'carg', s, n } };
  });

export const skillsAN: Skill[] = [partial, limits, series, cplx, cargument, dint, dbl, taylor, ode, convint, improper, laplace, fourier, residue];
void iS;
