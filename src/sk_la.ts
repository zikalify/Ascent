import { Q, Rng, Skill } from './types';
import { Fr, fr, fsub, fmulF, fdivF, fadd, frS, frVal, gcdN, iS, intMat, frMat, det, mat, MINUS, numQ, fracQ, pickNZ, lerp } from './t2';

type Gen = (t: number, r: Rng) => Q;
const sk = (id: string, name: string, topic: string, lo: number, hi: number, pre: string[], title: string, steps: string[], tip: string, gen: Gen): Skill => ({ id, name, topic, lo, hi, pre, guide: { title, steps, tip }, gen });
const rm = (r: Rng, n: number, m: number, a: number, b: number) => Array.from({ length: n }, () => Array.from({ length: m }, () => r.i(a, b)));

export const det3 = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

const detS = sk('det', 'Determinants', 'Linear algebra', 10.6, 12, ['simult'], '2×2 determinants, step by step',
  ['A matrix is a table of numbers in a grid, like [[a, b], [c, d]], where the brackets are its rows. The determinant is one number worked out from it.', 'For a 2×2 matrix [[a, b], [c, d]], the rule is: multiply the diagonal pairs and subtract. a × d minus b × c.', 'Example: find the determinant of [[2, 5], [1, 3]]. Here a = 2, b = 5, c = 1, d = 3.', 'First diagonal: 2 × 3 = 6. Second diagonal: 5 × 1 = 5.', 'Subtract: 6 - 5 = 1. The determinant is 1.', 'One line: ad - bc.', 'The determinant says whether the matrix can be undone (inverted): 0 means it cannot.'], 'Type just the number.',
  (t, r) => {
    if (t < 0.45) {
      const m = rm(r, 2, 2, -6, 9); const [[a, b], [c, d]] = m; const v = a * d - b * c;
      return numQ(`Evaluate ${det(m.map(x => x.map(iS)))}.`, v, [`Multiply the top left by the bottom right, then multiply the top right by the bottom left. Subtract the second product from the first.\n(${iS(a)}) × (${iS(d)}) = ${iS(a*d)}\n(${iS(b)}) × (${iS(c)}) = ${iS(b*c)}\n${iS(a*d)} − (${iS(b*c)}) = ${iS(v)}`], { meta: { t: 'det', m } });
    }
    const m = rm(r, 3, 3, -3, 4); const [[a, b, c], [d, e, f], [g, h, i]] = m; const v = det3(m);
    return numQ(`Evaluate ${det(m.map(x => x.map(iS)))}.`, v, [`Cover the first row and each column in turn. The uncovered numbers give a smaller determinant. Multiply each by the number you covered in the top row, and combine with signs plus, minus, plus.\n${intMat([[e,f],[h,i]])} → ${iS(e*i-f*h)}\n${intMat([[d,f],[g,i]])} → ${iS(d*i-f*g)}\n${intMat([[d,e],[g,h]])} → ${iS(d*h-e*g)}`, `= ${iS(a)}(${iS(e * i - f * h)}) − (${iS(b)})(${iS(d * i - f * g)}) + ${iS(c)}(${iS(d * h - e * g)}).`, `= ${iS(a * (e * i - f * h))} + ${iS(-b * (d * i - f * g))} + ${iS(c * (d * h - e * g))} = ${iS(v)}.`], { meta: { t: 'det', m } });
  });

const matmul = sk('matmul', 'Matrix multiplication', 'Linear algebra', 10, 11.8, ['simult'], 'Matrix multiplication',
  ['A matrix is a grid of numbers in rows and columns. Multiplying two matrices combines them into a new grid, one entry at a time.', 'Each entry of the answer is a dot product: take a row of the first matrix and a column of the second, multiply matching entries, and add the results.', 'Example: [[1, 2], [3, 4]] × [[5, 6], [7, 8]]. The top-left answer entry uses row 1 of the first (1, 2) and column 1 of the second (5, 7).', 'Multiply matching pairs and add: 1 × 5 + 2 × 7 = 5 + 14 = 19.', 'Repeat for each row-column pair: top-right is 1 × 6 + 2 × 8 = 22, bottom-left is 3 × 5 + 4 × 7 = 43, bottom-right is 3 × 6 + 4 × 8 = 50.', 'The answer is the matrix [[19, 22], [43, 50]].', 'The rule only works when the first matrix has as many columns as the second has rows. Order matters too: A × B and B × A are usually different.'], 'Fill in every entry of the product, one cell at a time.',
  (t, r) => {
    const big = t > 0.5; const A = rm(r, 2, big ? 3 : 2, -3, 5), B = rm(r, big ? 3 : 2, 2, -3, 5);
    const C = A.map(row => B[0].map((_, j) => row.reduce((s, v, k) => s + v * B[k][j], 0)));
    const e = (i: number, j: number) => `${A[i].map((v,k)=>`(${iS(v)}) × (${iS(B[k][j])})`).join(' + ')} = ${iS(C[i][j])}`;
    return { prompt: `Let A = ${intMat(A)} and B = ${intMat(B)}. Find AB.`, kind: 'matrix', dims: [2, 2], ans: C, disp: intMat(C), note: 'Enter each entry of the product.', steps: [...[[0,0],[0,1],[1,0],[1,1]].map(([i,j])=>`For row ${i+1}, column ${j+1} of the answer, pair row ${i+1} of A with column ${j+1} of B. Multiply the pairs and add.\n${e(i,j)}`)], meta: { t: 'matmul', A, B } };
  });

const matinv = sk('matinv', 'Inverse of a 2 by 2 matrix', 'Linear algebra', 10.8, 12.3, ['det'], '2×2 inverse matrices',
  ['The inverse of a matrix A, written A^-1, is the matrix that undoes it: A × A^-1 gives the identity matrix [[1, 0], [0, 1]], the matrix version of the number 1.', 'For [[a, b], [c, d]]: work out the determinant ad - bc first. The inverse is (1 ÷ determinant) × [[d, -b], [-c, a]].', 'So: swap the two diagonal entries, flip the signs of the other two, then divide every entry by the determinant.', 'Example: invert [[2, 1], [1, 1]]. The determinant is 2 × 1 - 1 × 1 = 1.', 'Swap and flip: [[1, -1], [-1, 2]]. Dividing by 1 changes nothing, so A^-1 = [[1, -1], [-1, 2]].', 'Check: [[2, 1], [1, 1]] × [[1, -1], [-1, 2]] = [[1, 0], [0, 1]].', 'If the determinant is 0, no inverse exists.'], 'Fill in every entry of the inverse. Fractions are fine.',
  (t, r) => {
    let a = 0, b = 0, c = 0, d = 0, D = 0;
    for (let k = 0; k < 100; k++) { a = r.i(-4, 6); b = r.i(-4, 6); c = r.i(-4, 6); d = r.i(-4, 6); D = a * d - b * c; if (D !== 0 && Math.abs(D) <= (t < 0.5 ? 2 : 6)) break; }
    if (D === 0) { a = 1; b = 2; c = 1; d = 3; D = 1; }
    const inv: Fr[][] = [[fr(d, D), fr(-b, D)], [fr(-c, D), fr(a, D)]];
    return { prompt: `Find the inverse of A = ${intMat([[a, b], [c, d]])}.`, kind: 'matrix', dims: [2, 2], ans: inv.map(row => row.map(frVal)), disp: frMat(inv), note: 'Enter each entry as an integer or a fraction.', steps: [`D = (${iS(a)})(${iS(d)}) − (${iS(b)})(${iS(c)}) = ${iS(D)}.`, `Swap the top-left and bottom-right entries. Change the signs of the other two.\n${intMat([[d,-b],[-c,a]])}`, `Divide each of the four entries by the determinant, ${iS(D)}.\n${frMat(inv)}`], meta: { t: 'matinv', m: [[a, b], [c, d]] } };
  });

const eigen = sk('eigen', 'Eigenvalues', 'Linear algebra', 11.2, 13.2, ['det', 'quad'], 'Eigenvalues and eigenvectors',
  ['Most vectors change direction when a matrix multiplies them. The special ones that only get stretched (or flipped) are eigenvectors, and the stretch factor is the eigenvalue.', 'For a 2×2 matrix [[a, b], [c, d]], the eigenvalues are found from the characteristic equation: λ^2 - (a + d)λ + (ad - bc) = 0. (a + d is the trace, ad - bc is the determinant.)', 'Example: find the eigenvalues of [[2, 1], [1, 2]]. The trace is 4 and the determinant is 3, so solve λ^2 - 4λ + 3 = 0.', 'Factor: (λ - 1)(λ - 3) = 0, so the eigenvalues are λ = 1 and λ = 3.', 'Each eigenvector satisfies A v = λ v: for λ = 1, the vector (1, -1) works, because [[2, 1], [1, 2]] × (1, -1) = (1, -1).'], 'Enter the eigenvalues separated by commas. List each distinct value once.',
  (t, r) => {
    if (t < 0.65) {
      let a = 0, b = 0, c = 0, d = 0, l1 = 0, l2 = 0;
      for (let k = 0; k < 400; k++) { a = r.i(-3, 6); b = r.i(-4, 5); c = r.i(-4, 5); d = r.i(-3, 6); const T = a + d, D = a * d - b * c, disc = T * T - 4 * D; const s = Math.round(Math.sqrt(disc)); if (disc > 0 && s * s === disc && (T + s) % 2 === 0) { l1 = (T - s) / 2; l2 = (T + s) / 2; break; } }
      if (l1 === l2) { a = 2; b = 1; c = 1; d = 2; l1 = 1; l2 = 3; }
      return { prompt: `Find the eigenvalues of A = ${intMat([[a, b], [c, d]])}.`, kind: 'set', ans: [l1, l2], disp: `${iS(l1)}, ${iS(l2)}`, note: 'Separate the eigenvalues with commas.', steps: [`The trace is the sum of the diagonal. The determinant is the first diagonal product minus the second.\n(${iS(a)}) + (${iS(d)}) = ${iS(a+d)}\n(${iS(a)}) × (${iS(d)}) − (${iS(b)}) × (${iS(c)}) = ${iS(a*d-b*c)}`, `λ² − (${iS(a + d)})λ + (${iS(a * d - b * c)}) = 0.`, `(λ ${l1 <= 0 ? '+' : MINUS} ${Math.abs(l1)})(λ ${l2 <= 0 ? '+' : MINUS} ${Math.abs(l2)}) = 0, so λ = ${iS(l1)} or ${iS(l2)}.`], meta: { t: 'eigen', m: [[a, b], [c, d]] } };
    }
    const dg = [r.i(-3, 5), r.i(-3, 5), r.i(-3, 5)]; if (r.f() < 0.5) dg[2] = dg[0];
    const m = [[dg[0], r.i(-4, 4), r.i(-4, 4)], [0, dg[1], r.i(-4, 4)], [0, 0, dg[2]]];
    const dist = [...new Set(dg)].sort((x, y) => x - y);
    return { prompt: `Find the distinct eigenvalues of A = ${intMat(m)}.`, kind: 'set', ans: dist, disp: dist.map(iS).join(', '), note: 'List each distinct eigenvalue once, separated by commas.', steps: ['Subtract λ from each diagonal entry. All entries below the diagonal are still zero, so the determinant is just the product of the three diagonal entries. The eigenvalues make this product zero.', `That is (${iS(dg[0])} − λ)(${iS(dg[1])} − λ)(${iS(dg[2])} − λ) = 0.`, `The distinct eigenvalues are ${dist.map(iS).join(', ')}.`], meta: { t: 'eigen3', m } };
  });

const vec = sk('vec', 'Dot and cross products', 'Linear algebra', 10, 11.8, ['pyth'], 'Vector arithmetic',
  ['A vector is a list of numbers, like (3, -2), describing a step: 3 across and -2 up.', 'Adding vectors adds matching entries: (3, -2) + (1, 5) = (4, 3). Subtracting works the same way.', 'Multiplying by a plain number (a scalar) scales every entry: 2 × (3, -2) = (6, -4).', 'The dot product of two vectors multiplies matching entries and adds: (3, -2) · (1, 5) = 3 × 1 + (-2) × 5 = 3 - 10 = -7.', 'The length of a vector comes from Pythagoras: |(3, -4)| = sqrt(3^2 + 4^2) = sqrt(25) = 5.'], 'Give the number or entry asked for; type square roots like sqrt(2) if needed.',
  (t, r) => {
    const u = [r.i(-4, 5), r.i(-4, 5), r.i(-4, 5)], v = [r.i(-4, 5), r.i(-4, 5), r.i(-4, 5)];
    const col = (x: (number | string)[]) => `@mat(${x.map(value => typeof value === 'number' ? iS(value) : value).join(';')})`;
    if (t < 0.34) { const d = u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; return numQ(`Find u·v where u = ${col(u)} and v = ${col(v)}.`, d, [`u·v = (${iS(u[0])})(${iS(v[0])}) + (${iS(u[1])})(${iS(v[1])}) + (${iS(u[2])})(${iS(v[2])}).`, `= ${iS(u[0] * v[0])} + ${iS(u[1] * v[1])} + ${iS(u[2] * v[2])} = ${iS(d)}.`], { meta: { t: 'dot', u, v } }); }
    if (t < 0.67) {
      let a = 1, b = 2, c = 3, d = 1, e = 2, k = 0;
      for (let n = 0; n < 500; n++) { a = r.i(-4, 4); b = pickNZ(r, -4, 4); c = r.i(-4, 4); e = pickNZ(r, -4, 4); k = r.i(-5, 5); const num = -(a * c) - k * e; if (num % b === 0 && Math.abs(num / b) <= 6) { d = num / b; break; } }
      return numQ(`Find k so that u = ${col([a, b, 'k'])} and v = ${col([c, d, e])} are perpendicular.`, k, [`Perpendicular means the vectors meet at a right angle. These nonzero vectors do that exactly when their dot product is 0. Multiply matching entries and add.`, `${iS(a * c)} + ${iS(b * d)} + k(${iS(e)}) = 0.`, `Move the first two products to the right, then divide by the multiplier on k.\n${iS(e)}k = ${iS(-a*c-b*d)}\nk = ${iS(k)}`], { meta: { t: 'perp', u: [a, b], v: [c, d], e } });
    }
    const x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    return { prompt: `Find u × v where u = ${col(u)} and v = ${col(v)}.`, kind: 'tuple', col: true, ans: x, disp: col(x), steps: ['For each entry, take the next two coordinates in a cycle: second and third, then third and first, then first and second. Multiply across the two vectors and subtract the reverse product.', `First: (${iS(u[1])})(${iS(v[2])}) − (${iS(u[2])})(${iS(v[1])}) = ${iS(x[0])}.`, `Second: (${iS(u[2])})(${iS(v[0])}) − (${iS(u[0])})(${iS(v[2])}) = ${iS(x[1])}.`, `Third: (${iS(u[0])})(${iS(v[1])}) − (${iS(u[1])})(${iS(v[0])}) = ${iS(x[2])}.`], meta: { t: 'cross', u, v } };
  });

const proj = sk('proj', 'Projection onto a vector', 'Linear algebra', 11.2, 12.6, ['vec'], 'Projecting one vector onto another',
  ['The projection of vector a onto vector b is the shadow a casts along b\'s direction: the part of a that points the same way as b.', 'The scalar projection (a signed length) is a · b ÷ |b|: the dot product divided by the length of b.', 'Example: project a = (3, 4) onto b = (1, 0). The dot product is 3 × 1 + 4 × 0 = 3, and |b| = 1, so the scalar projection is 3. Along the x-axis, (3, 4) casts a shadow 3 long.', 'The vector projection is the scalar projection times the unit direction b/|b|. Equivalently, multiply b by (a · b)/(b · b).', 'For a = (3, 4) and b = (2, 1): a · b = 10 and b · b = 5, so the vector projection is 2 × (2, 1) = (4, 2).'], 'Enter both components of the projection, one in each cell.',
  (t, r) => {
    const u = [r.i(-4, 6), r.i(-4, 6)], v = [pickNZ(r, -3, 4), pickNZ(r, -3, 4)];
    const uv = u[0] * v[0] + u[1] * v[1], vv = v[0] * v[0] + v[1] * v[1]; const f = fr(uv, vv);
    const p = [fmulF(f, fr(v[0])), fmulF(f, fr(v[1]))];
    const col = (x: number[]) => `@mat(${x.map(iS).join(';')})`;
    return { prompt: `Find the projection of u = ${col(u)} onto v = ${col(v)}.`, kind: 'tuple', col: true, ans: p.map(frVal), disp: `@mat(${p.map(frS).join(';')})`, note: 'Enter each component as an integer or a fraction.', steps: [`To keep only the part of u along v, find their dot product: multiply matching coordinates and add. Divide by the squared length of v to find how much to scale v.\nu·v = (${iS(u[0])}) × (${iS(v[0])}) + (${iS(u[1])}) × (${iS(v[1])}) = ${iS(uv)}\nv·v = (${iS(v[0])})² + (${iS(v[1])})² = ${iS(vv)}`, `The share of v we need is ${frS(f)}. Multiply both entries by it.`, `${frS(f)} × ${col(v)} = @mat(${p.map(frS).join(';')}).`], meta: { t: 'proj', u, v } };
  });

const rank = sk('rank', 'Rank of a matrix', 'Linear algebra', 11, 12.8, ['det'], 'Rank of a matrix',
  ['The rank of a matrix is how many of its rows (or columns) carry genuinely new information, counting duplicates and combinations as nothing new.', 'Find it by row reduction: add or subtract multiples of rows to make as many zero rows as you can. The rows left standing are the rank.', 'Example: find the rank of [[1, 2], [2, 4]]. The second row is exactly 2 × the first, so subtracting twice row 1 from row 2 leaves a zero row.', 'One row remains, so the rank is 1.', 'A 2×2 matrix has rank 2 exactly when its determinant is not zero. A zero row, or a row you can make by scaling the other one, prevents rank 2.', 'Example: [[1, 2], [3, 4]] has determinant -2, so rank 2.'], 'Type just the number.',
  (t, r) => {
    const rows = t < 0.5 ? 3 : 3, cols = t < 0.5 ? 3 : 4; let m: number[][] = [];
    const want = r.i(1, 3);
    // build as product of (rows x want)(want x cols) so the rank is controlled
    const A = rm(r, rows, want, -2, 3), B = rm(r, want, cols, -2, 3);
    m = A.map(row => B[0].map((_, j) => row.reduce((s, v, k) => s + v * B[k][j], 0)));
    const steps: string[] = [];
    const rk = matRank(m, steps);
    return numQ(`Find the rank of ${intMat(m)}.`, rk, ['Start from the leftmost column with a nonzero entry. Use that entry as a pivot: subtract a suitable multiple of its row from the rows below to make zeros beneath it. Then repeat one column and row farther along.', ...steps, `There ${rk === 1 ? 'is' : 'are'} ${rk} nonzero ${rk === 1 ? 'row' : 'rows'} left, so the rank is ${rk}.`], { meta: { t: 'rank', m } });
  });
export function matRank(m: number[][], steps?: string[]): number {
  const a: Fr[][] = m.map(row => row.map(v => fr(v))); let rank = 0; const rows = a.length, cols = a[0].length;
  for (let c = 0; c < cols && rank < rows; c++) {
    let p = -1; for (let i = rank; i < rows; i++) if (a[i][c].n !== 0) { p = i; break; }
    if (p < 0) continue;
    if (p !== rank) steps?.push(`Swap row ${p + 1} and row ${rank + 1} to put a pivot in column ${c + 1}.`);
    [a[rank], a[p]] = [a[p], a[rank]];
    for (let i = rank + 1; i < rows; i++) { const f = fdivF(a[i][c], a[rank][c]); if (!f.n) continue; for (let j = c; j < cols; j++) a[i][j] = fsub(a[i][j], fmulF(f, a[rank][j])); steps?.push(`Row ${i+1}: subtract (${frS(f)}) × row ${rank+1}. The new row is @mat(${a[i].map(frS).join(',')}).`); }
    rank++;
  }
  return rank;
}

const snf = sk('snf', 'Smith normal form', 'Linear algebra', 13.4, 15.2, ['det', 'hcflcm'], 'Smith normal form',
  ['The Smith normal form rewrites an integer matrix as a diagonal one (numbers only on the top-left to bottom-right diagonal) using whole-number row and column moves.', 'The moves allowed: swap two rows or columns, multiply a row or column by -1, and add a multiple of one row or column to another.', 'The diagonal entries d1, d2, ... must each divide the next, and they are forced: d1 is the greatest common divisor of all the entries.', 'Example: the Smith normal form of [[2, 4], [6, 8]]. All entries are even, and the gcd is 2, so d1 = 2.', 'The product d1 × d2 equals the determinant up to sign: here |2 × 8 - 4 × 6| = 8, so d2 = 8 ÷ 2 = 4.', 'The Smith normal form is [[2, 0], [0, 4]].'], 'Enter both diagonal entries, from top left to bottom right.',
  (t, r) => {
    let m: number[][] = []; let d: number[] = [];
    for (let n = 0; n < 200; n++) { m = rm(r, 2, 2, -6, 8); d = snf2(m); if (d[1] !== 0 && d[0] > 0) break; }
    if (!d[1]) { m = [[2,4],[6,8]]; d = [2,4]; }
    return { prompt: `Find the Smith normal form diagonal (d₁, d₂) of ${intMat(m)}, where d₁ divides d₂.`, kind: 'tuple', ans: d, disp: `(${d[0]}, ${d[1]})`, note: 'Both entries are positive integers.', steps: [`First find the biggest positive whole number that divides all four entries. That number is d₁: ${d[0]}.`, `The two new diagonal entries multiply to the absolute value of the original determinant.\n|(${iS(m[0][0])}) × (${iS(m[1][1])}) − (${iS(m[0][1])}) × (${iS(m[1][0])})| = ${d[0]*d[1]}`, `Divide by the first diagonal entry to find the second.\nd₂ = ${d[0]*d[1]} ÷ ${d[0]} = ${d[1]}`], meta: { t: 'snf', m } };
  });
export function snf2(m: number[][]): number[] { const g = gcdN(gcdN(m[0][0], m[0][1]), gcdN(m[1][0], m[1][1])); const D = Math.abs(m[0][0] * m[1][1] - m[0][1] * m[1][0]); return g === 0 ? [0, 0] : [g, D / g]; }

const critpt = sk('critpt', 'Critical points of two variables', 'Linear algebra', 11.5, 13.2, ['diff', 'simult'], 'Critical points',
  ['A critical point of a function f(x, y) is a point where the tangent plane is horizontal: both partial derivatives (the slopes in the x and y directions) are 0 at once.', 'The plan: work out f_x (differentiate with respect to x, treating y as a constant) and f_y (the other way round), set both to 0, and solve the pair of equations.', 'Example: find the critical point of f = x^2 + y^2 - 4x + 2y. Here f_x = 2x - 4 and f_y = 2y + 2.', 'Set each to 0: 2x - 4 = 0 gives x = 2, and 2y + 2 = 0 gives y = -1.', 'The critical point is (2, -1). The value of f there is 4 + 1 - 8 - 2 = -5.'], 'Give the coordinate or value asked for, as a number or fraction.',
  (t, r) => {
    let a = 1, b = 1, c = 1, d = 1, e = 1, D = 0;
    for (let n = 0; n < 300; n++) { a = pickNZ(r, -3, 4); c = pickNZ(r, -3, 4); b = r.i(-3, 3); d = r.i(-6, 6); e = r.i(-6, 6); D = 4 * a * c - b * b; if (D !== 0) break; }
    // 2a x + b y = -d ; b x + 2c y = -e
    const x = fr(-d * 2 * c + b * e, D), y = fr(-2 * a * e + b * d, D);
    const term = (co: number, s: string, first: boolean) => co === 0 ? '' : `${first ? (co < 0 ? MINUS : '') : (co < 0 ? ` ${MINUS} ` : ' + ')}${Math.abs(co) === 1 && s ? '' : Math.abs(co)}${s}`;
    const f = [term(a, 'x²', true), term(b, 'xy', false), term(c, 'y²', false), term(d, 'x', false), term(e, 'y', false)].join('').replace(/^ \+ /, '');
    return { prompt: `Find the stationary point of f(x, y) = ${f}.`, kind: 'tuple', ans: [frVal(x), frVal(y)], disp: `(${frS(x)}, ${frS(y)})`, note: 'Enter x then y, as integers or fractions.', steps: ['At a stationary point both slopes are zero. To find the x slope keep y fixed; to find the y slope keep x fixed. Then set each result to zero.', `f_x = ${iS(2 * a)}x ${b < 0 ? MINUS : '+'} ${Math.abs(b)}y ${d < 0 ? MINUS : '+'} ${Math.abs(d)} = 0.`, `f_y = ${iS(b)}x ${c < 0 ? MINUS : '+'} ${Math.abs(2 * c)}y ${e < 0 ? MINUS : '+'} ${Math.abs(e)} = 0.`, `Eliminate y: multiply the first equation by ${iS(2*c)} and subtract ${iS(b)} times the second. Then ${iS(D)}x = ${iS(-d*2*c+b*e)}, so x = ${frS(x)}.`, `Substitute into f_y = 0: ${iS(2*c)}y = ${iS(-e)} − (${iS(b)})(${frS(x)}), so y = ${frS(y)}.`], meta: { t: 'critpt', a, b, c, d, e } };
  });

const classify = sk('classify', 'Classify a stationary point', 'Linear algebra', 11.8, 13.4, ['critpt'], 'Classify a critical point',
  ['A critical point (where both partial derivatives are 0) can be a minimum (bowl bottom), a maximum (hill top) or a saddle (up one way, down the other).', 'The second-derivative test sorts them. Work out f_xx, f_yy and f_xy at the point, then compute D = f_xx × f_yy - (f_xy)^2.', 'D > 0 with f_xx > 0 means a minimum; D > 0 with f_xx < 0 means a maximum; D < 0 means a saddle. If D = 0, this test does not decide.', 'Example: f = x^2 + y^2 - 4x + 2y has the critical point (2, -1). Here f_xx = 2, f_yy = 2 and f_xy = 0.', 'D = 2 × 2 - 0 = 4, which is positive, and f_xx = 2 is positive, so (2, -1) is a minimum.', 'A good intuition: x^2 + y^2 is a bowl, and shifting it sideways does not change that.'], 'Choose minimum, maximum or saddle point.',
  (t, r) => {
    let a = 1, b = 0, c = 1, D = 1;
    for (let n = 0; n < 300; n++) { a = pickNZ(r, -3, 3); c = pickNZ(r, -3, 3); b = r.i(-4, 4); D = 4 * a * c - b * b; if (D !== 0) break; }
    const ans = D < 0 ? 2 : a > 0 ? 0 : 1;
    const term = (co: number, s: string, first: boolean) => co === 0 ? '' : `${first ? (co < 0 ? MINUS : '') : (co < 0 ? ` ${MINUS} ` : ' + ')}${Math.abs(co) === 1 ? '' : Math.abs(co)}${s}`;
    const f = [term(a, 'x²', true), term(b, 'xy', false), term(c, 'y²', false)].join('');
    return { prompt: `The function f(x, y) = ${f} has a stationary point at the origin. What is it?`, kind: 'mc', choices: ['Minimum', 'Maximum', 'Saddle point'], ans, disp: ['Minimum', 'Maximum', 'Saddle point'][ans], steps: ['Check how the slopes themselves change. Differentiate twice along x for f_xx, twice along y for f_yy, and once in each direction for f_xy.', `f_xx = ${iS(2 * a)}, f_yy = ${iS(2 * c)}, f_xy = ${iS(b)}.`, `D = (${iS(2 * a)})(${iS(2 * c)}) − (${iS(b)})² = ${iS(D)}.`, D < 0 ? 'D is negative. The surface bends up in some directions and down in others, so this is a saddle point.' : a > 0 ? 'D > 0 and f_xx > 0, so it is a minimum.' : 'D > 0 and f_xx < 0, so it is a maximum.'], meta: { t: 'classify', a, b, c } };
  });

const dirder = sk('dirder', 'Gradient and directional derivative', 'Linear algebra', 11, 12.6, ['diff'], 'Directional derivative',
  ['The directional derivative is the slope of a surface f(x, y) when you walk in a chosen direction, not just along an axis.', 'The formula: gradient of f dotted with the unit direction vector u. The gradient is the vector (f_x, f_y), and a unit vector has length 1.', 'Example: f = x^2 + y^2 at the point (1, 2), in the direction of (3, 4). The gradient is (2x, 2y), which at (1, 2) is (2, 4).', 'Make the direction unit: |(3, 4)| = 5, so u = (3/5, 4/5).', 'Dot them: 2 × 3/5 + 4 × 4/5 = 6/5 + 16/5 = 22/5 = 4.4.'], 'Type the number; a fraction like 22/5 is fine.',
  (t, r) => {
    const trip = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [-3, 4, 5], [3, -4, 5], [6, 8, 10]]);
    const a = r.i(-3, 3), b = r.i(-3, 3), px = r.i(-2, 3), py = r.i(-2, 3), c = pickNZ(r, -3, 3), d = pickNZ(r, -3, 3);
    // f = c x^2 y + d x y^2 + a x + b y
    const fx = 2 * c * px * py + d * py * py + a, fy = c * px * px + 2 * d * px * py + b;
    const val = fr(fx * trip[0] + fy * trip[1], trip[2]);
    return fracQ(`Let f(x, y) = ${iS(c)}x²y ${d < 0 ? MINUS : '+'} ${Math.abs(d)}xy² ${a < 0 ? MINUS : '+'} ${Math.abs(a)}x ${b < 0 ? MINUS : '+'} ${Math.abs(b)}y. Find the rate of change of f at (${iS(px)}, ${iS(py)}) in the direction of the vector (${iS(trip[0])}, ${iS(trip[1])}).`, val, [`f_x = (${iS(2*c)})xy + (${iS(d)})y² + (${iS(a)}). At (${iS(px)}, ${iS(py)}) this gives ${iS(fx)}.`, `f_y = (${iS(c)})x² + (${iS(2*d)})xy + (${iS(b)}). At the same point this gives ${iS(fy)}.`, `Find the length of the direction vector by squaring its two entries, adding and taking the square root. Divide by this length so we measure change per one unit of travel.\nsqrt((${iS(trip[0])})² + (${iS(trip[1])})²) = ${trip[2]}`, `(${iS(fx)})(${iS(trip[0])}) + (${iS(fy)})(${iS(trip[1])}) = ${iS(fx * trip[0] + fy * trip[1])}, so divide by ${trip[2]} to get ${frS(val)}.`], { meta: { t: 'dirder', a, b, c, d, px, py, dir: trip } });
  });

export const skillsLA: Skill[] = [detS, matmul, matinv, vec, proj, eigen, rank, dirder, critpt, classify, snf];
void fadd; void mat; void lerp;
