import React from 'react';
import { Visual } from './types';
import { MathText } from './mathtext';

const INK = '#1b2433', FILL = 'rgba(27,36,51,.06)', STROKE = '#1b2433', SOFT = '#8a93a3', ACC = '#b8381c';
const T: React.FC<{ x: number; y: number; children: React.ReactNode; anchor?: 'start' | 'middle' | 'end'; size?: number; fill?: string; bold?: boolean }> = ({ x, y, children, anchor = 'middle', size = 14, fill = INK, bold }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={fill} fontWeight={bold ? 700 : 500} fontFamily="inherit">{children}</text>
);
const num = (s: string) => parseFloat(s);
const wedge = (cx: number, cy: number, r: number, a1: number, a2: number) => {
  const p = (a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  const d = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1));
  return `M ${p(a1)} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p(a2)}`;
};
const mn = (n: number) => (n < 0 ? '\u2212' + -n : String(n));
const pol = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;

export const VisualView: React.FC<{ v: Visual }> = ({ v }) => {
  switch (v.k) {
    case 'rect': {
      const rw = num(v.w), rh = num(v.h), r = isFinite(rw) && isFinite(rh) && rh > 0 ? Math.min(3.2, Math.max(0.45, rw / rh)) : 1.9;
      const W = r >= 210 / 110 ? 210 : 110 * r, H = r >= 210 / 110 ? 210 / r : 110, rx0 = 155 - W / 2, ry0 = 95 - H / 2;
      return (
        <svg viewBox="0 0 320 190" className="mq-svg" role="img" aria-label="Rectangle with labelled sides">
          <rect x={rx0} y={ry0} width={W} height={H} rx="4" fill={FILL} stroke={STROKE} strokeWidth="2.5" />
          <T x={155} y={ry0 - 10} bold>{v.w}</T><T x={rx0 + W + 12} y={95 + 5} anchor="start" bold>{v.h}</T>
        </svg>
      );
    }
    case 'lshape': {
      const W = num(v.W), H = num(v.H), w = num(v.w), h = num(v.h);
      const sx = 220 / W, sy = 130 / H, x0 = 50, y0 = 30;
      const P = [[0, 0], [W - w, 0], [W - w, h], [W, h], [W, H], [0, H]].map(([a, b]) => `${x0 + a * sx},${y0 + b * sy}`).join(' ');
      return (
        <svg viewBox="0 0 320 210" className="mq-svg" role="img" aria-label="L-shaped region">
          <polygon points={P} fill={FILL} stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
          <polyline points={`${x0 + (W - w) * sx},${y0} ${x0 + W * sx},${y0} ${x0 + W * sx},${y0 + h * sy}`} fill="none" stroke={SOFT} strokeDasharray="5 5" />
          <T x={x0 + (W * sx) / 2} y={y0 + H * sy + 20} bold>{v.W} cm</T>
          <T x={x0 - 8} y={y0 + (H * sy) / 2} anchor="end" bold>{v.H} cm</T>
          <T x={x0 + (W - w / 2) * sx} y={y0 + h * sy / 2 + 5} size={12} fill="#5d6677">{v.w}</T>
          <T x={x0 + W * sx + 8} y={y0 + (h * sy) / 2 + 5} anchor="start" size={12} fill="#5d6677">{v.h}</T>
        </svg>
      );
    }
    case 'rtri': {
      const pa = parseFloat(v.ang || ''), nv = num(v.v), nb = num(v.b), nc = num(v.c);
      let A = nv, B = nb; // vertical and horizontal legs
      if (!isFinite(A) && isFinite(B) && isFinite(nc) && nc > B) A = Math.sqrt(nc * nc - B * B);
      if (!isFinite(B) && isFinite(A) && isFinite(nc) && nc > A) B = Math.sqrt(nc * nc - A * A);
      const t = isFinite(pa) && !v.ang?.includes('x') ? Math.tan((Math.min(70, Math.max(18, pa)) * Math.PI) / 180) : isFinite(A) && isFinite(B) ? Math.min(2, Math.max(0.35, A / B)) : 0.62;
      let w = 210, h = 210 * t; if (h > 130) { h = 130; w = 130 / t; }
      const x0 = 50, y0 = 170, x1 = x0 + w, y1 = y0 - h, phi = Math.atan2(h, w), r = Math.min(40, w / 3, h / 2 + 8);
      const [lx, ly] = pol(x1, y0, r + 26, Math.PI + phi / 2);
      return (
        <svg viewBox="0 0 320 210" className="mq-svg" role="img" aria-label="Right-angled triangle">
          <polygon points={`${x0},${y0} ${x1},${y0} ${x0},${y1}`} fill={FILL} stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
          <polyline points={`${x0},${y0 - 18} ${x0 + 18},${y0 - 18} ${x0 + 18},${y0}`} fill="none" stroke={STROKE} strokeWidth="2" />
          <T x={38} y={(y0 + y1) / 2 + 5} anchor="end" bold fill={v.v === 'x' || v.v === '?' ? ACC : INK}>{v.v}</T>
          <T x={(x0 + x1) / 2} y={194} bold fill={v.b === 'x' || v.b === '?' ? ACC : INK}>{v.b}</T>
          <T x={(x0 + x1) / 2 + 14} y={(y0 + y1) / 2 - 8} anchor="start" bold fill={v.c === '?' ? ACC : INK}>{v.c}</T>
          {v.ang && <><path d={wedge(x1, y0, r, Math.PI, Math.PI + phi)} fill="none" stroke={ACC} strokeWidth="2.5" /><T x={lx} y={ly + 5} size={13} bold fill={ACC} anchor="middle">{v.ang}</T></>}
        </svg>
      );
    }
    case 'tri3': {
      const raw = v.angles.map(parseFloat); const known = raw.filter(isFinite);
      const ang = raw.map(a => (isFinite(a) ? a : Math.max(10, 180 - known.reduce((p, c) => p + c, 0))));
      const rad = (d: number) => (d * Math.PI) / 180, [A, B] = ang;
      const ux = Math.sin(rad(B)) * Math.cos(rad(A)) / Math.sin(rad(A + B)), uh = Math.sin(rad(A)) * Math.sin(rad(B)) / Math.sin(rad(A + B));
      const minx = Math.min(0, ux), maxx = Math.max(1, ux), sc = Math.min(250 / (maxx - minx), 135 / uh);
      const ox = 160 - ((minx + maxx) / 2) * sc, by = 170;
      const P = [[ox, by], [ox + sc, by], [ox + ux * sc, by - uh * sc]];
      const lab = P.map((p, i) => {
        const o = [P[(i + 1) % 3], P[(i + 2) % 3]].map(q => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); return [dx / l, dy / l, l]; });
        let bx = o[0][0] + o[1][0], by2 = o[0][1] + o[1][1]; const bl = Math.hypot(bx, by2); bx /= bl; by2 /= bl;
        const d = Math.min(Math.min(o[0][2], o[1][2]) * 0.5, Math.max(26, 17 / Math.sin(rad(ang[i]) / 2)));
        return [p[0] + bx * d, p[1] + by2 * d + 4];
      });
      return (
        <svg viewBox="0 0 320 200" className="mq-svg" role="img" aria-label="Triangle with angles">
          <polygon points={P.map(p => p.join(',')).join(' ')} fill={FILL} stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
          {v.angles.map((t, i) => <T key={i} x={lab[i][0]} y={lab[i][1]} size={13} bold fill={t === 'x' ? ACC : INK}>{t}</T>)}
        </svg>
      );
    }
    case 'straight': {
      const [a, b] = v.angles; const pa = parseFloat(a), pb = parseFloat(b);
      const th = Math.min(160, Math.max(20, isFinite(pa) ? pa : 180 - pb)) * Math.PI / 180;
      const lab = (a0: number, a1: number, sec: number) => { const m = (a0 + a1) / 2, R = Math.max(62, Math.min(84, 19 / Math.sin(sec / 2))); return pol(160, 130, R, m); };
      const [ax, ay] = lab(0, -th, th), [bx, by] = lab(-th, -Math.PI, Math.PI - th);
      return (
        <svg viewBox="0 0 320 170" className="mq-svg" role="img" aria-label="Angles on a straight line">
          <line x1="20" y1="130" x2="300" y2="130" stroke={STROKE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="160" y1="130" x2={160 + 105 * Math.cos(th)} y2={130 - 105 * Math.sin(th)} stroke={STROKE} strokeWidth="2.5" strokeLinecap="round" />
          <path d={wedge(160, 130, 40, 0, -th)} fill="none" stroke={SOFT} strokeWidth="2.5" /><path d={wedge(160, 130, 40, -th, -Math.PI)} fill="none" stroke={SOFT} strokeWidth="2.5" />
          <T x={ax} y={ay + 4} size={13} bold fill={a === 'x' ? ACC : INK}>{a}</T><T x={bx} y={by + 4} size={13} bold fill={b === 'x' ? ACC : INK}>{b}</T>
        </svg>
      );
    }
    case 'circle': {
      return (
        <svg viewBox="0 0 320 200" className="mq-svg" role="img" aria-label="Circle">
          <circle cx="160" cy="100" r="78" fill={FILL} stroke={STROKE} strokeWidth="2.5" />
          {v.mode === 'r' ? <><line x1="160" y1="100" x2="238" y2="100" stroke={ACC} strokeWidth="2.5" /><circle cx="160" cy="100" r="3.5" fill={STROKE} /><T x={199} y={92} bold>{v.label}</T></> : <><line x1="82" y1="100" x2="238" y2="100" stroke={ACC} strokeWidth="2.5" /><circle cx="160" cy="100" r="3.5" fill={STROKE} /><T x={160} y={90} bold>{v.label}</T></>}
        </svg>
      );
    }
    case 'cuboid': {
      const cl = num(v.l), cw = num(v.w), ch = num(v.h), ok = isFinite(cl) && isFinite(cw) && isFinite(ch);
      const k = ok ? Math.min(150 / cl, 100 / ch) : 1, W = ok ? Math.max(50, cl * k) : 140, H = ok ? Math.max(36, ch * k) : 90;
      const d = ok ? Math.min(70, Math.max(26, cw * k * 0.5)) : 50, dy = d * 0.8;
      const tx = (320 - (W + d)) / 2, ty = (190 - (H + dy)) / 2 + 2, fy = ty + dy;
      return (
        <svg viewBox="0 0 320 210" className="mq-svg" role="img" aria-label="Cuboid">
          <polygon points={`${tx},${fy} ${tx + W},${fy} ${tx + W},${fy + H} ${tx},${fy + H}`} fill={FILL} stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points={`${tx},${fy} ${tx + d},${ty} ${tx + W + d},${ty} ${tx + W},${fy}`} fill="rgba(27,36,51,.03)" stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points={`${tx + W},${fy} ${tx + W + d},${ty} ${tx + W + d},${ty + H} ${tx + W},${fy + H}`} fill={SOFT} stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
          <T x={tx + W / 2} y={fy + H + 19} bold>{v.l}</T><T x={tx - 8} y={fy + H / 2 + 5} anchor="end" bold>{v.h}</T><T x={tx + W + d / 2 + 6} y={fy + H + 17 - dy / 2} anchor="start" size={13} bold>{v.w}</T>
        </svg>
      );
    }
    case 'cyl': {
      const cr = num(v.r), chh = num(v.h), ok = isFinite(cr) && isFinite(chh), k = ok ? Math.min(66 / cr, 120 / chh) : 1;
      const rx = ok ? Math.min(70, Math.max(30, cr * k)) : 70, ry = rx * 0.31, Hh = ok ? Math.min(125, Math.max(44, chh * k)) : 120;
      const cx = 160, ty = (220 - (Hh + 2 * ry)) / 2 + ry + 6, by = ty + Hh;
      return (
        <svg viewBox="0 0 320 220" className="mq-svg" role="img" aria-label="Cylinder">
          <path d={`M ${cx - rx} ${ty} L ${cx - rx} ${by} A ${rx} ${ry} 0 0 0 ${cx + rx} ${by} L ${cx + rx} ${ty}`} fill={FILL} stroke={STROKE} strokeWidth="2.5" />
          <ellipse cx={cx} cy={ty} rx={rx} ry={ry} fill="rgba(27,36,51,.03)" stroke={STROKE} strokeWidth="2.5" />
          <line x1={cx} y1={ty} x2={cx + rx} y2={ty} stroke={ACC} strokeWidth="2.5" /><circle cx={cx} cy={ty} r="3" fill={ACC} /><T x={cx + rx / 2} y={ty - ry - 6} size={13} bold>{v.r}</T>
          <T x={cx - rx - 10} y={ty + Hh / 2 + 5} anchor="end" bold>{v.h}</T>
        </svg>
      );
    }
    case 'graph': {
      let [x0, x1] = v.xr, [y0, y1] = v.yr; v.pts?.forEach(p => { if (p.x > x1) x1 = Math.ceil(p.x) + 1; if (p.x < x0) x0 = Math.floor(p.x) - 1; if (p.y > y1) y1 = Math.ceil(p.y) + 1; if (p.y < y0) y0 = Math.floor(p.y) - 1; }); const W = 320, H = 300, m = 30;
      const X = (x: number) => m + ((x - x0) / (x1 - x0)) * (W - 2 * m), Y = (y: number) => H - m - ((y - y0) / (y1 - y0)) * (H - 2 * m);
      const stepOf = (lo: number, hi: number) => { const n = hi - lo; return n > 20 ? 5 : n > 10 ? 2 : 1; };
      const sx = stepOf(x0, x1), sy = stepOf(y0, y1);
      const ticksX: number[] = []; for (let i = Math.ceil(x0 / sx) * sx; i <= x1; i += sx) ticksX.push(i);
      const ticksY: number[] = []; for (let i = Math.ceil(y0 / (v.unitGrid ? 1 : sy)) * (v.unitGrid ? 1 : sy); i <= y1; i += v.unitGrid ? 1 : sy) ticksY.push(i);
      const num = (t: number) => (t < 0 ? '\u2212' + -t : String(t));
      const halo = { stroke: '#fff', strokeWidth: 3.5, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const };
      return (
        <svg viewBox={`0 0 ${W} ${H}`} className="mq-svg mq-graph" role="img" aria-label="Coordinate graph">
          <defs><clipPath id="mqclip"><rect x={m} y={m} width={W - 2 * m} height={H - 2 * m} /></clipPath></defs>
          <rect x={m} y={m} width={W - 2 * m} height={H - 2 * m} fill="#fff" stroke="#9aa3b2" strokeWidth="1" />
          {ticksX.map(t => <line key={'gx' + t} x1={X(t)} y1={m} x2={X(t)} y2={H - m} stroke={t === 0 ? INK : '#d5d9e0'} strokeWidth={t === 0 ? 1.6 : 1} />)}
          {ticksY.map(t => <line key={'gy' + t} x1={m} y1={Y(t)} x2={W - m} y2={Y(t)} stroke={t === 0 ? INK : '#d5d9e0'} strokeWidth={t === 0 ? 1.6 : 1} />)}
          {v.line && <line className="mq-draw" clipPath="url(#mqclip)" x1={X(x0 - 1)} y1={Y(v.line.m * (x0 - 1) + v.line.c)} x2={X(x1 + 1)} y2={Y(v.line.m * (x1 + 1) + v.line.c)} stroke={STROKE} strokeWidth="3" strokeLinecap="round" />}
          {v.pts?.map((p, i) => <g key={i}><circle cx={X(p.x)} cy={Y(p.y)} r="5" fill={ACC} stroke="#fff" strokeWidth="2" /></g>)}
          {ticksX.filter(t => t !== 0).map(t => <text key={'tx' + t} x={X(t)} y={H - m + 14} textAnchor="middle" fontSize="10" fill="#3d4656" {...halo}>{num(t)}</text>)}
          {ticksY.filter(t => t !== 0 && t % sy === 0).map(t => <text key={'ty' + t} x={m - 5} y={Y(t) + 3.5} textAnchor="end" fontSize="10" fill="#3d4656" {...halo}>{num(t)}</text>)}
          <T x={W - m + 9} y={Y(0) + 4} size={12} bold>x</T><T x={X(0)} y={m - 8} size={12} bold>y</T>
        </svg>
      );
    }
    case 'bars': {
      const max = Math.max(...v.values); const step = max <= 20 ? 2 : max <= 40 ? 5 : 10; const top = Math.ceil(max / step) * step + step;
      const W = 320, H = 220, L = 34, B = 30, Tp = 14; const bw = (W - L - 12) / v.values.length;
      const Yv = (n: number) => H - B - (n / top) * (H - B - Tp);
      const ticks: number[] = []; for (let t = 0; t <= top; t += step) ticks.push(t);
      return (
        <svg viewBox={`0 0 ${W} ${H}`} className="mq-svg" role="img" aria-label="Bar chart">
          {ticks.map(t => <g key={t}><line x1={L} y1={Yv(t)} x2={W - 6} y2={Yv(t)} stroke="#cfd3da" /><T x={L - 6} y={Yv(t) + 4} anchor="end" size={10} fill="#5d6677">{t}</T></g>)}
          {v.values.map((val, i) => <g key={i}><rect className="mq-bar" style={{ animationDelay: `${i * 70}ms`, transformOrigin: `${L + i * bw + bw / 2}px ${H - B}px` }} x={L + i * bw + bw * 0.18} y={Yv(val)} width={bw * 0.64} height={H - B - Yv(val)} fill="#1b2433" /><T x={L + i * bw + bw / 2} y={H - 11} size={11}>{v.labels[i]}</T></g>)}
          
        </svg>
      );
    }
    case 'table':
      return <table className="mq-table"><thead><tr>{v.head.map(h => <th key={h} scope="col"><MathText text={h} /></th>)}</tr></thead><tbody>{v.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}><MathText text={String(c)} /></td>)}</tr>)}</tbody></table>;
    case 'emoji': {
      const col: Record<string, string> = { '🔴': '#b8381c', '🔵': '#1f4e8c', '🟢': '#2f6b3f', '🍎': '#b8381c' };
      return <div className="mq-emoji" aria-label="Counters">{v.items.map((it, i) => <span key={i} className="mq-emoji-group">{Array.from({ length: it.n }, (_, j) => <span key={j} className="mq-disc" style={{ background: col[it.e] || '#1b2433', animationDelay: `${(i * 5 + j) * 25}ms` }} />)}</span>)}</div>;
    }
    case 'thermo': {
      const lo = -25, hi = 20, W = 320; const X = (n: number) => 20 + ((n - lo) / (hi - lo)) * (W - 40);
      const [a, b] = v.vals;
      const ticks: number[] = []; for (let t = -20; t <= 20; t += 5) ticks.push(t);
      return (
        <svg viewBox="0 0 320 90" className="mq-svg" role="img" aria-label="Number line">
          <line x1="20" y1="50" x2="300" y2="50" stroke={INK} strokeWidth="2" />
          {ticks.map(t => <g key={t}><line x1={X(t)} y1="44" x2={X(t)} y2="56" stroke={INK} /><T x={X(t)} y={74} size={11} fill="#5d6677">{mn(t)}</T></g>)}
          <line x1={X(a)} y1="30" x2={X(b)} y2="30" stroke={ACC} strokeWidth="3" strokeLinecap="round" />
          <circle cx={X(a)} cy="50" r="6" fill={STROKE} /><circle cx={X(b)} cy="50" r="6" fill="#fff" stroke={ACC} strokeWidth="3" />
          <T x={X(a)} y={22} size={11} bold>start {mn(a)}</T>
        </svg>
      );
    }
  }
};
