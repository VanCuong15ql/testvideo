import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p6c1 — 911 INSTINCTS & ANOMALY 1: LOOPED CRYING (P6S1–P6S10).
// Design: Caleb's finger stops millimeters from the unlock switch as 911 training kicks in.
// Cuts between Caleb's focused eyes, 911 memory console, and Maya's looped sobbing waveform.
// FAKE-3D: store beats StoreStack (unlockGlow, FocusRings on air plane); console/waveform inserts flat.
// Keyframe budget: >=3 independent movers per shot (hand pullback, cam moves, waveform loop bars, FocusRings, pose keys).

const {
  CALEB, camT, kf, easeOut, poseAt, faceAt, idle, Hero,
  Glow, Tag, CryLoopWave, FocusRings, DreadPulse,
  StoreStack, DG, charZ, feetY,
} = K;

export const P6S1: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(1040, 540, kf(t, [[0, 2.1], [len, 1.95]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#141420" />
    <rect x={420} y={500} width={1080} height={440} fill="#4A3A2C" stroke="#0D0A14" strokeWidth={6} />
    <g transform="translate(1060 540)">
      <rect x={-70} y={-50} width={140} height={100} rx={12} fill="#2A2838" stroke="#0D0A14" strokeWidth={5} />
      <circle cx={0} cy={0} r={34} fill="#5AE28A" stroke="#0D0A14" strokeWidth={5} />
      <Glow x={0} y={0} r={140} o={0.45} kind="cool" />
    </g>
    {/* finger freezes right before touching */}
    <g transform={`translate(${kf(t, [[0, 995], [55, 1004], [len, 985]], easeOut)} 530)`}>
      <rect x={-360} y={-32} width={340} height={64} rx={18} fill="#3B4758" stroke="#0D0A14" strokeWidth={6} />
      <circle cx={-10} cy={0} r={32} fill="#E4BA9A" stroke="#0D0A14" strokeWidth={5} />
      <rect x={6} y={-10} width={44} height={20} rx={10} fill="#E4BA9A" stroke="#0D0A14" strokeWidth={4} />
    </g>
  </g>
);

export const P6S2: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1200, 785, 1.1, { yaw: -0.3, look: -0.5, armL: { a: 46, b: -36 } }) },
    { f: len, p: idle(1200, 780, 1.1, { yaw: -0.35, look: -0.7, armL: { a: 34, b: -44 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'shock'], [35, 'worried']]) };
  const cam = { cx: 1200, cy: 540, s: kf(t, [[0, 1.85], [len, 2.02]]) };
  return (
    <StoreStack t={t + 1960} cam={cam} id="h6s2" dark={0.85} tubes={0} neon={0}
      out={<K.LotThroughGlass t={t} truck neon={0} dark={0.5} />}
      unlockGlow={1}
      chars={<Hero look={CALEB} pose={full} rimId="rimL" shadow={0} />}
      charFeet={[feetY(full)]}
      air={<FocusRings x={1190} y={530} t={t - 20} r0={20} />} />
  );
};

export const P6S3: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = { ...idle(960, 790, 1.04, { yaw: 0.35, look: 0.4, armL: { a: 34, b: -50 }, armR: { a: 48, b: -68 } }), ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: 960, cy: 540, s: kf(t, [[0, 1.45], [len, 1.62]]) };
  const z = charZ(feetY(caleb));
  return (
    <>
      <DG cam={cam} z={0.85}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#0F1422" />
        <rect x={540} y={320} width={840} height={220} rx={12} fill="#182236" stroke="#3E6B8C" strokeWidth={4} />
        <Glow x={960} y={440} r={420} o={0.28} kind="cool" />
      </DG>
      <DG cam={cam} z={z}>
        <Hero look={CALEB} pose={caleb} rimId="rimL" shadow={0} />
      </DG>
      <DG cam={cam} z={1.4}>
        <rect x={420} y={690} width={1080} height={220} fill="#20263A" stroke="#0D0A14" strokeWidth={5} />
      </DG>
    </>
  );
};

export const P6S4: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 500, kf(t, [[0, 1.6], [len, 1.82]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#0D111E" />
    <CryLoopWave x={960} y={500} w={620} h={180} t={t} />
    <Glow x={960} y={500} r={340} o={0.24} kind="cool" />
  </g>
);

export const P6S5: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1200, 785, 1.08, { yaw: -0.35, look: -0.75 }) },
    { f: len, p: idle(1200, 780, 1.08, { yaw: -0.4, look: -0.85 }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1200, cy: 540, s: kf(t, [[0, 1.8], [len, 1.98]]) };
  return (
    <>
      <StoreStack t={t + 2000} cam={cam} id="h6s5" dark={0.86} tubes={0} neon={0}
        out={<K.LotThroughGlass t={t} truck neon={0} dark={0.5} figure="maya" />}
        unlockGlow={0.8}
        chars={<Hero look={CALEB} pose={full} rimId="rimL" shadow={0} />}
        charFeet={[feetY(full)]} />
      <DreadPulse t={t} o={0.2} />
    </>
  );
};

export const P6S6: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = { ...idle(1200, 780, 1.12, { yaw: -0.35, look: -0.8, expr: 'shock' }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1200, cy: 520, s: kf(t, [[0, 2.02], [len, 2.24]]) };
  return (
    <StoreStack t={t + 2012} cam={cam} id="h6s6" dark={0.86} tubes={0} neon={0}
      out={<K.LotThroughGlass t={t} truck neon={0} dark={0.5} />}
      unlockGlow={0.7}
      chars={<Hero look={CALEB} pose={caleb} rimId="rimL" shadow={0} />}
      charFeet={[feetY(caleb)]}
      air={<FocusRings x={1185} y={515} t={t - 8} r0={20} />} />
  );
};

export const P6S7: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 520, kf(t, [[0, 1.55], [len, 1.72]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#101426" />
      <Glow x={960} y={480} r={320} o={0.26} kind="cool" />
      <Hero look={K.MAYA} pose={{ ...idle(960, 780, 1.18, { yaw: 0.08, look: 0, armL: { a: 78, b: -14 }, armR: { a: 78, b: -14 } }), ...faceAt(t, [[0, 'shock']]) }} rimId="rimL" shadow={0} />
      <CryLoopWave x={960} y={760} w={540} h={130} t={t} />
    </g>
    <Tag x={960} y={115} t={t - 8} text="ANOMALY #1: LOOPING" w={520} />
  </>
);

export const P6S8: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 620, kf(t, [[0, 1.65], [len, 1.88]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#0E1222" />
    <CryLoopWave x={960} y={620} w={680} h={190} t={t} />
    <Glow x={960} y={620} r={340} o={0.28} kind="cool" />
  </g>
);

export const P6S9: React.FC<ShotProps> = ({ t, len }) => {
  const pulse = (t % 24) < 6 ? 1 : 0;
  return (
    <g transform={camT(960, 520, kf(t, [[0, 1.78], [len, 1.98]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#101426" />
      <Hero look={K.MAYA} pose={{ ...idle(960, 780, 1.2 + pulse * 0.02, { yaw: 0.08, look: 0, armL: { a: 80, b: -14 }, armR: { a: 80, b: -14 } }), ...faceAt(t, [[0, 'shock']]) }} rimId="rimL" shadow={0} />
      <CryLoopWave x={960} y={770} w={560} h={120} t={t} />
    </g>
  );
};

export const P6S10: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 520, kf(t, [[0, 1.7], [len, 1.92]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#121428" />
      <CryLoopWave x={960} y={520} w={700} h={200} t={t} />
      {/* VHS rewind tape lines */}
      <rect x={420} y={510 + Math.sin(t * 0.5) * 80} width={1080} height={10} fill="#FFFFFF" opacity={0.18} />
    </g>
    <DreadPulse t={t} o={0.2} />
  </>
);

export const p6c1Shots: ShotMap = { P6S1: P6S1, P6S2: P6S2, P6S3: P6S3, P6S4: P6S4, P6S5: P6S5, P6S6: P6S6, P6S7: P6S7, P6S8: P6S8, P6S9: P6S9, P6S10: P6S10 };
