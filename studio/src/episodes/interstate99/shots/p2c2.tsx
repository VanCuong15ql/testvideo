import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p2c2 — OPENING THE LEDGER & CALEB CHUCKLING AT THE RULES (P2S9–P2S13).
// Design: Caleb pulls the leather notebook toward himself on the counter, inspects the neat
// blue-ink title "NIGHT SHIFT RULES – STATION 99", skims lines and laughs it off as a hazing prank.
// Depth: Counter wood surface / GasStore → Notebook / Caleb → CounterProps → Dust + Glow.
// Keyframe budget: >=3 independent movers per shot (pose shifts, camT push, notebook slide/rotate, coffee steam, dust).

const {
  GasStore, LotThroughGlass, Dust, Glow, FONT,
  CALEB, CAL_SEAT, camT, kf, easeOut, poseAt, faceAt, idle, Hero,
  CounterFace, CounterProps, Notebook,
} = K;

export const P2S11: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.25, look: -0.2, armL: { a: 42, b: -50 }, armR: { a: 34, b: -44 } }) },
    { f: len, p: idle(CAL_SEAT.x, 784, CAL_SEAT.s, { yaw: -0.3, look: -0.1, tilt: -0.06, armL: { a: 54, b: -64 }, armR: { a: 46, b: -58 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1340], [len, 1380]]), kf(t, [[0, 590], [len, 600]]), kf(t, [[0, 1.38], [len, 1.54]]))}>
      <GasStore t={t + 460} id="h2s11" dark={0.14} tubes={1} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0} />
    </g>
  );
};

export const P2S12: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 960], [len, 970]]), kf(t, [[0, 560], [len, 520]]), kf(t, [[0, 1.55], [len, 1.75]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#3B2D20" />
    <rect x={160} y={180} width={1600} height={760} rx={18} fill="#5C4632" stroke="#0D0A14" strokeWidth={6} />
    <Glow x={820} y={400} r={440} o={0.28} />
    <Notebook x={960} y={540} w={680} rot={kf(t, [[0, -6], [len, -3]])} t={t} />
    <Dust t={t} seed={101} x0={420} y0={260} w={1100} h={560} n={18} o={0.22} />
  </g>
);

export const P2S13: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, kf(t, [[0, 440], [len, 420]]), kf(t, [[0, 1.95], [len, 2.25]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#3B2D20" />
    <Notebook x={960} y={540} w={720} rot={-2} t={t} />
    <Glow x={960} y={410} r={340} o={0.26} />
  </g>
);

export const P2S14: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 430, kf(t, [[0, 2.1], [len, 2.35]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#34281D" />
    <rect x={360} y={240} width={1200} height={580} rx={12} fill="#E8DCC0" stroke="#0D0A14" strokeWidth={6} />
    <text x={960} y={420} textAnchor="middle" fontFamily={FONT.hand} fontSize={44} fontWeight={700} fill="#2B4A7A">
      NIGHT SHIFT RULES
    </text>
    <text x={960} y={492} textAnchor="middle" fontFamily={FONT.hand} fontSize={52} fontWeight={700} fill="#2B4A7A">
      STATION 99
    </text>
    <line x1={620} y1={520} x2={1300} y2={520} stroke="#2B4A7A" strokeWidth={4} />
    <Glow x={960} y={450} r={380} o={0.25} />
  </g>
);

export const P2S15: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.05, { yaw: -0.22, look: -0.1, headTilt: -0.05, armL: { a: 28, b: -38 }, armR: { a: 32, b: -44 } }) },
    { f: len, p: idle(CAL_SEAT.x, 782, 1.05, { yaw: -0.18, look: 0.1, headTilt: 0.04, armL: { a: 24, b: -34 }, armR: { a: 36, b: -48 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1340], [len, 1355]]), 560, kf(t, [[0, 1.75], [len, 1.88]]))}>
      <GasStore t={t + 500} id="h2s15" dark={0.14} tubes={1} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0} />
    </g>
  );
};

export const P2S16: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.08, { yaw: -0.15, look: 0, armL: { a: 20, b: -28 }, armR: { a: 24, b: -34 } }) },
    { f: 35, p: idle(CAL_SEAT.x, 778, 1.08, { yaw: -0.1, look: 0.15, headTilt: 0.08, armL: { a: 28, b: -38 }, armR: { a: 32, b: -46 } }), ease: easeOut },
    { f: len, p: idle(CAL_SEAT.x, 780, 1.08, { yaw: -0.12, look: 0.1, headTilt: 0.05, armL: { a: 24, b: -34 }, armR: { a: 28, b: -40 } }) },
  ]);
  return (
    <g transform={camT(1345, kf(t, [[0, 560], [len, 548]]), kf(t, [[0, 1.95], [len, 2.12]]))}>
      <GasStore t={t + 512} id="h2s16" dark={0.12} tubes={1} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'smug'], [32, 'happy']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0} />
    </g>
  );
};

export const P2S17: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.25, look: -0.1, armL: { a: 24, b: -34 }, armR: { a: 28, b: -38 } }) },
    { f: len, p: idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.2, look: 0.2, armL: { a: 30, b: -42 }, armR: { a: 34, b: -46 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1280], [len, 1240]]), 560, kf(t, [[0, 1.4], [len, 1.52]]))}>
      <GasStore t={t + 524} id="h2s17" dark={0.14} tubes={1} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'smug']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0} />
      <Dust t={t} seed={111} x0={780} y0={360} w={900} h={340} n={18} o={0.26} />
    </g>
  );
};

export const p2c2Shots: ShotMap = { P2S9: P2S11, P2S10: P2S12, P2S11: P2S14, P2S12: P2S16, P2S13: P2S17 };
