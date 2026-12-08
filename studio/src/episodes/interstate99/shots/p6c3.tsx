import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p6c3 — MAIN BREAKER SLAMMED, TOTAL BLACKOUT & ENTITY REVEAL (P6S17–P6S29).
// Design: Caleb pulls his hand back, slams the main breaker off into total blackout, and crouches
// silent behind the counter. Outside, Maya's face distorts into the Entity with blank white eyes,
// ear-to-ear grin, black claws scraping the glass: "Next time… you won't have a notebook, Caleb."
// FAKE-3D: StoreStack blackout beats, Entity vignettes bg .85 / charZ char(+eyes+claws) / fg 1.4.
// Keyframe budget: >=3 independent movers per shot (pose slam/crouch, cam moves, claw scrape, Say bubble, blackout).

const {
  CALEB, ENTITY, kf, easeOut, clamp, shake,
  poseAt, faceAt, idle, Hero, Say, headTop, Dust, Glow,
  GlassClaws, BlankEyes, DreadPulse, Tag,
  StoreStack, DG, charZ, feetY, scrZ, FocusDim,
} = K;

/** Entity-at-glass vignette: dark bg plane, char+eyes+claws at auto depth, near-frost fg plane. */
const EntityShot: React.FC<{
  t: number; cam: { cx: number; cy: number; s: number }; pose: K.Pose;
  eyes?: boolean; claws?: boolean; fg?: React.ReactNode;
}> = ({ t, cam, pose, eyes, claws, fg }) => {
  const z = charZ(feetY(pose));
  return (
    <>
      <DG cam={cam} z={0.85}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#0A0E1C" />
        <Glow x={960} y={440} r={320} o={0.22} kind="cool" />
      </DG>
      <DG cam={cam} z={z}>
        <Hero look={ENTITY} pose={pose} rimId="rimL" shadow={0} />
        {eyes ? <BlankEyes x={960} y={432} s={1.08} /> : null}
        {claws ? <GlassClaws x={960} y={480} s={1.15} t={t} n={5} /> : null}
      </DG>
      <DG cam={cam} z={1.4}>
        {fg}
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={140 + i * 540 + Math.sin(i * 2.1) * 70} cy={180 + (i % 2) * 720} r={4 + (i % 2) * 3} fill="#DCEEFF" opacity={0.3 + 0.18 * Math.sin(t * 0.18 + i * 2.2)} />
        ))}
      </DG>
    </>
  );
};

export const P6S18: React.FC<ShotProps> = ({ t, len }) => {
  const sh = shake(t, 64, 10, 12);
  const caleb = poseAt(t, [
    { f: 0, p: idle(1280, 790, 0.96, { yaw: 0.65, look: 0.5, armR: { a: 68, b: -24 } }) },
    { f: 64, p: idle(1480, 790, 0.96, { yaw: 0.55, look: 0.4, armR: { a: 76, b: -16 } }), ease: easeOut },
    { f: len, p: idle(1490, 795, 0.96, { yaw: 0.5, look: 0.3, armR: { a: 18, b: -22 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: kf(t, [[0, 1340], [len, 1500]]) + sh.x, cy: 540 + sh.y, s: kf(t, [[0, 1.38], [len, 1.58]]) };
  const dark = t > 64 ? 0.98 : 0.85;
  return (
    <StoreStack t={t + 2110} cam={cam} id="h6s18" dark={dark} tubes={0} neon={0}
      chars={<Hero look={CALEB} pose={full} rimId="rimRed" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const P6S19: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: 960, cy: 540, s: kf(t, [[0, 1.1], [len, 1.02]]) };
  return (
    <StoreStack t={t + 2124} cam={cam} id="h6s19" dark={0.99} tubes={0} neon={0}
      out={<K.LotThroughGlass t={t} neon={0} dark={0.92} />} chars={null}
      air={<rect x={-400} y={-400} width={2800} height={1900} fill="#080710" opacity={kf(t, [[0, 0.25], [len, 0.72]])} />} />
  );
};

export const P6S20: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1380, 825, 0.95, { yaw: -0.45, look: -0.7, squash: 0.2 }) },
    { f: len, p: idle(1380, 860, 0.95, { yaw: -0.5, look: -0.8, squash: 0.36, armL: { a: 54, b: -82 }, armR: { a: 52, b: -80 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: 1360, cy: 620, s: kf(t, [[0, 1.48], [len, 1.68]]) };
  return (
    <StoreStack t={t + 2138} cam={cam} id="h6s20" dark={0.98} tubes={0} neon={0}
      chars={<Hero look={CALEB} pose={full} rimId="rimL" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const P6S21: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = { ...idle(1380, 862, 0.98, { yaw: -0.5, look: -0.85, squash: 0.36, expr: 'worried', blink: 0.7, armL: { a: 56, b: -86 }, armR: { a: 54, b: -84 } }), ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: kf(t, [[0, 1340], [len, 1180]]), cy: 580, s: kf(t, [[0, 1.65], [len, 1.45]]) };
  return (
    <StoreStack t={t + 2152} cam={cam} id="h6s21" dark={0.97} tubes={0} neon={0}
      out={<K.LotThroughGlass t={t} truck neon={0} dark={0.75} figure="maya" />}
      chars={<Hero look={CALEB} pose={caleb} rimId="rimL" shadow={0} />}
      charFeet={[feetY(caleb)]} />
  );
};

export const P6S22: React.FC<ShotProps> = ({ t, len }) => {
  const ent = poseAt(t, [
    { f: 0, p: idle(960, 780, 1.24, { yaw: 0.04, look: 0, headTilt: -0.05 }) },
    { f: len, p: idle(960, 780, 1.28, { yaw: 0.02, look: 0, headTilt: 0.14 }), ease: easeOut },
  ]);
  const full = { ...ent, ...faceAt(t, [[0, 'shock'], [60, 'smug']]) };
  const cam = { cx: 960, cy: 480, s: kf(t, [[0, 1.85], [len, 2.15]]) };
  return (
    <>
      <EntityShot t={t} cam={cam} pose={full} eyes={false} claws={false} />
      <FocusDim o={0.42} />
      <DreadPulse t={t} o={0.25} />
    </>
  );
};

export const P6S23: React.FC<ShotProps> = ({ t, len }) => {
  const sh = shake(t, 40, 8, 18);
  const ent = { ...idle(960, 780, 1.32, { yaw: 0, look: 0, headTilt: 0.12, expr: 'smug', armL: { a: 78, b: -16 }, armR: { a: 78, b: -16 } }), ...faceAt(t, [[0, 'smug']]) };
  const cam = { cx: 960 + sh.x, cy: 455 + sh.y, s: kf(t, [[0, 2.2], [len, 2.45]]) };
  return (
    <>
      <EntityShot t={t} cam={cam} pose={ent} eyes claws />
      <DreadPulse t={t} o={0.3} />
    </>
  );
};

export const P6S24: React.FC<ShotProps> = ({ t, len }) => {
  const sh = shake(t, 20, 6, 16);
  const ent = { ...idle(960, 780, 1.3, { yaw: 0.04, look: 0, headTilt: 0.1, expr: 'smug' }), ...faceAt(t, [[0, 'smug']]) };
  const cam = { cx: 960 + sh.x, cy: 460 + sh.y, s: kf(t, [[0, 2.35], [len, 2.15]]) };
  return (
    <>
      <EntityShot t={t} cam={cam} pose={ent} eyes claws />
      <DreadPulse t={t} o={0.28} />
    </>
  );
};

export const P6S25: React.FC<ShotProps> = ({ t, len }) => {
  const ent = { ...idle(960, 780, 1.28, { yaw: 0.02, look: 0, headTilt: 0.08, expr: 'smug' }), ...faceAt(t, [[0, 'smug']]) };
  const cam = { cx: 960, cy: 470, s: kf(t, [[0, 2.12], [len, 2.28]]) };
  const z = charZ(feetY(ent));
  const [tx, ty] = scrZ(cam, z, ...headTop(ent));
  return (
    <>
      <EntityShot t={t} cam={cam} pose={ent} eyes claws />
      <Say x={560} y={220} tx={tx} ty={ty} text="Next time… you won't have a notebook, Caleb." at={24} until={len + 6} t={t} maxW={490} />
      <DreadPulse t={t} o={0.28} />
    </>
  );
};

export const P6S26: React.FC<ShotProps> = ({ t, len }) => {
  const ent = { ...idle(960, 780, 1.28, { yaw: 0.02, look: 0, headTilt: 0.08, expr: 'smug' }), ...faceAt(t, [[0, 'smug']]) };
  const cam = { cx: 960, cy: 470, s: kf(t, [[0, 2.28], [len, 2.05]]) };
  const z = charZ(feetY(ent));
  const [tx, ty] = scrZ(cam, z, ...headTop(ent));
  return (
    <>
      <EntityShot t={t} cam={cam} pose={ent} eyes claws />
      <Say x={560} y={220} tx={tx} ty={ty} text="Next time… you won't have a notebook, Caleb." at={-6} until={34} t={t} maxW={490} />
      <Tag x={960} y={115} t={t - 42} text="12 MINUTES IN THE DARK" w={440} />
    </>
  );
};

export const P6S27: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = { ...idle(1380, 862, 1.02, { yaw: -0.45, look: -0.8, squash: 0.36, blink: 1, expr: 'tired', armL: { a: 56, b: -86 }, armR: { a: 54, b: -84 } }), ...faceAt(t, [[0, 'tired']]) };
  const cam = { cx: 1360, cy: 620, s: kf(t, [[0, 1.68], [len, 1.85]]) };
  return (
    <StoreStack t={t + 2210} cam={cam} id="h6s27" dark={0.98} tubes={0} neon={0}
      chars={<Hero look={CALEB} pose={caleb} rimId="rimL" shadow={0} />}
      charFeet={[feetY(caleb)]}
      air={<Dust t={t} seed={271} x0={1100} y0={480} w={520} h={340} n={14} o={0.18} />} />
  );
};

export const p6c3Shots: ShotMap = { P6S17: P6S18, P6S18: P6S19, P6S19: P6S20, P6S20: P6S21, P6S21: P6S22, P6S22: P6S23, P6S23: P6S24, P6S24: P6S22, P6S25: P6S23, P6S26: P6S24, P6S27: P6S25, P6S28: P6S26, P6S29: P6S27 };
