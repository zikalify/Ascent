import { Skill, Q } from './types';
import { iS, MINUS } from './t2';

const lineEq = (m: number, c: number) => m === 0 ? `y = ${iS(c)}` : `y = ${m === 1 ? '' : m === -1 ? MINUS : iS(m)}x${c === 0 ? '' : (c < 0 ? ` ${MINUS} ` : ' + ') + Math.abs(c)}`;
const pt = (p: number[]) => `(${iS(p[0])}, ${iS(p[1])})`;
const GRID = { xr: [-6, 6] as [number, number], yr: [-6, 6] as [number, number] };

const plotpts: Skill = {
  id: 'plotpts', name: 'Plot points', topic: 'Graphs', lo: 2.5, hi: 4.5, pre: ['negs'],
  guide: {"title": "Plot points on the grid", "steps": ["Start where the two numbered lines cross. That's zero across and zero up.", "A point like (3, 2) gives you two directions. The first number tells you how far to go across. The second tells you how far to go up or down.", "For (3, 2), go 3 squares right, then 2 squares up. Tap where the grid lines meet to put a dot there.", "A minus sign sends you the other way. For (−3, −2), go 3 left, then 2 down. Zero means don't move in that direction.", "Put a dot at each point the question lists. Drag a dot to move it, or tap it again to remove it."]},
  gen: (t, r) => {
    const n = t < 0.5 ? 2 : 3; const pts: number[][] = [];
    while (pts.length < n) { const p = [r.i(-5, 5), r.i(-5, 5)]; if (!pts.some(q => q[0] === p[0] && q[1] === p[1])) pts.push(p); }
    return { prompt: `Plot the ${n === 2 ? 'points' : 'points'} ${pts.map(pt).join(', ')}.`, kind: 'plot', plot: { mode: 'points', ...GRID, max: n }, ans: pts, disp: pts.map(pt).join(', '), steps: ['Start each dot at the origin, where the two axes cross at (0, 0). The first number moves you across; the second moves you up or down.', ...pts.map(([x,y])=>`${pt([x,y])}: ${x===0 ? 'do not move across' : `move ${Math.abs(x)} ${x<0?'left':'right'}`}, then ${y===0 ? 'do not move vertically' : `move ${Math.abs(y)} ${y<0?'down':'up'}`}.`)] };
  },
};
const plotline: Skill = {
  id: 'plotline', name: 'Plot a straight line', topic: 'Graphs', lo: 4, hi: 6.5, pre: ['plotpts', 'subst'],
  guide: {"title": "Draw a straight line", "steps": ["Think of y = 2x + 1 as a machine. x is the number you put in; y is the number you get out. 2x means 2 times the number you put in. The two numbered lines on the grid cross at zero.", "Try putting in 0. Two times 0 is 0; 0 plus 1 is 1. From where the lines cross, use the number you put in to go across (0 squares) and the answer to go up (1 square). Tap that spot for the first dot.", "Try 1. Two times 1 is 2; 2 plus 1 is 3. Start from the crossing again. Go 1 square right and 3 squares up. Tap there for the second dot.", "The app draws the line through your two dots. If the answer from the machine has a minus sign, go down instead of up."]},
  gen: (t, r) => {
    const m = t < 0.4 ? r.pick([1, 2, -1, -2, 3]) : r.pick([1, 2, -1, -2, 3, -3, 0]), c = r.i(-3, 3);
    return { prompt: `Draw the line ${lineEq(m, c)}.`, kind: 'plot', plot: { mode: 'line', ...GRID }, ans: { m, c }, disp: `the line through (0, ${iS(c)}) and (1, ${iS(m + c)})`, steps: [`Choose x = 0 for the first dot. Multiplying zero by the slope gives zero, so only ${iS(c)} remains. Plot (0, ${iS(c)}).\ny = (${iS(m)}) × 0 + (${iS(c)}) = ${iS(c)}`, `For the second dot, choose x = 1. Multiply by the slope and add the starting height. Plot (1, ${iS(m+c)}).\ny = (${iS(m)}) × 1 + (${iS(c)}) = ${iS(m+c)}`, 'Place those two points. The line is drawn through them.'] };
  },
};
const plotroots: Skill = {
  id: 'plotroots', name: 'Plot where a curve crosses the x-axis', topic: 'Graphs', lo: 6.5, hi: 8.5, pre: ['quad', 'plotpts'],
  guide: { title: 'Mark where a curve crosses the x-axis', steps: ['A curve crosses the x-axis exactly where y = 0, so the question is really "solve the equation with y set to 0".', 'Example: mark where y = x^2 - x - 6 crosses the x-axis. Set y = 0: x^2 - x - 6 = 0.', 'Factor: find two numbers that multiply to -6 and add to -1. That is -3 and 2, giving (x - 3)(x + 2) = 0.', 'Each bracket can be 0, so x = 3 or x = -2.', 'Mark the points (3, 0) and (-2, 0) on the grid: both sit on the x-axis itself.'], tip: 'Factoring first is usually the quickest way in.' },
  gen: (t, r) => {
    let a = r.i(-4, 4), b = r.i(-4, 4); if (a === b) b = a + 1; if (a > b) [a, b] = [b, a];
    const s = -(a + b), p = a * b;
    const eq = `y = x² ${s === 0 ? '' : (s < 0 ? `${MINUS} ` : '+ ') + Math.abs(s) + 'x '}${p === 0 ? '' : (p < 0 ? `${MINUS} ` : '+ ') + Math.abs(p)}`.trim();
    return { prompt: `Mark the points where the curve ${eq} crosses the x-axis.`, kind: 'plot', plot: { mode: 'points', ...GRID, max: 4 }, ans: [[a, 0], [b, 0]], disp: `(${iS(a)}, 0) and (${iS(b)}, 0)`, steps: [`Set y = 0: x² ${s === 0 ? '' : (s < 0 ? `${MINUS} ` : '+ ') + Math.abs(s) + 'x '}${p === 0 ? '' : (p < 0 ? `${MINUS} ` : '+ ') + Math.abs(p)} = 0.`.replace('  ', ' '), `Factor: (x ${a <= 0 ? '+' : MINUS} ${Math.abs(a)})(x ${b <= 0 ? '+' : MINUS} ${Math.abs(b)}) = 0.`.replace(/\+ 0|− 0/g, '+ 0'), `A product can only be zero if one of its factors is zero. The brackets give x = ${iS(a)} and x = ${iS(b)}. Their height is zero, so mark ${pt([a,0])} and ${pt([b,0])}.`] };
  },
};
const plotint: Skill = {
  id: 'plotint', name: 'Plot where a line meets a parabola', topic: 'Graphs', lo: 8, hi: 10, pre: ['plotroots', 'simult'],
  guide: { title: 'Mark where a line meets a parabola', steps: ['A parabola is the U-shaped curve of y = x^2. Where a straight line meets it, both equations give the same y, so set them equal.', 'Example: mark where y = x^2 meets y = 3x - 2. Set them equal: x^2 = 3x - 2.', 'Move everything to one side: x^2 - 3x + 2 = 0.', 'Factor: two numbers that multiply to 2 and add to -3 are -1 and -2, so (x - 1)(x - 2) = 0, giving x = 1 or x = 2.', 'Get each y from the easier equation, the line: x = 1 gives y = 1, and x = 2 gives y = 4.', 'Mark (1, 1) and (2, 4) on the grid.'], tip: 'A line can meet a parabola twice, once or never; in these questions it meets twice.' },
  gen: (t, r) => {
    let a = r.i(-3, 3), b = r.i(-3, 3); if (a === b) b = a + 2;
    // parabola y = x^2, line through (a, a^2) and (b, b^2): y = (a+b)x - ab
    const m = a + b, c = -a * b;
    const pts = [[a, a * a], [b, b * b]];
    return { prompt: `Mark the points where y = x² meets ${lineEq(m, c)}.`, kind: 'plot', plot: { mode: 'points', xr: [-5, 5], yr: [-2, Math.max(10, ...pts.map(p => p[1]))], max: 4 }, ans: pts, disp: pts.map(pt).join(' and '), steps: [`At a meeting point the line and the curve have the same height for the same x. Set their formulas equal.\nx² = ${lineEq(m,c).slice(4)}`, `Rearrange: x² ${m === 0 ? '' : (m > 0 ? `${MINUS} ` : '+ ') + Math.abs(m) + 'x '}${c === 0 ? '' : (c > 0 ? `${MINUS} ` : '+ ') + Math.abs(c)} = 0, which is (x ${a <= 0 ? '+' : MINUS} ${Math.abs(a)})(x ${b <= 0 ? '+' : MINUS} ${Math.abs(b)}) = 0.`, `Set each bracket to zero to get the two x values. Put them into y = x² to get the heights.\n(${iS(a)})² = ${a*a}\n(${iS(b)})² = ${b*b}`, `Mark ${pt(pts[0])} and ${pt(pts[1])}. Each point is on both graphs.`] };
  },
};
export const skills6: Skill[] = [plotpts, plotline, plotroots, plotint];
export type { Q };
