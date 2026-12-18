import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p4c2 — TOP-DOWN COMPARISON & REVELATION OF DOCTORED INK (P4S11–P4S18, 460.33–494.50 s).
// Design: Harsh phone flashlight rakes obliquely across the open ledger and torn original page,
// exposing the glossy chemical erasure over Rules 1 and 4 while Caleb freezes in horror.
// Depth: Dark wood counter → Notebook + TornPage → Flashlight sweep / Dust → Caleb reaction / DreadPulse.
// Keyframe budget: >=3 independent movers per shot (motivated camT, flashlight beam sweep, gloss shimmer, pose shock).

const {
  GasStore, LotThroughGlass, Dust, Glow,
  CALEB, CAL_SEAT, camT, kf, easeOut, poseAt, faceAt, idle, Hero,
  CounterFace, CounterProps, Notebook, TornPage, DreadPulse,
} = K;

export const P4S11: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1020], [len, 940]]), 540, kf(t, [[0, 1.48], [len, 1.65]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#261D16" />
    <Notebook x={760} y={540} w={480} rot={-4} gloss={[0, 3]} t={t} />
    <TornPage x={1180} y={545} w={380} rot={5} t={t} />
    <polygon points="1480,320 620,440 660,680 1480,460" fill="#F4F8FF" opacity={0.18} style={{ mixBlendMode: 'screen' }} />
    <Glow x={880} y={540} r={340} o={0.34} kind="cool" />
  </g>
);

export const P4S12: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1100], [len, 820]]), 540, kf(t, [[0, 1.62], [len, 1.56]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#221A14" />
    <Notebook x={740} y={540} w={500} rot={-3} gloss={[0, 3]} t={t} />
    <TornPage x={1180} y={545} w={390} rot={4} t={t} />
    <Glow x={kf(t, [[0, 1180], [len, 740]], easeOut)} y={540} r={300} o={0.36} kind="cool" />
  </g>
);

export const P4S13: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.06, { yaw: -0.25, look: -0.2, armL: { a: 34, b: -44 }, armR: { a: 40, b: -54 } }) },
    { f: 30, p: idle(CAL_SEAT.x, 774, 1.06, { yaw: -0.2, look: -0.1, tilt: 0.06, armL: { a: 28, b: -38 }, armR: { a: 38, b: -50 } }), ease: easeOut },
    { f: len, p: idle(CAL_SEAT.x, 774, 1.06, { yaw: -0.2, look: -0.1, tilt: 0.06, armL: { a: 28, b: -38 }, armR: { a: 38, b: -50 } }) },
  ]);
  return (
    <>
      <g transform={camT(1340, 560, kf(t, [[0, 1.75], [len, 1.98]]))}>
        <GasStore t={t + 1260} id="h4s13" dark={0.76} tubes={0} out={<LotThroughGlass t={t} neon={0.85} />} />
        <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'worried'], [24, 'shock']]) }} rimId="rimL" shadow={0} />
        <CounterFace />
        <CounterProps t={t} dark={0.45} />
        <Glow x={1280} y={620} r={220} o={0.35} kind="cool" />
      </g>
      <DreadPulse t={t} o={0.22} />
    </>
  );
};

export const P4S14: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 1.75], [len, 2.02]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#1E1712" />
    <Notebook x={960} y={540} w={680} rot={-3} gloss={[0, 3]} t={t} />
    <polygon points="1500,320 620,440 620,660 1500,520" fill="#F8FBFF" opacity={0.22} style={{ mixBlendMode: 'screen' }} />
    <Glow x={960} y={540} r={340} o={0.34} kind="cool" />
  </g>
);

export const P4S15: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, kf(t, [[0, 480], [len, 600]]), kf(t, [[0, 1.95], [len, 2.15]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#1E1712" />
    <Notebook x={960} y={540} w={720} rot={-2} gloss={[0, 3]} activeRule={0} t={t} />
    <Glow x={960} y={460} r={240} o={0.34} kind="cool" />
  </g>
);

export const P4S16: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 595, kf(t, [[0, 2.15], [len, 2.4]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#1A1410" />
    <Notebook x={960} y={540} w={740} rot={-2} gloss={[0, 3]} activeRule={3} t={t} />
    <Glow x={960} y={595} r={220} o={0.38} kind="cool" />
  </g>
);

export const P4S17: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 920], [len, 980]]), 560, kf(t, [[0, 1.85], [len, 2.02]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#181210" />
      <Notebook x={960} y={540} w={700} rot={-3} gloss={[0, 3]} dark={0.2} t={t} />
      {/* faint ghost of chemical erasure */}
      <ellipse cx={960} cy={580} rx={260} ry={44} fill="#CFE8FF" opacity={0.24 + 0.1 * Math.sin(t * 0.25)} />
      <Dust t={t} seed={221} x0={620} y0={320} w={680} h={420} n={16} o={0.25} />
    </g>
    <DreadPulse t={t} o={0.18} />
  </>
);

export const P4S18: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 540, kf(t, [[0, 1.68], [len, 1.85]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#1B1412" />
      <Notebook x={760} y={540} w={480} rot={-5} gloss={[0, 3]} t={t} />
      <TornPage x={1180} y={545} w={400} rot={4} t={t} />
      <Glow x={960} y={540} r={340} o={0.28} kind="red" />
    </g>
    <DreadPulse t={t} o={0.24} />
  </>
);

export const p4c2Shots: ShotMap = { P4S11, P4S12, P4S13, P4S14, P4S15, P4S16, P4S17, P4S18 };
