import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p7c1 — 02:29 TRUCK VANISHES & 07:00 STATE TROOPERS ARRIVE (P7S1–P7S10).
// Design: The black truck roars once and disappears into pale dawn; at 07:00 AM a state police
// cruiser pulls in, officers enter the dark store to find Caleb clutching an iron bar, and
// chalk it up to night-shift exhaustion.
// Depth: GasLot (dawn) / GasStore → PatrolCar / BlackTruck / Cop & Caleb → CounterFace / Props → Tag + Dust.
// Keyframe budget: >=3 independent movers per shot (truck exit, patrol pull-in, lightbar flash, pose keys, camT).

const {
  GasLot, GasStore, LotThroughGlass, BlackTruck, Snow, Dust, Glow, Tag,
  CALEB, COP, camT, kf, easeOut, easeIn,
  poseAt, walkPose, faceAt, idle, Hero, CounterFace, CounterProps, PatrolCar,
} = K;

export const P7S1: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 1080], [len, 940]]), 600, kf(t, [[0, 1.15], [len, 1.05]]))}>
      <GasLot t={t + 2250} id="h7s1" time="dawn" />
      <BlackTruck x={kf(t, [[0, 1100], [len, 180]], easeIn)} y={840} s={0.95} lights={0.6} id="h7s1tk" />
      <Snow t={t * 0.5} n={45} o={0.35} wind={14} />
    </g>
    <Tag x={960} y={115} t={t - 8} text="02:29 AM" w={280} />
  </>
);

export const P7S2: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 940], [len, 1000]]), 540, kf(t, [[0, 1.05], [len, 1.16]]))}>
    <GasLot t={t + 2265} id="h7s2" time="dawn" noTruck />
    <Glow x={960} y={560} r={480} o={0.35} />
  </g>
);

export const P7S3: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 820], [len, 1100]]), 660, kf(t, [[0, 1.22], [len, 1.12]]))}>
    <GasLot t={t + 2280} id="h7s3" time="dawn" noTruck />
    <Snow t={t * 0.4} n={35} o={0.3} wind={10} />
  </g>
);

export const P7S4: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 960], [len, 1040]]), 600, kf(t, [[0, 1.08], [len, 1.2]]))}>
      <GasLot t={t + 2295} id="h7s4" time="morning" noTruck />
      <PatrolCar x={kf(t, [[0, 340], [len, 940]], easeOut)} y={830} s={0.95} t={t} />
    </g>
    <Tag x={960} y={115} t={t - 8} text="07:00 AM" w={280} />
  </>
);

export const P7S5: React.FC<ShotProps> = ({ t, len }) => {
  const cop1 = walkPose(kf(t, [[0, 1160], [len, 980]], easeOut), t * 0.45, 800, 0.96, { yaw: -0.5, look: -0.4 }, -1);
  const cop2 = walkPose(kf(t, [[0, 1250], [len, 1090]], easeOut), t * 0.45 + 1.4, 800, 0.92, { yaw: -0.5, look: -0.4 }, -1);
  return (
    <g transform={camT(kf(t, [[0, 1120], [len, 1180]]), 560, kf(t, [[0, 1.25], [len, 1.38]]))}>
      <GasStore t={t + 2310} id="h7s5" dark={0.45} tubes={0} neon={0} out={<LotThroughGlass t={t} dawn />} />
      <Hero look={COP} pose={{ ...cop2, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0} />
      <Hero look={COP} pose={{ ...cop1, ...faceAt(t, [[0, 'shock']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.3} />
    </g>
  );
};

export const P7S6: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1380, 845, 0.96, { yaw: -0.45, look: -0.7, squash: 0.3, armR: { a: 54, b: -38 } }) },
    { f: len, p: idle(1380, 840, 0.96, { yaw: -0.4, look: -0.6, squash: 0.25, armR: { a: 48, b: -32 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(1360, 620, kf(t, [[0, 1.55], [len, 1.72]]))}>
      <GasStore t={t + 2324} id="h7s6" dark={0.42} tubes={0} neon={0} out={<LotThroughGlass t={t} dawn />} />
      <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'tired']]) }} rimId="rimL" shadow={0} />
      {/* iron bar held in Caleb's hand */}
      <line x1={1310} y1={810} x2={1255} y2={705} stroke="#5A6270" strokeWidth={10} strokeLinecap="round" />
      <CounterFace />
      <CounterProps t={t} dark={0.25} />
    </g>
  );
};

export const P7S7: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1340, 790, 0.96, { yaw: -0.5, look: -0.7, armL: { a: 44, b: -34 } }) },
    { f: len, p: idle(1340, 790, 0.96, { yaw: -0.45, look: -0.6, armL: { a: 58, b: -24 } }), ease: easeOut },
  ]);
  const cop = idle(1020, 800, 0.98, { yaw: 0.5, look: 0.6, expr: 'neutral', armL: { a: 18, b: -22 }, armR: { a: 20, b: -24 } });
  return (
    <g transform={camT(1180, 560, kf(t, [[0, 1.25], [len, 1.36]]))}>
      <GasStore t={t + 2338} id="h7s7" dark={0.22} tubes={0.5} neon={0} out={<LotThroughGlass t={t} dawn />} />
      <Hero look={COP} pose={cop} rimId="rimL" shadow={0} />
      <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.1} />
    </g>
  );
};

export const P7S8: React.FC<ShotProps> = ({ t, len }) => {
  const cop = poseAt(t, [
    { f: 0, p: idle(1020, 800, 1.0, { yaw: 0.45, look: 0.5, headTilt: -0.05 }) },
    { f: len, p: idle(1020, 800, 1.0, { yaw: 0.4, look: 0.4, headTilt: 0.06, armR: { a: 28, b: -38 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(1060, 560, kf(t, [[0, 1.55], [len, 1.7]]))}>
      <GasStore t={t + 2352} id="h7s8" dark={0.2} tubes={0.5} neon={0} out={<LotThroughGlass t={t} dawn />} />
      <Hero look={COP} pose={{ ...cop, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimL" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.1} />
    </g>
  );
};

export const P7S9: React.FC<ShotProps> = ({ t, len }) => {
  const cop = poseAt(t, [
    { f: 0, p: idle(1020, 800, 1.04, { yaw: 0.45, look: 0.5, headTilt: 0.05 }) },
    { f: len, p: idle(1020, 800, 1.04, { yaw: 0.4, look: 0.45, headTilt: -0.06 }), ease: easeOut },
  ]);
  return (
    <g transform={camT(1040, 540, kf(t, [[0, 1.72], [len, 1.88]]))}>
      <GasStore t={t + 2366} id="h7s9" dark={0.2} tubes={0.5} neon={0} out={<LotThroughGlass t={t} dawn />} />
      <Hero look={COP} pose={{ ...cop, ...faceAt(t, [[0, 'happy']]) }} rimId="rimL" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.1} />
      <Dust t={t} seed={281} x0={780} y0={360} w={700} h={340} n={18} o={0.25} />
    </g>
  );
};

export const p7c1Shots: ShotMap = { P7S1: P7S1, P7S2: P7S2, P7S3: P7S3, P7S4: P7S4, P7S5: P7S5, P7S6: P7S6, P7S7: P7S7, P7S8: P7S8, P7S9: P7S9, P7S10: P7S8 };
