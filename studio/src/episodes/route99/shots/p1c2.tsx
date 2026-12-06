import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p1c2 — "4 tiếng trước" → 10 PM establishing (P1S11–P1S20, 39.7–83.4 s).
// Design: flashback wipe into the lit station at 22:00. Depth: GasLot night exterior
// (road, neon, pumps, store glow) → GasStore interior (counter, notebook, coffee).
// Keyframe budget: camera push-ins on the notebook/coin, neon flicker, snow drift,
// coffee steam, Caleb's settling pose, dust.

const {INK, 
  GasLot, GasStore, LotThroughGlass, Snow, NeonOpen, Glow, Dust, Foreground,
  CALEB, Notebook, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, joints, toWorld, Hero, Say, Tag, Sparkle, FadeBlack,
} = K;

// ---------- P1S11: "4 tiếng trước," (39.7–40.9 s) — time card beat ----------
export const P1S11: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 540, 1.0)}>
      <GasLot t={t + 111} id="lot11" time="night" neon={0.8} />
      <Tag x={960} y={160} t={t} text="22:00 — BỐN TIẾNG TRƯỚC" w={520} />
      {/* the cold-open hand's red smear fades out of the glass */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#8E1A1A" opacity={clamp(0.4 - t / 30) * 0.3} style={{ mixBlendMode: 'multiply' }} />
    </g>
  );
};

// ---------- P1S12: Caleb settles in, easy-money mindset (40.9–48.1 s) ----------
export const P1S12: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(1380, 726, 1.05, { look: -0.5, expr: 'neutral', armL: { a: 8, b: -8 }, armR: { a: 10, b: -10 } }) },
    { f: len * 0.4, p: { expr: 'tired', look: -0.6, armR: { a: 20, b: -14 } }, ease: easeOut },
    { f: len, p: { armR: { a: 14, b: -10 }, sway: 3 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1330], [len, 1300]]), kf(t, [[0, 600], [len, 580]]), kf(t, [[0, 1.5], [len, 1.7]]))}>
      <GasStore t={t + 122} id="gs12" dark={0.15} tubes={1} out={<LotThroughGlass t={t} neon={1} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <K.CounterProps t={t} />
      <Glow x={960} y={480} r={420} o={0.2} />
      <Dust t={t} seed={21} x0={500} y0={340} w={1500} h={380} n={30} o={0.4} />
    </g>
  );
};

// ---------- P1S13: the altered notebook under his hand (48.1–57.5 s) — insert ----------
export const P1S13: React.FC<ShotProps> = ({ t, len }) => {
  const push = kf(t, [[0, 1.0], [len, 1.35]]);
  return (
    <g transform={camT(kf(t, [[0, 1240], [len, 1230]]), kf(t, [[0, 780], [len, 800]]), push)}>
      {/* tabletop: counter surface seen from above-ish */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#3A2E22" />
      <polygon points="480,560 1760,540 2100,1080 -100,1080" fill="#5A4630" />
      <polygon points="480,560 1760,540 2100,1080 -100,1080" fill="#000" opacity={0.2} />
      {/* coffee mug steam */}
      <g transform="translate(1750 640)">
        <rect x={-34} y={-40} width={68} height={56} rx={10} fill="#D8D2C4" stroke={INK} strokeWidth={4} />
        <path d="M 34 -26 q 26 4 20 30" fill="none" stroke={INK} strokeWidth={6} />
        <ellipse cx={0} cy={-40} rx={34} ry={9} fill="#4A2E1C" />
        {[0, 1].map((i) => (
          <path key={i} d={`M ${-8 + i * 16} -56 q ${i ? 7 : -7} -14 0 -26`} stroke="#FFF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.35 + 0.15 * Math.sin(t * 0.12 + i * 2)} />
        ))}
      </g>
      {/* the notebook, gloss on rules 1 & 4 */}
      <Notebook x={kf(t, [[0, 1180], [len, 1150]])} y={kf(t, [[0, 780], [len, 800]])} w={560} rot={-5} gloss={[0, 3]} t={t} />
      {/* Caleb's hand entering from bottom-left, palm on the page edge */}
      <g transform={`translate(${kf(t, [[0, 700], [len * 0.5, 760], [len, 780]])} ${kf(t, [[0, 1050], [len, 1010]])})`}>
        <path d="M 0 0 Q -30 -10 -44 -40 Q -52 -66 -34 -78 Q -18 -86 0 -80 Q 20 -74 26 -50 Q 30 -26 14 -6 Z"
          fill="#EAC9A6" stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={-40 + i * 20} y={-118} width={16} height={52} rx={8} fill="#EAC9A6" stroke={INK} strokeWidth={4} transform={`rotate(${(i - 1.5) * 8} ${-32 + i * 20} -80)`} />
        ))}
      </g>
      {/* warm desk-lamp pool */}
      <Glow x={1200} y={760} r={380} o={0.35} />
    </g>
  );
};

// ---------- P1S14: "10 giờ tối." (57.5–59.4 s) — exterior beat ----------
export const P1S14: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 600, kf(t, [[0, 0.95], [len, 1.05]]))}>
      <GasLot t={t + 134} id="lot14" neon={0.9} />
      <Tag x={960} y={150} t={t} text="22:00" w={260} />
    </g>
  );
};

// ---------- P1S15: snow on the blacktop (59.4–63.5 s) — low road angle ----------
export const P1S15: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 830], [len, 800]]), kf(t, [[0, 1.5], [len, 1.75]]))}>
      <GasLot t={t + 144} id="lot15" neon={0.7} />
      <Snow t={t * 1.4} n={160} o={0.95} wind={60} />
      {/* headlight-less darkness down the road */}
      <polygon points="300,760 700,700 1250,700 1650,760" fill="#0A0C18" opacity={0.4} />
    </g>
  );
};

// ---------- P1S16: the lonesome road (63.5–67.2 s) — road recedes to black ----------
export const P1S16: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 940]]), kf(t, [[0, 720], [len, 690]]), kf(t, [[0, 1.0], [len, 1.3]]))}>
      <GasLot t={t + 154} id="lot16" neon={0.5} />
      <Snow t={t} n={120} o={0.9} wind={46} />
      {/* the road vanishing into the storm */}
      <polygon points="700,760 1250,730 1500,900 400,900" fill="#141628" opacity={0.5} />
      <Glow x={960} y={740} r={300} o={0.12} />
    </g>
  );
};

// ---------- P1S17: dozens of miles, no light, no phone signal (67.2–71.6 s) ----------
export const P1S17: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 560], [len, 530]]), kf(t, [[0, 0.8], [len, 1.0]]))}>
      <GasLot t={t + 164} id="lot17" neon={0.9} />
      <Snow t={t * 1.1} n={140} o={0.9} wind={40} />
      {/* power poles receding — no wires lit */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${420 + i * 380} ${700 - i * 18}) scale(${1 - i * 0.16})`} opacity={0.7 - i * 0.12}>
          <line x1={0} y1={0} x2={0} y2={-160} stroke="#171330" strokeWidth={8} />
          <line x1={-30} y1={-140} x2={30} y2={-140} stroke="#171330" strokeWidth={6} />
        </g>
      ))}
    </g>
  );
};

// ---------- P1S18: the station, a matchbox in the void (71.6–77.6 s) — big wide ----------
export const P1S18: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 640], [len, 620]]), kf(t, [[0, 0.72], [len, 0.82]]))}>
      <GasLot t={t + 172} id="lot18" neon={1} />
      <Snow t={t} n={120} o={0.85} wind={38} />
      {/* matchbox glow: warm spill under the canopy */}
      <ellipse cx={960} cy={790} rx={520} ry={70} fill="#FFE9B0" opacity={0.08} style={{ mixBlendMode: 'screen' }} />
    </g>
  );
};

// ---------- P1S19–S20: inside — coffee, oil, old wood (77.6–83.4 s) ----------
export const P1S19: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(1150, 600, 1.5)}>
      <GasStore t={t + 180} id="gs19" dark={0.3} tubes={1} out={<LotThroughGlass t={t} neon={0.8} />} />
      {/* slow drift across the shelf wall — the "smells" shot */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#3A2E1C" opacity={0.06} />
    </g>
  );
};

export const P1S20: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1250], [len, 1200]]), kf(t, [[0, 640], [len, 610]]), kf(t, [[0, 1.4], [len, 1.6]]))}>
      <GasStore t={t + 185} id="gs20" dark={0.25} tubes={1} out={<LotThroughGlass t={t} neon={0.9} />} />
      <K.CounterFace />
      <K.CounterProps t={t} />
      {/* steam from the coffee carafe + dust in the tube light */}
      <Dust t={t} seed={31} x0={700} y0={300} w={1200} h={400} n={36} o={0.45} />
    </g>
  );
};

export const p1c2Shots: ShotMap = {
  P1S11, P1S12, P1S13, P1S14, P1S15, P1S16, P1S17, P1S18, P1S19, P1S20,
};
