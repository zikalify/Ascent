// Fuller teaching for the undergraduate and graduate skills.
// `steps` replaces the whole guide for that skill; `add` keeps the existing guide and appends worked steps.
// Aim: someone who has never met the problem type can follow the method and then solve a different question of the same kind.
export const guideUpper: Record<string, { steps?: string[]; add?: string[]; tip?: string }> = {
  taylor: {
    steps: [
      'A Taylor series writes a function as an endless sum of powers of x: c₀ + c₁x + c₂x² + c₃x³ + … The numbers c₀, c₁, c₂ … are the coefficients. "The coefficient of x^5" means the number multiplying x^5. Here the series is built around x = 0, which is called a Maclaurin series.',
      'The general rule: the coefficient of x^n is (the nth derivative of the function at 0) divided by n!. The symbol n! (n factorial) means 1 × 2 × … × n, so 3! = 6 and 5! = 120. Example: every derivative of e^x is e^x, which equals 1 at 0, so the coefficient of x^n is 1/n!. That gives e^x = 1 + x + x²/2 + x³/6 + x⁴/24 + x⁵/120 + …',
      'You do not need to differentiate every time. Learn these five building blocks, each of which comes from that rule:',
      'e^x = 1 + x + x²/2! + x³/3! + …   (every power appears, all positive).',
      'sin x = x − x³/3! + x⁵/5! − …   (odd powers only, signs alternate). cos x = 1 − x²/2! + x⁴/4! − …   (even powers only, signs alternate).',
      '1/(1 − x) = 1 + x + x² + x³ + …   (every coefficient is 1). This is the geometric series: each term is x times the one before.',
      'ln(1 + x) = x − x²/2 + x³/3 − x⁴/4 + …   (the coefficient of x^n is (−1)^(n+1) / n). Where it comes from: the derivative of ln(1 + x) is 1/(1 + x), which is 1 − x + x² − x³ + … (the geometric series with x replaced by −x). Now go back up one level by turning each x^k into x^(k+1)/(k + 1). There is no constant term because ln(1) = 0.',
      'Substitution is the main trick. To get the series of a function of kx, write the known series and replace every x with kx. The coefficient of x^n is then multiplied by k^n. Example: e^(3x) = 1 + 3x + @((3x)^2|2) + … so the coefficient of x^5 is 3^5/5! = 243/120 = 81/40.',
      'Example with a sign: sin(−2x). Start with sin(u) = u − u³/6 + … and put u = −2x. The u³ term is −@(u³|6). Put u = −2x: (−2x)³ = −8x³, so the term is −@(−8x³|6) = @(8x³|6). The coefficient of x³ is @(8|6) = @(4|3).',
      'Example with a fraction: 1/(1 − 3x). Replace x by 3x in 1 + x + x² + x³ + … to get 1 + 3x + 9x² + 27x³ + … The coefficient of x³ is 27. For 1/(1 + x) replace x by −x: 1 − x + x² − x³ + …, so every even power has coefficient 1 and every odd power has −1.',
      'Example with a logarithm: ln(1 + 3x). Put u = 3x in ln(1 + u) = u − u²/2 + u³/3 − u⁴/4 + u⁵/5 − … The x^5 term is +@((3x)^5|5). Since (3x)^5 = 243x^5, the coefficient is @(243|5). In general the coefficient of x^n in ln(1 + kx) is (−1)^(n+1) k^n / n. For ln(1 − 3x) use k = −3: the x⁴ coefficient is (−1)^5 (−3)^4 / 4 = −81/4.',
      'A power of (1 + x), where the power m may be a fraction or negative, uses the binomial series. The coefficient of x^n is @(m(m − 1)(m − 2)⋯(m − n + 1)|n!), where the top has n factors. Example: m = 1/2 and n = 2. The top is (1/2)(−1/2) = −1/4 and 2! = 2, so the coefficient is −1/8.',
      'If the first number is not 1, pull it out first. ln(2 + x) = ln(2) + ln(1 + @(x|2)), so use the logarithm rule with k = 1/2. Likewise, because 2 − x = 2(1 − x/2), the function @(1|2 − x) equals one half times @(1|1 − x/2), which is one half times (1 + x/2 + x²/4 + …). Its x² coefficient is one half times one quarter, which is @(1|8).',
    ],
    tip: 'Match the function to a building block, substitute, then read off the coefficient.',
  },
  limits: {
    steps: [
      'A limit asks what value a formula gets close to as x gets close to a chosen number (or grows without bound). The value at that exact spot is not what is being asked. Notation: lim as x→2 of f(x) = L means f(x) is as close to L as you like when x is close to 2.',
      "First move: check whether the formula is continuous at the point. That means its nearby values approach its value there, with no jump or hole. Polynomials are continuous everywhere. A fraction of polynomials is continuous wherever the bottom is not zero. In those cases, substitute the number: for x² + 3 as x approaches 2, that gives 2² + 3 = 7.",
      'Sometimes substitution gives 0/0. That is not a value, it only means "this needs more work" (it is called an indeterminate form). The next ideas are ways to do the extra work.',
      'First idea: factor and cancel. For (x² − 1)/(x − 1) at x→1, substitution gives 0/0. Factor the top: x² − 1 = (x − 1)(x + 1). The fraction is (x − 1)(x + 1)/(x − 1). Cancelling is allowed because x is only close to 1, never equal to 1, so x − 1 is not zero. What is left is x + 1, which tends to 2. Another: (x² − 16)/(x − 4) = (x − 4)(x + 4)/(x − 4) = x + 4 → 8.',
      'Second idea: the sine limit. When u is a small angle in radians, sin(u)/u gets close to 1. To use it, make the bottom match the angle inside the sine. Example: sin(3x)/(2x) = (3/2) × sin(3x)/(3x) → (3/2) × 1 = 3/2. In the same way sin(6x)/x = 6 × sin(6x)/(6x) → 6.',
      'Third idea: the cosine limit. @(1 − cos(ax)|x²) tends to @(a²|2) as x→0. Why: there is an identity 1 − cos(u) = 2(sin(@(u|2)))². Put u = 2x to get 1 − cos(2x) = 2(sin(x))². Then @(1 − cos(2x)|x²) = 2(@(sin(x)|x))². Because @(sin(x)|x) tends to 1, the limit is 2 × 1² = 2. That matches @(a²|2) with a = 2. For a = 5 the answer is @(25|2).',
      'Fourth idea: x going to infinity. Divide every term, top and bottom, by the highest power of x. Then any piece like 1/x or 1/x² shrinks to 0. Example: (3x² + 5x)/(5x² − 3) divided top and bottom by x² gives (3 + 5/x)/(5 − 3/x²) → 3/5. Same highest power on top and bottom means the answer is the ratio of the front numbers.',
      'Fifth idea: the number e. When x→∞, (1 + k/x)^x gets close to e^k. Read off k from the number on top of the fraction, with its sign. (1 + 1/x)^x → e^1 = e. (1 − 2/x)^x → e^(−2).',
      "Sixth idea: L’Hôpital’s rule can help if the top and bottom both approach 0, or both grow without bound in magnitude. Both must have derivatives near the point on the side you approach from, and the derivative of the bottom must not be zero there (it may be zero at the point itself). For a two-sided limit, apply the conditions on both sides and check the results agree.",
      "Differentiate top and bottom separately. This is not the quotient rule. If the new fraction has a limit, that is the limit of the original fraction. Substitute only when the new fraction is continuous there. If it is still 0/0 or ∞/∞, you can repeat the rule only after checking the conditions again. Do not use it on 5/0, 3/2, or a derivative fraction with no limit.",
      'Example: the limit of (e^x − 1 − x)/x² as x→0. Substituting gives (1 − 1 − 0)/0 = 0/0. Differentiate top and bottom: @(e^x − 1|2x). Substituting gives 0/0 again, so repeat: @(e^x|2). Now putting in 0 gives 1/2. The limit is 1/2.',
      'The cosine limit again, this time by the rule: @(1 − cos(x)|x²) gives 0/0, so the rule applies. Differentiate top and bottom: @(sin(x)|2x). That is 0/0 again, so apply the rule once more: @(cos(x)|2). Now put in x = 0: cos(0) = 1, so the answer is @(1|2).',
    ],
    tip: 'Type a number or a fraction. For e-answers type e^k.',
  },
  fourier: {
    steps: [
      'A Fourier series writes a repeating pattern as a sum of waves. The numbers aₙ and bₙ are the Fourier coefficients. The coefficient bₙ says how much of the wave sin(nx) is in the pattern, and aₙ says how much of cos(nx). Here n is 1, 2, 3 and so on.',
      'On the interval from −π to π the formulas are:',
      'aₙ = @(1|π) @int(−π|π) f(x) cos(nx) dx',
      'bₙ = @(1|π) @int(−π|π) f(x) sin(nx) dx',
      'The constant term of the series is a₀/2, which is the average value of f.',
      'Shortcut using symmetry. An odd function (f(−x) = −f(x), like x) has every aₙ = 0. An even function (f(−x) = f(x), like x²) has every bₙ = 0. So for f(x) = x we only need bₙ.',
      'For f(x) = x we need this integral:',
      '@int(−π|π) x sin(nx) dx',
      'A product like x · sin(nx) cannot be integrated directly, so we use integration by parts. The rule is ∫u dv = uv − ∫v du. Choose u to be the part that gets simpler when you differentiate it, and dv to be the part you can integrate.',
      'Here u = x, so du = dx (x has become simpler). And dv = sin(nx) dx, so v = −cos(nx)/n. Check v by differentiating it: the derivative of −cos(nx)/n is sin(nx), which is what we wanted.',
      'Put these into the rule. The uv part is −x cos(nx)/n. The second part is −∫v du, which is +(1/n) ∫cos(nx) dx = sin(nx)/n². So the antiderivative is:',
      '−x cos(nx)/n + sin(nx)/n²',
      'Now put in the limits π and −π, top minus bottom. The sin(nx)/n² part is 0 at both ends, because sin of a whole number of half-turns is 0. At x = π the first part is −π cos(nπ)/n. At x = −π it is +π cos(nπ)/n, because cosine gives the same value for −nπ and nπ. Top minus bottom: −π cos(nπ)/n − π cos(nπ)/n = −2π cos(nπ)/n.',
      'Now cos(nπ). For even n you have turned a whole number of full circles and land back at 1. For odd n you end half a turn round, at −1. So cos(nπ) = (−1)^n, and the integral is −2π (−1)^n / n.',
      'Divide by π (the 1/π in the formula): bₙ = −2(−1)^n / n = 2(−1)^(n+1) / n.',
      'Use it. For n = 4: b₄ = 2(−1)^5 / 4 = −1/2. For n = 7: b₇ = 2(−1)^8 / 7 = 2/7. Even n gives a negative answer and odd n a positive one.',
    ],
    tip: 'Put n into bₙ = 2(−1)^(n+1)/n.',
  },
  residue: {
    steps: [
      "A complex function such as @(z + 2|(z − 1)(z + 3)) is a formula in z, which may be a complex number. Start by finding where the bottom is zero: here z = 1 or −3. These are candidates, not automatically poles. At both points the top is nonzero, so neither factor cancels and the function grows without bound. These are poles. If a factor cancels fully and nothing is left dividing by zero, the point is removable, not a pole.",
      "Near z = a, write the function in powers of z − a. At a pole, some of these powers are negative. The residue is the number multiplying @(1|z − a), even if there are terms with more negative powers. At a simple pole, @(1|z − a) is the only possible negative power, which is why the shortcut below works.",
      "Why residues matter: for a simple closed loop traced counterclockwise, if the function is analytic (complex differentiable nearby) on the loop and everywhere inside except at isolated poles, the integral along the loop is 2πi times the sum of the residues inside. A pole on the loop breaks this rule.",
      'Recipe for a simple pole, where the factor (z − a) appears once in the bottom. First, write the bottom as factors. Second, cover up the factor (z − a) you are interested in. Third, put z = a into everything that is left. The result is the residue.',
      'Example: @(z + 2|(z − 1)(z + 3)) at z = 1. Cover up (z − 1). What is left is @(z + 2|z + 3). Put in z = 1, which gives @(3|4). The residue at 1 is 3/4.',
      'Same function at z = −3. Cover up (z + 3), leaving @(z + 2|z − 1). Put in z = −3, which gives @(−1|−4) = @(1|4). A factor (z + 3) is the same as z − (−3), so this pole is at −3. Always put in the pole itself, not the number in the bracket.',
      'Example with a lone z in the bottom: @(z² + 2z + 2|z(z − 3)) at z = 0. Cover up z. What is left is @(z² + 2z + 2|z − 3). Put in z = 0, which gives @(2|−3) = −2/3.',
      'Why the recipe works: multiplying the function by (z − a) cancels the blow-up, and what remains is c plus terms that vanish as z gets close to a.',
      "If a single factor z − a in the bottom cancels with the top and the remaining bottom is nonzero at a, the residue is 0. Example: @(z² + 2z|(z + 2)(z + 3)) at z = −2. Factor the top as z(z + 2). Cancelling gives @(z|z + 3), which is defined at −2. There is no term with a negative power, so the residue is 0.",
    ],
    tip: 'Cover up the bottom factor, put the pole into the rest. Enter a whole number or fraction.',
  },
  laplace: {
    steps: [
      'The Laplace transform turns a function of time f(t) into a function of a new letter s. The definition is:',
      'L{f}(s) = @int(0|∞) f(t) e^(−st) dt',
      "An integral to ∞ means integrate up to a number T, then take the limit as T grows. The result must settle on a finite value for the transform to exist. In the next cases s is a real number; its allowed values depend on the function f(t).",
      'The basic integral, for k > 0: @int(0|∞) e^(−kt) dt = [−e^(−kt)/k] from 0 to ∞ = 0 − (−1/k) = 1/k. At ∞ the exponential is 0, and at 0 it is e⁰ = 1. Everything else is built from this.',
      'Case f(t) = 1. The integral of e^(−st) is 1/s, so L{1} = 1/s. At s = 4 that is 1/4.',
      "Case f(t) = e^(at). Multiply the exponentials: e^(at) · e^(−st) = e^(−(s − a)t). The basic integral needs k = s − a > 0. So the transform is 1/(s − a) only for s > a. At s = a the integrand stays 1, and at s < a it grows. In both cases the integral diverges.",
      "Example: for e^(−2t) at s = 4, a = −2. The exponent coefficient s − a is 4 + 2 = 6, so the transform is 1/6. For e^t at s = 7, s − a = 7 − 1 = 6, so the answer is also 1/6.",
      'Case f(t) = t. Use integration by parts, ∫u dv = uv − ∫v du, with u = t and dv = e^(−st) dt, so v = −e^(−st)/s. The uv part is 0 at both ends. What is left is (1/s) · ∫e^(−st) dt = (1/s)(1/s) = 1/s². So L{t} = 1/s².',
      'Repeating that step for higher powers gives L{t^n} = n!/s^(n+1). Here n! means 1 × 2 × … × n. Example: L{t²} = 2/s³, and at s = 5 that is 2/125.',
      'Summary: L{1} = 1/s and L{t^n} = n!/s^(n+1) for s > 0 (n is a nonnegative whole number). L{e^(at)} = 1/(s − a) for s > a. Pick the formula, then check the given s is allowed.',
    ],
    tip: 'Pick the matching formula, then put in the given s.',
  },
  dint: {
    add: [
      "An antiderivative is a function whose derivative gives you back the integrand. On an interval where the formulas are defined, the antiderivative of x^n is x^(n+1)/(n + 1) for n ≠ −1. The missing case x^(−1) = 1/x gives ln|x| on intervals that do not cross or touch zero.",
      "For k ≠ 0, antiderivatives of e^(kx), sin(kx), and cos(kx) are e^(kx)/k, −cos(kx)/k, and sin(kx)/k. Dividing by k cancels the factor k that you get when you differentiate. If k = 0, the integrands are just the constants 1, 0, and 1 respectively.",
      "Example: check the derivative of e^(4x)/4. It is e^(4x). From 0 to 1 the integral is e⁴/4 − 1/4 = (e⁴ − 1)/4. For 1/x from 1 to 9 the answer is ln 9 − ln 1 = ln 9, because ln 1 = 0.",
      'Integration by parts needs u and dv. Choose u as the part that gets simpler when differentiated (x becomes 1) and dv as the part you can integrate. Example: x e^(3x). u = x, dv = e^(3x) dx, so du = dx and v = e^(3x)/3. Then uv − ∫v du = x e^(3x)/3 − e^(3x)/9. At 1: e³/3 − e³/9 = 2e³/9. At 0: −1/9. Top minus bottom: 2e³/9 + 1/9 = (2e³ + 1)/9.',
      'Another by parts: x sin x from 0 to π. u = x, dv = sin x dx, v = −cos x. The antiderivative is −x cos x + ∫cos x dx = −x cos x + sin x. At π: −π(−1) + 0 = π. At 0: 0. The answer is π.',
      "Substitution means renaming part of the integrand to make the integral simpler. Take @int(0|2) @(2x|x² + 1) dx. Let u = x² + 1. Its derivative is 2x, so du = 2x dx. That is exactly the top of the fraction and the dx together. The new integrand is 1/u, with an antiderivative ln u on this positive interval.",
      "Change the endpoints as well: x = 0 gives u = 1, and x = 2 gives u = 5. Subtract the values of the new antiderivative: ln 5 − ln 1 = ln 5. If the original top were x instead of 2x, you would need a factor of one half outside the integral.",
    ],
  },
  improper: {
    add: [
      'Two patterns appear again and again. First, for k > 0: @int(0|∞) e^(−kx) dx = [−e^(−kx)/k] = 0 − (−1/k) = 1/k. Example: k = 7 gives 1/7. Second, when p > 1: @int(1|∞) @(1|x^p) dx = @(1|p − 1). Example: with p = 6 the antiderivative is −1/(5x⁵), which is 0 at ∞ and −1/5 at 1, so the answer is 0 + 1/5 = 1/5.',
      'For x^n e^(−x), integration by parts means ∫u dv = uv − ∫v du, with u = x^n (it gets simpler each time you differentiate) and dv = e^(−x) dx. Each use lowers n by 1 and multiplies by n, which is why the result is n! = 1 × 2 × … × n. So the integral of x⁵e^(−x) from 0 to ∞ is 5! = 120.',
    ],
  },
  convint: {
    add: [
      'Reading a power series: in Σ (x − a)^n / (n × b^n), the centre is a (the number in the bracket, sign flipped) and the radius is b (the number raised to the power n on the bottom). The series surely converges for a − b < x < a + b. Example: (x − 1)^n/(n × 4^n) has centre 1 and radius 4, so the open interval is −3 < x < 5.',
      'Now test each end by substituting it. Take (x − 1)^n/(n × 4^n). At x = 5 the terms are 4^n/(n 4^n) = 1/n, the harmonic series, which diverges: exclude 5. At x = −3 the terms are (−4)^n/(n 4^n) = (−1)^n/n, which alternates and shrinks to 0, so it converges: include −3. The interval is [−3, 5).',
      'Rules for the ends: terms like 1/n diverge; (−1)^n/n converges; 1/n² converges (so with n² on the bottom both ends are usually included); terms that do not shrink to 0, such as (±1)^n with no n on the bottom, diverge (so with no n on the bottom both ends are excluded). An extra (−1)^n on top swaps which end gets 1/n and which gets (−1)^n/n.',
    ],
  },
  series: {
    add: [
      'Starting index matters. Σ from n = 0 of a r^n has first term a. Starting at n = 1 the first term is a r. The sum of a geometric series with |r| < 1 is (first term)/(1 − r). Example: Σ from n = 0 of 2(−3/5)^n has first term 2 and r = −3/5, so the sum is 2/(1 + 3/5) = 2/(8/5) = 5/4.',
      'Telescoping with a bigger gap: write 1/(n(n + 3)) as (1/3)(1/n − 1/(n + 3)). Check: 1/n − 1/(n + 3) = 3/(n(n + 3)), so the 1/3 fixes it. Now list terms from n = 1: (1/3)[(1 − 1/4) + (1/2 − 1/5) + (1/3 − 1/6) + (1/4 − 1/7) + …]. Every fraction after 1, 1/2, 1/3 is cancelled later, so the sum is (1/3)(1 + 1/2 + 1/3) = (1/3)(11/6) = 11/18.',
      'A sum like n/5^n: put r = 1/5. The sum of n r^n starting at n = 1 is r/(1 − r)². That gives (1/5)/(4/5)² = (1/5)/(16/25) = 5/16. (The step before shows why: multiply S by r and subtract.)',
    ],
  },
  ode: {
    add: [
      'The simplest equation: y′ = ky. The solution is y = A e^(kx), where A is a constant. Check: differentiating gives kAe^(kx) = k y. The starting value y(0) fixes A, because e⁰ = 1. Example: y′ = 3y with y(0) = 2 gives y = 2e^(3x), so y(1) = 2e³.',
      'For y′ = kxy with a positive starting value, y stays positive. To find that solution, separate the letters: dy/y = kx dx. The antiderivative of 1/y is ln y, and the antiderivative of kx is kx²/2, so ln y = kx²/2 + C and y = A e^(kx²/2). With y′ = 4xy, y(0) = 3: A = 3, y = 3e^(2x²), y(1) = 3e².',
      'Second-order equations y″ + by′ + cy = 0. Try y = e^(rx), which has y′ = r e^(rx) and y″ = r² e^(rx). Putting that in and dividing by e^(rx) gives the characteristic equation r² + br + c = 0. If it has two distinct real roots r₁ and r₂, then y = A e^(r₁x) + B e^(r₂x). Example: y″ − 6y′ + 8y = 0 gives r² − 6r + 8 = (r − 2)(r − 4) = 0, so the roots are 2 and 4. If the two roots are equal the solution is (A + Bx)e^(rx).',
      'To use y(0) and y′(0): y(0) = A + B and y′(0) = r₁A + r₂B. Solve those two equations for A and B, then put in x = 1.',
    ],
  },
  dblint: {
    add: [
      'Worked example: @int(0|2) @int(0|3) 3x²y dy dx. Work inside out. The inner integral is in y, so x² is just a number. The antiderivative in y is 3x² · y²/2, and from 0 to 3 that is 3x² · 9/2 = 27x²/2. Now the outer integral in x: the antiderivative of 27x²/2 is 27x³/6, and from 0 to 2 that is (27/6) · 8 = 36.',
      'If the thing inside is just 1, the answer is the area of the rectangle. If a term has only x in it, the inner dy integral multiplies it by the length of the y range.',
    ],
  },
  partial: {
    add: [
      'Worked example: f(x, y) = x³y² + 4xy − 2 at (3, 3). For f_x treat y as a number. x³y² → 3x²y² (y² just sits there), 4xy → 4y, and −2 has no x so it becomes 0. So f_x = 3x²y² + 4y = 3×9×9 + 12 = 255. For f_y treat x as a number: x³y² → 2x³y, 4xy → 4x, −2 → 0. So f_y = 2x³y + 4x = 2×27×3 + 12 = 174.',
      'Mixed second derivative f_xy: differentiate f_x in y (or f_y in x; you get the same). From f_y = 2x³y + 4x, differentiate in x: 6x²y + 4 = 6×9×3 + 4 = 166. Substitute the point only at the end.',
    ],
  },
  dirder: {
    add: [
      'Full worked example: f = x²y at the point (2, 1) in the direction of (3, 4). Gradient: f_x = 2xy = 4 and f_y = x² = 4, so the gradient is (4, 4). The length of (3, 4) is 5, because 3² + 4² = 25 and 5² = 25, so the unit direction is (3/5, 4/5). Dot product: 4 × 3/5 + 4 × 4/5 = 28/5.',
      'If the direction is, say, (6, 8), its length is 10, so divide by 10: the unit vector is (3/5, 4/5). A negative answer means the function is going down in that direction.',
    ],
  },
  critpt: {
    add: [
      'When both slopes involve both letters you must solve two equations together. Example: f = x² + xy + 4y² + 4x − y. f_x = 2x + y + 4 and f_y = x + 8y − 1. Set f_x = 0: y = −4 − 2x. Put that into f_y = 0: x + 8(−4 − 2x) − 1 = 0 → x − 32 − 16x − 1 = 0 → −15x = 33 → x = −11/5. Then y = −4 + 22/5 = 2/5. The point is (−11/5, 2/5).',
    ],
  },
  classify: {
    add: [
      'For f = ax² + bxy + cy² the second derivatives are f_xx = 2a, f_yy = 2c and f_xy = b. Example: 3x² + 3xy + y². f_xx = 6, f_yy = 2, f_xy = 3, so D = 6×2 − 3² = 3. D is positive and f_xx is positive: minimum.',
      'Example: x² − 2y². f_xx = 2, f_yy = −4, f_xy = 0, D = −8, negative: saddle. Example: −2x² − xy − 3y². f_xx = −4, f_yy = −6, f_xy = −1, D = 24 − 1 = 23 positive, f_xx negative: maximum.',
    ],
  },
  eigen: {
    add: [
      'Trace = the sum of the diagonal entries; determinant = ad − bc. Example: [[2, 5], [2, 5]] has trace 7 and determinant 10 − 10 = 0. The equation is λ² − 7λ + 0 = 0, i.e. λ(λ − 7) = 0, so the eigenvalues are 0 and 7. An eigenvalue of 0 is allowed; it means the matrix squashes some direction flat.',
      'Solving λ² − Tλ + D = 0 (T = trace, D = determinant): look for two numbers that multiply to D and add to T, or use the quadratic formula.',
    ],
  },
  rank: {
    add: [
      'Full worked example: [[1,2,3],[4,5,6],[7,8,9]]. Row 2 − 4×(row 1) = (0, −3, −6). Row 3 − 7×(row 1) = (0, −6, −12). Then row 3 − 2×(new row 2) = (0, 0, 0). One zero row appears, so the rank is 3 − 1 = 2.',
    ],
  },
  det: {
    add: [
      'The signs for a 3×3 expansion alternate like a chessboard: + − + on the top row, − + − on the second, + − + on the third. Expand along the row or column with the most zeros, because zeros kill whole terms. Example: [[1,4,2],[3,0,0],[−2,−3,−3]]. Along row 2 only the 3 matters, with sign −: −3 × det[[4,2],[−3,−3]] = −3 × (4×(−3) − 2×(−3)) = −3 × (−6) = 18.',
    ],
  },
  vec: {
    add: [
      'Cross product formula for u = (u₁, u₂, u₃) and v = (v₁, v₂, v₃): (u₂v₃ − u₃v₂, u₃v₁ − u₁v₃, u₁v₂ − u₂v₁). Example: u = (1, 5, 2), v = (4, 0, 0) gives (5×0 − 2×0, 2×4 − 1×0, 1×0 − 5×4) = (0, 8, −20). The result is perpendicular to both u and v, and swapping the order flips every sign.',
    ],
  },
  proj: {
    add: [
      'Worked example: project u = (1, 6) onto v = (2, 3). u·v = 2 + 18 = 20 and v·v = 4 + 9 = 13. The projection is (20/13)(2, 3) = (40/13, 60/13).',
    ],
  },
  cplx: {
    add: [
      'Careful multiplication: (6 − 2i)(−4 + i) = 6(−4) + 6i + (−2i)(−4) + (−2i)(i) = −24 + 6i + 8i − 2i² = −24 + 14i + 2 = −22 + 14i, because i² = −1 turns −2i² into +2. Powers: i² = −1, i³ = −i, i⁴ = 1, then it repeats.',
    ],
  },
  carg: {
    add: [
      'Worked example: the argument of −1 − i. The point (−1, −1) is in the bottom-left quarter. Its reference angle with the horizontal axis is π/4, and measuring clockwise from the positive axis gives −(π − π/4) = −3π/4. For (−1 − i)^7 multiply the argument by 7: −21π/4. Add 2π (= 8π/4) until it falls in the range: −13π/4, −5π/4, 3π/4. The answer is 3π/4.',
    ],
  },
  crt: {
    add: [
      'Shortcut: if both conditions leave the same remainder (for example x ≡ 6 mod 7 and x ≡ 6 mod 9), then x = 6 satisfies both, and the answers repeat every 7 × 9 = 63, so the smallest is 6.',
    ],
  },
  quadres: {
    add: [
      'Worked example mod 23: square 1 to 11 and keep the remainders after dividing by 23: 1, 4, 9, 16, 2 (25), 13 (36), 3 (49), 18 (64), 12 (81), 8 (100), 6 (121). So the squares are {1, 2, 3, 4, 6, 8, 9, 12, 13, 16, 18}: 11 of them. 21 is not on the list, so 21 is not a square mod 23 (answer No), and there are 11 non-zero squares ((23 − 1)/2).',
    ],
  },
  zorder: {
    add: [
      'Worked example in Z₃₆: the order of 33 is 36/gcd(33, 36) = 36/3 = 12 (gcd means the largest number dividing both). To count elements of order 12, count numbers k from 1 to 12 that share no factor with 12: 1, 5, 7, 11. That is 4 (this count is called φ(12)).',
    ],
  },
  permord: {
    add: [
      'Reading list form: [3, 1, 4, 2, 6, 5, 7] means 1 goes to 3, 2 goes to 1, 3 goes to 4, 4 goes to 2, 5 goes to 6, 6 goes to 5, 7 goes to 7. Follow 1: 1 → 3 → 4 → 2 → 1, a cycle of length 4. Then 5 → 6 → 5, length 2. And 7 stays put, length 1. The order is lcm(4, 2, 1) = 4.',
    ],
  },
  dihedral: {
    add: [
      'D_n has 2n elements: n rotations and n reflections (flips). The centre has 1 element when n is odd, and 2 when n is even (the do-nothing move, plus the half-turn). So D₉, with n = 9, has a centre of 1 element.',
    ],
  },
  grporder: {
    add: [
      'Worked example, p = 5: invertible matrices = (25 − 1)(25 − 5) = 24 × 20 = 480. Those with determinant 1: divide by the 4 non-zero determinant values, 480/4 = 120. "The field with 5 elements" just means arithmetic with remainders mod 5.',
    ],
  },
  abgroups: {
    add: [
      'Worked example: 2205. Divide by small primes: 2205 = 5 × 441 = 5 × 21² = 3² × 5 × 7². The exponents are 2, 1, 2. Partitions of 2: 2 ways; of 1: 1 way. So 2 × 1 × 2 = 4 groups.',
    ],
  },
  stirling: {
    add: [
      'Worked table: S(4, ·) = 1, 7, 6, 1. Row 5: S(5,1) = 1; S(5,2) = 2×7 + 1 = 15; S(5,3) = 3×6 + 7 = 25; S(5,4) = 4×1 + 6 = 10; S(5,5) = 1. Then S(6,4) = 4×S(5,4) + S(5,3) = 4×10 + 25 = 65. Functions from 5 elements onto 4 elements: S(5,4) × 4! = 10 × 24 = 240.',
    ],
  },
  necklace: {
    add: [
      'Worked example: 6 beads, 3 colours, rotations. Rotation by i places fixes 3^(gcd(i, 6)) colourings (rotation by 0 uses gcd = 6). i = 0, 1, 2, 3, 4, 5 give 3⁶, 3¹, 3², 3³, 3², 3¹ = 729, 3, 9, 27, 9, 3. Sum = 780. Divide by 6 rotations: 130.',
    ],
  },
  markov: {
    add: [
      'Worked example: from 1 to 2 with probability 0.5, from 2 to 1 with probability 0.9. Let x be the long-run share in state 1. Balance: flow out of 1 = flow in, so 0.5x = 0.9(1 − x). Then 0.5x + 0.9x = 0.9, so 1.4x = 0.9 and x = 9/14.',
    ],
  },
  betti: {
    add: [
      'Worked example: vertices 1 to 7, edges 1–2, 2–3, 2–4, 5–6, 6–7. That is V = 7 and E = 5. The pieces are {1, 2, 3, 4} and {5, 6, 7}, so C = 2. Cycles = E − V + C = 5 − 7 + 2 = 0 (there are no loops).',
    ],
  },
  euler: {
    add: [
      'Worked example: V = 10, E = 23, F = 11 gives χ = 10 − 23 + 11 = −2. Then 2 − 2g = −2, so g = 2.',
    ],
  },
  snf: {
    add: [
      'Worked example: [[1, 7], [4, 6]]. The gcd of all entries is 1, so d₁ = 1. The determinant is 1×6 − 7×4 = −22, so |det| = 22 and d₂ = 22/1 = 22. The diagonal is (1, 22).',
    ],
  },
  expvar: {
    add: [
      'Worked example: values 2, 4, 6, 8 with probabilities 3/9, 3/9, 2/9, 1/9. E(X) = (2×3 + 4×3 + 6×2 + 8×1)/9 = 38/9. E(X²) = (4×3 + 16×3 + 36×2 + 64×1)/9 = 196/9. Variance = 196/9 − (38/9)² = (1764 − 1444)/81 = 320/81. For a binomial count with n tries and chance p: mean = np, variance = np(1 − p).',
    ],
  },
};
