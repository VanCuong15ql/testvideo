import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p7c1 — morning, and the law arrives (P7S1–S10, 766.0–801.5 s).
// Design: night→dawn exterior (truck gone, engine's last roar), then GasStore
// interior in cold morning light: Caleb slumped with an iron bar; two COPs enter.
// Keyframe budget: dawn gradient, headlight sweep out, engine-fade rumble, door
// swing, cop footsteps, Caleb's dazed rise.

const {
  GasLot, GasStore, LotThroughGlass, Snow, BlackTruck, Glow, Dust,
  CALEB, COP, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, walkPose, joints, toWorld, Hero, Tag, Sparkle, DreadPulse, Say,
} = K;

// ---------- P7S1–S3: 2:29 AM, the engine's last roar, gone ----------
export const P7S1: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 0.9], [len, 1.1]]))}>
      <GasLot t={t + 1500} id="lot701" neon={0.4} dark={0.5} />
      <Snow t={t * 0.5} n={70} o={0.5} wind={25} />
      <Tag x={960} y={150} t={t} text="02:29" w={220} />
      <DreadPulse t={t} o={0.3} />
    </g>
  );
};

export const P7S2: React.FC<ShotProps> = ({ t, len }) => {
  // the truck still there, headlights flicker once — last roar
  const flick = Math.sin(t * 0.8) > 0.7 ? 0.6 : 1;
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 950]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.1], [len, 1.4]]))}>
      <GasLot t={t + 1510} id="lot702" neon={0.5} dark={0.4} noTruck />
      <Snow t={t * 0.4} n={60} o={0.4} wind={20} />
      <g transform="translate(1100 780)">
        <BlackTruck x={0} y={0} s={1.1} lights={flick} id="lot702tk" />
      </g>
      {/* vibration lines */}
      <path d="M 800 700 l -20 -14 M 820 740 l -24 -10" stroke="#8FD3FF" strokeWidth={3} opacity={0.4} strokeLinecap="round" />
    </g>
  );
};

export const P7S3: React.FC<ShotProps> = ({ t, len }) => {
  // truck dissolves into nothing — empty lot
  const gone = kf(t, [[0, 1], [len * 0.7, 1], [len, 0]]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 0.95], [len, 1.2]]))}>
      <GasLot t={t + 1520} id="lot703" neon={0.5} dark={0.35} noTruck />
      <Snow t={t * 0.5} n={80} o={0.55} wind={25} />
      {/* fading afterimage */}
      <g transform="translate(1100 780)" opacity={gone * 0.4}>
        <BlackTruck x={0} y={0} s={1.1} lights={0} id="lot703tk" />
      </g>
      {/* empty space where it stood */}
      <ellipse cx={1100} cy={830} rx={200} ry={30} fill="#C9D2E8" opacity={0.3} />
      <Tag x={960} y={160} t={t} text="GONE" w={200} />
    </g>
  );
};

// ---------- P7S4: pale dawn over the snow ----------
export const P7S4: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 580], [len, 555]]), kf(t, [[0, 0.85], [len, 1.1]]))}>
      <GasLot t={t + 1530} id="lot704" time="dawn" neon={0.5} dark={0.1} />
      <Snow t={t * 0.3} n={90} o={0.6} wind={18} />
      {/* dawn light spill */}
      <Glow x={700} y={400} r={500} o={0.3} />
      <polygon points="0,0 700,0 1400,900 300,900" fill="#FFD9A0" opacity={0.08} />
    </g>
  );
};

// ---------- P7S5–S6: 7 AM — patrol car pulls in ----------
export const P7S5: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 600], [len, 575]]), kf(t, [[0, 0.9], [len, 1.15]]))}>
      <GasLot t={t + 1540} id="lot705" time="morning" neon={0.6} dark={0} />
      <Snow t={t * 0.2} n={60} o={0.4} wind={12} />
      <Tag x={960} y={150} t={t} text="07:00" w={200} />
    </g>
  );
};

export const P7S6: React.FC<ShotProps> = ({ t, len }) => {
  // patrol car pulls in — simple sedan silhouette with light bar
  const drive = kf(t, [[0, -400], [len * 0.7, 1150], [len, 1180]]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 900]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 0.95], [len, 1.2]]))}>
      <GasLot t={t + 1550} id="lot706" time="morning" neon={0.6} dark={0} noTruck />
      <Snow t={t * 0.2} n={50} o={0.35} wind={10} />
      {/* patrol car */}
      <g transform={`translate(${drive} 790)`}>
        <ellipse cx={0} cy={8} rx={160} ry={18} fill="#000" opacity={0.3} />
        <path d="M -150 0 L -140 -50 Q -130 -80 -90 -85 L -60 -95 Q -20 -105 30 -95 L 80 -85 Q 130 -75 145 -45 L 155 0 Z" fill="#E8ECF4" stroke={K.INK} strokeWidth={5} />
        <path d="M -60 -95 L -30 -60 L 40 -60 L 70 -85 Z" fill="#8FB8FF" opacity={0.7} stroke={K.INK} strokeWidth={3} />
        {/* light bar */}
        <rect x={-40} y={-110} width={80} height={18} rx={6} fill="#2A2E38" stroke={K.INK} strokeWidth={3} />
        <rect x={-32} y={-107} width={30} height={12} rx={4} fill={Math.sin(t * 0.8) > 0 ? '#E0453A' : '#3A1020'} />
        <rect x={2} y={-107} width={30} height={12} rx={4} fill={Math.sin(t * 0.8) > 0 ? '#3A1020' : '#E0453A'} />
        <circle cx={-110} cy={-20} r={16} fill="#FFF6D8" opacity={0.8} />
        <circle cx={115} cy={-20} r={14} fill="#E0453A" opacity={0.7} />
      </g>
      {/* headlight sweep on snow */}
      <polygon points={`${drive - 400},780 ${drive - 200},760 ${drive + 100},840 ${drive - 100},860`} fill="#FFF6D8" opacity={0.15} />
      <Tag x={960} y={160} t={t} text="PATROL UNIT" w={280} />
    </g>
  );
};

// ---------- P7S7–S10: cops inside — dark station, Caleb on the floor ----------
const cop = (t: number, x: number, y: number, s: number, look: number, expr: Pose['expr'], extra: Partial<Pose> = {}): Pose => ({
  ...idle(x, y, s, { yaw: look * 0.3, look, expr, armL: { a: 10, b: -8 }, armR: { a: 12, b: -10 }, ...extra }),
  ...faceAt(t, [[0, expr]]),
});

const dawnStore = (t: number, id: string) => (
  <GasStore t={t + 1560} id={id} dark={0.35} tubes={0.7}
    out={<LotThroughGlass t={t} neon={0.7} dawn />} />
);

export const P7S7: React.FC<ShotProps> = ({ t, len }) => {
  // two cops at the door
  const enter = kf(t, [[0, 640], [len * 0.7, 780], [len, 800]]);
  return (
    <g transform={camT(kf(t, [[0, 1100], [len, 1040]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.2], [len, 1.5]]))}>
      {dawnStore(t, 'gs707')}
      {/* two COPs entering */}
      <Hero look={COP} pose={cop(t, enter, 860, 0.95, 0.6, 'neutral', { armL: { a: 20, b: -14 }, armR: { a: 24, b: -16 } })} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={cop(t, enter + 60, 870, 0.92, 0.55, 'neutral', { armL: { a: 18, b: -12 }, armR: { a: 22, b: -14 }, headTilt: 4 })} rimId="rimR" shadow={0} />
      {/* Caleb slumped far right */}
      <Hero look={CALEB} pose={{
        ...idle(1500, 830, 0.9, { yaw: -0.4, look: -0.5, expr: 'tired', armL: { a: 50, b: -30 }, armR: { a: 55, b: -32 }, handL: 'open', headTilt: 14 }),
        ...faceAt(t, [[0, 'tired']]),
      }} rimId="rimC" shadow={0} />
      {/* iron bar in his hand */}
      <g transform="translate(1470 790) rotate(-20)">
        <rect x={-70} y={-6} width={140} height={12} rx={6} fill="#5A6274" stroke={K.INK} strokeWidth={3} />
        <circle cx={-70} cy={0} r={10} fill="#3A4254" stroke={K.INK} strokeWidth={3} />
      </g>
      <K.CounterFace />
    </g>
  );
};

export const P7S8: React.FC<ShotProps> = ({ t, len }) => {
  // cops' POV: dark store, Caleb on floor gripping the bar
  return (
    <g transform={camT(kf(t, [[0, 1200], [len, 1140]]), kf(t, [[0, 600], [len, 575]]), kf(t, [[0, 1.4], [len, 1.8]]))}>
      {dawnStore(t, 'gs708')}
      <Hero look={COP} pose={cop(t, 850, 850, 0.95, 0.5, 'shock')} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={cop(t, 950, 860, 0.92, 0.45, 'neutral', { headTilt: -4 })} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={{
        ...idle(1500, 830, 0.9, { yaw: -0.4, look: -0.6, expr: 'tired', armL: { a: 50, b: -30 }, armR: { a: 55, b: -32 }, handL: 'open', headTilt: 14 }),
        ...faceAt(t, [[0, 'tired']]),
      }} rimId="rimC" shadow={0} />
      <g transform="translate(1470 790) rotate(-20)">
        <rect x={-70} y={-6} width={140} height={12} rx={6} fill="#5A6274" stroke={K.INK} strokeWidth={3} />
      </g>
      <K.CounterFace />
    </g>
  );
};

export const P7S9: React.FC<ShotProps> = ({ t, len }) => {
  // Caleb recounts — dazed, gesturing at notebook
  const pose = poseAt(t, [
    { f: 0, p: { ...idle(1500, 800, 0.9, { yaw: -0.5, look: -0.7, expr: 'tired', armL: { a: 40, b: -24 }, armR: { a: 45, b: -26 }, headTilt: 10 }), ...faceAt(t, [[0, 'tired']]) } },
    { f: len * 0.5, p: { look: -0.8, expr: 'worried', armL: { a: 50, b: -30 } } },
    { f: len, p: { look: -0.75 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1250], [len, 1180]]), kf(t, [[0, 590], [len, 565]]), kf(t, [[0, 1.5], [len, 1.9]]))}>
      {dawnStore(t, 'gs709')}
      <Hero look={COP} pose={cop(t, 850, 850, 0.95, 0.5, 'neutral')} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={cop(t, 950, 860, 0.92, 0.45, 'worried')} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={pose} rimId="rimC" shadow={0} />
      {/* notebook on counter */}
      <g transform="translate(1400 700) rotate(-5)">
        <K.Notebook x={0} y={0} w={220} rot={0} gloss={[0, 3]} t={t} />
      </g>
      <K.CounterFace />
    </g>
  );
};

export const P7S10: React.FC<ShotProps> = ({ t, len }) => {
  // notebook + truck inserts while he talks
  return (
    <g transform={camT(kf(t, [[0, 1100], [len, 1050]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.2], [len, 1.5]]))}>
      <GasStore t={t + 1570} id="gs710" dark={0.3} tubes={0.8}
        out={<g>
          <rect x={480} y={310} width={840} height={350} fill="#C8D4E8" />
          <rect x={480} y={520} width={840} height={140} fill="#E8DCC8" opacity={0.8} />
          <rect x={480} y={600} width={840} height={60} fill="#B8A890" />
          {/* empty lot where truck was */}
        </g>} />
      {/* notebook close on counter */}
      <g transform="translate(1300 720) rotate(-4)">
        <K.Notebook x={0} y={0} w={380} rot={0} gloss={[0, 3]} t={t} />
      </g>
      <Tag x={960} y={180} t={t} text="THE BLACK TRUCK · THE RULES" w={420} />
    </g>
  );
};

export const p7c1Shots: ShotMap = { P7S1, P7S2, P7S3, P7S4, P7S5, P7S6, P7S7, P7S8, P7S9, P7S10 };
