import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing} from 'remotion';
import timing from './timing.json';

const W = 1080;
const CX = 540;
const CY = 1260; // crank center
const R = 90; // crank radius
const L = 260; // rod length
const HEAD_Y = 815; // bottom of cylinder head (chamber top)
const BORE_L = 400;
const BORE_R = 680;
const START = timing.intro; // frame where the cycle starts
const STROKE_FRAMES = timing.stroke;
const CYCLE_END = START + 4 * STROKE_FRAMES;
const BASE_RATE = 180 / STROKE_FRAMES; // deg per frame during the strokes
const OUTRO_RATE = 2.2; // faster spin while the cycle repeats
const EASE_OUT = Easing.out(Easing.cubic);
const N = 44;
const FONT = '"DejaVu Sans", "Noto Sans", Arial, sans-serif';

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(7);
const PARTS = Array.from({length: N}, () => ({
  u: rand(),
  v: rand(),
  a: rand() * 6.28,
  s: 0.6 + rand() * 0.8,
}));

type RGB = [number, number, number];
const CYAN: RGB = [90, 209, 255];
const YELLOW: RGB = [255, 216, 77];
const FIRE: RGB = [255, 106, 61];
const GRAY: RGB = [154, 163, 181];
const mix = (a: RGB, b: RGB, t: number): RGB => {
  const k = Math.max(0, Math.min(1, t));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};
const css = (c: RGB) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;
const wrap = (a: number) => (((a + 180) % 360) + 360) % 360 - 180;
const lobeLift = (rel: number) =>
  Math.abs(rel) < 45 ? 28 * 0.5 * (1 + Math.cos((Math.PI * rel) / 45)) : 0;

const STROKES = [
  {t: '1 · INTAKE', s: 'Piston moves down, drawing in air and fuel', c: '#5ad1ff'},
  {t: '2 · COMPRESSION', s: 'Piston rises and squeezes the mixture', c: '#ffd84d'},
  {t: '3 · POWER', s: 'Spark ignites the mixture, pushing the piston down', c: '#ff6a3d'},
  {t: '4 · EXHAUST', s: 'Piston rises again, pushing burnt gas out', c: '#9aa3b5'},
];
const PILLS = ['INTAKE', 'COMPRESSION', 'POWER', 'EXHAUST'];

const Spring: React.FC<{x: number; y1: number; y2: number}> = ({x, y1, y2}) => {
  const n = 7;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const y = y1 + ((y2 - y1) * i) / n;
    const dx = i === 0 || i === n ? 0 : i % 2 ? -13 : 13;
    pts.push(`${x + dx},${y}`);
  }
  return <polyline points={pts.join(' ')} fill="none" stroke="#f2b84b" strokeWidth={4} strokeLinejoin="round" />;
};

const Valve: React.FC<{x: number; lift: number; rel: number; color: string; dark: string}> = ({x, lift, rel, color, dark}) => {
  const disc = HEAD_Y + lift;
  return (
    <g>
      {/* port channel */}
      <rect x={x - 22} y={760} width={44} height={55} fill="#0d1230" />
      {/* camshaft piece and cam */}
      <g transform={`translate(${x} 650) rotate(${rel})`}>
        <circle r={18} fill="#c9a24a" />
        <ellipse cx={0} cy={16} rx={13} ry={30} fill="#c9a24a" />
        <circle r={6} fill="#6b5421" />
      </g>
      {/* tappet */}
      <rect x={x - 12} y={668 + lift} width={24} height={14} rx={3} fill="#aab3c5" />
      {/* spring */}
      <rect x={x - 20} y={697 + lift} width={40} height={7} rx={2} fill="#7e8aa3" />
      <Spring x={x} y1={704 + lift} y2={760} />
      {/* stem */}
      <rect x={x - 5} y={682 + lift} width={10} height={HEAD_Y - 682 + 4} rx={3} fill={color} />
      {/* disc */}
      <polygon
        points={`${x - 30},${disc - 8} ${x + 30},${disc - 8} ${x + 22},${disc + 8} ${x - 22},${disc + 8}`}
        fill={color}
        stroke={dark}
        strokeWidth={3}
      />
    </g>
  );
};

export const Engine: React.FC = () => {
  const f = useCurrentFrame();
  let theta: number;
  if (f < START) theta = 0;
  else if (f < CYCLE_END) theta = (f - START) * BASE_RATE;
  else {
    // smoothly speed up after the 4th stroke while the cycle repeats
    const g = f - CYCLE_END;
    const ramp = 30;
    const extra = OUTRO_RATE - BASE_RATE;
    theta = 720 + BASE_RATE * g + (g < ramp ? (extra * g * g) / (2 * ramp) : extra * (g - ramp / 2));
  }
  const phi = ((theta % 720) + 720) % 720;
  const rad = (theta * Math.PI) / 180;

  const crankX = CX + R * Math.sin(rad);
  const crankY = CY - R * Math.cos(rad);
  const pinY = crankY - Math.sqrt(L * L - (R * Math.sin(rad)) ** 2);
  const pistonTop = pinY - 55;

  const camAngle = phi / 2;
  const relIn = wrap(camAngle - 45);
  const relEx = wrap(camAngle - 315);
  const liftIn = lobeLift(relIn);
  const liftEx = lobeLift(relEx);

  // particles
  let count: number;
  if (f < START) count = 0;
  else if (phi < 180) count = Math.ceil((N * phi) / 180);
  else if (phi < 540) count = N;
  else count = Math.ceil(N * (1 - (phi - 540) / 180));

  let col: RGB;
  if (phi < 180) col = CYAN;
  else if (phi < 360) col = mix(CYAN, YELLOW, (phi - 180) / 180);
  else if (phi < 400) col = mix(YELLOW, FIRE, (phi - 360) / 40);
  else if (phi < 540) col = mix(FIRE, [255, 150, 60], (phi - 400) / 140);
  else col = mix([255, 150, 60], GRAY, (phi - 540) / 25);

  const inPower = phi >= 360 && phi < 540 && f >= START;
  const amp = 6 + (inPower ? 12 : 0);
  const chamberH = Math.max(10, pistonTop - HEAD_Y);

  const glow = f >= START ? interpolate(phi, [360, 370, 450, 540], [0, 1, 0.45, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const sparkR = f >= START ? interpolate(phi, [354, 366, 380], [0, 36, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;

  // stroke info
  const active = f >= START && f < START + 4 * STROKE_FRAMES ? Math.floor((f - START) / STROKE_FRAMES) : -1;
  const local = (f - START) % STROKE_FRAMES;
  const clampE = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_OUT} as const;
  const capIn = active >= 0 ? interpolate(local, [0, 12], [0, 1], clampE) : interpolate(f, [CYCLE_END, CYCLE_END + 14], [0, 1], clampE);
  // short fade-out before the next stroke caption so titles do not pop
  const capOut = active >= 0 && active < 3 ? interpolate(local, [STROKE_FRAMES - 8, STROKE_FRAMES], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const capOpacity = capIn * capOut;
  const capShift = (1 - capIn) * 28;
  const introOpacity = interpolate(f, [0, 18], [0, 1], clampE);
  const introY = interpolate(f, [0, 18], [-36, 0], clampE);

  const capTitle = active >= 0 ? STROKES[active].t : 'CYCLE REPEATS';
  const capSub = active >= 0 ? STROKES[active].s : 'Modern petrol engines still work this way';
  const capColor = active >= 0 ? STROKES[active].c : '#f2b84b';

  const streamIn = liftIn > 1 && f >= START;
  const streamEx = liftEx > 1 && f >= START;
  const tStream = (k: number) => ((f * 0.035 + k / 5) % 1);

  const spokes = [0, 60, 120, 180, 240, 300];

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#0a0a1f 0%,#14122e 55%,#241a3a 100%)', fontFamily: FONT}}>
      <svg width={W} height={1920} viewBox={`0 0 ${W} 1920`}>
        {/* floor grid */}
        <g stroke="#3a2f66" strokeWidth={2} opacity={0.55}>
          {Array.from({length: 9}).map((_, i) => (
            <line key={'h' + i} x1={0} x2={W} y1={1430 + i * i * 7 + i * 14} y2={1430 + i * i * 7 + i * 14} />
          ))}
          {Array.from({length: 13}).map((_, i) => (
            <line key={'v' + i} x1={CX} y1={1410} x2={(i - 6) * 220 + CX} y2={1920} />
          ))}
        </g>
        {/* base plate */}
        <rect x={300} y={1395} width={480} height={34} rx={8} fill="#7a4b2a" />
        <rect x={300} y={1395} width={480} height={8} rx={4} fill="#a56a3c" />

        {/* title */}
        <g opacity={introOpacity} transform={`translate(0 ${introY})`}>
          <rect x={270} y={190} width={540} height={220} rx={10} fill="#1a1230" stroke="#d9b24a" strokeWidth={5} />
          <text x={CX} y={325} fontSize={150} fontWeight={800} textAnchor="middle" fill="#fff3cf">1876</text>
          <text x={CX} y={382} fontSize={44} fontWeight={700} textAnchor="middle" fill="#e8d6a0" letterSpacing={3}>NIKOLAUS OTTO</text>
          <text x={CX} y={462} fontSize={36} textAnchor="middle" fill="#b8b3d6">First practical 4-stroke engine</text>
        </g>

        {/* stroke pills */}
        <g opacity={introOpacity}>
          {PILLS.map((p, i) => {
            const x = 82 + i * 232;
            const on = active === i;
            return (
              <g key={p}>
                <rect x={x} y={508} width={220} height={52} rx={26} fill={on ? STROKES[i].c : '#221b44'} stroke={on ? STROKES[i].c : '#3a2f66'} strokeWidth={3} />
                <text x={x + 110} y={544} fontSize={24} fontWeight={800} textAnchor="middle" fill={on ? '#14122e' : '#8d86b8'}>{p}</text>
              </g>
            );
          })}
        </g>

        {/* engine block (behind) */}
        <rect x={380} y={760} width={320} height={410} rx={10} fill="#4b567a" />
        <rect x={380} y={760} width={320} height={55} rx={10} fill="#5d6a94" />
        <rect x={BORE_L} y={HEAD_Y} width={BORE_R - BORE_L} height={355} fill="#0d1230" />
        {/* chamber glow */}
        {glow > 0 && (
          <rect x={BORE_L} y={HEAD_Y} width={BORE_R - BORE_L} height={chamberH} fill="#ff7a2f" opacity={glow * 0.55} />
        )}

        {/* crankcase + flywheel */}
        <rect x={350} y={1150} width={380} height={255} rx={30} fill="#1d2142" stroke="#4b567a" strokeWidth={6} />
        <g transform={`translate(${CX} ${CY}) rotate(${theta})`}>
          <circle r={125} fill="#1d2142" stroke="#e0b64e" strokeWidth={14} />
          {spokes.map((a) => (
            <line key={a} x1={0} y1={0} x2={0} y2={-118} stroke="#e0b64e" strokeWidth={10} transform={`rotate(${a})`} />
          ))}
          <path d="M-62,0 A62,62 0 0 1 62,0 L40,0 A40,40 0 0 0 -40,0 Z" fill="#c9a24a" transform="rotate(180)" />
          <circle r={26} fill="#b6bdd0" />
        </g>

        {/* particles */}
        {PARTS.map((p, i) => {
          if (i >= count) return null;
          const x = BORE_L + 16 + (BORE_R - BORE_L - 32) * p.u + amp * Math.sin(f * 0.35 * p.s + p.a);
          let y = HEAD_Y + 10 + (chamberH - 20) * p.v + amp * 0.8 * Math.cos(f * 0.3 * p.s + p.a * 1.7);
          y = Math.max(HEAD_Y + 8, Math.min(pistonTop - 8, y));
          return <circle key={i} cx={x} cy={y} r={9} fill={css(col)} opacity={0.95} />;
        })}

        {/* spark plug */}
        <rect x={529} y={688} width={22} height={72} rx={4} fill="#e7e9f2" />
        <rect x={522} y={700} width={36} height={12} rx={3} fill="#9aa3b5" />
        <rect x={536} y={760} width={8} height={72} fill="#cfd4e4" />
        {sparkR > 0 && (
          <g>
            <circle cx={CX} cy={836} r={sparkR} fill="#fff3b0" opacity={0.9} />
            <circle cx={CX} cy={836} r={sparkR * 1.7} fill="#ffd84d" opacity={0.35} />
          </g>
        )}

        {/* valves */}
        <line x1={430} y1={650} x2={650} y2={650} stroke="#6b5421" strokeWidth={8} />
        <Valve x={470} lift={liftIn} rel={relIn} color="#3b7bff" dark="#1c3f94" />
        <Valve x={610} lift={liftEx} rel={relEx} color="#ff4d4d" dark="#8f1f1f" />

        {/* flow dots */}
        {streamIn &&
          [0, 1, 2, 3, 4].map((k) => (
            <circle key={'si' + k} cx={470 + (k % 2 ? 6 : -6)} cy={740 + tStream(k) * 160} r={7} fill="#5ad1ff" opacity={0.95} />
          ))}
        {streamEx &&
          [0, 1, 2, 3, 4].map((k) => (
            <circle key={'se' + k} cx={610 + (k % 2 ? 6 : -6)} cy={900 - tStream(k) * 190} r={7} fill="#9aa3b5" opacity={0.95} />
          ))}

        {/* connecting rod */}
        <line x1={CX} y1={pinY} x2={crankX} y2={crankY} stroke="#c4cad9" strokeWidth={26} strokeLinecap="round" />
        <line x1={CX} y1={pinY} x2={crankX} y2={crankY} stroke="#8892ab" strokeWidth={10} strokeLinecap="round" />

        {/* piston */}
        <rect x={BORE_L + 3} y={pistonTop} width={BORE_R - BORE_L - 6} height={110} rx={10} fill="#9aa5c2" stroke="#5d6a94" strokeWidth={4} />
        {[14, 28, 42].map((d) => (
          <line key={d} x1={BORE_L + 3} x2={BORE_R - 3} y1={pistonTop + d} y2={pistonTop + d} stroke="#e0b64e" strokeWidth={5} />
        ))}
        <circle cx={CX} cy={pinY} r={14} fill="#3b4666" />

        {/* crank arm + pin */}
        <line x1={CX} y1={CY} x2={crankX} y2={crankY} stroke="#b6bdd0" strokeWidth={22} strokeLinecap="round" />
        <circle cx={crankX} cy={crankY} r={15} fill="#3b7bff" stroke="#1c3f94" strokeWidth={4} />
        <circle cx={CX} cy={CY} r={10} fill="#6b7694" />

        {/* caption */}
        <g opacity={capOpacity} transform={`translate(0 ${capShift})`}>
          <rect x={90} y={1440} width={900} height={170} rx={24} fill="#0d0b22" opacity={0.82} stroke={capColor} strokeWidth={4} />
          <text x={CX} y={1512} fontSize={62} fontWeight={800} textAnchor="middle" fill={capColor}>{capTitle}</text>
          <text x={CX} y={1570} fontSize={30} textAnchor="middle" fill="#ece9ff">{capSub}</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
