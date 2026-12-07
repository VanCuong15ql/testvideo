import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p4c4 — UNDERSTANDING ARTHUR'S TRAP & 02:00 BLACKOUT PREP (P4S22–P4S35).
// Design: Caleb connects Arthur's tampering to the lethal 02:17 trap. At 02:00 AM, Caleb
// runs to the breaker panel, kills the broken OPEN neon, checks front & rear door locks,
// and hunkers down behind the counter: "17 minutes left."
// FAKE-3D: StoreStack/HallStack/LotStack world beats; Arthur memory + notebook inserts stay flat.
// Keyframe budget: >=3 independent movers per shot (walk/pose keys, motivated cam moves, neon/lamp off, snow/dust).

const {
  GasStore, CALEB, ARTHUR, CAL_SEAT, camT, kf, easeOut, easeIn,
  poseAt, walkPose, travel, faceAt, idle, Hero, Glow, Tag, Dust, Snow, DreadPulse,
  StoreStack, HallStack, LotStack, charZ, feetY, DG, zAt,
} = K;

export const P4S27: React.FC<ShotProps> = ({ t, len }) => {
  const arthur = { ...idle(960, 795, 1.04, { yaw: 0.4, look: 0.2, headTilt: -0.1, armL: { a: 20, b: -24 }, armR: { a: 38, b: -46 } }), ...faceAt(t, [[0, 'smug']]) };
  const cam = { cx: 960, cy: 540, s: kf(t, [[0, 1.6], [len, 1.78]]) };
  return (
    <>
      <DG cam={cam} z={0.85}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#14101C" />
        <Glow x={960} y={480} r={340} o={0.24} kind="red" />
      </DG>
      <DG cam={cam} z={charZ(feetY(arthur))}>
        <Hero look={ARTHUR} pose={arthur} rimId="rimRed" shadow={0} />
      </DG>
    </>
  );
};

export const P4S28: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 1.7], [len, 1.92]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#181214" />
    <K.Notebook x={960} y={540} w={680} rot={-3} gloss={[0, 3]} activeRule={3} dark={0.25} t={t} />
    <Glow x={960} y={580} r={280} o={0.25} kind="red" />
  </g>
);

export const P4S29: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(880, 740, 0.94, { yaw: 0.55, look: 0.4, armR: { a: 50, b: -30 } }) },
    { f: len, p: idle(880, 740, 0.94, { yaw: 0.6, look: 0.5, armR: { a: 66, b: -22 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 940, cy: 540, s: kf(t, [[0, 1.38], [len, 1.54]]) };
  return (
    <HallStack t={t + 1440} cam={cam} id="h4s29" dark={0.45} ajar
      chars={<Hero look={CALEB} pose={full} rimId="rimRed" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const P4S30: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <HallStack t={t + 1455} cam={{ cx: 960, cy: 540, s: kf(t, [[0, 1.5], [len, 1.72]]) }} id="h4s30" dark={0.55} ajar doorGlow={0.6}
      mid={<Snow t={t * 1.4} n={65} o={0.75} wind={55} x0={780} y0={380} w={300} h={340} />} />
    <DreadPulse t={t} o={0.26} />
  </>
);

export const P4S31: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = { ...idle(CAL_SEAT.x, 782, 1.06, { yaw: -0.3, look: -0.5, expr: 'shock', armL: { a: 28, b: -36 }, armR: { a: 30, b: -38 } }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1340, cy: 560, s: kf(t, [[0, 1.76], [len, 1.94]]) };
  return (
    <StoreStack t={t + 1468} cam={cam} id="h4s31" dark={0.78} tubes={0} neon={0.8}
      out={<K.LotThroughGlass t={t} neon={0.8} dark={0.3} />}
      chars={<Hero look={CALEB} pose={caleb} rimId="rimRed" shadow={0} />}
      charFeet={[feetY(caleb)]} />
  );
};

export const P4S32: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: 960, cy: 540, s: kf(t, [[0, 1.25], [len, 1.4]]) };
  return (
    <>
      <StoreStack t={t + 1480} cam={cam} id="h4s32" dark={0.8} tubes={0} neon={0.9} chars={null}
        out={<K.LotThroughGlass t={t} neon={0.9} dark={0.3} />}
        air={<Dust t={t} seed={241} x0={520} y0={340} w={920} h={360} n={22} o={0.3} />} />
      <DreadPulse t={t} o={0.22} />
    </>
  );
};

export const P4S33: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(1500, 300, kf(t, [[0, 2.2], [len, 2.45]]))}>
      <GasStore t={t + 1495} id="h4s33" dark={0.75} tubes={0} />
      <Glow x={1500} y={300} r={160} o={0.24} kind="red" />
    </g>
    <Tag x={960} y={115} t={t - 6} text="02:00 AM" w={280} />
  </>
);

export const P4S34: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = travel(t, 1340, 1520, { f0: 0, f1: len, ground: 795, scale: 0.94, facing: 1, extra: { yaw: 0.7, look: 0.6 } });
  const full = { ...caleb, ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: kf(t, [[0, 1380], [len, 1520]]), cy: 540, s: kf(t, [[0, 1.32], [len, 1.5]]) };
  return (
    <StoreStack t={t + 1508} cam={cam} id="h4s34" dark={0.76} tubes={0} neon={0.7}
      out={<K.LotThroughGlass t={t} neon={0.7} dark={0.3} />}
      chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const P4S35: React.FC<ShotProps> = ({ t, len }) => {
  const off = t > 45;
  const cam = { cx: kf(t, [[0, 1520], [len, 1220]]), cy: kf(t, [[0, 500], [len, 420]]), s: kf(t, [[0, 1.6], [len, 1.18]]) };
  const caleb = poseAt(t, [
    { f: 0, p: idle(1520, 795, 0.96, { yaw: 0.45, look: 0.2, armR: { a: 72, b: -24 } }) },
    { f: 45, p: idle(1520, 795, 0.96, { yaw: 0.45, look: 0.2, armR: { a: 34, b: -18 } }), ease: easeOut },
    { f: len, p: idle(1520, 795, 0.96, { yaw: 0.3, look: -0.2, armR: { a: 24, b: -20 } }) },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'worried']]) };
  if (off) {
    return <LotStack t={t + 1520} cam={cam} id="h4s35b" time="dead" dark={0.75} snowN={60} snowWind={50} snowO={0.7} />;
  }
  return (
    <StoreStack t={t + 1520} cam={cam} id="h4s35a" dark={0.78} tubes={0} neon={0.9}
      chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const P4S36: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: kf(t, [[0, 1180], [len, 1100]]), cy: 560, s: kf(t, [[0, 1.15], [len, 1.25]]) };
  return (
    <StoreStack t={t + 1535} cam={cam} id="h4s36" dark={0.86} tubes={0} neon={0} chars={null}
      out={<K.LotThroughGlass t={t} neon={0} dark={0.7} />}
      air={
        <>
          <Glow x={1230} y={638} r={220} o={0.34} />
          <Dust t={t} seed={251} x0={960} y0={420} w={520} h={340} n={16} o={0.28} />
        </>
      } />
  );
};

export const P4S37: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1190, 790, 0.96, { yaw: -0.45, look: -0.3, armL: { a: 54, b: -20 } }) },
    { f: len, p: idle(1240, 790, 0.96, { yaw: 0.4, look: 0.4, armR: { a: 56, b: -22 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: kf(t, [[0, 1160], [len, 1260]]), cy: 550, s: kf(t, [[0, 1.42], [len, 1.32]]) };
  return (
    <StoreStack t={t + 1550} cam={cam} id="h4s37" dark={0.84} tubes={0} neon={0}
      out={<K.LotThroughGlass t={t} neon={0} dark={0.65} />}
      chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const P4S38: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1360, 790, 0.95, { yaw: -0.4, look: -0.6, armL: { a: 28, b: -38 }, armR: { a: 32, b: -44 } }) },
    { f: len, p: idle(1380, 845, 0.95, { yaw: -0.45, look: -0.7, squash: 0.25, armL: { a: 46, b: -70 }, armR: { a: 48, b: -72 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: kf(t, [[0, 1320], [len, 1360]]), cy: kf(t, [[0, 580], [len, 620]]), s: kf(t, [[0, 1.38], [len, 1.56]]) };
  return (
    <StoreStack t={t + 1565} cam={cam} id="h4s38" dark={0.86} tubes={0} neon={0}
      out={<K.LotThroughGlass t={t} neon={0} dark={0.7} />}
      chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const P4S39: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = idle(1380, 845, 0.98, { yaw: -0.45, look: -0.75, squash: 0.26, expr: 'worried', armL: { a: 46, b: -70 }, armR: { a: 48, b: -72 } });
  const cam = { cx: 1360, cy: 620, s: kf(t, [[0, 1.6], [len, 1.78]]) };
  return (
    <>
      <StoreStack t={t + 1580} cam={cam} id="h4s39" dark={0.88} tubes={0} neon={0}
        out={<K.LotThroughGlass t={t} neon={0} dark={0.75} />}
        chars={<Hero look={CALEB} pose={caleb} rimId="rimR" shadow={0} />}
        charFeet={[feetY(caleb)]} />
      <Tag x={960} y={115} t={t - 8} text="17 MINUTES LEFT — 02:17" w={400} />
    </>
  );
};

export const p4c4Shots: ShotMap = { P4S22: P4S32, P4S23: P4S27, P4S24: P4S28, P4S25: P4S29, P4S26: P4S30, P4S27: P4S31, P4S28: P4S32, P4S29: P4S33, P4S30: P4S34, P4S31: P4S35, P4S32: P4S36, P4S33: P4S37, P4S34: P4S38, P4S35: P4S39 };
