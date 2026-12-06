import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p4c1 — the light dies, the scrap is found (P4S1–P4S13, 384.2–435.8 s).
// Design: GasStore goes near-dark (emergency spill only); Caleb crosses to the tool
// shelf, phone flashlight cone as a world-space spotlight; PaperScrap pulled from the
// shelf gap. Depth: dark store → mid characters → counter occluder. Keyframe budget:
// flicker curves, flashlight cone sway, dust in beam, head-tilt reading, page reveal.

const {
  GasStore, LotThroughGlass, Notebook, PaperScrap, CounterFace, CounterProps, Glow, Dust,
  CALEB, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, walkPose, joints, toWorld, Hero, Tag, Sparkle, DreadPulse, Say,
} = K;

const caleb = (t: number, expr: Pose['expr'], look = 0.5, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1150, 790, 0.98, { yaw: -0.5, look, expr, armL: { a: 12, b: -8 }, armR: { a: 16, b: -10 }, ...extra }),
  ...faceAt(t, [[0, expr]]),
});

/** Phone flashlight: cone polygon + pool of light + hand glow. */
const Flashlight = ({ x, y, ang, len = 700, o = 1 }: { x: number; y: number; ang: number; len?: number; o?: number }) => {
  const spread = 0.32;
  const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
  const p1x = x + Math.cos(ang - spread) * len, p1y = y + Math.sin(ang - spread) * len;
  const p2x = x + Math.cos(ang + spread) * len, p2y = y + Math.sin(ang + spread) * len;
  return (
    <g opacity={o}>
      <polygon points={`${x},${y} ${p1x},${p1y} ${p2x},${p2y}`} fill="#FFEFC4" opacity={0.14} />
      <polygon points={`${x},${y} ${p1x},${p1y} ${p2x},${p2y}`} fill="#FFF6D8" opacity={0.07} />
      <circle cx={x2} cy={y2} r={90} fill="#FFF3C4" opacity={0.12} />
      <circle cx={x} cy={y} r={14} fill="#FFF8DC" opacity={0.9} />
    </g>
  );
};

/** Near-dark store with emergency spill through glass. */
const darkStore = (t: number, id: string, spill = 0.35) => (
  <GasStore t={t + 710} id={id} dark={0.85} tubes={0.12}
    out={
      <g>
        <rect x={480} y={310} width={840} height={350} fill="#070A14" />
        <rect x={480} y={520} width={840} height={140} fill="#3A4568" opacity={spill} />
        <rect x={480} y={600} width={840} height={60} fill="#181C30" />
      </g>
    } />
);

// ---------- P4S1: 1:50 — fluorescent flickers ----------
export const P4S1: React.FC<ShotProps> = ({ t, len }) => {
  const flick = Math.sin(t * 0.9) > 0.6 ? 0.5 : Math.sin(t * 2.3) > 0.85 ? 0.15 : 1;
  return (
    <g transform={camT(kf(t, [[0, 1250], [len, 1200]]), kf(t, [[0, 600], [len, 585]]), kf(t, [[0, 1.4], [len, 1.65]]))}>
      <GasStore t={t + 710} id="gs401" dark={0.4} tubes={flick} out={<LotThroughGlass t={t} neon={0.5} />} />
      <Hero look={CALEB} pose={caleb(t, 'tired', 0.6)} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} />
      <Tag x={960} y={140} t={t} text="01:50" w={220} />
    </g>
  );
};

// ---------- P4S2: it dies completely ----------
export const P4S2: React.FC<ShotProps> = ({ t, len }) => {
  const flick = Math.max(0, Math.sin(t * 1.7)) > 0.92 ? 0.25 : 0.05;
  return (
    <g transform={camT(kf(t, [[0, 1200], [len, 1160]]), kf(t, [[0, 590], [len, 575]]), kf(t, [[0, 1.3], [len, 1.55]]))}>
      <GasStore t={t + 720} id="gs402" dark={0.9} tubes={flick} out={<LotThroughGlass t={t} neon={0.25} dark={0.5} />} />
      <Hero look={CALEB} pose={caleb(t, 'shock', 0.7)} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} />
      {/* dying tube flash */}
      <rect x={500} y={300} width={840} height={60} fill="#D8ECFF" opacity={Math.max(0, Math.sin(t * 1.7) - 0.9) * 0.5} />
      <DreadPulse t={t} o={0.2} />
    </g>
  );
};

// ---------- P4S3: "spare is on the hook by 2 AM" — he grabs phone ----------
export const P4S4: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'worried', 0.5) },
    { f: len * 0.4, p: { armR: { a: 45, b: -20 }, handR: 'open', look: -0.6 } },
    { f: len, p: { armR: { a: 20, b: -12 }, x: 1000 } },
  ]);
  const ang = -0.5 + Math.sin(t * 0.07) * 0.04;
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1000]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 1.5], [len, 1.85]]))}>
      {darkStore(t, 'gs403', 0.3)}
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.3} />
      {/* flashlight from his hand toward the tool shelf */}
      <Flashlight x={1040} y={660} ang={ang} len={650} o={0.9} />
      {/* bulb hook silhouette far right */}
      <g transform="translate(1700 380)">
        <line x1={0} y1={-60} x2={0} y2={30} stroke="#5A6274" strokeWidth={6} />
        <circle cy={40} r={16} fill="#8FD3FF" opacity={0.5} />
      </g>
    </g>
  );
};

// ---------- P4S3: "the spare is on the hook by 2 AM" — he reaches for his phone ----------
export const P4S3: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'worried', -0.5, { armL: { a: 15, b: -10 }, armR: { a: 18, b: -12 } }) },
    { f: len * 0.5, p: { look: 0.6, armR: { a: 35, b: -18 }, handR: 'open' } },
    { f: len, p: { armR: { a: 20, b: -12 } } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1200], [len, 1140]]), kf(t, [[0, 600], [len, 580]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
      {darkStore(t, 'gs403a', 0.3)}
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.3} />
      {/* spare bulb hook far right, still dark */}
      <g transform="translate(1720 370)">
        <line x1={0} y1={-50} x2={0} y2={40} stroke="#5A6274" strokeWidth={6} />
        <circle cy={50} r={15} fill="#3A4254" opacity={0.9} />
      </g>
      <Tag x={960} y={150} t={t} text="02:00" w={200} />
    </g>
  );
};

export const P4S5: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'worried', -0.6, { armL: { a: 60, b: -35 }, armR: { a: 65, b: -38 }, handL: 'open', handR: 'open', y: 800 }) },
    { f: len * 0.6, p: { armL: { a: 50, b: -30 }, armR: { a: 55, b: -33 }, y: 800 + Math.sin(t * 0.2) * 3 } },
    { f: len, p: { armR: { a: 60, b: -36 } } },
  ]);
  const ang = -2.4 + Math.sin(t * 0.11) * 0.06;
  return (
    <g transform={camT(kf(t, [[0, 750], [len, 680]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
      {darkStore(t, 'gs405', 0.25)}
      <Hero look={CALEB} pose={pose} rimId="rimL" shadow={0} />
      <Flashlight x={640} y={700} ang={ang} len={420} o={0.95} />
      {/* shelf gap where the scrap hides */}
      <g transform="translate(430 780)">
        <rect x={-40} y={-200} width={80} height={400} fill="#3A2E1E" stroke={K.INK} strokeWidth={5} />
        <PaperScrap x={10} y={60} w={70} rot={15} t={t} dark={0.5} />
      </g>
      <Dust seed={1} t={t} n={10} x0={500} y0={560} w={500} h={300} o={0.3} />
    </g>
  );
};

export const P4S6: React.FC<ShotProps> = ({ t, len }) => {
  const touch = kf(t, [[0, 0], [len * 0.4, 1], [len, 1]]);
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'neutral', -0.6, { armR: { a: 70, b: -40 }, handR: 'open', x: 900 }) },
    { f: len * 0.5, p: { armR: { a: 72, b: -42 }, look: -0.75, expr: 'shock' } },
    { f: len, p: { expr: 'shock' } },
  ]);
  const ang = -2.45 + Math.sin(t * 0.13) * 0.04;
  return (
    <g transform={camT(kf(t, [[0, 700], [len, 640]]), kf(t, [[0, 650], [len, 625]]), kf(t, [[0, 2.0], [len, 2.4]]))}>
      {darkStore(t, 'gs406', 0.22)}
      <Hero look={CALEB} pose={pose} rimId="rimL" shadow={0} />
      <Flashlight x={600} y={690} ang={ang} len={380} o={0.95} />
      {/* fingers closing on the scrap */}
      <g transform="translate(470 740)">
        <PaperScrap x={0} y={0} w={60} rot={20} t={t} dark={0.3} />
        <path d="M -14 -10 Q 0 -22 14 -10 L 12 6 Q 0 12 -12 6 Z" fill="#EAC9A6" stroke={K.INK} strokeWidth={3.5} opacity={touch} />
      </g>
      <Dust seed={2} t={t} n={12} x0={480} y0={540} w={500} h={320} o={0.35} />
    </g>
  );
};

export const P4S7: React.FC<ShotProps> = ({ t, len }) => {
  // the crumpled ball revealed in the beam
  return (
    <g transform={camT(kf(t, [[0, 560], [len, 520]]), kf(t, [[0, 720], [len, 700]]), kf(t, [[0, 2.6], [len, 3.0]]))}>
      {darkStore(t, 'gs407', 0.2)}
      {/* big crumpled paper in the gap */}
      <g transform="translate(480 740)">
        <path d="M -46 -30 Q -20 -52 10 -40 Q 44 -30 40 -2 Q 50 26 12 34 Q -20 46 -40 22 Q -56 0 -46 -30 Z" fill={K.PAPER} stroke={K.INK} strokeWidth={4} />
        <path d="M -30 -18 Q -6 -30 16 -20 M -34 8 Q -4 20 22 12 M -8 -34 Q 2 -10 -4 24" fill="none" stroke="#B8AC8E" strokeWidth={3} opacity={0.8} />
        <path d="M -20 30 Q 10 40 34 24" fill="none" stroke="#B8AC8E" strokeWidth={3} opacity={0.7} />
      </g>
      <Flashlight x={640} y={660} ang={-2.5} len={400} o={0.9} />
      <Dust seed={3} t={t} n={14} x0={460} y0={520} w={480} h={340} o={0.4} />
    </g>
  );
};

// ---------- P4S8–S10: pulled out, smoothed, torn page ----------
export const P4S8: React.FC<ShotProps> = ({ t, len }) => {
  const pull = kf(t, [[0, 0], [len * 0.5, -26], [len, -18]]);
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'neutral', -0.55, { armL: { a: 40, b: -24 }, armR: { a: 45, b: -26 }, handL: 'open', handR: 'open' }) },
    { f: len * 0.5, p: { armL: { a: 30, b: -18 }, armR: { a: 35, b: -20 }, y: 790 + pull } },
    { f: len, p: { armL: { a: 25, b: -14 }, armR: { a: 30, b: -16 } } },
  ]);
  const ang = -0.35 + Math.sin(t * 0.1) * 0.05;
  return (
    <g transform={camT(kf(t, [[0, 800], [len, 760]]), kf(t, [[0, 630], [len, 610]]), kf(t, [[0, 1.8], [len, 2.1]]))}>
      {darkStore(t, 'gs408', 0.25)}
      <Hero look={CALEB} pose={pose} rimId="rimL" shadow={0} />
      <Flashlight x={900} y={640} ang={ang} len={560} o={0.95} />
      {/* scrap in his hands being smoothed */}
      <g transform={`translate(${640 + pull * 0.4} ${620 + pull}) rotate(${-8 + Math.sin(t * 0.15) * 3})`}>
        <PaperScrap x={0} y={0} w={130} rot={0} t={t} dark={0.15} />
      </g>
      <Dust seed={4} t={t} n={10} x0={560} y0={480} w={500} h={300} o={0.3} />
    </g>
  );
};

export const P4S9: React.FC<ShotProps> = ({ t, len }) => {
  // close on the ragged torn page under the beam
  return (
    <g transform={camT(kf(t, [[0, 640], [len, 600]]), kf(t, [[0, 660], [len, 640]]), kf(t, [[0, 3.0], [len, 3.4]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#14100E" />
      <polygon points="700,540 1800,500 2200,1000 300,1040" fill="#3E3226" />
      {/* torn page, big */}
      <g transform="translate(1150 700) rotate(-4)">
        <path d="M -260 -180 L 240 -190 L 255 -60 L 235 40 L 250 150 L -250 160 L -240 40 L -255 -50 Z"
          fill={K.PAPER} stroke={K.INK} strokeWidth={5} />
        {/* ragged edge hints + faded ink lines */}
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={-210} y1={-140 + i * 62} x2={210} y2={-138 + i * 62} stroke="#8A7E68" strokeWidth={4} opacity={0.55} strokeLinecap="round" />
        ))}
        {/* old red ink smudge */}
        <path d="M -60 60 q 60 -20 120 6" fill="none" stroke="#8E3B30" strokeWidth={5} opacity={0.4} />
      </g>
      <Flashlight x={1500} y={560} ang={-2.6} len={500} o={0.85} />
      <Glow x={1150} y={700} r={300} o={0.2} />
    </g>
  );
};

export const P4S10: React.FC<ShotProps> = ({ t, len }) => {
  // notebook on counter vs the scrap — edges match
  return (
    <g transform={camT(kf(t, [[0, 1050], [len, 1000]]), kf(t, [[0, 700], [len, 680]]), kf(t, [[0, 1.6], [len, 1.9]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#2E241A" />
      <polygon points="600,560 1700,530 2100,1060 -100,1080" fill="#5A4630" />
      <Notebook x={1350} y={720} w={560} rot={2} gloss={[0, 3]} t={t} />
      {/* torn stub at notebook's spine */}
      <g transform="translate(1080 620) rotate(-6)">
        <path d="M -40 -120 L 30 -110 L 20 100 L -46 90 Z" fill={K.PAPER} stroke={K.INK} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={-32} y1={-90 + i * 48} x2={22} y2={-88 + i * 48} stroke="#8A7E68" strokeWidth={3} opacity={0.6} />
        ))}
      </g>
      {/* matching torn page beside it */}
      <g transform="translate(760 760) rotate(-10)">
        <path d="M -90 -130 L 100 -120 L 110 20 L 95 110 L -95 120 L -105 10 Z" fill={K.PAPER} stroke={K.INK} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={-70} y1={-100 + i * 55} x2={80} y2={-98 + i * 55} stroke="#8A7E68" strokeWidth={3} opacity={0.6} />
        ))}
      </g>
      {/* dashed match line */}
      <path d="M 860 640 Q 980 560 1060 600" fill="none" stroke="#FFE9B0" strokeWidth={3} strokeDasharray="10 8" opacity={0.6 + 0.2 * Math.sin(t * 0.2)} />
    </g>
  );
};

// ---------- P4S11–S13: white light, compare, blood runs cold ----------
export const P4S11: React.FC<ShotProps> = ({ t, len }) => {
  // harsh white beam on the old page
  const harsh = kf(t, [[0, 0.5], [len * 0.4, 1], [len, 1]]);
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1120]]), kf(t, [[0, 700], [len, 680]]), kf(t, [[0, 2.4], [len, 2.8]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#1A1612" />
      <polygon points="700,540 1800,500 2200,1000 300,1040" fill="#4E4030" />
      <g transform="translate(1150 700) rotate(-4)">
        <path d="M -260 -180 L 240 -190 L 255 -60 L 235 40 L 250 150 L -250 160 L -240 40 L -255 -50 Z"
          fill={K.PAPER} stroke={K.INK} strokeWidth={5} />
        {/* faded but readable red-ink lines — rule 4 text */}
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={-210} y1={-140 + i * 62} x2={i < 3 ? 160 : 60} y2={-138 + i * 62}
            stroke={i === 0 ? '#8E3B30' : '#8A7E68'} strokeWidth={i === 0 ? 6 : 4} opacity={0.75} strokeLinecap="round" />
        ))}
      </g>
      <Flashlight x={1600} y={540} ang={-2.7} len={460} o={harsh} />
      <rect x={-400} y={-400} width={2800} height={1900} fill="#FFF" opacity={0.05 * harsh} />
    </g>
  );
};

export const P4S12: React.FC<ShotProps> = ({ t, len }) => {
  // side by side: scrap (left) vs notebook rule 4 (right) — same handwriting
  const match = kf(t, [[0, 0], [len * 0.5, 1], [len, 1]]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 680], [len, 665]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#2E241A" />
      <polygon points="500,560 1700,530 2100,1060 -100,1080" fill="#5A4630" />
      <Glow x={960} y={720} r={380} o={0.3} />
      {/* scrap */}
      <g transform="translate(700 720) rotate(-8)">
        <path d="M -140 -110 L 130 -100 L 140 30 L 125 100 L -135 110 L -145 20 Z" fill={K.PAPER} stroke={K.INK} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={-110} y1={-80 + i * 50} x2={i === 3 ? 40 : 105} y2={-78 + i * 50} stroke="#8A7E68" strokeWidth={3} opacity={0.7} />
        ))}
      </g>
      <Tag x={700} y={520} t={t} text="ORIGINAL" w={200} />
      {/* notebook */}
      <g transform="translate(1250 720) rotate(3)">
        <Notebook x={0} y={0} w={420} rot={0} gloss={[0, 3]} t={t} />
      </g>
      <Tag x={1250} y={520} t={t} text="NOTEBOOK" w={220} />
      {/* connection pulse */}
      {match > 0 && <path d="M 850 700 Q 975 640 1120 680" fill="none" stroke="#FFE9B0" strokeWidth={4} strokeDasharray="12 8" opacity={0.4 + 0.3 * Math.sin(t * 0.25)} />}
    </g>
  );
};

export const P4S13: React.FC<ShotProps> = ({ t, len }) => {
  // Caleb's face — blood runs cold
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'shock', 0.5, { armL: { a: 20, b: -12 }, armR: { a: 24, b: -14 } }) },
    { f: len * 0.5, p: { expr: 'worried', look: 0.7, headTilt: 8 } },
    { f: len, p: { headTilt: 10, look: 0.75 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1420], [len, 1360]]), kf(t, [[0, 580], [len, 555]]), kf(t, [[0, 2.3], [len, 2.7]]))}>
      {darkStore(t, 'gs413', 0.2)}
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <DreadPulse t={t} o={0.45} />
      {/* cold blue spill on his face */}
      <ellipse cx={1400} cy={620} rx={200} ry={120} fill="#8FB8FF" opacity={0.08 + 0.04 * Math.sin(t * 0.1)} />
    </g>
  );
};

export const p4c1Shots: ShotMap = {
  P4S1, P4S2, P4S3, P4S4, P4S5, P4S6, P4S7, P4S8, P4S9, P4S10, P4S11, P4S12, P4S13,
};
