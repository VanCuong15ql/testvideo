import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p3c3 — WAITING UNTIL 01:05 AM & THE STOCKROOM DOOR KNOCK (P3S20–P3S26).
// Design: Caleb watches the wall clock nervously, then at 01:05 a heavy knock sounds from the
// stockroom door. Caleb edges down the flickering StockHall and knocks twice in return.
// FAKE-3D: StoreStack interiors, HallStack corridor; knock-shake folded into cam cx/cy.
// Keyframe budget: >=3 independent movers per shot (pose keys, motivated cam moves, fluorescent flicker, dust, clock).

const {
  GasStore, Dust, Glow, DreadPulse,
  CALEB, CAL_SEAT, camT, kf, easeOut, shake,
  poseAt, walkPose, travel, faceAt, idle, Hero, Tag,
  StoreStack, HallStack, charZ, feetY,
} = K;

export const P3S18: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.25, look: -0.2, armL: { a: 28, b: -38 }, armR: { a: 26, b: -36 } }) },
    { f: len, p: idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.1, look: 0.3, armL: { a: 32, b: -44 }, armR: { a: 28, b: -40 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: kf(t, [[0, 1280], [len, 1340]]), cy: 540, s: kf(t, [[0, 1.32], [len, 1.44]]) };
  return (
    <StoreStack t={t + 980} cam={cam} id="h3s18" dark={0.34} tubes={0.75} neon={0.9}
      chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]}
      air={<Dust t={t} seed={161} x0={780} y0={340} w={850} h={360} n={18} o={0.25} />} />
  );
};

export const P3S19: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(1500, 300, kf(t, [[0, 2.2], [len, 2.45]]))}>
    <GasStore t={t + 995} id="h3s19" dark={0.32} tubes={0.8} />
    <Glow x={1500} y={300} r={160} o={0.22 + 0.06 * Math.sin(t * 0.25)} />
  </g>
);

export const P3S20: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.02, { yaw: -0.2, look: -0.1, armL: { a: 34, b: -48 }, armR: { a: 32, b: -44 } }) },
    { f: len, p: idle(CAL_SEAT.x, 782, 1.02, { yaw: -0.25, look: -0.2, armL: { a: 38, b: -52 }, armR: { a: 36, b: -50 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: kf(t, [[0, 1340], [len, 1360]]), cy: 580, s: kf(t, [[0, 1.62], [len, 1.76]]) };
  return (
    <StoreStack t={t + 1008} cam={cam} id="h3s20" dark={0.34} tubes={0.78} neon={0.85}
      chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const P3S21: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.0, { yaw: -0.2, look: -0.1, armL: { a: 36, b: -52 }, armR: { a: 34, b: -48 } }) },
    { f: len, p: idle(CAL_SEAT.x, 782, 1.0, { yaw: 0.25, look: 0.5, armL: { a: 28, b: -40 }, armR: { a: 26, b: -38 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: kf(t, [[0, 1340], [len, 1460]]), cy: 560, s: kf(t, [[0, 1.48], [len, 1.38]]) };
  return (
    <>
      <StoreStack t={t + 1020} cam={cam} id="h3s21" dark={0.38} tubes={0.72} neon={0.85}
        chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
        charFeet={[feetY(full)]} />
      <Tag x={960} y={115} t={t - 8} text="01:05 AM" w={280} />
    </>
  );
};

export const P3S22: React.FC<ShotProps> = ({ t, len }) => {
  const sh = shake(t, 20, 9, 14);
  const cam = { cx: 960 + sh.x, cy: 540 + sh.y, s: kf(t, [[0, 1.25], [len, 1.45]]) };
  return (
    <>
      <HallStack t={t + 1034} cam={cam} id="h3s22" dark={0.35} doorGlow={0.45 + 0.25 * Math.sin(t * 0.25)} />
      <DreadPulse t={t} from={18} o={0.2} />
    </>
  );
};

export const P3S23: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.08, { yaw: 0.45, look: 0.7, armL: { a: 18, b: -20 }, armR: { a: 22, b: -26 } }) },
    { f: 22, p: idle(CAL_SEAT.x, 764, 1.08, { yaw: 0.55, look: 0.85, armL: { a: 34, b: -46 }, armR: { a: 38, b: -50 } }), ease: easeOut },
    { f: len, p: idle(CAL_SEAT.x, 766, 1.08, { yaw: 0.55, look: 0.85, armL: { a: 34, b: -46 }, armR: { a: 38, b: -50 } }) },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1340, cy: 550, s: kf(t, [[0, 1.85], [len, 2.02]]) };
  return (
    <StoreStack t={t + 1046} cam={cam} id="h3s23" dark={0.4} tubes={0.68}
      chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const P3S24: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = travel(t, 740, 875, { f0: 0, f1: len, ground: 740, scale: 0.92, facing: 1, extra: { yaw: 0.6, look: 0.5 } });
  const full = { ...caleb, ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: kf(t, [[0, 900], [len, 940]]), cy: 540, s: kf(t, [[0, 1.25], [len, 1.38]]) };
  return (
    <HallStack t={t + 1058} cam={cam} id="h3s24" dark={0.4} doorGlow={0.35}
      chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const P3S25: React.FC<ShotProps> = ({ t, len }) => {
  const sh1 = shake(t, 30, 5, 6);
  const sh2 = shake(t, 60, 5, 6);
  const caleb = poseAt(t, [
    { f: 0, p: idle(875, 740, 0.94, { yaw: 0.65, look: 0.5, armR: { a: 45, b: -45 } }) },
    { f: 30, p: idle(875, 740, 0.94, { yaw: 0.7, look: 0.55, armR: { a: 76, b: -18 } }), ease: easeOut },
    { f: 45, p: idle(875, 740, 0.94, { yaw: 0.7, look: 0.55, armR: { a: 54, b: -38 } }), ease: easeOut },
    { f: 60, p: idle(875, 740, 0.94, { yaw: 0.7, look: 0.55, armR: { a: 76, b: -18 } }), ease: easeOut },
    { f: len, p: idle(875, 740, 0.94, { yaw: 0.65, look: 0.5, armR: { a: 48, b: -42 } }) },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: 940 + sh1.x + sh2.x, cy: 550 + sh1.y + sh2.y, s: kf(t, [[0, 1.55], [len, 1.72]]) };
  return (
    <HallStack t={t + 1070} cam={cam} id="h3s25" dark={0.42} doorGlow={0.4}
      chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const p3c3Shots: ShotMap = { P3S20: P3S18, P3S21: P3S19, P3S22: P3S20, P3S23: P3S21, P3S24: P3S22, P3S25: P3S23, P3S26: P3S25 };
