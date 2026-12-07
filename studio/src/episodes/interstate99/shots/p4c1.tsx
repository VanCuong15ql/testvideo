import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p4c1 — LIGHT GOES OUT & FINDING THE TORN PAGE UNDER THE COUNTER (P4S1–P4S9).
// Design: Ceiling fluorescent flickers and pops dark; Caleb uses phone flashlight under the
// counter cabinet, discovering a crumpled torn page wedged in the dark crevice that matches the ledger spine.
// FAKE-3D: store beats use StoreStack (charZ chars / counter props / air dust+flashlight); cabinet inserts flat.
// Keyframe budget: >=3 independent movers per shot (pose keys, motivated cam moves, tube flicker, flashlight cone sweep, dust).

const {
  CALEB, camT, kf, easeOut, poseAt, faceAt, idle, Hero,
  PaperScrap, TornPage, Notebook, Dust, Glow,
  StoreStack, feetY,
} = K;

export const P4S1: React.FC<ShotProps> = ({ t, len }) => {
  const flick = t < 95 ? 0.35 + 0.55 * Math.sin(t * 1.1) : 0;
  const dark = t > 95 ? 0.72 : 0.35;
  const cam = { cx: kf(t, [[0, 1120], [len, 1180]]), cy: kf(t, [[0, 360], [len, 440]]), s: kf(t, [[0, 1.35], [len, 1.25]]) };
  return (
    <StoreStack t={t + 1160} cam={cam} id="h4s1" dark={dark} tubes={flick} neon={0.9}
      chars={null}
      air={<Dust t={t} seed={191} x0={520} y0={340} w={920} h={360} n={20} o={0.3 * (1 - dark)} />}
    />
  );
};

export const P4S2: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1330, 782, 1.02, { yaw: -0.25, look: -0.2, headTilt: 0.14 }) },
    { f: len, p: idle(1330, 782, 1.02, { yaw: -0.35, look: -0.4, headTilt: -0.05, armR: { a: 36, b: -44 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: kf(t, [[0, 1340], [len, 1360]]), cy: 540, s: kf(t, [[0, 1.55], [len, 1.68]]) };
  return (
    <StoreStack t={t + 1175} cam={cam} id="h4s2" dark={0.74} tubes={0} neon={0.9}
      chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]} />
  );
};

export const P4S3: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1420, 795, 0.96, { yaw: -0.5, look: -0.5, armL: { a: 42, b: -46 }, armR: { a: 46, b: -50 } }) },
    { f: len, p: idle(1410, 840, 0.96, { yaw: -0.55, look: -0.6, squash: 0.18, armL: { a: 54, b: -36 }, armR: { a: 62, b: -42 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: kf(t, [[0, 1380], [len, 1400]]), cy: kf(t, [[0, 580], [len, 650]]), s: kf(t, [[0, 1.48], [len, 1.66]]) };
  return (
    <StoreStack t={t + 1190} cam={cam} id="h4s3" dark={0.76} tubes={0} neon={0.85}
      chars={<Hero look={CALEB} pose={full} rimId="rimR" shadow={0} />}
      charFeet={[feetY(full)]}
      air={
        <>
          {/* phone flashlight cone */}
          <polygon points="1340,730 1120,860 1240,940" fill="#EEF6FF" opacity={0.28} style={{ mixBlendMode: 'screen' }} />
          <Glow x={1250} y={830} r={170} o={0.35} kind="cool" />
        </>
      } />
  );
};

export const P4S4: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 960], [len, 1020]]), 560, kf(t, [[0, 1.55], [len, 1.78]]))}>
    {/* dark interior of under-counter tool cabinet */}
    <rect x={-400} y={-400} width={2800} height={1900} fill="#14111E" />
    <rect x={440} y={240} width={1040} height={600} fill="#261F1A" stroke="#0D0A14" strokeWidth={6} />
    {/* wrench + fuse box silhouettes */}
    <rect x={540} y={620} width={180} height={60} rx={6} fill="#3E4452" stroke="#0D0A14" strokeWidth={4} />
    <path d="M 600 500 L 760 540" stroke="#5A6070" strokeWidth={16} strokeLinecap="round" />
    <polygon points="480,360 1140,460 1080,680 480,540" fill="#F4F8FF" opacity={0.18 + 0.05 * Math.sin(t * 0.25)} style={{ mixBlendMode: 'screen' }} />
    <PaperScrap x={1060} y={560} w={150} rot={18} t={t} dark={0.4} />
  </g>
);

export const P4S5: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1020], [len, 1050]]), 560, kf(t, [[0, 1.85], [len, 2.15]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#14111E" />
    <rect x={440} y={240} width={1040} height={600} fill="#261F1A" stroke="#0D0A14" strokeWidth={6} />
    <PaperScrap x={1050} y={560} w={190} rot={14} t={t} dark={0.25} />
    {/* Caleb's hand reaching into crevice */}
    <g transform={`translate(${kf(t, [[0, 740], [len, 940]], easeOut)} 560)`}>
      <rect x={-260} y={-24} width={240} height={48} rx={12} fill="#3B4758" stroke="#0D0A14" strokeWidth={5} />
      <circle cx={-10} cy={0} r={26} fill="#E4BA9A" stroke="#0D0A14" strokeWidth={5} />
    </g>
    <Glow x={1030} y={560} r={240} o={0.34} kind="cool" />
  </g>
);

export const P4S6: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 1.9], [len, 2.2]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#16141F" />
    <Glow x={960} y={540} r={280} o={0.35} kind="cool" />
    <PaperScrap x={960} y={540} w={300} rot={-12} t={t} dark={0.15} />
    <Dust t={t} seed={201} x0={620} y0={300} w={700} h={480} n={16} o={0.24} />
  </g>
);

export const P4S7: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 960], [len, 990]]), 540, kf(t, [[0, 1.75], [len, 1.95]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#14121C" />
    {/* timber cabinet wall meeting concrete floor seam */}
    <rect x={400} y={200} width={480} height={700} fill="#3B2D20" stroke="#0D0A14" strokeWidth={5} />
    <rect x={880} y={200} width={640} height={700} fill="#2A2C38" stroke="#0D0A14" strokeWidth={5} />
    <PaperScrap x={900} y={550} w={210} rot={-22} t={t} dark={0.2} />
    <Glow x={900} y={550} r={260} o={0.32} kind="cool" />
  </g>
);

export const P4S8: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 1.55], [len, 1.78]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#241D18" />
    <Glow x={960} y={500} r={420} o={0.34} kind="cool" />
    <TornPage x={960} y={540} w={500} rot={kf(t, [[0, 14], [len, 2]], easeOut)} t={t} dark={0.1} />
    <Dust t={t} seed={211} x0={560} y0={280} w={800} h={520} n={18} o={0.22} />
  </g>
);

export const P4S9: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 1.78], [len, 2.02]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#221B16" />
    <Glow x={960} y={520} r={380} o={0.32} kind="cool" />
    <TornPage x={960} y={540} w={540} rot={3} t={t} dark={0.08} />
  </g>
);

export const P4S10: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 1.55], [len, 1.72]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#2A2018" />
    <Glow x={960} y={520} r={440} o={0.32} kind="cool" />
    <Notebook x={760} y={540} w={460} rot={-5} gloss={[0, 3]} t={t} />
    <TornPage x={kf(t, [[0, 1280], [len, 1140]], easeOut)} y={545} w={360} rot={4} t={t} />
  </g>
);

export const p4c1Shots: ShotMap = { P4S1: P4S1, P4S2: P4S3, P4S3: P4S4, P4S4: P4S5, P4S5: P4S6, P4S6: P4S7, P4S7: P4S8, P4S8: P4S9, P4S9: P4S10 };
