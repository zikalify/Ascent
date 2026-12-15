import { Skill } from './types';
import { fmt, fr, gcd, lerp, num, sg } from './skills1';
import { poly } from './skills2';

const R1 = (v: number) => Math.round(v * 10) / 10;
const D = (deg: number) => (deg * Math.PI) / 180;

// ---------- Geometry & measures ----------
const perim: Skill = {
  id: 'perim', name: 'Perimeter & area', topic: 'Geometry', lo: 2.5, hi: 5, pre: ['mult'],
  guide: { title: 'Perimeter and area', steps: ['Perimeter is the distance all the way round the outside of a shape. Area is the amount of flat space inside it.', 'Example: a rectangle is 9 cm by 4 cm. Its perimeter is all four sides added: 9 + 4 + 9 + 4 = 26 cm (same as 2 × (9 + 4)).', 'Its area is length × width: 9 × 4 = 36. Area is measured in square units, so write cm² (the unit is already shown next to the answer box).', 'Two copies of a triangle fit into a parallelogram with the same base and perpendicular height, so one triangle has half that area: ½ × base × height. Base 10 cm, height 6 cm: ½ × 10 × 6 = 30.', 'Later, L-shaped figures: split the shape into rectangles and add them, or take the missing corner away from the full rectangle.'], tip: 'Just type the number: the unit is already shown next to the answer box.' },
  gen: (t, r) => {
    if (t < 0.4) { const w = r.i(3, 15), h = r.i(2, 12); const area = r.f() < 0.5; return num(`A rectangle is ${w} cm by ${h} cm. What is its ${area ? 'area' : 'perimeter'}?`, area ? w * h : 2 * (w + h), area ? [`The rectangle has ${h} rows of ${w} square centimetres. Multiply to count them all.\n${w} × ${h} = ${w*h} cm²`] : [`Perimeter is the distance round all four sides. Add the two widths and two heights.\n${w} + ${h} + ${w} + ${h} = ${2*(w+h)} cm`], { unit: area ? 'cm²' : 'cm', visual: { k: 'rect', w: `${w} cm`, h: `${h} cm` } }); }
    if (t < 0.7) { const b = r.i(4, 20), h = r.i(3, 14) * 2 / 2; const B = b % 2 === 0 ? b : b + 1; return num(`A triangle has base ${B} cm and perpendicular height ${h} cm. What is its area?`, (B * h) / 2, [`A triangle has half the area of a parallelogram with the same base and vertical-to-the-base height.`, `½ × ${B} × ${h} = ${(B * h) / 2} cm².`], { unit: 'cm²' }); }
    const W = r.i(8, 14), H = r.i(7, 12), w = r.i(2, W - 3), h = r.i(2, H - 3);
    return num(`This L-shape is a ${W} cm by ${H} cm rectangle with a ${w} cm by ${h} cm corner removed. What is its area?`, W * H - w * h, [`Whole rectangle: ${W} x ${H} = ${W * H}.`, `Missing corner: ${w} x ${h} = ${w * h}.`, `Area = ${W * H} - ${w * h} = ${W * H - w * h} cm².`], { unit: 'cm²', visual: { k: 'lshape', W: `${W}`, H: `${H}`, w: `${w}`, h: `${h}` } });
  },
};
const angles: Skill = {
  id: 'angles', name: 'Angle facts', topic: 'Geometry', lo: 3, hi: 6, pre: ['addsub'],
  guide: { title: 'Angle facts', steps: ['An angle measures a turn, in degrees (°). A full turn is 360°, a half turn (a straight line) is 180°, and a quarter turn (a right angle) is 90°.', 'The big facts: angles on a straight line add to 180°. Angles in a triangle add to 180°. Angles around a point add to 360°.', 'Example: two angles on a straight line are 65° and x. They must add to 180°, so x = 180 - 65 = 115°.', 'Example: two angles in a triangle are 40° and 75°. The third is 180 - 40 - 75 = 65°.', 'Later, polygons with more sides: the angles inside a simple n-sided polygon add to (n - 2) × 180°. For a hexagon (6 sides): (6 - 2) × 180 = 720°.'], tip: 'Just type the number: the degree sign is already shown next to the answer box.' },
  gen: (t, r) => {
    if (t < 0.35) { const a = r.i(30, 150); return num(`Two angles on a straight line are ${a}° and x. Find x.`, 180 - a, [`Angles on a straight line add to 180°.`, `x = 180 - ${a} = ${180 - a}°.`], { unit: '°', visual: { k: 'straight', angles: [`${a}°`, 'x'] } }); }
    if (t < 0.7) { const a = r.i(30, 80), b = r.i(30, 90); return num(`Two angles in a triangle are ${a}° and ${b}°. Find the third angle.`, 180 - a - b, [`Angles in a triangle add to 180°.`, `180 - ${a} - ${b} = ${180 - a - b}°.`], { unit: '°', visual: { k: 'tri3', angles: [`${a}°`, `${b}°`, 'x'] } }); }
    const n = r.pick([5, 6, 8, 9, 10, 12]);
    return num(`What is the sum of the interior angles of a polygon with ${n} sides?`, (n - 2) * 180, [`An ${n}-sided polygon can be split into ${n - 2} triangles. Each triangle adds 180° to the total.`, `(${n} - 2) x 180 = ${(n - 2) * 180}°.`], { unit: '°' });
  },
};
const circle: Skill = {
  id: 'circle', name: 'Circles', topic: 'Geometry', lo: 5, hi: 7, pre: ['perim', 'powers'],
  guide: { title: 'Circle area and circumference', steps: ['A circle is named by two lengths: the radius r (centre to edge) and the diameter (edge to edge through the centre), which is always twice the radius.', 'π (pi, about 3.14159) is the fixed ratio between a circle\'s distance round and its diameter. It turns up in every circle formula.', 'The circumference (the distance round the edge) is 2 × π × r. Example: radius 5 cm gives 2 × π × 5 ≈ 31.4 cm.', 'The area is π × r^2: square the radius first, then multiply by π. Radius 5 cm: π × 25 ≈ 78.5.', 'If you are given the diameter, halve it first to get the radius.', 'Round only at the very end, and give the number of decimal places the question asks for.'], tip: 'Just type the number: the unit is already shown next to the answer box, and small rounding differences are accepted.' },
  gen: (t, r) => {
    const rad = r.i(2, 14); const useD = r.f() < 0.4; const lab = useD ? `${rad * 2} cm` : `${rad} cm`;
    if (t < 0.5) return num(`Find the circumference of this circle. Give your answer to 1 decimal place.`, R1(2 * Math.PI * rad), [useD ? `The diagram gives the diameter, ${rad * 2} cm. Halve it to reach from the centre to the rim.\n${rad * 2} ÷ 2 = ${rad} cm` : `The marked line runs from the centre to the rim, so the radius is ${rad} cm.`, `Circumference = 2 x π x ${rad} ≈ ${fmt(2 * Math.PI * rad, 3)}.`, `To 1 d.p.: ${R1(2 * Math.PI * rad)} cm.`], { unit: 'cm', tol: 1e-6, visual: { k: 'circle', label: lab, mode: useD ? 'd' : 'r' } });
    return num(`Find the area of this circle. Give your answer to 1 decimal place.`, R1(Math.PI * rad * rad), [useD ? `The diagram gives the diameter, ${rad * 2} cm. Halve it to reach from the centre to the rim.\n${rad * 2} ÷ 2 = ${rad} cm` : `The marked line runs from the centre to the rim, so the radius is ${rad} cm.`, `Area = π x ${rad}^2 = π x ${rad * rad} ≈ ${fmt(Math.PI * rad * rad, 3)}.`, `To 1 d.p.: ${R1(Math.PI * rad * rad)} cm².`], { unit: 'cm²', tol: 1e-6, visual: { k: 'circle', label: lab, mode: useD ? 'd' : 'r' } });
  },
};
const pyth: Skill = {
  id: 'pyth', name: "Pythagoras' theorem", topic: 'Geometry', lo: 5.5, hi: 7.5, pre: ['powers', 'linear'],
  guide: { title: 'Pythagoras\' theorem', steps: ['Pythagoras\' theorem works only on right-angled triangles (ones with a 90° corner). The longest side, opposite the right angle, is called the hypotenuse.', 'The theorem: a^2 + b^2 = c^2, where a and b are the two short sides and c is the hypotenuse. The squares of the short sides add up to the square of the long side.', 'Example finding the hypotenuse: the short sides are 3 cm and 4 cm. 3^2 + 4^2 = 9 + 16 = 25, so c^2 = 25 and c = sqrt(25) = 5 cm.', 'Example finding a short side: the hypotenuse is 13 cm and one short side is 5 cm. b^2 = 13^2 - 5^2 = 169 - 25 = 144, so b = sqrt(144) = 12 cm.', 'Long side: add the squares, then square root. Short side: subtract the squares, then square root.', 'Later, the answer is not a whole number; give it to the number of decimal places asked for.'], tip: 'Just type the number: the unit is already shown next to the answer box.' },
  gen: (t, r) => {
    const trip = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25], [9, 12, 15]]); const k = t < 0.3 ? 1 : r.i(1, 3);
    if (t < 0.5) { const [a, b, c] = trip.map(v => v * k); const long = r.f() < 0.5; return num(long ? `Find the hypotenuse of this right-angled triangle.` : `Find the missing short side of this right-angled triangle.`, long ? c : b, long ? [`The missing side is across from the right angle. Add the squares of the two short sides.\nc^2 = ${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}.`, `Take the square root to get a length, not a squared length.\nc = sqrt(${c*c}) = ${c} cm`] : [`Start with the square of the longest side. Take away the square of the short side we know.\nb^2 = ${c}^2 - ${a}^2 = ${c * c} - ${a * a} = ${b * b}.`, `Take the square root to get the missing length.\nb = sqrt(${b*b}) = ${b} cm`], { unit: 'cm', visual: long ? { k: 'rtri', v: `${a} cm`, b: `${b} cm`, c: '?' } : { k: 'rtri', v: `${a} cm`, b: '?', c: `${c} cm` } }); }
    const a = r.i(3, 15), b = r.i(3, 15); const c = Math.sqrt(a * a + b * b);
    if (r.f() < 0.55) return num(`Find the hypotenuse. Give your answer to 1 decimal place.`, R1(c), [`Add the squares of the two short sides to get the square of the longest side.\nc^2 = ${a}^2 + ${b}^2 = ${a * a + b * b}.`, `c = sqrt(${a * a + b * b}) ≈ ${fmt(c, 3)}. To one decimal place: ${c.toFixed(1)} cm.`], { unit: 'cm', tol: 1e-6, visual: { k: 'rtri', v: `${a} cm`, b: `${b} cm`, c: '?' } });
    const big = Math.max(a, b) + r.i(2, 8), s = Math.min(a, b); const o = Math.sqrt(big * big - s * s);
    return num(`Find the missing short side. Give your answer to 1 decimal place.`, R1(o), [`Take the known short side squared away from the longest side squared.\nb^2 = ${big}^2 - ${s}^2 = ${big * big - s * s}.`, `b = sqrt(${big * big - s * s}) ≈ ${fmt(o, 3)}. To one decimal place: ${o.toFixed(1)} cm.`], { unit: 'cm', tol: 1e-6, visual: { k: 'rtri', v: `${s} cm`, b: '?', c: `${big} cm` } });
  },
};
const trig: Skill = {
  id: 'trig', name: 'Right-angled trigonometry', topic: 'Geometry', lo: 7, hi: 9, pre: ['pyth', 'linear'],
  guide: { title: 'Right-angled trigonometry (SOHCAHTOA)', steps: ['Trigonometry links the angles of a right-angled triangle to its side lengths. Label the three sides from your angle: the hypotenuse (opposite the right angle, the longest), the opposite (across from your angle) and the adjacent (next to your angle).', 'Three ratios do the work: sin of the angle = opposite ÷ hypotenuse, cos = adjacent ÷ hypotenuse, tan = opposite ÷ adjacent. The word SOHCAHTOA keeps them in order.', 'Example: the hypotenuse is 10 cm and you want the side opposite a 30° angle. Opposite and hypotenuse means sin: sin 30° = x/10.', 'Rearrange: x = 10 × sin 30°. A calculator gives sin 30° = 0.5, so x = 5 cm.', 'Pick the ratio that joins the side you know to the side you want.', 'Later, finding an angle from two sides: use the inverse buttons (sin^-1, cos^-1, tan^-1). If tan x = 3/4, then x = tan^-1(0.75) ≈ 36.9°. Make sure the calculator is in degree mode.'], tip: 'Just type the number: the unit is already shown next to the answer box.' },
  gen: (t, r) => {
    const ang = r.pick([25, 30, 35, 40, 50, 55, 60, 65]), len = r.i(5, 20);
    if (t < 0.5) { const O = R1(len * Math.sin(D(ang))); return num(`Find the side marked x. Give your answer to 1 decimal place.`, O, [`We know the hypotenuse (${len}) and want the opposite side: use sin.`, `sin ${ang}° = x/${len}, so x = ${len} x sin ${ang}°.`, `Set the calculator to degrees. Use sine first, then multiply by ${len}. Round only at the end.\nx ≈ ${fmt(len * Math.sin(D(ang)),3)} cm\nx ≈ ${O.toFixed(1)} cm`], { unit: 'cm', tol: 1e-6, visual: { k: 'rtri', v: 'x', b: '', c: `${len} cm`, ang: `${ang}°` } }); }
    if (t < 0.8) { const Aj = R1(len * Math.cos(D(ang))); return num(`Find the side marked x (next to the angle). Give your answer to 1 decimal place.`, Aj, [`Hypotenuse is ${len}, want adjacent: use cos.`, `cos ${ang}° = x/${len}, so x = ${len} × cos ${ang}°.`, `Set the calculator to degrees. Use cosine first, then multiply by ${len}. Round only at the end.\nx ≈ ${fmt(len * Math.cos(D(ang)),3)} cm\nx ≈ ${Aj.toFixed(1)} cm`], { unit: 'cm', tol: 1e-6, visual: { k: 'rtri', v: '', b: 'x', c: `${len} cm`, ang: `${ang}°` } }); }
    const o = r.i(3, 12), a = r.i(4, 14); const th = (Math.atan(o / a) * 180) / Math.PI;
    return num(`Find the angle x. Give your answer to 1 decimal place.`, R1(th), [`Opposite = ${o}, adjacent = ${a}: use tan.`, `Tangent divides the opposite side by the adjacent side.\ntan(x) = ${fr(o, a)}`, `Use the inverse tangent in degree mode to turn that ratio back into an angle. Enter the exact ratio and round the result.\nx = tan⁻¹(${fr(o,a)}) ≈ ${th.toFixed(1)}°`], { unit: '°', tol: 1e-6, visual: { k: 'rtri', v: `${o} cm`, b: `${a} cm`, c: '', ang: 'x' } });
  },
};
const vol: Skill = {
  id: 'vol', name: 'Volume', topic: 'Geometry', lo: 5, hi: 7.5, pre: ['perim', 'circle'],
  guide: { title: 'Volume of solids', steps: ['Volume is the amount of space inside a 3D shape, measured in cubic units like cm³.', 'A rectangular box: multiply the three edge lengths. Example: 5 cm by 3 cm by 2 cm is 5 × 3 × 2 = 30 cm³.', 'A prism or cylinder has the same cross-section all the way along. To get its volume, multiply the area of one cross-section by the length at right angles to it.', 'Example: a cylinder with radius 3 cm and height 10 cm. The circular end has area π × 3^2 ≈ 28.27, so the volume is 28.27 × 10 ≈ 283 cm³ (to the nearest whole number).', 'Check that every length is in the same unit before multiplying.'], tip: 'Just type the number: the unit is already shown next to the answer box.' },
  gen: (t, r) => {
    if (t < 0.5) { const l = r.i(3, 15), w = r.i(2, 10), h = r.i(2, 9); return num(`Find the volume of this rectangular box.`, l * w * h, [`A layer has ${l} × ${w} one-centimetre cubes. Stack ${h} such layers.\n${l} × ${w} × ${h}`, `= ${l * w} x ${h} = ${l * w * h} cm³.`], { unit: 'cm³', visual: { k: 'cuboid', l: `${l} cm`, w: `${w} cm`, h: `${h} cm` } }); }
    const rad = r.i(2, 8), h = r.i(4, 15); const v = Math.PI * rad * rad * h;
    return num(`Find the volume of this cylinder. Give your answer to the nearest whole number.`, Math.round(v), [`Volume = π x r^2 x h = π x ${rad}^2 x ${h}.`, `= π x ${rad * rad * h} ≈ ${fmt(v, 2)}. To the nearest whole number: ${Math.round(v)} cm³.`], { unit: 'cm³', tol: 0, visual: { k: 'cyl', r: `${rad} cm`, h: `${h} cm` } });
  },
};
// ---------- Graphs ----------
const gradient: Skill = {
  id: 'gradient', name: 'Straight-line graphs', topic: 'Graphs', lo: 5, hi: 8, pre: ['negs', 'linear'],
  guide: { title: 'Straight-line graphs', steps: ['A straight-line graph shows an equation like y = 2x + 1 as a picture: every point on the line fits the equation.', 'In y = mx + c, the number m is the slope (how steep, how much y changes for each step right) and c is where the line crosses the vertical y-axis.', 'Example reading a value: to find y when x = 2, go to 2 on the horizontal axis, move vertically to the line, then across to the y-axis and read the number.', 'Example finding the slope from two points, (1, 3) and (3, 7): slope = change in y ÷ change in x = (7 - 3) ÷ (3 - 1) = 4 ÷ 2 = 2.', 'Example finding the equation of a drawn line: it crosses the y-axis at 1, so c = 1. One step right climbs 2, so m = 2. The equation is y = 2x + 1.', 'Later, parallel lines share the same slope, and perpendicular slopes multiply to -1 (so a line perpendicular to y = 3x + 2 has slope -1/3).'], tip: 'Type an equation answer like y = 2x + 1 (or just 2x+1 if only the right side is asked for).' },
  gen: (t, r) => {
    const m = r.pick([-3, -2, -1, 1, 2, 3, 0.5, -0.5]), c = r.i(-4, 5);
    const g = { k: 'graph' as const, line: { m, c }, xr: [-5, 5] as [number, number], yr: [-10, 10] as [number, number] };
    if (t < 0.3) {
      const draw = r.i(-3, 4);
      const x = Number.isInteger(m) || draw % 2 === 0 ? draw : draw + 1;
      const y = m * x + c;
      const yr: [number, number] = [Math.min(g.yr[0], y - 1), Math.max(g.yr[1], y + 1)];
      return num(`Use the graph to find y when x = ${x}.`, y, [`The horizontal axis tells you how far across, so start at ${x}. Go straight up or down to meet the line. From there, go straight across to the upright axis to read the height y.`, `y = ${fmt(y)}.`], { visual: { ...g, yr, unitGrid: true } });
    }
    if (t < 0.55) { const x1 = r.i(-3, 0), x2 = x1 + r.i(1, 3) * 2; return num(`The line passes through (${x1}, ${fmt(m * x1 + c)}) and (${x2}, ${fmt(m * x2 + c)}). What is its slope?`, m, [`Slope = change in y ÷ change in x.`, `(${fmt(m * x2 + c)} − ${sg(m * x1 + c)}) ÷ (${x2} − ${sg(x1)}) = ${fmt((m * (x2 - x1)) )} ÷ ${x2 - x1} = ${fmt(m)}.`], { visual: { ...g, pts: [{ x: x1, y: m * x1 + c }, { x: x2, y: m * x2 + c }] } }); }
    if (t < 0.8) return { prompt: `Find the equation of this straight line.`, kind: 'expr', ans: lin(m, c), disp: `y = ${lin(m, c)}`, note: 'Type like y = 2x + 1', visual: g, steps: [`It crosses the y-axis at ${c}, so c = ${c}.`, `One step right goes ${m > 0 ? 'up' : 'down'} ${Math.abs(m)}, so m = ${fmt(m)}.`, `y = ${lin(m, c)}.`] };
    const k = r.pick([2, 3, 4, 5]);
    return num(`Line L has equation y = ${k}x + ${r.i(1, 6)}. Line M is perpendicular to L. What is the slope of M?`, -1 / k, [`Perpendicular slopes multiply to -1.`, `Use m for the unknown slope. Divide both sides by ${k} to leave m on its own.\n${k} × m = −1\nm = −@(1|${k})`], { tol: 0.001, note: 'Fraction or decimal', disp: `-1/${k}` });
    function lin(a: number, b: number) { return poly([[a, 'x'], [b, '']]); }
  },
};
// ---------- Statistics & probability ----------
const average: Skill = {
  id: 'average', name: 'Averages & range', topic: 'Statistics', lo: 3, hi: 5.5, pre: ['addsub', 'divi'],
  guide: { title: 'Mean, median, mode and range', steps: ['An average describes a typical value. Mean, median and mode do this in different ways. Range measures spread, not a typical value.', 'Mean: add everything, divide by how many there are. Example: for 4, 7, 9 the total is 20 and there are 3 values, so the mean is 20 ÷ 3 ≈ 6.7.', 'Median: sort the list and take the middle value. For 2, 4, 9 the median is 4. With an even count, take the midpoint of the middle two: for 2, 4, 9, 12 it is (4 + 9) ÷ 2 = 6.5.', 'Mode: the value that appears most often. A list can have no mode.', 'Range: biggest minus smallest. For 2, 4, 9, 12 it is 12 - 2 = 10. It says how spread out the values are.'] },
  gen: (t, r) => {
    const n = t < 0.5 ? 5 : r.pick([6, 7]); const v = Array.from({ length: n }, () => r.i(2, 9 + Math.round(t * 30)));
    const type = r.pick(['mean', 'median', 'range']);
    const sorted = [...v].sort((a, b) => a - b); const sum = v.reduce((a, b) => a + b, 0);
    const vis = { k: 'table' as const, head: ['Data'], rows: [[v.join(', ')]] };
    if (type === 'range') return num(`Find the range of: ${v.join(', ')}.`, sorted[n - 1] - sorted[0], [`Biggest = ${sorted[n - 1]}, smallest = ${sorted[0]}.`, `Range = ${sorted[n - 1]} - ${sorted[0]} = ${sorted[n - 1] - sorted[0]}.`]);
    if (type === 'median') { const med = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2; return num(`Find the median of: ${v.join(', ')}.`, med, [`Sorted: ${sorted.join(', ')}.`, n % 2 ? `Middle value: ${med}.` : `There is no single middle value. Add the two middle values and divide by 2 to find their midpoint.\n(${sorted[n/2-1]} + ${sorted[n/2]}) ÷ 2 = ${med}`]); }
    const mean = sum / n; const whole = Number.isInteger(mean); const answer = whole ? mean : R1(mean);
    return num(`Find the mean of: ${v.join(', ')}.${whole ? '' : ' Give your answer to 1 decimal place.'}`, answer, [`Total = ${v.join(' + ')} = ${sum}.`, `There are ${n} values. Divide by ${n} to share the total equally.\n${sum} ÷ ${n} ${whole ? `= ${answer}` : `≈ ${answer.toFixed(1)}`}`], { tol: 0, disp: whole ? String(answer) : answer.toFixed(1) });
  },
};
const bars: Skill = {
  id: 'bars', name: 'Reading charts', topic: 'Statistics', lo: 2, hi: 4, pre: ['addsub'],
  guide: { title: 'Read a bar chart', steps: ['A bar chart shows amounts as bars: the taller the bar, the bigger the amount.', 'Start with the scale on the vertical axis: check what each gridline counts (1s, 2s, 5s, 10s) before reading anything.', 'To read a bar, follow its top across to the axis. Example: if the Tuesday bar reaches the line for 10, Tuesday has 10.', 'To compare two bars, subtract: Monday 6 and Friday 15 differ by 15 - 6 = 9. If the question asks "how many more for Friday than Monday", the answer is positive 9; asked the other way round it is -9.', 'For a total, add the bars.'] },
  gen: (t, r) => {
    const labels = r.pick([['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], ['Cats', 'Dogs', 'Fish', 'Birds', 'Rabbits'], ['Red', 'Blue', 'Green', 'Yellow', 'Pink']]);
    const step = r.pick([2, 5, 10]); const values = labels.map(() => step * r.i(1, 8));
    const i = r.i(0, 4), j = (i + r.i(1, 4)) % 5;
    const vis = { k: 'bars' as const, labels, values, step };
    if (t < 0.5) return num(`How many are there for ${labels[i]}?`, values[i], [`Find ${labels[i]} along the bottom. Follow that bar to its top and read straight across to the numbered scale. Each gap on the scale is ${step}.`, `It reaches ${values[i]}.`], { visual: vis });
    return num(`How many more for ${labels[i]} than ${labels[j]}? (If ${labels[i]} is less, give a negative number.)`, values[i] - values[j], [`Read both heights where they meet the scale. ${labels[i]} has ${values[i]} and ${labels[j]} has ${values[j]}. Subtract in the order the question names them, even if this gives a negative result.`, `${values[i]} - ${values[j]} = ${values[i] - values[j]}.`], { visual: vis });
  },
};
const prob: Skill = {
  id: 'prob', name: 'Probability', topic: 'Statistics', lo: 4, hi: 7.5, pre: ['fsimp', 'fmul'],
  guide: { title: 'Probability', steps: ['Probability is the chance of something happening, written as a fraction from 0 (impossible) to 1 (certain).', 'For equally likely outcomes: probability = the number of outcomes you want ÷ the total number of outcomes. Example: a bag has 3 red and 7 blue counters. P(red) = 3/10, because 3 of the 10 counters are red.', 'Simplify the fraction if you can, and remember every probability sits between 0 and 1.', 'For two events in a row, multiply the chance of the first by the chance of the second given that the first happened. Example: a counter is picked and put back, then another is picked. P(both red) = 3/10 × 3/10 = 9/100.', 'Later, picks without putting back: the second pick has one fewer counter in the bag and maybe one fewer red, so P(both red) = 3/10 × 2/9 = 6/90 = 1/15.'], tip: 'Type fractions like 3/10, in simplest form.' },
  gen: (t, r) => {
    const red = r.i(2, 7), blue = r.i(2, 7), green = r.i(1, 5), tot = red + blue + green;
    const bag = { k: 'emoji' as const, items: [{ e: '🔴', n: red }, { e: '🔵', n: blue }, { e: '🟢', n: green }] };
    const fa = (n: number, d: number): [number, number] => { const g = gcd(n, d); return [n / g, d / g]; };
    if (t < 0.4) { const [n, d] = fa(red, tot); return { prompt: `A bag contains the counters shown. One is picked at random. What is the probability it is red?`, kind: 'frac', ans: [n, d], disp: `${n}/${d}`, note: 'Fraction in simplest form', visual: bag, steps: [`Red: ${red}. Total: ${red} + ${blue} + ${green} = ${tot}.`, `P(red) = ${fr(red, tot)}${n !== red ? ` = ${fr(n, d)}` : ''}.`] }; }
    if (t < 0.7) { const [n, d] = fa(red * red, tot * tot); return { prompt: `A counter is picked, put back, and another picked. What is the probability both are red?`, kind: 'frac', ans: [n, d], disp: `${n}/${d}`, note: 'Fraction in simplest form', visual: bag, steps: [`The first draw has ${red} red counters out of ${tot}. Putting a counter back restores the same counts, so the chance is the same on the second draw. We need both events, so take this same fraction of the first chance.\nP(red) = ${fr(red, tot)}`, `Multiply: ${fr(red, tot)} x ${fr(red, tot)} = ${fr(red * red, tot * tot)}${n !== red * red ? ` = ${fr(n, d)}` : ''}.`] }; }
    const [n, d] = fa(red * (red - 1), tot * (tot - 1));
    return { prompt: `Two counters are picked one after the other without putting the first back. What is the probability both are red?`, kind: 'frac', ans: [n, d], disp: `${n}/${d}`, note: 'Fraction in simplest form', visual: bag, steps: [`First red: ${fr(red, tot)}.`, `If the first pick was red, one red counter and one total counter are gone. That changes the second chance to ${fr(red-1,tot-1)}. Multiply because we need that fraction of the first chance.`, `Multiply: ${fr(red, tot)} × ${fr(red - 1, tot - 1)} = ${fr(red * (red - 1), tot * (tot - 1))}${n !== red * (red - 1) ? ` = ${fr(n, d)}` : ''}.`] };
  },
};
const counting: Skill = {
  id: 'counting', name: 'Counting arrangements', topic: 'Statistics', lo: 6, hi: 8.5, pre: ['mult', 'prob'],
  guide: { title: 'Counting arrangements', steps: ['These questions count how many ways something can happen, without listing every way.', 'The product rule: multiply the number of choices at each stage. Example: 3 drinks, 4 snacks and 2 desserts give 3 × 4 × 2 = 24 different meals.', 'Arranging n different things in a line: the first place has n choices, the next n - 1, and so on, so n! (n factorial) orders. Example: 4 people in a line: 4! = 4 × 3 × 2 × 1 = 24.', 'Later, choosing a team where order does not matter, like 2 from 5 people. Count the ordered ways (5 × 4 = 20), then divide by the orders of each team (2! = 2): 20 ÷ 2 = 10 teams.'] },
  gen: (t, r) => {
    if (t < 0.4) { const a = r.i(2, 5), b = r.i(2, 6), c = r.i(2, 4); return num(`A café ☕ offers ${a} drinks, ${b} snacks and ${c} desserts. How many different meals have one of each?`, a * b * c, [`Multiply the choices: ${a} x ${b} x ${c} = ${a * b * c}.`]); }
    if (t < 0.7) { const n = r.i(4, 7); let f = 1; for (let i = 2; i <= n; i++) f *= i; return num(`In how many different orders can ${n} people stand in a line?`, f, [`${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(' x ')} = ${f}.`]); }
    const n = r.i(5, 10), k = 2 + r.i(0, 1); let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1);
    return num(`A club of ${n} people needs a team of ${k}. How many different teams are possible?`, c, [`Count the choices for ${k} places first. Every team is counted in several orders, so divide by the number of orders of those same ${k} people.`, `${n}C${k} = @(${Array.from({ length: k }, (_, i) => n - i).join(' × ')}|${Array.from({ length: k }, (_, i) => k - i).join(' × ')}) = ${c}.`]);
  },
};
// ---------- Advanced ----------
const radicals: Skill = {
  id: 'surds', name: 'Radicals', topic: 'Advanced', lo: 7.5, hi: 9, pre: ['powers', 'hcflcm'],
  guide: { title: 'Simplify radicals', steps: ['A square root can be a whole number, like sqrt(9) = 3. Other square roots, like sqrt(2), are not whole numbers. The radical symbol gives the exact value.', 'Simplifying means pulling out any square factor hiding inside. Example: write sqrt(72) as asqrt(b) with b as small as possible.', 'The biggest square factor of 72 is 36: 36 × 2 = 72.', 'Split the root into two factors:\nsqrt(72) = sqrt(36) × sqrt(2)\nSince sqrt(36) = 6, the answer is 6sqrt(2).', 'When roots match, add the numbers in front of them:\n3sqrt(2) + 5sqrt(2) = 8sqrt(2)\nThe roots sqrt(2) and sqrt(3) are different, so you cannot combine them.'], tip: 'Type 6sqrt(2) or 6√2.' },
  gen: (t, r) => {
    const s = r.pick([4, 9, 16, 25, 36, 49]), k = r.pick([2, 3, 5, 6, 7]); const root = Math.sqrt(s);
    if (t < 0.6) return { prompt: `Write sqrt(${s * k}) in the form asqrt(b), where b is as small as possible.`, kind: 'expr', keys: 'radical', note: 'Enter numbers, not placeholders.', ans: `${root}sqrt(${k})`, disp: `${root}√${k}`, mustMatch: new RegExp(`sqrt\\(?${k}\\)?$`), mustMsg: 'Simplify fully so the number under the root is as small as it can be.', steps: [`Look for a square number that divides ${s*k} exactly. The largest is ${s}, which is ${root}². This lets us take ${root} outside the root sign.\n${s*k} = ${s} × ${k}`, `sqrt(${s * k}) = sqrt(${s}) × sqrt(${k}) = ${root}sqrt(${k}).`] };
    const a = r.i(2, 6), b = r.i(2, 6); const sub = r.f() < 0.4 && a > b;
    return { prompt: `Simplify ${a}sqrt(${k}) ${sub ? '-' : '+'} ${b}sqrt(${k}).`, kind: 'expr', keys: 'radical', ans: `${sub ? a - b : a + b}sqrt(${k})`, disp: `${sub ? a - b : a + b}√${k}`, steps: [`Same radical, so combine the numbers in front: ${a} ${sub ? '-' : '+'} ${b} = ${sub ? a - b : a + b}.`, `Answer: ${sub ? a - b : a + b}√${k}.`] };
  },
};
const logs: Skill = {
  id: 'logs', name: 'Logarithms', topic: 'Advanced', lo: 7.5, hi: 9.5, pre: ['powers'],
  guide: { title: 'Logarithms', steps: ['A logarithm is a question in disguise: log_2(8) asks "2 to what power makes 8?" The answer is 3, because 2^3 = 8.', 'So log and "to the power" undo each other. If 5^x = 25, then x = log_5(25) = 2.', 'Example: Work out log_3(81). Ask: 3 to what power is 81? 3^4 = 81, so the answer is 4.', 'Written without a small base number, log usually means base 10: log(1000) = 3 because 10^3 = 1000.', 'Later, the log laws: logs turn multiplying into adding. log(a) + log(b) = log(a × b), so log(2) + log(5) = log(10). Similarly log(a) - log(b) = log(a ÷ b) and log(a^n) = n × log(a).'] },
  gen: (t, r) => {
    const base = r.pick([2, 3, 5, 10]), p = r.i(2, base === 10 ? 4 : 5);
    if (t < 0.5) return num(`Work out log_${base}(${base ** p}).`, p, [`What power of ${base} gives ${base ** p}?`, `${base}^${p} = ${base ** p}, so the answer is ${p}.`]);
    if (t < 0.8) return num(`Solve ${base}^x = ${base ** p}.`, p, [`The question asks for the exponent on ${base}. Count how many copies of ${base} multiply to give ${base ** p}.\n${Array(p).fill(base).join(' × ')} = ${base ** p}`, `There are ${p} copies, so x = ${p}.`], { note: 'x =' });
    const a = r.pick([2, 5, 10]), b = r.pick([2, 4, 5, 10].filter(x => x !== a)); const v = a * b;
    return num(`Write log(${a}) + log(${b}) as a single log, log(k). What is k?`, v, [`Both logs use the same base. Adding their exponents is the same as multiplying the two original numbers.\nlog(${a}) + log(${b}) = log(${a} × ${b})`, `k = ${a} x ${b} = ${v}.`]);
  },
};
const diff: Skill = {
  id: 'diff', name: 'Differentiation', topic: 'Calculus', lo: 8, hi: 10, pre: ['powers', 'expand'],
  guide: { title: 'Differentiate, step by step', steps: ['Differentiation finds the slope of a curve: how fast y changes as x changes. The answer is written dy/dx (said "d y by d x").', 'The power rule does almost everything: x^n becomes n × x^(n-1). Bring the power down in front, then take 1 off the power.', 'Example: differentiate y = 2x^3 + 5x + 7, one term at a time.', 'First term: 2x^3. Bring the 3 down: 3 × 2 = 6. Lower the power by 1: 6x^2.', 'Second term: 5x is 5x^1, and the rule gives 5 × x^0 = 5. So 5x becomes just 5.', 'A plain number like 7 does not change as x changes, so it becomes 0.', 'Put it together: dy/dx = 6x^2 + 5.', 'Later, finding where a curve is flat (a stationary point): differentiate, set dy/dx = 0, and solve for x.'], tip: 'Type the answer like 6x^2 - 4x + 5, and powers with ^.' },
  gen: (t, r) => {
    const a = r.i(1, 6), b = r.i(2, 9), c = r.i(-9, 9) || 4, d = r.i(2, 5);
    if (t < 0.5) return { prompt: `Differentiate y = ${poly([[a, 'x^3'], [b, 'x'], [c, '']])} with respect to x.`, kind: 'expr', ans: poly([[3 * a, 'x^2'], [b, '']]), disp: `dy/dx = ${poly([[3 * a, 'x^2'], [b, '']])}`, steps: [`${a === 1 ? '' : a}x^3 becomes ${3 * a}x^2 (3 x ${a} = ${3 * a}, power down by 1).`, `${b}x becomes ${b}.`, `The constant ${c} becomes 0.`, `dy/dx = ${poly([[3 * a, 'x^2'], [b, '']])}.`] };
    if (t < 0.8) return { prompt: `Differentiate y = ${poly([[a, 'x^4'], [-b, 'x^2'], [d, 'x'], [c, '']])}.`, kind: 'expr', ans: poly([[4 * a, 'x^3'], [-2 * b, 'x'], [d, '']]), disp: `dy/dx = ${poly([[4 * a, 'x^3'], [-2 * b, 'x'], [d, '']])}`, steps: [`${a}x^4 → ${4 * a}x^3. ${-b}x^2 → ${-2 * b}x. ${d}x → ${d}. Constant → 0.`, `dy/dx = ${poly([[4 * a, 'x^3'], [-2 * b, 'x'], [d, '']])}.`] };
    const p = r.i(1, 5), q = r.i(-3, 3);
    // y = x^2 - 2p x + q ; stationary at x = p
    return num(`The curve y = x^2 - ${2 * p}x ${q < 0 ? '-' : '+'} ${Math.abs(q)} has a stationary point. What is its x-coordinate?`, p, [`Differentiate each part. The square gives 2x; the x term gives ${-2*p}; the plain number disappears.\ndy/dx = 2x − ${2*p}`, `The slope at a stationary point is zero. Set the derivative to 0, add ${2*p} to both sides and then divide by 2.\n2x − ${2*p} = 0\n2x = ${2*p}\nx = ${p}`]);
  },
};
const integ: Skill = {
  id: 'integ', name: 'Integration', topic: 'Calculus', lo: 8.5, hi: 10, pre: ['diff'],
  guide: { title: 'Integrate, step by step', steps: ['Integration is differentiation backwards. Since x^2 differentiates to 2x, integrating 2x brings you back to x^2. The symbol ∫ just means "integrate this".', 'The reverse power rule: for n ≠ −1, x^n becomes x^(n+1) ÷ (n+1). Raise the power by 1, then divide by the new power.', 'Example: find ∫ (6x^2 + 4x) dx, one term at a time.', 'First term: 6x^2. Raise the power: 6x^3. Divide by 3: 2x^3.', 'Second term: 4x. Raise the power: 4x^2. Divide by 2: 2x^2.', 'So the integral is 2x^3 + 2x^2 (+ c, a stand-in for any constant, which you can leave out here). Check by differentiating: you get 6x^2 + 4x back.', 'Later, a definite integral has limits (numbers on the ∫): integrate as usual, work out the value at the top limit, and subtract the value at the bottom one.'], tip: 'Type the answer like x^3 + 2x, and leave off + c.' },
  gen: (t, r) => {
    const a = r.i(1, 4), b = r.i(1, 5);
    if (t < 0.55) return { prompt: `Find ∫ (${poly([[3 * a, 'x^2'], [2 * b, 'x']])}) dx. (Leave out + c.)`, kind: 'expr', ans: poly([[a, 'x^3'], [b, 'x^2']]), disp: poly([[a, 'x^3'], [b, 'x^2']]), steps: [`${3 * a}x^2 → ${3 * a}x^3 ÷ 3 = ${a}x^3.`, `${2 * b}x → ${2 * b}x^2 ÷ 2 = ${b}x^2.`, `Answer with the constant left out: ${poly([[a, 'x^3'], [b, 'x^2']])}.`] };
    const U = r.i(2, 4); const val = a * U ** 3 + b * U ** 2;
    return num(`Evaluate the definite integral of ${poly([[3 * a, 'x^2'], [2 * b, 'x']])} from x = 0 to x = ${U}.`, val, [`Find a formula whose derivative gives you the original. Raise each power by 1, then divide by the new power.\nF(x) = ${poly([[a, 'x^3'], [b, 'x^2']])}`, `At x = ${U}: ${a} x ${U ** 3} + ${b} x ${U ** 2} = ${val}.`, `At x = 0 it is 0, so the answer is ${val}.`]);
  },
};
const trigv: Skill = {
  id: 'trigv', name: 'Exact trig values', topic: 'Advanced', lo: 7.5, hi: 9, pre: ['trig', 'fsimp'],
  guide: { title: 'Exact trig values', steps: ['A few angles have exact trig values worth memorising: sin 30° = 1/2, cos 60° = 1/2, tan 45° = 1, sin 90° = 1, cos 0° = 1, sin 0° = 0 and cos 90° = 0.', '"Exact" means give the value as a fraction or whole number, not a calculator decimal.', 'Example: What is the exact value of cos 60°? It is one of the memorised ones: 1/2.', 'Later, solving something like sin x = 1/2 for 0° to 360°. One answer is the angle you know: x = 30°.', 'The sine wave is positive again on the other side of its peak, at 180° - 30° = 150°. So the two answers are 30° and 150°.'], tip: 'Type a fraction like 1/2, or several answers separated by a comma.' },
  gen: (t, r) => {
    if (t < 0.5) { const o = r.pick([['sin 30°', 1, 2], ['cos 60°', 1, 2], ['tan 45°', 1, 1], ['sin 90°', 1, 1], ['cos 0°', 1, 1], ['cos 90°', 0, 1], ['sin 0°', 0, 1]]) as [string, number, number]; return { prompt: `What is the exact value of ${o[0]}?`, kind: 'frac', ans: [o[1], o[2]], disp: o[2] === 1 ? `${o[1]}` : `${o[1]}/${o[2]}`, note: 'Give a fraction like 1/2 or a whole number', steps: [o[2] === 2 ? 'In a 30°–60°–90° triangle, the leg opposite 30° (adjacent to 60°) is half the hypotenuse, so the ratio is 1/2.' : o[0] === 'tan 45°' ? 'In a 45°–45°–90° triangle the two legs are equal. Opposite ÷ adjacent = 1.' : `On the unit circle at ${o[0].endsWith('90°') ? '90° the point is (0, 1)' : '0° the point is (1, 0)'}. ${o[0].startsWith('sin') ? 'Sine is the vertical coordinate' : 'Cosine is the horizontal coordinate'}, so the answer is ${o[1]}.`] }; }
    return { prompt: `Solve sin x = 1/2 for 0° ≤ x ≤ 360°.`, kind: 'set', ans: [30, 150], disp: '30, 150', note: 'Give both answers, separated by a comma', steps: [`Sine is height on a circle of radius 1. A 30° angle has height 1/2 because its opposite side in a 30°–60°–90° triangle is half the longest side.`, `The same positive height appears on the left side of the circle. Its angle is as far from 180° as 30° is from 0°.\n180° − 30° = 150°`, `Those are the two points at height 1/2 in one full turn. So x = 30° or x = 150°.`] };
  },
};
export const skills3: Skill[] = [perim, angles, circle, pyth, trig, vol, gradient, average, bars, prob, counting, radicals, logs, diff, integ, trigv];
