import React from 'react';
import { ShotMap, ShotProps, Pose, DizzyStars, handWorld, textW } from '../../../engine';
import * as K from './common';

// Scene p2c4 — the loop montage (P2S20–P2S26). Loop 2: Leo runs the morning faster,
// sharper, better posture; changes the joke; then loop 6 hits — lead legs, a buzzing
// brain, and a lunch where he ignores Sam over his note cards. Snappy cuts, SnapFlashes
// on the "Snap!" cues, muted bleachers for the lonely lunch.

const {
  LEO, SAM, Gate, Hall, Gym, Street, Bleachers, SnapFlash, NoteCards, Fries,
  Tag, FloatLabel, IconTag, IC, Glow, Sparkle, Dust, Hero,
  idle, poseAt, faceAt, walkPose, walkPhase, clamp, lerp, easeInOut, backOut, camT,
} = K;

// ---------- helpers ----------

/** Horizontal speed streaks trailing a runner. x,y = torso height in world space. */
const SpeedLines: React.FC<{ x: number; y: number; k?: number; o?: number }> = ({ x, y, k = 1, o = 0.5 }) => (
  <g stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={o}>
    {[0, 1, 2, 3, 4].map((i) => {
      const x1 = x - 110 - i * 32;
      const len = 90 + 70 * k + i * 14;
      return <line key={i} x1={x1} y1={y - 30 + i * 15} x2={x1 - len} y2={y - 30 + i * 15} />;
    })}
  </g>
);

/** A paper joke card that pops in beside Leo (auto-sized from its text). */
const JokeCard: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const p = backOut(clamp((t - 56) / 10));
  if (t < 54) return null;
  const rows: [string, number][] = [
    ['NEW JOKE', 30],
    ['Why did the atom', 27],
    ['fail gym class?', 27],
    ["It couldn't bond!", 27],
  ];
  const w = Math.max(...rows.map(([s, fs]) => textW(s, fs))) + 64;
  const h = 52 + rows.length * 42;
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0.01, p)})`} opacity={clamp((t - 54) / 8)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill={K.CREAM} stroke={K.INK} strokeWidth={5} />
      <path d={`M ${-w * 0.18} ${h / 2 - 6} L ${-w * 0.46} ${h / 2 + 52} L ${w * 0.02} ${h / 2 - 2} Z`} fill={K.CREAM} stroke={K.INK} strokeWidth={4} strokeLinejoin="round" />
      {rows.map(([s, fs], i) => (
        <text key={i} x={0} y={-h / 2 + 46 + i * 42} textAnchor="middle"
          fontFamily="'Segoe Print','Comic Sans MS',cursive" fontSize={fs}
          fontWeight={i === 0 ? 700 : 600} fill={K.INK}>
          {s}
        </text>
      ))}
    </g>
  );
};

/** Seated profile pose for the bleachers (thighs forward, shins down — per traps.md). */
const sitPose = (x: number, y: number, s: number, facing: 1 | -1, extra: Partial<Pose> = {}): Pose => ({
  ...idle(x, y, s, {
    facing,
    legL: { a: 80, b: -80 },
    legR: { a: 64, b: -88 },
    ...extra,
  }),
});

/** Lead-in-the-leg trudge: hunched, arms hanging, legs shuffling instead of striding. */
const heavyPose = (x: number, _t: number): Pose => {
  const w = Math.sin(((x - 300) / 115) * Math.PI);
  return {
    ...idle(x, 744, 1.0),
    facing: 1, yaw: 0.35, tilt: 5, headTilt: 17, look: 0.15, sway: 5 * w,
    armL: { a: 15 + 7 * w, b: 9 },
    armR: { a: 21 - 7 * w, b: 7 },
    legL: { a: 9 + 6 * w, b: -5 },
    legR: { a: -7 - 6 * w, b: 3 },
    expr: 'tired',
  };
};

// ---------- P2S20 (108f): "I ran the morning again. Faster, sharper" — 3-cut loop montage ----------
const RUNS = [
  { t0: 0, t1: 38, sp: 0.3, ground: 890, zoom: 1.04, cy: 552, set: 'gate' as const },
  { t0: 38, t1: 76, sp: 0.46, ground: 965, zoom: 1.1, cy: 555, set: 'hall' as const },
  { t0: 76, t1: 108, sp: 0.62, ground: 945, zoom: 1.16, cy: 555, set: 'gym' as const },
];

export const P2S20: React.FC<ShotProps> = ({ t }) => {
  const b = t < 38 ? 0 : t < 76 ? 1 : 2;
  const R = RUNS[b];
  const lt = t - R.t0;
  const p = clamp(lt / (R.t1 - R.t0));
  const x = lerp(170, 1750, p);
  const pose = walkPose(x, walkPhase(x, 170, 1.0), R.ground, 1.0, { expr: 'neutral' }, 1);
  return (
    <g transform={camT(960, R.cy, R.zoom)}>
      {R.set === 'gate' ? <Gate t={t} open={clamp(lt / 30)} /> : null}
      {R.set === 'hall' ? <Hall t={t} /> : null}
      {R.set === 'gym' ? <Gym t={t} /> : null}
      <SpeedLines x={pose.x} y={pose.y - 120} k={R.sp} />
      <Glow x={pose.x} y={pose.y - 120} r={170} kind="warm" o={0.22} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      <FloatLabel t={t - 74} x={960} y={225} text="FASTER!" color="#FFE27A" size={84} />
      <FloatLabel t={t - 96} x={960} y={225} text="SHARPER!" color="#8FF0FF" size={84} />
    </g>
  );
};

// ---------- P2S21 (71f): "better posture. Snap!" — upright jog, then the rewind flash ----------
export const P2S21: React.FC<ShotProps> = ({ t, len }) => {
  const x = lerp(280, 1700, clamp(t / (len - 8)));
  const pose = walkPose(x, walkPhase(x, 280, 1.0), 945, 1.0, { expr: 'smug', tilt: 1, headTilt: -2 }, 1);
  const fp = clamp((t - 53) / 15);
  return (
    <>
      <g transform={camT(960, 548, 1.12)}>
        <Gym t={t} />
        <SpeedLines x={pose.x} y={pose.y - 125} k={0.7} />
        <Glow x={pose.x} y={pose.y - 125} r={160} kind="warm" o={0.2} />
        <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
        <Tag x={960} y={185} t={t} text="BETTER POSTURE!" mark="check" markT={16} />
      </g>
      <SnapFlash p={fp} />
    </>
  );
};

// ---------- P2S22 (96f): "7 a.m. I changed the joke." — gate, note cards, new joke card ----------
export const P2S22: React.FC<ShotProps> = ({ t, len }) => {
  const L = { x: 600, y: 752, s: 1.0 }; // feet ~892 on the gate sidewalk
  const base = poseAt(t, [
    { f: 0, p: idle(L.x, L.y, L.s, { yaw: 0.4, look: 0.35, armL: { a: 50, b: -46 }, armR: { a: 54, b: -50 }, headTilt: 4 }) },
    { f: 46, p: { armR: { a: 98, b: -72 }, headTilt: -4, look: 0.5 } },
    { f: 62, p: { armR: { a: 60, b: -56 }, headTilt: 2, look: 0.35 } },
    { f: len, p: { armR: { a: 56, b: -50 } } },
  ]);
  const pose = { ...base, ...faceAt(t, [[0, 'happy'], [70, 'smug']]) };
  const hp = handWorld(pose, 'R');
  const cardRot = t > 46 && t < 66 ? -8 - Math.sin(((t - 46) / 20) * Math.PI) * 24 : -8;
  return (
    <g transform={camT(960, 548, 1.06)}>
      <Gate t={t} open={clamp(t / 50) * 0.7} />
      <Dust t={t} seed={5} x0={250} y0={520} w={1300} h={420} n={26} o={0.3} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      <NoteCards x={hp.x - 6} y={hp.y + 10} s={0.8} rot={cardRot} t={t} />
      <JokeCard t={t} x={1240} y={390} />
      <Tag x={320} y={185} t={t - 13} text="7:00 AM" />
      <Glow x={L.x} y={L.y - 130} r={180} kind="warm" o={0.2} />
    </g>
  );
};

// ---------- P2S23 (94f): "Snap! 7 a.m." — joke lands (HA!s), flash, back to the gate ----------
export const P2S23: React.FC<ShotProps> = ({ t }) => {
  const flash = clamp((t - 35) / 15);
  const inA = t < 50;
  const poseA = {
    ...idle(960, 812, 1.0, { yaw: 0.25, look: 0.2, armR: { a: 62, b: -56 }, armL: { a: 18, b: -12 }, headTilt: -5 }),
    ...faceAt(t, [[0, 'smug']]),
  };
  const hpA = inA ? handWorld(poseA, 'R') : { x: 0, y: 0 };
  const lt = t - 50;
  const x = lerp(430, 660, clamp(lt / 40));
  const poseB = walkPose(x, walkPhase(x, 430, 0.95), 890, 0.95, { expr: 'neutral' }, 1);
  return (
    <>
      {inA ? (
        <g transform={camT(960, 552, 1.12)}>
          <Gym t={t} />
          <Hero look={LEO} pose={poseA} rimId="rimR" shadow={0.5} />
          <NoteCards x={hpA.x - 4} y={hpA.y + 8} s={0.78} rot={-8} t={t} />
          <Sparkle x={1080} y={540} t={t - 10} s={1.2} />
          <Sparkle x={850} y={520} t={t - 20} s={0.9} />
          <FloatLabel t={t - 12} x={700} y={470} text="HA!" color="#FFE27A" size={72} />
          <FloatLabel t={t - 26} x={1280} y={450} text="HA!" color="#8FF0FF" size={72} />
        </g>
      ) : (
        <g transform={camT(960, 548, 1.04)}>
          <Gate t={t} open={0.8} />
          <Hero look={LEO} pose={poseB} rimId="rimR" shadow={0.5} />
          <Tag x={960} y={185} t={t - 64} text="7:00 AM" />
        </g>
      )}
      <SnapFlash p={flash} />
    </>
  );
};

// ---------- P2S24 (107f): "By my sixth loop, my legs felt like lead" — heavy trudge ----------
export const P2S24: React.FC<ShotProps> = ({ t, len }) => {
  const x = lerp(300, 1560, easeInOut(clamp(t / len)));
  const pose = heavyPose(x, t);
  return (
    <g transform={camT(960, 552, 1.1)}>
      <Street t={t} />
      {/* drag puffs kicked up behind the feet */}
      {[0, 1, 2].map((i) => {
        const ph = (t * 0.07 + i * 0.37) % 1;
        return (
          <ellipse key={i} cx={x - 50 - ph * 110} cy={872} rx={12 + ph * 26} ry={5 + ph * 5}
            fill="#D8CBB8" opacity={(1 - ph) * 0.4} />
        );
      })}
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      <Tag x={960} y={185} t={t - 22} text="LOOP 6" />
      <IconTag x={x + 80} y={pose.y - 250} t={t - 30} icon={IC.frown} color="#C9D4E8" r={46} />
      <Glow x={x} y={pose.y - 120} r={150} kind="cool" o={0.16} />
    </g>
  );
};

// ---------- P2S25 (85f): "brain buzzing like an old microwave" — dizzy close-ish ----------
export const P2S25: React.FC<ShotProps> = ({ t, len }) => {
  const base = poseAt(t, [
    { f: 0, p: idle(960, 816, 1.0, { yaw: 0.22, look: 0.2, headTilt: 8, tilt: 3, armL: { a: 18, b: -10 }, armR: { a: 22, b: -12 }, sway: 9 }) },
    { f: len * 0.5, p: { headTilt: 14, tilt: 5, sway: 13, armL: { a: 24, b: -8 }, armR: { a: 28, b: -10 } } },
    { f: len, p: { headTilt: 11, tilt: 4, sway: 11 } },
  ]);
  // microwave buzz: the whole rig jitters
  const jx = Math.sin(t * 1.9) * 2.2;
  const jy = Math.sin(t * 2.6) * 1.6;
  const pose = { ...base, x: base.x + jx, y: base.y + jy, ...faceAt(t, [[0, 'tired'], [14, 'dizzy']]) };
  const hx = pose.x;
  const hy = pose.y - 195;
  const ticks = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = i * 1.047 + t * 0.3;
    const r = 132 + 12 * Math.sin(t * 0.9 + i * 2);
    return {
      x1: hx + Math.cos(a) * 108, y1: hy + Math.sin(a) * 86,
      x2: hx + Math.cos(a) * r, y2: hy + Math.sin(a) * r * 0.8,
      o: 0.35 + 0.3 * Math.sin(t * 0.9 + i),
    };
  });
  return (
    <g transform={camT(960, 588, 1.35)}>
      <Hall t={t} />
      {ticks.map((tk, i) => (
        <line key={i} x1={tk.x1} y1={tk.y1} x2={tk.x2} y2={tk.y2} stroke="#FFE27A" strokeWidth={5} strokeLinecap="round" opacity={tk.o} />
      ))}
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      <DizzyStars x={hx} y={hy - 10} t={t} rx={100} ry={46} />
      <IconTag x={hx + 165} y={hy - 55} t={t - 12} icon={IC.warn} color="#FFE27A" r={48} />
      <FloatLabel t={t - 20} x={hx + 150} y={hy - 155} text="BZZZT" color="#FFE27A" size={58} />
      <Glow x={hx} y={hy} r={150} kind="warm" o={0.18} />
    </g>
  );
};

// ---------- P2S26 (159f): "barely said two words to Sam at lunch" — muted bleachers ----------
export const P2S26: React.FC<ShotProps> = ({ t, len }) => {
  const leoBase = poseAt(t, [
    { f: 0, p: sitPose(512, 634, 0.9, 1, { yaw: 0.3, look: 0.1, headTilt: 20, armL: { a: 56, b: -54 }, armR: { a: 62, b: -58 } }) },
    { f: 78, p: { armR: { a: 80, b: -66 }, headTilt: 23 } },
    { f: 96, p: { armR: { a: 60, b: -56 }, headTilt: 21 } },
    { f: 140, p: { look: 0.45, headTilt: 15 } }, // finally glances at Sam
    { f: len, p: { look: 0.35, headTilt: 18 } },
  ]);
  const leo = { ...leoBase, ...faceAt(t, [[0, 'tired'], [132, 'worried']]) };
  const samBase = poseAt(t, [
    { f: 0, p: sitPose(668, 634, 0.88, -1, { yaw: -0.25, look: 0.3, headTilt: -4, armL: { a: 24, b: -16 }, armR: { a: 20, b: -12 } }) },
    { f: 34, p: { armR: { a: 52, b: -34 }, headTilt: -9 } }, // the reach that gets no answer
    { f: 66, p: { armR: { a: 22, b: -14 }, headTilt: -6 } },
    { f: 120, p: { headTilt: -10 } },
    { f: len, p: {} },
  ]);
  const sam = { ...samBase, ...faceAt(t, [[0, 'neutral'], [46, 'worried'], [110, 'tired']]) };
  const hp = handWorld(leo, 'R');
  return (
    <g transform={camT(850, 552, 1.3)}>
      <Bleachers t={t} />
      {/* lunch: shared fry carton on the bench between them */}
      <Fries x={588} y={640} s={0.55} rot={-4} />
      <Hero look={SAM} pose={sam} rimId="rimB" shadow={0.5} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <NoteCards x={hp.x - 4} y={hp.y + 8} s={0.72} rot={-6} t={t} />
      <IconTag x={632} y={428} t={t - 52} icon={IC.frown} color="#C9D4E8" r={46} />
      <Dust t={t} seed={11} x0={300} y0={380} w={1100} h={420} n={26} o={0.3} />
      {/* muted grade: the afternoon feels drained */}
      <rect x={0} y={0} width={1920} height={1080} fill="#39445E" opacity={0.22} />
    </g>
  );
};

export const p2c4Shots: ShotMap = { P2S20, P2S21, P2S22, P2S23, P2S24, P2S25, P2S26 };
