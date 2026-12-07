import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p3c2 — UNTOUCHED SNOW & DEAD COMMUNICATIONS (P3S10–P3S19).
// Design: Caleb gazes out the storefront glass onto spotless snow — no footprints, no tire marks —
// then the landline snaps dead and his smartphone loses all signal. "The rulebook is real."
// Depth: GasLot snow field / GasStore → Caleb / PhoneSignal → CounterFace / CounterProps → DreadPulse + Dust.
// Keyframe budget: >=3 independent movers per shot (pose keys, motivated camT, snow/dust, phone blink, neon flicker).

const {
  GasLot, GasStore, LotThroughGlass, Snow, Dust, Glow, Foreground,
  CALEB, CAL_SEAT, camT, kf, easeOut, poseAt, faceAt, idle, Hero,
  CounterFace, CounterProps, PhoneSignal, DreadPulse,
} = K;

export const P3S9: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.04, { yaw: -0.3, look: -0.4, armL: { a: 28, b: -40 }, armR: { a: 24, b: -34 } }) },
    { f: len, p: idle(CAL_SEAT.x, 772, 1.04, { yaw: -0.5, look: -0.85, armL: { a: 18, b: -20 }, armR: { a: 18, b: -22 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1280], [len, 1180]]), 540, kf(t, [[0, 1.55], [len, 1.42]]))}>
      <GasStore t={t + 850} id="h3s9" dark={0.28} tubes={0.85} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [50, 'shock']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.14} />
    </g>
  );
};

export const P3S10: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 960], [len, 900]]), kf(t, [[0, 720], [len, 700]]), kf(t, [[0, 1.25], [len, 1.42]]))}>
    <GasLot t={t + 864} id="h3s10" time="night" dark={0.22} />
    <Snow t={t} n={95} o={0.82} wind={34} />
  </g>
);

export const P3S11: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 820], [len, 1100]]), 760, kf(t, [[0, 1.38], [len, 1.32]]))}>
    <GasLot t={t + 878} id="h3s11" time="night" dark={0.3} />
    <Snow t={t * 1.1} n={105} o={0.85} wind={42} />
  </g>
);

export const P3S12: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1020], [len, 960]]), 540, kf(t, [[0, 1.12], [len, 1.04]]))}>
    <GasLot t={t + 892} id="h3s12" time="night" dark={0.38} />
    <Snow t={t * 1.2} n={115} o={0.88} wind={46} />
  </g>
);

export const P3S13: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = idle(CAL_SEAT.x, 782, 1.06, { yaw: -0.45, look: -0.8, expr: 'shock', armL: { a: 14, b: -16 }, armR: { a: 16, b: -18 } });
  return (
    <g transform={camT(1340, 560, kf(t, [[0, 1.72], [len, 1.92]]))}>
      <GasStore t={t + 908} id="h3s13" dark={0.34} tubes={0.75} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={CALEB} pose={caleb} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.2} />
    </g>
  );
};

export const P3S14: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1660], [len, 1740]]), kf(t, [[0, 590], [len, 620]]), kf(t, [[0, 1.85], [len, 2.25]]))}>
    <GasStore t={t + 920} id="h3s14" dark={0.38} tubes={0.65} out={<LotThroughGlass t={t} neon={0.8} />} />
    <CounterFace />
    <CounterProps t={t} dark={0.25} />
    <Glow x={1760} y={625} r={150} o={0.22 + 0.1 * Math.sin(t * 0.4)} kind="red" />
  </g>
);

export const P3S15: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 1.45], [len, 1.65]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#141422" />
    <Glow x={960} y={540} r={320} o={0.24} kind="red" />
    <PhoneSignal x={960} y={540} s={1.55} t={t} bars={0} />
    <Dust t={t} seed={151} x0={620} y0={280} w={700} h={520} n={16} o={0.2} />
  </g>
);

export const P3S16: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 920], [len, 980]]), 540, kf(t, [[0, 1.05], [len, 1.18]]))}>
    <GasLot t={t + 945} id="h3s16" time="night" dark={0.42} />
    <Snow t={t * 1.4} n={135} o={0.95} wind={62} />
  </g>
);

export const P3S17: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.04, { yaw: -0.3, look: -0.5, armL: { a: 28, b: -38 }, armR: { a: 24, b: -34 } }) },
    { f: len, p: idle(CAL_SEAT.x, 782, 1.04, { yaw: -0.25, look: -0.2, armL: { a: 36, b: -50 }, armR: { a: 32, b: -44 } }), ease: easeOut },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1340], [len, 1380]]), 580, kf(t, [[0, 1.6], [len, 1.78]]))}>
        <GasStore t={t + 960} id="h3s17" dark={0.36} tubes={0.7} out={<LotThroughGlass t={t} neon={0.9} />} />
        <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'shock'], [60, 'worried']]) }} rimId="rimRed" shadow={0} />
        <CounterFace />
        <CounterProps t={t} dark={0.22} />
      </g>
      <DreadPulse t={t} o={0.18} />
    </>
  );
};

export const p3c2Shots: ShotMap = { P3S10: P3S9, P3S11: P3S10, P3S12: P3S11, P3S13: P3S10, P3S14: P3S12, P3S15: P3S13, P3S16: P3S14, P3S17: P3S15, P3S18: P3S16, P3S19: P3S17 };
