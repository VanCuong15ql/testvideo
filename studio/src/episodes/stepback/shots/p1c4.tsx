import React from 'react';
import { DizzyStars } from '../../../engine';
import type { ShotMap, ShotProps, Expr } from '../../../engine';
import * as K from './common';

// Scene p1c4 — the hallway rule in action: students do synchronized loop-circles,
// Leo demonstrates the pencil "Roomba loop", and Sam coins "the loop tax" at the
// lockers at 7:15 AM. P1S25–P1S32. Set: Hall (lockers + perspective floor).

const {
  Hall, LEO, SAM, MAYA, SENIOR, Pencil, Mug,
  camT, kf, clamp, lerp, easeInOut, easeOut, easeIn, settle,
  faceAt, walkPose, walkPhase, idle, Hero, Tag, Sparkle, Say, DrawOn, IconTag, IC,
  INK, CREAM,
} = K;

// ---------- shared blocking ----------
const FLOOR = 872; // feet line for standing characters in the Hall

/** Full ellipse path centred (cx,cy) — used for the dashed loop orbits. */
const ell = (cx: number, cy: number, rx: number, ry: number) =>
  `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 1 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 1 ${cx - rx} ${cy}`;

/** Signed arc length along an ellipse from angle a0 to a1 (numeric quadrature) —
 *  feeds walkPhase-style gait so orbiting feet match ground speed. */
const ellArc = (rx: number, ry: number, a0: number, a1: number) => {
  const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * 12));
  let s = 0;
  for (let i = 0; i < n; i++) {
    const u0 = a0 + ((a1 - a0) * i) / n;
    const u1 = a0 + ((a1 - a0) * (i + 1)) / n;
    s += Math.hypot((Math.cos(u1) - Math.cos(u0)) * rx, (Math.sin(u1) - Math.sin(u0)) * ry);
  }
  return a1 >= a0 ? s : -s;
};

/** Gentle idle-life offsets so standing characters never freeze. */
const life = (t: number, ph = 0) => ({
  sway: 4 * Math.sin(t / 17 + ph),
  headTilt: 2.2 * Math.sin(t / 23 + ph * 1.7),
  look: 0.12 * Math.sin(t / 31 + ph),
});

// P1S25: "That's why our hallways look like a weird synchronized dance." —
// four students orbiting offset ellipses at the same speed, phase-shifted.
const DANCERS: { look: typeof LEO; cx: number; fy: number; rx: number; ry: number; ph: number; s: number; expr: Expr }[] = [
  { look: LEO, cx: 560, fy: 884, rx: 150, ry: 56, ph: 0.0, s: 1.0, expr: 'happy' },
  { look: SAM, cx: 890, fy: 862, rx: 185, ry: 68, ph: 1.65, s: 0.97, expr: 'smug' },
  { look: MAYA, cx: 1210, fy: 876, rx: 155, ry: 60, ph: 3.3, s: 0.94, expr: 'happy' },
  { look: SENIOR, cx: 1470, fy: 868, rx: 135, ry: 54, ph: 4.9, s: 0.9, expr: 'neutral' },
];

export const P1S25: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 935]]), kf(t, [[0, 552], [len, 545]]), kf(t, [[0, 1.04], [len, 1.1]]))}>
      <Hall t={t} />
      {/* dashed orbit paths */}
      {DANCERS.map((d, i) => (
        <path key={i} d={ell(d.cx, d.fy, d.rx, d.ry)} fill="none" stroke={CREAM} strokeWidth={4}
          strokeDasharray="4 16" opacity={0.28} />
      ))}
      {DANCERS.map((d, i) => {
        const th = t * 0.06 + d.ph;
        const x = d.cx + d.rx * Math.cos(th);
        const fy = d.fy + d.ry * Math.sin(th);
        const depth = (fy - (d.fy - d.ry)) / (2 * d.ry); // 0 far .. 1 near
        const sc = d.s * (0.93 + 0.14 * depth);
        const gait = (ellArc(d.rx, d.ry, d.ph, th) / (115 * sc)) * Math.PI;
        const pose = walkPose(x, gait, fy, sc,
          { ...life(t, i), expr: d.expr, look: Math.sin(th) * 0.35 },
          Math.sin(th) < 0 ? 1 : -1);
        return <Hero key={i} look={d.look} pose={pose} rimId={i % 2 ? 'rimL' : 'rimR'} shadow={0.45} />;
      })}
      {/* glints around the dance floor */}
      <Sparkle x={700} y={720} t={(t + 20) % 90} s={0.9} />
      <Sparkle x={1130} y={690} t={(t + 55) % 90} s={0.8} />
      <Sparkle x={1390} y={740} t={(t + 75) % 90} s={0.85} />
      <Tag x={960} y={140} t={t - 8} text="SYNCHRONIZED DANCE" />
    </g>
  );
};

// ---------- the pencil Roomba loop (P1S26–P1S27 share the same ellipse) ----------
const LC = { x: 850, y: 845, rx: 330, ry: 100 };
const A_S = 0.28;             // angle where the walk-in ends
const A_END = 0.848 - Math.PI * 2; // ~full turn, lands beside the pencil
const PENCIL_FLOOR = { x: 1050, y: 912 };
const LOOP_D = ell(LC.x, LC.y, LC.rx, LC.ry);

/** Position on the loop ellipse at angle a (feet contact point). */
const loopPos = (a: number) => ({ x: LC.x + LC.rx * Math.cos(a), y: LC.y + LC.ry * Math.sin(a) });

/** Whoosh arcs trailing the looping student. */
const Whoosh: React.FC<{ x: number; y: number; t: number; n?: number }> = ({ x, y, t, n = 3 }) => (
  <g opacity={0.55}>
    {Array.from({ length: n }).map((_, i) => {
      const ph = (t * 0.22 + i * 0.9) % 3;
      const r = 60 + i * 34 + ph * 22;
      const a0 = -0.5 - ph * 0.5;
      return (
        <path key={i}
          d={`M ${x - r * 0.9} ${y - 120 - i * 26} Q ${x - r} ${y - 150 - i * 26} ${x - r * 1.15} ${y - 96 - i * 26}`}
          fill="none" stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round"
          opacity={clamp(1 - ph / 3)} transform={`rotate(${a0 * 20} ${x} ${y - 120})`} />
      );
    })}
  </g>
);

// P1S26: "you don't back up to grab it. You walk forward in a wide, dramatic circle..." —
// Leo walks in, drops his pencil behind, then does a full Roomba loop to get it.
export const P1S26: React.FC<ShotProps> = ({ t, len }) => {
  const L0 = 26;
  const L1 = len - 20;
  const GRAB = len - 14;
  // walk-in then loop
  const u = easeInOut(clamp((t - L0) / Math.max(1, L1 - L0)));
  const a = A_S + (A_END - A_S) * u;
  const lp = loopPos(a);
  const looping = t >= L0 && t <= L1 + 6;
  const xw = kf(t, [[0, 560], [24, 1167]]);
  const x = t < L0 ? xw : lp.x;
  const fy = t < L0 ? FLOOR : lp.y;
  const sc = t < L0 ? 1.0 : clamp(0.9 + (lp.y - 745) * 0.001, 0.85, 1.12);
  const gait = ((t < L0 ? Math.abs(xw - 560) : Math.abs(1167 - 560)) + Math.abs(ellArc(LC.rx, LC.ry, A_S, a))) / (115 * sc) * Math.PI;
  const pose = walkPose(x, gait, fy, sc,
    { ...life(t), ...faceAt(t, [[0, 'neutral'], [L0 + 4, 'dizzy'], [L1 + 2, 'happy']]), headTilt: looping ? Math.sin(a * 2) * 6 : 0 },
    t < L0 ? 1 : Math.sin(a) >= 0 ? 1 : -1);
  // grab reach at the end
  const grabK = easeInOut(clamp((t - GRAB) / 10));
  const finalPose = t > GRAB
    ? { ...pose, armR: { a: lerp(pose.armR.a, 58, grabK), b: lerp(pose.armR.b, -34, grabK) }, expr: 'happy' as Expr }
    : pose;

  // pencil: held -> drop -> floor -> grabbed
  const DROP = 19;
  const xAtDrop = kf(Math.min(t, DROP), [[0, 560], [24, 1167]]);
  let px = xAtDrop + 42;
  let py = 688;
  let prot = -18;
  let pScale = 0.85;
  if (t >= DROP) {
    const f = clamp((t - DROP) / 11);
    px = lerp(xAtDrop + 42, PENCIL_FLOOR.x, easeIn(f));
    py = lerp(688, PENCIL_FLOOR.y, f * f) - Math.sin(f * Math.PI) * 26;
    prot = lerp(-18, 84, f);
    if (t > DROP + 11) py += settle(t - DROP - 11, 9, 1.1, 7); // floor bounce
  }
  if (t > GRAB) {
    const g = easeInOut(clamp((t - GRAB) / 10));
    px = lerp(PENCIL_FLOOR.x, finalPose.x + 34, g);
    py = lerp(PENCIL_FLOOR.y + settle(t - DROP - 11, 9, 1.1, 7) * (1 - g), finalPose.y - 52, g);
    prot = lerp(84, -24, g);
  }
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 972]]), kf(t, [[0, 552], [len, 545]]), kf(t, [[0, 1.03], [len, 1.1]]))}>
      <Hall t={t} />
      {/* the loop path draws itself as he walks it */}
      <DrawOn d={LOOP_D} t={t - L0} dur={L1 - L0} color="#FFE9B0" width={5} />
      <ellipse cx={LC.x} cy={LC.y} rx={LC.rx} ry={LC.ry} fill="none" stroke={CREAM}
        strokeWidth={3} strokeDasharray="4 18" opacity={looping ? 0.22 : 0.12} />
      {looping ? <Whoosh x={x} y={fy} t={t} /> : null}
      <Hero look={LEO} pose={finalPose} rimId="rimR" shadow={0.5} />
      <Pencil x={px} y={py} s={pScale} rot={prot} />
      {/* floor marker where the pencil lands */}
      {t > DROP + 8 && t < GRAB ? (
        <ellipse cx={PENCIL_FLOOR.x} cy={PENCIL_FLOOR.y + 6} rx={26} ry={8} fill={INK} opacity={0.3} />
      ) : null}
      <Sparkle x={PENCIL_FLOOR.x} y={PENCIL_FLOOR.y - 30} t={t - L1 - 4} s={0.9} />
    </g>
  );
};

// P1S27: "dramatic circle like a malfunctioning Roomba." — same loop, faster,
// dizzy stars, flailing arms, whoosh arcs.
export const P1S27: React.FC<ShotProps> = ({ t, len }) => {
  const T0 = 4;
  const T1 = len - 10;
  const u = easeInOut(clamp((t - T0) / (T1 - T0)));
  const a = A_S + (A_END - A_S) * u * 1.0 - (t > T1 ? (t - T1) * 0.06 : 0);
  const lp = loopPos(a);
  const wob = Math.sin(t / 4) * 8;
  const sc = clamp(0.92 + (lp.y - 745) * 0.001, 0.88, 1.12);
  const pose = walkPose(lp.x + wob * 0.4, (Math.abs(ellArc(LC.rx, LC.ry, A_S, a)) / (115 * sc)) * Math.PI, lp.y, sc,
    { ...faceAt(t, [[0, 'dizzy'], [len - 6, 'oops']]), look: 0.3 },
    Math.sin(a) >= 0 ? 1 : -1);
  const flail = { armL: { a: 46 + 12 * Math.sin(t / 5), b: -18 }, armR: { a: 52 + 12 * Math.sin(t / 5 + 2), b: -14 } };
  return (
    <g transform={camT(880, 560, kf(t, [[0, 1.22], [len, 1.3]]))}>
      <Hall t={t} />
      <DrawOn d={LOOP_D} t={t - T0} dur={T1 - T0} color="#FFD9A0" width={6} />
      <ellipse cx={LC.x} cy={LC.y} rx={LC.rx} ry={LC.ry} fill="none" stroke="#FFD9A0"
        strokeWidth={4} strokeDasharray="10 14" opacity={0.4} transform={`rotate(${t * 1.5} ${LC.x} ${LC.y})`} />
      <Whoosh x={lp.x} y={lp.y} t={t} n={4} />
      <Hero look={LEO} pose={{ ...pose, ...flail, headTilt: Math.sin(t / 3.5) * 9 }} rimId="rimR" shadow={0.5} />
      <DizzyStars x={lp.x} y={lp.y - 250} t={t - T0} rx={95} ry={42} />
      <Tag x={960} y={205} t={t - 12} text="MALFUNCTIONING ROOMBA" />
    </g>
  );
};

// P1S28: "My best friend Sam calls it 'the loop tax.'" — Sam strolls in, Leo still recovering.
export const P1S28: React.FC<ShotProps> = ({ t, len }) => {
  const arrive = 56;
  const samX = kf(t, [[0, 2050], [arrive, 1235]]);
  const sam = t < arrive
    ? walkPose(samX, walkPhase(samX, 2050, 0.97), 866, 0.97, { ...faceAt(t, [[0, 'smug'], [len, 'smug']]) }, -1)
    : { ...idle(1235, 866, 0.97, { ...life(t, 2), facing: -1, yaw: -0.35, look: -0.55, armL: { a: 18, b: -12 } }), ...faceAt(t, [[0, 'smug'], [len, 'happy']]) };
  const leo = { ...idle(735, FLOOR, 1.0, { ...life(t), yaw: 0.35, look: 0.4, expr: 'happy', armR: { a: 30, b: -18 } }) };
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 945]]), kf(t, [[0, 555], [len, 548]]), kf(t, [[0, 1.08], [len, 1.14]]))}>
      <Hall t={t} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      {/* pencil still in Leo's hand */}
      <Pencil x={leo.x + 44} y={leo.y - 96} s={0.7} rot={-16} />
      <Hero look={SAM} pose={sam} rimId="rimL" shadow={0.45} />
      <Tag x={960} y={150} t={t - 30} text="THE LOOP TAX" />
      <Sparkle x={1235} y={640} t={t - arrive - 4} s={0.8} />
    </g>
  );
};

// P1S29: "'You looped again, didn't you?' Sam asked," — lockers two-shot, Sam's bubble.
export const P1S29: React.FC<ShotProps> = ({ t, len }) => {
  const raise = easeOut(clamp((t - 12) / 14));
  const sam = {
    ...idle(1180, 866, 0.97, {
      facing: -1, yaw: -0.4, ...life(t, 2), look: -0.55,
      armL: { a: lerp(15, 48, raise), b: lerp(-10, -34, raise) },
      handL: 'open' as const,
    }),
    ...faceAt(t, [[0, 'smug'], [len * 0.6, 'happy'], [len, 'smug']]),
  };
  const leo = {
    ...idle(740, FLOOR, 1.0, { ...life(t), yaw: 0.42, look: 0.45, armL: { a: 14, b: -10 } }),
    ...faceAt(t, [[0, 'oops'], [26, 'worried'], [len, 'worried']]),
    headTilt: 3 + 2 * Math.sin(t / 9),
  };
  return (
    <g transform={camT(900, 560, kf(t, [[0, 1.12], [len, 1.18]]))}>
      <Hall t={t} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <Hero look={SAM} pose={sam} rimId="rimL" shadow={0.45} />
      <Say x={1090} y={315} tx={1190} ty={645} text="You looped again, didn't you?" at={16} until={len - 4} t={t} fs={40} maxW={580} />
      <IconTag t={t - 42} x={800} y={600} icon={IC.ask} r={46} />
    </g>
  );
};

// P1S30: "catching up to me by the lockers at 7:15 AM." — Sam closes the gap, wall-clock tag.
export const P1S30: React.FC<ShotProps> = ({ t, len }) => {
  const arrive = 58;
  const samX = kf(t, [[0, 1400], [arrive, 968]]);
  const sam = t < arrive
    ? walkPose(samX, walkPhase(samX, 1400, 0.96), 864, 0.96, { ...faceAt(t, [[0, 'neutral'], [len, 'smug']]) }, -1)
    : { ...idle(968, 864, 0.96, { ...life(t, 2), facing: -1, yaw: -0.3, look: -0.5, armL: { a: 20, b: -14 } }), ...faceAt(t, [[0, 'smug'], [len, 'smug']]) };
  const leo = { ...idle(700, FLOOR, 1.0, { ...life(t), yaw: 0.35, look: 0.5, expr: 'happy' }) };
  // little wall clock, hands at 7:15
  const hx = 330, hy = 175;
  const hourA = ((7 + 15 / 60) * 30 - 90) * Math.PI / 180;
  const minA = (15 * 6 - 90) * Math.PI / 180;
  return (
    <g transform={camT(880, 555, kf(t, [[0, 1.08], [len, 1.14]]))}>
      <Hall t={t} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <Hero look={SAM} pose={sam} rimId="rimL" shadow={0.45} />
      {/* clock */}
      <g transform={`translate(${hx} ${hy})`}>
        <circle cx={0} cy={0} r={52} fill={CREAM} stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={0} r={6} fill={INK} />
        <line x1={0} y1={0} x2={Math.cos(hourA) * 30} y2={Math.sin(hourA) * 30} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <line x1={0} y1={0} x2={Math.cos(minA) * 40} y2={Math.sin(minA) * 40} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <line x1={0} y1={-52} x2={0} y2={-40} stroke={INK} strokeWidth={4} />
      </g>
      <Tag x={445} y={hy} t={t - 6} text="7:15 AM" />
    </g>
  );
};

// P1S31: "He pointed at my slightly crushed coffee cup." — Sam points, Leo's mug tilts.
export const P1S31: React.FC<ShotProps> = ({ t, len }) => {
  const point = easeOut(clamp((t - 8) / 16));
  const sam = {
    ...idle(1005, 866, 0.95, {
      facing: -1, yaw: -0.45, ...life(t, 2), look: -0.5,
      armR: { a: lerp(22, 66, point), b: lerp(-14, -8, point) },
      handR: 'point' as const,
    }),
    ...faceAt(t, [[0, 'smug'], [len * 0.6, 'happy'], [len, 'smug']]),
  };
  const mugX = 782, mugY = 800;
  const mugRot = -14 - 3 * Math.sin(t / 7); // crushed cup trembles
  const leo = {
    ...idle(722, FLOOR, 1.0, { ...life(t), yaw: 0.4, look: 0.25, headTilt: 6 }),
    ...faceAt(t, [[0, 'worried'], [len, 'worried']]),
  };
  return (
    <g transform={camT(870, 575, kf(t, [[0, 1.18], [len, 1.24]]))}>
      <Hall t={t} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      {/* the slightly crushed coffee cup in Leo's hand */}
      <g transform={`translate(${mugX} ${mugY + 4 * Math.sin(t / 7)}) scale(0.9)`}>
        <Mug x={0} y={0} rot={mugRot} f={t} steam={0.45} />
        {/* crush dents */}
        <path d="M -16 -30 q 8 -6 16 0" fill="none" stroke={INK} strokeWidth={3} opacity={0.55} />
        <path d="M -20 -12 q 10 -5 18 2" fill="none" stroke={INK} strokeWidth={3} opacity={0.45} />
        <path d="M 8 -44 l 10 -4" stroke={INK} strokeWidth={3.5} strokeLinecap="round" opacity={0.6} />
      </g>
      <Hero look={SAM} pose={sam} rimId="rimL" shadow={0.45} />
      {/* pointing gesture trail */}
      <DrawOn d={`M ${sam.x - 78} ${sam.y - 168} Q ${sam.x - 140} ${sam.y - 150} ${mugX + 10} ${mugY - 30}`} t={t - 22} dur={12} color="#FFE9B0" width={4} />
      <Sparkle x={mugX + 6} y={mugY - 52} t={t - 44} s={0.75} />
    </g>
  );
};

// P1S32: "'You only squeeze the lid like that when you're mad at time.'" — Sam's verdict, Leo guilty.
export const P1S32: React.FC<ShotProps> = ({ t, len }) => {
  const sam = {
    ...idle(1005, 866, 0.95, {
      facing: -1, yaw: -0.4, ...life(t, 2), look: -0.45,
      armR: { a: lerp(60, 42, easeOut(clamp(t / 20))), b: -10 },
      handR: 'point' as const,
    }),
    ...faceAt(t, [[0, 'smug'], [len * 0.55, 'happy'], [len, 'smug']]),
  };
  const mugX = 786, mugY = 806;
  const leo = {
    ...idle(726, FLOOR, 1.0, { ...life(t), yaw: 0.38, look: -0.15, headTilt: 9 }),
    ...faceAt(t, [[0, 'worried'], [30, 'oops'], [len, 'worried']]),
  };
  return (
    <g transform={camT(870, 575, kf(t, [[0, 1.18], [len, 1.24]]))}>
      <Hall t={t} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <g transform={`translate(${mugX} ${mugY + 6 * Math.sin(t / 8)}) scale(0.9) rotate(${-4 * Math.sin(t / 9)})`}>
        <Mug x={0} y={0} rot={-18} f={t} steam={0.2} />
        <path d="M -16 -30 q 8 -6 16 0" fill="none" stroke={INK} strokeWidth={3} opacity={0.55} />
        <path d="M -20 -12 q 10 -5 18 2" fill="none" stroke={INK} strokeWidth={3} opacity={0.45} />
      </g>
      <Hero look={SAM} pose={sam} rimId="rimL" shadow={0.45} />
      <Say x={1100} y={300} tx={1005} ty={625} text="You only squeeze the lid like that when you're mad at time." at={6} until={len - 3} t={t} fs={36} maxW={660} />
      <IconTag t={t - 20} x={790} y={600} icon={IC.frown} r={44} />
    </g>
  );
};

export const p1c4Shots: ShotMap = { P1S25, P1S26, P1S27, P1S28, P1S29, P1S30, P1S31, P1S32 };
