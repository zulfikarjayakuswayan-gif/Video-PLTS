import React from 'react';
import {Dots, Pt, Readout, Wire, clamp, ramp} from './common';

type P = {lf: number};

/* ---------------------------------------------------------------- 1 */
const Panel: React.FC<{x0: number; y: number; glint: number}> = ({x0, y, glint}) => (
  <g>
    <polygon points={`${x0 + 40},${y} ${x0 + 160},${y} ${x0 + 125},${y + 120} ${x0},${y + 120}`} fill="#1e56b8" stroke="#cfe0ff" strokeWidth={4} />
    {[1, 2, 3].map((k) => (
      <line key={'v' + k} x1={x0 + 40 + k * 30 - k * 8.75} y1={y} x2={x0 + k * 31.25} y2={y + 120} stroke="#8fb0e6" strokeWidth={2} opacity={0.7} />
    ))}
    {[1, 2].map((k) => (
      <line key={'h' + k} x1={x0 + 40 - k * 13.3} y1={y + k * 40} x2={x0 + 160 - k * 11.7} y2={y + k * 40} stroke="#8fb0e6" strokeWidth={2} opacity={0.7} />
    ))}
    <polygon points={`${x0 + 40},${y} ${x0 + 160},${y} ${x0 + 125},${y + 120} ${x0},${y + 120}`} fill="#ffffff" opacity={glint * 0.18} />
  </g>
);

export const Scene1: React.FC<P> = ({lf}) => {
  const sx = 790;
  const sy = 690;
  const irr = Math.round(ramp(lf, 10, 110) * 1000);
  const glint = 0.5 + 0.5 * Math.sin(lf * 0.2);
  return (
    <g>
      {[210, 170, 130].map((r, i) => (
        <circle key={r} cx={sx} cy={sy} r={r} fill="#ffcf4a" opacity={0.08 + i * 0.07} />
      ))}
      {Array.from({length: 16}).map((_, i) => {
        const a = (i / 16) * Math.PI * 2 + lf * 0.01;
        const len = 40 + 16 * Math.sin(lf * 0.12 + i * 1.3);
        return (
          <line key={i} x1={sx + Math.cos(a) * 140} y1={sy + Math.sin(a) * 140} x2={sx + Math.cos(a) * (140 + len)} y2={sy + Math.sin(a) * (140 + len)} stroke="#ffd36b" strokeWidth={8} strokeLinecap="round" />
        );
      })}
      <circle cx={sx} cy={sy} r={112} fill="#ffcf4a" filter="url(#glow)" />
      <circle cx={sx} cy={sy} r={78} fill="#fff1b0" opacity={0.85} />

      {Array.from({length: 18}).map((_, i) => {
        const tx = 230 + ((i * 97) % 620);
        const ty = 1215;
        const t = (lf * 0.011 + i / 18) % 1;
        if (t < 0.2) return null;
        const x = sx + (tx - sx) * t;
        const y = sy + (ty - sy) * t;
        const x2 = sx + (tx - sx) * (t - 0.05);
        const y2 = sy + (ty - sy) * (t - 0.05);
        const op = t > 0.92 ? (1 - t) / 0.08 : 1;
        return (
          <g key={i} opacity={op}>
            <line x1={x2} y1={y2} x2={x} y2={y} stroke="#ffe27a" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
            <circle cx={x} cy={y} r={8} fill="#fff3b0" filter="url(#glow)" />
          </g>
        );
      })}

      {[0, 1, 2, 3, 4].map((i) => (
        <Panel key={i} x0={150 + i * 170} y={1215} glint={glint} />
      ))}
      <rect x={60} y={1345} width={960} height={50} rx={10} fill="#16233e" />
      <Readout x={70} y={445} w={560} label="IRRADIANCE" value={`${irr} W/m²`} />
      <text x={250} y={960} fontSize={30} fill="#ffe27a">photons</text>
    </g>
  );
};

/* ---------------------------------------------------------------- 2 */
export const Scene2: React.FC<P> = ({lf}) => {
  const wire: Pt[] = [[780, 608], [780, 545], [920, 545], [920, 1010], [540, 1010], [540, 970]];
  const lamp = ramp(lf, 40, 80);
  return (
    <g transform="translate(0 120)">
      {/* contacts */}
      {[300, 420, 540, 660, 780].map((x) => (
        <rect key={x} x={x - 8} y={606} width={16} height={22} fill="#d9b24a" />
      ))}
      {/* layers */}
      <rect x={250} y={630} width={580} height={90} fill="#2d6cdf" />
      <rect x={250} y={720} width={580} height={220} fill="#b5483c" />
      <rect x={250} y={940} width={580} height={30} fill="#8e98ad" />
      <rect x={250} y={717} width={580} height={6} fill="#9ff0ff" filter="url(#glow)" />
      <text x={270} y={686} fontSize={28} fontWeight={700} fill="#dbe8ff">N-type</text>
      <text x={270} y={850} fontSize={28} fontWeight={700} fill="#ffe3de">P-type</text>
      <text x={238} y={730} fontSize={24} textAnchor="end" fill="#9ff0ff">P–N junction</text>
      <text x={300} y={430} fontSize={30} fill="#ffe27a">photons</text>

      {/* photons */}
      {[0, 1, 2, 3].map((i) => {
        const t = (lf * 0.014 + i / 4) % 1;
        const x = 360 + i * 110 + t * 30;
        const y = 440 + t * 290;
        return (
          <g key={i}>
            <line x1={x - 10} y1={y - 26} x2={x} y2={y} stroke="#ffe27a" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
            <circle cx={x} cy={y} r={9} fill="#fff3b0" filter="url(#glow)" />
          </g>
        );
      })}

      {/* electron-hole pairs */}
      {[0, 1, 2, 3, 4].map((i) => {
        const p = (lf * 0.012 + i / 5 + 0.15) % 1;
        const m = clamp(p / 0.55, 0, 1);
        const op = p < 0.55 ? 1 : 0;
        const x = 430 + i * 90;
        return (
          <g key={i} opacity={op}>
            <circle cx={x} cy={745 - m * 105} r={12} fill="#7fd0ff" />
            <text x={x} y={750 - m * 105} fontSize={20} fontWeight={800} textAnchor="middle" fill="#07142b">−</text>
            <circle cx={x + 28} cy={745 + m * 150} r={12} fill="#ff8a7a" />
            <text x={x + 28} y={751 + m * 150} fontSize={20} fontWeight={800} textAnchor="middle" fill="#07142b">+</text>
          </g>
        );
      })}

      {/* external circuit */}
      <Wire pts={wire} />
      <Dots pts={wire} lf={lf} n={14} speed={0.01} color="#7fd0ff" r={8} opacity={ramp(lf, 30, 50)} />
      <circle cx={920} cy={780} r={46} fill="#ffd36b" opacity={0.15 + lamp * 0.85} filter="url(#glow)" />
      <circle cx={920} cy={780} r={46} fill="none" stroke="#fff0c4" strokeWidth={5} />
      <text x={860} y={522} fontSize={30} fontWeight={700} textAnchor="middle" fill="#ffd36b">Direct current (DC)</text>
      <text x={1002} y={790} fontSize={26} textAnchor="middle" fill="#dbe8ff">load</text>
      <circle cx={330} cy={1130} r={13} fill="#7fd0ff" />
      <text x={355} y={1139} fontSize={28} fill="#dbe8ff">electron (−)</text>
      <circle cx={640} cy={1130} r={13} fill="#ff8a7a" />
      <text x={665} y={1139} fontSize={28} fill="#dbe8ff">hole (+)</text>
    </g>
  );
};

/* ---------------------------------------------------------------- 3 */
const Module: React.FC<{x: number; y: number; lit: boolean}> = ({x, y, lit}) => (
  <g>
    <rect x={x} y={y} width={185} height={150} rx={8} fill={lit ? '#1e56b8' : '#16305f'} stroke="#cfe0ff" strokeWidth={4} />
    {[1, 2, 3, 4, 5].map((k) => (
      <line key={'v' + k} x1={x + k * 30.8} y1={y} x2={x + k * 30.8} y2={y + 150} stroke="#8fb0e6" strokeWidth={2} opacity={0.6} />
    ))}
    {[1, 2, 3].map((k) => (
      <line key={'h' + k} x1={x} y1={y + k * 37.5} x2={x + 185} y2={y + k * 37.5} stroke="#8fb0e6" strokeWidth={2} opacity={0.6} />
    ))}
    {lit && <rect x={x} y={y} width={185} height={150} rx={8} fill="#9fd0ff" opacity={0.18} />}
  </g>
);

export const Scene3: React.FC<P> = ({lf}) => {
  const lit = Math.floor(ramp(lf, 15, 110) * 4.99);
  const volts = lit * 150;
  const row0: Pt[] = [[60, 645], [1020, 645], [1020, 1200], [700, 1200]];
  const row1: Pt[] = [[60, 875], [980, 875], [980, 1150], [700, 1150]];
  const out: Pt[] = [[540, 1240], [540, 1345]];
  return (
    <g>
      <Readout x={70} y={445} w={940} label="DC VOLTAGE" value={`≈ ${volts} V`} />
      <Wire pts={row0} />
      <Wire pts={row1} />
      {[0, 1].map((s) => (
        <g key={s}>
          <text x={110} y={s === 0 ? 560 : 790} fontSize={26} fontWeight={700} fill="#8fb0e6" letterSpacing={2}>STRING {s + 1}</text>
          {[0, 1, 2, 3].map((m) => (
            <Module key={m} x={110 + m * 215} y={s === 0 ? 570 : 800} lit={m < lit} />
          ))}
        </g>
      ))}
      <Dots pts={row0} lf={lf} n={22} speed={0.006} opacity={ramp(lf, 20, 40)} />
      <Dots pts={row1} lf={lf} n={20} speed={0.006} opacity={ramp(lf, 20, 40)} />
      <rect x={380} y={1120} width={320} height={130} rx={16} fill="#13284d" stroke="#2fd2b0" strokeWidth={5} />
      <text x={540} y={1196} fontSize={32} fontWeight={800} textAnchor="middle" fill="#ffffff">DC COMBINER</text>
      <Wire pts={out} />
      <Dots pts={out} lf={lf} n={4} speed={0.012} opacity={ramp(lf, 60, 80)} />
      <polygon points="520,1345 560,1345 540,1378" fill="#c9d3e6" />
      <text x={540} y={1415} fontSize={28} textAnchor="middle" fill="#8fb0e6">to inverter</text>
    </g>
  );
};

/* ---------------------------------------------------------------- 4 */
export const Scene4: React.FC<P> = ({lf}) => {
  const inW: Pt[] = [[40, 930], [330, 930]];
  const outW: Pt[] = [[750, 930], [1040, 930]];
  const phase = Math.floor(lf / 4) % 2;
  const sine = Array.from({length: 46})
    .map((_, i) => {
      const x = 770 + (i / 45) * 270;
      const y = 640 + 55 * Math.sin((i / 45) * Math.PI * 4 - lf * 0.25);
      return `${x},${y}`;
    })
    .join(' ');
  return (
    <g transform="translate(0 70)">
      {/* DC plot */}
      <rect x={40} y={560} width={270} height={160} rx={14} fill="#0d1b36" stroke="#2c4a80" strokeWidth={3} />
      <rect x={60} y={636} width={230} height={8} rx={4} fill="#ffb938" filter="url(#glow)" />
      <text x={175} y={765} fontSize={34} fontWeight={800} textAnchor="middle" fill="#ffb938">DC</text>
      {/* AC plot */}
      <rect x={770} y={560} width={270} height={160} rx={14} fill="#0d1b36" stroke="#2c4a80" strokeWidth={3} />
      <polyline points={sine} fill="none" stroke="#5ad1ff" strokeWidth={7} strokeLinejoin="round" filter="url(#glow)" />
      <text x={905} y={765} fontSize={34} fontWeight={800} textAnchor="middle" fill="#5ad1ff">AC · 50 Hz</text>

      <Wire pts={inW} />
      <Wire pts={outW} />
      <Dots pts={inW} lf={lf} n={4} speed={0.014} color="#ffb938" />
      <Dots pts={outW} lf={lf} n={4} speed={0.014} color="#5ad1ff" />

      <rect x={330} y={800} width={420} height={260} rx={26} fill="#13284d" stroke="#2fd2b0" strokeWidth={6} />
      <text x={540} y={850} fontSize={38} fontWeight={800} textAnchor="middle" fill="#ffffff" letterSpacing={3}>INVERTER</text>
      {[0, 1, 2, 3].map((i) => {
        const on = phase === 0 ? i === 0 || i === 3 : i === 1 || i === 2;
        return <rect key={i} x={398 + i * 84} y={885} width={56} height={56} rx={10} fill={on ? '#ffd36b' : '#2a3c63'} filter={on ? 'url(#glow)' : undefined} />;
      })}
      <text x={540} y={1010} fontSize={26} textAnchor="middle" fill="#8fb0e6">high-speed switching</text>
      <Readout x={70} y={1130} w={940} label="GRID-SYNCHRONIZED" value="230 / 400 V · 50 Hz" />
    </g>
  );
};

/* ---------------------------------------------------------------- 5 */
export const Scene5: React.FC<P> = ({lf}) => {
  const line: Pt[] = [[370, 860], [420, 860], [420, 820], [1040, 820]];
  const drop: Pt[] = [[1020, 700], [1020, 1170]];
  const pri = Array.from({length: 5}).map((_, i) => 790 + i * 36);
  const sec = Array.from({length: 11}).map((_, i) => 785 + i * 16);
  const heights = [170, 250, 200, 300, 220, 260, 190];
  const lit = Math.floor(ramp(lf, 50, 140) * 100);
  return (
    <g>
      <g transform="translate(0 -120)">
      <text x={220} y={690} fontSize={24} fontWeight={800} textAnchor="middle" fill="#ffffff">STEP-UP TRANSFORMER</text>
      <rect x={110} y={740} width={220} height={240} fill="none" stroke="#9aa7c2" strokeWidth={28} />
      {pri.map((y) => (
        <ellipse key={y} cx={110} cy={y} rx={42} ry={13} fill="none" stroke="#ffb938" strokeWidth={8} />
      ))}
      {sec.map((y) => (
        <ellipse key={y} cx={330} cy={y} rx={42} ry={7} fill="none" stroke="#5ad1ff" strokeWidth={5} />
      ))}
      <text x={110} y={1045} fontSize={34} fontWeight={800} textAnchor="middle" fill="#ffb938">0.4 kV</text>
      <text x={330} y={1045} fontSize={34} fontWeight={800} textAnchor="middle" fill="#5ad1ff">20 kV</text>
      <polygon points="190,1080 250,1080 220,1110" fill="#c9d3e6" />

      <Wire pts={line} color="#c9d3e6" width={7} />
      {[560, 760, 940].map((x) => (
        <g key={x}>
          <line x1={x} y1={810} x2={x} y2={990} stroke="#7a5a3a" strokeWidth={12} />
          <line x1={x - 44} y1={835} x2={x + 44} y2={835} stroke="#7a5a3a" strokeWidth={10} />
        </g>
      ))}
      <Dots pts={line} lf={lf} n={16} speed={0.007} color="#5ad1ff" />
      <text x={730} y={770} fontSize={30} fontWeight={700} textAnchor="middle" fill="#5ad1ff">Distribution grid</text>

      </g>
      {/* city */}
      <Wire pts={drop} color="#c9d3e6" width={6} />
      <Dots pts={drop} lf={lf} n={6} speed={0.009} color="#5ad1ff" />
      {heights.map((h, i) => {
        const x = 560 + i * 70;
        return (
          <g key={i}>
            <rect x={x} y={1390 - h} width={62} height={h} fill="#1a2a4d" stroke="#2c4a80" strokeWidth={3} />
            {Array.from({length: Math.floor(h / 40)}).map((_, r) =>
              [0, 1].map((c) => {
                const n = (i * 13 + r * 7 + c * 3) % 100;
                const on = n < lit;
                return <rect key={r + '-' + c} x={x + 10 + c * 26} y={1390 - h + 14 + r * 40} width={16} height={22} fill={on ? '#ffe08a' : '#243a66'} />;
              }),
            )}
          </g>
        );
      })}
      <text x={760} y={1050} fontSize={28} textAnchor="middle" fill="#8fb0e6">homes &amp; businesses</text>
      <text x={60} y={1230} fontSize={30} fontWeight={700} fill="#5ad1ff">Higher voltage</text>
      <text x={60} y={1275} fontSize={30} fontWeight={700} fill="#ffb938">lower current</text>
      <text x={60} y={1320} fontSize={30} fontWeight={700} fill="#2fd2b0">less line loss</text>
    </g>
  );
};

/* ---------------------------------------------------------------- 6 */
export const Scene6: React.FC<P> = ({lf}) => {
  const on = ramp(lf, 40, 70);
  const line: Pt[] = [[120, 870], [330, 925]];
  const closing = ramp(lf, 90, 110);
  const win = (x: number) => (
    <g>
      <rect x={x} y={990} width={110} height={110} fill="#ffe08a" opacity={0.12 + on * 0.88} filter={on > 0.5 ? 'url(#glow)' : undefined} />
      <rect x={x} y={990} width={110} height={110} fill="none" stroke="#cfe0ff" strokeWidth={5} />
      <line x1={x + 55} y1={990} x2={x + 55} y2={1100} stroke="#cfe0ff" strokeWidth={4} />
    </g>
  );
  const needle = (lf * 9) % 360;
  return (
    <g>
      <Readout x={70} y={445} w={940} label="SUPPLY" value="230 V · 50 Hz" />
      <text x={540} y={668} fontSize={46} fontWeight={800} textAnchor="middle" fill="#ffd36b" opacity={closing}>CLEAN POWER FROM SUNLIGHT</text>
      {/* pole and wire */}
      <line x1={120} y1={850} x2={120} y2={1230} stroke="#7a5a3a" strokeWidth={14} />
      <line x1={70} y1={880} x2={170} y2={880} stroke="#7a5a3a" strokeWidth={10} />
      <Wire pts={line} width={6} />
      <Dots pts={line} lf={lf} n={5} speed={0.012} color="#5ad1ff" />
      {/* house */}
      <polygon points="300,930 540,770 780,930" fill="#a2503f" stroke="#ffd1c4" strokeWidth={4} />
      <rect x={330} y={930} width={420} height={300} fill="#27406f" stroke="#cfe0ff" strokeWidth={4} />
      {win(370)}
      {win(600)}
      <rect x={505} y={1100} width={70} height={130} fill="#4a2f20" />
      {/* meter */}
      <rect x={225} y={1040} width={76} height={100} rx={10} fill="#e7ecf7" />
      <circle cx={263} cy={1080} r={26} fill="#ffffff" stroke="#6f86b0" strokeWidth={3} />
      <line x1={263} y1={1080} x2={263 + 20 * Math.sin((needle * Math.PI) / 180)} y2={1080 - 20 * Math.cos((needle * Math.PI) / 180)} stroke="#d83b3b" strokeWidth={4} strokeLinecap="round" />
      <rect x={60} y={1230} width={960} height={50} rx={10} fill="#16233e" />
    </g>
  );
};

export const META: {title: string; sub: string; caption: string[]; note?: boolean; bg?: [string, string]; C: React.FC<P>}[] = [
  {title: 'SUNLIGHT', sub: 'The energy source', caption: ['Sunlight carries energy to Earth in tiny', 'packets of light called photons.'], C: Scene1, bg: ['#0a1b3d', '#1d4f8f']},
  {title: 'THE SOLAR CELL', sub: 'The photovoltaic effect', caption: ['In a solar cell, photons free electrons,', 'creating a flow of direct current.'], C: Scene2},
  {title: 'MODULES & STRINGS', sub: 'Building up voltage', caption: ['Cells form modules, and modules in series', 'form strings that raise the DC voltage.'], note: true, C: Scene3},
  {title: 'THE INVERTER', sub: 'DC to AC conversion', caption: ['The inverter converts DC into AC,', 'synchronized with the grid at fifty hertz.'], note: true, C: Scene4},
  {title: 'TRANSFORMER & GRID', sub: 'Step-up and distribution', caption: ['A transformer steps up the voltage,', 'and the grid delivers the power.'], note: true, C: Scene5},
  {title: 'YOUR HOME', sub: 'Electricity delivered', caption: ['Finally, the electricity reaches homes and', 'businesses. Sunlight has become power.'], C: Scene6, bg: ['#0a1b3d', '#17406e']},
];
