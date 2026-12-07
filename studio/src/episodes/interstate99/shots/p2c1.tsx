import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p2c1 — CALEB'S 911 PAST & MAYA MEMORY (P2S1–P2S8).
// Design: Caleb slumps into the stool behind the counter, cutting into dark 911 headset/desk
// flashback beats with Maya's silhouette and severed phone line, then back to the quiet desert store.
// Depth: GasStore + glass snow (or dark 911 desk vignette) → Caleb/Maya → CounterFace/Props → Dust/Overlay.
// Keyframe budget: >=3 movers per shot (pose keys, camera push/pull, dust/waveform/rain/snow, lamp glow).

const {
  GasStore, LotThroughGlass, Dust, Glow, Tag,
  CALEB, MAYA, CAL_SEAT, camT, kf, easeOut, poseAt, faceAt, idle, Hero,
  CounterFace, CounterProps, DreadPulse,
} = K;

export const P2S1: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 765, CAL_SEAT.s, { yaw: -0.3, look: -0.5, armL: { a: 14, b: -16 }, armR: { a: 18, b: -20 } }) },
    { f: 45, p: idle(CAL_SEAT.x, 785, CAL_SEAT.s, { yaw: -0.25, look: -0.3, squash: 0.08, armL: { a: 28, b: -44 }, armR: { a: 26, b: -42 } }), ease: easeOut },
    { f: len, p: idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.25, look: -0.2, squash: 0.02, armL: { a: 26, b: -40 }, armR: { a: 24, b: -38 } }) },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1260], [len, 1300]]), kf(t, [[0, 560], [len, 575]]), kf(t, [[0, 1.32], [len, 1.44]]))}>
      <GasStore t={t + 360} id="h2s1" dark={0.22} tubes={0.9} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'tired']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.1} />
      <Dust t={t} seed={71} x0={700} y0={360} w={900} h={340} n={18} o={0.25} />
    </g>
  );
};

export const P2S2: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.06, { yaw: -0.2, look: -0.1, headTilt: -0.06, armL: { a: 22, b: -34 }, armR: { a: 20, b: -32 } }) },
    { f: len, p: idle(CAL_SEAT.x, 784, 1.06, { yaw: -0.15, look: 0, headTilt: -0.1, armL: { a: 26, b: -42 }, armR: { a: 24, b: -38 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1320], [len, 1335]]), kf(t, [[0, 565], [len, 545]]), kf(t, [[0, 1.85], [len, 2.05]]))}>
      <GasStore t={t + 372} id="h2s2" dark={0.26} tubes={0.85} out={<LotThroughGlass t={t} neon={0.8} />} />
      <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'tired']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.15} />
    </g>
  );
};

export const P2S3: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(960, 790, 1.02, { yaw: 0.35, look: 0.4, armL: { a: 32, b: -50 }, armR: { a: 48, b: -68 } }) },
    { f: len, p: idle(960, 790, 1.02, { yaw: 0.4, look: 0.5, armL: { a: 36, b: -56 }, armR: { a: 52, b: -74 } }), ease: easeOut },
  ]);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 560], [len, 540]]), kf(t, [[0, 1.35], [len, 1.5]]))}>
        {/* 911 dispatch booth flashback */}
        <rect x={-400} y={-400} width={2800} height={1900} fill="#101424" />
        <rect x={520} y={320} width={880} height={240} rx={12} fill="#1A2238" stroke="#0D0A14" strokeWidth={5} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={560 + i * 280} y={350} width={230} height={160} rx={8} fill="#0D1426" stroke="#3E6B8C" strokeWidth={4} />
        ))}
        <Glow x={960} y={430} r={480} o={0.28} kind="cool" />
        <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'tired']]) }} rimId="rimL" shadow={0} />
        <rect x={420} y={690} width={1080} height={220} fill="#242A3E" stroke="#0D0A14" strokeWidth={5} />
        <Dust t={t} seed={81} x0={500} y0={300} w={900} h={400} n={20} o={0.25} />
      </g>
      <Tag x={960} y={115} t={t - 6} text="911 DISPATCH" w={320} />
    </>
  );
};

export const P2S4: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 920], [len, 980]]), 460, kf(t, [[0, 1.65], [len, 1.82]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#0E1220" />
    <rect x={500} y={260} width={920} height={380} rx={14} fill="#141C30" stroke="#3E6B8C" strokeWidth={5} />
    {/* flickering waveform trace on 911 console */}
    {Array.from({ length: 24 }, (_, i) => {
      const h = 20 + Math.abs(Math.sin(t * 0.22 + i * 0.7)) * 120;
      return <rect key={i} x={560 + i * 34} y={450 - h / 2} width={14} height={h} rx={4} fill="#8FD3FF" opacity={0.8} />;
    })}
    <Glow x={960} y={450} r={400} o={0.25} kind="cool" />
  </g>
);

export const P2S5: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(960, 760, 1.15, { yaw: -0.2, look: -0.3, armL: { a: 40, b: -68 }, armR: { a: 36, b: -58 } }) },
    { f: len, p: idle(960, 760, 1.15, { yaw: -0.25, look: -0.4, armL: { a: 46, b: -74 }, armR: { a: 40, b: -64 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(960, 520, kf(t, [[0, 1.9], [len, 2.08]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0E1120" />
      <Glow x={960} y={420} r={320} o={0.3} kind="cool" />
      <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'worried']]) }} rimId="rimL" shadow={0} />
    </g>
  );
};

export const P2S6: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(980, 780, 0.98, { yaw: -0.35, look: -0.4, armL: { a: 16, b: -18 }, armR: { a: 22, b: -24 } }) },
    { f: len, p: idle(970, 782, 0.98, { yaw: -0.4, look: -0.5, tilt: -0.05, armL: { a: 24, b: -28 }, armR: { a: 28, b: -34 } }), ease: easeOut },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 960], [len, 940]]), 540, kf(t, [[0, 1.45], [len, 1.6]]))}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#121426" />
        <Glow x={960} y={460} r={360} o={0.22} kind="red" />
        <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'worried']]) }} rimId="rimRed" shadow={0} />
      </g>
      <Tag x={960} y={115} t={t - 8} text="2 WEEKS EARLIER" w={320} />
    </>
  );
};

export const P2S7: React.FC<ShotProps> = ({ t, len }) => {
  const maya = poseAt(t, [
    { f: 0, p: idle(940, 790, 0.96, { yaw: 0.4, look: 0.5, armL: { a: 44, b: -60 }, armR: { a: 36, b: -44 } }) },
    { f: len, p: idle(955, 792, 0.96, { yaw: 0.5, look: 0.6, tilt: 0.08, armL: { a: 54, b: -70 }, armR: { a: 42, b: -50 } }), ease: easeOut },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 950], [len, 970]]), 540, kf(t, [[0, 1.52], [len, 1.72]]))}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#141020" />
        {/* dark hallway shadow behind Maya */}
        <rect x={680} y={240} width={560} height={600} fill="#0A0812" stroke="#241E38" strokeWidth={6} />
        <Glow x={940} y={460} r={300} o={0.24} kind="red" />
        <Hero look={MAYA} pose={{ ...maya, ...faceAt(t, [[0, 'shock']]) }} rimId="rimRed" shadow={0} />
      </g>
      <DreadPulse t={t} o={0.18} />
    </>
  );
};

export const P2S8: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 520, kf(t, [[0, 1.85], [len, 2.15]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0E0B18" />
      {/* severed waveform flatline */}
      <line x1={520} y1={520} x2={920} y2={520} stroke="#E86A92" strokeWidth={5} opacity={0.9} />
      <line x1={960} y1={520} x2={1400} y2={520} stroke="#FF3B30" strokeWidth={3} strokeDasharray="10 10" opacity={0.6 + 0.3 * Math.sin(t * 0.3)} />
      <Glow x={940} y={520} r={260} o={0.26} kind="red" />
    </g>
    <DreadPulse t={t} o={0.24} />
  </>
);

export const P2S9: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.05, { yaw: -0.25, look: -0.3, headTilt: -0.1, armL: { a: 28, b: -44 }, armR: { a: 22, b: -34 } }) },
    { f: len, p: idle(CAL_SEAT.x, 784, 1.05, { yaw: -0.25, look: -0.35, headTilt: -0.12, armL: { a: 30, b: -48 }, armR: { a: 24, b: -36 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1320], [len, 1330]]), 560, kf(t, [[0, 1.78], [len, 1.92]]))}>
      <GasStore t={t + 430} id="h2s9" dark={0.28} tubes={0.8} out={<LotThroughGlass t={t} neon={0.8} />} />
      <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'tired']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.18} />
    </g>
  );
};

export const P2S10: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, CAL_SEAT.s, { yaw: -0.2, look: -0.4, armL: { a: 20, b: -26 }, armR: { a: 18, b: -24 } }) },
    { f: len, p: idle(CAL_SEAT.x, 780, CAL_SEAT.s, { yaw: -0.15, look: -0.2, armL: { a: 16, b: -20 }, armR: { a: 26, b: -36 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1200], [len, 1140]]), kf(t, [[0, 560], [len, 540]]), kf(t, [[0, 1.15], [len, 1.06]]))}>
      <GasStore t={t + 445} id="h2s10" dark={0.18} tubes={0.95} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={CALEB} pose={{ ...pose, ...faceAt(t, [[0, 'tired'], [70, 'neutral']]) }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.05} />
      <Dust t={t} seed={91} x0={620} y0={340} w={1100} h={380} n={20} o={0.28} />
    </g>
  );
};

export const p2c1Shots: ShotMap = { P2S1: P2S1, P2S2: P2S2, P2S3: P2S3, P2S4: P2S5, P2S5: P2S6, P2S6: P2S7, P2S7: P2S9, P2S8: P2S10 };
