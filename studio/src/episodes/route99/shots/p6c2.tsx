import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p6c2 — no breath, no warmth (P6S11–P6S18, 689.1–714.2 s).
// Design: exterior Maya close — thermometer readout, absent breath fog — then the
// reveal: she's not cold, she's digging. Memory fragments (notebook pages, the door)
// swirl around her silhouette. Keyframe budget: fog-puff counter stuck at 0, breath
// check zoom, memory shards orbiting, Caleb backing away.

const {
  GasLot, GasStore, LotThroughGlass, Snow, Glow, Dust, BlackTruck,
  CALEB, MAYA, ENTITY, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, Hero, Tag, Sparkle, DreadPulse, Say,
} = K;

const mayaGlass = (t: number, s = 1.2, expr: Pose['expr'] = 'worried', look = -0.45): Pose => ({
  ...idle(980, 600, s, { yaw: 0.45, look, expr, armL: { a: 35, b: -22 }, armR: { a: 60, b: -30 }, handL: 'open', handR: 'open', headTilt: 8 }),
  ...faceAt(t, [[0, expr]]),
});

const storeOut = (t: number, id: string, s = 0.85) => (
  <g>
    <rect x={480} y={310} width={840} height={350} fill="#080B16" />
    <rect x={480} y={520} width={840} height={140} fill="#3A4568" opacity={0.3} />
    <rect x={480} y={600} width={840} height={60} fill="#181E36" />
    <Hero look={MAYA} pose={mayaGlass(t + 1300, s)} rimId="rimM" shadow={0} />
    <g transform="translate(860 420) scale(0.4)" opacity={0.8}>
      <BlackTruck x={0} y={0} s={1} lights={0.75} id={`${id}tk`} />
    </g>
  </g>
);

const caleb = (t: number, expr: Pose['expr'], look = 0.85, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1380, 730, 0.98, { yaw: -0.55, look, expr, armL: { a: 15, b: -10 }, armR: { a: 20, b: -12 }, ...extra }),
  ...faceAt(t, [[0, expr]]),
});

// ---------- P6S11: outside it's -15 degrees ----------
export const P6S11: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 540], [len, 520]]), kf(t, [[0, 0.9], [len, 1.1]]))}>
    <GasLot t={t + 1250} id="lot611" neon={0.5} dark={0.45} noTruck />
    <Snow t={t * 0.3} n={90} o={0.8} wind={30} />
    {/* thermometer readout */}
    <g transform="translate(960 300)">
      <rect x={-140} y={-44} width={280} height={88} rx={16} fill="#10141E" stroke={K.INK} strokeWidth={5} />
      <text x={0} y={14} textAnchor="middle" fontFamily="Arial" fontWeight="bold" fontSize={52} fill="#8FD3FF">-15°C</text>
    </g>
    {/* breath fog should be huge — show ghost outlines where it WOULD be */}
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={820 + i * 140} cy={560} rx={50} ry={24} fill="none" stroke="#C9D4E8" strokeWidth={3} strokeDasharray="8 8" opacity={0.3} />
    ))}
    <Tag x={960} y={150} t={t} text="-15°C OUTSIDE" w={300} />
  </g>
);

// ---------- P6S12: but at her lips — nothing ----------
export const P6S12: React.FC<ShotProps> = ({ t, len }) => {
  const pose = mayaGlass(t + 1260, 2.0, 'worried', -0.5);
  return (
    <g transform={camT(kf(t, [[0, 990], [len, 960]]), kf(t, [[0, 630], [len, 610]]), kf(t, [[0, 3.0], [len, 3.5]]))}>
      <GasLot t={t + 1260} id="lot612" neon={0.4} dark={0.5} noTruck />
      <Snow t={t * 0.15} n={20} o={0.12} wind={6} />
      <Hero look={MAYA} pose={pose} rimId="rimM" shadow={0} />
      {/* zoom target: her mouth — empty air, no fog */}
      <ellipse cx={985} cy={648} rx={46} ry={30} fill="none" stroke="#C9D4E8" strokeWidth={3} strokeDasharray="6 8" opacity={0.4} />
      <Tag x={960} y={170} t={t} text="NOTHING" w={200} />
      <DreadPulse t={t} o={0.4} />
    </g>
  );
};

// ---------- P6S13–S15: she doesn't breathe, has no warmth ----------
export const P6S13: React.FC<ShotProps> = ({ t, len }) => {
  // extreme close on mouth — lips move but zero vapor
  const pose = mayaGlass(t + 1270, 2.6, 'worried', -0.5);
  pose.headTilt = 4;
  return (
    <g transform={camT(kf(t, [[0, 990], [len, 970]]), kf(t, [[0, 660], [len, 645]]), kf(t, [[0, 3.8], [len, 4.4]]))}>
      <GasLot t={t + 1270} id="lot613" neon={0.35} dark={0.55} noTruck />
      <Snow t={t * 0.1} n={15} o={0.1} wind={5} />
      <Hero look={MAYA} pose={pose} rimId="rimM" shadow={0} />
      {/* still air marker */}
      <path d="M 1050 620 l 30 -20 M 1060 660 l 34 -14" stroke="#C9D4E8" strokeWidth={3} opacity={0.4} strokeLinecap="round" />
      <Tag x={960} y={160} t={t} text="ZERO VAPOR" w={240} />
    </g>
  );
};

export const P6S14: React.FC<ShotProps> = ({ t, len }) => {
  // "it doesn't breathe" — chest still while mouth cries
  const pose = mayaGlass(t + 1280, 1.8, 'tired', -0.5);
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 970]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 2.6], [len, 3.0]]))}>
      <GasLot t={t + 1280} id="lot614" neon={0.4} dark={0.5} noTruck />
      <Snow t={t * 0.15} n={20} o={0.12} wind={6} />
      <Hero look={MAYA} pose={pose} rimId="rimM" shadow={0} />
      {/* cold-blue rim on her = no warmth */}
      <ellipse cx={980} cy={640} rx={120} ry={160} fill="#8FB8FF" opacity={0.06} />
      <Tag x={960} y={160} t={t} text="NOT BREATHING" w={280} />
    </g>
  );
};

export const P6S15: React.FC<ShotProps> = ({ t, len }) => {
  // no body heat — thermal view: she's colder than the snow
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 960]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 2.4], [len, 2.8]]))}>
      <GasLot t={t + 1290} id="lot615" neon={0.4} dark={0.5} noTruck />
      <Snow t={t * 0.15} n={30} o={0.15} wind={6} />
      <Hero look={MAYA} pose={mayaGlass(t + 1290, 1.6, 'tired')} rimId="rimM" shadow={0} />
      {/* thermal gradient overlay: she's the coldest spot */}
      <ellipse cx={980} cy={650} rx={140} ry={180} fill="#3A5A8E" opacity={0.18} />
      <Tag x={960} y={160} t={t} text="NO BODY HEAT" w={280} />
      <DreadPulse t={t} o={0.5} />
    </g>
  );
};

// ---------- P6S16–S18: it's mining his memory — "wait for you to open the door" ----------
export const P6S16: React.FC<ShotProps> = ({ t, len }) => {
  // memory shards orbiting her silhouette: notebook pages, door, phone
  const orb = t * 0.02;
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.6], [len, 2.0]]))}>
      <GasLot t={t + 1300} id="lot616" neon={0.4} dark={0.55} noTruck />
      <Snow t={t * 0.15} n={25} o={0.14} wind={6} />
      <Hero look={MAYA} pose={mayaGlass(t + 1300, 1.4, 'tired')} rimId="rimM" shadow={0} />
      {/* orbiting memory fragments */}
      {[0, 1, 2, 3].map((i) => {
        const a = orb + (i * Math.PI) / 2;
        const mx = 980 + Math.cos(a) * 300;
        const my = 560 + Math.sin(a) * 140;
        return (
          <g key={i} transform={`translate(${mx} ${my}) rotate(${Math.sin(t * 0.1 + i) * 15})`} opacity={0.6}>
            {i === 0 && <rect x={-30} y={-40} width={60} height={80} rx={6} fill={K.PAPER} stroke={K.INK} strokeWidth={3} />}
            {i === 1 && <rect x={-24} y={-30} width={48} height={60} rx={6} fill="#1C1A26" stroke={K.INK} strokeWidth={3} />}
            {i === 2 && <rect x={-26} y={-36} width={52} height={72} rx={4} fill="#3A3F4A" stroke={K.INK} strokeWidth={3} />}
            {i === 3 && <path d="M -24 -30 L 24 -30 L 24 30 L -24 30 Z" fill={K.PAPER} stroke={K.INK} strokeWidth={3} />}
          </g>
        );
      })}
      <Tag x={960} y={160} t={t} text="DIGGING HIS MEMORY" w={380} />
      <DreadPulse t={t} o={0.55} />
    </g>
  );
};

export const P6S17: React.FC<ShotProps> = ({ t, len }) => {
  // "the shape of his deepest regret" — Caleb's memory: the abandoned 911 call
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 950]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.5], [len, 1.9]]))}>
      <GasLot t={t + 1310} id="lot617" neon={0.35} dark={0.6} noTruck />
      <Snow t={t * 0.15} n={20} o={0.12} wind={6} />
      <Hero look={MAYA} pose={mayaGlass(t + 1310, 1.5, 'tired')} rimId="rimM" shadow={0} />
      {/* the memory overlay: phone + red "missed call" */}
      <g transform="translate(1500 500) rotate(-6)" opacity={0.85}>
        <rect x={-70} y={-110} width={140} height={220} rx={20} fill="#1C1A26" stroke={K.INK} strokeWidth={5} />
        <rect x={-56} y={-94} width={112} height={150} rx={10} fill="#0E1420" />
        <text x={0} y={-50} textAnchor="middle" fontFamily="Arial" fontWeight="bold" fontSize={36} fill="#E0453A">911</text>
        <text x={0} y={-10} textAnchor="middle" fontFamily="Arial" fontSize={20} fill="#E8C95A">MISSED</text>
        <circle cx={0} cy={60} r={22} fill="none" stroke="#E0453A" strokeWidth={4} />
        <path d="M -10 60 l 7 7 l 14 -14" fill="none" stroke="#E0453A" strokeWidth={4} />
      </g>
      <Tag x={960} y={160} t={t} text="HIS DEEPEST REGRET" w={400} />
      <DreadPulse t={t} o={0.6} />
    </g>
  );
};

export const P6S18: React.FC<ShotProps> = ({ t, len }) => {
  // "to trick you into opening the door yourself" — the lure revealed
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.5], [len, 1.9]]))}>
      <GasLot t={t + 1320} id="lot618" neon={0.35} dark={0.6} noTruck />
      <Snow t={t * 0.15} n={20} o={0.12} wind={6} />
      <Hero look={MAYA} pose={mayaGlass(t + 1320, 1.6, 'worried', 1.2)} rimId="rimM" shadow={0} />
      {/* lure line: her hand → the door button */}
      <path d="M 1100 560 Q 1400 480 1600 540" fill="none" stroke="#E0453A" strokeWidth={4} strokeDasharray="12 10" opacity={0.5 + 0.2 * Math.sin(t * 0.2)} />
      <circle cx={1100} cy={560} r={12} fill="#EAC9A6" />
      <circle cx={1600} cy={540} r={14} fill="#5B8FD9" stroke={K.INK} strokeWidth={3} />
      <Tag x={960} y={160} t={t} text="SHE'S THE BAIT" w={280} />
      <DreadPulse t={t} o={0.65} />
    </g>
  );
};

export const p6c2Shots: ShotMap = { P6S11, P6S12, P6S13, P6S14, P6S15, P6S16, P6S17, P6S18 };
