import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p2c2 — the notebook: cover, title page, first rules (P2S11–P2S17, 173.7–198.2 s).
// Design: tabletop inserts (counter surface, warm pool) alternating with Caleb mediums.
// Depth: wood counter → notebook hero → Caleb's hand/face edge. Keyframe budget: page turn,
// ink shimmer on the title, camera push per rule line, steam, dust.

const {
  Notebook, TornPage, Coin64, PaperScrap, Glow, Dust,
  CALEB, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, Hero, Tag, Sparkle,
  GasStore, LotThroughGlass,
} = K;

const desk = (t: number) => (
  <g>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#33281E" />
    <polygon points="420,540 1780,520 2140,1080 -140,1080" fill="#5A4630" />
    <polygon points="420,540 1780,520 2140,1080 -140,1080" fill="#000" opacity={0.22} />
    {/* wood grain */}
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M 500 ${600 + i * 110} q 500 ${30 + i * 8} 1000 ${10 + i * 6}`} stroke="#4A3826" strokeWidth={4} fill="none" opacity={0.5} />
    ))}
    <Glow x={1200} y={720} r={420} o={0.32} />
    {/* coffee mug */}
    <g transform="translate(1760 660)">
      <rect x={-34} y={-40} width={68} height={56} rx={10} fill="#D8D2C4" stroke={K.INK} strokeWidth={4} />
      <path d="M 34 -26 q 26 4 20 30" fill="none" stroke={K.INK} strokeWidth={6} />
      <ellipse cx={0} cy={-40} rx={34} ry={9} fill="#4A2E1C" />
      {[0, 1].map((i) => (
        <path key={i} d={`M ${-8 + i * 16} -56 q ${i ? 7 : -7} -14 0 -26`} stroke="#FFF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.35 + 0.15 * Math.sin(t * 0.12 + i * 2)} />
      ))}
    </g>
    {/* pencil */}
    <g transform="translate(560 780) rotate(24)">
      <rect x={-60} y={-6} width={120} height={12} rx={4} fill="#C9A227" stroke={K.INK} strokeWidth={3} />
      <path d="M 60 -6 L 78 0 L 60 6 Z" fill="#E8C8A0" stroke={K.INK} strokeWidth={3} />
    </g>
  </g>
);

const calebFace = (t: number, x: number, y: number, s: number, expr: Pose['expr'] = 'neutral') => ({
  ...idle(x, y, s, { yaw: -0.4, look: 0.5, expr, armL: { a: 10, b: -8 }, armR: { a: 14, b: -12 } }),
  ...faceAt(t, [[0, expr]]),
});

// ---------- P2S11: he pulls the leather notebook close (173.7–178.5 s) ----------
export const P2S11: React.FC<ShotProps> = ({ t, len }) => {
  const slide = kf(t, [[0, 0], [len * 0.6, -60], [len, -70]]);
  return (
    <g transform={camT(kf(t, [[0, 1300], [len, 1240]]), kf(t, [[0, 620], [len, 610]]), kf(t, [[0, 1.5], [len, 1.75]]))}>
      <GasStore t={t + 380} id="gs211" dark={0.3} tubes={1} out={<LotThroughGlass t={t} neon={0.8} />} />
      <Hero look={CALEB} pose={calebFace(t, 1400, 726, 1.0, 'neutral')} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* notebook sliding into frame from the right */}
      <g transform={`translate(${kf(t, [[0, 1700], [len * 0.6, 1500], [len, 1480]])} 660)`} opacity={kf(t, [[0, 0], [6, 1]])}>
        <Notebook x={0} y={0} w={420} rot={-7} gloss={[0, 3]} t={t} />
      </g>
    </g>
  );
};

// ---------- P2S12: page one — blue ink, neat hand (178.5–182.2 s) ----------
export const P2S12: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1250], [len, 1220]]), kf(t, [[0, 800], [len, 790]]), kf(t, [[0, 1.3], [len, 1.5]]))}>
      {desk(t)}
      <Notebook x={1180} y={780} w={620} rot={-4} gloss={[0, 3]} t={t} />
      {/* ink shimmer on the handwriting */}
      <rect x={900} y={640} width={620} height={300} fill="#3A5A9A" opacity={0.05 + 0.03 * Math.sin(t * 0.2)} style={{ mixBlendMode: 'screen' }} />
    </g>
  );
};

// ---------- P2S13–S14: the title line (182.2–188.1 s) — tighter on the header ----------
export const P2S13: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1180], [len, 1150]]), kf(t, [[0, 740], [len, 730]]), kf(t, [[0, 1.8], [len, 2.1]]))}>
      {desk(t)}
      <Notebook x={1180} y={800} w={700} rot={-3} gloss={[0, 3]} t={t} />
    </g>
  );
};

export const P2S14: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1120]]), kf(t, [[0, 720], [len, 715]]), kf(t, [[0, 2.2], [len, 2.5]]))}>
      {desk(t)}
      <Notebook x={1150} y={810} w={780} rot={-2} gloss={[0, 3]} t={t} />
      {/* the title text emphasized */}
      <Tag x={960} y={300} t={t} text="QUY TẮC CA ĐÊM — TRẠM XĂNG 99" w={900} />
    </g>
  );
};

// ---------- P2S15–S17: he reads, smirks, calls it a joke (188.1–198.2 s) ----------
export const P2S15: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebFace(t, 1400, 726, 1.0, 'neutral') },
    { f: len * 0.4, p: { look: 0.65, headTilt: -4, armR: { a: 30, b: -16 } }, ease: easeOut },
    { f: len, p: { armR: { a: 26, b: -14 }, look: 0.6 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1340], [len, 1300]]), kf(t, [[0, 610], [len, 590]]), kf(t, [[0, 1.6], [len, 1.9]]))}>
      <GasStore t={t + 390} id="gs215" dark={0.3} tubes={1} out={<LotThroughGlass t={t} neon={0.8} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <Notebook x={1150} y={740} w={380} rot={-6} gloss={[0, 3]} t={t} />
    </g>
  );
};

export const P2S16: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebFace(t, 1380, 726, 1.1, 'smug') },
    { f: len * 0.5, p: { expr: 'smug', look: 0.7, headTilt: -5 } },
    { f: len, p: { expr: 'smug' } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1370], [len, 1330]]), kf(t, [[0, 590], [len, 575]]), kf(t, [[0, 2.0], [len, 2.3]]))}>
      <GasStore t={t + 395} id="gs216" dark={0.35} tubes={1} out={<LotThroughGlass t={t} neon={0.75} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <Sparkle x={1420} y={520} t={t} />
    </g>
  );
};

export const P2S17: React.FC<ShotProps> = ({ t, len }) => {
  const pose = calebFace(t, 1360, 726, 1.05, 'smug');
  return (
    <g transform={camT(kf(t, [[0, 1330], [len, 1290]]), kf(t, [[0, 600], [len, 585]]), kf(t, [[0, 1.7], [len, 1.95]]))}>
      <GasStore t={t + 400} id="gs217" dark={0.3} tubes={1} out={<LotThroughGlass t={t} neon={0.8} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* the notebook's pages riffle — corner lift */}
      <g transform="translate(1150 740) rotate(-6)">
        <path d={`M ${190} -110 Q ${210 + Math.sin(t * 0.15) * 6} -90 ${196} -60 L ${180} -70 Q ${190} -95 ${172} -112 Z`} fill="#F4EEE0" stroke={K.INK} strokeWidth={3} opacity={0.9} />
      </g>
      <Notebook x={1150} y={740} w={400} rot={-6} gloss={[0, 3]} t={t} />
    </g>
  );
};

export const p2c2Shots: ShotMap = { P2S11, P2S12, P2S13, P2S14, P2S15, P2S16, P2S17 };
