import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p1c5 — locker-room fallout after the loop: Leo vents about the nailed speech
// (flashback inserts: Maya's laugh + gym applause + the 2:58 flinch), Sam goes quiet
// with quiet advice, Leo storms off toward English class vowing not to settle.
// P1S33–P1S44. Sets: Hall (lockers two-shot), Gym flashbacks, Gate flashback.
// Memory inserts carry a dark vignette + warm tint overlay; S43–S44 Leo power-walks
// right across the corridor and exits frame.

const {
  Hall, Gym, Gate, Basketball, Hero, Say, IconTag, IC, Tag, Sparkle,
  camT, kf, clamp, lerp, easeOut, easeInOut, shake,
  poseAt, faceAt, walkPose, walkPhase, idle, LEO, SAM, MAYA, INK, CREAM, Dust, Glow,
} = K;

// ---------- blocking ----------
const LP = { x: 660, y: 866, s: 1.0 };   // Leo, left of frame facing Sam (right)
const SP = { x: 985, y: 872, s: 0.96 };  // Sam, right of frame facing Leo (left)
const GROUND = 880;

// memory flashback grade: vignette + slight desat/warm veil over the set
const MemoryVeil: React.FC<{ o?: number }> = ({ o = 0.3 }) => (
  <g>
    <rect x={-600} y={-400} width={3120} height={1900} fill="#0E0C1E" opacity={o} />
    <rect x={-600} y={-400} width={3120} height={1900} fill="#C8D4E8" opacity={o * 0.22} />
  </g>
);
// afternoon grade for the 2:58 PM flashback (same recipe as p1c1)
const PMGrade: React.FC<{ o?: number }> = ({ o = 0.18 }) => (
  <rect x={-600} y={-400} width={3120} height={1900} fill="#FF9A4A" opacity={o} />
);

// Sam's backpack, worn on his back (screen-right, away from Leo). p = zip progress 0..1.
const Backpack: React.FC<{ x: number; y: number; p: number; t: number }> = ({ x, y, p, t }) => (
  <g transform={`translate(${x} ${y})`}>
    {/* strap hint over shoulder */}
    <path d="M -46 -96 Q 0 -128 46 -96" fill="none" stroke="#3A3444" strokeWidth={12} strokeLinecap="round" />
    {/* body */}
    <rect x={-52} y={-190} width={104} height={128} rx={20} fill="#5E5470" stroke={INK} strokeWidth={5} />
    <rect x={-52} y={-120} width={104} height={12} fill="#4A4260" opacity={0.8} />
    {/* front pocket */}
    <rect x={-34} y={-78} width={68} height={48} rx={10} fill="#4A4260" stroke={INK} strokeWidth={4} />
    {/* vertical zip: track draws on, tab rides down */}
    <line x1={0} y1={-186} x2={0} y2={-70} stroke="#2E2838" strokeWidth={6} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 - 100 * p} />
    <g transform={`translate(0 ${-186 + 116 * p}) rotate(${Math.sin(t / 6) * 4 * (p > 0 && p < 1 ? 1 : 0)})`} opacity={p > 0.02 ? 1 : 0}>
      <rect x={-11} y={-9} width={22} height={18} rx={5} fill="#E9C46A" stroke={INK} strokeWidth={3.5} />
    </g>
    {/* top loop */}
    <path d="M -14 -190 q 0 -18 14 -18 q 14 0 14 18" fill="none" stroke={INK} strokeWidth={5} />
  </g>
);

// tiny crowd clapper for the gym-applause flashback (drawn, not a Hero — crowd is background)
const Clapper: React.FC<{ x: number; y: number; s: number; i: number; t: number; c: string }> = ({ x, y, s, i, t, c }) => {
  const clap = Math.sin(t * 0.85 + i * 1.3);
  const lift = Math.max(0, clap);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={46} ry={10} fill="#0E0C1E" opacity={0.35} />
      {/* torso */}
      <path d="M -40 0 Q -44 -86 0 -92 Q 44 -86 40 0 Z" fill={c} stroke={INK} strokeWidth={4} />
      {/* head */}
      <circle cx={0} cy={-128} r={34} fill="#EAC9A6" stroke={INK} strokeWidth={4} />
      <path d="M -34 -140 Q 0 -168 34 -140 L 34 -126 Q 0 -150 -34 -126 Z" fill="#3A2A20" />
      {/* arms clap overhead */}
      <g transform={`rotate(${-30 - lift * 55} -30 -80)`}>
        <rect x={-64} y={-88} width={34} height={12} rx={6} fill="#EAC9A6" stroke={INK} strokeWidth={3} transform="rotate(28 -47 -82)" />
        <circle cx={-64} cy={-74} r={11} fill="#EAC9A6" stroke={INK} strokeWidth={3} />
      </g>
      <g transform={`rotate(${30 + lift * 55} 30 -80)`}>
        <rect x={30} y={-88} width={34} height={12} rx={6} fill="#EAC9A6" stroke={INK} strokeWidth={3} transform="rotate(-28 47 -82)" />
        <circle cx={64} cy={-74} r={11} fill="#EAC9A6" stroke={INK} strokeWidth={3} />
      </g>
      {/* happy mouth */}
      <path d="M -10 -116 Q 0 -106 10 -116" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    </g>
  );
};

// P1S33: "I had the speech nailed, Sam," — locker two-shot, Leo defensive, bubble up
export const P1S33: React.FC<ShotProps> = ({ t, len }) => {
  const leo = poseAt(t, [
    { f: 0, p: idle(LP.x, LP.y, LP.s, { yaw: 0.5, look: 0.45, headTilt: 4, armL: { a: 30, b: -18 }, armR: { a: 38, b: -24 }, ...faceAt(t, [[0, 'worried']]) }) },
    { f: len * 0.5, p: { armL: { a: 44, b: -26 }, armR: { a: 52, b: -30 }, headTilt: 8, tilt: -3 } },
    { f: len, p: { tilt: -4, armR: { a: 90, b: -55 }, headTilt: 10 } }, // arm starts drifting toward his head for the rub
  ]);
  const sam = poseAt(t, [
    { f: 0, p: idle(SP.x, SP.y, SP.s, { yaw: -0.5, look: -0.5, headTilt: 2 }) },
    { f: len, p: { headTilt: 4, look: -0.4 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 950]]), 552, kf(t, [[0, 1.05], [len, 1.1]]))}>
      <Hall t={t} />
      <Hero look={SAM} pose={{ ...sam, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }} rimId="rimL" shadow={0.45} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <Say x={LP.x + 60} y={430} tx={LP.x + 15} ty={LP.y - 250} text="I had the speech nailed, Sam." at={12} until={len - 8} t={t} fs={38} maxW={560} />
    </g>
  );
};

// P1S34: "rubbing my temples." — Leo rubs his temple; hand can't reach the head, so act with
// head wiggle + temple arcs + a skin mitten drawn after the Hero (trap: head draws over arms)
export const P1S34: React.FC<ShotProps> = ({ t, len }) => {
  const rub = clamp((t - 8) / 14);
  const wig = Math.sin(t / 3.2) * 4 * rub;
  const leo = poseAt(t, [
    { f: 0, p: idle(LP.x, LP.y, LP.s, { yaw: 0.45, look: 0.4, headTilt: 6, armL: { a: 40, b: -24 }, armR: { a: 55, b: -40 }, ...faceAt(t, [[0, 'worried'], [len * 0.5, 'tired']]) }) },
    { f: len * 0.5, p: { headTilt: 10, tilt: -3, armR: { a: 100, b: -62 }, armL: { a: 30, b: -16 } } },
    { f: len, p: { armR: { a: 100, b: -60 }, headTilt: 12 } },
  ]);
  const sam = poseAt(t, [
    { f: 0, p: idle(SP.x, SP.y, SP.s, { yaw: -0.55, look: -0.55, headTilt: 6, ...faceAt(t, [[0, 'neutral'], [len * 0.6, 'worried']]) }) },
    { f: len, p: { look: -0.6 } },
  ]);
  const tx = LP.x + 40 + wig * 0.4;   // temple point (screen-right side of his head)
  const ty = LP.y - 205 + Math.abs(wig) * 0.3;
  return (
    <g transform={camT(958, 556, kf(t, [[0, 1.07], [len, 1.12]]))}>
      <Hall t={t} />
      <Hero look={SAM} pose={sam} rimId="rimL" shadow={0.45} />
      <Hero look={LEO} pose={{ ...leo, x: LP.x + wig * 0.35 }} rimId="rimR" shadow={0.5} />
      {/* rubbing mitten + motion arcs drawn AFTER the hero so they sit on the temple */}
      <g opacity={rub}>
        <circle cx={tx} cy={ty} r={15} fill={LEO.skin} stroke={INK} strokeWidth={3.5} />
        {[0, 1].map((i) => (
          <path key={i} d={`M ${tx + 26 + i * 10} ${ty - 18 - i * 8} q ${16 + i * 6} -6 ${26 + i * 8} 4`} fill="none" stroke={CREAM} strokeWidth={4} strokeLinecap="round" opacity={0.7 - i * 0.2} transform={`rotate(${wig * 2} ${tx + 30} ${ty - 14})`} />
        ))}
      </g>
      <IconTag t={t - 20} x={LP.x - 150} y={LP.y - 330} icon={IC.frown} r={48} />
      <Dust t={t} seed={61} x0={300} y0={600} w={1300} h={300} n={10} o={0.22} />
    </g>
  );
};

// P1S35: "Maya actually laughed at my opening joke." — memory insert: Maya on the gym
// stage doubled over laughing, vignette on
export const P1S35: React.FC<ShotProps> = ({ t, len }) => {
  const laugh = Math.abs(Math.sin(t / 5)) * 12;
  const maya = poseAt(t, [
    { f: 0, p: idle(960, 872, 0.98, { yaw: -0.2, look: -0.3, headTilt: -10, armL: { a: 60, b: -30 }, armR: { a: 40, b: -20 }, expr: 'happy' }) },
    { f: len * 0.5, p: { headTilt: -18, armL: { a: 95, b: -45 }, armR: { a: 70, b: -30 } } },
    { f: len, p: { headTilt: -14, armL: { a: 80, b: -38 } } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 950]]), 570, kf(t, [[0, 1.08], [len, 1.14]]))}>
      <Gym t={t} />
      <MemoryVeil o={0.3} />
      <Hero look={MAYA} pose={{ ...maya, y: 872 - laugh }} rimId="rimR" shadow={0.45} />
      {/* laugh sparks */}
      <IconTag t={t - 34} x={1120} y={560} icon={IC.spark} r={52} />
      <Sparkle x={790} y={600} t={t} s={1.2} />
      <Tag x={330} y={220} t={t - 20} text="THE SPEECH" />
      <Glow x={960} y={700} r={380} kind="warm" o={0.22} />
    </g>
  );
};

// P1S36: "The whole gym clapped." — crowd of clappers along the gym floor, vignette on
export const P1S36: React.FC<ShotProps> = ({ t, len }) => {
  const crowd: [number, number, number, string][] = [
    [300, 886, 0.8, '#4E6E8E'], [520, 878, 0.88, '#7A4E5E'], [760, 890, 0.76, '#5E7A4E'],
    [1240, 884, 0.84, '#6E5A8E'], [1480, 880, 0.9, '#8E5E4E'], [1700, 888, 0.78, '#4E6E8E'],
  ];
  return (
    <g transform={camT(960, 555, kf(t, [[0, 1.05], [len, 1.1]]))}>
      <Gym t={t} />
      <MemoryVeil o={0.28} />
      {crowd.map(([x, y, s, c], i) => (
        <Clapper key={i} x={x} y={y} s={s} i={i} t={t} c={c} />
      ))}
      {/* clap burst lines */}
      {[-1, 1].map((sd) => (
        <g key={sd} opacity={0.5 + 0.3 * Math.sin(t * 1.6)}>
          {[0, 1, 2].map((i) => (
            <line key={i} x1={960 + sd * (260 + i * 90)} y1={640 - i * 60} x2={960 + sd * (330 + i * 110)} y2={620 - i * 66} stroke={CREAM} strokeWidth={5} strokeLinecap="round" />
          ))}
        </g>
      ))}
      <IconTag t={t - 14} x={960} y={330} icon={IC.thumb} r={54} />
    </g>
  );
};

// P1S37: "And then I stepped back from a rogue basketball at 2:58." — Gate flashback,
// ball arcs in, Leo flinches back, PM grade + memory veil
export const P1S37: React.FC<ShotProps> = ({ t, len }) => {
  // ball: off right -> bounce -> past his face -> rolls left
  const keys: [number, number, number][] = [
    [0, 1980, 260], [30, 1500, 800], [58, 1090, 690], [78, 760, 870], [len, 420, 892],
  ];
  let bi = 0;
  while (bi < keys.length - 2 && t > keys[bi + 1][0]) bi++;
  const [t0, x0, y0] = keys[bi];
  const [t1, x1, y1] = keys[bi + 1];
  const bp = easeInOut(clamp((t - t0) / Math.max(1, t1 - t0)));
  const bx = lerp(x0, x1, bp);
  const by = lerp(y0, y1, bp) - Math.sin(bp * Math.PI) * (bi === 0 ? 70 : 26);
  const near = clamp(1 - Math.abs(t - 58) / 20);
  const dodge = easeOut(clamp((t - 52) / 16)); // he flinches back (right) as it passes
  const leoX = LP.x + dodge * 90;
  const pose = poseAt(t, [
    { f: 0, p: idle(leoX, 878, 1.0, { yaw: 0.55, look: 0.5, headTilt: 2 }) },
    { f: 50, p: { yaw: -0.15, look: -0.3, tilt: -8, headTilt: -16, armL: { a: 70, b: -32 }, armR: { a: 85, b: -38 } } },
    { f: len, p: { tilt: -12, headTilt: -18, armL: { a: 55, b: -26 }, armR: { a: 70, b: -32 }, y: 886 } },
  ]);
  const sh = shake(t, 56, 8, 5 * near);
  return (
    <g transform={camT(kf(t, [[0, 1010], [len, 990]]), 580, kf(t, [[0, 1.16], [len, 1.22]]))}>
      <Gate t={t} open={0.6} />
      <PMGrade o={0.19} />
      <MemoryVeil o={0.16} />
      <Hero look={LEO} pose={{ ...pose, x: leoX + sh.x * 0.4, y: pose.y + sh.y * 0.4, ...faceAt(t, [[0, 'neutral'], [48, 'shock']]) }} rimId="rimR" shadow={0.5} />
      {/* ball smear ghosts */}
      {[20, 38].map((g) => {
        const gp = easeInOut(clamp((t - g) / 18));
        const gx = lerp(1980, 1090, gp);
        const gy = lerp(260, 690, gp) - Math.sin(gp * Math.PI) * 70;
        return t > g && t < g + 20 ? (
          <g key={g} opacity={0.22}>
            <Basketball x={gx} y={gy} s={0.8} rot={t * 16} />
          </g>
        ) : null;
      })}
      <Basketball x={bx} y={by} s={1} rot={t * 20} />
      {/* flinch arcs */}
      {t > 54 && t < 70 ? (
        <g opacity={clamp(1 - (t - 54) / 16)}>
          <path d={`M ${leoX - 130} ${700} q -56 -34 -104 -6`} fill="none" stroke={CREAM} strokeWidth={6} strokeLinecap="round" />
          <path d={`M ${leoX + 140} ${690} q 60 -26 108 8`} fill="none" stroke={CREAM} strokeWidth={6} strokeLinecap="round" />
        </g>
      ) : null}
      <Tag x={leoX + 60} y={400} t={t - 40} text="2:58 PM" />
      <Glow x={bx} y={by} r={130} kind="warm" o={0.18} />
    </g>
  );
};

// P1S38: "Sam zipped his backpack," — back to the lockers; zip tab runs down the pack
export const P1S38: React.FC<ShotProps> = ({ t, len }) => {
  const zip = easeInOut(clamp((t - 14) / 48));
  const leo = poseAt(t, [
    { f: 0, p: idle(LP.x, LP.y, LP.s, { yaw: 0.5, look: 0.45, headTilt: -2, ...faceAt(t, [[0, 'worried']]) }) },
    { f: len, p: { look: 0.3, armR: { a: 44, b: -26 } } },
  ]);
  const sam = poseAt(t, [
    { f: 0, p: idle(SP.x, SP.y, SP.s, { yaw: -0.5, look: -0.55, headTilt: 4, armR: { a: 20, b: -12 } }) },
    { f: len * 0.4, p: { armR: { a: 60, b: -40 }, headTilt: 8 } }, // reaches back-down toward the pack
    { f: len, p: { armR: { a: 30, b: -18 }, headTilt: 6 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 945], [len, 965]]), 556, kf(t, [[0, 1.04], [len, 1.08]]))}>
      <Hall t={t} />
      {/* backpack rides behind Sam */}
      <Backpack x={SP.x + 78} y={SP.y - 40} p={zip} t={t} />
      <Hero look={SAM} pose={{ ...sam, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }} rimId="rimL" shadow={0.45} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      {/* zip progress sparks */}
      {zip > 0.05 && zip < 0.98 ? (
        <Sparkle x={SP.x + 78} y={SP.y - 40 - 186 + 116 * zip} t={t} s={0.7} />
      ) : null}
      <Tag x={SP.x + 130} y={330} t={t - 30} text="ZIPPED" />
    </g>
  );
};

// P1S39: "looking unusually quiet." — Sam subdued: head down, tired eyes, small icon
export const P1S39: React.FC<ShotProps> = ({ t, len }) => {
  const sam = poseAt(t, [
    { f: 0, p: idle(SP.x, SP.y, SP.s, { yaw: -0.55, look: -0.5, headTilt: 10, tilt: 3, ...faceAt(t, [[0, 'tired']]) }) },
    { f: len * 0.5, p: { headTilt: 14, look: -0.6, sway: 3 } },
    { f: len, p: { sway: -3 } },
  ]);
  const leo = poseAt(t, [
    { f: 0, p: idle(LP.x, LP.y, LP.s, { yaw: 0.45, look: 0.4, headTilt: 2, ...faceAt(t, [[0, 'worried']]) }) },
    { f: len, p: { headTilt: 6 } },
  ]);
  return (
    <g transform={camT(955, 560, kf(t, [[0, 1.06], [len, 1.1]]))}>
      <Hall t={t} />
      <Backpack x={SP.x + 78} y={SP.y - 40} p={1} t={t} />
      <Hero look={SAM} pose={sam} rimId="rimL" shadow={0.45} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <IconTag t={t - 6} x={SP.x - 140} y={SP.y - 340} icon={IC.frown} r={50} />
      {/* quiet: dust settles, lights dim a touch via a soft veil */}
      <rect x={-600} y={-400} width={3120} height={1900} fill="#1A1626" opacity={0.08 + 0.04 * clamp(t / len)} />
    </g>
  );
};

// P1S40: "Right. Well... maybe don't worry about making it perfect this time." — Sam's quiet advice
export const P1S40: React.FC<ShotProps> = ({ t, len }) => {
  const sam = poseAt(t, [
    { f: 0, p: idle(SP.x, SP.y, SP.s, { yaw: -0.5, look: -0.5, headTilt: 8, ...faceAt(t, [[0, 'tired'], [len * 0.4, 'neutral']]) }) },
    { f: len * 0.35, p: { headTilt: 5, armL: { a: 35, b: -20 } } },   // small earnest gesture toward Leo
    { f: len * 0.7, p: { armL: { a: 20, b: -12 }, headTilt: 7 } },
    { f: len, p: {} },
  ]);
  const leo = poseAt(t, [
    { f: 0, p: idle(LP.x, LP.y, LP.s, { yaw: 0.5, look: 0.45, headTilt: -2, ...faceAt(t, [[0, 'worried']]) }) },
    { f: len * 0.6, p: { headTilt: 4, look: 0.35 } },
    { f: len, p: { yaw: 0.55 } }, // starts turning away at the end
  ]);
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 940]]), 556, kf(t, [[0, 1.05], [len, 1.09]]))}>
      <Hall t={t} />
      <Backpack x={SP.x + 78} y={SP.y - 40} p={1} t={t} />
      <Hero look={SAM} pose={sam} rimId="rimL" shadow={0.45} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <Say x={SP.x - 40} y={400} tx={SP.x - 15} ty={SP.y - 255} text="Right. Well... maybe don't worry about making it perfect this time." at={52} until={len - 4} t={t} fs={33} maxW={680} />
      <IconTag t={t - 90} x={SP.x + 150} y={SP.y - 350} icon={IC.ask} r={46} />
    </g>
  );
};

// P1S41: "Just get through the day, okay?" — Sam's second, softer push; Leo half-turned away
export const P1S41: React.FC<ShotProps> = ({ t, len }) => {
  const nod = Math.sin(t / 8) * 3;
  const sam = poseAt(t, [
    { f: 0, p: idle(SP.x, SP.y, SP.s, { yaw: -0.55, look: -0.6, headTilt: 9, ...faceAt(t, [[0, 'tired']]) }) },
    { f: len * 0.5, p: { headTilt: 12 + nod * 0.4, armL: { a: 28, b: -16 } } },
    { f: len, p: { headTilt: 10 } },
  ]);
  const leo = poseAt(t, [
    { f: 0, p: idle(LP.x, LP.y, LP.s, { yaw: 0.15, look: 0.1, headTilt: -8, tilt: -5, ...faceAt(t, [[0, 'worried']]) }) },
    { f: len, p: { yaw: 0.3, headTilt: -4 } }, // turning back toward Sam, annoyed
  ]);
  return (
    <g transform={camT(952, 558, kf(t, [[0, 1.06], [len, 1.1]]))}>
      <Hall t={t} />
      <Backpack x={SP.x + 78} y={SP.y - 40} p={1} t={t} />
      <Hero look={SAM} pose={sam} rimId="rimL" shadow={0.45} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <Say x={SP.x - 30} y={410} tx={SP.x - 20} ty={SP.y - 258} text="Just get through the day, okay?" at={8} until={len - 2} t={t} fs={40} maxW={560} />
    </g>
  );
};

// P1S42: "Are you kidding? This is student council finals," — Leo indignant, wheel-turn begins
export const P1S42: React.FC<ShotProps> = ({ t, len }) => {
  const turn = easeInOut(clamp((t - len * 0.55) / (len * 0.4))); // he pivots toward the exit (right)
  const leo = poseAt(t, [
    { f: 0, p: idle(LP.x, LP.y, LP.s, { yaw: 0.3, look: 0.2, headTilt: -6, armL: { a: 45, b: -26 }, armR: { a: 55, b: -32 }, ...faceAt(t, [[0, 'shock']]) }) },
    { f: len * 0.55, p: { yaw: 0.3, headTilt: -10, tilt: -4, ...faceAt(t, [[0, 'shock'], [len * 0.5, 'worried']]) } },
    { f: len, p: { yaw: lerp(0.3, 0.9, turn), look: lerp(0.2, 0.8, turn), headTilt: -12, tilt: -6, legL: { a: -14, b: 0 }, legR: { a: 22, b: 4 } } },
  ]);
  const sam = poseAt(t, [
    { f: 0, p: idle(SP.x, SP.y, SP.s, { yaw: -0.55, look: -0.6, headTilt: 8, ...faceAt(t, [[0, 'tired'], [len * 0.5, 'worried']]) }) },
    { f: len, p: { headTilt: 12 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 935]]), 556, kf(t, [[0, 1.05], [len, 1.1]]))}>
      <Hall t={t} />
      <Backpack x={SP.x + 78} y={SP.y - 40} p={1} t={t} />
      <Hero look={SAM} pose={sam} rimId="rimL" shadow={0.45} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <IconTag t={t - 30} x={LP.x - 160} y={LP.y - 340} icon={IC.warn} r={50} />
      <Say x={LP.x + 90} y={380} tx={LP.x + 20} ty={LP.y - 252} text="Are you kidding? This is student council finals." at={36} until={len - 3} t={t} fs={34} maxW={640} />
    </g>
  );
};

// P1S43: "already power walking toward English class." — Leo strides right and exits frame,
// speed lines, camera pans with him, Sam left behind
export const P1S43: React.FC<ShotProps> = ({ t, len }) => {
  const x = kf(t, [[0, 720], [len * 0.55, 1380], [len, 1820]]);
  const pose = walkPose(x, walkPhase(x, 720, LP.s), GROUND, LP.s, {
    ...faceAt(t, [[0, 'worried'], [len * 0.5, 'neutral']]),
    headTilt: -6, tilt: 7,
  }, 1);
  const sam = poseAt(t, [
    { f: 0, p: idle(560, SP.y, SP.s * 0.94, { yaw: -0.5, look: -0.5, headTilt: 10, ...faceAt(t, [[0, 'tired']]) }) },
    { f: len, p: { headTilt: 14 } },
  ]);
  // speed lines trailing behind him (fade as he nears frame edge)
  const fade = clamp(1 - (x - 1500) / 500);
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 1040]]), 566, kf(t, [[0, 1.1], [len, 1.18]]))}>
      <Hall t={t} />
      {/* Sam shrinks left as Leo storms past — backpack behind him */}
      <g opacity={clamp(1.2 - x / 1400)}>
        <Backpack x={560 + 74} y={SP.y - 40} p={1} t={t} />
        <Hero look={SAM} pose={sam} rimId="rimL" shadow={0.45} />
      </g>
      <Hero look={LEO} pose={{ ...pose, x }} rimId="rimR" shadow={0.5} />
      {[-26, 0, 26].map((o, i) => (
        <line key={i} x1={x - 150 - i * 30} y1={700 + o * 3} x2={x - 260 - i * 46} y2={700 + o * 3}
          stroke={CREAM} strokeWidth={6} strokeLinecap="round" opacity={0.55 * fade} />
      ))}
      {/* dust kicked up at his heels */}
      <Dust t={t} seed={77} x0={x - 200} y0={840} w={420} h={80} n={8} o={0.3 * fade} />
      <Tag x={x - 40} y={430} t={t - 30} text="ENGLISH CLASS →" />
    </g>
  );
};

// P1S44: "I'm not settling for okay. ... I love the rule." — tracking stride toward the
// English-class door at frame right; resolve in his step, bubble + spark as he closes in
export const P1S44: React.FC<ShotProps> = ({ t, len }) => {
  const x = kf(t, [[0, 1080], [len * 0.5, 1420], [len, 1620]]);
  const pose = walkPose(x, walkPhase(x, 1080, LP.s * 1.02) + 6, GROUND, LP.s * 1.02, {
    ...faceAt(t, [[0, 'neutral'], [len * 0.45, 'smug']]),
    headTilt: -5, tilt: 6, yaw: 0.15,
  }, 1);
  const doorIn = easeOut(clamp((t - 20) / 30)); // English door slides into frame right
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 1075]]), 566, kf(t, [[0, 1.12], [len, 1.2]]))}>
      <Hall t={t} />
      {/* English-class door on the corridor wall, right side */}
      <g opacity={doorIn} transform={`translate(${1820} 0)`}>
        <rect x={-110} y={330} width={220} height={330} fill="#4E3A52" stroke={INK} strokeWidth={5} />
        <rect x={-78} y={370} width={62} height={90} fill="#F7DFC0" opacity={0.4} />
        <rect x={16} y={370} width={62} height={90} fill="#F7DFC0" opacity={0.4} />
        <rect x={-96} y={290} width={192} height={40} rx={8} fill="#5E4636" stroke={INK} strokeWidth={4} />
        <text x={0} y={318} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={30} fontWeight={700} fill={CREAM} letterSpacing={2}>ENGLISH</text>
        <circle cx={78} cy={500} r={9} fill="#E9C46A" stroke={INK} strokeWidth={3} />
      </g>
      <Hero look={LEO} pose={{ ...pose, x }} rimId="rimR" shadow={0.5} />
      {/* resolve sparkles trailing him */}
      <Say x={x + 10} y={360} tx={x} ty={566} text="I'm not settling for 'okay.'" at={30} until={92} t={t} fs={38} maxW={560} />
      <Say x={x + 10} y={350} tx={x} ty={566} text="I love the rule." at={98} until={len - 2} t={t} fs={42} maxW={480} />
      {[-1, 1].map((sd) => (
        <Sparkle key={sd} x={x - 120} y={600 + sd * 60} t={Math.max(0, t + sd * 9)} s={0.6} />
      ))}
      <Glow x={x} y={700} r={300} kind="warm" o={0.14} />
    </g>
  );
};

export const p1c5Shots: ShotMap = {
  P1S33, P1S34, P1S35, P1S36, P1S37, P1S38, P1S39, P1S40, P1S41, P1S42, P1S43, P1S44,
};
