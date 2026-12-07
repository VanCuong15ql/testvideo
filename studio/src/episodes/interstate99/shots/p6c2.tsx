import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p6c2 — ANOMALY 2: -15°C WITH ZERO BREATH MIST (P6S11–P6S16).
// Design: Macro close-ups on "Maya" screaming at the glass in -15°C snow — completely clear air
// in front of her mouth, no condensation. Caleb realizes it does not breathe and has no body heat.
// FAKE-3D: Maya macro shots get bg .85 / charZ char / fg 1.4 planes; store beats StoreStack.
// Keyframe budget: >=3 independent movers per shot (cam moves, snow crystals, frost shimmer, Caleb pose).

const {
  CALEB, MAYA, camT, kf, poseAt, faceAt, idle, Hero, Tag, FocusRings, Snow, Glow, DreadPulse,
  StoreStack, DG, charZ, feetY,
} = K;

/** Macro Maya vignette: dark snow bg plane, char at auto depth, near-frost fg plane. */
const MayaMacro: React.FC<{ t: number; cam: { cx: number; cy: number; s: number }; pose: K.Pose; frost?: boolean }> = ({ t, cam, pose, frost }) => {
  const z = charZ(feetY(pose));
  return (
    <>
      <DG cam={cam} z={0.85}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#0F1426" />
        <Snow t={t * 0.5} n={60} o={0.55} wind={20} />
        <Glow x={960} y={480} r={300} o={0.24} kind="cool" />
      </DG>
      <DG cam={cam} z={z}>
        <Hero look={MAYA} pose={pose} rimId="rimL" shadow={0} />
        {frost ? <circle cx={960} cy={468} r={42} fill="none" stroke="#8FD3FF" strokeWidth={3} strokeDasharray="8 6" opacity={0.6 + 0.25 * Math.sin(t * 0.25)} /> : null}
      </DG>
      <DG cam={cam} z={1.4}>
        {/* frost crystals creeping in from the frame edges */}
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={120 + i * 560 + Math.sin(i * 2.4) * 60} cy={160 + (i % 2) * 760} r={4 + (i % 2) * 3} fill="#DCEEFF" opacity={0.35 + 0.2 * Math.sin(t * 0.2 + i * 2)} />
        ))}
      </DG>
    </>
  );
};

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

export const P6S12: React.FC<ShotProps> = ({ t, len }) => {
  const maya = { ...idle(960, 780, 1.34, { yaw: 0.05, look: 0, armL: { a: 74, b: -14 }, armR: { a: 74, b: -14 } }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 960, cy: kf(t, [[0, 500], [len, 455]]), s: kf(t, [[0, 2.2], [len, 2.75]]) };
  return <MayaMacro t={t} cam={cam} pose={maya} />;
};

export const P6S13: React.FC<ShotProps> = ({ t, len }) => {
  const maya = { ...idle(960, 780, 1.34, { yaw: 0.05, look: 0 }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 960, cy: 445, s: kf(t, [[0, 2.75], [len, 3.15]]) };
  return (
    <>
      <MayaMacro t={t} cam={cam} pose={maya} frost />
      <DreadPulse t={t} o={0.2} />
    </>
  );
};

export const P6S14: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = { ...idle(1200, 780, 1.12, { yaw: -0.35, look: -0.8, expr: 'shock' }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1200, cy: 520, s: kf(t, [[0, 1.95], [len, 2.15]]) };
  return (
    <StoreStack t={t + 2060} cam={cam} id="h6s14" dark={0.86} tubes={0} neon={0}
      out={<K.LotThroughGlass t={t} truck neon={0} dark={0.5} figure="maya" />}
      unlockGlow={0.6}
      chars={<Hero look={CALEB} pose={caleb} rimId="rimL" shadow={0} />}
      charFeet={[feetY(caleb)]} />
  );
};

export const P6S15: React.FC<ShotProps> = ({ t, len }) => {
  const maya = { ...idle(960, 780, 1.24, { yaw: 0.08, look: 0 }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 960, cy: 500, s: kf(t, [[0, 1.75], [len, 1.95]]) };
  const z = charZ(feetY(maya));
  return (
    <>
      <MayaMacro t={t} cam={cam} pose={maya} frost />
      <DG cam={cam} z={z}>
        <FocusRings x={960} y={460} t={t - 12} r0={22} />
      </DG>
      <DreadPulse t={t} o={0.24} />
    </>
  );
};

export const P6S16: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: 960, cy: 520, s: kf(t, [[0, 1.55], [len, 1.72]]) };
  const zm = charZ(feetY(idle(740, 780, 0.98)));
  const zc = charZ(feetY(idle(1180, 780, 0.98)));
  return (
    <>
      <DG cam={cam} z={0.85}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#141020" />
        <Glow x={740} y={480} r={280} o={0.25} kind="red" />
        <Glow x={1180} y={480} r={280} o={0.22} kind="cool" />
      </DG>
      <DG cam={cam} z={zm}>
        <Hero look={MAYA} pose={idle(740, 780, 0.98, { yaw: 0.35, look: 0.4, expr: 'smug' })} rimId="rimRed" shadow={0} />
      </DG>
      <DG cam={cam} z={zc}>
        <Hero look={CALEB} pose={idle(1180, 780, 0.98, { yaw: -0.35, look: -0.4, expr: 'shock' })} rimId="rimL" shadow={0} />
      </DG>
    </>
  );
};

export const P6S17: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = { ...idle(1200, 785, 1.04, { yaw: -0.4, look: -0.7, expr: 'shock', armL: { a: 40, b: -34 } }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1160, cy: 540, s: kf(t, [[0, 1.6], [len, 1.78]]) };
  return (
    <StoreStack t={t + 2090} cam={cam} id="h6s17" dark={0.88} tubes={0} neon={0}
      out={<K.LotThroughGlass t={t} truck neon={0} dark={0.5} figure="maya" />}
      unlockGlow={0.8}
      chars={<Hero look={CALEB} pose={caleb} rimId="rimRed" shadow={0} />}
      charFeet={[feetY(caleb)]} />
  );
};

export const p6c2Shots: ShotMap = { P6S11: P6S11, P6S12: P6S12, P6S13: P6S13, P6S14: P6S14, P6S15: P6S16, P6S16: P6S17 };
