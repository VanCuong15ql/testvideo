import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p3c3 — the phone dies (P3S14–P3S19, 321.4–338.7 s).
// Design: Caleb dials the payphone/landline, signal bars die one by one; storm outside
// glass; notebook close-up as "the notebook is real". Keyframe budget: bar collapse,
// dial tone pulse, snow intensifies, head shake keys.

const {
  GasStore, LotThroughGlass, Notebook, Glow, Dust, Snow,
  CALEB, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, Hero, Tag, Sparkle, DreadPulse, Say,
} = K;

const calebAt = (t: number, expr: Pose['expr'], look = 0.5, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1400, 726, 1.0, {
    yaw: -0.45, look, expr,
    armL: { a: 10, b: -8 }, armR: { a: 14, b: -12 },
    ...extra,
  }),
  ...faceAt(t, [[0, expr]]),
});

/** Landline phone close-up on the counter with signal bars. */
const PhoneUI = ({ t, bars }: { t: number; bars: number }) => (
  <g transform="translate(1500 640)">
    <rect x={-130} y={-70} width={260} height={90} rx={18} fill="#1C1A22" stroke={K.INK} strokeWidth={5} />
    <rect x={-110} y={-52} width={160} height={30} rx={6} fill="#0C0A12" />
    {/* signal bars: top bars die first */}
    {[0, 1, 2, 3].map((i) => {
      const dead = i >= bars;
      const h = 8 + i * 5;
      return (
        <rect key={i} x={-104 + i * 22} y={-30 - h + 14} width={14} height={h}
          fill={dead ? '#2A2836' : i < 2 ? '#5ECF7A' : '#E8C95A'} opacity={dead ? 0.5 : 0.9} />
      );
    })}
    <text x={-104} y={10} fontFamily="Arial, sans-serif" fontWeight="bold" fontSize={20} fill={bars > 0 ? '#5ECF7A' : '#B4543F'}>NO SIGNAL</text>
    <path d="M 120 -30 q 60 20 30 60" fill="none" stroke="#14121C" strokeWidth={6} strokeLinecap="round" />
  </g>
);

// ---------- P3S14: he dials — "alo… alo?" ----------
export const P3S14: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebAt(t, 'worried', 0.6, { armR: { a: 40, b: -18 }, handR: 'open' }) },
    { f: len * 0.5, p: { armR: { a: 45, b: -16 }, look: 0.7 } },
    { f: len, p: { armR: { a: 10, b: -8 } } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1320], [len, 1280]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
        <GasStore t={t + 570} id="gs314" dark={0.45} tubes={0.8} out={<LotThroughGlass t={t} neon={0.6} />} />
        <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
        <K.CounterFace />
        <PhoneUI t={t} bars={4} />
      </g>
      <Say x={1120} y={330} tx={1300} ty={700} text="A lô… a lô?" at={2} until={len - 2} t={t} maxW={360} fs={42} />
    </>
  );
};

// ---------- P3S15: "tạch" — first bar dies ----------
export const P3S15: React.FC<ShotProps> = ({ t, len }) => {
  const die = kf(t, [[0, 4], [6, 3], [len, 3]]);
  return (
    <g transform={camT(kf(t, [[0, 1520], [len, 1470]]), kf(t, [[0, 660], [len, 650]]), kf(t, [[0, 2.4], [len, 2.8]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#2C2218" />
      <polygon points="1100,540 2000,500 2200,900 900,940" fill="#5A4630" />
      <Glow x={1500} y={700} r={380} o={0.3} />
      <PhoneUI t={t} bars={Math.floor(die)} />
      <Tag x={960} y={180} t={t} text="TẠCH" w={180} />
    </g>
  );
};

// ---------- P3S16: blizzard cuts all lines ----------
export const P3S16: React.FC<ShotProps> = ({ t, len }) => {
  const bars = kf(t, [[0, 3], [8, 2], [16, 1], [24, 0], [len, 0]]);
  return (
    <g transform={camT(kf(t, [[0, 1480], [len, 1440]]), kf(t, [[0, 650], [len, 640]]), kf(t, [[0, 2.6], [len, 3.0]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#23201C" />
      <polygon points="1050,540 2050,500 2250,920 850,960" fill="#4E3E2E" />
      <Glow x={1500} y={700} r={360} o={0.26} />
      {/* storm outside the window behind */}
      <rect x={1150} y={330} width={560} height={240} fill="#0C1020" opacity={0.85} />
      <Snow t={t * 1.6} n={90} o={0.95} wind={70} x0={1150} y0={330} w={560} h={240} />
      <PhoneUI t={t} bars={Math.floor(bars)} />
    </g>
  );
};

// ---------- P3S17: Caleb — "the storm cut everything" ----------
export const P3S17: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebAt(t, 'shock', 0.55, { armR: { a: 30, b: -14 }, handR: 'open' }) },
    { f: len * 0.4, p: { expr: 'worried', headTilt: 7, look: 0.75 } },
    { f: len, p: { armR: { a: 10, b: -8 }, look: 0.7 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1320], [len, 1280]]), kf(t, [[0, 590], [len, 565]]), kf(t, [[0, 1.8], [len, 2.1]]))}>
      <GasStore t={t + 580} id="gs317" dark={0.55} tubes={0.7} out={<LotThroughGlass t={t} neon={0.5} dark={0.5} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <PhoneUI t={t} bars={0} />
    </g>
  );
};

// ---------- P3S18: "the joke is over. the notebook is real." — notebook close ----------
export const P3S18: React.FC<ShotProps> = ({ t, len }) => {
  const push = kf(t, [[0, 1.7], [len, 2.3]]);
  const glowP = 0.5 + 0.2 * Math.sin(t * 0.12);
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1120]]), kf(t, [[0, 800], [len, 780]]), kf(t, [[0, 1.7], [len, 2.4]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#2E241A" />
      <polygon points="500,560 1700,530 2100,1060 -100,1080" fill="#5A4630" />
      <Notebook x={1150} y={800} w={700} rot={-3} gloss={[0, 3]} t={t} />
      {/* a cold-blue sheen creeping across the page */}
      <g transform="translate(1150 800) rotate(-3)" opacity={glowP}>
        <rect x={-320} y={-200} width={640} height={420} fill="#8FB8FF" opacity={0.06} />
      </g>
      <DreadPulse t={t} o={0.2} />
      <Tag x={960} y={160} t={t} text="THE NOTEBOOK IS REAL" w={360} />
    </g>
  );
};

// ---------- P3S19: Caleb's face — dread settles ----------
export const P3S19: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebAt(t, 'shock', 0.4, { armL: { a: 16, b: -10 }, armR: { a: 20, b: -12 } }) },
    { f: len * 0.55, p: { expr: 'worried', look: 0.5, headTilt: 8 } },
    { f: len, p: { look: 0.55 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1400], [len, 1350]]), kf(t, [[0, 580], [len, 560]]), kf(t, [[0, 2.2], [len, 2.5]]))}>
      <GasStore t={t + 590} id="gs319" dark={0.6} tubes={0.6} out={<LotThroughGlass t={t} neon={0.45} dark={0.55} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <DreadPulse t={t} o={0.25} />
    </g>
  );
};

export const p3c3Shots: ShotMap = { P3S14, P3S15, P3S16, P3S17, P3S18, P3S19 };
