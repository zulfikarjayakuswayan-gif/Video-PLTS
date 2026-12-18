import React from 'react';
import {AbsoluteFill} from 'remotion';

export const FONT = '"DejaVu Sans", "Noto Sans", Arial, sans-serif';
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const ramp = (lf: number, a: number, b: number) => clamp((lf - a) / (b - a), 0, 1);

export type Pt = [number, number];

export function polyPoint(pts: Pt[], t: number): Pt {
  const lens: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    lens.push(d);
    total += d;
  }
  let d = t * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i]) {
      const k = lens[i] === 0 ? 0 : d / lens[i];
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    d -= lens[i];
  }
  return pts[pts.length - 1];
}

export const Wire: React.FC<{pts: Pt[]; color?: string; width?: number; opacity?: number}> = ({
  pts,
  color = '#c9d3e6',
  width = 8,
  opacity = 1,
}) => (
  <polyline
    points={pts.map((p) => p.join(',')).join(' ')}
    fill="none"
    stroke={color}
    strokeWidth={width}
    strokeLinejoin="round"
    strokeLinecap="round"
    opacity={opacity}
  />
);

export const Dots: React.FC<{
  pts: Pt[];
  lf: number;
  n?: number;
  speed?: number;
  color?: string;
  r?: number;
  opacity?: number;
}> = ({pts, lf, n = 10, speed = 0.012, color = '#ffd36b', r = 7, opacity = 1}) => (
  <g opacity={opacity}>
    {Array.from({length: n}).map((_, i) => {
      const t = (lf * speed + i / n) % 1;
      const [x, y] = polyPoint(pts, t);
      return <circle key={i} cx={x} cy={y} r={r} fill={color} filter="url(#glow)" />;
    })}
  </g>
);

export const Readout: React.FC<{x: number; y: number; w: number; label: string; value: string}> = ({x, y, w, label, value}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={84} rx={18} fill="#0d1b36" stroke="#2c4a80" strokeWidth={3} />
    <text x={26} y={52} fontSize={26} fontWeight={700} fill="#8fb0e6" letterSpacing={2}>{label}</text>
    <text x={w - 26} y={57} fontSize={42} fontWeight={800} textAnchor="end" fill="#ffd36b">{value}</text>
  </g>
);

const STEPS = 6;

export const Frame: React.FC<{
  lf: number;
  D: number;
  idx: number;
  title: string;
  sub: string;
  caption: string[];
  note?: boolean;
  bg?: [string, string];
  children: React.ReactNode;
}> = ({lf, D, idx, title, sub, caption, note, bg = ['#07142b', '#10305a'], children}) => {
  const fadeIn = ramp(lf, 0, 8);
  const fadeOut = 1 - ramp(lf, D - 6, D);
  const capOp = ramp(lf, 10, 22);
  const titleOp = ramp(lf, 2, 14);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg,${bg[0]},${bg[1]})`, fontFamily: FONT, opacity: Math.min(fadeIn, fadeOut)}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {children}

        {/* header */}
        <text x={540} y={105} fontSize={28} fontWeight={700} textAnchor="middle" fill="#8fb0e6" letterSpacing={3}>
          HOW A SOLAR POWER PLANT (PLTS) WORKS
        </text>
        <line x1={150} y1={205} x2={150 + (STEPS - 1) * 156} y2={205} stroke="#1f3a6a" strokeWidth={6} />
        <line x1={150} y1={205} x2={150 + idx * 156} y2={205} stroke="#2fd2b0" strokeWidth={6} />
        {Array.from({length: STEPS}).map((_, i) => {
          const done = i < idx;
          const on = i === idx;
          return (
            <g key={i}>
              <circle cx={150 + i * 156} cy={205} r={on ? 40 : 32} fill={on ? '#ffb938' : done ? '#2fd2b0' : '#13284d'} stroke={on ? '#fff0c4' : done ? '#2fd2b0' : '#2c4a80'} strokeWidth={4} />
              <text x={150 + i * 156} y={205 + (on ? 14 : 11)} fontSize={on ? 40 : 32} fontWeight={800} textAnchor="middle" fill={on || done ? '#07142b' : '#6f86b0'}>
                {i + 1}
              </text>
            </g>
          );
        })}
        <g opacity={titleOp}>
          <text x={540} y={330} fontSize={56} fontWeight={800} textAnchor="middle" fill="#ffffff">{title}</text>
          <text x={540} y={385} fontSize={32} textAnchor="middle" fill="#8fb0e6">{sub}</text>
        </g>

        {note && (
          <text x={540} y={1450} fontSize={24} textAnchor="middle" fill="#6f86b0">Illustrative values</text>
        )}

        {/* caption */}
        <g opacity={capOp} transform={`translate(0 ${(1 - capOp) * 20})`}>
          <rect x={60} y={1478} width={960} height={140} rx={24} fill="#050c1c" opacity={0.85} stroke="#2c4a80" strokeWidth={3} />
          <text x={540} y={1540} fontSize={34} textAnchor="middle" fill="#f1f5ff">{caption[0]}</text>
          <text x={540} y={1589} fontSize={34} textAnchor="middle" fill="#f1f5ff">{caption[1]}</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
