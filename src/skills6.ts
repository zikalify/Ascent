import { Skill, Q } from './types';
import { iS, MINUS } from './t2';

const lineEq = (m: number, c: number) => `y = ${m === 1 ? '' : m === -1 ? MINUS : iS(m)}x${c === 0 ? '' : (c < 0 ? ` ${MINUS} ` : ' + ') + Math.abs(c)}`;
const pt = (p: number[]) => `(${iS(p[0])}, ${iS(p[1])})`;
const GRID = { xr: [-6, 6] as [number, number], yr: [-6, 6] as [number, number] };

const plotpts: Skill = {
  id: 'plotpts', name: 'Plot points', topic: 'Graphs', lo: 2.5, hi: 4.5, pre: ['negs'],
  guide: { title: 'Plotting coordinates', steps: ['A point is (x, y). x is across, y is up.', 'Start at the origin (0, 0). Move along the x-axis first, then up or down.', 'Tap the grid to place a point. Drag it to move it. Tap a point to remove it.'], tip: 'Negative x goes left, negative y goes down.' },
  gen: (t, r) => {
    const n = t < 0.5 ? 2 : 3; const pts: number[][] = [];
    while (pts.length < n) { const p = [r.i(-5, 5), r.i(-5, 5)]; if (!pts.some(q => q[0] === p[0] && q[1] === p[1])) pts.push(p); }
    return { prompt: `Plot the ${n === 2 ? 'points' : 'points'} ${pts.map(pt).join(', ')}.`, kind: 'plot', plot: { mode: 'points', ...GRID, max: n }, ans: pts, disp: pts.map(pt).join(', '), steps: pts.map(p => `${pt(p)}: ${Math.abs(p[0])} ${p[0] < 0 ? 'left' : 'right'} of the origin, ${Math.abs(p[1])} ${p[1] < 0 ? 'down' : 'up'}.`) };
  },
};
const plotline: Skill = {
  id: 'plotline', name: 'Plot a straight line', topic: 'Graphs', lo: 4, hi: 6.5, pre: ['gradient', 'plotpts'],
  guide: { title: 'Drawing y = mx + c', steps: ['c is where the line crosses the y-axis: plot (0, c).', 'm is the slope: from that point go 1 across and m up.', 'Place two points on the line. The line is drawn through them.'], tip: 'Check a third value of x to be sure.' },
  gen: (t, r) => {
    const m = t < 0.4 ? r.pick([1, 2, -1, -2, 3]) : r.pick([1, 2, -1, -2, 3, -3, 0]), c = r.i(-3, 3);
    return { prompt: `Draw the line ${lineEq(m, c)}.`, kind: 'plot', plot: { mode: 'line', ...GRID }, ans: { m, c }, disp: `the line through (0, ${iS(c)}) and (1, ${iS(m + c)})`, steps: [`When x = 0, y = ${iS(c)}. Plot (0, ${iS(c)}).`, `When x = 1, y = ${iS(m + c)}. Plot (1, ${iS(m + c)}).`, 'Place those two points. The line is drawn through them.'] };
  },
};
const plotroots: Skill = {
  id: 'plotroots', name: 'Plot where a curve crosses the x-axis', topic: 'Graphs', lo: 6.5, hi: 8.5, pre: ['quad', 'plotpts'],
  guide: { title: 'Roots on a graph', steps: ['The curve crosses the x-axis where y = 0.', 'Solve the equation for x.', 'Each root is a point (x, 0). Place them on the x-axis.'], tip: 'Factor first when you can.' },
  gen: (t, r) => {
    let a = r.i(-4, 4), b = r.i(-4, 4); if (a === b) b = a + 1; if (a > b) [a, b] = [b, a];
    const s = -(a + b), p = a * b;
    const eq = `y = x² ${s === 0 ? '' : (s < 0 ? `${MINUS} ` : '+ ') + Math.abs(s) + 'x '}${p === 0 ? '' : (p < 0 ? `${MINUS} ` : '+ ') + Math.abs(p)}`.trim();
    return { prompt: `Mark the points where the curve ${eq} crosses the x-axis.`, kind: 'plot', plot: { mode: 'points', ...GRID, max: 4 }, ans: [[a, 0], [b, 0]], disp: `(${iS(a)}, 0) and (${iS(b)}, 0)`, steps: [`Set y = 0: x² ${s === 0 ? '' : (s < 0 ? `${MINUS} ` : '+ ') + Math.abs(s) + 'x '}${p === 0 ? '' : (p < 0 ? `${MINUS} ` : '+ ') + Math.abs(p)} = 0.`.replace('  ', ' '), `Factor: (x ${a <= 0 ? '+' : MINUS} ${Math.abs(a)})(x ${b <= 0 ? '+' : MINUS} ${Math.abs(b)}) = 0.`.replace(/\+ 0|− 0/g, '+ 0'), `So x = ${iS(a)} or x = ${iS(b)}.`] };
  },
};
const plotint: Skill = {
  id: 'plotint', name: 'Plot where a line meets a parabola', topic: 'Graphs', lo: 8, hi: 10, pre: ['plotroots', 'simult'],
  guide: { title: 'Intersection points', steps: ['Set the two expressions for y equal to each other.', 'Rearrange to a quadratic in x and solve it.', 'Put each x back into the line to get its y. Place both points.'], tip: 'A line can meet a parabola twice, once or never. Here it meets twice.' },
  gen: (t, r) => {
    let a = r.i(-3, 3), b = r.i(-3, 3); if (a === b) b = a + 2;
    // parabola y = x^2, line through (a, a^2) and (b, b^2): y = (a+b)x - ab
    const m = a + b, c = -a * b;
    const pts = [[a, a * a], [b, b * b]];
    return { prompt: `Mark the points where y = x² meets ${lineEq(m, c)}.`, kind: 'plot', plot: { mode: 'points', xr: [-5, 5], yr: [-2, 10], max: 4 }, ans: pts, disp: pts.map(pt).join(' and '), steps: [`Set x² = ${lineEq(m, c).slice(4)}.`, `Rearrange: x² ${m === 0 ? '' : (m > 0 ? `${MINUS} ` : '+ ') + Math.abs(m) + 'x '}${c === 0 ? '' : (c > 0 ? `${MINUS} ` : '+ ') + Math.abs(c)} = 0, which is (x ${a <= 0 ? '+' : MINUS} ${Math.abs(a)})(x ${b <= 0 ? '+' : MINUS} ${Math.abs(b)}) = 0.`, `x = ${iS(a)} or x = ${iS(b)}. Then y = x² gives ${pt(pts[0])} and ${pt(pts[1])}.`] };
  },
};
export const skills6: Skill[] = [plotpts, plotline, plotroots, plotint];
export type { Q };
