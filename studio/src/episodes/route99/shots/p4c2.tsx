import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p4c2 — the notebook was doctored (P4S14–P4S24, 435.8–480.4 s).
// Design: macro inserts alternating notebook ↔ scrap. Notebook rules 1 & 4 get a
// waxy "rewritten" sheen; scrap shows the original red-ink rule 4 with key phrases
// as Tags. Keyframe budget: sheen sweep, beam flicker, ink glint, page tilt.

const {
  Notebook, GasStore, LotThroughGlass, Glow,
  CALEB, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, Hero, Tag, Sparkle, DreadPulse,
} = K;

const deskTop = (t: number) => (
  <g>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#241D16" />
    <polygon points="500,560 1700,530 2100,1060 -100,1080" fill="#4E4030" />
    <polygon points="500,560 1700,530 2100,1060 -100,1080" fill="#000" opacity={0.25} />
    <Glow x={1150} y={740} r={420} o={0.3} />
  </g>
);

/** Waxy sheen over notebook rule lines (indices 0 and 3). */
const RewriteSheen = ({ x, y, w, t, lines = [0, 3] }: { x: number; y: number; w: number; t: number; lines?: number[] }) => {
  const h = w * 0.62;
  return (
    <g transform={`translate(${x} ${y})`}>
      {lines.map((i) => {
        const ly = -h / 2 + 66 + i * (h * 0.17);
        const sweep = (t * 0.05 + i * 0.5) % 1;
        return (
          <g key={i}>
            <rect x={-w * 0.46} y={ly - 16} width={w * 0.92} height={44} rx={10} fill="#8FB8FF" opacity={0.10 + 0.06 * Math.sin(t * 0.13 + i)} />
            {/* moving sheen band */}
            <rect x={-w * 0.46 + sweep * w * 0.9} y={ly - 16} width={w * 0.18} height={44} rx={10} fill="#EAF2FF" opacity={0.18} />
          </g>
        );
      })}
    </g>
  );
};

/** Torn original page with red-ink handwriting lines + phrase tags. */
const OriginalPage = ({ x, y, w, rot, t }: { x: number; y: number; w: number; rot: number; t: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M ${-w * 0.42} ${-w * 0.3} L ${w * 0.38} ${-w * 0.33} L ${w * 0.4} ${-w * 0.05} L ${w * 0.36} ${w * 0.12} L ${w * 0.42} ${w * 0.32} L ${-w * 0.42} ${w * 0.34} L ${-w * 0.4} ${w * 0.08} L ${-w * 0.44} ${-w * 0.08} Z`}
      fill={K.PAPER} stroke={K.INK} strokeWidth={5} />
    {/* faded black lines (bleached) + fresh red-ink line 0 */}
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={i} x1={-w * 0.36} y1={-w * 0.22 + i * w * 0.13} x2={w * (0.28 - i * 0.04)} y2={-w * 0.215 + i * w * 0.13}
        stroke={i === 0 ? '#8E3B30' : '#9A8E78'} strokeWidth={i === 0 ? 6 : 4} opacity={i === 0 ? 0.85 : 0.5} strokeLinecap="round" />
    ))}
    {/* red ink glint on line 0 */}
    <circle cx={-w * 0.1} cy={-w * 0.22} r={7} fill="#C45A4A" opacity={0.4 + 0.3 * Math.sin(t * 0.2)} />
  </g>
);

// ---------- P4S14: under the harsh light — rules 1 & 4 look wrong ----------
export const P4S14: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1150], [len, 1130]]), kf(t, [[0, 720], [len, 705]]), kf(t, [[0, 2.6], [len, 3.0]]))}>
    {deskTop(t)}
    <Notebook x={1150} y={740} w={620} rot={-3} gloss={[0, 3]} t={t} />
    <RewriteSheen x={1150} y={740} w={620} t={t} />
    <DreadPulse t={t} o={0.25} />
  </g>
);

// ---------- P4S15: the sheen sits exactly on rules 1 & 4 ----------
export const P4S15: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1150], [len, 1120]]), kf(t, [[0, 715], [len, 700]]), kf(t, [[0, 3.0], [len, 3.4]]))}>
    {deskTop(t)}
    <Notebook x={1150} y={740} w={660} rot={-3} gloss={[0, 3]} t={t} />
    <RewriteSheen x={1150} y={740} w={660} t={t} />
    <Tag x={960} y={180} t={t} text="RULES 1 & 4" w={280} />
  </g>
);

// ---------- P4S16: different sheen than every other line ----------
export const P4S16: React.FC<ShotProps> = ({ t, len }) => {
  // zoom tighter on one rewritten line, neighbors matte
  const h = 660 * 0.62;
  const ly = -h / 2 + 66 + 3 * (h * 0.17);
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1140]]), kf(t, [[0, 740 + ly * 0.4], [len, 735 + ly * 0.4]]), kf(t, [[0, 3.8], [len, 4.3]]))}>
      {deskTop(t)}
      <Notebook x={1150} y={740} w={660} rot={-3} gloss={[0, 3]} t={t} />
      <RewriteSheen x={1150} y={740} w={660} t={t} lines={[3]} />
    </g>
  );
};

// ---------- P4S17: someone bleached the original ink ----------
export const P4S17: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1150], [len, 1130]]), kf(t, [[0, 720], [len, 700]]), kf(t, [[0, 2.8], [len, 3.2]]))}>
    {deskTop(t)}
    <Notebook x={1150} y={740} w={640} rot={-3} gloss={[0, 3]} t={t} />
    {/* bleach halo around rules 1 & 4 */}
    <g transform="translate(1150 740)" opacity={0.5 + 0.15 * Math.sin(t * 0.11)}>
      {[0, 3].map((i) => {
        const ly = -198 + 66 + i * 67;
        return <rect key={i} x={-295} y={ly - 24} width={590} height={52} rx={12} fill="#EAF2FF" opacity={0.14} />;
      })}
    </g>
    <Tag x={960} y={170} t={t} text="ERASED" w={200} />
  </g>
);

// ---------- P4S18: traced over in matching handwriting ----------
export const P4S18: React.FC<ShotProps> = ({ t, len }) => {
  const trace = kf(t, [[0, 0], [len * 0.6, 1], [len, 1]]);
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1120]]), kf(t, [[0, 715], [len, 695]]), kf(t, [[0, 3.2], [len, 3.7]]))}>
      {deskTop(t)}
      <Notebook x={1150} y={740} w={640} rot={-3} gloss={[0, 3]} t={t} />
      {/* tracing pen nib + fresh ink line drawing itself */}
      <g opacity={trace}>
        <path d="M -260 60 Q -80 30 60 66 T 240 58" fill="none" stroke="#8E3B30" strokeWidth={7} strokeLinecap="round" strokeDasharray="600" strokeDashoffset={600 * (1 - trace)} />
        <g transform={`translate(${kf(t, [[0, -320], [len * 0.6, 240], [len, 240]])} 60)`}>
          <rect x={-8} y={-40} width={16} height={70} rx={6} fill="#2A3A55" stroke={K.INK} strokeWidth={3} />
          <path d="M -8 -40 L 8 -40 L 0 -58 Z" fill="#C9CEDA" stroke={K.INK} strokeWidth={3} />
        </g>
      </g>
      <DreadPulse t={t} o={0.3} />
    </g>
  );
};

// ---------- P4S19: back to the torn original under the counter ----------
export const P4S19: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 700], [len, 660]]), kf(t, [[0, 730], [len, 710]]), kf(t, [[0, 2.6], [len, 3.0]]))}>
    {deskTop(t)}
    <OriginalPage x={640} y={730} w={420} rot={-9} t={t} />
    <Tag x={960} y={200} t={t} text="THE ORIGINAL" w={260} />
  </g>
);

// ---------- P4S20–S24: the REAL rule 4, line by line ----------
export const P4S20: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1150], [len, 1120]]), kf(t, [[0, 720], [len, 700]]), kf(t, [[0, 2.4], [len, 2.8]]))}>
    {deskTop(t)}
    <OriginalPage x={1150} y={730} w={560} rot={-5} t={t} />
    <Tag x={960} y={180} t={t} text="2:17 AM" w={240} />
    <Tag x={960} y={240} t={t} text="BLACK TRUCK → PUMP 4" w={340} />
  </g>
);

export const P4S21: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1150], [len, 1130]]), kf(t, [[0, 715], [len, 700]]), kf(t, [[0, 2.2], [len, 2.6]]))}>
    {deskTop(t)}
    <OriginalPage x={1150} y={730} w={560} rot={-5} t={t} />
    <Tag x={960} y={180} t={t} text="DO NOT OPEN ANY DOOR" w={380} />
  </g>
);

export const P4S22: React.FC<ShotProps> = ({ t, len }) => {
  // truck silhouette at pump + darkened station
  return (
    <g transform={camT(kf(t, [[0, 1050], [len, 1020]]), kf(t, [[0, 660], [len, 640]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0C1018" />
      <polygon points="500,560 1700,520 2100,1000 -100,1040" fill="#1E2432" />
      <Glow x={960} y={720} r={400} o={0.15} />
      <g transform="translate(1000 760) scale(0.9)">
        <K.BlackTruck x={0} y={0} s={1} lights={0.3} id="p422" />
      </g>
      <OriginalPage x={1560} y={700} w={300} rot={8} t={t} />
      <Tag x={960} y={180} t={t} text="PULL CHAIN · HOLD BREATH · 12 MIN" w={420} />
    </g>
  );
};

export const P4S23: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1150], [len, 1130]]), kf(t, [[0, 715], [len, 700]]), kf(t, [[0, 2.0], [len, 2.4]]))}>
    {deskTop(t)}
    <OriginalPage x={1150} y={730} w={560} rot={-5} t={t} />
    <Tag x={960} y={180} t={t} text="THEY CAN'T COME IN UNINVITED" w={400} />
  </g>
);

export const P4S24: React.FC<ShotProps> = ({ t, len }) => {
  // Caleb holding both pages — notebook vs original
  const pose = poseAt(t, [
    { f: 0, p: { ...idle(1250, 760, 0.95, { yaw: -0.4, look: 0.6, expr: 'shock', armL: { a: 30, b: -18 }, armR: { a: 35, b: -20 }, handL: 'open', handR: 'open' }), ...faceAt(t, [[0, 'shock']]) } },
    { f: len * 0.5, p: { look: 0.7, headTilt: 6, expr: 'worried' } },
    { f: len, p: { look: 0.65 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1100]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
      {darkStoreLike(t)}
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      {/* two pages in his hands */}
      <g transform="translate(1050 640) rotate(-10)">
        <OriginalPage x={0} y={0} w={150} rot={0} t={t} />
      </g>
      <g transform="translate(1180 660) rotate(6)">
        <Notebook x={0} y={0} w={150} rot={0} gloss={[0, 3]} t={t} />
      </g>
      <DreadPulse t={t} o={0.35} />
    </g>
  );
};

const darkStoreLike = (t: number) => (
  <GasStore t={t + 760} id="gs424" dark={0.88} tubes={0.1}
    out={
      <g>
        <rect x={480} y={310} width={840} height={350} fill="#070A14" />
        <rect x={480} y={520} width={840} height={140} fill="#3A4568" opacity={0.25} />
        <rect x={480} y={600} width={840} height={60} fill="#181C30" />
      </g>
    } />
);

export const p4c2Shots: ShotMap = {
  P4S14, P4S15, P4S16, P4S17, P4S18, P4S19, P4S20, P4S21, P4S22, P4S23, P4S24,
};
