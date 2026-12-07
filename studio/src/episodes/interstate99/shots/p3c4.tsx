import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p3c4 — SILENCE BEHIND DOOR, TRUST IN THE LEDGER, LIGHT FLICKERS AT 01:50 (P3S27–P3S31).
// Design: The stockroom falls eerily quiet; Caleb clings to the ledger back at the counter,
// then at 01:50 the overhead fluorescent tube begins flickering ominously.
// Depth: StockHall / GasStore → Caleb → CounterFace / CounterProps → Tag / Dust.
// Keyframe budget: >=3 independent movers per shot (pose shifts, camT zoom/pan, tube flicker, dust/steam).

const {
  GasStore, StockHall, LotThroughGlass, Dust, Glow, Tag,
  CALEB, CAL_SEAT, camT, kf, easeOut, poseAt, faceAt, idle, Hero,
  CounterFace, CounterProps, Notebook,
} = K;

export const P3S26: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(880, 740, 0.94, { yaw: 0.6, look: 0.5, armR: { a: 42, b: -38 } }) },
    { f: len, p: idle(880, 740, 0.94, { yaw: 0.5, look: 0.4, armR: { a: 16, b: -18 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(950, 540, kf(t, [[0, 1.65], [len, 1.48]]))}>
      <StockHall t={t + 1085} id="h3s26" dark={0.44} doorGlow={0} />
      <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'worried'], [60, 'neutral']]) }} rimId="rimR" shadow={0} />
    </g>
  );
};

export const P3S27: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 1.48], [len, 1.65]]))}>
    <StockHall t={t + 1098} id="h3s27" dark={0.48} doorGlow={0} />
    <Dust t={t} seed={181} x0={740} y0={340} w={440} h={380} n={18} o={0.28} />
  </g>
);

export const P3S28: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.04, { yaw: -0.2, look: -0.1, armL: { a: 30, b: -44 }, armR: { a: 32, b: -46 } }) },
    { f: len, p: idle(CAL_SEAT.x, 782, 1.04, { yaw: -0.18, look: 0, armL: { a: 34, b: -48 }, armR: { a: 36, b: -52 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(1340, 560, kf(t, [[0, 1.6], [len, 1.78]]))}>
      <GasStore t={t + 1110} id="h3s28" dark={0.32} tubes={0.82} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.18} />
    </g>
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
  return (
    <>
      <g transform={camT(kf(t, [[0, 1280], [len, 1220]]), kf(t, [[0, 540], [len, 470]]), kf(t, [[0, 1.25], [len, 1.15]]))}>
        <GasStore t={t + 1135} id="h3s30" dark={0.34} tubes={flick} out={<LotThroughGlass t={t} neon={0.9} />} />
        <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'neutral'], [105, 'worried']]) }} rimId="rimR" shadow={0} />
        <CounterFace />
        <CounterProps t={t} dark={0.2} />
      </g>
      <Tag x={960} y={115} t={t - 85} text="01:50 AM" w={280} />
    </>
  );
};

export const p3c4Shots: ShotMap = { P3S27: P3S26, P3S28: P3S27, P3S29: P3S28, P3S30: P3S29, P3S31: P3S30 };
