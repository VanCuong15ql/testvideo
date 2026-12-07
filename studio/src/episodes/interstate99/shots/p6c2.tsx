import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p6c2 — ANOMALY 2: -15°C WITH ZERO BREATH MIST (P6S11–P6S16).
// Design: Macro close-ups on "Maya" screaming at the glass in -15°C snow — completely clear air
// in front of her mouth, no condensation. Caleb realizes it does not breathe and has no body heat.
// Depth: Freezing snow exterior → Maya macro face + frost corners → Tag (-15°C) / Caleb realization → DreadPulse.
// Keyframe budget: >=3 independent movers per shot (camT macro push, snow crystals, frost shimmer, Caleb pose).

const {
  GasStore, LotThroughGlass, Snow, Glow, Tag, FocusRings,
  CALEB, MAYA, camT, kf, easeOut, poseAt, faceAt, idle, Hero, CounterFace, CounterProps, DreadPulse,
} = K;

export const P6S11: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 540, kf(t, [[0, 1.35], [len, 1.55]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0F1426" />
      <Snow t={t * 0.6} n={90} o={0.7} wind={28} />
      <Glow x={960} y={500} r={340} o={0.24} kind="cool" />
    </g>
    <Tag x={960} y={115} t={t - 8} text="-15°C · NO BREATH VISIBLE" w={460} />
  </>
);

export const P6S12: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, kf(t, [[0, 500], [len, 455]]), kf(t, [[0, 2.2], [len, 2.75]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#101426" />
    <Snow t={t * 0.4} n={50} o={0.45} wind={14} />
    <Glow x={960} y={440} r={280} o={0.25} kind="cool" />
    <Hero look={MAYA} pose={{ ...idle(960, 780, 1.34, { yaw: 0.05, look: 0, armL: { a: 74, b: -14 }, armR: { a: 74, b: -14 } }), ...faceAt(t, [[0, 'shock']]) }} rimId="rimL" shadow={0} />
  </g>
);

export const P6S13: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 445, kf(t, [[0, 2.75], [len, 3.15]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0E1222" />
      <Glow x={960} y={440} r={260} o={0.22} kind="cool" />
      <Hero look={MAYA} pose={{ ...idle(960, 780, 1.34, { yaw: 0.05, look: 0 }), ...faceAt(t, [[0, 'shock']]) }} rimId="rimL" shadow={0} />
      {/* empty circle highlight around cold air in front of mouth */}
      <circle cx={960} cy={468} r={42} fill="none" stroke="#8FD3FF" strokeWidth={3} strokeDasharray="8 6" opacity={0.6 + 0.25 * Math.sin(t * 0.25)} />
    </g>
    <DreadPulse t={t} o={0.2} />
  </>
);

export const P6S14: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = idle(1200, 780, 1.12, { yaw: -0.35, look: -0.8, expr: 'shock' });
  return (
    <g transform={camT(1200, 520, kf(t, [[0, 1.95], [len, 2.15]]))}>
      <GasStore t={t + 2060} id="h6s14" dark={0.86} tubes={0} neon={0} out={<LotThroughGlass t={t} truck neon={0} dark={0.5} figure="maya" />} />
      <Hero look={CALEB} pose={caleb} rimId="rimL" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.4} unlockGlow={0.6} />
    </g>
  );
};

export const P6S15: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 500, kf(t, [[0, 1.75], [len, 1.95]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#101426" />
      <Glow x={960} y={480} r={340} o={0.22} kind="cool" />
      <Hero look={MAYA} pose={{ ...idle(960, 780, 1.24, { yaw: 0.08, look: 0 }), ...faceAt(t, [[0, 'shock']]) }} rimId="rimL" shadow={0} />
      <FocusRings x={960} y={460} t={t - 12} r0={22} />
    </g>
    <DreadPulse t={t} o={0.24} />
  </>
);

export const P6S16: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 520, kf(t, [[0, 1.55], [len, 1.72]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#141020" />
    <Glow x={740} y={480} r={280} o={0.25} kind="red" />
    <Glow x={1180} y={480} r={280} o={0.22} kind="cool" />
    <Hero look={MAYA} pose={idle(740, 780, 0.98, { yaw: 0.35, look: 0.4, expr: 'smug' })} rimId="rimRed" shadow={0} />
    <Hero look={CALEB} pose={idle(1180, 780, 0.98, { yaw: -0.35, look: -0.4, expr: 'shock' })} rimId="rimL" shadow={0} />
  </g>
);

export const P6S17: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(1160, 540, kf(t, [[0, 1.6], [len, 1.78]]))}>
    <GasStore t={t + 2090} id="h6s17" dark={0.88} tubes={0} neon={0} out={<LotThroughGlass t={t} truck neon={0} dark={0.5} figure="maya" />} />
    <Hero look={CALEB} pose={idle(1200, 785, 1.04, { yaw: -0.4, look: -0.7, expr: 'shock', armL: { a: 40, b: -34 } })} rimId="rimRed" shadow={0} />
    <CounterFace />
    <CounterProps t={t} dark={0.45} unlockGlow={0.8} />
  </g>
);

export const p6c2Shots: ShotMap = { P6S11: P6S11, P6S12: P6S12, P6S13: P6S13, P6S14: P6S14, P6S15: P6S16, P6S16: P6S17 };
