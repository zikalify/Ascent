// Additional teaching steps for forms the original introductions did not fully explain.
// Checked by skill ID so a renamed or forgotten guide cannot silently lose its lesson.
export const guideExamples: Record<string, string[]> = {
  addsub: [
    'Place value: in 304 there are 3 hundreds, 0 tens and 4 ones. Line up the right edges before subtracting.',
    'Try 304 − 78. Trade one hundred for 10 tens, then trade one of those tens for 10 ones. Now you have 2 hundreds, 9 tens and 14 ones.',
    'Subtract by column: 14 − 8 = 6 ones, 9 − 7 = 2 tens, and 2 − 0 = 2 hundreds. The answer is 226. Check: 226 + 78 = 304.'
  ],
  mult: [],
  divi: [
    'The divisor is the number you divide by. In 17 ÷ 5 the divisor is 5. Three groups of 5 use 15, leaving 2. That is 3 remainder 2, or 3 + 2/5 if you can split the leftover.'
  ],
  negs: [
    'Subtracting undoes adding. Adding −3 moves three places left, so subtracting −3 moves three places right: 2 − (−3) = 5.',
    'Division undoes multiplication: since 6 × (−3) = −18, (−18) ÷ (−3) = 6, and (−18) ÷ 6 = −3.'
  ],
  bidmas: [
    'Brackets tell you which part to treat as one number. A power counts repeated factors: 2^3 means 2 × 2 × 2, not 2 × 3.',
    'Try 24 ÷ 3 × (5 − 3) + 2^2. The brackets give 2 and the power gives 4. Division and multiplication tie, so go left to right: 24 ÷ 3 = 8, then 8 × 2 = 16. Finally 16 + 4 = 20.'
  ],
  hcflcm: [
    'A factor divides with no remainder. Find factors in pairs: 18 = 1 × 18 = 2 × 9 = 3 × 6; stop when the pairs start repeating. The largest factor shared with 12 is 6.',
    'For the smallest common multiple of 12 and 18, compute 12 × 18 ÷ 6. Divide first: 12 ÷ 6 = 2, then 2 × 18 = 36. Check that 36 divides exactly by both.'
  ],
  powers: [
    'For a nonzero base the powers step down by dividing by the base: 3^2 = 9, 3^1 = 3, 3^0 = 1. This argument does not apply to 0 because you cannot divide by 0.',
    'For sqrt(121), start near a known square: 10^2 = 100 and 11^2 = 121, so sqrt(121) = 11. The square-root sign asks for the nonnegative root.'
  ],
  stdform: [
    'An exponent tells how many steps to scale by 10. To write 0.0048, use 4.8 as the first number: 1 ≤ 4.8 < 10. Then 4.8 ÷ 10 ÷ 10 ÷ 10 = 0.0048, so the exponent is −3. Type 4.8×10^−3.'
  ],
  fsimp: [
    'Try common small factors first: 2 if both are even, 3 if each digit sum is a multiple of 3, and 5 if both end in 0 or 5. For 18/24, dividing by 2 gives 9/12, then dividing by 3 gives 3/4. Both divisions group equal numbers of old pieces into each new piece, so the share does not change.'
  ],
  fadd: [
    'For 5/6 − 1/4, list multiples of 6 and 4 until they meet at 12. Multiply top and bottom by the same number: 5/6 = 10/12 and 1/4 = 3/12. Subtract the tops: 10/12 − 3/12 = 7/12.'
  ],
  fmul: [
    'Reciprocal means flip the top and bottom. Dividing 3 by 1/2 asks how many halves fit into 3: two per whole, so 3 ÷ 1/2 = 3 × 2 = 6.',
    'For 3/8 × 4/9, simplify 3 against 9 to 1 and 3, and 4 against 8 to 1 and 2. Then multiply: 1/2 × 1/3 = 1/6.'
  ],
  fof: [],
  perc: [
    'The first digit past the dot counts tenths; the second counts hundredths. Dividing 45 by 10 changes 45 ones into 45 tenths, which is 4.5. For 12% of £45, 10% is £4.50 and 1% is £0.45. Add £4.50 + £0.45 + £0.45 = £5.40. Enter 5.40, since the currency is shown.'
  ],
  fdp: [],
  pchg: [
    'A 5% cut leaves 95% of the price. Since percent means out of 100, 95% = 95/100 = 19/20 after dividing both by 5.',
    'For compound growth, each year starts from the previous year’s result. At 12% a year, £80 becomes £80 × 1.12 = £89.60, then £89.60 × 1.12 = £100.352. To two decimal places the third decimal digit is 2, so enter 100.35.'
  ],
  ratio: [
    'The colon compares quantities in the written order. To reduce 12:18, divide both sides by 6: 12 ÷ 6 = 2 and 18 ÷ 6 = 3. So 12:18 = 2:3, not 3:2.'
  ],
  speed: [
    '20 minutes is 20/60 = 1/3 of an hour. At 45 km/h, that is 45 × 1/3 = 15 km. In reverse, 15 km in 20 minutes means three lots of 15 km in 60 minutes, or 45 km/h.'
  ],
  subst: [
    'Putting symbols or brackets next to each other means multiply. In x² + xy − y with x = −2 and y = 3, substitute to get (−2)^2 + (−2)(3) − 3. Evaluate the products: 4 − 6 − 3 = −5.'
  ],
  simplify: [
    'The coefficient is the number multiplying a term; x² means 1x² and −x² means −1x². In 4x² − x² + 6x, combine only the squared terms to give 3x² + 6x. The x term has a different power.'
  ],
  expand: [
    'In (x − 3)(x − 2), the four products are x², −2x, −3x and 6 because (−3)(−2) = 6. Adding them gives x² − 5x + 6.'
  ],
  linear: [
    '3x means 3 times x. For 5x + 2 = 2x + 11, subtract 2x from each side: 3x + 2 = 11. Subtract 2: 3x = 9. Divide by 3: x = 3. Both original sides then equal 17.',
    'Try 4(x + 2) − 2(x − 3) = 20. Expand the first bracket to 4x + 8. The minus in front of the second bracket means multiply both terms by −2: (−2) times x is −2x and (−2) times −3 is +6.',
    'Now 4x + 8 − 2x + 6 = 20. Group the x terms and then the numbers: 2x + 14 = 20. Subtract 14 from each side: 2x = 6. Divide by 2: x = 3. Check: 4(3 + 2) − 2(3 − 3) = 20.'
  ],
  factorise: [
    'When the squared term has a coefficient, try splitting the middle term. For 3x² − 8x − 3, multiply the end coefficients: 3 × (−3) = −9. The numbers −9 and 1 multiply to −9 and add to −8.',
    'Rewrite as 3x² − 9x + x − 3. Group the first two and last two: 3x(x − 3) + 1(x − 3). Pull out the common bracket: (3x + 1)(x − 3). Expanding gives 3x² − 9x + x − 3, as required.'
  ],
  quad: [
    'A product can be zero only if a factor is zero: if both factors were nonzero, dividing by one would force the other to be zero.',
    'Try 2x² − 10x + 12 = 0. Divide both sides by 2 to get x² − 5x + 6 = 0. The factors are (x − 2)(x − 3), so either x − 2 = 0 or x − 3 = 0. Enter 2, 3.'
  ],
  simult: [],
  rearr: [
    'You can clear a denominator by multiplying both sides by it: if R = S/4 + A, first subtract A, then multiply by 4 to get S = 4(R − A). For a squared unknown, two signs may be possible. A radius is nonnegative, so only the positive root fits a positive area.'
  ],
  ineq: [
    'The signs ≤ and ≥ allow equality too. In the negative-coefficient example, try x = −5: the left side is 13, greater than 11. At x = −3 it is 9. This checks that the answer really is x < −4, the left side of −4 on a number line.'
  ],
  seq: [
    'A term is one number in the list; its position starts at 1. For 5, 8, 11, add 3 each step. Position n is 5 + 3(n − 1) = 3n + 2. Term 50 is 3 × 50 + 2 = 152.'
  ],
  perim: [
    'Square units count how many 1-by-1 squares fill an area. A perpendicular height meets the base at a right angle; do not use the slanted side instead.',
    'For an L shape formed by cutting a 3 cm by 2 cm corner out of an 8 cm by 5 cm rectangle, subtract areas: 8 × 5 − 3 × 2 = 40 − 6 = 34 cm². Its boundary replaces two outside edges by equal inside lengths, so the perimeter remains 8 + 5 + 8 + 5 = 26 cm.'
  ],
  angles: [
    'A polygon is a closed shape made of straight sides. An interior angle is measured inside a corner. From one corner of a convex hexagon, draw diagonals to split it into four triangles. Each has 180°, so the six inside angles add to (6 − 2) × 180° = 720°.'
  ],
  circle: [
    'The sign ≈ means approximately equal. At diameter 6 cm the radius is 3 cm, so the area is π × 3² = 9π cm². Use the π key on a calculator for 28.274… . For one decimal place, keep the 2 in the tenths place and look at the next digit, 7: round to 28.3 cm².'
  ],
  pyth: [],
  trig: [
    'A ratio here divides one side length by another. The adjacent side touches the chosen angle but is not the hypotenuse. If the opposite is 3 and the adjacent is 4, tan(x) = 3/4 = 0.75. Use the inverse tan key on a calculator in degree mode to recover the angle, then round 36.869…° to 36.9°.'
  ],
  vol: [
    'A cubic centimetre is a cube 1 cm on each side. A cylinder has the same circular slice at every height. At radius 2 cm and height 7 cm, one end has area 4π cm²; multiply by 7 cm: 28π ≈ 87.965 cm³, or 88 cm³ to the nearest whole number.'
  ],
  gradient: [
    'The horizontal x-axis tells how far left or right; the vertical y-axis tells how far up or down. Read a line at a given x by moving vertically from that x to the line, then horizontally to the y labels.',
    'For points (−1, 4) and (2, −2), x increases by 2 − (−1) = 3 while y changes by −2 − 4 = −6. Slope is −6 ÷ 3 = −2: two down per one right.'
  ],
  average: [
    'To sort, write smallest to largest. For 9, 2, 12, 4 that gives 2, 4, 9, 12. The midpoint of the middle values 4 and 9 is (4 + 9) ÷ 2 = 13 ÷ 2 = 6.5.'
  ],
  bars: [
    'Read the numbers on the upright axis. If the first two labels are 0 and 2, each horizontal grid interval counts 2. A bar three intervals tall shows 3 × 2 = 6.'
  ],
  prob: [
    'P(red) means the chance of drawing red. Dividing favourable outcomes by all outcomes works when the outcomes are equally likely. With 3 red and 2 blue equally likely draws, first red has chance 3/5. After taking one red out, second red has chance 2/4. Multiply: 3/5 × 2/4 = 6/20 = 3/10.'
  ],
  counting: [
    'Factorial means multiply the positive integers up to the given number, so 3! = 3 × 2 × 1 = 6. For an unordered team of 3 from 7, the ordered picks give 7 × 6 × 5 = 210. Each team is counted 6 times, so divide by 6. Cancel the 6 first to get 7 × 5 = 35.'
  ],
  surds: [
    'Try square divisors such as 4, 9, 16 and 25. The largest square divisor of 63 is 9. Since 63 ÷ 9 = 7 and sqrt(9) = 3, this gives:\nsqrt(63) = 3sqrt(7)\nTo subtract matching roots, subtract the numbers in front:\n5sqrt(7) − 3sqrt(7) = 2sqrt(7)'
  ],
  logs: [
    'The base must be positive and not 1; the number inside a real log must be positive. Combine only logs of the same base. For base 2: log_2(4) − log_2(8) = log_2(4/8) = log_2(1/2) = −1, since 2^(−1) = 1/2.'
  ],
  diff: [
    'Slope measures change up per unit across. At a smooth stationary point it is zero. For y = x² − 6x + 4, the derivative is 2x − 6. Set it to zero: 2x = 6, so x = 3. If the point itself is asked for, substitute to get y = 9 − 18 + 4 = −5, giving (3, −5).'
  ],
  integ: [
    'The dx says the integration variable is x. Limits tell you the start and end. For @int(1|3) 2x dx, the antiderivative is x², so the result is 3² − 1² = 9 − 1 = 8. The power rule does not apply to x^(−1); for it use ln|x| on intervals that avoid 0.'
  ],
  trigv: [
    'Cut an equilateral triangle of side 2 in half. The hypotenuse is 2, the short leg is 1 and the remaining leg is sqrt(4 − 1) = sqrt(3). At 30°, sine is opposite over hypotenuse, so it is 1/2; cosine is sqrt(3)/2.',
    'On the unit circle the signs come from the coordinates: cosine is horizontal and sine is vertical. For sin(x) = 1/2 between 0° and 360°, the angles are 30° and 150°. For sin(x) = 0, both 0° and 360° count if both endpoints are included, along with 180°.'
  ],
  plotpts: [],
  plotline: [],
  plotroots: [
    'The x-axis is the zero-height line, so use y = 0. If (x − 2)(x + 3) = 0, the first bracket gives x = 2 and the second gives x = −3. Each makes the whole product zero. Tap (2, 0) and (−3, 0).'
  ],
  plotint: [
    'In the example, subtract 3x and add 2 on both sides to get x² − 3x + 2 = 0. After factoring, substitute each x into y = 3x − 2: 3 × 1 − 2 = 1 and 3 × 2 − 2 = 4. Both curves have those heights at those positions.'
  ],
  det: [
    'Bars around the whole square array mean determinant, one signed number. To expand a 3×3 determinant across the top, cover each entry’s row and column to make its 2×2 minor. Multiply each minor determinant by its covered entry, with signs +, −, +.',
    'For @mat(2,1,3;1,0,2;4,1,1), the three minor determinants are 0×1 − 2×1 = −2, 1×1 − 2×4 = −7, and 1×1 − 0×4 = 1. The result is 2(−2) − 1(−7) + 3(1) = 6.'
  ],
  matmul: [
    'Size is rows by columns. A 2×3 array can multiply a 3×2 array because the inner sizes match. The result is 2×2, from the outer sizes.',
    'Take @mat(1,2,0;0,1,3) times @mat(2,1;1,0;1,2). Row 1 with column 1 gives 1×2 + 2×1 + 0×1 = 4. Row 1 with column 2 gives 1×1 + 2×0 + 0×2 = 1.',
    'Row 2 gives 0×2 + 1×1 + 3×1 = 4 and 0×1 + 1×0 + 3×2 = 6. Enter @mat(4,1;4,6) one cell at a time. Reversing the order instead produces a 3×3 array.'
  ],
  matinv: [
    'For @mat(2,1;0,3), the determinant is 2×3 − 1×0 = 6. Swap the diagonal entries, negate the other two, then divide every entry by 6. The inverse is @mat(@(1|2),@(-1|6);0,@(1|3)).',
    'Multiplying the original by this inverse gives 2×(1/2) = 1 in the upper left, 2×(−1/6) + 1×(1/3) = 0 in the upper right, 0 in the lower left, and 3×(1/3) = 1 in the lower right. That is the do-nothing identity matrix.'
  ],
  vec: [
    'Two nonzero vectors are perpendicular when their dot product is 0. In (2, k) · (3, −2) = 0, this gives 6 − 2k = 0, so k = 3.',
    'A cross product has three entries. For u = (1, 2, 3) and v = (0, 1, 2), its first entry uses the second and third coordinates: 2×2 − 3×1 = 1. Its second uses third then first: 3×0 − 1×2 = −2. Its third uses first then second: 1×1 − 2×0 = 1. Enter (1, −2, 1).'
  ],
  proj: [
    'To project (2, 1) onto (1, 2), first find the dot product: 2×1 + 1×2 = 4. The second vector’s squared length is 1² + 2² = 5. The projection vector is (4/5)(1, 2) = (4/5, 8/5).',
    'A unit vector has length 1. The signed scalar projection is the dot product with the unit direction (1/sqrt(5), 2/sqrt(5)), so it is 4/sqrt(5). The scalar is one number; the vector has both components.'
  ],
  eigen: [
    'An upper triangular matrix has zeros below its diagonal. Write A − λI by subtracting λ only on the diagonal. For @mat(2,4,1;0,-1,7;0,0,2) the determinant is (2 − λ)(−1 − λ)(2 − λ), because the matrix stays triangular.',
    'The product is zero at λ = 2 or λ = −1. The repeated factor gives the eigenvalue 2 twice if counting multiplicity. If asked for the distinct eigenvalues, enter −1, 2 once each.'
  ],
  rank: [
    'A pivot is the first nonzero entry of a row after using earlier rows to clear entries beneath their pivots. Counting pivots gives rank for a rectangular matrix too.',
    'In @mat(1,2,3,4;2,4,7,9;3,6,10,13), subtract twice row 1 from row 2 and three times row 1 from row 3. Both new rows are (0, 0, 1, 1). Subtract the new row 2 from row 3 to get a zero row. Pivots in columns 1 and 3 give rank 2.'
  ],
  dirder: [
    'For a term 2xy², the x derivative is 2y², holding y fixed; the y derivative is 4xy, holding x fixed. At (1, −2) these are 8 and −8. The direction (3, 4) has length 5, so the directional derivative is (8×3 + (−8)×4)/5 = −8/5.'
  ],
  critpt: [
    'For f(x, y) = 2x² + 3y² − 2x + y, the slopes along the two axes are f_x = 4x − 2 and f_y = 6y + 1. Set both to zero: 4x = 2 and 6y = −1. The point is (1/2, −1/6), with x first.'
  ],
  classify: [
    'The Hessian puts the second derivatives in a square array: f_xx and f_yy on the diagonal and the mixed derivative f_xy in the other two cells. For f = x² + 3xy + y² they are 2, 2 and 3, so its determinant is 2×2 − 3² = −5. A negative determinant means the surface curves up in some directions and down in others: a saddle.'
  ],
  snf: [
    'A diagonal matrix has zeros off the top-left to bottom-right diagonal. For the 2×2 questions, first find the greatest common divisor of all the entries, then the magnitude of the determinant.',
    'For @mat(6,4;2,8), the common divisor is 2 and |6×8 − 4×2| = 40. The diagonal numbers are 2 and 40/2 = 20. If the determinant is 0 but at least one entry is nonzero, the second entry is 0. If every entry is zero, both are 0.'
  ],
  partial: [
    '∂ means change with respect to one variable while holding the others still. For f = x²y³ + 4y, first take the y derivative to get 3x²y² + 4. Then differentiate in x to get 6xy². This is the mixed partial; at (2, −1) it equals 6×2×(−1)² = 12.'
  ],
  limits: [
    'For trig limits, angles must be in radians (π radians is a half-turn). Near 0, sin(u)/u approaches 1. So sin(3x)/(2x) = (3/2)[sin(3x)/(3x)] tends to 3/2.',
    'If a cosine difference gives 0/0, try 1 − cos(u) = 2sin²(u/2). For example, (1 − cos(2x))/x² = 2(sin(x)/x)² tends to 2.',
    'At infinity, divide top and bottom of a rational expression by their largest power: (3x² + 1)/(2x² − x) becomes (3 + 1/x²)/(2 − 1/x), which tends to 3/2. A quotient giving 0/0 is not a value; factor, use a known limit, or use L’Hôpital only on a suitable differentiable 0/0 or ∞/∞ quotient.'
  ],
  series: [
    'Σ tells you to add the terms as the index runs from the lower limit to the upper limit. In a telescoping sum, write 1/[n(n + 1)] as 1/n − 1/(n + 1). The first three terms sum to 1 − 1/2 + 1/2 − 1/3 + 1/3 − 1/4 = 3/4. Through N the result is 1 − 1/(N + 1).',
    'For the weighted infinite sum S = r + 2r² + 3r³ + …, multiply by r and subtract. This leaves (1 − r)S = r + r² + r³ + … = r/(1 − r) for |r| < 1. Divide once more: S = r/(1 − r)². At r = 1/3 that is (1/3)/(4/9) = 3/4.'
  ],
  cplx: [
    'To divide (2 + i)/(1 − i), multiply top and bottom by 1 + i. The top becomes 2 + 3i + i² = 1 + 3i; the bottom becomes 1 − i² = 2. Enter real part 1/2 and imaginary coefficient 3/2.',
    'To find (1 + i)^5, first square to get 2i. Square that to get (2i)² = −4, then multiply by 1 + i to get −4 − 4i. Enter −4, −4.'
  ],
  carg: [
    'Powers multiply the argument; then add or subtract full turns of 2π to get the requested representative. For (−1 + i)^3 the argument starts at 3 × 3π/4 = 9π/4. Subtract 2π to get π/4.',
    'The range −π < θ ≤ π includes π but not −π: both point left, so keeping just one gives a unique answer.'
  ],
  dint: [
    'For @int(0|1) e^x dx, e^x is its own derivative. Subtract the endpoint values: e^1 − e^0 = e − 1. Keep it exact.',
    'For @int(0|2) 2x e^(x²) dx, let u = x² so du = 2x dx. The x endpoints 0 and 2 become u endpoints 0 and 4. Now integrate @int(0|4) e^u du, giving e^4 − 1.',
    'Integration by parts reverses the product rule: ∫u dv = uv − ∫v du. For @int(0|1) x e^x dx, take u = x and dv = e^x dx. The antiderivative is x e^x − e^x. At 1 this is 0; at 0 it is −1. The difference is 1.'
  ],
  dblint: [
    'The limits nearest the expression belong to the inner integral. For @int(1|2) @int(1|3) xy dy dx, dy comes first, so treat x as fixed. The inner answer is x(3² − 1²)/2 = 4x. Integrate from x = 1 to 2: 2(2² − 1²) = 6.'
  ],
  taylor: [
    'Factorial n! means 1 × 2 × … × n; for example 3! = 6. At center 0 the coefficient of x^n is the nth derivative at 0 divided by n!.',
    'Try the coefficient of x³ in sin(3x). Start with sin(u) = u − u³/3! + … and substitute u = 3x. The x³ term is −(3x)³/6 = −27x³/6. Enter the coefficient −9/2.'
  ],
  ode: [
    'For y′ = 2xy with y(0) = 3, divide by y near the positive starting value: dy/y = 2x dx. Integrate to get ln(y) = x² + C. Exponentiate: y = A e^(x²). At 0, y = A = 3, so y(1) = 3e.',
    'Two primes in y″ mean differentiate twice. For y″ − 3y′ + 2y = 0, try y = e^(rx). Dividing out e^(rx) leaves r² − 3r + 2 = (r − 1)(r − 2) = 0. The two roots give y = A e^x + B e^(2x).',
    'If y(0) = 1 and y′(0) = 0, then A + B = 1 and A + 2B = 0. Subtract the first equation from the second: B = −1 and A = 2. Then y(1) = 2e − e².'
  ],
  convint: [],
  improper: [
    'For I_n = @int(0|∞) x^n e^(−x) dx, use integration by parts for n ≥ 1: u = x^n and v = −e^(−x). The boundary product is 0 at 0 and tends to 0 at infinity, so I_n = n I_(n−1). The base integral I_0 is 1. Thus I_3 = 3 × 2 × 1 × 1 = 6.'
  ],
  laplace: [
    'From the definition, at s = 5 the transform of e^(2t) integrates e^(2t)e^(−5t) = e^(−3t) from 0 to infinity. The antiderivative is −e^(−3t)/3. Its upper limit is 0 and its lower value is −1/3, giving 1/3. In general this converges when s > a for e^(at).'
  ],
  fourier: [
    'For f(x) = x, the sine coefficient b_n is @(1|π) @int(−π|π) x sin(nx) dx. Parts with u = x and v = −cos(nx)/n give the antiderivative −x cos(nx)/n + sin(nx)/n².',
    'At both endpoints sine is zero, and cos(nπ) = cos(−nπ) = (−1)^n because a half-turn switches the unit circle’s left and right ends. Subtracting the lower endpoint gives −2π(−1)^n/n. Divide by π: b_n = 2(−1)^(n+1)/n. At n = 7 this is 2/7.'
  ],
  residue: [
    'The residue is the coefficient of 1/(z − a) near z = a. For (z + 2)/[(z − 1)(z + 3)] at 1, multiply by z − 1 to cancel its factor. Substitute 1 into (z + 2)/(z + 3) to get 3/4.',
    'If the top also vanishes and the factor cancels completely, the point is removable rather than a pole. For (z − 1)/[(z − 1)(z + 3)], the remaining function is regular at 1 and the residue is 0.'
  ],
  modpow: [
    'For 3^13 mod 7, build squares and reduce each time: 3² leaves 2, 3⁴ leaves 2² = 4, and 3⁸ leaves 4² = 16, remainder 2. Since 13 = 8 + 4 + 1, multiply the remainders: 2×4×3 = 24, remainder 3.',
    'For prime modulus p and a not divisible by p, a^(p−1) leaves remainder 1. Thus 3^13 mod 7 can also use 13 = 2×6 + 1 to leave the same remainder 3.'
  ],
  modinv: [
    'Find the inverse of 7 mod 26 by division: 26 = 3×7 + 5, 7 = 1×5 + 2, and 5 = 2×2 + 1. Work back: 1 = 5 − 2(7 − 5) = 3×5 − 2×7 = 3×26 − 11×7. So the inverse is −11 mod 26, which is 15. Check: 7×15 = 105 = 4×26 + 1.'
  ],
  totient: [
    'Coprime means no common factor greater than 1. Factor 36 = 2²×3². To count the divisible-by-neither numbers, remove the 1/2 share divisible by 2, and then the 1/3 share of the survivors divisible by 3. The result is 36 × (1/2) × (2/3) = 18 × 2/3 = 12.'
  ],
  crt: [
    'For remainders 2 mod 5 and 4 mod 7, write x = 2 + 5k. The second condition now says 5k ≡ 2 mod 7. The inverse of 5 is 3, since 5×3 leaves remainder 1. Thus k ≡ 6 mod 7, and the smallest nonnegative x is 2 + 5×6 = 32. If all given remainders are 0, the smallest nonnegative answer is 0.'
  ],
  quadres: [
    'For mod 7, square 1, 2 and 3: their remainders are 1, 4 and 2. Numbers 4, 5 and 6 have the same squares as −3, −2 and −1, so there are no further nonzero squares. For an odd prime p this pairing always gives (p − 1)/2 distinct nonzero squares.'
  ],
  zorder: [],
  permord: [
    'From the list [2, 1, 4, 5, 3], follow positions: 1 goes to 2 and back, while 3 goes to 4, then 5, then 3. The cycles have lengths 2 and 3, so the order is 6.',
    'A cycle of length k can be done with k − 1 swaps. Each swap contributes −1. The sign of our example is (−1)^(2−1) × (−1)^(3−1) = −1 × 1 = −1.'
  ],
  dihedral: [],
  grporder: [],
  abgroups: [
    'A cyclic group is generated by repeatedly using one element. A direct product combines groups by applying the operation to each coordinate separately. Isomorphic groups have the same operation structure, even if their elements are named differently.',
    'Example: 72 = 2³ × 3². The partitions of 3 are 3, 2 + 1 and 1 + 1 + 1; the partitions of 2 are 2 and 1 + 1. Combine any of the first 3 options with either of the last 2. There are 3 × 2 = 6 groups up to isomorphism.'
  ],
  stars: [
    'For x₁ + x₂ + x₃ = 11 with each integer at least 2, place 2 in each box first. There are 11 − 3×2 = 5 stars left and 2 dividers. Choose 2 divider positions from 7: 7×6/(2×1) = 21. Boxes with no extra stars still meet the minimum.'
  ],
  derange: [
    'Use one line per size. After D(4) = 9 and D(5) = 44, D(6) = 5(44 + 9) = 265. Then D(7) = 6(265 + 44) = 1854, D(8) = 7(1854 + 265) = 14833 and D(9) = 8(14833 + 1854) = 133496.'
  ],
  stirling: [
    'The row for 3 objects is S(3, 1) = 1, S(3, 2) = 3, S(3, 3) = 1. Build the row for 4: the outer entries are 1, while S(4, 2) = 2×3 + 1 = 7 and S(4, 3) = 3×1 + 3 = 6.',
    'A function is onto when every destination gets an object. First make the nonempty groups, then label them. For 4 objects onto 3 destinations, there are S(4, 3) × 3! = 6 × 6 = 36 functions.'
  ],
  necklace: [
    'A rotation by i places breaks n bead positions into gcd(i, n) cycles. For 6 beads moved by 2, one cycle follows 1 → 3 → 5 → 1 and the other uses 2, 4, 6. Each cycle must have a single colour. With 2 colours the rotation therefore fixes 2² = 4 colourings.'
  ],
  logic: [],
  bayes: [
    'You can draw two rows before calculating: with the condition and without it. For a prevalence of 4%, use 10,000 people: 400 in the first row, 9,600 in the second. A 75% detection rate gives 300 positives in the first row; a 5% false-positive rate gives 480 in the second. Among positives the probability is 300/(300 + 480) = 300/780 = 5/13.'
  ],
  expvar: [
    'A binomial count records how many successes occur in n independent tries, each with chance p. For 6 tries with p = 1/3, the mean is np = 2. The variance is np(1 − p) = 2 × 2/3 = 4/3.',
    'For unequal chances, use the given weights. If 1 and 3 have probabilities 1/4 and 3/4, then E(X) = 1/4 + 9/4 = 5/2 and E(X²) = 1/4 + 27/4 = 7. The variance is 7 − (5/2)² = 3/4.'
  ],
  markov: [
    'In the long run, the amount flowing from 1 to 2 balances the amount returning. If the chances are 0.2 out and 0.6 back, and x is the share in state 1, then 0.2x = 0.6(1 − x). Add 0.6x to both sides: 0.8x = 0.6. Divide to get x = 6/8 = 3/4.'
  ],
  betti: [],
  euler: [
    'A closed surface has no boundary edges. Orientable means you can consistently tell its two sides apart. The number of handles is the genus g. In these examples χ = 2 − 2g.',
    'For 3 handles, χ = 2 − 6 = −4. In reverse, if V = 8, E = 16 and F = 4, then χ = 8 − 16 + 4 = −4. Solve −4 = 2 − 2g to get 2g = 6, so g = 3.'
  ]
};
