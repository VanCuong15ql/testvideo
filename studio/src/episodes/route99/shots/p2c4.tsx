import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p2c4 — doubt, then the doorbell (P2S33–P2S36, 253.3–268.2 s).
// Design: notebook close on rule 4's gloss, Caleb's frown→scoff, then the front door
// chime — interior reaction + a sliver of the lit doorway. Keyframe budget: page tilt,
// head shakes, chime pulse rings, neon through glass.

const {
  Notebook, GasStore, LotThroughGlass, Glow, Dust,
  CALEB, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, Hero, Tag, Sparkle,
} = K;

const desk = (t: number) => (
  <g>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#33281E" />
    <polygon points="420,540 1780,520 2140,1080 -140,1080" fill="#5A4630" />
    <polygon points="420,540 1780,520 2140,1080 -140,1080" fill="#000" opacity={0.22} />
    <Glow x={1200} y={720} r={420} o={0.32} />
  </g>
);

const caleb = (t: number, len: number, expr: Pose['expr'], look = 0.5) => {
  const pose = poseAt(t, [
    { f: 0, p: { ...idle(1400, 726, 1.0, { yaw: -0.4, look, expr, armL: { a: 10, b: -8 }, armR: { a: 14, b: -12 } }), ...faceAt(t, [[0, expr]]) } },
    { f: len * 0.5, p: { look: look * 0.5, headTilt: 6 } },
    { f: len, p: { look } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1340], [len, 1300]]), kf(t, [[0, 600], [len, 585]]), kf(t, [[0, 1.7], [len, 1.95]]))}>
      <GasStore t={t + 440} id={`gs24${expr}`} dark={0.35} tubes={1} out={<LotThroughGlass t={t} neon={0.75} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <Notebook x={1150} y={740} w={400} rot={-6} gloss={[0, 3]} t={t} />
    </g>
  );
};

// ---------- P2S33: frowning at rule 4 (253.3–255.9 s) ----------
export const P2S33: React.FC<ShotProps> = ({ t, len }) => <>{caleb(t, len, 'worried', 0.6)}</>;

// ---------- P2S34: "open the back door mid-blizzard?" — imagined door slit ----------
export const P2S34: React.FC<ShotProps> = ({ t, len }) => {
  const slit = kf(t, [[0, 0], [len * 0.5, 14], [len, 10]]);
  return (
    <g transform={camT(kf(t, [[0, 1500], [len, 1450]]), kf(t, [[0, 600], [len, 585]]), kf(t, [[0, 1.8], [len, 2.1]]))}>
      <GasStore t={t + 450} id="gs234" dark={0.5} tubes={0.8} out={<LotThroughGlass t={t} neon={0.6} dark={0.3} />} />
      {/* stockroom door ajar — cold air slit */}
      <g transform="translate(1700 500)">
        <rect x={-80} y={-140} width={160} height={300} fill="#3A3F4A" stroke={K.INK} strokeWidth={6} />
        <rect x={-62} y={-122} width={124} height={264} fill="#4A505E" stroke="#2A2E38" strokeWidth={4} />
        <g transform={`rotate(${-slit} -62 0)`}>
          <rect x={-62} y={-122} width={124} height={264} fill="#232833" stroke="#14181F" strokeWidth={4} />
          <rect x={-48} y={-106} width={96} height={232} fill="#0A0C12" />
        </g>
        {/* snow-light bleeding through the crack */}
        <polygon points="-62,-100 -20,-100 -60,160 -62,160" fill="#BFD4F0" opacity={0.12} />
      </g>
      <Glow x={1660} y={560} r={160} o={0.15} />
      <Hero look={CALEB} pose={{ ...idle(1350, 726, 1.0, { yaw: -0.5, look: 0.7, expr: 'worried', armL: { a: 10, b: -8 }, armR: { a: 16, b: -12 } }), ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0} />
      <K.CounterFace />
    </g>
  );
};

// ---------- P2S35: "Nghe thật phi lý." — he snorts ----------
export const P2S35: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { ...idle(1380, 726, 1.05, { yaw: -0.4, look: 0.5, expr: 'smug', armL: { a: 10, b: -8 }, armR: { a: 14, b: -12 } }), ...faceAt(t, [[0, 'smug']]) } },
    { f: len * 0.4, p: { expr: 'smug', headTilt: -6, look: 0.7 } },
    { f: len, p: { look: 0.55 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1360], [len, 1320]]), kf(t, [[0, 590], [len, 575]]), kf(t, [[0, 1.9], [len, 2.2]]))}>
      <GasStore t={t + 460} id="gs235" dark={0.3} tubes={1} out={<LotThroughGlass t={t} neon={0.8} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <Notebook x={1150} y={740} w={400} rot={-6} gloss={[0, 3]} t={t} />
    </g>
  );
};

// ---------- P2S36: the doorbell rings (262.4–268.2 s) — chime + look up ----------
export const P2S36: React.FC<ShotProps> = ({ t, len }) => {
  const ring = Math.max(0, Math.sin(t * 1.4)) * clamp(1 - t / (len * 0.9));
  const pose = poseAt(t, [
    { f: 0, p: { ...idle(1400, 726, 1.0, { yaw: -0.4, look: 0.5, expr: 'neutral', armL: { a: 10, b: -8 }, armR: { a: 14, b: -12 } }), ...faceAt(t, [[0, 'neutral']]) } },
    { f: 8, p: { look: -0.8, expr: 'shock', headTilt: -6 }, ease: easeOut },
    { f: len, p: { look: -0.6 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1300], [len, 1200]]), kf(t, [[0, 600], [len, 560]]), kf(t, [[0, 1.5], [len, 1.9]]))}>
        <GasStore t={t + 470} id="gs236" dark={0.35} tubes={1} out={<LotThroughGlass t={t} neon={0.85} />} />
        <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
        <K.CounterFace />
        <Notebook x={1150} y={740} w={400} rot={-6} gloss={[0, 3]} t={t} />
        {/* chime pulse rings from the door side */}
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={900 - i * 60} cy={480 - i * 30} r={30 + i * 40 + t * 2} fill="none" stroke="#FFE9B0" strokeWidth={4} opacity={ring * (0.5 - i * 0.12)} />
        ))}
      </g>
      {/* door chime icon */}
      <Tag x={300} y={200} t={t} text="KENG…" w={220} />
    </>
  );
};

export const p2c4Shots: ShotMap = { P2S33, P2S34, P2S35, P2S36 };
