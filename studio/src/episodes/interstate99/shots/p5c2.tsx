import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p5c2 — "MAYA" POUNDING ON THE GLASS & PLEADING (P5S9–P5S21).
// Design: Desperate female voice screams outside; Caleb peeks past the gondola shelves to see
// Maya in her crimson sweater, blood & tears pressed to the glass, begging him not to abandon her again.
// FAKE-3D: store beats StoreStack; Maya glass vignettes get bg .85 / charZ char / fg 1.4 planes;
// Say bubbles stay screen-space with scrZ-computed tails.
// Keyframe budget: >=3 independent movers per shot (Maya bang/plead pose, Caleb jolt/peek, cam moves, Say bubble, snow).

const {
  CALEB, MAYA, kf, easeOut, shake,
  poseAt, faceAt, idle, Hero, Say, headTop,
  DreadPulse, Foreground, Snow, Glow,
  StoreStack, DG, charZ, feetY, scrZ,
} = K;

/** Maya-at-glass vignette: night bg plane, char at auto depth, blurred shelf fg plane. */
const MayaShot: React.FC<{
  t: number; cam: { cx: number; cy: number; s: number };
  pose: K.Pose; seed?: number; fgExtra?: React.ReactNode;
}> = ({ t, cam, pose, seed = 5, fgExtra }) => {
  const z = charZ(feetY(pose));
  return (
    <>
      <DG cam={cam} z={0.85}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#101426" />
        <Snow t={t * 0.4} n={40} o={0.35} wind={12} />
      </DG>
      <DG cam={cam} z={z}>
        <Hero look={MAYA} pose={pose} rimId="rimL" shadow={0} />
      </DG>
      <DG cam={cam} z={1.4}>
        {fgExtra}
        <Foreground blur={10}>
          <rect x={-100} y={240} width={380} height={860} fill="#181426" opacity={0.94} />
        </Foreground>
      </DG>
    </>
  );
};

export const P5S8: React.FC<ShotProps> = ({ t, len }) => {
  const sh = shake(t, 18, 9, 14);
  const caleb = poseAt(t, [
    { f: 0, p: idle(1360, 850, 0.96, { yaw: -0.45, look: -0.8, squash: 0.3 }) },
    { f: 100, p: idle(1360, 850, 0.96, { yaw: -0.45, look: -0.8, squash: 0.3 }) },
    { f: 118, p: idle(1360, 792, 0.96, { yaw: -0.5, look: -0.85, squash: 0.04, armL: { a: 40, b: -44 }, armR: { a: 36, b: -40 } }), ease: easeOut },
    { f: len, p: idle(1360, 795, 0.96, { yaw: -0.5, look: -0.85, squash: 0.06, armL: { a: 38, b: -42 }, armR: { a: 34, b: -38 } }) },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'worried'], [100, 'shock']]) };
  const cam = { cx: 1160 + sh.x, cy: 560 + sh.y, s: kf(t, [[0, 1.38], [len, 1.52]]) };
  return (
    <>
      <StoreStack t={t + 1710} cam={cam} id="h5s8" dark={0.85} tubes={0} neon={0}
        out={<K.LotThroughGlass t={t} truck neon={0} dark={0.5} figure="maya" />}
        chars={<Hero look={CALEB} pose={full} rimId="rimL" shadow={0} />}
        charFeet={[feetY(full)]} />
      <Say x={580} y={240} tx={690} ty={410} text="Please! Open the door! Something's chasing me!" at={18} until={102} t={t} maxW={480} />
      <DreadPulse t={t} from={18} o={0.22} />
    </>
  );
};

export const P5S9: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1360, 790, 1.04, { yaw: -0.45, look: -0.85, armL: { a: 30, b: -38 }, armR: { a: 28, b: -34 } }) },
    { f: len, p: idle(1280, 790, 1.04, { yaw: -0.55, look: -0.9, armL: { a: 24, b: -30 }, armR: { a: 24, b: -28 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: kf(t, [[0, 1340], [len, 1290]]), cy: 560, s: kf(t, [[0, 1.75], [len, 1.92]]) };
  return (
    <StoreStack t={t + 1725} cam={cam} id="h5s9" dark={0.84} tubes={0} neon={0}
      out={<K.LotThroughGlass t={t} truck neon={0} dark={0.5} figure="maya" />}
      chars={<Hero look={CALEB} pose={full} rimId="rimL" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const P5S10: React.FC<ShotProps> = ({ t, len }) => {
  const maya = poseAt(t, [
    { f: 0, p: idle(960, 770, 1.15, { yaw: 0.1, look: 0, armL: { a: 74, b: -16 }, armR: { a: 74, b: -16 } }) },
    { f: len, p: idle(960, 770, 1.15, { yaw: 0.12, look: 0.05, armL: { a: 82, b: -12 }, armR: { a: 80, b: -14 } }), ease: easeOut },
  ]);
  const full = { ...maya, ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: kf(t, [[0, 980], [len, 960]]), cy: 540, s: kf(t, [[0, 1.35], [len, 1.56]]) };
  return (
    <MayaShot t={t} cam={cam} pose={full} seed={10} fgExtra={
      <>
        {/* glass frame + condensation */}
        <rect x={480} y={240} width={960} height={600} fill="#B8CCE0" opacity={0.07} stroke="#141126" strokeWidth={12} />
        <Glow x={960} y={480} r={300} o={0.2} kind="cool" />
      </>
    } />
  );
};

export const P5S11: React.FC<ShotProps> = ({ t, len }) => {
  const maya = poseAt(t, [
    { f: 0, p: idle(960, 780, 1.24, { yaw: 0.08, look: 0, armL: { a: 70, b: -18 }, armR: { a: 70, b: -18 } }) },
    { f: len, p: idle(960, 780, 1.24, { yaw: 0.12, look: 0.05, armL: { a: 78, b: -14 }, armR: { a: 78, b: -14 } }), ease: easeOut },
  ]);
  const full = { ...maya, ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: 960, cy: 520, s: kf(t, [[0, 1.75], [len, 1.95]]) };
  return (
    <MayaShot t={t} cam={cam} pose={full} seed={11} fgExtra={<Glow x={960} y={480} r={340} o={0.28} kind="cool" />} />
  );
};

export const P5S12: React.FC<ShotProps> = ({ t, len }) => {
  const maya = poseAt(t, [
    { f: 0, p: idle(960, 785, 1.32, { yaw: 0.05, look: 0, headTilt: -0.06, armL: { a: 74, b: -16 }, armR: { a: 72, b: -18 } }) },
    { f: len, p: idle(960, 785, 1.32, { yaw: 0.08, look: 0.05, headTilt: 0.05, armL: { a: 80, b: -12 }, armR: { a: 76, b: -14 } }), ease: easeOut },
  ]);
  const full = { ...maya, ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 960, cy: 480, s: kf(t, [[0, 2.05], [len, 2.3]]) };
  return (
    <>
      <MayaShot t={t} cam={cam} pose={full} seed={12} fgExtra={<Glow x={960} y={440} r={300} o={0.25} kind="cool" />} />
      {/* blood smear + tears hint on forehead (char plane coords) */}
      <DG cam={cam} z={charZ(feetY(full))}>
        <path d="M 975 430 L 982 444" stroke="#8E1A1A" strokeWidth={4} strokeLinecap="round" />
      </DG>
      <DreadPulse t={t} o={0.18} />
    </>
  );
};

export const P5S13: React.FC<ShotProps> = ({ t, len }) => {
  const maya = poseAt(t, [
    { f: 0, p: idle(960, 780, 1.18, { yaw: 0.1, look: 0.05, armL: { a: 76, b: -14 }, armR: { a: 76, b: -14 } }) },
    { f: len, p: idle(960, 780, 1.18, { yaw: 0.15, look: 0.1, armL: { a: 86, b: -10 }, armR: { a: 82, b: -12 } }), ease: easeOut },
  ]);
  const fullMaya = { ...maya, ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: 960, cy: 520, s: kf(t, [[0, 1.62], [len, 1.75]]) };
  const z = charZ(feetY(fullMaya));
  const [tx, ty] = scrZ(cam, z, ...headTop(fullMaya));
  return (
    <>
      <MayaShot t={t} cam={cam} pose={fullMaya} seed={13} fgExtra={<rect x={480} y={240} width={960} height={600} fill="#B8CCE0" opacity={0.07} />} />
      <Say x={580} y={220} tx={tx} ty={ty} text="Caleb! I know you're in there! Don't leave me again!" at={16} until={len + 4} t={t} maxW={490} />
    </>
  );
};

export const P5S14: React.FC<ShotProps> = ({ t, len }) => {
  const maya = poseAt(t, [
    { f: 0, p: idle(960, 780, 1.2, { yaw: 0.15, look: 0.1, armL: { a: 84, b: -12 }, armR: { a: 78, b: -14 } }) },
    { f: len, p: idle(960, 780, 1.2, { yaw: 0.2, look: 0.15, armL: { a: 90, b: -10 }, armR: { a: 84, b: -12 } }), ease: easeOut },
  ]);
  const fullMaya = { ...maya, ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 960, cy: 520, s: kf(t, [[0, 1.75], [len, 1.9]]) };
  const z = charZ(feetY(fullMaya));
  const [tx, ty] = scrZ(cam, z, ...headTop(fullMaya));
  return (
    <>
      <MayaShot t={t} cam={cam} pose={fullMaya} seed={14} fgExtra={<Glow x={960} y={480} r={320} o={0.26} kind="cool" />} />
      <Say x={580} y={220} tx={tx} ty={ty} text="You promised to stay on the line until police got there!" at={-6} until={len + 4} t={t} maxW={500} />
    </>
  );
};

export const P5S15: React.FC<ShotProps> = ({ t, len }) => {
  const maya = poseAt(t, [
    { f: 0, p: idle(960, 780, 1.22, { yaw: 0.08, look: 0, armL: { a: 86, b: -10 }, armR: { a: 86, b: -10 } }) },
    { f: len, p: idle(960, 780, 1.22, { yaw: 0.1, look: 0, armL: { a: 94, b: -8 }, armR: { a: 92, b: -8 } }), ease: easeOut },
  ]);
  const fullMaya = { ...maya, ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: 960, cy: 500, s: kf(t, [[0, 1.88], [len, 2.05]]) };
  const z = charZ(feetY(fullMaya));
  const [tx, ty] = scrZ(cam, z, ...headTop(fullMaya));
  return (
    <>
      <MayaShot t={t} cam={cam} pose={fullMaya} seed={15} fgExtra={<Glow x={960} y={460} r={320} o={0.28} kind="cool" />} />
      <Say x={580} y={220} tx={tx} ty={ty} text="Please open the door. It's freezing out here!" at={-6} until={len} t={t} maxW={470} />
    </>
  );
};

export const p5c2Shots: ShotMap = { P5S9: P5S10, P5S10: P5S11, P5S11: P5S8, P5S12: P5S12, P5S13: P5S9, P5S14: P5S8, P5S15: P5S10, P5S16: P5S12, P5S17: P5S11, P5S18: P5S12, P5S19: P5S13, P5S20: P5S14, P5S21: P5S15 };
