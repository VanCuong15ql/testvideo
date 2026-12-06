import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p7c3 — three years missing (P7S23–P7S31, 839.3–867.2 s).
// Design: cop delivers the facts (missing-person file, contract signature).
// Inserts: case-folder close-up, contract with "Arthur Pendleton" signature,
// ink that gleams like morning sun. Keyframe budget: file open, signature trace,
// ink sheen sweep, cop's stare, Caleb's dawning horror.

const {
  GasStore, LotThroughGlass, Snow, Glow, Dust, Notebook,
  CALEB, COP, ARTHUR, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, Hero, Tag, Sparkle, DreadPulse, Say,
} = K;

const dawnStore = (t: number, id: string) => (
  <GasStore t={t + 1590} id={id} dark={0.3} tubes={0.8}
    out={<LotThroughGlass t={t} neon={0.7} dawn />} />
);

const copLead = (t: number, x: number, y: number, look: number, expr: Pose['expr'], extra: Partial<Pose> = {}): Pose => ({
  ...idle(x, y, 0.95, { yaw: look * 0.3, look, expr, armL: { a: 10, b: -8 }, armR: { a: 12, b: -10 }, ...extra }),
  ...faceAt(t, [[0, expr]]),
});

const calebFloor = (t: number, expr: Pose['expr'], look = -0.6, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1500, 800, 0.9, { yaw: -0.4, look, expr, armL: { a: 40, b: -24 }, armR: { a: 45, b: -26 }, headTilt: 10, ...extra }),
  ...faceAt(t, [[0, expr]]),
});

// ---------- P7S23: missing three years, at this very station ----------
export const P7S23: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 1250], [len, 1180]]), kf(t, [[0, 590], [len, 565]]), kf(t, [[0, 1.5], [len, 1.9]]))}>
      {dawnStore(t, 'gs723')}
      <Hero look={COP} pose={copLead(t, 950, 840, 0.5, 'neutral')} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={copLead(t, 830, 855, 0.4, 'neutral')} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={calebFloor(t, 'shock', -0.8)} rimId="rimC" shadow={0} />
      <K.CounterFace />
    </g>
    <Say x={1050} y={280} tx={950} ty={640} text="Arthur Pendleton mất tích 3 năm trước — ngay tại trạm này." at={2} until={len - 2} t={t} maxW={560} fs={38} />
  </>
);

// ---------- P7S24–S25: exactly three years ago, file on my desk ----------
export const P7S24: React.FC<ShotProps> = ({ t, len }) => {
  // calendar/year insert
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 600], [len, 580]]), kf(t, [[0, 1.2], [len, 1.5]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#1E1A14" />
      <polygon points="600,540 1700,520 2000,940 400,960" fill="#3E3226" />
      {/* desk calendar page */}
      <g transform="translate(960 620)">
        <rect x={-300} y={-200} width={600} height={400} rx={12} fill="#F4EEE0" stroke={K.INK} strokeWidth={6} />
        <rect x={-300} y={-200} width={600} height={80} rx={12} fill="#B4543F" />
        <text x={0} y={-140} textAnchor="middle" fontFamily="Arial" fontWeight="bold" fontSize={52} fill="#F4EEE0">3 YEARS AGO</text>
        <text x={0} y={-60} textAnchor="middle" fontFamily="Arial" fontSize={34} fill={K.INK}>ROUTE 99 GAS STATION</text>
        <text x={0} y={40} textAnchor="middle" fontFamily="Arial" fontSize={28} fill="#8A7E68">NIGHT SHIFT · MISSING</text>
      </g>
      <Tag x={960} y={170} t={t} text="CASE FILE" w={240} />
      <DreadPulse t={t} o={0.4} />
    </g>
  );
};

export const P7S25: React.FC<ShotProps> = ({ t, len }) => {
  // case folder on cop's desk — papers, photo
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.4], [len, 1.8]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#241E18" />
      <polygon points="500,560 1700,540 2000,980 300,1000" fill="#3E3226" />
      {/* folder */}
      <g transform="translate(960 640) rotate(-3)">
        <rect x={-340} y={-220} width={680} height={440} rx={14} fill="#D8C9A8" stroke={K.INK} strokeWidth={6} />
        <rect x={-340} y={-220} width={680} height={70} rx={14} fill="#B8A888" stroke={K.INK} strokeWidth={4} />
        <text x={0} y={-172} textAnchor="middle" fontFamily="Arial" fontWeight="bold" fontSize={30} fill={K.INK}>MISSING PERSON</text>
        {/* photo */}
        <rect x={-200} y={-110} width={180} height={220} rx={8} fill="#F4EEE0" stroke={K.INK} strokeWidth={4} />
        {/* silhouette in photo */}
        <ellipse cx={-110} cy={-40} rx={40} ry={50} fill="#3A3448" />
        <path d="M -160 -10 Q -165 60 -140 110 L -80 110 Q -55 60 -50 -10 Q -100 -30 -160 -10 Z" fill="#3A3448" />
        <text x={0} y={140} textAnchor="middle" fontFamily="Arial" fontSize={28} fill={K.INK}>ARTHUR PENDLETON</text>
        <text x={0} y={185} textAnchor="middle" fontFamily="Arial" fontSize={24} fill="#8A7E68">3 YEARS · NO BODY FOUND</text>
      </g>
      <Glow x={960} y={640} r={320} o={0.25} />
    </g>
  );
};

// ---------- P7S26–S28: Caleb freezes — contract signature ----------
export const P7S26: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebFloor(t, 'neutral', -0.7) },
    { f: len * 0.5, p: { expr: 'shock', look: -0.85, headTilt: -6 } },
    { f: len, p: { look: -0.9, expr: 'shock' } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1400], [len, 1340]]), kf(t, [[0, 585], [len, 558]]), kf(t, [[0, 2.6], [len, 3.1]]))}>
      {dawnStore(t, 'gs726')}
      <Hero look={COP} pose={copLead(t, 950, 840, 0.5, 'neutral')} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={copLead(t, 830, 855, 0.4, 'neutral')} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={pose} rimId="rimC" shadow={0} />
      <K.CounterFace />
      <DreadPulse t={t} o={0.7} />
    </g>
  );
};

export const P7S27: React.FC<ShotProps> = ({ t, len }) => {
  // he looks down at the labor contract
  const pose = poseAt(t, [
    { f: 0, p: calebFloor(t, 'neutral', -0.7, { headTilt: 8 }) },
    { f: len * 0.6, p: { look: -0.4, headTilt: 16, y: 800 + 15 } },
    { f: len, p: { headTilt: 14 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1300], [len, 1220]]), kf(t, [[0, 620], [len, 590]]), kf(t, [[0, 1.8], [len, 2.3]]))}>
      {dawnStore(t, 'gs727')}
      <Hero look={COP} pose={copLead(t, 950, 840, 0.5, 'neutral')} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={copLead(t, 830, 855, 0.4, 'neutral')} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={pose} rimId="rimC" shadow={0} />
      {/* contract on floor in front of him */}
      <g transform="translate(1500 860) rotate(6)">
        <rect x={-160} y={-110} width={320} height={220} rx={8} fill={K.PAPER} stroke={K.INK} strokeWidth={4} />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={-130} y1={-80 + i * 36} x2={130 - i * 10} y2={-80 + i * 36} stroke="#8A7E68" strokeWidth={3} opacity={0.6} />
        ))}
        {/* signature scrawl */}
        <path d="M -100 60 q 40 -30 80 0 q 30 20 -10 30 q -60 10 -80 -10 q -10 -15 10 -20" fill="none" stroke="#1A3A8E" strokeWidth={4} opacity={0.85} />
      </g>
      <K.CounterFace />
    </g>
  );
};

export const P7S28: React.FC<ShotProps> = ({ t, len }) => {
  // the signature — "Arthur Pendleton" written before he left
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 2.0], [len, 2.5]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#241E18" />
      <polygon points="500,560 1700,540 2000,980 300,1000" fill="#3E3226" />
      {/* contract close-up */}
      <g transform="translate(960 640) rotate(-3)">
        <rect x={-380} y={-260} width={760} height={520} rx={12} fill={K.PAPER} stroke={K.INK} strokeWidth={6} />
        <text x={0} y={-200} textAnchor="middle" fontFamily="Arial" fontWeight="bold" fontSize={36} fill={K.INK}>LABOR CONTRACT</text>
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={-320} y1={-140 + i * 44} x2={320 - i * 30} y2={-140 + i * 44} stroke="#8A7E68" strokeWidth={4} opacity={0.6} />
        ))}
        <text x={0} y={80} textAnchor="middle" fontFamily="Arial" fontSize={26} fill="#8A7E68">SIGNED BEFORE DEPARTURE</text>
        {/* signature — Arthur Pendleton */}
        <g transform="translate(0 150)">
          <path d="M -260 0 q 60 -40 120 -10 q 50 25 110 -5 q 40 -20 80 10 q 30 20 -20 40 q -80 30 -160 10 q -80 -15 -130 -25 Z"
            fill="none" stroke="#1A3A8E" strokeWidth={6} strokeLinecap="round" />
          <text x={0} y={-20} textAnchor="middle" fontFamily="Georgia" fontStyle="italic" fontSize={38} fill="#1A3A8E">Arthur Pendleton</text>
        </g>
      </g>
      {/* ink gleam like morning sun */}
      <ellipse cx={960} cy={790} rx={200} ry={40} fill="#FFD9A0" opacity={0.3 + 0.15 * Math.sin(t * 0.15)} />
      <Tag x={960} y={160} t={t} text="SIGNED: ARTHUR PENDLETON" w={480} />
      <DreadPulse t={t} o={0.7} />
    </g>
  );
};

// ---------- P7S29–S31: ink gleams like morning sun, same handwriting ----------
export const P7S29: React.FC<ShotProps> = ({ t, len }) => {
  // ink sheen sweep across signature
  const sweep = (t * 0.06) % 1;
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 930]]), kf(t, [[0, 640], [len, 620]]), kf(t, [[0, 2.6], [len, 3.1]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#241E18" />
      <polygon points="500,560 1700,540 2000,980 300,1000" fill="#3E3226" />
      <g transform="translate(960 640) rotate(-3)">
        <rect x={-380} y={-260} width={760} height={520} rx={12} fill={K.PAPER} stroke={K.INK} strokeWidth={6} />
        <path d="M -260 150 q 60 -40 120 -10 q 50 25 110 -5 q 40 -20 80 10 q 30 20 -20 40 q -80 30 -160 10 q -80 -15 -130 -25 Z"
          fill="none" stroke="#1A3A8E" strokeWidth={6} strokeLinecap="round" />
        <text x={0} y={130} textAnchor="middle" fontFamily="Georgia" fontStyle="italic" fontSize={38} fill="#1A3A8E">Arthur Pendleton</text>
        {/* morning-sun sheen band sweeping */}
        <rect x={-380 + sweep * 760} y={-260} width={140} height={520} fill="#FFD9A0" opacity={0.25} />
      </g>
      <Glow x={960} y={640} r={320} o={0.3} />
    </g>
  );
};

export const P7S30: React.FC<ShotProps> = ({ t, len }) => {
  // extreme close on ink — blue-black, glossy
  const glint = 0.5 + 0.4 * Math.sin(t * 0.2);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 930]]), kf(t, [[0, 660], [len, 640]]), kf(t, [[0, 4.0], [len, 4.6]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#1E1A14" />
      <polygon points="500,560 1700,540 2000,980 300,1000" fill="#3E3226" />
      <g transform="translate(960 680) rotate(-3)">
        <rect x={-300} y={-160} width={600} height={320} rx={10} fill={K.PAPER} stroke={K.INK} strokeWidth={5} />
        <path d="M -220 40 q 50 -30 100 -8 q 45 20 95 -4 q 35 -18 70 8 q 25 18 -18 34 q -70 26 -140 8 q -70 -14 -107 -20 Z"
          fill="none" stroke="#1A3A8E" strokeWidth={7} strokeLinecap="round" />
        {/* ink glint */}
        <circle cx={-40} cy={30} r={8} fill="#FFF" opacity={glint} />
        <circle cx={60} cy={20} r={6} fill="#FFF" opacity={glint * 0.8} />
      </g>
      <Tag x={960} y={160} t={t} text="INK LIKE MORNING SUN" w={380} />
    </g>
  );
};

export const P7S31: React.FC<ShotProps> = ({ t, len }) => {
  // side-by-side: contract signature vs notebook's rewritten rules — same hand
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.7], [len, 2.1]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#241E18" />
      <polygon points="500,560 1700,540 2000,980 300,1000" fill="#3E3226" />
      <Glow x={960} y={700} r={380} o={0.28} />
      {/* contract signature */}
      <g transform="translate(680 700) rotate(-4)">
        <rect x={-180} y={-130} width={360} height={260} rx={10} fill={K.PAPER} stroke={K.INK} strokeWidth={4} />
        <path d="M -130 30 q 40 -26 80 -6 q 35 17 75 -3 q 28 -15 55 6 q 20 15 -15 28 q -55 21 -110 7 q -55 -11 -85 -16 Z"
          fill="none" stroke="#1A3A8E" strokeWidth={5} strokeLinecap="round" />
      </g>
      <Tag x={680} y={500} t={t} text="CONTRACT" w={200} />
      {/* notebook with rewritten rules */}
      <g transform="translate(1260 700) rotate(3)">
        <Notebook x={0} y={0} w={360} rot={0} gloss={[0, 3]} t={t} />
      </g>
      <Tag x={1260} y={500} t={t} text="RULES" w={200} />
      {/* match pulse */}
      <path d="M 880 660 Q 970 600 1100 650" fill="none" stroke="#FFD9A0" strokeWidth={4} strokeDasharray="12 8" opacity={0.5 + 0.3 * Math.sin(t * 0.2)} />
      <Tag x={960} y={160} t={t} text="SAME HAND" w={240} />
    </g>
  );
};

export const p7c3Shots: ShotMap = {
  P7S23, P7S24, P7S25, P7S26, P7S27, P7S28, P7S29, P7S30, P7S31,
};
