import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p7c4 — the name in the book (P7S32–P7S40, 872.2–902.3 s).
// Design: notebook macro — the first page's "current guard" name fades, then a
// dark-red name writes itself: CALEB VANCE. Arthur silhouette looming behind.
// Keyframe budget: name fade-out, ink-write stroke, red-ink glint, page flutter,
// final fade-to-dark.

const {
  GasStore, LotThroughGlass, Snow, Glow, Dust, Notebook,
  CALEB, COP, ARTHUR, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, Hero, Tag, Sparkle, DreadPulse, Say, FadeBlack,
} = K;

const deskTop = (t: number) => (
  <g>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#1E1A14" />
    <polygon points="500,560 1700,530 2100,1060 -100,1080" fill="#3E3226" />
    <polygon points="500,560 1700,530 2100,1060 -100,1080" fill="#000" opacity={0.25} />
    <Glow x={1150} y={740} r={420} o={0.32} />
  </g>
);

/** Arthur looming behind the desk — silhouette, amber rim. */
const arthurShadow = (t: number, x = 1500, y = 420, s = 1.15) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.8}>
    <Hero look={ARTHUR} pose={{
      ...idle(0, 0, 1, { yaw: -0.5, look: -0.6, expr: 'smug', armL: { a: 15, b: -10 }, armR: { a: 18, b: -12 }, headTilt: 4 }),
      ...faceAt(t, [[0, 'smug']]),
    }} rimId="rimA" shadow={0} />
  </g>
);

/** Name writing itself in dark red ink — stroke-dash reveal. */
const RedName = ({ x, y, text, size, t, at = 0, dur = 60 }: { x: number; y: number; text: string; size: number; t: number; at?: number; dur?: number }) => {
  const k = clamp((t - at) / dur);
  const w = text.length * size * 0.62;
  return (
    <g transform={`translate(${x} ${y})`} opacity={k > 0 ? 1 : 0}>
      <text fontFamily="Georgia, serif" fontWeight="bold" fontSize={size} fill="none" stroke="#6E1A14" strokeWidth={size * 0.12}
        strokeDasharray={w} strokeDashoffset={w * (1 - k)} letterSpacing={size * 0.08}>
        {text}
      </text>
      <text fontFamily="Georgia, serif" fontWeight="bold" fontSize={size} fill="#8E2E26" opacity={k}
        letterSpacing={size * 0.08}>
        {text}
      </text>
      {/* nib */}
      {k > 0 && k < 1 && (
        <g transform={`translate(${kf(t, [[at, -w / 2], [at + dur, w / 2]])} ${-size * 0.9})`}>
          <path d="M -8 -30 L 8 -30 L 0 -48 Z" fill="#C9CEDA" stroke={K.INK} strokeWidth={3} />
          <rect x={-6} y={-30} width={12} height={46} rx={5} fill="#2A3A55" stroke={K.INK} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

// ---------- P7S32: Arthur never vanished ----------
export const P7S32: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1150], [len, 1100]]), kf(t, [[0, 680], [len, 655]]), kf(t, [[0, 1.6], [len, 2.0]]))}>
    {deskTop(t)}
    <Notebook x={1150} y={740} w={560} rot={-3} gloss={[0, 3]} t={t} />
    {arthurShadow(t, 1560, 400, 1.0)}
    <Tag x={960} y={160} t={t} text="ARTHUR NEVER LEFT" w={360} />
    <DreadPulse t={t} o={0.6} />
  </g>
);

// ---------- P7S33: three years ago he saw the rule ----------
export const P7S33: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1150], [len, 1100]]), kf(t, [[0, 680], [len, 655]]), kf(t, [[0, 1.8], [len, 2.2]]))}>
    {deskTop(t)}
    <Notebook x={1150} y={740} w={600} rot={-3} gloss={[0, 3]} t={t} />
    {arthurShadow(t, 1520, 380, 1.2)}
    {/* page-edge glow — he read it */}
    <rect x={900} y={500} width={500} height={400} fill="#FFD9A0" opacity={0.06 + 0.04 * Math.sin(t * 0.1)} />
    <Tag x={960} y={160} t={t} text="HE READ THE RULE" w={320} />
  </g>
);

// ---------- P7S34–S36: for three years he's fed new workers to it ----------
export const P7S34: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.2], [len, 1.5]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#141018" />
    <polygon points="500,560 1700,530 2100,1060 -100,1080" fill="#2E2438" />
    {/* timeline of "new workers" — silhouettes fading */}
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${700 + i * 180} ${620 + (i % 2) * 60})`} opacity={0.5 - i * 0.08}>
        <ellipse cx={0} cy={-60} rx={35} ry={45} fill="#1A1424" />
        <path d="M -45 -20 Q -50 40 -35 90 L 35 90 Q 50 40 45 -20 Q 20 -40 0 -42 Q -20 -40 -45 -20 Z" fill="#1A1424" />
      </g>
    ))}
    {/* arrow feeding toward the station */}
    <path d="M 620 700 Q 900 640 1180 680" fill="none" stroke="#B4543F" strokeWidth={4} strokeDasharray="14 10" opacity={0.6} />
    <Tag x={960} y={180} t={t} text="3 YEARS OF NEW HIRES" w={400} />
    <DreadPulse t={t} o={0.6} />
  </g>
);

export const P7S35: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1150], [len, 1100]]), kf(t, [[0, 680], [len, 655]]), kf(t, [[0, 1.6], [len, 2.0]]))}>
    {deskTop(t)}
    <Notebook x={1150} y={740} w={580} rot={-3} gloss={[0, 3]} t={t} />
    {arthurShadow(t, 1540, 400, 1.1)}
    {/* hand reaching toward notebook */}
    <g transform={`translate(${kf(t, [[0, 1350], [len * 0.6, 1300], [len, 1310]])} 560)`}>
      <path d="M -20 0 Q -30 -40 0 -60 Q 30 -40 20 0 Q 10 20 -8 22 Z" fill="#EAC9A6" stroke={K.INK} strokeWidth={4} />
    </g>
    <Tag x={960} y={160} t={t} text="HE BROUGHT THEM HERE" w={360} />
  </g>
);

export const P7S36: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.3], [len, 1.7]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#100C16" />
    <polygon points="500,560 1700,530 2100,1060 -100,1080" fill="#241C30" />
    {/* silhouettes feeding into darkness */}
    {[0, 1, 2].map((i) => {
      const fall = kf(t, [[0, 0], [len * 0.5 + i * 20, 0], [len, 1]]);
      return (
        <g key={i} transform={`translate(${800 + i * 200} ${560 + fall * 160})`} opacity={1 - fall * 0.4}>
          <ellipse cx={0} cy={-50} rx={32} ry={42} fill="#0A0812" />
          <path d="M -42 -15 Q -48 40 -32 85 L 32 85 Q 48 40 42 -15 Q 18 -35 0 -37 Q -18 -35 -42 -15 Z" fill="#0A0812" />
          {/* fading eyes */}
          <ellipse cx={-12} cy={-55} rx={5} ry={7} fill="#E8ECF4" opacity={(1 - fall) * 0.8} />
          <ellipse cx={12} cy={-55} rx={5} ry={7} fill="#E8ECF4" opacity={(1 - fall) * 0.8} />
        </g>
      );
    })}
    {/* the entity waiting below */}
    <g transform="translate(960 900)" opacity={0.7}>
      <ellipse cx={0} cy={-40} rx={80} ry={60} fill="#050308" />
      <K.BlankEyes x={0} y={-40} s={1.6} t={t} />
    </g>
    <Tag x={960} y={170} t={t} text="AS SACRIFICE" w={280} />
    <DreadPulse t={t} o={0.85} />
  </g>
);

// ---------- P7S37–S40: the first page — the name fades, the new name writes ----------
export const P7S37: React.FC<ShotProps> = ({ t, len }) => {
  // notebook first page: old name fading out
  const fade = kf(t, [[0, 1], [len * 0.6, 1], [len, 0.15]]);
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1100]]), kf(t, [[0, 720], [len, 695]]), kf(t, [[0, 2.2], [len, 2.8]]))}>
      {deskTop(t)}
      <Notebook x={1150} y={740} w={640} rot={-3} gloss={[0, 3]} t={t} />
      {/* first-page name overlay — fading */}
      <g transform="translate(1150 740) rotate(-3)" opacity={fade}>
        <rect x={-260} y={-140} width={520} height={80} rx={8} fill="#F6EFDF" opacity={0.9} />
        <text x={0} y={-80} textAnchor="middle" fontFamily="Georgia" fontWeight="bold" fontSize={40} fill={K.INK} letterSpacing={4}>PREVIOUS GUARD</text>
      </g>
      <Tag x={960} y={160} t={t} text="PAGE ONE" w={240} />
      <DreadPulse t={t} o={0.5} />
    </g>
  );
};

export const P7S38: React.FC<ShotProps> = ({ t, len }) => {
  // name fully faded — blank, then red ink starts
  const start = kf(t, [[0, 0], [len * 0.4, 0], [len * 0.5, 1], [len, 1]]);
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1090]]), kf(t, [[0, 715], [len, 690]]), kf(t, [[0, 2.6], [len, 3.2]]))}>
      {deskTop(t)}
      <Notebook x={1150} y={740} w={680} rot={-3} gloss={[0, 3]} t={t} />
      {/* blank space where name was */}
      <g transform="translate(1150 740) rotate(-3)">
        <rect x={-280} y={-150} width={560} height={90} rx={8} fill="#F6EFDF" opacity={0.85} />
      </g>
      {/* red name writing itself */}
      <RedName x={1150} y={705} text="CALEB VANCE" size={56} t={t} at={len * 0.35} dur={len * 0.5} />
      <DreadPulse t={t} o={0.7} />
    </g>
  );
};

export const P7S39: React.FC<ShotProps> = ({ t, len }) => {
  // the name fully written — dark red ink gleams
  const gleam = 0.4 + 0.3 * Math.sin(t * 0.18);
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1100]]), kf(t, [[0, 715], [len, 690]]), kf(t, [[0, 3.0], [len, 3.6]]))}>
      {deskTop(t)}
      <Notebook x={1150} y={740} w={680} rot={-3} gloss={[0, 3]} t={t} />
      <g transform="translate(1150 740) rotate(-3)">
        <rect x={-280} y={-150} width={560} height={90} rx={8} fill="#F6EFDF" opacity={0.85} />
      </g>
      <RedName x={1150} y={705} text="CALEB VANCE" size={56} t={t} at={0} dur={1} />
      {/* red ink gleam */}
      <ellipse cx={1150} cy={700} rx={200} ry={50} fill="#8E2E26" opacity={gleam * 0.2} />
      <circle cx={1080} cy={690} r={8} fill="#C45A4A" opacity={gleam} />
      <circle cx={1220} cy={710} r={6} fill="#C45A4A" opacity={gleam * 0.8} />
      <Tag x={960} y={160} t={t} text="NEW GUARD" w={260} />
      <DreadPulse t={t} o={0.85} />
    </g>
  );
};

// ---------- P7S40: "Caleb Vance" — final beat, fade to dark ----------
export const P7S40: React.FC<ShotProps> = ({ t, len }) => {
  const fadeK = clamp((t - len * 0.4) / (len * 0.55));
  return (
    <>
      <g transform={camT(kf(t, [[0, 1150], [len, 1120]]), kf(t, [[0, 720], [len, 700]]), kf(t, [[0, 3.2], [len, 3.8]]))}>
        {deskTop(t)}
        <Notebook x={1150} y={740} w={720} rot={-3} gloss={[0, 3]} t={t} />
        <g transform="translate(1150 740) rotate(-3)">
          <rect x={-300} y={-160} width={600} height={96} rx={8} fill="#F6EFDF" opacity={0.9} />
        </g>
        <RedName x={1150} y={700} text="CALEB VANCE" size={64} t={t} at={0} dur={1} />
        {/* red ink pulsing like a heartbeat */}
        <circle cx={1150} cy={700} r={30 + Math.sin(t * 0.3) * 15} fill="none" stroke="#8E2E26" strokeWidth={4} opacity={0.4 + 0.2 * Math.sin(t * 0.3)} />
        <ArthurPeek t={t} />
        <DreadPulse t={t} o={0.9} />
      </g>
      {/* closing fade to dark — bookend */}
      <FadeBlack k={fadeK} color="#0E0C1E" max={0.97} />
    </>
  );
};

/** Arthur's silhouette intruding at frame edge in the final shot. */
const ArthurPeek: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(${kf(t, [[0, 2400], [60, 2100], [200, 2050]])} 500)`} opacity={clamp((t - 40) / 60) * 0.6}>
    <Hero look={ARTHUR} pose={{
      ...idle(0, 0, 1.3, { yaw: 0.6, look: -0.5, expr: 'smug', armL: { a: 10, b: -8 }, armR: { a: 14, b: -10 } }),
      ...faceAt(t, [[0, 'smug']]),
    }} rimId="rimA" shadow={0} />
  </g>
);

export const p7c4Shots: ShotMap = {
  P7S32, P7S33, P7S34, P7S35, P7S36, P7S37, P7S38, P7S39, P7S40,
};
