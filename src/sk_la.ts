import { Q, Rng, Skill } from './types';
import { Fr, fr, fsub, fmulF, fdivF, fadd, frS, frVal, gcdN, iS, intMat, frMat, det, mat, MINUS, numQ, fracQ, pickNZ, lerp } from './t2';

type Gen = (t: number, r: Rng) => Q;
const sk = (id: string, name: string, topic: string, lo: number, hi: number, pre: string[], title: string, steps: string[], tip: string, gen: Gen): Skill => ({ id, name, topic, lo, hi, pre, guide: { title, steps, tip }, gen });
const rm = (r: Rng, n: number, m: number, a: number, b: number) => Array.from({ length: n }, () => Array.from({ length: m }, () => r.i(a, b)));

export const det3 = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

const detS = sk('det', 'Determinants', 'Linear algebra', 10.6, 12, ['simult'], 'Determinant of a 2 by 2 or 3 by 3 matrix',
  ['For a 2 by 2 matrix @det(a,b;c,d): the determinant is ad − bc.', 'For 3 by 3, expand along the first row: a(ei − fh) − b(di − fg) + c(dh − eg).', 'Keep the signs alternating: plus, minus, plus.'], 'A zero row or column makes the determinant 0.',
  (t, r) => {
    if (t < 0.45) {
      const m = rm(r, 2, 2, -6, 9); const [[a, b], [c, d]] = m; const v = a * d - b * c;
      return numQ(`Evaluate ${det(m.map(x => x.map(iS)))}.`, v, [`ad − bc = (${iS(a)})(${iS(d)}) − (${iS(b)})(${iS(c)}).`, `= ${iS(a * d)} − (${iS(b * c)}) = ${iS(v)}.`], { meta: { t: 'det', m } });
    }
    const m = rm(r, 3, 3, -3, 4); const [[a, b, c], [d, e, f], [g, h, i]] = m; const v = det3(m);
    return numQ(`Evaluate ${det(m.map(x => x.map(iS)))}.`, v, [`Expand along the first row: a(ei − fh) − b(di − fg) + c(dh − eg).`, `= ${iS(a)}(${iS(e * i - f * h)}) − (${iS(b)})(${iS(d * i - f * g)}) + ${iS(c)}(${iS(d * h - e * g)}).`, `= ${iS(a * (e * i - f * h))} + ${iS(-b * (d * i - f * g))} + ${iS(c * (d * h - e * g))} = ${iS(v)}.`], { meta: { t: 'det', m } });
  });

const matmul = sk('matmul', 'Matrix multiplication', 'Linear algebra', 10, 11.8, ['simult'], 'Multiplying matrices',
  ['Entry (i, j) of AB is row i of A times column j of B: multiply matching entries and add.', 'The number of columns of A must equal the number of rows of B.', 'AB is not the same as BA in general.'], 'Check the size first: (2 by 3)(3 by 2) gives 2 by 2.',
  (t, r) => {
    const big = t > 0.5; const A = rm(r, 2, big ? 3 : 2, -3, 5), B = rm(r, big ? 3 : 2, 2, -3, 5);
    const C = A.map(row => B[0].map((_, j) => row.reduce((s, v, k) => s + v * B[k][j], 0)));
    const e = (i: number, j: number) => `(${A[i].map((v, k) => `${iS(v)}·${iS(B[k][j])}`).join(' + ')}) = ${iS(C[i][j])}`.replace(/·/g, ' × ');
    return { prompt: `Let A = ${intMat(A)} and B = ${intMat(B)}. Find AB.`, kind: 'matrix', dims: [2, 2], ans: C, disp: intMat(C), note: 'Enter each entry of the product.', steps: [`Entry (1, 1): ${e(0, 0)}.`, `Entry (1, 2): ${e(0, 1)}.`, `Entry (2, 1): ${e(1, 0)}.`, `Entry (2, 2): ${e(1, 1)}.`], meta: { t: 'matmul', A, B } };
  });

const matinv = sk('matinv', 'Inverse of a 2 by 2 matrix', 'Linear algebra', 10.8, 12.3, ['det'], 'Inverse of a 2 by 2 matrix',
  ['Find the determinant D = ad − bc. If D = 0 there is no inverse.', 'Swap a and d, change the signs of b and c: @mat(d,−b;−c,a).', 'Divide every entry by D.'], 'Multiply your answer by the original matrix to check you get the identity.',
  (t, r) => {
    let a = 0, b = 0, c = 0, d = 0, D = 0;
    for (let k = 0; k < 100; k++) { a = r.i(-4, 6); b = r.i(-4, 6); c = r.i(-4, 6); d = r.i(-4, 6); D = a * d - b * c; if (D !== 0 && Math.abs(D) <= (t < 0.5 ? 2 : 6)) break; }
    const inv: Fr[][] = [[fr(d, D), fr(-b, D)], [fr(-c, D), fr(a, D)]];
    return { prompt: `Find the inverse of A = ${intMat([[a, b], [c, d]])}.`, kind: 'matrix', dims: [2, 2], ans: inv.map(row => row.map(frVal)), disp: frMat(inv), note: 'Enter each entry as an integer or a fraction.', steps: [`D = (${iS(a)})(${iS(d)}) − (${iS(b)})(${iS(c)}) = ${iS(D)}.`, `Swap and negate: ${intMat([[d, -b], [-c, a]])}.`, `Divide by ${iS(D)}: ${frMat(inv)}.`], meta: { t: 'matinv', m: [[a, b], [c, d]] } };
  });

const eigen = sk('eigen', 'Eigenvalues', 'Linear algebra', 11.2, 13.2, ['det', 'quad'], 'Finding eigenvalues',
  ['Solve det(A − λI) = 0.', 'For 2 by 2 this is λ² − (trace)λ + det = 0.', 'For a triangular matrix the eigenvalues are the diagonal entries.'], 'The eigenvalues add up to the trace and multiply to the determinant.',
  (t, r) => {
    if (t < 0.65) {
      let a = 0, b = 0, c = 0, d = 0, l1 = 0, l2 = 0;
      for (let k = 0; k < 400; k++) { a = r.i(-3, 6); b = r.i(-4, 5); c = r.i(-4, 5); d = r.i(-3, 6); const T = a + d, D = a * d - b * c, disc = T * T - 4 * D; const s = Math.round(Math.sqrt(disc)); if (disc > 0 && s * s === disc && (T + s) % 2 === 0) { l1 = (T - s) / 2; l2 = (T + s) / 2; break; } }
      return { prompt: `Find the eigenvalues of A = ${intMat([[a, b], [c, d]])}.`, kind: 'set', ans: [l1, l2], disp: `${iS(l1)}, ${iS(l2)}`, note: 'Separate the eigenvalues with commas.', steps: [`Trace = ${iS(a + d)}, determinant = ${iS(a * d - b * c)}.`, `λ² − (${iS(a + d)})λ + (${iS(a * d - b * c)}) = 0.`, `(λ ${l1 <= 0 ? '+' : MINUS} ${Math.abs(l1)})(λ ${l2 <= 0 ? '+' : MINUS} ${Math.abs(l2)}) = 0, so λ = ${iS(l1)} or ${iS(l2)}.`], meta: { t: 'eigen', m: [[a, b], [c, d]] } };
    }
    const dg = [r.i(-3, 5), r.i(-3, 5), r.i(-3, 5)]; if (r.f() < 0.5) dg[2] = dg[0];
    const m = [[dg[0], r.i(-4, 4), r.i(-4, 4)], [0, dg[1], r.i(-4, 4)], [0, 0, dg[2]]];
    const dist = [...new Set(dg)].sort((x, y) => x - y);
    return { prompt: `Find the distinct eigenvalues of A = ${intMat(m)}.`, kind: 'set', ans: dist, disp: dist.map(iS).join(', '), note: 'List each distinct eigenvalue once, separated by commas.', steps: ['A is upper triangular, so det(A − λI) is the product of the diagonal entries of A − λI.', `That is (${iS(dg[0])} − λ)(${iS(dg[1])} − λ)(${iS(dg[2])} − λ) = 0.`, `The distinct eigenvalues are ${dist.map(iS).join(', ')}.`], meta: { t: 'eigen3', m } };
  });

const vec = sk('vec', 'Dot and cross products', 'Linear algebra', 10, 11.8, ['pyth'], 'Vectors in three dimensions',
  ['Dot product: u·v = u₁v₁ + u₂v₂ + u₃v₃. It is a number.', 'Perpendicular vectors have dot product 0.', 'Cross product: u × v = (u₂v₃ − u₃v₂, u₃v₁ − u₁v₃, u₁v₂ − u₂v₁).'], 'The cross product is perpendicular to both vectors.',
  (t, r) => {
    const u = [r.i(-4, 5), r.i(-4, 5), r.i(-4, 5)], v = [r.i(-4, 5), r.i(-4, 5), r.i(-4, 5)];
    const col = (x: number[]) => `@mat(${x.map(iS).join(';')})`;
    if (t < 0.34) { const d = u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; return numQ(`Find u·v where u = ${col(u)} and v = ${col(v)}.`, d, [`u·v = (${iS(u[0])})(${iS(v[0])}) + (${iS(u[1])})(${iS(v[1])}) + (${iS(u[2])})(${iS(v[2])}).`, `= ${iS(u[0] * v[0])} + ${iS(u[1] * v[1])} + ${iS(u[2] * v[2])} = ${iS(d)}.`], { meta: { t: 'dot', u, v } }); }
    if (t < 0.67) {
      let a = 1, b = 2, c = 3, d = 1, e = 2, k = 0;
      for (let n = 0; n < 500; n++) { a = r.i(-4, 4); b = pickNZ(r, -4, 4); c = r.i(-4, 4); e = pickNZ(r, -4, 4); k = r.i(-5, 5); const num = -(a * c) - k * e; if (num % b === 0 && Math.abs(num / b) <= 6) { d = num / b; break; } }
      return numQ(`Find k so that u = ${col([a, b, k])} and v = ${col([c, d, e])} are perpendicular.`, k, [`Perpendicular means u·v = 0.`, `${iS(a * c)} + ${iS(b * d)} + k(${iS(e)}) = 0.`, `k = ${iS(k)}.`], { meta: { t: 'perp', u: [a, b], v: [c, d], e } });
    }
    const x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    return { prompt: `Find u × v where u = ${col(u)} and v = ${col(v)}.`, kind: 'tuple', col: true, ans: x, disp: col(x), steps: [`First: (${iS(u[1])})(${iS(v[2])}) − (${iS(u[2])})(${iS(v[1])}) = ${iS(x[0])}.`, `Second: (${iS(u[2])})(${iS(v[0])}) − (${iS(u[0])})(${iS(v[2])}) = ${iS(x[1])}.`, `Third: (${iS(u[0])})(${iS(v[1])}) − (${iS(u[1])})(${iS(v[0])}) = ${iS(x[2])}.`], meta: { t: 'cross', u, v } };
  });

const proj = sk('proj', 'Projection onto a vector', 'Linear algebra', 11.2, 12.6, ['vec'], 'Orthogonal projection',
  ['The projection of u onto v is ((u·v) / (v·v)) v.', 'Compute the two dot products first.', 'Multiply v by that fraction. Enter each component as a fraction if needed.'], 'The leftover u − proj is perpendicular to v.',
  (t, r) => {
    const u = [r.i(-4, 6), r.i(-4, 6)], v = [pickNZ(r, -3, 4), pickNZ(r, -3, 4)];
    const uv = u[0] * v[0] + u[1] * v[1], vv = v[0] * v[0] + v[1] * v[1]; const f = fr(uv, vv);
    const p = [fmulF(f, fr(v[0])), fmulF(f, fr(v[1]))];
    const col = (x: number[]) => `@mat(${x.map(iS).join(';')})`;
    return { prompt: `Find the projection of u = ${col(u)} onto v = ${col(v)}.`, kind: 'tuple', col: true, ans: p.map(frVal), disp: `@mat(${p.map(frS).join(';')})`, note: 'Enter each component as an integer or a fraction.', steps: [`u·v = ${iS(uv)} and v·v = ${iS(vv)}.`, `Scale factor ${frS(f)}.`, `${frS(f)} × ${col(v)} = @mat(${p.map(frS).join(';')}).`], meta: { t: 'proj', u, v } };
  });

const rank = sk('rank', 'Rank of a matrix', 'Linear algebra', 11, 12.8, ['det'], 'Rank by row reduction',
  ['Row reduce the matrix to echelon form.', 'The rank is the number of non-zero rows left.', 'Rank is also the size of the largest square block with non-zero determinant.'], 'Rank can never exceed the smaller of rows and columns.',
  (t, r) => {
    const rows = t < 0.5 ? 3 : 3, cols = t < 0.5 ? 3 : 4; let m: number[][] = [];
    const want = r.i(1, 3);
    // build as product of (rows x want)(want x cols) so the rank is controlled
    const A = rm(r, rows, want, -2, 3), B = rm(r, want, cols, -2, 3);
    m = A.map(row => B[0].map((_, j) => row.reduce((s, v, k) => s + v * B[k][j], 0)));
    const rk = matRank(m);
    return numQ(`Find the rank of ${intMat(m)}.`, rk, ['Row reduce, using row operations that do not change the rank.', `The echelon form has ${rk} non-zero ${rk === 1 ? 'row' : 'rows'}.`, `So the rank is ${rk}.`], { meta: { t: 'rank', m } });
  });
export function matRank(m: number[][]): number {
  const a: Fr[][] = m.map(row => row.map(v => fr(v))); let rank = 0; const rows = a.length, cols = a[0].length;
  for (let c = 0; c < cols && rank < rows; c++) {
    let p = -1; for (let i = rank; i < rows; i++) if (a[i][c].n !== 0) { p = i; break; }
    if (p < 0) continue; [a[rank], a[p]] = [a[p], a[rank]];
    for (let i = rank + 1; i < rows; i++) { const f = fdivF(a[i][c], a[rank][c]); for (let j = c; j < cols; j++) a[i][j] = fsub(a[i][j], fmulF(f, a[rank][j])); }
    rank++;
  }
  return rank;
}

const snf = sk('snf', 'Smith normal form', 'Linear algebra', 13.4, 15.2, ['det', 'hcflcm'], 'Smith normal form of an integer matrix',
  ['The diagonal entries d₁ | d₂ | ... divide each other, and d₁ is the gcd of all entries.', 'd₁d₂ is the gcd of all 2 by 2 minors, and so on.', 'The product of all diagonal entries is the absolute value of the determinant.'], 'Use determinantal divisors: Δk = gcd of the k by k minors, and dk = Δk / Δk−1.',
  (t, r) => {
    let m: number[][] = []; let d: number[] = [];
    for (let n = 0; n < 200; n++) { m = rm(r, 2, 2, -6, 8); d = snf2(m); if (d[1] !== 0 && d[0] > 0) break; }
    return { prompt: `Find the Smith normal form diagonal (d₁, d₂) of ${intMat(m)}, where d₁ divides d₂.`, kind: 'tuple', ans: d, disp: `(${d[0]}, ${d[1]})`, note: 'Both entries are positive integers.', steps: [`Δ₁ = gcd of all entries = ${d[0]}.`, `Δ₂ = |det| = ${d[0] * d[1]}.`, `d₁ = Δ₁ = ${d[0]} and d₂ = Δ₂ / Δ₁ = ${d[1]}.`], meta: { t: 'snf', m } };
  });
export function snf2(m: number[][]): number[] { const g = gcdN(gcdN(m[0][0], m[0][1]), gcdN(m[1][0], m[1][1])); const D = Math.abs(m[0][0] * m[1][1] - m[0][1] * m[1][0]); return g === 0 ? [0, 0] : [g, D / g]; }

const critpt = sk('critpt', 'Critical points of two variables', 'Linear algebra', 11.5, 13.2, ['diff', 'simult'], 'Stationary points',
  ['Set both partial derivatives to 0.', 'That gives two linear equations in x and y for a quadratic f.', 'Solve them together. Enter fractions if needed.'], 'For f = ax² + bxy + cy² + dx + ey, f_x = 2ax + by + d and f_y = bx + 2cy + e.',
  (t, r) => {
    let a = 1, b = 1, c = 1, d = 1, e = 1, D = 0;
    for (let n = 0; n < 300; n++) { a = pickNZ(r, -3, 4); c = pickNZ(r, -3, 4); b = r.i(-3, 3); d = r.i(-6, 6); e = r.i(-6, 6); D = 4 * a * c - b * b; if (D !== 0) break; }
    // 2a x + b y = -d ; b x + 2c y = -e
    const x = fr(-d * 2 * c + b * e, D), y = fr(-2 * a * e + b * d, D);
    const term = (co: number, s: string, first: boolean) => co === 0 ? '' : `${first ? (co < 0 ? MINUS : '') : (co < 0 ? ` ${MINUS} ` : ' + ')}${Math.abs(co) === 1 && s ? '' : Math.abs(co)}${s}`;
    const f = [term(a, 'x²', true), term(b, 'xy', false), term(c, 'y²', false), term(d, 'x', false), term(e, 'y', false)].join('').replace(/^ \+ /, '');
    return { prompt: `Find the stationary point of f(x, y) = ${f}.`, kind: 'tuple', ans: [frVal(x), frVal(y)], disp: `(${frS(x)}, ${frS(y)})`, note: 'Enter x then y, as integers or fractions.', steps: [`f_x = ${iS(2 * a)}x ${b < 0 ? MINUS : '+'} ${Math.abs(b)}y ${d < 0 ? MINUS : '+'} ${Math.abs(d)} = 0.`, `f_y = ${iS(b)}x ${c < 0 ? MINUS : '+'} ${Math.abs(2 * c)}y ${e < 0 ? MINUS : '+'} ${Math.abs(e)} = 0.`, `Solving: x = ${frS(x)}, y = ${frS(y)}.`], meta: { t: 'critpt', a, b, c, d, e } };
  });

const classify = sk('classify', 'Classify a stationary point', 'Linear algebra', 11.8, 13.4, ['critpt'], 'Second derivative test',
  ['Find f_xx, f_yy and f_xy at the point.', 'Compute D = f_xx f_yy − (f_xy)².', 'D > 0 and f_xx > 0: minimum. D > 0 and f_xx < 0: maximum. D < 0: saddle point.'], 'If D = 0 the test says nothing.',
  (t, r) => {
    let a = 1, b = 0, c = 1, D = 1;
    for (let n = 0; n < 300; n++) { a = pickNZ(r, -3, 3); c = pickNZ(r, -3, 3); b = r.i(-4, 4); D = 4 * a * c - b * b; if (D !== 0) break; }
    const ans = D < 0 ? 2 : a > 0 ? 0 : 1;
    const term = (co: number, s: string, first: boolean) => co === 0 ? '' : `${first ? (co < 0 ? MINUS : '') : (co < 0 ? ` ${MINUS} ` : ' + ')}${Math.abs(co) === 1 ? '' : Math.abs(co)}${s}`;
    const f = [term(a, 'x²', true), term(b, 'xy', false), term(c, 'y²', false)].join('');
    return { prompt: `The function f(x, y) = ${f} has a stationary point at the origin. What is it?`, kind: 'mc', choices: ['Minimum', 'Maximum', 'Saddle point'], ans, disp: ['Minimum', 'Maximum', 'Saddle point'][ans], steps: [`f_xx = ${iS(2 * a)}, f_yy = ${iS(2 * c)}, f_xy = ${iS(b)}.`, `D = (${iS(2 * a)})(${iS(2 * c)}) − (${iS(b)})² = ${iS(D)}.`, D < 0 ? 'D < 0, so it is a saddle point.' : a > 0 ? 'D > 0 and f_xx > 0, so it is a minimum.' : 'D > 0 and f_xx < 0, so it is a maximum.'], meta: { t: 'classify', a, b, c } };
  });

const dirder = sk('dirder', 'Gradient and directional derivative', 'Linear algebra', 11, 12.6, ['diff'], 'Directional derivatives',
  ['The gradient is ∇f = (f_x, f_y).', 'The unit direction is the vector divided by its length.', 'Directional derivative = ∇f · (unit vector).'], 'With the vector (3, 4) the length is 5.',
  (t, r) => {
    const trip = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [-3, 4, 5], [3, -4, 5], [6, 8, 10]]);
    const a = r.i(-3, 3), b = r.i(-3, 3), px = r.i(-2, 3), py = r.i(-2, 3), c = pickNZ(r, -3, 3), d = pickNZ(r, -3, 3);
    // f = c x^2 y + d x y^2 + a x + b y
    const fx = 2 * c * px * py + d * py * py + a, fy = c * px * px + 2 * d * px * py + b;
    const val = fr(fx * trip[0] + fy * trip[1], trip[2]);
    return fracQ(`Let f(x, y) = ${iS(c)}x²y ${d < 0 ? MINUS : '+'} ${Math.abs(d)}xy² ${a < 0 ? MINUS : '+'} ${Math.abs(a)}x ${b < 0 ? MINUS : '+'} ${Math.abs(b)}y. Find the rate of change of f at (${iS(px)}, ${iS(py)}) in the direction of the vector (${iS(trip[0])}, ${iS(trip[1])}).`, val, [`f_x = ${iS(fx)} and f_y = ${iS(fy)} at the point.`, `The length of (${iS(trip[0])}, ${iS(trip[1])}) is ${trip[2]}.`, `(${iS(fx)})(${iS(trip[0])}) + (${iS(fy)})(${iS(trip[1])}) = ${iS(fx * trip[0] + fy * trip[1])}, divided by ${trip[2]}.`], { meta: { t: 'dirder', a, b, c, d, px, py, dir: trip } });
  });

export const skillsLA: Skill[] = [detS, matmul, matinv, vec, proj, eigen, rank, dirder, critpt, classify, snf];
void fadd; void mat; void lerp;
