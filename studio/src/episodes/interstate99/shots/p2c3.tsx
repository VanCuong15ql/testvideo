import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p2c3 — READING RULES 1–3 (P2S14–P2S22).
// Design: Alternates between notebook inserts and quick imagined vignettes of each rule:
// Rule 1 (OPEN neon until 02:00), Rule 2 (3 water bottles + coin, eyes averted), Rule 3 (knock twice at stockroom).
// Depth: GasLot/GasStore/StockHall/Counter wood → props/characters → Tag rule chips & Dust/Snow.
// Keyframe budget: >=3 independent movers per shot (motivated camT, pose shifts, neon flicker, snow/dust, door/clock).

const {
  GasLot, GasStore, StockHall, Snow, Dust, Glow, NeonOpen,
  CALEB, RAINMAN, CAL_SEAT, camT, kf, easeOut, poseAt, faceAt, idle, Hero,
  CounterFace, CounterProps, Notebook, WaterBottles, Coin64, Tag,
} = K;

export const P2S18: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 1140], [len, 1180]]), kf(t, [[0, 360], [len, 340]]), kf(t, [[0, 1.55], [len, 1.78]]))}>
      <GasLot t={t + 540} id="h2s18" time="night" />
      <NeonOpen x={1180} y={318} w={380} flicker={0.9 + 0.1 * Math.sin(t * 0.4)} id="h2s18n" />
      <Snow t={t} n={85} o={0.8} wind={34} />
    </g>
    <Tag x={960} y={115} t={t - 6} text="RULE 1: KEEP THE OPEN SIGN LIT" w={440} />
  </>
);

export const P2S19: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.25, look: -0.2, armL: { a: 26, b: -38 }, armR: { a: 28, b: -40 } }) },
    { f: len, p: idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.3, look: -0.4, armL: { a: 32, b: -44 }, armR: { a: 24, b: -34 } }), ease: easeOut },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1340], [len, 1380]]), kf(t, [[0, 520], [len, 490]]), kf(t, [[0, 1.45], [len, 1.6]]))}>
        <GasStore t={t + 555} id="h2s19" dark={0.18} tubes={0.9} />
        <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0} />
        <CounterFace />
        <CounterProps t={t} dark={0} />
        <Glow x={1500} y={300} r={140} o={0.22 + 0.08 * Math.sin(t * 0.2)} />
      </g>
      <Tag x={960} y={115} t={t - 6} text="EXACTLY 02:00 AM" w={320} />
    </>
  );
};

export const P2S20: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, kf(t, [[0, 540], [len, 520]]), kf(t, [[0, 1.75], [len, 1.98]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#36291E" />
    <Notebook x={960} y={540} w={680} rot={-4} activeRule={1} t={t} />
    <Glow x={960} y={500} r={340} o={0.25} />
  </g>
);

export const P2S21: React.FC<ShotProps> = ({ t, len }) => {
  const rain = poseAt(t, [
    { f: 0, p: idle(1020, 795, 1.04, { yaw: 0.45, look: 0.2, armL: { a: 26, b: -32 }, armR: { a: 42, b: -36 } }) },
    { f: len, p: idle(1035, 795, 1.04, { yaw: 0.5, look: 0.3, armL: { a: 20, b: -24 }, armR: { a: 54, b: -28 } }), ease: easeOut },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1100], [len, 1140]]), 580, kf(t, [[0, 1.42], [len, 1.56]]))}>
        <GasStore t={t + 585} id="h2s21" dark={0.24} tubes={0.85} />
        <Hero look={RAINMAN} pose={{ ...rain, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0} />
        <CounterFace />
        <CounterProps t={t} dark={0.1} />
        <WaterBottles x={1150} y={672} s={1.0} />
        <Coin64 x={1230} y={668} r={14} t={t} />
      </g>
      <Tag x={960} y={115} t={t - 6} text="RULE 2: 3 WATERS + OLD COIN" w={520} />
    </>
  );
};

export const P2S22: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.02, { yaw: -0.35, look: -0.4, armL: { a: 18, b: -24 }, armR: { a: 24, b: -32 } }) },
    { f: len, p: idle(CAL_SEAT.x, 782, 1.02, { yaw: -0.55, look: -0.8, headTilt: -0.08, armL: { a: 22, b: -28 }, armR: { a: 28, b: -36 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1320], [len, 1340]]), 560, kf(t, [[0, 1.72], [len, 1.9]]))}>
      <GasStore t={t + 598} id="h2s22" dark={0.22} tubes={0.85} />
      <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'neutral'], [50, 'worried']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.1} />
    </g>
  );
};

export const P2S23: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, kf(t, [[0, 560], [len, 535]]), kf(t, [[0, 1.15], [len, 1.32]]))}>
      <StockHall t={t + 610} id="h2s23" dark={0.22} doorGlow={0.35} />
      <Dust t={t} seed={121} x0={700} y0={300} w={520} h={400} n={18} o={0.32} />
    </g>
    <Tag x={960} y={115} t={t - 6} text="RULE 3: STOCKROOM KNOCKS" w={440} />
  </>
);

export const P2S24: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(880, 740, 0.92, { yaw: 0.65, look: 0.5, armL: { a: 20, b: -24 }, armR: { a: 60, b: -40 } }) },
    { f: 35, p: idle(880, 740, 0.92, { yaw: 0.7, look: 0.55, armL: { a: 20, b: -24 }, armR: { a: 78, b: -22 } }), ease: easeOut },
    { f: len, p: idle(880, 740, 0.92, { yaw: 0.65, look: 0.5, armL: { a: 20, b: -24 }, armR: { a: 62, b: -38 } }) },
  ]);
  return (
    <g transform={camT(950, 560, kf(t, [[0, 1.55], [len, 1.72]]))}>
      <StockHall t={t + 622} id="h2s24" dark={0.25} doorGlow={0.4} />
      <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0} />
    </g>
  );
};

export const P2S25: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(920, 740, 0.9, { yaw: -0.6, look: -0.5, facing: -1, armL: { a: 20, b: -24 }, armR: { a: 22, b: -24 } }) },
    { f: len, p: idle(830, 745, 0.92, { yaw: -0.75, look: -0.7, facing: -1, armL: { a: 28, b: -30 }, armR: { a: 18, b: -20 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 900]]), 540, kf(t, [[0, 1.28], [len, 1.18]]))}>
      <StockHall t={t + 634} id="h2s25" dark={kf(t, [[0, 0.25], [len, 0.72]])} />
      <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'worried']]) }} rimId="rimL" shadow={0} />
    </g>
  );
};

export const p2c3Shots: ShotMap = { P2S14: P2S18, P2S15: P2S19, P2S16: P2S20, P2S17: P2S21, P2S18: P2S22, P2S19: P2S20, P2S20: P2S23, P2S21: P2S24, P2S22: P2S25 };
