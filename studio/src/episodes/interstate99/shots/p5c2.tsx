import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p5c2 — "MAYA" POUNDING ON THE GLASS & PLEADING (P5S9–P5S21).
// Design: Desperate female voice screams outside; Caleb peeks past the gondola shelves to see
// Maya in her crimson sweater, blood & tears pressed to the glass, begging him not to abandon her again.
// Depth: Exterior snow/truck → glass band + Maya → GasStore shelves/counter → Caleb → Say bubbles & Foreground.
// Keyframe budget: >=3 independent movers per shot (Maya bang/plead pose, Caleb jolt/peek, camT push, Say bubble, snow).

const {
  GasStore, LotThroughGlass, Snow, Dust, Glow, Foreground,
  CALEB, MAYA, camT, kf, easeOut, shake,
  poseAt, faceAt, idle, Hero, Say, scr, headTop, CounterFace, CounterProps, DreadPulse,
} = K;

export const P5S8: React.FC<ShotProps> = ({ t, len }) => {
  const sh = shake(t, 18, 9, 14);
  const caleb = poseAt(t, [
    { f: 0, p: idle(1360, 850, 0.96, { yaw: -0.45, look: -0.8, squash: 0.3 }) },
    { f: 100, p: idle(1360, 850, 0.96, { yaw: -0.45, look: -0.8, squash: 0.3 }) },
    { f: 118, p: idle(1360, 792, 0.96, { yaw: -0.5, look: -0.85, squash: 0.04, armL: { a: 40, b: -44 }, armR: { a: 36, b: -40 } }), ease: easeOut },
    { f: len, p: idle(1360, 795, 0.96, { yaw: -0.5, look: -0.85, squash: 0.06, armL: { a: 38, b: -42 }, armR: { a: 34, b: -38 } }) },
  ]);
  return (
    <>
      <g transform={camT(1160 + sh.x, 560 + sh.y, kf(t, [[0, 1.38], [len, 1.52]]))}>
        <GasStore t={t + 1710} id="h5s8" dark={0.85} tubes={0} neon={0} out={<LotThroughGlass t={t} truck neon={0} dark={0.5} figure="maya" />} />
        <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'worried'], [100, 'shock']]) }} rimId="rimL" shadow={0} />
        <CounterFace />
        <CounterProps t={t} dark={0.4} />
      </g>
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
  return (
    <g transform={camT(kf(t, [[0, 1340], [len, 1290]]), 560, kf(t, [[0, 1.75], [len, 1.92]]))}>
      <GasStore t={t + 1725} id="h5s9" dark={0.84} tubes={0} neon={0} out={<LotThroughGlass t={t} truck neon={0} dark={0.5} figure="maya" />} />
      <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'shock']]) }} rimId="rimL" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.45} />
    </g>
  );
};

export const P5S10: React.FC<ShotProps> = ({ t, len }) => {
  const maya = poseAt(t, [
    { f: 0, p: idle(960, 770, 1.15, { yaw: 0.1, look: 0, armL: { a: 74, b: -16 }, armR: { a: 74, b: -16 } }) },
    { f: len, p: idle(960, 770, 1.15, { yaw: 0.12, look: 0.05, armL: { a: 82, b: -12 }, armR: { a: 80, b: -14 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 980], [len, 960]]), 540, kf(t, [[0, 1.35], [len, 1.56]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#101426" />
      <Snow t={t * 0.4} n={40} o={0.35} wind={12} />
      <Hero look={MAYA} pose={{ ...maya, ...faceAt(t, [[0, 'shock']]) }} rimId="rimL" shadow={0} />
      {/* glass frame + condensation */}
      <rect x={480} y={240} width={960} height={600} fill="#B8CCE0" opacity={0.07} stroke="#141126" strokeWidth={12} />
      {/* blurred store shelf edge in foreground */}
      <Foreground blur={10}>
        <rect x={-100} y={240} width={380} height={860} fill="#181426" opacity={0.94} />
      </Foreground>
    </g>
  );
};

export const P5S11: React.FC<ShotProps> = ({ t, len }) => {
  const maya = poseAt(t, [
    { f: 0, p: idle(960, 780, 1.24, { yaw: 0.08, look: 0, armL: { a: 70, b: -18 }, armR: { a: 70, b: -18 } }) },
    { f: len, p: idle(960, 780, 1.24, { yaw: 0.12, look: 0.05, armL: { a: 78, b: -14 }, armR: { a: 78, b: -14 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(960, 520, kf(t, [[0, 1.75], [len, 1.95]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#101426" />
      <Glow x={960} y={480} r={340} o={0.28} kind="cool" />
      <Hero look={MAYA} pose={{ ...maya, ...faceAt(t, [[0, 'worried']]) }} rimId="rimL" shadow={0} />
    </g>
  );
};

export const P5S12: React.FC<ShotProps> = ({ t, len }) => {
  const maya = poseAt(t, [
    { f: 0, p: idle(960, 785, 1.32, { yaw: 0.05, look: 0, headTilt: -0.06, armL: { a: 74, b: -16 }, armR: { a: 72, b: -18 } }) },
    { f: len, p: idle(960, 785, 1.32, { yaw: 0.08, look: 0.05, headTilt: 0.05, armL: { a: 80, b: -12 }, armR: { a: 76, b: -14 } }), ease: easeOut },
  ]);
  return (
    <>
      <g transform={camT(960, 480, kf(t, [[0, 2.05], [len, 2.3]]))}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#101426" />
        <Glow x={960} y={440} r={300} o={0.25} kind="cool" />
        <Hero look={MAYA} pose={{ ...maya, ...faceAt(t, [[0, 'shock']]) }} rimId="rimL" shadow={0} />
        {/* blood smear + tears hint on forehead */}
        <path d="M 975 430 L 982 444" stroke="#8E1A1A" strokeWidth={4} strokeLinecap="round" />
      </g>
      <DreadPulse t={t} o={0.18} />
    </>
  );
};

export const P5S13: React.FC<ShotProps> = ({ t, len }) => {
  const maya = poseAt(t, [
    { f: 0, p: idle(960, 780, 1.18, { yaw: 0.1, look: 0.05, armL: { a: 76, b: -14 }, armR: { a: 76, b: -14 } }) },
    { f: len, p: idle(960, 780, 1.18, { yaw: 0.15, look: 0.1, armL: { a: 86, b: -10 }, armR: { a: 82, b: -12 } }), ease: easeOut },
  ]);
  const [tx, ty] = scr(960, 520, 1.68, ...headTop(maya));
  return (
    <>
      <g transform={camT(960, 520, kf(t, [[0, 1.62], [len, 1.75]]))}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#101426" />
        <Glow x={960} y={480} r={340} o={0.28} kind="cool" />
        <Hero look={MAYA} pose={{ ...maya, ...faceAt(t, [[0, 'worried']]) }} rimId="rimL" shadow={0} />
        <rect x={480} y={240} width={960} height={600} fill="#B8CCE0" opacity={0.07} />
      </g>
      <Say x={580} y={220} tx={tx} ty={ty} text="Caleb! I know you're in there! Don't leave me again!" at={16} until={len + 4} t={t} maxW={490} />
    </>
  );
};

export const P5S14: React.FC<ShotProps> = ({ t, len }) => {
  const maya = poseAt(t, [
    { f: 0, p: idle(960, 780, 1.2, { yaw: 0.15, look: 0.1, armL: { a: 84, b: -12 }, armR: { a: 78, b: -14 } }) },
    { f: len, p: idle(960, 780, 1.2, { yaw: 0.2, look: 0.15, armL: { a: 90, b: -10 }, armR: { a: 84, b: -12 } }), ease: easeOut },
  ]);
  const [tx, ty] = scr(960, 520, 1.82, ...headTop(maya));
  return (
    <>
      <g transform={camT(960, 520, kf(t, [[0, 1.75], [len, 1.9]]))}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#101426" />
        <Glow x={960} y={480} r={320} o={0.26} kind="cool" />
        <Hero look={MAYA} pose={{ ...maya, ...faceAt(t, [[0, 'shock']]) }} rimId="rimL" shadow={0} />
      </g>
      <Say x={580} y={220} tx={tx} ty={ty} text="You promised to stay on the line until police got there!" at={-6} until={len + 4} t={t} maxW={500} />
    </>
  );
};

export const P5S15: React.FC<ShotProps> = ({ t, len }) => {
  const maya = poseAt(t, [
    { f: 0, p: idle(960, 780, 1.22, { yaw: 0.08, look: 0, armL: { a: 86, b: -10 }, armR: { a: 86, b: -10 } }) },
    { f: len, p: idle(960, 780, 1.22, { yaw: 0.1, look: 0, armL: { a: 94, b: -8 }, armR: { a: 92, b: -8 } }), ease: easeOut },
  ]);
  const [tx, ty] = scr(960, 500, 1.95, ...headTop(maya));
  return (
    <>
      <g transform={camT(960, 500, kf(t, [[0, 1.88], [len, 2.05]]))}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#101426" />
        <Glow x={960} y={460} r={320} o={0.28} kind="cool" />
        <Hero look={MAYA} pose={{ ...maya, ...faceAt(t, [[0, 'worried']]) }} rimId="rimL" shadow={0} />
      </g>
      <Say x={580} y={220} tx={tx} ty={ty} text="Please open the door. It's freezing out here!" at={-6} until={len} t={t} maxW={470} />
    </>
  );
};

export const p5c2Shots: ShotMap = { P5S9: P5S10, P5S10: P5S11, P5S11: P5S8, P5S12: P5S12, P5S13: P5S9, P5S14: P5S8, P5S15: P5S10, P5S16: P5S12, P5S17: P5S11, P5S18: P5S12, P5S19: P5S13, P5S20: P5S14, P5S21: P5S15 };
