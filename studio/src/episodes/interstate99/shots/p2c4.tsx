import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p2c4 — READING RULES 4 & 5 + DOOR CHIME INTERRUPTS (P2S23–P2S30).
// Design: Rule 4 (doctored 2:17 truck / "open back door?" instruction) + Rule 5 (no landline after 1 AM).
// Caleb frowns over the absurdity of Rule 4 until the front shop bell rings.
// Depth: Notebook / GasLot / StockHall / GasStore → BlackTruck / Caleb → CounterFace / Props → Tag + Dust.
// Keyframe budget: >=3 independent movers per shot (pose shifts, camT zoom/pan, snow/dust, ink sheen, clock/door).

const {
  GasLot, GasStore, StockHall, LotThroughGlass, BlackTruck, Snow, Dust, Glow,
  CALEB, CAL_SEAT, camT, kf, easeOut, poseAt, faceAt, idle, Hero,
  CounterFace, CounterProps, Notebook, Tag, DreadPulse,
} = K;

export const P2S26: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, kf(t, [[0, 560], [len, 600]]), kf(t, [[0, 1.75], [len, 2.02]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#34281D" />
      <Notebook x={960} y={540} w={680} rot={-3} gloss={[3]} activeRule={3} t={t} />
      <Glow x={960} y={590} r={300} o={0.22} kind="red" />
    </g>
    <Tag x={960} y={115} t={t - 8} text="RULE 4: 02:17 AM" w={420} />
  </>
);

export const P2S27: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1020], [len, 1080]]), 630, kf(t, [[0, 1.22], [len, 1.36]]))}>
    <GasLot t={t + 650} id="h2s27" time="night" dark={0.3} />
    <BlackTruck x={1120} y={840} s={0.92} lights={1} id="h2s27tk" />
    <Snow t={t} n={90} o={0.82} wind={38} />
  </g>
);

export const P2S28: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 540, kf(t, [[0, 1.25], [len, 1.42]]))}>
      <StockHall t={t + 662} id="h2s28" dark={0.3} ajar />
      <Snow t={t} n={45} o={0.65} wind={50} x0={780} y0={380} w={300} h={340} />
      <Dust t={t} seed={131} x0={680} y0={320} w={560} h={400} n={20} o={0.3} />
    </g>
    <DreadPulse t={t} o={0.16} />
  </>
);

export const P2S29: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 1560], [len, 1680]]), kf(t, [[0, 500], [len, 580]]), kf(t, [[0, 1.75], [len, 1.98]]))}>
      <GasStore t={t + 675} id="h2s29" dark={0.24} tubes={0.85} />
      <CounterFace />
      <CounterProps t={t} dark={0.1} />
      <Glow x={1760} y={620} r={180} o={0.24 + 0.08 * Math.sin(t * 0.25)} kind="red" />
    </g>
    <Tag x={960} y={115} t={t - 6} text="RULE 5: NO CALLS AFTER 1 AM" w={540} />
  </>
);

export const P2S30: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(1650, 775, 1.0, { yaw: 0.4, look: 0.4, armL: { a: 18, b: -20 }, armR: { a: 16, b: -18 } }) },
    { f: len, p: idle(1650, 775, 1.0, { yaw: 0.45, look: 0.5, armL: { a: 28, b: -34 }, armR: { a: 22, b: -26 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(1680, 560, kf(t, [[0, 1.78], [len, 1.94]]))}>
      <GasStore t={t + 688} id="h2s30" dark={0.32} tubes={0.7} />
      <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.2} />
    </g>
  );
};

export const P2S31: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.08, { yaw: -0.18, look: -0.1, headTilt: -0.06, armL: { a: 28, b: -40 }, armR: { a: 30, b: -44 } }) },
    { f: len, p: idle(CAL_SEAT.x, 782, 1.08, { yaw: -0.22, look: -0.15, headTilt: -0.1, armL: { a: 34, b: -48 }, armR: { a: 36, b: -50 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(1340, 550, kf(t, [[0, 1.92], [len, 2.08]]))}>
      <GasStore t={t + 700} id="h2s31" dark={0.2} tubes={0.9} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.08} />
    </g>
  );
};

export const P2S32: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, kf(t, [[0, 540], [len, 520]]), kf(t, [[0, 1.2], [len, 1.35]]))}>
    <StockHall t={t + 712} id="h2s32" dark={0.34} ajar />
    <Snow t={t * 1.4} n={75} o={0.85} wind={65} x0={760} y0={360} w={360} h={360} />
  </g>
);

export const P2S33: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.04, { yaw: -0.22, look: -0.1, headTilt: -0.08, armL: { a: 26, b: -36 }, armR: { a: 34, b: -48 } }) },
    { f: len, p: idle(CAL_SEAT.x, 782, 1.04, { yaw: -0.25, look: -0.2, headTilt: -0.12, armL: { a: 30, b: -42 }, armR: { a: 38, b: -54 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1340], [len, 1320]]), 560, kf(t, [[0, 1.68], [len, 1.82]]))}>
      <GasStore t={t + 725} id="h2s33" dark={0.22} tubes={0.9} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.1} />
    </g>
  );
};

export const P2S34: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.25, look: -0.2, armL: { a: 24, b: -34 }, armR: { a: 26, b: -36 } }) },
    { f: 30, p: idle(CAL_SEAT.x, 770, CAL_SEAT.s, { yaw: -0.45, look: -0.8, armL: { a: 16, b: -18 }, armR: { a: 18, b: -20 } }), ease: easeOut },
    { f: len, p: idle(CAL_SEAT.x, 770, CAL_SEAT.s, { yaw: -0.5, look: -0.85, armL: { a: 18, b: -20 }, armR: { a: 20, b: -22 } }) },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1280], [len, 1200]]), 520, kf(t, [[0, 1.45], [len, 1.32]]))}>
      <GasStore t={t + 738} id="h2s34" dark={0.2} tubes={0.9} out={<LotThroughGlass t={t} neon={0.9} figure="rainman" />} />
      <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [24, 'shock']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.1} />
      {/* shop bell swinging above door */}
      <g transform={`translate(1240 325) rotate(${Math.sin(t * 0.5) * 14})`}>
        <circle cx={0} cy={14} r={10} fill="#E9C46A" stroke="#0D0A14" strokeWidth={3} />
      </g>
    </g>
  );
};

export const p2c4Shots: ShotMap = { P2S23: P2S26, P2S24: P2S27, P2S25: P2S28, P2S26: P2S29, P2S27: P2S30, P2S28: P2S31, P2S29: P2S32, P2S30: P2S34 };
