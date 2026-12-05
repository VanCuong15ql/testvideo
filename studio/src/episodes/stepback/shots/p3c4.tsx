import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p3c4 — THE DECISION on the Street curb: Leo weighs the perfect day he's about to lose
// (speech / applause / quiz), the wagon's blinker clicks, and he takes one GIANT step backward.
// P3S29–P3S36. Sets: Street exterior; S31–S33 are dimmed "what I'd lose" memory inserts.
// Blocking: Leo stands left-of-centre at the curb (x~700, feet ~y 1020 on the road edge),
// facing right toward Sam's wagon parked at x~1560. The step back travels screen-left (-x).

const {
  Street, Wagon, Hero, Tag, FloatLabel, SnapFlash, IconTag, IC, MicStand, Paper,
  camT, kf, clamp, lerp, easeOut, easeInOut, backOut, shake,
  poseAt, faceAt, idle, LEO, INK, CREAM, Dust, Glow,
} = K;

const LEO_POS = { x: 700, y: 878, s: 1.0 };
const WAGON = { x: 1560, y: 1010, s: 1.15 };
const GROUND = 1015; // approx shoe line on the road edge

/** Leo's morning backpack — simple rounded bag with straps, stands at his feet. */
const Bag: React.FC<{ x: number; y: number; s?: number; rot?: number; c?: string }> = ({ x, y, s = 1, rot = 0, c = '#7A5A8E' }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={8} rx={62} ry={12} fill="#000" opacity={0.28} />
    <rect x={-52} y={-96} width={104} height={100} rx={26} fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-52} y={-60} width={104} height={10} fill={tint(c, 0.7)} opacity={0.8} />
    <path d="M -26 -96 Q 0 -128 26 -96" fill="none" stroke={INK} strokeWidth={6} />
    <rect x={-8} y={-84} width={16} height={22} rx={5} fill="#F2C94C" stroke={INK} strokeWidth={3} />
    {[ -30, 30 ].map((sx, i) => (
      <rect key={i} x={sx - 7} y={-92} width={14} height={86} rx={7} fill={tint(c, 0.75)} stroke={INK} strokeWidth={3} />
    ))}
  </g>
);

// tint lives on the engine; re-declare locally to keep the import surface small
function tint(hex: string, f: number): string {
  const n = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16);
    return Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f)));
  });
  return `#${((n[0] << 16) | (n[1] << 8) | n[2]).toString(16).padStart(6, '0')}`;
}

/** Giant sneaker for the foot insert — same silhouette language as the rig shoe, hand-scaled. */
const Sneaker: React.FC<{ x: number; y: number; s?: number; rot?: number; c?: string; flip?: boolean }> = ({ x, y, s = 1, rot = 0, c = '#E86A92', flip = false }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={16} rx={86} ry={16} fill="#000" opacity={0.3} />
    <path d="M -78 8 L 96 8 Q 104 8 104 16 L 100 30 Q 10 40 -82 30 Q -88 16 -78 8 Z" fill={tint(c, 0.4)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -72 -8 Q -78 8 -52 14 L 84 14 Q 100 4 96 -26 Q 72 -52 8 -52 L -42 -52 Q -62 -46 -72 -8 Z" fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 40 -44 Q 78 -38 92 -16 L 80 8 Q 50 0 32 -26 Z" fill={tint(c, 0.8)} opacity={0.9} />
    <path d="M -62 2 L 88 2" stroke={tint(c, 0.45)} strokeWidth={12} strokeLinecap="round" opacity={0.9} />
    <path d="M -30 -44 L -16 -22 M -4 -46 L 10 -24 M 22 -44 L 34 -24" stroke="#FFF" strokeWidth={6} strokeLinecap="round" opacity={0.55} />
    <path d="M -56 -40 Q -62 -6 -44 8" stroke="#FFF" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.35} />
  </g>
);

/** Dimmed "what I'd lose" memory card: dark veil + paper card + content, springs in. */
const MemoryVeil: React.FC<{ p: number; children: React.ReactNode }> = ({ p, children }) => {
  if (p <= 0) return null;
  return (
    <g>
      <rect x={-400} y={-400} width={2720} height={1900} fill="#0E0A1C" opacity={0.5 * p} />
      <g transform={`translate(960 540) scale(${0.6 + 0.4 * backOut(clamp(p * 1.6))})`} opacity={clamp(p * 2)}>
        <rect x={-760} y={-400} width={1520} height={800} rx={26} fill={CREAM} stroke={INK} strokeWidth={7} />
        <rect x={-736} y={-376} width={1472} height={752} rx={18} fill="none" stroke={INK} strokeWidth={2.5} opacity={0.3} />
        {children}
      </g>
    </g>
  );
};

// P3S29: "I looked at my morning bag." — Leo glances down at the backpack by his feet, tempted
export const P3S29: React.FC<ShotProps> = ({ t, len }) => {
  const glance = easeInOut(clamp((t - len * 0.25) / (len * 0.4)));
  const pose = poseAt(t, [
    { f: 0, p: idle(LEO_POS.x, LEO_POS.y, LEO_POS.s, { yaw: 0.45, look: 0.4, headTilt: 2, sway: 3 }) },
    { f: len * 0.45, p: { yaw: -0.15, look: -0.55, headTilt: 14, armL: { a: 34, b: -18 }, armR: { a: 18, b: -10 } } },
    { f: len * 0.75, p: { armL: { a: 44, b: -22 }, headTilt: 18 } },
    { f: len, p: { headTilt: 12, armL: { a: 40, b: -20 } } },
  ]);
  const bagBob = Math.sin(t / 7) * 2 * glance;
  return (
    <g transform={camT(kf(t, [[0, 940], [len, 900]]), 560, kf(t, [[0, 1.1], [len, 1.16]]))}>
      <Street t={t} />
      <Wagon x={WAGON.x} y={WAGON.y} s={WAGON.s} t={t} />
      {/* morning bag at his feet */}
      <Bag x={LEO_POS.x - 120} y={GROUND + 6} s={0.9} rot={-4 + bagBob * 0.4} />
      <Hero look={LEO} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [len * 0.5, 'worried'], [len * 0.85, 'tired']]) }} rimId="rimR" shadow={0.5} />
      {/* temptation arrow + thought tag */}
      <g opacity={glance}>
        <path d={`M ${LEO_POS.x - 60} ${LEO_POS.y - 330} q -30 60 -10 130`} fill="none" stroke="#FFE27A" strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" />
        <path d={`M ${LEO_POS.x - 62} ${LEO_POS.y - 200} l 4 14 l 14 2 l -10 9 l 3 14 l -11 -7 l -11 7 l 3 -14 l -10 -9 l 14 -2 Z`} fill="#FFE27A" stroke={INK} strokeWidth={3} />
      </g>
      <Tag x={LEO_POS.x - 140} y={LEO_POS.y - 380} t={t - 30} text="MORNING BAG?" />
      <Dust t={t} seed={61} x0={300} y0={700} w={1200} h={320} n={16} o={0.3} />
      <Glow x={960} y={860} r={430} kind="warm" o={0.22} />
    </g>
  );
};

// P3S30: "I stared down at my sneakers." — foot insert: giant sneakers on the curb, one toe twitching
export const P3S30: React.FC<ShotProps> = ({ t, len }) => {
  const twitch = Math.max(0, Math.sin(t / 6)) * clamp((t - 8) / 10) * 8;
  const sweat = (t * 0.8) % 30;
  return (
    <g transform={camT(960, 560, kf(t, [[0, 1.06], [len, 1.12]]))}>
      <Street t={t} />
      {/* heavy vignette so the insert reads as a close-up */}
      <rect x={-400} y={-400} width={2720} height={1900} fill="#0E0A1C" opacity={0.42} />
      {/* curb line + two giant sneakers */}
      <rect x={-400} y={880} width={2720} height={18} fill="#7A7268" opacity={0.9} />
      <Sneaker x={870} y={1006} s={2.3} rot={-3} c="#E86A92" />
      <Sneaker x={1120} y={1018} s={2.5} rot={4 + twitch * 0.3} c="#5AA9E6" flip />
      {/* toe twitch ticks */}
      {[0, 1, 2].map((i) => {
        const tt = (t * 0.9 + i * 10) % 30;
        return tt < 12 ? (
          <path key={i} d={`M ${1050 - i * 22} ${952 - i * 6} l ${10 + tt} ${-8 - i * 2}`} stroke="#FFE27A" strokeWidth={5} strokeLinecap="round" opacity={clamp(1 - tt / 12)} />
        ) : null;
      })}
      {/* nervous sweat drop */}
      <g transform={`translate(1240 ${840 + sweat * 1.4})`} opacity={clamp(1 - sweat / 30)}>
        <path d="M 0 -16 Q 12 6 0 14 Q -12 6 0 -16 Z" fill="#9EC4E8" stroke={INK} strokeWidth={3} />
      </g>
      <Tag x={960} y={240} t={t - 6} text="STILL GOT IT" />
      <FloatLabel x={1330} y={420} t={t - 40} text="tempting…" color="#FF9A8A" size={48} />
    </g>
  );
};

// P3S31: "I'd lose the perfect speech." — memory insert: tiny Leo on the gym stage, mic stand, applause glow
export const P3S31: React.FC<ShotProps> = ({ t, len }) => {
  const p = easeOut(clamp(t / 12));
  const micSway = Math.sin(t / 12) * 0.04;
  return (
    <g transform={camT(960, 545, kf(t, [[0, 1.04], [len, 1.08]]))}>
      <Street t={t} />
      <MemoryVeil p={p}>
        {/* mini gym stage inside the card */}
        <rect x={-560} y={-150} width={1120} height={330} fill="#3E4A56" />
        <rect x={-560} y={-150} width={1120} height={60} fill="#2E3842" />
        {[ -420, -140, 140, 420 ].map((wx, i) => (
          <rect key={i} x={wx - 60} y={-120} width={120} height={80} rx={8} fill="#F7DFC0" opacity={0.5} stroke={INK} strokeWidth={4} />
        ))}
        {/* red curtain + platform */}
        <rect x={-420} y={-30} width={840} height={180} fill="#8A3E4E" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={i} d={`M ${-400 + i * 88} -24 q 30 60 0 170 l 30 0 q 26 -95 0 -170 Z`} fill={i % 2 ? '#7A3545' : '#8A3E4E'} opacity={0.9} />
        ))}
        <rect x={-460} y={150} width={920} height={26} fill="#4A3524" stroke={INK} strokeWidth={4} />
        {/* tiny Leo mid-speech + mic */}
        <g transform="translate(-40 55) scale(0.62)">
          <Hero look={LEO} pose={idle(0, 0, 1, { yaw: 0.3, look: 0.5, armR: { a: 60, b: -30 }, headTilt: -4, ...faceAt(t, [[0, 'happy']]) })} shadow={0.4} />
        </g>
        <g transform={`translate(90 150) rotate(${micSway * 57.3})`}>
          <MicStand x={0} y={0} s={0.8} on={1} />
        </g>
        {/* audience silhouettes clapping */}
        {[-500, -380, 380, 500].map((ax, i) => (
          <g key={i} transform={`translate(${ax} 30) scale(0.5)`} opacity={0.85}>
            <circle cx={0} cy={-96} r={26} fill="#2C2738" />
            <path d="M -40 -70 Q 0 -96 40 -70 L 48 40 L -48 40 Z" fill="#2C2738" />
            <ellipse cx={-30 - Math.sin(t / 6 + i) * 8} cy={-60} rx={8} ry={16} fill="#2C2738" transform={`rotate(${-30 - Math.sin(t / 6 + i) * 20})`} />
            <ellipse cx={30 + Math.sin(t / 6 + i) * 8} cy={-60} rx={8} ry={16} fill="#2C2738" transform={`rotate(${30 + Math.sin(t / 6 + i) * 20})`} />
          </g>
        ))}
        <Tag x={0} y={240} t={t - 14} text="PERFECT SPEECH" />
        <Tag x={430} y={-260} t={t - 40} text="MAYA SMILES" />
      </MemoryVeil>
      <Glow x={960} y={600} r={380} kind="warm" o={0.18 * p} />
    </g>
  );
};

// P3S32: "I'd lose the applause." — memory insert: bleacher crowd mid-clap, hands a blur
export const P3S32: React.FC<ShotProps> = ({ t, len }) => {
  const p = easeOut(clamp(t / 12));
  const clap = Math.sin(t / 5);
  return (
    <g transform={camT(960, 545, kf(t, [[0, 1.04], [len, 1.08]]))}>
      <Street t={t} />
      <MemoryVeil p={p}>
        {/* bleacher tiers inside the card */}
        <rect x={-560} y={-160} width={1120} height={60} fill="#8FC7E8" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${-460 + i * 40} ${-40 + i * 90})`}>
            <rect x={0} y={0} width={920} height={22} fill="#5E6E8E" stroke={INK} strokeWidth={4} />
            <rect x={0} y={22} width={920} height={80} fill="#4A5A78" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        {/* clapping crowd: heads + oscillating hands */}
        {Array.from({ length: 9 }).map((_, i) => {
          const cx = -420 + i * 105;
          const cy = -60 + (i % 3) * 90;
          const ph = t / 5 + i * 0.9;
          return (
            <g key={i} transform={`translate(${cx} ${cy}) scale(0.62)`}>
              <circle cx={0} cy={-52} r={22} fill="#2C2738" />
              <path d="M -34 -30 Q 0 -48 34 -30 L 40 34 L -40 34 Z" fill="#2C2738" />
              {/* two clap hands meeting above the head */}
              <ellipse cx={-14 + clap * 6} cy={-86 - Math.abs(clap) * 8} rx={7} ry={13} fill="#2C2738" transform={`rotate(${-40 - clap * 30})`} />
              <ellipse cx={14 - clap * 6} cy={-86 - Math.abs(clap) * 8} rx={7} ry={13} fill="#2C2738" transform={`rotate(${40 + clap * 30})`} />
              {/* clap arcs */}
              {i % 3 === 0 ? (
                <path d={`M -26 -100 q 26 -18 52 0`} fill="none" stroke="#FFE9B0" strokeWidth={4} strokeLinecap="round" opacity={0.5 + 0.4 * clap} />
              ) : null}
            </g>
          );
        })}
        <Tag x={0} y={240} t={t - 14} text="THE APPLAUSE" />
        <Tag x={-430} y={-260} t={t - 46} text="GYM ROARS" />
      </MemoryVeil>
      <Glow x={960} y={560} r={400} kind="warm" o={0.2 * p} />
    </g>
  );
};

// P3S33: "Mr. Davis's quiz all over again on tired legs." — memory insert: desk, F-grade quiz, wobbling legs
export const P3S33: React.FC<ShotProps> = ({ t, len }) => {
  const p = easeOut(clamp(t / 12));
  const wob = Math.sin(t / 4) * 6;
  const doze = (t * 0.5) % 40;
  return (
    <g transform={camT(960, 545, kf(t, [[0, 1.04], [len, 1.08]]))}>
      <Street t={t} />
      <MemoryVeil p={p}>
        {/* classroom hint: board + desk inside the card */}
        <rect x={-560} y={-330} width={700} height={300} fill="#2E3842" stroke={INK} strokeWidth={5} />
        <text x={-210} y={-160} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={44} fontWeight={700} fill={CREAM}>HISTORY?</text>
        <line x1={-400} y1={-60} x2={100} y2={-60} stroke="#8A8A92" strokeWidth={4} opacity={0.6} />
        {/* desk */}
        <g transform="translate(140 60)">
          <rect x={-170} y={-14} width={340} height={18} rx={4} fill="#8A6242" stroke={INK} strokeWidth={4} />
          <rect x={-150} y={4} width={300} height={60} fill="#6E4C30" stroke={INK} strokeWidth={3} />
          <rect x={-130} y={-12} width={14} height={60} fill="#5E3F28" />
          <rect x={116} y={-12} width={14} height={60} fill="#5E3F28" />
        </g>
        {/* the quiz paper, graded F */}
        <g transform="translate(140 -40) rotate(-6)">
          <Paper x={0} y={0} w={220} rot={0} done grade="F" fill={1} />
        </g>
        {/* tired legs: two heavy limbs wobbling under the desk */}
        <g transform={`translate(60 ${150 + wob * 0.4})`}>
          <path d="M 0 0 L -26 90 L -40 150" stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
          <path d="M 0 0 L -26 90 L -40 150" stroke="#3A4A6A" strokeWidth={17} fill="none" strokeLinecap="round" />
          <ellipse cx={-52} cy={162} rx={34} ry={14} fill="#E86A92" stroke={INK} strokeWidth={4} transform="rotate(-8)" />
        </g>
        <g transform={`translate(230 ${150 - wob * 0.3})`}>
          <path d="M 0 0 L 30 84 L 52 138" stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
          <path d="M 0 0 L 30 84 L 52 138" stroke="#3A4A6A" strokeWidth={17} fill="none" strokeLinecap="round" />
          <ellipse cx={64} cy={150} rx={34} ry={14} fill="#5AA9E6" stroke={INK} strokeWidth={4} transform="rotate(8)" />
        </g>
        {/* dozing zzz + sweat */}
        {doze < 26 ? <text x={360} y={-160 - doze} fontFamily="Georgia,serif" fontSize={44} fill="#8A8A92" opacity={clamp(1 - doze / 26)}>z</text> : null}
        <Tag x={0} y={240} t={t - 14} text="QUIZ. AGAIN." />
        <Tag x={430} y={-260} t={t - 46} text="TIRED LEGS" />
      </MemoryVeil>
      <Glow x={960} y={600} r={380} kind="cool" o={0.16 * p} />
    </g>
  );
};

// P3S34: "The station wagon's blinker clicked on." — wide: wagon blink pulses, Leo's eyes snap toward it
export const P3S34: React.FC<ShotProps> = ({ t, len }) => {
  const blink = (t % 20) < 10 ? 1 : 0; // turn-signal click
  const notice = easeOut(clamp((t - len * 0.3) / (len * 0.3)));
  const pose = poseAt(t, [
    { f: 0, p: idle(LEO_POS.x, LEO_POS.y, LEO_POS.s, { yaw: 0.2, look: 0.1, headTilt: 4 }) },
    { f: len * 0.45, p: { yaw: 0.55 * notice, look: 0.85 * notice, headTilt: -6 * notice, armL: { a: 20, b: -12 }, armR: { a: 26, b: -16 } } },
    { f: len, p: { headTilt: -3 } },
  ]);
  const arc = (t * 0.5) % 16;
  return (
    <g transform={camT(kf(t, [[0, 980], [len, 940]]), 575, kf(t, [[0, 1.1], [len, 1.16]]))}>
      <Street t={t} />
      <Wagon x={WAGON.x} y={WAGON.y} s={WAGON.s} t={t} blink={blink} />
      {/* blinker click arcs at the rear corner */}
      {[0, 1].map((i) => {
        const tt = (arc + i * 8) % 16;
        return tt < 8 ? (
          <path key={i} d={`M ${WAGON.x - 240} ${WAGON.y - 150 - tt * 4} q -40 -30 -70 -10`} fill="none" stroke="#FFB15A" strokeWidth={6} strokeLinecap="round" opacity={clamp(1 - tt / 8)} />
        ) : null;
      })}
      <Hero look={LEO} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [len * 0.5, 'shock'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      {/* sight line Leo -> wagon blinker */}
      <line x1={LEO_POS.x + 60} y1={LEO_POS.y - 260} x2={lerp(LEO_POS.x + 60, WAGON.x - 240, notice)} y2={lerp(LEO_POS.y - 260, WAGON.y - 160, notice)} stroke="#FFE9B0" strokeWidth={3} strokeDasharray="12 10" opacity={notice * 0.6} />
      <Tag x={WAGON.x - 260} y={WAGON.y - 330} t={t - len * 0.35} text="BLINK…" />
      <IconTag t={t - len * 0.4} x={LEO_POS.x + 150} y={LEO_POS.y - 330} icon={IC.eye} r={50} />
      <Dust t={t} seed={77} x0={400} y0={720} w={1300} h={300} n={14} o={0.3} />
    </g>
  );
};

// P3S35: "I didn't hesitate." — resolve beat: Leo squares up, determined, feet planted
export const P3S35: React.FC<ShotProps> = ({ t, len }) => {
  const square = easeOut(clamp(t / 14));
  const pose = poseAt(t, [
    { f: 0, p: idle(LEO_POS.x, LEO_POS.y, LEO_POS.s, { yaw: 0.4, look: 0.3, headTilt: 6, armL: { a: 20, b: -12 }, armR: { a: 24, b: -14 } }) },
    { f: len * 0.4, p: { yaw: 0, look: 0.1, headTilt: 0, tilt: -3, legL: { a: -14, b: 4 }, legR: { a: 14, b: -4 }, armL: { a: 55, b: -35 }, armR: { a: 60, b: -38 }, handL: 'point', handR: 'point' } },
    { f: len, p: { tilt: -2, armL: { a: 50, b: -32 }, armR: { a: 55, b: -35 } } },
  ]);
  const groundDust = Math.sin(t / 5) * 4;
  return (
    <g transform={camT(kf(t, [[0, 920], [len, 880]]), 560, kf(t, [[0, 1.12], [len, 1.2]]))}>
      <Street t={t} />
      <Wagon x={WAGON.x} y={WAGON.y} s={WAGON.s} t={t} blink={(t % 20) < 10 ? 1 : 0} />
      {/* planted stance marks */}
      <ellipse cx={LEO_POS.x - 46} cy={GROUND + 14} rx={52 + groundDust} ry={10} fill={INK} opacity={0.3} />
      <ellipse cx={LEO_POS.x + 52} cy={GROUND + 14} rx={52 - groundDust} ry={10} fill={INK} opacity={0.3} />
      <Hero look={LEO} pose={{ ...pose, x: LEO_POS.x - 8 * square, ...faceAt(t, [[0, 'worried'], [len * 0.35, 'shock'], [len * 0.55, 'cool'], [len, 'cool']]) }} rimId="rimR" shadow={0.5} />
      {/* resolve burst lines */}
      {square > 0.4 ? (
        <g opacity={square}>
          {[0, 1, 2, 3].map((i) => {
            const a = -Math.PI / 2 + (i - 1.5) * 0.5;
            return <line key={i} x1={LEO_POS.x + Math.cos(a) * 130} y1={LEO_POS.y - 200 + Math.sin(a) * 130} x2={LEO_POS.x + Math.cos(a) * (190 + 20 * Math.sin(t / 4))} y2={LEO_POS.y - 200 + Math.sin(a) * (190 + 20 * Math.sin(t / 4))} stroke="#FFE9B0" strokeWidth={6} strokeLinecap="round" />;
          })}
        </g>
      ) : null}
      <IconTag t={t - len * 0.45} x={LEO_POS.x + 170} y={LEO_POS.y - 350} icon={IC.spark} r={54} />
      <Tag x={LEO_POS.x} y={LEO_POS.y - 420} t={t - len * 0.5} text="ONE STEP." />
      <Dust t={t} seed={88} x0={350} y0={760} w={900} h={260} n={14} o={0.32} />
    </g>
  );
};

// P3S36: "I took one giant step backward." — exaggerated stride screen-left, dust, snap at the end
export const P3S36: React.FC<ShotProps> = ({ t, len }) => {
  const air = Math.sin(clamp((t - 40) / 34) * Math.PI) * 26; // little hop arc
  const land = easeOut(clamp((t - 74) / 10));
  const pose = poseAt(t, [
    { f: 0, p: idle(LEO_POS.x, LEO_POS.y, LEO_POS.s, { yaw: 0.3, look: 0.5, headTilt: -4, legL: { a: -10, b: 2 }, legR: { a: 10, b: -2 }, armL: { a: 30, b: -18 }, armR: { a: 36, b: -22 } }) },
    { f: 20, p: { x: LEO_POS.x - 30, y: LEO_POS.y + 18, squash: 0.08, headTilt: 10, armL: { a: 50, b: -30 }, armR: { a: 60, b: -35 }, legL: { a: -30, b: -8 }, legR: { a: 34, b: -10 } } }, // coil
    { f: 46, p: { x: LEO_POS.x - 160, y: LEO_POS.y - 20, squash: -0.06, tilt: -10, headTilt: -16, yaw: -0.3, look: -0.4, legL: { a: -78, b: 30 }, legR: { a: 58, b: -18 }, armL: { a: 95, b: -50 }, armR: { a: -30, b: 20 }, shoeShift: -20 } }, // airborne giant stride
    { f: 78, p: { x: LEO_POS.x - 320, y: LEO_POS.y + 26, squash: 0.1, tilt: 8, headTilt: 12, yaw: 0.4, look: 0.6, legL: { a: -95, b: 20 }, legR: { a: 75, b: -25 }, armL: { a: 110, b: -60 }, armR: { a: -10, b: 10 }, shoeShift: -34 } }, // touchdown, split wide
    { f: len, p: { x: LEO_POS.x - 330, y: LEO_POS.y, squash: 0, tilt: 2, headTilt: 0, legL: { a: -55, b: 14 }, legR: { a: 50, b: -16 }, armL: { a: 40, b: -24 }, armR: { a: 46, b: -28 } } },
  ]);
  const px = pose.x; // stride distance is keyframed inside poseAt
  const sh = shake(t, 74, 7, 6 * land);
  const p = clamp((t - (len - 30)) / 26); // rewind flash at shot end
  const white = kf(t, [[0, 0], [len - 3, 0], [len - 1, 0.8]]);
  return (
    <>
      <g transform={camT(880, 570, kf(t, [[0, 1.14], [len * 0.6, 1.2], [len, 1.1]]))}>
        <Street t={t} />
        <Wagon x={WAGON.x} y={WAGON.y} s={WAGON.s} t={t} blink={(t % 20) < 10 ? 1 : 0} />
        {/* motion lines trailing the step */}
        {t > 30 && t < 82 ? (
          <g opacity={clamp(1 - Math.abs(t - 55) / 30)}>
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={px + 90 + i * 40} y1={LEO_POS.y - 320 - i * 46} x2={px + 190 + i * 60} y2={LEO_POS.y - 320 - i * 46} stroke="#FFE9B0" strokeWidth={6} strokeLinecap="round" />
            ))}
          </g>
        ) : null}
        {/* dust puffs at coil + landing */}
        {t > 16 && t < 34 ? (
          <g transform={`translate(${LEO_POS.x - 40} ${GROUND + 8})`} opacity={clamp(1 - (t - 16) / 18)}>
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={Math.cos(i * 1.9) * (20 + (t - 16) * 3)} cy={-Math.abs(Math.sin(i * 2.2)) * (12 + (t - 16) * 2)} r={9 - (t - 16) * 0.25} fill={CREAM} />
            ))}
          </g>
        ) : null}
        {t > 74 ? (
          <g transform={`translate(${px - 130} ${GROUND + 6})`} opacity={clamp(1 - (t - 74) / 20) * land}>
            {[0, 1, 2, 3, 4].map((i) => (
              <circle key={i} cx={Math.cos(i * 1.3) * (30 + (t - 74) * 5)} cy={-Math.abs(Math.sin(i * 1.7)) * (10 + (t - 74) * 3)} r={12 - (t - 74) * 0.3} fill="#D8CBB8" />
            ))}
          </g>
        ) : null}
        {/* GIANT STEP arrow under the stride */}
        {t > 30 && t < 80 ? (
          <g opacity={clamp(1 - Math.abs(t - 55) / 26)}>
            <path d={`M ${LEO_POS.x + 40} ${GROUND + 40} L ${px - 60} ${GROUND + 40}`} stroke="#FF6A5A" strokeWidth={9} strokeLinecap="round" />
            <path d={`M ${px - 60} ${GROUND + 40} l 26 -14 l 0 28 Z`} fill="#FF6A5A" />
            <text x={(LEO_POS.x + px) / 2 - 20} y={GROUND + 90} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={42} fontWeight={700} fill="#FF6A5A" stroke={INK} strokeWidth={5} paintOrder="stroke">GIANT!</text>
          </g>
        ) : null}
        <Hero look={LEO} pose={{ ...pose, x: px + sh.x * 0.4, y: pose.y - air + sh.y * 0.4, ...faceAt(t, [[0, 'cool'], [len * 0.5, 'shock'], [len * 0.8, 'cool']]) }} rimId="rimR" shadow={0.5} />
        <rect x={-400} y={-400} width={2720} height={1900} fill="#DFF1FF" opacity={white} />
        <Dust t={t} seed={99} x0={200} y0={700} w={1400} h={320} n={16} o={0.3} />
      </g>
      {/* rewind flash + white-out — screen space, must not inherit the camera */}
      <SnapFlash p={p} label="7:00 AM" />
      <rect x={0} y={0} width={1920} height={1080} fill="#DFF1FF" opacity={white * 0.85} />
    </>
  );
};

export const p3c4Shots: ShotMap = { P3S29, P3S30, P3S31, P3S32, P3S33, P3S34, P3S35, P3S36 };
