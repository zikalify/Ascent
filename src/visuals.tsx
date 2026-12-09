import React from 'react';
import { Visual } from './types';

const INK = '#1b2433', FILL = 'rgba(27,36,51,.06)', STROKE = '#1b2433', SOFT = '#8a93a3', ACC = '#b8381c';
const T: React.FC<{ x: number; y: number; children: React.ReactNode; anchor?: 'start' | 'middle' | 'end'; size?: number; fill?: string; bold?: boolean }> = ({ x, y, children, anchor = 'middle', size = 14, fill = INK, bold }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={fill} fontWeight={bold ? 700 : 500} fontFamily="inherit">{children}</text>
);
const num = (s: string) => parseFloat(s);

export const VisualView: React.FC<{ v: Visual }> = ({ v }) => {
  switch (v.k) {
    case 'rect': {
      return (
        <svg viewBox="0 0 320 190" className="mq-svg" role="img" aria-label="Rectangle with labelled sides">
          <rect x="50" y="40" width="210" height="110" rx="4" fill={FILL} stroke={STROKE} strokeWidth="2.5" />
          <T x={155} y={30} bold>{v.w}</T><T x={272} y={100} anchor="start" bold>{v.h}</T>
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
          <polygon points={`${x0 + (W - w) * sx},${y0} ${x0 + W * sx},${y0} ${x0 + W * sx},${y0 + h * sy} ${x0 + (W - w) * sx},${y0 + h * sy}`} fill="none" stroke={SOFT} strokeDasharray="5 5" />
          <T x={x0 + (W * sx) / 2} y={y0 + H * sy + 20} bold>{v.W} cm</T>
          <T x={x0 - 8} y={y0 + (H * sy) / 2} anchor="end" bold>{v.H} cm</T>
          <T x={x0 + (W - w / 2) * sx} y={y0 + h * sy / 2 + 5} size={12} fill="#5d6677">{v.w}</T>
          <T x={x0 + W * sx + 8} y={y0 + (h * sy) / 2 + 5} anchor="start" size={12} fill="#5d6677">{v.h}</T>
        </svg>
      );
    }
    case 'rtri': {
      return (
        <svg viewBox="0 0 320 210" className="mq-svg" role="img" aria-label="Right-angled triangle">
          <polygon points="50,170 260,170 50,40" fill={FILL} stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
          <polyline points="50,152 68,152 68,170" fill="none" stroke={STROKE} strokeWidth="2" />
          <T x={38} y={110} anchor="end" bold fill={v.v === 'x' || v.v === '?' ? ACC : INK}>{v.v}</T>
          <T x={155} y={194} bold fill={v.b === 'x' || v.b === '?' ? ACC : INK}>{v.b}</T>
          <T x={168} y={96} anchor="start" bold fill={v.c === '?' ? ACC : INK}>{v.c}</T>
          {v.ang && <><path d="M 225 170 A 35 35 0 0 1 231 148" fill="none" stroke={ACC} strokeWidth="2.5" /><T x={205} y={160} size={13} bold fill={ACC} anchor="middle">{v.ang}</T></>}
        </svg>
      );
    }
    case 'tri3': {
      const [a, b, c] = v.angles;
      return (
        <svg viewBox="0 0 320 200" className="mq-svg" role="img" aria-label="Triangle with angles">
          <polygon points="40,160 280,160 150,30" fill={FILL} stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
          <T x={74} y={150} size={13} bold>{a}</T><T x={245} y={150} size={13} bold>{b}</T><T x={150} y={68} size={13} bold fill={c === 'x' ? ACC : INK}>{c}</T>
        </svg>
      );
    }
    case 'straight': {
      const [a, b] = v.angles;
      return (
        <svg viewBox="0 0 320 170" className="mq-svg" role="img" aria-label="Angles on a straight line">
          <line x1="20" y1="130" x2="300" y2="130" stroke={STROKE} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="160" y1="130" x2="230" y2="30" stroke={STROKE} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 200 130 A 40 40 0 0 0 188 102" fill="none" stroke={SOFT} strokeWidth="2.5" /><path d="M 120 130 A 40 40 0 0 1 150 92" fill="none" stroke={SOFT} strokeWidth="2.5" />
          <T x={214} y={118} size={13} bold fill={a === 'x' ? ACC : INK}>{a}</T><T x={112} y={118} size={13} bold fill={b === 'x' ? ACC : INK}>{b}</T>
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
      return (
        <svg viewBox="0 0 320 210" className="mq-svg" role="img" aria-label="Cuboid">
          <polygon points="60,80 200,80 200,170 60,170" fill={FILL} stroke={STROKE} strokeWidth="2.5" />
          <polygon points="60,80 110,40 250,40 200,80" fill="rgba(27,36,51,.03)" stroke={STROKE} strokeWidth="2.5" />
          <polygon points="200,80 250,40 250,130 200,170" fill={SOFT} stroke={STROKE} strokeWidth="2.5" />
          <T x={130} y={192} bold>{v.l}</T><T x={52} y={130} anchor="end" bold>{v.h}</T><T x={236} y={168} anchor="start" size={13} bold>{v.w}</T>
        </svg>
      );
    }
    case 'cyl': {
      return (
        <svg viewBox="0 0 320 220" className="mq-svg" role="img" aria-label="Cylinder">
          <path d="M 90 50 L 90 170 A 70 22 0 0 0 230 170 L 230 50" fill={FILL} stroke={STROKE} strokeWidth="2.5" />
          <ellipse cx="160" cy="50" rx="70" ry="22" fill="rgba(27,36,51,.03)" stroke={STROKE} strokeWidth="2.5" />
          <line x1="160" y1="50" x2="230" y2="50" stroke={ACC} strokeWidth="2.5" /><T x={196} y={44} size={13} bold>{v.r}</T>
          <T x={80} y={115} anchor="end" bold>{v.h}</T>
        </svg>
      );
    }
    case 'graph': {
      const [x0, x1] = v.xr, [y0, y1] = v.yr; const W = 320, H = 300, m = 30;
      const X = (x: number) => m + ((x - x0) / (x1 - x0)) * (W - 2 * m), Y = (y: number) => H - m - ((y - y0) / (y1 - y0)) * (H - 2 * m);
      const stepOf = (lo: number, hi: number) => { const n = hi - lo; return n > 20 ? 5 : n > 10 ? 2 : 1; };
      const sx = stepOf(x0, x1), sy = stepOf(y0, y1);
      const ticksX: number[] = []; for (let i = Math.ceil(x0 / sx) * sx; i <= x1; i += sx) ticksX.push(i);
      const ticksY: number[] = []; for (let i = Math.ceil(y0 / sy) * sy; i <= y1; i += sy) ticksY.push(i);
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
          {ticksY.filter(t => t !== 0).map(t => <text key={'ty' + t} x={m - 5} y={Y(t) + 3.5} textAnchor="end" fontSize="10" fill="#3d4656" {...halo}>{num(t)}</text>)}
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
      return <table className="mq-table"><thead><tr>{v.head.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{v.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table>;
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
          {ticks.map(t => <g key={t}><line x1={X(t)} y1="44" x2={X(t)} y2="56" stroke={INK} /><T x={X(t)} y={74} size={11} fill="#5d6677">{t}</T></g>)}
          <line x1={X(a)} y1="30" x2={X(b)} y2="30" stroke={ACC} strokeWidth="3" strokeLinecap="round" />
          <circle cx={X(a)} cy="50" r="6" fill={STROKE} /><circle cx={X(b)} cy="50" r="6" fill="#fff" stroke={ACC} strokeWidth="3" />
          <T x={X(a)} y={22} size={11} bold>start {a}</T>
        </svg>
      );
    }
  }
};
