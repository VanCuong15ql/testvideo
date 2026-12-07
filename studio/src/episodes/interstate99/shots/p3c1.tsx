import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p3c1 — 11:45 PM: YELLOW RAINCOAT CUSTOMER & 1964 SILVER DOLLAR (P3S1–P3S9).
// Design: Tall pale-chinned stranger in yellow slicker glides past shelves, places 3 water bottles
// and a freezing 1964 coin on the counter, then Caleb holds the coin under the desk lamp.
// Depth: GasStore + glass snow → Rainman / Caleb → CounterFace + CounterProps / WaterBottles / Coin64 → Tag.
// Keyframe budget: >=3 independent movers per shot (walk/pose keys, motivated camT, snow, coin glint, steam).

const {
  GasStore, LotThroughGlass, Dust, Glow, Tag,
  CALEB, RAINMAN, CAL_SEAT, camT, kf, easeOut, easeInOut,
  poseAt, walkPose, faceAt, idle, Hero, CounterFace, CounterProps, WaterBottles, Coin64,
} = K;

export const P3S1: React.FC<ShotProps> = ({ t, len }) => {
  const rain = walkPose(kf(t, [[0, 1180], [len, 940]]), t * 0.45, 815, 1.08, { yaw: -0.65, look: -0.3 }, -1);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1100], [len, 1020]]), 560, kf(t, [[0, 1.18], [len, 1.32]]))}>
        <GasStore t={t + 760} id="h3s1" dark={0.26} tubes={0.85} out={<LotThroughGlass t={t} neon={0.9} />} />
        <Hero look={RAINMAN} pose={{ ...rain, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0} />
        <CounterFace />
        <CounterProps t={t} dark={0.12} />
      </g>
      <Tag x={960} y={115} t={t - 6} text="23:45" w={220} />
    </>
  );
};

export const P3S2: React.FC<ShotProps> = ({ t, len }) => {
  const rain = poseAt(t, [
    { f: 0, p: idle(940, 815, 1.12, { yaw: 0.35, look: 0.2, armL: { a: 10, b: -8 }, armR: { a: 12, b: -10 } }) },
    { f: len, p: idle(960, 815, 1.12, { yaw: 0.45, look: 0.3, armL: { a: 12, b: -10 }, armR: { a: 14, b: -12 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 975]]), kf(t, [[0, 560], [len, 520]]), kf(t, [[0, 1.65], [len, 1.85]]))}>
      <GasStore t={t + 774} id="h3s2" dark={0.32} tubes={0.75} out={<LotThroughGlass t={t} neon={0.85} />} />
      <Hero look={RAINMAN} pose={{ ...rain, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimL" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.18} />
    </g>
  );
};

export const P3S3: React.FC<ShotProps> = ({ t, len }) => {
  const rain = poseAt(t, [
    { f: 0, p: idle(980, 815, 1.16, { yaw: 0.4, look: 0.2, headTilt: -0.06 }) },
    { f: len, p: idle(980, 815, 1.16, { yaw: 0.42, look: 0.25, headTilt: -0.08 }), ease: easeOut },
  ]);
  const caleb = idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.35, look: -0.7, headTilt: -0.08, expr: 'worried' });
  return (
    <g transform={camT(kf(t, [[0, 1080], [len, 1140]]), 550, kf(t, [[0, 1.5], [len, 1.68]]))}>
      <GasStore t={t + 788} id="h3s3" dark={0.3} tubes={0.8} out={<LotThroughGlass t={t} neon={0.85} />} />
      <Hero look={RAINMAN} pose={{ ...rain, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimL" shadow={0} />
      <Hero look={CALEB} pose={caleb} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.18} />
    </g>
  );
};

export const P3S4: React.FC<ShotProps> = ({ t, len }) => {
  const rain = walkPose(kf(t, [[0, 860], [len, 420]], easeInOut), t * 0.42, 830, 1.05, { yaw: -0.75, look: -0.5 }, -1);
  return (
    <g transform={camT(kf(t, [[0, 740], [len, 580]]), 560, kf(t, [[0, 1.32], [len, 1.48]]))}>
      <GasStore t={t + 800} id="h3s4" dark={0.28} tubes={0.8} out={<LotThroughGlass t={t} neon={0.8} />} />
      {/* refrigerator glow at far left */}
      <rect x={120} y={320} width={160} height={360} rx={10} fill="#BFE8FF" opacity={0.25} stroke="#0D0A14" strokeWidth={5} />
      <Glow x={200} y={500} r={240} o={0.35} kind="cool" />
      <Hero look={RAINMAN} pose={{ ...rain, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimL" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.15} />
    </g>
  );
};

export const P3S5: React.FC<ShotProps> = ({ t, len }) => {
  const rain = poseAt(t, [
    { f: 0, p: idle(980, 810, 1.06, { yaw: 0.55, look: 0.3, armR: { a: 54, b: -26 } }) },
    { f: 70, p: idle(980, 810, 1.06, { yaw: 0.4, look: 0.1, armR: { a: 26, b: -24 } }), ease: easeOut },
    { f: len, p: idle(1140, 810, 1.04, { yaw: -0.7, look: -0.4, facing: -1, armL: { a: 14, b: -12 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1140], [len, 1200]]), 580, kf(t, [[0, 1.45], [len, 1.32]]))}>
      <GasStore t={t + 812} id="h3s5" dark={0.26} tubes={0.85} out={<LotThroughGlass t={t} neon={0.85} />} />
      <Hero look={RAINMAN} pose={{ ...rain, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.14} />
      <WaterBottles x={1150} y={672} s={1.05} />
      <Coin64 x={1235} y={668} r={14} t={t} />
    </g>
  );
};

export const P3S6: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.04, { yaw: -0.3, look: -0.4, armL: { a: 36, b: -46 }, armR: { a: 44, b: -54 } }) },
    { f: len, p: idle(CAL_SEAT.x, 782, 1.04, { yaw: -0.25, look: -0.2, armL: { a: 48, b: -68 }, armR: { a: 34, b: -44 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1280], [len, 1250]]), 560, kf(t, [[0, 1.72], [len, 1.9]]))}>
      <GasStore t={t + 826} id="h3s6" dark={0.26} tubes={0.85} out={<LotThroughGlass t={t} neon={0.85} />} />
      <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.12} />
      <WaterBottles x={1150} y={672} s={1.0} />
      <Glow x={1230} y={638} r={140} o={0.32} />
    </g>
  );
};

export const P3S7: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 1.85], [len, 2.2]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#2A2018" />
    <Glow x={960} y={500} r={420} o={0.28} />
    <Coin64 x={960} y={540} r={140} t={t} />
    <Dust t={t} seed={141} x0={620} y0={300} w={700} h={480} n={16} o={0.22} />
  </g>
);

export const P3S8: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 2.1], [len, 2.35]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#161C2C" />
    <Glow x={960} y={540} r={340} o={0.3} kind="cool" />
    <Coin64 x={960} y={540} r={140} t={t} />
    {/* frost crystals shimmering around the coin */}
    {[0, 1, 2, 3, 4].map((i) => (
      <circle
        key={i}
        cx={840 + i * 60}
        cy={430 + (i % 2) * 200}
        r={3 + (i % 2) * 2}
        fill="#DCEEFF"
        opacity={0.4 + 0.35 * Math.sin(t * 0.25 + i)}
      />
    ))}
  </g>
);

export const p3c1Shots: ShotMap = { P3S1: P3S1, P3S2: P3S2, P3S3: P3S3, P3S4: P3S4, P3S5: P3S5, P3S6: P3S3, P3S7: P3S6, P3S8: P3S7, P3S9: P3S8 };
