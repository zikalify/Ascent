import { Q, Rng, Skill } from './types';
import { Fr, fr, frS, iS, MINUS, numQ, fracQ, pickNZ, gcdN } from './t2';

type Gen = (t: number, r: Rng) => Q;
const sk = (id: string, name: string, topic: string, lo: number, hi: number, pre: string[], title: string, steps: string[], tip: string, gen: Gen): Skill => ({ id, name, topic, lo, hi, pre, guide: { title, steps, tip }, gen });
const PR = [5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43];
const mpow = (b: number, e: number, m: number) => { let r = 1; b %= m; while (e > 0) { if (e & 1) r = (r * b) % m; b = (b * b) % m; e = Math.floor(e / 2); } return r; };
const fact = (n: number): number => n <= 1 ? 1 : n * fact(n - 1);
const C = (n: number, k: number): number => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
const phi = (n: number) => { let c = 0; for (let k = 1; k <= n; k++) if (gcdN(k, n) === 1) c++; return c; };
const fs = (a: Fr) => frS(a);

const modpow = sk('modpow', 'Powers modulo n', 'Number theory', 9.6, 11.4, ['hcflcm'], 'Powers modulo a prime',
  ['Reduce the base first.', 'Fermat: for a prime p and p ∤ a, aᵖ⁻¹ ≡ 1 (mod p). Reduce the exponent mod p − 1.', 'Then compute the small power step by step.'], 'Square repeatedly: a², a⁴, a⁸ ... and multiply the ones you need.',
  (t, r) => { const p = r.pick(t < 0.5 ? PR.slice(0, 5) : PR), a = r.i(2, p - 1), e = r.i(20, 400); const ans = mpow(a, e, p);
    return numQ(`Find ${a}^${e} mod ${p}.`, ans, [`${p} is prime, so a^${p - 1} ≡ 1 (mod ${p}).`, `${e} mod ${p - 1} = ${e % (p - 1)}, so the power reduces to ${a}^${e % (p - 1)}.`, `That is ${ans} (mod ${p}).`], { meta: { t: 'modpow', a, e, p } }); });

const modinv = sk('modinv', 'Modular inverses', 'Number theory', 9.8, 11.6, ['hcflcm'], 'Inverse modulo n',
  ['An inverse of a mod n exists when gcd(a, n) = 1.', 'Use the Euclidean algorithm backwards to write 1 = ax + ny.', 'Then x mod n is the inverse.'], 'Check: a × answer should leave remainder 1 when divided by n.',
  (t, r) => { let n = 0, a = 0; do { n = r.i(7, t < 0.5 ? 30 : 120); a = r.i(2, n - 1); } while (gcdN(a, n) !== 1);
    let inv = 0; for (let x = 1; x < n; x++) if ((a * x) % n === 1) inv = x;
    return numQ(`Find the inverse of ${a} modulo ${n}, as a number from 1 to ${n - 1}.`, inv, [`gcd(${a}, ${n}) = 1, so the inverse exists.`, `Use the Euclidean algorithm to find x with ${a}x ≡ 1 (mod ${n}).`, `x = ${inv}, since ${a} × ${inv} = ${a * inv} = ${(a * inv - 1) / n} × ${n} + 1.`], { meta: { t: 'modinv', a, n } }); });

const totient = sk('totient', 'Euler totient', 'Number theory', 9.8, 11.6, ['hcflcm'], 'Euler’s totient φ(n)',
  ['φ(n) counts the numbers from 1 to n that share no factor with n.', 'For n = p₁ᵃ p₂ᵇ ...: φ(n) = n(1 − 1/p₁)(1 − 1/p₂)...', 'Factor n first.'], 'For a prime p, φ(p) = p − 1.',
  (t, r) => { const n = r.pick([12, 18, 20, 24, 28, 30, 36, 45, 48, 50, 60, 63, 72, 84, 90, 96, 100, 120, 126, 150, 180, 210]); return numQ(`Find φ(${n}).`, phi(n), [`Factor ${n}.`, `Apply φ(n) = n × ∏(1 − 1/p) over the distinct primes p dividing n.`, `φ(${n}) = ${phi(n)}.`], { meta: { t: 'phi', n } }); });

const crt = sk('crt', 'Chinese remainder theorem', 'Number theory', 10.4, 12.2, ['modinv'], 'Solving two congruences',
  ['Write x = a + mk from the first congruence.', 'Substitute into the second and solve for k using an inverse.', 'The answer is unique mod m × n.'], 'Check your x in both congruences.',
  (t, r) => { const [m, n] = r.pick([[3, 5], [4, 7], [5, 7], [5, 8], [7, 9], [8, 9], [7, 11], [9, 11], [11, 13]]); const a = r.i(0, m - 1), b = r.i(0, n - 1); let x = 0; for (let k = 0; k < m * n; k++) if (k % m === a && k % n === b) x = k;
    return numQ(`Find the smallest x ≥ 0 with x ≡ ${a} (mod ${m}) and x ≡ ${b} (mod ${n}).`, x, [`Write x = ${a} + ${m}k.`, `Then ${a} + ${m}k ≡ ${b} (mod ${n}). Solve for k.`, `x = ${x}.`], { meta: { t: 'crt', a, m, b, n } }); });

const legendre = sk('quadres', 'Quadratic residues', 'Number theory', 11.4, 13, ['modpow'], 'Counting squares modulo a prime',
  ['The squares modulo an odd prime p are the quadratic residues.', 'There are (p − 1)/2 non-zero ones.', 'Euler’s criterion: a is a residue if a^((p−1)/2) ≡ 1.'], 'List k² mod p for k = 1 to (p−1)/2.',
  (t, r) => { const p = r.pick(PR); if (t < 0.5) { const set = new Set<number>(); for (let k = 1; k < p; k++) set.add(k * k % p); const a = r.i(2, p - 1); const isr = set.has(a);
    return { prompt: `Is ${a} a square modulo ${p}? Choose one.`, kind: 'mc', ans: isr ? 0 : 1, choices: ['Yes', 'No'], disp: isr ? 'Yes' : 'No', steps: [`Compute ${a}^${(p - 1) / 2} mod ${p} (Euler’s criterion).`, `The result is ${mpow(a, (p - 1) / 2, p) === 1 ? '1, so yes' : `${p - 1} (that is −1), so no`}.`], meta: { t: 'qr', a, p } }; }
    return numQ(`How many different non-zero squares are there modulo ${p}?`, (p - 1) / 2, ['The map k → k² is 2-to-1 on non-zero residues.', `So there are (${p} − 1)/2 = ${(p - 1) / 2}.`], { meta: { t: 'qrc', p } }); });

const permord = sk('permord', 'Permutations', 'Abstract algebra', 10.4, 12.2, ['hcflcm'], 'Order and sign of a permutation',
  ['Write the permutation as disjoint cycles.', 'The order is the lcm of the cycle lengths.', 'A cycle of length k has sign (−1)ᵏ⁻¹. Multiply the signs.'], 'Fixed points are cycles of length 1.',
  (t, r) => { const n = r.i(5, 9); const p = r.shuffle(Array.from({ length: n }, (_, i) => i)); const seen = Array(n).fill(false); const cyc: number[] = []; const parts: string[] = [];
    for (let i = 0; i < n; i++) if (!seen[i]) { let j = i, len = 0; const c: number[] = []; while (!seen[j]) { seen[j] = true; c.push(j + 1); j = p[j]; len++; } cyc.push(len); parts.push(`(${c.join(' ')})`); }
    const lcm2 = (a: number, b: number) => a / gcdN(a, b) * b; const ord = cyc.reduce(lcm2, 1); const sgnv = cyc.reduce((s, l) => s * (l % 2 === 0 ? -1 : 1), 1);
    const line = `[${p.map(x => x + 1).join(', ')}]`; const ask = r.f() < 0.5;
    return numQ(`The permutation σ of {1, ..., ${n}} sends i to the i-th entry of ${line}. Find the ${ask ? 'order of σ' : 'sign of σ (1 or −1)'}.`, ask ? ord : sgnv, [`Cycles: ${parts.join('')}.`, ask ? `Lengths ${cyc.join(', ')}; the order is their lcm, ${ord}.` : `Lengths ${cyc.join(', ')}; sign = ${iS(sgnv)}.`], { meta: { t: 'perm', p, ask } }); });

const zorder = sk('zorder', 'Order of an element', 'Abstract algebra', 10, 11.8, ['hcflcm'], 'Order of an element in Zₙ',
  ['In the group Zₙ under addition, the order of a is n / gcd(a, n).', 'It is the smallest k > 0 with ka ≡ 0 (mod n).', 'The number of elements of order d is φ(d) when d divides n.'], 'The order always divides n.',
  (t, r) => { const n = r.pick([12, 18, 20, 24, 30, 36, 40, 42, 48, 60]); const a = r.i(1, n - 1);
    if (t < 0.6) return numQ(`Find the order of ${a} in the group Z_${n} under addition.`, n / gcdN(a, n), [`Order = n / gcd(a, n) = ${n} / gcd(${a}, ${n}).`, `= ${n / gcdN(a, n)}.`], { meta: { t: 'zord', a, n } });
    const ds = [] as number[]; for (let d = 1; d <= n; d++) if (n % d === 0) ds.push(d); const d = r.pick(ds.filter(x => x > 2));
    return numQ(`How many elements of order ${d} are there in Z_${n}?`, phi(d), [`Z_${n} has exactly one cyclic subgroup of order ${d}.`, `Its generators are the φ(${d}) elements of order ${d}.`, `φ(${d}) = ${phi(d)}.`], { meta: { t: 'zcount', d, n } }); });

const grpord = sk('grporder', 'Sizes of matrix groups', 'Abstract algebra', 12.4, 14.4, ['totient'], 'Counting matrices over a field',
  ['|GL₂(Fₚ)| = (p² − 1)(p² − p): choose columns that are independent.', '|SL₂(Fₚ)| = |GL₂(Fₚ)| / (p − 1).', 'Count the first column (not zero), then the second (not a multiple).'], 'GL needs determinant non-zero; SL needs determinant 1.',
  (t, r) => { const p = r.pick([2, 3, 5, 7]); const gl = (p * p - 1) * (p * p - p); const sl = gl / (p - 1); const isSL = r.f() < 0.5;
    return numQ(`How many 2 by 2 matrices over the field with ${p} elements have ${isSL ? 'determinant 1' : 'non-zero determinant'}?`, isSL ? sl : gl, [`First column: ${p * p - 1} choices (not zero).`, `Second column: ${p * p - p} choices (not a multiple of the first).`, isSL ? `Divide by ${p - 1} possible determinants: ${sl}.` : `Total ${gl}.`], { meta: { t: 'gl', p, isSL } }); });

const abgrp = sk('abgroups', 'Abelian groups of a given order', 'Abstract algebra', 12.2, 14, ['totient'], 'Counting abelian groups',
  ['Factor the order into prime powers.', 'For pᵃ the number of abelian groups is the number of partitions of a.', 'Multiply across the different primes.'], 'p(1)=1, p(2)=2, p(3)=3, p(4)=5, p(5)=7.',
  (t, r) => { const P = [1, 1, 2, 3, 5, 7]; const ps = r.shuffle([2, 3, 5, 7]).slice(0, r.i(1, 3)); const ex = ps.map(() => r.i(1, 5)); const n = ps.reduce((s, p, i) => s * p ** ex[i], 1); if (n > 5000) return abgrp.gen(t, r);
    const ans = ex.reduce((s, e) => s * P[e], 1); return numQ(`How many abelian groups of order ${n} are there, up to isomorphism?`, ans, [`${n} = ${ps.map((p, i) => `${p}^${ex[i]}`).join(' × ')}.`, `Partitions of the exponents: ${ex.map(e => P[e]).join(' × ')}.`, `Total ${ans}.`], { meta: { t: 'abel', ps, ex } }); });

const dihed = sk('dihedral', 'Symmetry groups', 'Abstract algebra', 10.8, 12.6, ['hcflcm'], 'Conjugacy classes of Dₙ',
  ['Dₙ has 2n elements: n rotations and n reflections.', 'If n is odd: (n + 3)/2 classes. If n is even: (n + 6)/2 classes.', 'The center has size 1 if n is odd and 2 if n is even.'], 'D₃ ≅ S₃ has 3 classes.',
  (t, r) => { const n = r.i(3, 14); const askC = r.f() < 0.5; const classes = n % 2 ? (n + 3) / 2 : (n + 6) / 2; const center = n % 2 ? 1 : 2;
    return numQ(askC ? `The dihedral group D_${n} is the symmetry group of a regular ${n}-gon (order ${2 * n}). How many conjugacy classes does it have?` : `The dihedral group D_${n} is the symmetry group of a regular ${n}-gon (order ${2 * n}). How many elements are in its center?`, askC ? classes : center, askC ? [`n = ${n} is ${n % 2 ? 'odd' : 'even'}.`, `Classes: ${n % 2 ? `(${n} + 3)/2` : `(${n} + 6)/2`} = ${classes}.`] : [`n = ${n} is ${n % 2 ? 'odd' : 'even'}.`, `For even n the half-turn is central, so the center has 2 elements. For odd n it is trivial.`], { meta: { t: 'dn', n, askC } }); });

const derang = sk('derange', 'Derangements and inclusion–exclusion', 'Discrete math', 10, 12, ['perm'], 'Derangements',
  ['A derangement has no fixed points.', 'D(n) = n! Σ (−1)ᵏ/k!, or use D(n) = (n − 1)(D(n−1) + D(n−2)).', 'D(1)=0, D(2)=1, D(3)=2, D(4)=9, D(5)=44.'], 'Inclusion–exclusion: subtract arrangements with a fixed point, add back overlaps.',
  (t, r) => { const n = r.i(3, t < 0.5 ? 6 : 9); const D: number[] = [1, 0]; for (let i = 2; i <= n; i++) D[i] = (i - 1) * (D[i - 1] + D[i - 2]);
    return numQ(`In how many ways can ${n} letters be put into ${n} addressed envelopes so that none is in the right one?`, D[n], ['This counts derangements of n objects.', `D(n) = (n − 1)(D(n−1) + D(n−2)) starting from D(1) = 0, D(2) = 1.`, `D(${n}) = ${D[n]}.`], { meta: { t: 'der', n } }); });

const stars = sk('stars', 'Stars and bars', 'Discrete math', 9.6, 11.4, ['comb'], 'Counting solutions to an equation',
  ['Non-negative solutions of x₁ + ... + xₖ = n: C(n + k − 1, k − 1).', 'If each xᵢ ≥ 1, first subtract 1 from each: n becomes n − k.', 'For a lower bound m on every variable, n becomes n − km.'], 'k variables need k − 1 bars.',
  (t, r) => { const k = r.i(3, 5), m = r.i(0, 2), n = r.i(k * m + 3, k * m + 10); const ans = C(n - k * m + k - 1, k - 1);
    return numQ(`How many solutions are there to x₁ + ... + x_${k} = ${n} in integers with each xᵢ ≥ ${m}?`, ans, [`Subtract ${m} from each variable: the total becomes ${n - k * m}, with each xᵢ ≥ 0.`, `Stars and bars: C(${n - k * m} + ${k - 1}, ${k - 1}).`, `= ${ans}.`], { meta: { t: 'stars', k, m, n } }); });

const stirling = sk('stirling', 'Stirling numbers', 'Discrete math', 11, 12.8, ['stars'], 'Splitting into non-empty groups',
  ['S(n, k) counts ways to split n labelled objects into k non-empty unlabelled groups.', 'S(n, k) = k S(n−1, k) + S(n−1, k−1).', 'Onto functions from n to k: k! S(n, k).'], 'S(n, 1) = S(n, n) = 1 and S(n, 2) = 2ⁿ⁻¹ − 1.',
  (t, r) => { const n = r.i(4, 8), k = r.i(2, Math.min(4, n - 1)); const S: number[][] = []; for (let i = 0; i <= n; i++) { S[i] = []; for (let j = 0; j <= n; j++) S[i][j] = i === j ? 1 : (i === 0 || j === 0 ? 0 : (j > i ? 0 : j * S[i - 1][j] + S[i - 1][j - 1])); }
    const onto = r.f() < 0.4; return numQ(onto ? `How many functions from a set of ${n} elements onto a set of ${k} elements are there?` : `In how many ways can ${n} different objects be split into ${k} non-empty groups (the groups are not labelled)?`, onto ? fact(k) * S[n][k] : S[n][k], [`S(n, k) = k S(n−1, k) + S(n−1, k−1).`, `S(${n}, ${k}) = ${S[n][k]}.`, onto ? `Multiply by ${k}! = ${fact(k)}.` : 'That is the answer.'], { meta: { t: 'stir', n, k, onto } }); });

const necklace = sk('necklace', 'Counting necklaces', 'Discrete math', 12.2, 14, ['totient', 'stars'], 'Necklaces by Burnside’s lemma',
  ['Rotations only: the number of necklaces is (1/n) Σ over d | n of φ(d) k^(n/d).', 'Add reflections for bracelets.', 'Sum over the rotations that fix each coloring.'], 'Check with n = 3, k = 2: (8 + 2 + 2)/3 = 4.',
  (t, r) => { const n = r.i(3, 8), k = r.i(2, 3); let s = 0; for (let i = 0; i < n; i++) s += k ** gcdN(i === 0 ? n : i, n); return numQ(`How many different necklaces of ${n} beads can be made with ${k} colors, if rotations count as the same?`, s / n, ['Burnside: average, over the n rotations, of the number of colorings each rotation fixes.', `Rotation by i fixes k^gcd(i, n) colorings.`, `(1/${n}) × ${s} = ${s / n}.`], { meta: { t: 'neck', n, k } }); });

const bayes = sk('bayes', 'Bayes’ theorem', 'Probability', 10, 12, ['prob'], 'Bayes’ theorem',
  ['P(A | B) = P(B | A) P(A) / P(B).', 'P(B) = P(B | A)P(A) + P(B | not A)P(not A).', 'Write each probability as a fraction.'], 'Use a table of 1000 people if it helps.',
  (t, r) => { const pa = fr(r.i(1, 9), 100), ba = fr(r.i(70, 99), 100), bn = fr(r.i(1, 20), 100); const one = fr(1);
    const ans = fr(pa.n * ba.n, pa.n * ba.n + (100 - pa.n) * bn.n); void one;
    return fracQ(`A condition affects ${pa.n}% of people. A test is positive for ${ba.n}% of people with it and ${bn.n}% of people without it. A person tests positive. What is the probability they have the condition?`.replace(/(\d+)%/g, (m, a) => a + '%'), ans, [`P(positive) = ${pa.n / 100} × ${ba.n / 100} + ${(100 - pa.n) / 100} × ${bn.n / 100}.`, `P(condition | positive) = (${pa.n / 100} × ${ba.n / 100}) / P(positive).`, `= ${fs(ans)}.`], { meta: { t: 'bayes', pa: pa.n, ba: ba.n, bn: bn.n } }); });

const expvar = sk('expvar', 'Expectation and variance', 'Probability', 10.2, 12, ['prob'], 'Expected value and variance',
  ['E[X] = Σ x P(X = x).', 'Var(X) = E[X²] − (E[X])².', 'Binomial(n, p): mean np, variance np(1 − p).'], 'Probabilities must add to 1.',
  (t, r) => { if (t < 0.5) { const n = r.i(4, 20), q = r.pick([2, 3, 4, 5, 6, 10]), p = fr(r.i(1, q - 1), q); const v = fr(n * p.n * (p.d - p.n), p.d * p.d); const ask = r.f() < 0.5; const mean = fr(n * p.n, p.d);
      return fracQ(`X is binomial with n = ${n} and p = ${fs(p)}. Find the ${ask ? 'mean' : 'variance'} of X.`, ask ? mean : v, [ask ? 'Mean = np.' : 'Variance = np(1 − p).', `= ${fs(ask ? mean : v)}.`], { meta: { t: 'binom', n, p: [p.n, p.d], ask } }); }
    const xs = [1, 2, 3, 4].map(x => x * r.i(1, 2)); const w = [r.i(1, 5), r.i(1, 5), r.i(1, 5), r.i(1, 5)]; const W = w.reduce((a, b) => a + b); const ex = fr(xs.reduce((s, x, i) => s + x * w[i], 0), W); const ex2 = fr(xs.reduce((s, x, i) => s + x * x * w[i], 0), W);
    const v = fr(ex2.n * ex.d * ex.d - ex.n * ex.n * ex2.d, ex2.d * ex.d * ex.d);
    return fracQ(`X takes the values ${xs.join(', ')} with probabilities ${w.map(x => `${x}/${W}`).join(', ')}. Find Var(X).`, v, [`E[X] = ${fs(ex)}.`, `E[X²] = ${fs(ex2)}.`, `Var(X) = E[X²] − (E[X])² = ${fs(v)}.`], { meta: { t: 'var', xs, w } }); });

const markov = sk('markov', 'Markov chains', 'Probability', 11.6, 13.4, ['expvar'], 'Long-run probabilities of a Markov chain',
  ['The stationary distribution π satisfies πP = π and sums to 1.', 'For two states with P(1→2) = a and P(2→1) = b: π₁ = b/(a + b).', 'This is the long-run fraction of time in state 1.'], 'Check πP = π.',
  (t, r) => { const a = fr(r.i(1, 9), 10), b = fr(r.i(1, 9), 10); const p1 = fr(b.n * a.d, (a.n + b.n) * a.d); void p1; const ans = fr(b.n, a.n + b.n);
    return fracQ(`A two-state chain moves from state 1 to state 2 with probability ${a.n / 10}, and from state 2 to state 1 with probability ${b.n / 10}. What fraction of the time does it spend in state 1 in the long run?`, ans, ['Balance: π₁ × (1→2) = π₂ × (2→1).', `π₁ × ${a.n / 10} = (1 − π₁) × ${b.n / 10}.`, `π₁ = ${b.n}/${a.n + b.n} = ${fs(ans)}.`], { meta: { t: 'mk', a: a.n, b: b.n } }); });

const betti = sk('betti', 'Cycles in a graph', 'Topology', 11, 13, ['stars'], 'Independent cycles of a graph',
  ['A graph with V vertices, E edges and C connected pieces has E − V + C independent cycles.', 'This is its first Betti number b₁.', 'A tree has b₁ = 0.'], 'Count the connected pieces carefully.',
  (t, r) => { const V = r.i(5, 9); const comp = r.i(1, 2); const edges: number[][] = []; const groups = comp === 1 ? [Array.from({ length: V }, (_, i) => i)] : [Array.from({ length: Math.ceil(V / 2) }, (_, i) => i), Array.from({ length: Math.floor(V / 2) }, (_, i) => i + Math.ceil(V / 2))];
    const E = new Set<string>(); for (const g of groups) { for (let i = 1; i < g.length; i++) { const j = r.i(0, i - 1); E.add(`${g[j]},${g[i]}`); } const extra = r.i(0, 3); for (let k = 0; k < extra; k++) { const a = r.pick(g), b = r.pick(g); if (a < b && !E.has(`${a},${b}`)) E.add(`${a},${b}`); } }
    void edges; const list = [...E].map(s => s.split(',').map(Number)); const b1 = list.length - V + comp;
    return numQ(`A graph has vertices 1 to ${V} and edges ${list.map(([a, b]) => `${a + 1}–${b + 1}`).join(', ')}. How many independent cycles does it have?`, b1, [`V = ${V}, E = ${list.length}, and there are ${comp} connected piece${comp > 1 ? 's' : ''}.`, `Independent cycles = E − V + C = ${list.length} − ${V} + ${comp} = ${b1}.`], { meta: { t: 'b1', V, list } }); });

const euler = sk('euler', 'Euler characteristic', 'Topology', 10.8, 12.6, ['betti'], 'Euler characteristic of a surface',
  ['χ = V − E + F for a cell decomposition.', 'A closed orientable surface of genus g has χ = 2 − 2g.', 'A sphere has χ = 2, a torus 0.'], 'Every surface with a handle lowers χ by 2.',
  (t, r) => { if (t < 0.5) { const g = r.i(0, 6); return numQ(`Find the Euler characteristic of the closed orientable surface with ${g} handle${g === 1 ? '' : 's'} (genus ${g}).`, 2 - 2 * g, ['χ = 2 − 2g.', `= ${iS(2 - 2 * g)}.`], { meta: { t: 'chi', g } }); }
    const V = r.i(5, 14), E = r.i(V + 2, 3 * V - 6), g = r.i(0, 3); const F = 2 - 2 * g - V + E; if (F < 1) return euler.gen(t, r);
    return numQ(`A cell decomposition of a closed orientable surface has ${V} vertices, ${E} edges and ${F} faces. What is the genus of the surface?`, g, [`χ = ${V} − ${E} + ${F} = ${iS(V - E + F)}.`, `χ = 2 − 2g, so g = (2 − χ)/2 = ${g}.`], { meta: { t: 'genus', V, E, F } }); });

const logic = sk('logic', 'Truth tables', 'Logic', 9.4, 11, ['stars'], 'Counting true rows',
  ['With n variables there are 2ⁿ rows.', 'P ∧ Q is true in one row of two variables, P ∨ Q in three, P ⇒ Q in three.', 'Count the rows where the whole statement is true.'], 'P ⇒ Q is false only when P is true and Q is false.',
  (t, r) => { const forms: [string, (p: boolean, q: boolean, s: boolean) => boolean][] = [['(P ⇒ Q) ∧ (Q ⇒ R)', (p, q, s) => (!p || q) && (!q || s)], ['(P ∨ Q) ⇒ R', (p, q, s) => !(p || q) || s], ['P ⇔ (Q ∧ R)', (p, q, s) => p === (q && s)], ['(P ∧ Q) ∨ (¬P ∧ R)', (p, q, s) => (p && q) || (!p && s)], ['¬(P ∧ Q) ∨ R', (p, q, s) => !(p && q) || s], ['(P ⊕ Q) ⊕ R', (p, q, s) => (p !== q) !== s]];
    const [f, fn] = r.pick(forms); let c = 0; for (let i = 0; i < 8; i++) if (fn(!!(i & 1), !!(i & 2), !!(i & 4))) c++;
    return numQ(`In how many of the 8 rows of its truth table is ${f} true?`, c, ['List the 8 combinations of P, Q and R.', 'Evaluate the statement on each row.', `${c} rows are true.`], { meta: { t: 'tt', f } }); });

export const skillsNT: Skill[] = [modpow, modinv, totient, crt, legendre, zorder, permord, dihed, grpord, abgrp, stars, derang, stirling, necklace, logic, bayes, expvar, markov, betti, euler];
void iS; void MINUS; void pickNZ;
