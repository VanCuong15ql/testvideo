import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p6c3 — MAIN BREAKER SLAMMED, TOTAL BLACKOUT & ENTITY REVEAL (P6S17–P6S29).
// Design: Caleb pulls his hand back, slams the main breaker off into total blackout, and crouches
// silent behind the counter. Outside, Maya's face distorts into the Entity with blank white eyes,
// ear-to-ear grin, black claws scraping the glass: "Next time… you won't have a notebook, Caleb."
// Depth: GasStore (blackout) / exterior night → Entity + BlankEyes + GlassClaws / Caleb → CounterFace → Say + DreadPulse.
// Keyframe budget: >=3 independent movers per shot (pose slam/crouch, camT Dutch/push, claw scrape, Say bubble, blackout).

const {
  GasStore, LotThroughGlass, Glow, Dust,
  CALEB, ENTITY, camT, kf, easeOut, clamp, shake,
  poseAt, walkPose, faceAt, idle, Hero, Say, scr, headTop,
  CounterFace, CounterProps, GlassClaws, BlankEyes, DreadPulse, Tag,
} = K;

export const P6S18: React.FC<ShotProps> = ({ t, len }) => {
  const sh = shake(t, 64, 10, 12);
  const caleb = poseAt(t, [
    { f: 0, p: idle(1280, 790, 0.96, { yaw: 0.65, look: 0.5, armR: { a: 68, b: -24 } }) },
    { f: 64, p: idle(1480, 790, 0.96, { yaw: 0.55, look: 0.4, armR: { a: 76, b: -16 } }), ease: easeOut },
    { f: len, p: idle(1490, 795, 0.96, { yaw: 0.5, look: 0.3, armR: { a: 18, b: -22 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1340], [len, 1500]]) + sh.x, 540 + sh.y, kf(t, [[0, 1.38], [len, 1.58]]))}>
      <GasStore t={t + 2110} id="h6s18" dark={t > 64 ? 0.98 : 0.85} tubes={0} neon={0} />
      <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'shock']]) }} rimId="rimRed" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={t > 64 ? 0.98 : 0.4} />
    </g>
  );
};

export const P6S19: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 1.1], [len, 1.02]]))}>
    <GasStore t={t + 2124} id="h6s19" dark={0.99} tubes={0} neon={0} out={<LotThroughGlass t={t} neon={0} dark={0.92} />} />
    <CounterFace />
    <CounterProps t={t} dark={0.98} />
    <rect x={-400} y={-400} width={2800} height={1900} fill="#080710" opacity={kf(t, [[0, 0.25], [len, 0.72]])} />
  </g>
);

export const P6S20: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1380, 825, 0.95, { yaw: -0.45, look: -0.7, squash: 0.2 }) },
    { f: len, p: idle(1380, 860, 0.95, { yaw: -0.5, look: -0.8, squash: 0.36, armL: { a: 54, b: -82 }, armR: { a: 52, b: -80 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(1360, 620, kf(t, [[0, 1.48], [len, 1.68]]))}>
      <GasStore t={t + 2138} id="h6s20" dark={0.98} tubes={0} neon={0} />
      <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'worried']]) }} rimId="rimL" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.98} />
    </g>
  );
};

export const P6S21: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = idle(1380, 862, 0.98, { yaw: -0.5, look: -0.85, squash: 0.36, expr: 'worried', blink: 0.7, armL: { a: 56, b: -86 }, armR: { a: 54, b: -84 } });
  return (
    <g transform={camT(kf(t, [[0, 1340], [len, 1180]]), 580, kf(t, [[0, 1.65], [len, 1.45]]))}>
      <GasStore t={t + 2152} id="h6s21" dark={0.97} tubes={0} neon={0} out={<LotThroughGlass t={t} truck neon={0} dark={0.75} figure="maya" />} />
      <Hero look={CALEB} pose={caleb} rimId="rimL" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.96} />
    </g>
  );
};

export const P6S22: React.FC<ShotProps> = ({ t, len }) => {
  const ent = poseAt(t, [
    { f: 0, p: idle(960, 780, 1.24, { yaw: 0.04, look: 0, headTilt: -0.05 }) },
    { f: len, p: idle(960, 780, 1.28, { yaw: 0.02, look: 0, headTilt: 0.14 }), ease: easeOut },
  ]);
  return (
    <>
      <g transform={camT(960, 480, kf(t, [[0, 1.85], [len, 2.15]]))}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#0A0E1C" />
        <Glow x={960} y={440} r={320} o={0.22} kind="cool" />
        <Hero look={ENTITY} pose={{ ...ent, ...faceAt(t, [[0, 'shock'], [60, 'smug']]) }} rimId="rimL" shadow={0} />
      </g>
      <DreadPulse t={t} o={0.25} />
    </>
  );
};

export const P6S23: React.FC<ShotProps> = ({ t, len }) => {
  const sh = shake(t, 40, 8, 18);
  const ent = idle(960, 780, 1.32, { yaw: 0, look: 0, headTilt: 0.12, expr: 'smug', armL: { a: 78, b: -16 }, armR: { a: 78, b: -16 } });
  return (
    <>
      <g transform={camT(960 + sh.x, 455 + sh.y, kf(t, [[0, 2.2], [len, 2.45]]))}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#080B18" />
        <Glow x={960} y={440} r={300} o={0.24} kind="cool" />
        <Hero look={ENTITY} pose={ent} rimId="rimL" shadow={0} />
        <BlankEyes x={960} y={432} s={1.08} />
        <GlassClaws x={960} y={480} s={1.15} t={t} n={5} />
      </g>
      <DreadPulse t={t} o={0.3} />
    </>
  );
};

export const P6S24: React.FC<ShotProps> = ({ t, len }) => {
  const sh = shake(t, 20, 6, 16);
  const ent = idle(960, 780, 1.3, { yaw: 0.04, look: 0, headTilt: 0.1, expr: 'smug' });
  return (
    <>
      <g transform={camT(960 + sh.x, 460 + sh.y, kf(t, [[0, 2.35], [len, 2.15]]))}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#080B18" />
        <Hero look={ENTITY} pose={ent} rimId="rimL" shadow={0} />
        <BlankEyes x={960} y={432} s={1.06} />
        <GlassClaws x={960} y={480} s={1.2} t={t} n={5} />
      </g>
      <DreadPulse t={t} o={0.28} />
    </>
  );
};

export const P6S25: React.FC<ShotProps> = ({ t, len }) => {
  const ent = idle(960, 780, 1.28, { yaw: 0.02, look: 0, headTilt: 0.08, expr: 'smug' });
  const [tx, ty] = scr(960, 470, 2.2, ...headTop(ent));
  return (
    <>
      <g transform={camT(960, 470, kf(t, [[0, 2.12], [len, 2.28]]))}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#080B18" />
        <Hero look={ENTITY} pose={ent} rimId="rimL" shadow={0} />
        <BlankEyes x={960} y={432} s={1.04} />
        <GlassClaws x={960} y={480} s={1.1} t={t} n={5} />
      </g>
      <Say x={560} y={220} tx={tx} ty={ty} text="Next time… you won't have a notebook, Caleb." at={24} until={len + 6} t={t} maxW={490} />
      <DreadPulse t={t} o={0.28} />
    </>
  );
};

export const P6S26: React.FC<ShotProps> = ({ t, len }) => {
  const ent = idle(960, 780, 1.28, { yaw: 0.02, look: 0, headTilt: 0.08, expr: 'smug' });
  const [tx, ty] = scr(960, 470, 2.2, ...headTop(ent));
  return (
    <>
      <g transform={camT(960, 470, kf(t, [[0, 2.28], [len, 2.05]]))}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#080B18" />
        <Hero look={ENTITY} pose={ent} rimId="rimL" shadow={0} />
        <BlankEyes x={960} y={432} s={1.04} />
        <GlassClaws x={960} y={480} s={1.1} t={t} n={5} />
      </g>
      <Say x={560} y={220} tx={tx} ty={ty} text="Next time… you won't have a notebook, Caleb." at={-6} until={34} t={t} maxW={490} />
      <Tag x={960} y={115} t={t - 42} text="12 MINUTES IN THE DARK" w={440} />
    </>
  );
};

export const P6S27: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = idle(1380, 862, 1.02, { yaw: -0.45, look: -0.8, squash: 0.36, blink: 1, expr: 'tired', armL: { a: 56, b: -86 }, armR: { a: 54, b: -84 } });
  return (
    <g transform={camT(1360, 620, kf(t, [[0, 1.68], [len, 1.85]]))}>
      <GasStore t={t + 2210} id="h6s27" dark={0.98} tubes={0} neon={0} />
      <Hero look={CALEB} pose={caleb} rimId="rimL" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.98} />
      <Dust t={t} seed={271} x0={1100} y0={480} w={520} h={340} n={14} o={0.18} />
    </g>
  );
};

export const p6c3Shots: ShotMap = { P6S17: P6S18, P6S18: P6S19, P6S19: P6S20, P6S20: P6S21, P6S21: P6S22, P6S22: P6S23, P6S23: P6S24, P6S24: P6S22, P6S25: P6S23, P6S26: P6S24, P6S27: P6S25, P6S28: P6S26, P6S29: P6S27 };
