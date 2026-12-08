import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p1c1 — cold open: the one rule, then the 2:58 PM flinch that snaps the day back to 7 AM.
// P1S1–P1S8. Sets: Gate exterior only (morning grade for S1–S3, warm afternoon grade for S4–S8).
// Blocking: Leo stands centre-right of the arch facing right (screen-right = toward the gate/road);
// the stray ball enters from off-screen right, one bounce, past his face, and rolls left. S7 punches
// in on his legs for the heel diagram; S8 is the SnapFlash trigger — all screen-space, no camera.

const {
  Gate, Basketball, Hero, TitleCard, Tag, FloatLabel, SnapFlash, DrawOn,
  camT, kf, clamp, lerp, easeOut, easeInOut, shake,
  poseAt, faceAt, walkPose, walkPhase, idle, LEO, INK, CREAM, Dust, Glow,
} = K;

// Leo blocks centre-right of the arch facing screen-right (toward gate/road).
// pose.y is the hip; feet land ~140 below on the curb/road edge (y ≈ 960).
const LEO_POS = { x: 900, y: 820, s: 1.0, ground: 960 };
// warm afternoon grade over the morning-lit Gate (S4 onward)
const PMGrade: React.FC<{ o?: number }> = ({ o = 0.18 }) => (
  <rect x={-400} y={-400} width={2720} height={1900} fill="#FF9A4A" opacity={o} />
);

// P1S1: "never take a step backward." — cold-open title over the gate, slow push-in on Leo
export const P1S1: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(LEO_POS.x, LEO_POS.y, LEO_POS.s, { yaw: 0.5, look: 0.5, headTilt: -4 }) },
    { f: len * 0.6, p: { yaw: 0.15, look: 0.1, headTilt: 0, sway: 4 } },
    { f: len, p: { sway: -4 } },
  ]);
  return (
    <g transform={camT(960, 560, kf(t, [[0, 1.06], [len, 1.16]]))}>
      <Gate t={t} />
      <Hero look={LEO} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [len * 0.5, 'tired']]) }} rimId="rimR" shadow={0.5} />
      <Dust t={t} seed={7} x0={200} y0={500} w={1500} h={500} n={22} o={0.35} />
      <TitleCard t={t} lines={['NEVER TAKE A', 'STEP BACKWARD.']} y={150} size={118} />
    </g>
  );
};

// P1S2: "This school has one rule," — Leo walks in toward the gate; a hanging rule placard drops in
export const P1S2: React.FC<ShotProps> = ({ t, len }) => {
  const x = kf(t, [[0, 420], [len * 0.7, 760], [len, 800]]);
  const pose = walkPose(x, walkPhase(x, 420, LEO_POS.s), LEO_POS.ground, LEO_POS.s, {
    ...faceAt(t, [[0, 'neutral'], [len * 0.7, 'neutral']]),
    armR: { a: 16, b: -8 },
  }, 1);
  const drop = easeOut(clamp((t - len * 0.45) / 14));
  return (
    <g transform={camT(920, kf(t, [[0, 570], [len, 560]]), kf(t, [[0, 1.08], [len, 1.14]]))}>
      <Gate t={t} open={0.15} />
      <Hero look={LEO} pose={{ ...pose, x }} rimId="rimR" shadow={0.5} />
      {/* rule placard hanging under the arch sign */}
      <g transform={`translate(960 ${430 + (1 - drop) * -160})`} opacity={drop}>
        <rect x={-190} y={-44} width={380} height={88} rx={14} fill="#5E4636" stroke={INK} strokeWidth={5} />
        <line x1={-170} y1={-70} x2={-120} y2={-118} stroke={INK} strokeWidth={4} />
        <line x1={170} y1={-70} x2={120} y2={-118} stroke={INK} strokeWidth={4} />
        <text x={0} y={16} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={44} fontWeight={700} fill={CREAM} letterSpacing={2}>ONE RULE</text>
      </g>
      <Tag x={300} y={230} t={t - len * 0.35} text="NO STEP BACKS" />
    </g>
  );
};

// P1S3: "never take a single step backward." — Leo strides forward while a left-arrow + slash draws itself on the pavement
export const P1S3: React.FC<ShotProps> = ({ t, len }) => {
  const x = kf(t, [[0, 560], [len * 0.75, 860], [len, 920]]);
  const pose = walkPose(x, walkPhase(x, 560, LEO_POS.s), LEO_POS.ground, LEO_POS.s, {
    ...faceAt(t, [[0, 'worried'], [len * 0.4, 'neutral']]),
  }, 1);
  const arrowT = t - 6;
  const slashT = t - 26;
  return (
    <g transform={camT(940, 620, kf(t, [[0, 1.22], [len, 1.3]]))}>
      <Gate t={t} open={0.3} />
      <Hero look={LEO} pose={{ ...pose, x }} rimId="rimR" shadow={0.5} />
      {/* pavement diagram: forward tick, forbidden backward arrow */}
      <g>
        <line x1={330} y1={952} x2={1560} y2={952} stroke={CREAM} strokeWidth={5} opacity={0.5} />
        {/* backward arrow (points left = back), drawn on */}
        <DrawOn t={arrowT} dur={18} d="M 1480 900 L 1120 900 M 1180 862 L 1120 900 L 1180 938" color="#FF6A5A" width={10} />
        {/* prohibition slash over it */}
        <DrawOn t={slashT} dur={8} d="M 1160 868 L 1500 934" color="#FFE27A" width={12} />
        <text x={1300} y={852} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={40} fontWeight={700} fill="#FF6A5A" opacity={clamp((arrowT - 12) / 8)} letterSpacing={2}>BACKWARD</text>
      </g>
      <Tag x={1590} y={240} t={t - 34} text="NEVER" mark="x" markT={6} />
      <Glow x={960} y={880} r={420} kind="warm" o={0.25} />
    </g>
  );
};

// P1S4: "three feet from the front gate at 2:58 PM" — afternoon grade fades in, clock tag, Leo by the gate
export const P1S4: React.FC<ShotProps> = ({ t, len }) => {
  const grade = kf(t, [[0, 0], [len * 0.4, 0.18], [len, 0.2]]);
  const pose = poseAt(t, [
    { f: 0, p: idle(LEO_POS.x, LEO_POS.y, LEO_POS.s, { yaw: 0.55, look: 0.5, headTilt: 3, armR: { a: 14, b: -10 } }) },
    { f: len * 0.5, p: { yaw: 0.3, look: 0.2, armR: { a: 30, b: -18 } } },
    { f: len, p: { armR: { a: 24, b: -14 }, headTilt: -2 } },
  ]);
  const sway = Math.sin(t / 9) * 2;
  return (
    <g transform={camT(kf(t, [[0, 1005], [len, 985]]), kf(t, [[0, 565], [len, 555]]), kf(t, [[0, 1.12], [len, 1.16]]))}>
      <Gate t={t} open={0.55} />
      <PMGrade o={grade} />
      <Hero look={LEO} pose={{ ...pose, x: LEO_POS.x + sway * 0.3, ...faceAt(t, [[0, 'neutral'], [len * 0.55, 'tired']]) }} rimId="rimR" shadow={0.5} />
      {/* drifting afternoon dust + heat glow */}
      <Dust t={t} seed={21} x0={300} y0={420} w={1400} h={420} n={18} o={0.3} />
      <Tag x={LEO_POS.x + 40} y={430} t={t - 20} text="2:58 PM" />
      <FloatLabel x={560} y={330} t={t - 55} text="3 FEET AWAY" color="#FFD9A0" size={54} />
    </g>
  );
};

// P1S5: "a stray basketball bounced straight toward my face" — ball arcs in from the right, one bounce, past his face
export const P1S5: React.FC<ShotProps> = ({ t, len }) => {
  // piecewise ball path: off-screen right -> floor bounce -> face height -> rolls past to the left
  const keys: [number, number, number][] = [
    [0, 1960, 240], [22, 1420, 950], [46, 1070, 640], [66, 720, 960], [len, 400, 965],
  ];
  let bi = 0;
  while (bi < keys.length - 2 && t > keys[bi + 1][0]) bi++;
  const [t0, x0, y0] = keys[bi];
  const [t1, x1, y1] = keys[bi + 1];
  const bp = easeInOut(clamp((t - t0) / Math.max(1, t1 - t0)));
  const bx = lerp(x0, x1, bp);
  const by = lerp(y0, y1, bp) - Math.sin(bp * Math.PI) * (bi === 0 ? 60 : 30);
  const near = clamp(1 - Math.abs(t - 46) / 22); // close to face window
  const pose = poseAt(t, [
    { f: 0, p: idle(LEO_POS.x, LEO_POS.y, LEO_POS.s, { yaw: 0.5, look: 0.55, headTilt: 2 }) },
    { f: 40, p: { yaw: 0.2, look: 0.1, headTilt: -8, tilt: -4, armL: { a: 30, b: -20 }, armR: { a: 40, b: -26 } } },
    { f: len, p: { tilt: -8, armL: { a: 55, b: -35 }, armR: { a: 65, b: -40 }, headTilt: -14 } },
  ]);
  const sh = shake(t, 46, 8, 5 * near);
  return (
    <g transform={camT(kf(t, [[0, 1030], [len, 990]]), 590, kf(t, [[0, 1.18], [len, 1.24]]))}>
      <Gate t={t} open={0.6} />
      <PMGrade o={0.19} />
      <Hero look={LEO} pose={{ ...pose, x: LEO_POS.x + sh.x * 0.4, y: LEO_POS.y + sh.y * 0.4, ...faceAt(t, [[0, 'neutral'], [38, 'shock']]) }} rimId="rimR" shadow={0.5} />
      {/* bounce dust at the floor contact */}
      {t > 20 && t < 34 ? (
        <g transform="translate(1420 950)" opacity={clamp(1 - (t - 20) / 14)}>
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={Math.cos(i * 1.7) * (14 + (t - 20) * 3)} cy={-Math.abs(Math.sin(i * 2)) * (10 + (t - 20) * 2)} r={7 - (t - 20) * 0.3} fill={CREAM} />
          ))}
        </g>
      ) : null}
      {/* speed smear ghosts behind the ball */}
      {[14, 28].map((g) => {
        const gp = easeInOut(clamp((t - g) / 20));
        const gx = lerp(1960, 1070, gp);
        const gy = lerp(240, 640, gp) - Math.sin(gp * Math.PI) * 80;
        return t > g && t < g + 22 ? (
          <g key={g} opacity={0.25}>
            <Basketball x={gx} y={gy} s={0.8} rot={t * 14} />
          </g>
        ) : null;
      })}
      <Basketball x={bx} y={by} s={1} rot={t * 18} />
      <Glow x={bx} y={by} r={140} kind="warm" o={0.2} />
    </g>
  );
};

// P1S6: "I didn't think, I flinched." — full flinch: squash, arms up, camera jolt, motion arcs
export const P1S6: React.FC<ShotProps> = ({ t, len }) => {
  const flinchAt = 12;
  const pose = poseAt(t, [
    { f: 0, p: idle(LEO_POS.x - 60, LEO_POS.y, LEO_POS.s, { yaw: 0.3, look: 0.2, headTilt: -6, tilt: -4 }) },
    { f: flinchAt, p: { x: LEO_POS.x - 60, squash: 0 } },
    { f: flinchAt + 8, p: { squash: -0.12, tilt: -14, headTilt: -20, armL: { a: 80, b: -30 }, armR: { a: 95, b: -35 }, look: -0.4, yaw: -0.2 } },
    { f: len, p: { squash: -0.05, tilt: -10, armL: { a: 60, b: -25 }, armR: { a: 70, b: -30 } } },
  ]);
  const jolt = t > flinchAt ? Math.exp(-(t - flinchAt) / 7) : 0;
  const cx = 960 + Math.sin((t - flinchAt) * 2.4) * 9 * jolt;
  const cy = 585 - 6 * jolt;
  return (
    <g transform={camT(cx, cy, kf(t, [[0, 1.26], [len, 1.34]]))}>
      <Gate t={t} open={0.7} />
      <PMGrade o={0.2} />
      <Hero look={LEO} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [len * 0.6, 'oops']]) }} rimId="rimR" shadow={0.5} />
      {/* flinch arcs */}
      {t > flinchAt && t < flinchAt + 16 ? (
        <g opacity={clamp(1 - (t - flinchAt) / 16)}>
          <path d={`M ${LEO_POS.x - 140} ${LEO_POS.y - 320} q -60 -40 -110 -10`} fill="none" stroke={CREAM} strokeWidth={7} strokeLinecap="round" />
          <path d={`M ${LEO_POS.x + 160} ${LEO_POS.y - 300} q 70 -30 120 10`} fill="none" stroke={CREAM} strokeWidth={7} strokeLinecap="round" />
        </g>
      ) : null}
      <FloatLabel x={LEO_POS.x} y={300} t={t - flinchAt - 2} text="FLINCH!" color="#FF9A8A" size={60} />
      <Dust t={t} seed={33} x0={500} y0={700} w={900} h={260} n={14} o={0.3} />
    </g>
  );
};

// P1S7: "My left heel slid six inches behind my right." — punch-in on the legs; staggered stance + 6-inch diagram
export const P1S7: React.FC<ShotProps> = ({ t, len }) => {
  const slide = easeOut(clamp((t - 14) / 40));
  const pose = poseAt(t, [
    { f: 0, p: idle(LEO_POS.x, LEO_POS.y, LEO_POS.s, { yaw: 0.35, look: 0.3, tilt: -8, headTilt: -10 }) },
    { f: len * 0.5, p: { tilt: -12, headTilt: -14, legL: { a: -18, b: -6 }, legR: { a: 18, b: 4 }, armL: { a: 30, b: -20 }, armR: { a: 45, b: -28 } } },
    { f: len, p: { tilt: -11, headTilt: -12, legL: { a: -24, b: -8 }, legR: { a: 16, b: 2 } } },
  ]);
  const dim = clamp((t - 20) / 16);
  return (
    <g transform={camT(960, 790, kf(t, [[0, 1.9], [len * 0.4, 2.3], [len, 2.4]]))}>
      <Gate t={t} open={0.75} />
      <PMGrade o={0.2} />
      {/* floor line under the feet */}
      <line x1={330} y1={965} x2={1600} y2={965} stroke={CREAM} strokeWidth={4} opacity={0.55} />
      <Hero look={LEO} pose={{ ...pose, x: LEO_POS.x - 30 * slide, ...faceAt(t, [[0, 'dizzy'], [len * 0.6, 'shock']]) }} rimId="rimR" shadow={0.5} />
      {/* 6-inch dimension diagram between the heels */}
      <g opacity={dim}>
        <line x1={806} y1={990} x2={806 + 96 * dim} y2={990} stroke="#FFE27A" strokeWidth={5} />
        <line x1={806} y1={978} x2={806} y2={1002} stroke="#FFE27A" strokeWidth={5} />
        <line x1={902} y1={978} x2={902} y2={1002} stroke="#FFE27A" strokeWidth={5} />
        <path d="M 806 990 l 12 -8 M 806 990 l 12 8" stroke="#FFE27A" strokeWidth={5} fill="none" />
        <path d="M 902 990 l -12 -8 M 902 990 l -12 8" stroke="#FFE27A" strokeWidth={5} fill="none" />
        <Tag x={854} y={1040} t={t - 24} text="6 IN" />
      </g>
      <Glow x={960} y={860} r={360} kind="warm" o={0.3} />
      <Dust t={t} seed={44} x0={600} y0={760} w={800} h={200} n={12} o={0.28} />
    </g>
  );
};

// P1S8: "Snap." — the rewind trigger: white-blue flash + SNAP. card, then white-out into the loop
export const P1S8: React.FC<ShotProps> = ({ t, len }) => {
  // p stays < 1 through the shot so the SNAP card is still up when the white-out lands
  const p = clamp((t - 4) / 34);
  const white = kf(t, [[0, 0], [len * 0.55, 0], [len - 2, 0.85]]);
  const pose = poseAt(t, [
    { f: 0, p: idle(LEO_POS.x, LEO_POS.y, LEO_POS.s, { yaw: 0.2, tilt: -10, headTilt: -16, armL: { a: 60, b: -30 }, armR: { a: 75, b: -35 } }) },
    { f: len, p: { tilt: -12, headTilt: -18 } },
  ]);
  return (
    <>
      <g transform={camT(960, kf(t, [[0, 600], [len, 560]]), kf(t, [[0, 1.2], [len, 1.05]]))}>
        <Gate t={t} open={0.8} />
        <PMGrade o={0.2} />
        <Hero look={LEO} pose={{ ...pose, ...faceAt(t, [[0, 'shock']]) }} rimId="rimR" shadow={0.5} />
        {/* white-out riding the flash */}
        <rect x={-400} y={-400} width={2720} height={1900} fill="#DFF1FF" opacity={white} />
      </g>
      {/* screen-space rewind flash + SNAP card — must not inherit the camera */}
      <SnapFlash p={p} label="7:00 AM" />
      <rect x={0} y={0} width={1920} height={1080} fill="#DFF1FF" opacity={white * 0.9} />
    </>
  );
};

export const p1c1Shots: ShotMap = { P1S1, P1S2, P1S3, P1S4, P1S5, P1S6, P1S7, P1S8 };
