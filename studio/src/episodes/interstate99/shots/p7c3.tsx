import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p7c3 — THE EMPLOYMENT CONTRACT & MATCHING BLUE INK (P7S19–P7S24).
// Design: Caleb freezes, looks down at the signed contract on the counter: Arthur's signature
// shares the exact glossy blue ink from the doctored rulebook. Flashback of Arthur trapping him.
// FAKE-3D: store beat StoreStack, Arthur memory 3-plane vignette, lot night LotStack,
// contract/notebook inserts flat.
// Keyframe budget: >=3 independent movers per shot (pose shock, cam moves, ink gloss shimmer, dust).

const {
  CALEB, ARTHUR, camT, kf, easeOut, poseAt, faceAt, idle, Hero,
  Notebook, Glow, Dust, DreadPulse,
  StoreStack, LotStack, DG, charZ, feetY, Flashback, FocusDim,
} = K;

const Contract: React.FC<{ x: number; y: number; w?: number; t: number }> = ({ x, y, w = 540, t }) => {
  const h = w * 1.1;
  return (
    <g transform={`translate(${x} ${y}) rotate(-3)`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill="#F2EAD4" stroke="#0D0A14" strokeWidth={5} />
      <text x={0} y={-h * 0.36} textAnchor="middle" fontFamily="monospace" fontSize={22} fontWeight={700} fill="#1E1C28">
        EMPLOYMENT CONTRACT
      </text>
      <line x1={-w * 0.38} y1={-h * 0.3} x2={w * 0.38} y2={-h * 0.3} stroke="#6A6474" strokeWidth={3} />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={-w * 0.38} y1={-h * 0.18 + i * 38} x2={w * 0.36} y2={-h * 0.18 + i * 38} stroke="#8A8494" strokeWidth={3} opacity={0.6} />
      ))}
      <text x={-w * 0.36} y={h * 0.14} fontFamily="monospace" fontSize={18} fill="#2A2634">HANDED OVER BY:</text>
      {/* Arthur Pendelton glossy blue signature */}
      <path
        d={`M ${-w * 0.32} ${h * 0.28} q 45 -32 95 -8 t 90 -10 t 75 -16`}
        stroke="#3A5A9A"
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      <rect x={-w * 0.35} y={h * 0.18} width={w * 0.68} height={46} fill="#CFE0F4" opacity={0.28 + 0.12 * Math.sin(t * 0.18)} />
    </g>
  );
};

export const P7S20: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1340, 790, 1.04, { yaw: -0.4, look: -0.6 }) },
    { f: len, p: idle(1340, 795, 1.04, { yaw: -0.35, look: -0.2, headTilt: -0.14 }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1340, cy: 560, s: kf(t, [[0, 1.68], [len, 1.88]]) };
  return (
    <>
      <StoreStack t={t + 2520} cam={cam} id="h7s20" dark={0.32} tubes={0.4} neon={0}
        out={<K.LotThroughGlass t={t} dawn />}
        chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
        charFeet={[feetY(full)]} />
      <FocusDim o={0.4} />
      <DreadPulse t={t} o={0.22} />
    </>
  );
};

export const P7S21: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 1.45], [len, 1.65]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#362A20" />
    <Glow x={960} y={480} r={440} o={0.26} />
    <Contract x={960} y={540} w={540} t={t} />
    <Dust t={t} seed={301} x0={580} y0={240} w={760} h={580} n={18} o={0.22} />
  </g>
);

export const P7S22: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, kf(t, [[0, 580], [len, 650]]), kf(t, [[0, 1.75], [len, 2.08]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#32261C" />
    <Contract x={960} y={540} w={580} t={t} />
    <Glow x={960} y={660} r={300} o={0.24} />
  </g>
);

export const P7S23: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 665, kf(t, [[0, 2.1], [len, 2.38]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#2C221A" />
    <Contract x={960} y={540} w={600} t={t} />
    <Glow x={960} y={665} r={240} o={0.32} kind="cool" />
  </g>
);

export const P7S24: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 540, kf(t, [[0, 1.55], [len, 1.72]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#241C16" />
      <Contract x={720} y={540} w={420} t={t} />
      <Notebook x={1180} y={540} w={460} rot={4} gloss={[0, 3]} activeRule={3} t={t} />
      <Glow x={960} y={540} r={360} o={0.25} kind="red" />
    </g>
    <DreadPulse t={t} o={0.22} />
  </>
);

export const P7S25: React.FC<ShotProps> = ({ t, len }) => {
  const arthur = { ...idle(960, 795, 1.06, { yaw: 0.35, look: 0.2, headTilt: -0.06, expr: 'smug', armL: { a: 22, b: -24 }, armR: { a: 30, b: -34 } }), ...faceAt(t, [[0, 'smug']]) };
  const cam = { cx: 960, cy: 540, s: kf(t, [[0, 1.65], [len, 1.85]]) };
  return (
    <Flashback t={t}>
      <DG cam={cam} z={0.85}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#14101C" />
        <Glow x={960} y={480} r={340} o={0.26} kind="red" />
      </DG>
      <DG cam={cam} z={charZ(feetY(arthur))}>
        <Hero look={ARTHUR} pose={arthur} rimId="rimRed" shadow={0} />
      </DG>
    </Flashback>
  );
};

export const P7S26: React.FC<ShotProps> = ({ t, len }) => (
  <LotStack t={t + 2580} cam={{ cx: kf(t, [[0, 960], [len, 1020]]), cy: 560, s: kf(t, [[0, 1.05], [len, 1.15]]) }}
    id="h7s26" time="night" dark={0.4} snowN={85} snowWind={34} snowO={0.78} />
);

export const p7c3Shots: ShotMap = { P7S19: P7S20, P7S20: P7S21, P7S21: P7S23, P7S22: P7S24, P7S23: P7S25, P7S24: P7S26 };
