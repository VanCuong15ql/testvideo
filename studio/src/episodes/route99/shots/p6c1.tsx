import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p6c1 — the 911-trained ear (P6S1–P6S10, 653.5–689.1 s).
// Design: split — Caleb's POV through glass (Maya's looping cry) vs 911-dispatcher
// flashback room. The cry shown as a repeating waveform/timeline. Keyframe budget:
// cry-cycle loop indicator, waveform bars, breath-fog absence check, head tilt.

const {GasLot, 
  GasStore, LotThroughGlass, Snow, Glow, Dust, BlackTruck,
  CALEB, MAYA, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, Hero, Tag, Sparkle, DreadPulse, Say,
} = K;

const mayaGlass = (t: number, s = 0.9, expr: Pose['expr'] = 'worried'): Pose => ({
  ...idle(980, 600, s, { yaw: 0.45, look: -0.45, expr, armL: { a: 35, b: -22 }, armR: { a: 60, b: -30 }, handL: 'open', handR: 'open', headTilt: 8 }),
  ...faceAt(t, [[0, expr]]),
});

const storeOut = (t: number, id: string) => (
  <g>
    <rect x={480} y={310} width={840} height={350} fill="#080B16" />
    <rect x={480} y={520} width={840} height={140} fill="#3A4568" opacity={0.3} />
    <rect x={480} y={600} width={840} height={60} fill="#181E36" />
    <Hero look={MAYA} pose={mayaGlass(t + 1200)} rimId="rimM" shadow={0} />
    <g transform="translate(860 420) scale(0.4)" opacity={0.8}>
      <BlackTruck x={0} y={0} s={1} lights={0.75} id={`${id}tk`} />
    </g>
  </g>
);

const caleb = (t: number, expr: Pose['expr'], look = 0.85, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1380, 730, 0.98, { yaw: -0.55, look, expr, armL: { a: 15, b: -10 }, armR: { a: 20, b: -12 }, ...extra }),
  ...faceAt(t, [[0, expr]]),
});

/** Cry waveform — repeating loop of sob→gasp→scream. */
const CryWave = ({ x, y, w, t, loops }: { x: number; y: number; w: number; t: number; loops: number }) => {
  const pts: string[] = [];
  const n = 60;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const ph = (u * loops + t * 0.15) % 1;
    // sob-sob-GASP-sob pattern
    const env = ph < 0.35 ? 0.5 + 0.3 * Math.sin(ph * 40) : ph < 0.55 ? 1 : ph < 0.8 ? 0.4 : 0.2;
    const yy = y - env * 40 * Math.sin(u * Math.PI);
    pts.push(`${x + u * w},${yy}`);
  }
  return <polyline points={pts.join(' ')} fill="none" stroke="#8FD3FF" strokeWidth={4} opacity={0.8} />;
};

// ---------- P6S1: dispatcher instinct holds him ----------
export const P6S1: React.FC<ShotProps> = ({ t, len }) => {
  const pose = caleb(t, 'worried', 0.8);
  return (
    <g transform={camT(kf(t, [[0, 1400], [len, 1340]]), kf(t, [[0, 590], [len, 565]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
      <GasStore t={t + 1200} id="gs601" dark={0.85} tubes={0.1} out={storeOut(t, 'gs601')} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
    </g>
  );
};

// ---------- P6S2–S3: the 911 room flashback ----------
export const P6S2: React.FC<ShotProps> = ({ t, len }) => {
  // dispatch room: headset, monitors, warm lamp
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 0.9], [len, 1.15]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#1A1620" />
      {/* desk + dual monitors */}
      <polygon points="500,640 1700,620 1900,1000 300,1020" fill="#3A2E22" />
      <g transform="translate(800 560)">
        <rect x={-160} y={-110} width={320} height={200} rx={10} fill="#10141E" stroke={K.INK} strokeWidth={5} />
        <rect x={-140} y={-90} width={280} height={140} rx={6} fill="#0E1A2E" />
        <polyline points="-120,-40 -80,-70 -40,-20 0,-60 40,-30 80,-50 120,-10" fill="none" stroke="#5ECF7A" strokeWidth={4} opacity={0.8} />
        <rect x={-160} y={-130} width={320} height={24} rx={8} fill="#2A2E38" stroke={K.INK} strokeWidth={4} />
      </g>
      <g transform="translate(1250 560)">
        <rect x={-140} y={-100} width={280} height={180} rx={10} fill="#10141E" stroke={K.INK} strokeWidth={5} />
        <rect x={-120} y={-80} width={240} height={120} rx={6} fill="#0E1A2E" />
        <text x={0} y={-30} textAnchor="middle" fontFamily="Arial" fontWeight="bold" fontSize={34} fill="#E0453A">911</text>
        <text x={0} y={10} textAnchor="middle" fontFamily="Arial" fontSize={18} fill="#8FD3FF">DISPATCH</text>
      </g>
      {/* headset on hook */}
      <g transform="translate(1800 480)">
        <path d="M -40 20 Q -40 -50 0 -50 Q 40 -50 40 20" fill="none" stroke="#3A3F4A" strokeWidth={8} />
        <rect x={-56} y={0} width={24} height={44} rx={8} fill="#2A2E38" stroke={K.INK} strokeWidth={3} />
        <rect x={32} y={0} width={24} height={44} rx={8} fill="#2A2E38" stroke={K.INK} strokeWidth={3} />
      </g>
      <Glow x={960} y={700} r={380} o={0.25} />
      <Tag x={960} y={150} t={t} text="911 DISPATCH" w={280} />
      <DreadPulse t={t} o={0.2} />
    </g>
  );
};

export const P6S3: React.FC<ShotProps> = ({ t, len }) => {
  // ear close-up: waveform of a real call vs the looping cry
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 600], [len, 580]]), kf(t, [[0, 1.3], [len, 1.6]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#14101C" />
      <polygon points="500,560 1700,540 2000,960 200,980" fill="#2A2438" />
      {/* ear + headset */}
      <g transform="translate(960 620)">
        <ellipse cx={0} cy={0} rx={90} ry={110} fill="#EAC9A6" stroke={K.INK} strokeWidth={5} />
        <path d="M -90 -30 Q -100 -120 0 -130 Q 100 -120 90 -30" fill="none" stroke="#3A3F4A" strokeWidth={10} />
        <rect x={-120} y={-20} width={40} height={70} rx={14} fill="#2A2E38" stroke={K.INK} strokeWidth={4} />
      </g>
      {/* two waveforms: real (green, varied) vs loop (blue, repeating) */}
      <CryWave x={300} y={880} w={1300} t={t} loops={3} />
      <polyline points="300,960 400,920 500,950 600,900 700,940 800,910 900,945 1000,905 1100,935 1200,915 1300,940 1400,920 1600,950"
        fill="none" stroke="#5ECF7A" strokeWidth={4} opacity={0.7} />
      <Tag x={960} y={200} t={t} text="EVERY DETAIL COUNTS" w={360} />
    </g>
  );
};

// ---------- P6S4–S5: panic peaks — two impossibilities ----------
export const P6S4: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: caleb('worried', 0.8) },
    { f: len * 0.5, p: { expr: 'shock', look: 0.95, headTilt: -6 } },
    { f: len, p: { look: 0.9 } },
  ]);
  function caleb(expr: Pose['expr'], look: number): Pose {
    return { ...idle(1380, 730, 0.98, { yaw: -0.55, look, expr, armL: { a: 15, b: -10 }, armR: { a: 20, b: -12 } }), ...faceAt(t, [[0, expr]]) };
  }
  return (
    <g transform={camT(kf(t, [[0, 1380], [len, 1320]]), kf(t, [[0, 585], [len, 560]]), kf(t, [[0, 2.2], [len, 2.6]]))}>
      <GasStore t={t + 1210} id="gs604" dark={0.85} tubes={0.1} out={storeOut(t, 'gs604')} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <DreadPulse t={t} o={0.6} />
    </g>
  );
};

export const P6S5: React.FC<ShotProps> = ({ t, len }) => {
  // "two impossibilities" — split frame: cry loop (left) + no breath (right)
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.2], [len, 1.5]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#101018" />
      {/* left panel: the looping cry */}
      <g transform="translate(480 540)">
        <rect x={0} y={0} width={840} height={460} rx={16} fill="#141826" stroke="#2A3350" strokeWidth={4} />
        <text x={420} y={50} textAnchor="middle" fontFamily="Arial" fontWeight="bold" fontSize={30} fill="#8FD3FF">THE CRY LOOPS</text>
        <CryWave x={80} y={240} w={680} t={t} loops={4} />
        {/* loop arrows */}
        <path d="M 700 320 q 40 -20 60 0 M 760 320 q -40 20 -60 0" fill="none" stroke="#8FD3FF" strokeWidth={4} markerEnd="none" />
      </g>
      {/* right panel: -15° but no breath fog */}
      <g transform="translate(1400 540)">
        <rect x={0} y={0} width={560} height={460} rx={16} fill="#141826" stroke="#2A3350" strokeWidth={4} />
        <text x={280} y={50} textAnchor="middle" fontFamily="Arial" fontWeight="bold" fontSize={30} fill="#E8C95A">-15°C · NO BREATH</text>
        {/* Maya lips, no fog */}
        <ellipse cx={280} cy={200} rx={60} ry={40} fill="#EAC9A6" opacity={0.9} />
        <path d="M 250 200 q 30 18 60 0" fill="none" stroke={K.INK} strokeWidth={4} />
        {/* crossed-out fog puffs */}
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={0.4}>
            <ellipse cx={200 + i * 80} cy={300} rx={30} ry={16} fill="#C9D4E8" />
            <line x1={160 + i * 80} y1={280} x2={240 + i * 80} y2={320} stroke="#E0453A" strokeWidth={5} />
          </g>
        ))}
      </g>
      <Tag x={960} y={170} t={t} text="TWO IMPOSSIBILITIES" w={420} />
    </g>
  );
};

// ---------- P6S6–S10: impossibility 1 — the cry is a looped recording ----------
export const P6S6: React.FC<ShotProps> = ({ t, len }) => {
  // "First," — Maya at glass, close
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 960]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.4], [len, 1.7]]))}>
      <GasLot t={t + 1220} id="lot606" neon={0.5} dark={0.4} noTruck />
      <Snow t={t * 0.15} n={25} o={0.14} wind={6} />
      <Hero look={MAYA} pose={mayaGlass(t + 1220, 1.4)} rimId="rimM" shadow={0} />
      <Tag x={960} y={170} t={t} text="FIRST" w={180} />
    </g>
  );
};

export const P6S7: React.FC<ShotProps> = ({ t, len }) => {
  // crying repeats on a cycle — waveform with cycle markers
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.5], [len, 1.9]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0E1420" />
      <polygon points="400,560 1800,520 2200,1000 0,1040" fill="#18203A" />
      <CryWave x={300} y={700} w={1300} t={t} loops={4} />
      {/* cycle boundary markers */}
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={300 + i * 325} y1={560} x2={300 + i * 325} y2={840} stroke="#8FD3FF" strokeWidth={2} strokeDasharray="6 8" opacity={0.4} />
      ))}
      <Tag x={960} y={200} t={t} text="SOB · GASP · SOB · SOB" w={420} />
      <Tag x={960} y={250} t={t} text="ON A LOOP" w={240} />
    </g>
  );
};

export const P6S8: React.FC<ShotProps> = ({ t, len }) => {
  // "one sob, two gasps, one scream — like a rewound tape"
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 610], [len, 585]]), kf(t, [[0, 1.6], [len, 2.0]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#120E1A" />
      {/* cassette tape metaphor */}
      <g transform="translate(960 640)">
        <rect x={-300} y={-160} width={600} height={320} rx={20} fill="#2A2438" stroke={K.INK} strokeWidth={6} />
        <circle cx={-160} cy={-40} r={46} fill="#1A1626" stroke={K.INK} strokeWidth={5} />
        <circle cx={160} cy={-40} r={46} fill="#1A1626" stroke={K.INK} strokeWidth={5} />
        <circle cx={-160} cy={-40} r={14} fill="#5A5470" />
        <circle cx={160} cy={-40} r={14} fill="#5A5470" />
        {/* tape path */}
        <path d="M -160 -40 L -160 80 L 160 80 L 160 -40" fill="none" stroke="#8A7E68" strokeWidth={8} />
        {/* rewind arrows */}
        <path d="M -80 130 l -30 -24 l 30 -24 M 80 130 l 30 -24 l -30 -24" fill="none" stroke="#E0453A" strokeWidth={6} strokeLinecap="round" />
        <Tag x={0} y={170} t={t} text="REWIND · REWIND · REWIND" w={400} />
      </g>
      <DreadPulse t={t} o={0.4} />
    </g>
  );
};

export const P6S9: React.FC<ShotProps> = ({ t, len }) => {
  // identical waveform repeated — proof of loop
  const bars = 24;
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 600], [len, 580]]), kf(t, [[0, 1.4], [len, 1.8]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0E1420" />
      <polygon points="300,540 1900,500 2200,960 -100,1000" fill="#18203A" />
      {/* spectrum bars repeating identically */}
      {Array.from({ length: bars }, (_, i) => {
        const seg = i % 6;
        const h = [30, 55, 80, 55, 30, 15][seg] * (1 + 0.1 * Math.sin(t * 0.3 + i));
        return <rect key={i} x={320 + i * 56} y={760 - h} width={30} height={h} fill={i % 6 === 2 ? '#E0453A' : '#8FD3FF'} opacity={0.7} rx={4} />;
      })}
      <Tag x={960} y={200} t={t} text="IDENTICAL · EVERY TIME" w={400} />
    </g>
  );
};

export const P6S10: React.FC<ShotProps> = ({ t, len }) => {
  // "And second," — cut to breath check
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 960]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
      <GasLot t={t + 1240} id="lot610" neon={0.5} dark={0.4} noTruck />
      <Snow t={t * 0.15} n={25} o={0.14} wind={6} />
      <Hero look={MAYA} pose={mayaGlass(t + 1240, 1.5)} rimId="rimM" shadow={0} />
      <Tag x={960} y={170} t={t} text="SECOND" w={200} />
    </g>
  );
};

export const p6c1Shots: ShotMap = { P6S1, P6S2, P6S3, P6S4, P6S5, P6S6, P6S7, P6S8, P6S9, P6S10 };
