import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p3c1 — 11:45 PM: YELLOW RAINCOAT CUSTOMER & 1964 SILVER DOLLAR (P3S1–P3S9).
// Design: Tall pale-chinned stranger in yellow slicker glides past shelves, places 3 water bottles
// and a freezing 1964 coin on the counter, then Caleb holds the coin under the desk lamp.
// FAKE-3D: StoreStack (shell .88 / charZ chars / air 1.12 / counter 1.2 / fg 1.48); coin inserts flat.
// Keyframe budget: >=3 independent movers per shot (walk/pose keys, motivated cam moves, snow, coin glint, steam).

const {
  Dust, Glow, Tag,
  CALEB, RAINMAN, CAL_SEAT, camT, kf, easeOut, easeInOut,
  poseAt, walkPose, travel, faceAt, idle, Hero, WaterBottles, Coin64,
  StoreStack, charZ, feetY, LEG_LEN, FocusDim,
} = K;

export const P3S1: React.FC<ShotProps> = ({ t, len }) => {
  // Rainman ENTERS through the storefront door (world x≈1180–1320, floor y≈780) and
  // walks the aisle toward the shelves — he must never pop into frame mid-store.
  const rain = travel(t, 1330, 940, { f0: 0, f1: len, ground: 810, scale: 1.05, facing: -1, extra: { yaw: -0.65, look: -0.3 } });
  const full = { ...rain, ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: kf(t, [[0, 1100], [len, 1020]]), cy: 560, s: kf(t, [[0, 1.18], [len, 1.32]]) };
  return (
    <>
      <StoreStack t={t + 760} cam={cam} id="h3s1" dark={0.26} tubes={0.85} neon={0.9}
        chars={<Hero look={RAINMAN} pose={full} rimId="rimR" shadow={0} />}
        charFeet={[feetY(full)]} />
      <Tag x={960} y={115} t={t - 6} text="23:45" w={220} />
    </>
  );
};

export const P3S2: React.FC<ShotProps> = ({ t, len }) => {
  const rain = poseAt(t, [
    { f: 0, p: idle(940, 815, 1.12, { yaw: 0.35, look: 0.2, armL: { a: 10, b: -8 }, armR: { a: 12, b: -10 } }) },
    { f: len, p: idle(960, 815, 1.12, { yaw: 0.45, look: 0.3, armL: { a: 12, b: -10 }, armR: { a: 14, b: -12 } }), ease: easeOut },
  ]);
  const full = { ...rain, ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: kf(t, [[0, 960], [len, 975]]), cy: kf(t, [[0, 560], [len, 520]]), s: kf(t, [[0, 1.65], [len, 1.85]]) };
  return (
    <>
      <StoreStack t={t + 774} cam={cam} id="h3s2" dark={0.32} tubes={0.75} neon={0.85}
        chars={<Hero look={RAINMAN} pose={full} rimId="rimL" shadow={0} />}
        charFeet={[feetY(full)]} />
      <FocusDim o={0.35} />
    </>
  );
};

export const P3S3: React.FC<ShotProps> = ({ t, len }) => {
  const rain = poseAt(t, [
    { f: 0, p: idle(980, 815, 1.16, { yaw: 0.4, look: 0.2, headTilt: -0.06 }) },
    { f: len, p: idle(980, 815, 1.16, { yaw: 0.42, look: 0.25, headTilt: -0.08 }), ease: easeOut },
  ]);
  const rainF = { ...rain, ...faceAt(t, [[0, 'neutral']]) };
  const caleb = { ...idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.35, look: -0.7, headTilt: -0.08, expr: 'worried' }), ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: kf(t, [[0, 1080], [len, 1140]]), cy: 550, s: kf(t, [[0, 1.5], [len, 1.68]]) };
  return (
    <StoreStack t={t + 788} cam={cam} id="h3s3" dark={0.3} tubes={0.8} neon={0.85}
      chars={[
        <Hero key="r" look={RAINMAN} pose={rainF} rimId="rimL" shadow={0} />,
        <Hero key="c" look={CALEB} pose={caleb} rimId="rimR" shadow={0} />,
      ]}
      charFeet={[feetY(rainF), feetY(caleb)]} />
  );
};

export const P3S4: React.FC<ShotProps> = ({ t, len }) => {
  const rain = travel(t, 860, 420, { f0: 0, f1: len, ground: 830, scale: 1.05, facing: -1, extra: { yaw: -0.75, look: -0.5 } });
  const full = { ...rain, ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: kf(t, [[0, 740], [len, 580]]), cy: 560, s: kf(t, [[0, 1.32], [len, 1.48]]) };
  return (
    <StoreStack t={t + 800} cam={cam} id="h3s4" dark={0.28} tubes={0.8} neon={0.8}
      chars={<Hero look={RAINMAN} pose={full} rimId="rimL" shadow={0} />}
      charFeet={[feetY(full)]}
      air={
        <>
          {/* refrigerator glow at far left */}
          <rect x={120} y={320} width={160} height={360} rx={10} fill="#BFE8FF" opacity={0.25} stroke="#0D0A14" strokeWidth={5} />
          <Glow x={200} y={500} r={240} o={0.35} kind="cool" />
        </>
      } />
  );
};

export const P3S5: React.FC<ShotProps> = ({ t, len }) => {
  const rain = poseAt(t, [
    { f: 0, p: idle(980, 810, 1.06, { yaw: 0.55, look: 0.3, armR: { a: 54, b: -26 } }) },
    { f: 70, p: idle(980, 810, 1.06, { yaw: 0.4, look: 0.1, armR: { a: 26, b: -24 } }), ease: easeOut },
    { f: len, p: idle(1140, 810, 1.04, { yaw: -0.7, look: -0.4, facing: -1, armL: { a: 14, b: -12 } }), ease: easeOut },
  ]);
  const full = { ...rain, ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: kf(t, [[0, 1140], [len, 1200]]), cy: 580, s: kf(t, [[0, 1.45], [len, 1.32]]) };
  return (
    <StoreStack t={t + 812} cam={cam} id="h3s5" dark={0.26} tubes={0.85} neon={0.85}
      chars={<Hero look={RAINMAN} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]}
      counter={
        <>
          <WaterBottles x={1150} y={672} s={1.05} />
          <Coin64 x={1235} y={668} r={14} t={t} />
        </>
      } />
  );
};

export const P3S6: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.04, { yaw: -0.3, look: -0.4, armL: { a: 36, b: -46 }, armR: { a: 44, b: -54 } }) },
    { f: len, p: idle(CAL_SEAT.x, 782, 1.04, { yaw: -0.25, look: -0.2, armL: { a: 48, b: -68 }, armR: { a: 34, b: -44 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: kf(t, [[0, 1280], [len, 1250]]), cy: 560, s: kf(t, [[0, 1.72], [len, 1.9]]) };
  return (
    <StoreStack t={t + 826} cam={cam} id="h3s6" dark={0.26} tubes={0.85} neon={0.85}
      chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]}
      counter={
        <>
          <WaterBottles x={1150} y={672} s={1.0} />
          <Glow x={1230} y={638} r={140} o={0.32} />
        </>
      } />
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
