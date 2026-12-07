import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p3c4 — SILENCE BEHIND DOOR, TRUST IN THE LEDGER, LIGHT FLICKERS AT 01:50 (P3S27–P3S31).
// Design: The stockroom falls eerily quiet; Caleb clings to the ledger back at the counter,
// then at 01:50 the overhead fluorescent tube begins flickering ominously.
// FAKE-3D: HallStack corridor beats, StoreStack counter beats, flat notebook insert.
// Keyframe budget: >=3 independent movers per shot (pose shifts, cam moves, tube flicker, dust/steam).

const {
  CALEB, CAL_SEAT, camT, kf, easeOut, poseAt, faceAt, idle, Hero,
  Notebook, Glow, Tag,
  StoreStack, HallStack, charZ, feetY,
} = K;

export const P3S26: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(880, 740, 0.94, { yaw: 0.6, look: 0.5, armR: { a: 42, b: -38 } }) },
    { f: len, p: idle(880, 740, 0.94, { yaw: 0.5, look: 0.4, armR: { a: 16, b: -18 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'worried'], [60, 'neutral']]) };
  const cam = { cx: 950, cy: 540, s: kf(t, [[0, 1.65], [len, 1.48]]) };
  return (
    <HallStack t={t + 1085} cam={cam} id="h3s26" dark={0.44} doorGlow={0}
      chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const P3S27: React.FC<ShotProps> = ({ t, len }) => (
  <HallStack t={t + 1098} cam={{ cx: 960, cy: 540, s: kf(t, [[0, 1.48], [len, 1.65]]) }} id="h3s27" dark={0.48} doorGlow={0} />
);

export const P3S28: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.04, { yaw: -0.2, look: -0.1, armL: { a: 30, b: -44 }, armR: { a: 32, b: -46 } }) },
    { f: len, p: idle(CAL_SEAT.x, 782, 1.04, { yaw: -0.18, look: 0, armL: { a: 34, b: -48 }, armR: { a: 36, b: -52 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: 1340, cy: 560, s: kf(t, [[0, 1.6], [len, 1.78]]) };
  return (
    <StoreStack t={t + 1110} cam={cam} id="h3s28" dark={0.32} tubes={0.82} neon={0.9}
      chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const P3S29: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 1.55], [len, 1.72]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#2A2018" />
    <Glow x={960} y={500} r={360} o={0.28} />
    <Notebook x={960} y={540} w={660} rot={-3} t={t} />
  </g>
);

export const P3S30: React.FC<ShotProps> = ({ t, len }) => {
  const flick = t > 90 ? 0.4 + 0.5 * Math.sin(t * 0.9) : 0.9;
  const caleb = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.2, look: -0.1 }) },
    { f: 110, p: idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.1, look: 0, headTilt: 0.16 }), ease: easeOut },
    { f: len, p: idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.1, look: 0, headTilt: 0.18 }) },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'neutral'], [105, 'worried']]) };
  const cam = { cx: kf(t, [[0, 1280], [len, 1220]]), cy: kf(t, [[0, 540], [len, 470]]), s: kf(t, [[0, 1.25], [len, 1.15]]) };
  return (
    <>
      <StoreStack t={t + 1135} cam={cam} id="h3s30" dark={0.34} tubes={flick} neon={0.9}
        chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
        charFeet={[feetY(full)]} />
      <Tag x={960} y={115} t={t - 85} text="01:50 AM" w={280} />
    </>
  );
};

export const p3c4Shots: ShotMap = { P3S27: P3S26, P3S28: P3S27, P3S29: P3S28, P3S30: P3S29, P3S31: P3S30 };
