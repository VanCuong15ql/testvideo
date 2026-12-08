import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p4c1 — the alarm override + the escape begins (P4S1–P4S10).
// Sets: Hallway only (door='open' once the alarm trips). Depth: Hallway bg →
// AlarmUnit (rule board + glass call-point on the left wall) → characters →
// HallForeground. Blocking: Chi slumps centre-left, Tùng catches her, Minh
// crosses to the call-point on the left wall (x≈330), smashes it, then they
// sprint right toward the stairs.
// Keyframe budget: every shot has camera move + ≥2 pose/prop motions
// (Chi's faint, Tùng's panic, Minh's breath/walk/punch, glass shards, bell
// flashes, door bursts, run cycle).

const {
  Hallway, HallForeground, FireAlarm, RuleBoard, Glow, GlueSplat,
  camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, spring,
  shake, rnd, poseAt, faceAt, walkPose, walkPhase, Hero, Say,
  idle, MINH, TUNG, CHI, INK,
} = K;

// ---------- shared blocking ----------
const FLOOR = 1010;            // shoe level for splats
const HIP_Y = 878;             // standing hip height (feet ≈ 1018)
const ALARM = { x: 330, y: 720 };          // glass call-point, left wall
const BOARD = { x: 330, y: 415 };          // nội quy board above it
const MINH0 = { x: 1120, y: HIP_Y, s: 1.0 };
const TUNG0 = { x: 890, y: 888, s: 0.95 };
const CHI_STAND = { x: 740, y: 890, s: 0.92 };
const CHI_SLUMP = { x: 770, y: 968, s: 0.9 };

// Chi fainting: half-standing → slumped sit, dizzy eyes, legs folded.
const chiFaint = (t: number, len: number): Pose =>
  poseAt(t, [
    { f: 0, p: idle(CHI_STAND.x, CHI_STAND.y, CHI_STAND.s, { yaw: -0.2, look: -0.3, tilt: 6, headTilt: 10, expr: 'tired' }) },
    { f: len * 0.45, p: idle(CHI_STAND.x, CHI_STAND.y + 30, CHI_STAND.s, { yaw: -0.1, tilt: 18, headTilt: 22, legL: { a: 60, b: -26 }, legR: { a: 52, b: -20 }, armL: { a: 24, b: -30 }, armR: { a: 30, b: -36 } }) },
    { f: len, p: idle(CHI_SLUMP.x, CHI_SLUMP.y, CHI_SLUMP.s, { tilt: 20, headTilt: 26, legL: { a: 74, b: -32 }, legR: { a: 66, b: -26 }, armL: { a: 30, b: -34 }, armR: { a: 36, b: -40 } }) },
  ]);

// Chi settled against Tùng (P4S3 onward).
const chiLean = (x = 812, y = 952): Pose =>
  idle(x, y, 0.88, {
    facing: -1, tilt: 14, headTilt: 18, squash: 0.06,
    legL: { a: 66, b: -30 }, legR: { a: 58, b: -24 },
    armL: { a: 22, b: -30 }, armR: { a: 28, b: -36 },
    expr: 'dizzy', look: -0.2,
  });

// The glass box + rule board on the left hallway wall.
const AlarmUnit: React.FC<{ t: number; smashed?: number; pulled?: number; alert?: number }> = ({ t, smashed = 0, pulled = 0, alert = 0 }) => (
  <g>
    <RuleBoard x={BOARD.x} y={BOARD.y} w={400} h={270} t={t} seed={7} />
    {/* hazard stripe under the board */}
    <g transform={`translate(${BOARD.x} ${BOARD.y + 165})`}>
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 52 - 14} y={-8} width={26} height={16} fill={i % 2 ? '#F4EEE0' : '#B4543F'} opacity={0.85} />
      ))}
    </g>
    <FireAlarm x={ALARM.x} y={ALARM.y} s={1.05} smashed={smashed} pulled={pulled} t={t} />
    {alert > 0.01 ? (
      <g>
        <Glow x={ALARM.x} y={ALARM.y - 40} r={430} kind="red" o={0.5 * alert} />
        <circle cx={ALARM.x} cy={ALARM.y - 20} r={54 + ((t * 3.2) % 55)} fill="none" stroke="#FF4A3D" strokeWidth={6} opacity={alert * (1 - ((t * 3.2) % 55) / 55)} />
        <circle cx={ALARM.x + 40} cy={ALARM.y - 95} r={9 + Math.sin(t * 0.5) * 2.5} fill={Math.sin(t * 0.5) > 0 ? '#FF4A3D' : '#5A1E1A'} stroke={INK} strokeWidth={3} />
      </g>
    ) : null}
  </g>
);

// Glue splat under a pair of feet (they are all stuck until the alarm).
const FeetGlue: React.FC<{ x: number; y?: number; o?: number }> = ({ x, y = FLOOR + 6, o = 1 }) => (
  <GlueSplat x={x - 16} y={y} s={0.55} rot={-8} o={o} />
);

// Glass shards after the smash — deterministic scatter via rnd().
const Shards: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  if (t < at) return null;
  const dt = t - at;
  return (
    <g>
      {Array.from({ length: 14 }, (_, i) => {
        const a = rnd(31, i) * Math.PI * 2;
        const sp = 2.2 + rnd(32, i) * 4.5;
        const px = ALARM.x + 10 + Math.cos(a) * sp * dt * 0.9 - dt * 0.4;
        const py = ALARM.y - 60 + Math.sin(a) * sp * dt * 0.55 + dt * dt * 0.16;
        const o = clamp(1 - (dt - 30) / 45);
        if (o <= 0) return null;
        return (
          <polygon
            key={i}
            points={`${rnd(33, i) * 16 - 8},${rnd(34, i) * 12 - 6} ${rnd(35, i) * 18 - 9},${rnd(36, i) * 14 - 7} ${rnd(37, i) * 14 - 7},${rnd(38, i) * 16 - 8}`}
            transform={`translate(${px} ${py}) rotate(${dt * (rnd(39, i) - 0.5) * 9 + rnd(40, i) * 90})`}
            fill={i % 3 === 0 ? '#D9534F' : i % 3 === 1 ? '#F4EEE0' : '#8FD3FF'}
            stroke={INK} strokeWidth={2.5} opacity={o}
          />
        );
      })}
      {/* glittering shard dust */}
      {Array.from({ length: 10 }, (_, i) => {
        const px = ALARM.x + (rnd(41, i) - 0.5) * 200;
        const py = ALARM.y - 40 + (rnd(42, i) - 0.5) * 160 + dt * 0.5;
        return <circle key={i} cx={px} cy={py} r={2 + rnd(43, i) * 3} fill="#FFE9B0" opacity={clamp(1 - dt / 40) * 0.8} />;
      })}
    </g>
  );
};

// Impact star at the glass.
const ImpactStar: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const dt = t - at;
  if (dt < 0 || dt > 16) return null;
  const o = 1 - dt / 16;
  const r = 30 + dt * 4;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        return <line key={i} x1={Math.cos(a) * r * 0.5} y1={Math.sin(a) * r * 0.5} x2={Math.cos(a) * r} y2={Math.sin(a) * r} stroke="#FFE9B0" strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ---------- P4S1: "Minh! Nhanh lên! Chị lả đi rồi!" ----------
export const P4S1: React.FC<ShotProps> = ({ t, len }) => {
  const chi = chiFaint(t, len);
  const tung = poseAt(t, [
    { f: 0, p: idle(TUNG0.x, TUNG0.y, TUNG0.s, { facing: -1, yaw: -0.6, look: -0.8, armL: { a: 40, b: -30 }, armR: { a: 55, b: -40 } }) },
    { f: 30, p: { armL: { a: 78, b: -55 }, armR: { a: 82, b: -58 }, tilt: -4 } },
    { f: 46, p: { armR: { a: 155, b: -18 }, headTilt: -8, look: -0.9 }, ease: backOut },
    { f: len, p: { armR: { a: 148, b: -14 } } },
  ]);
  const minh = poseAt(t, [
    { f: 0, p: idle(MINH0.x, MINH0.y, MINH0.s, { facing: -1, yaw: -0.5, look: -0.7 }) },
    { f: len * 0.5, p: { yaw: -0.3, look: -0.5 }, ease: easeOut },
    { f: len, p: { yaw: -0.25, look: -0.45 } },
  ]);
  const sh = shake(t, 44, 10, 4);
  const glue = 1;
  return (
    <>
      <g transform={camT(kf(t, [[0, 990], [len, 930]]), kf(t, [[0, 615], [len, 645]]), kf(t, [[0, 1.0], [len, 1.14]]))}>
        <Hallway t={t + 40} door="shut" />
        <AlarmUnit t={t} />
        <FeetGlue x={CHI_STAND.x} o={glue} />
        <FeetGlue x={TUNG0.x} y={FLOOR + 4} o={glue} />
        <FeetGlue x={MINH0.x} o={glue} />
        <Hero look={CHI} pose={{ ...chi, ...faceAt(t, [[0, 'tired'], [len * 0.4, 'dizzy']]) }} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={{ ...tung, x: tung.x + sh.x * 0.5, y: tung.y + sh.y * 0.5, ...faceAt(t, [[0, 'shock'], [40, 'worried']]) }} rimId="rimR" shadow={0.5} />
        <Hero look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'worried'], [len * 0.6, 'neutral']]) }} rimId="rimR" shadow={0.5} />
        <HallForeground t={t} />
      </g>
      <Say x={1330} y={235} tx={915} ty={560} text="Minh! Nhanh lên!" at={10} until={39} t={t} fs={40} maxW={480} />
      <Say x={1180} y={315} tx={925} ty={565} text="Chị lả đi rồi!" at={45} until={70} t={t} fs={38} maxW={460} />
    </>
  );
};

// ---------- P4S2: Tùng hét lên. Minh không còn lựa chọn nào khác. ----------
export const P4S2: React.FC<ShotProps> = ({ t, len }) => {
  const slumpEnd = idle(CHI_SLUMP.x, CHI_SLUMP.y, CHI_SLUMP.s, { tilt: 20, headTilt: 26, legL: { a: 74, b: -32 }, legR: { a: 66, b: -26 }, armL: { a: 30, b: -34 }, armR: { a: 36, b: -40 }, expr: 'dizzy' });
  const tung = poseAt(t, [
    { f: 0, p: idle(TUNG0.x, TUNG0.y, TUNG0.s, { facing: -1, yaw: -0.7, look: -0.9, armL: { a: 30, b: -24 }, armR: { a: 60, b: -44 }, expr: 'shock' }) },
    { f: 18, p: { armR: { a: 160, b: -16 }, headTilt: -9, look: -1 }, ease: backOut },
    { f: 34, p: { armR: { a: 120, b: -30 }, armL: { a: 90, b: -50 } } },
    { f: 52, p: { armL: { a: 40, b: -30 }, armR: { a: 60, b: -40 } }, ease: easeInOut },
    { f: len, p: { yaw: -0.4, look: -0.6, armL: { a: 45, b: -32 }, armR: { a: 70, b: -46 } } },
  ]);
  const minh = poseAt(t, [
    { f: 0, p: idle(MINH0.x, MINH0.y, MINH0.s, { facing: -1, yaw: -0.4, look: -0.6 }) },
    { f: len * 0.45, p: { x: MINH0.x - 60, yaw: -0.2, look: -0.35 }, ease: easeInOut },
    { f: len, p: { x: MINH0.x - 70, look: -0.3 } },
  ]);
  const jit = Math.sin(t * 1.7) * 3 * clamp(1 - t / 30);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 1060]]), kf(t, [[0, 625], [len, 610]]), kf(t, [[0, 1.05], [len, 1.24]]))}>
      <Hallway t={t + 80} door="shut" />
      <AlarmUnit t={t} />
      <FeetGlue x={CHI_SLUMP.x} y={FLOOR + 10} />
      <FeetGlue x={TUNG0.x} y={FLOOR + 4} />
      <FeetGlue x={MINH0.x - 70} />
      <Hero look={CHI} pose={{ ...slumpEnd, ...faceAt(t, [[0, 'dizzy']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={{ ...tung, x: tung.x + jit, ...faceAt(t, [[0, 'shock'], [30, 'worried'], [70, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'worried'], [len * 0.55, 'cool']]) }} rimId="rimR" shadow={0.5} />
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P4S3: đặt Chi tựa nhẹ vào Tùng ----------
export const P4S3: React.FC<ShotProps> = ({ t, len }) => {
  // Minh walks in, eases Chi sideways onto Tùng, then withdraws his hands.
  const mx = kf(t, [[0, 1030], [len * 0.35, 850], [len * 0.7, 850], [len, 900]]);
  const reach = clamp((t - 14) / 26);
  const settleChi = clamp((t - 30) / 22);
  const minh = poseAt(t, [
    { f: 0, p: idle(1030, MINH0.y, MINH0.s, { facing: -1, yaw: -0.5, look: -0.6, armL: { a: 20, b: -14 }, armR: { a: 24, b: -16 } }) },
    { f: len * 0.4, p: { x: 850, armL: { a: 55, b: -45 }, armR: { a: 50, b: -42 }, look: -0.55, headTilt: 6 } },
    { f: len * 0.72, p: { armL: { a: 30, b: -30 }, armR: { a: 28, b: -28 } } },
    { f: len, p: { x: 900, armL: { a: 14, b: -10 }, armR: { a: 14, b: -10 }, yaw: -0.3, look: -0.4 } },
  ]);
  const tung = poseAt(t, [
    { f: 0, p: idle(TUNG0.x, TUNG0.y, TUNG0.s, { facing: -1, yaw: -0.5, look: -0.7, armL: { a: 20, b: -14 }, armR: { a: 40, b: -30 } }) },
    { f: len * 0.45, p: { armR: { a: 95, b: -60 }, headTilt: 8 }, ease: easeOut }, // arm around Chi
    { f: len, p: { armR: { a: 90, b: -56 } } },
  ]);
  const chiX = lerp(CHI_SLUMP.x, 806, easeInOut(settleChi));
  const chi = { ...chiLean(chiX, lerp(CHI_SLUMP.y - 8, 946, settleChi)), tilt: lerp(20, 12, settleChi) };
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 880]]), kf(t, [[0, 645], [len, 628]]), kf(t, [[0, 1.12], [len, 1.2]]))}>
      <Hallway t={t + 120} door="shut" />
      <AlarmUnit t={t} />
      <FeetGlue x={TUNG0.x} y={FLOOR + 4} />
      <FeetGlue x={500} />
      <Hero look={CHI} pose={{ ...chi, ...faceAt(t, [[0, 'dizzy']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'worried'], [len * 0.5, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'worried'], [len * 0.6, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P4S4: hít một hơi thật sâu, rồi bước tới trước hộp kính ----------
export const P4S4: React.FC<ShotProps> = ({ t, len }) => {
  const BREATH_END = 46;
  // walk to the glass box
  const wx = kf(t, [[0, 1030], [BREATH_END, 1030], [len, 500]]);
  const wpose = walkPose(wx, walkPhase(wx, 1030, 1.0), HIP_Y + 140, 1.0, {
    facing: -1, look: -0.5, expr: 'cool',
    armL: { a: 18, b: -12 }, armR: { a: 22, b: -14 },
  }, -1);
  const pose: Pose = t < BREATH_END
    ? poseAt(t, [
        { f: 0, p: idle(1030, MINH0.y, MINH0.s, { facing: -1, yaw: -0.3, look: -0.45, armL: { a: 14, b: -10 }, armR: { a: 16, b: -12 } }) },
        { f: 14, p: { squash: -0.05, headTilt: 4, armL: { a: 30, b: -20 }, armR: { a: 32, b: -22 }, look: -0.5 } },
        { f: 30, p: { squash: -0.02, headTilt: -2, armL: { a: 18, b: -12 }, armR: { a: 20, b: -14 } } },
        { f: BREATH_END, p: { squash: 0 } },
      ])
    : { ...wpose, y: wpose.y, expr: 'cool' };
  return (
    <g transform={camT(kf(t, [[0, 1000], [BREATH_END, 1000], [len, 700]]), kf(t, [[0, 630], [BREATH_END, 630], [len, 615]]), kf(t, [[0, 1.12], [len, 1.32]]))}>
      <Hallway t={t + 160} door="shut" />
      <AlarmUnit t={t} />
      <FeetGlue x={TUNG0.x} y={FLOOR + 4} />
      <Hero look={CHI} pose={{ ...chiLean(), ...faceAt(t, [[0, 'dizzy']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={{ ...idle(TUNG0.x, TUNG0.y, TUNG0.s, { facing: -1, yaw: -0.5, look: -0.7, armR: { a: 90, b: -56 }, headTilt: 6 }), ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={MINH} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [BREATH_END + 6, 'cool']]) }} rimId="rimR" shadow={0.5} />
      {/* breath puffs */}
      {[0, 1].map((i) => {
        const bt = (t - 12 - i * 9 + 60) % 60;
        const on = t > 10 && t < BREATH_END + 10 ? bt : -1;
        if (on < 0) return null;
        return <circle key={i} cx={900 + on * 1.5} cy={MINH0.y - 150 - on * 1.1} r={9 + on * 0.5} fill="#FFFFFF" opacity={clamp(1 - on / 34) * 0.5} />;
      })}
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P4S5: nhìn thẳng vào tấm biển nội quy, nói rành giọt từng chữ ----------
export const P4S5: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(500, MINH0.y, MINH0.s, { facing: -1, yaw: -0.55, look: -0.6, headTilt: -4, armL: { a: 16, b: -12 }, armR: { a: 20, b: -14 } }) },
    { f: len * 0.3, p: { armR: { a: 118, b: -34 }, handR: 'point', headTilt: -9, look: -0.65 }, ease: easeOut }, // point at the board
    { f: len * 0.62, p: { armR: { a: 112, b: -30 } } },
    { f: len, p: { armR: { a: 116, b: -32 }, headTilt: -7 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 560], [len, 545]]), kf(t, [[0, 600], [len, 585]]), kf(t, [[0, 1.35], [len, 1.5]]))}>
      <Hallway t={t + 200} door="shut" />
      <AlarmUnit t={t} />
      <FeetGlue x={TUNG0.x} y={FLOOR + 4} />
      <FeetGlue x={500} />
      <Hero look={CHI} pose={{ ...chiLean(), ...faceAt(t, [[0, 'dizzy']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={{ ...idle(TUNG0.x, TUNG0.y, TUNG0.s, { facing: -1, yaw: -0.5, look: -0.7, armR: { a: 90, b: -56 }, headTilt: 6 }), ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={MINH} pose={{ ...pose, ...faceAt(t, [[0, 'cool'], [len * 0.35, 'neutral'], [len * 0.7, 'cool']]) }} rimId="rimR" shadow={0.5} />
      {/* small "speaking" ticks by his mouth */}
      {[0, 1, 2].map((i) => (
        <line key={i} x1={452 - i * 4} y1={700 + i * 12} x2={430 - i * 8} y2={694 + i * 12} stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={clamp(1 - Math.abs(t - 40 - i * 9) / 9) * 0.6} />
      ))}
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P4S6: "Đây là tình huống khẩn cấp về y tế." ----------
export const P4S6: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(500, MINH0.y, MINH0.s, { facing: -1, yaw: -0.55, look: -0.6, headTilt: -8, armL: { a: 16, b: -12 }, armR: { a: 118, b: -34 }, handR: 'point' }) },
    { f: len * 0.4, p: { headTilt: -5, armR: { a: 110, b: -30 } } },
    { f: len, p: { headTilt: -8, armR: { a: 116, b: -32 } } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 555], [len, 540]]), kf(t, [[0, 595], [len, 585]]), kf(t, [[0, 1.45], [len, 1.52]]))}>
        <Hallway t={t + 240} door="shut" />
        <AlarmUnit t={t} />
        <FeetGlue x={TUNG0.x} y={FLOOR + 4} />
        <FeetGlue x={500} />
        <Hero look={CHI} pose={{ ...chiLean(), ...faceAt(t, [[0, 'dizzy']]) }} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={{ ...idle(TUNG0.x, TUNG0.y, TUNG0.s, { facing: -1, yaw: -0.5, look: -0.75, armR: { a: 90, b: -56 }, headTilt: 6 }), ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0.5} />
        <Hero look={MINH} pose={{ ...pose, ...faceAt(t, [[0, 'cool']]) }} rimId="rimR" shadow={0.5} />
        <HallForeground t={t} />
      </g>
      <Say x={1180} y={235} tx={905} ty={580} text="Đây là tình huống khẩn cấp về y tế." at={23} until={len - 2} t={t} fs={36} maxW={620} />
    </>
  );
};

// ---------- P4S7: "Tôi cần sự ưu tiên." + wind-up swing ----------
export const P4S7: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(500, MINH0.y, MINH0.s, { facing: -1, yaw: -0.6, look: -0.65, headTilt: -7, armL: { a: 20, b: -14 }, armR: { a: 110, b: -30 }, handR: 'point' }) },
    { f: 48, p: { armR: { a: 104, b: -26 }, headTilt: -5 } },
    { f: 74, p: { armR: { a: -46, b: -78 }, handR: 'open', headTilt: 2, yaw: -0.45 }, ease: easeInOut }, // vung tay — cock the fist back
    { f: len, p: { armR: { a: -40, b: -72 } } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 540], [len, 525]]), kf(t, [[0, 590], [len, 580]]), kf(t, [[0, 1.5], [len, 1.56]]))}>
        <Hallway t={t + 280} door="shut" />
        <AlarmUnit t={t} />
        <FeetGlue x={TUNG0.x} y={FLOOR + 4} />
        <FeetGlue x={500} />
        <Hero look={CHI} pose={{ ...chiLean(), ...faceAt(t, [[0, 'dizzy']]) }} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={{ ...idle(TUNG0.x, TUNG0.y, TUNG0.s, { facing: -1, yaw: -0.5, look: -0.8, armR: { a: 95, b: -60 }, headTilt: 8 }), ...faceAt(t, [[0, 'shock'], [60, 'worried']]) }} rimId="rimR" shadow={0.5} />
        <Hero look={MINH} pose={{ ...pose, ...faceAt(t, [[0, 'cool']]) }} rimId="rimR" shadow={0.5} />
        <HallForeground t={t} />
      </g>
      <Say x={1150} y={220} tx={900} ty={575} text="Tôi cần sự ưu tiên." at={8} until={50} t={t} fs={38} maxW={520} />
    </>
  );
};

// ---------- P4S8: đấm vỡ lớp kính mỏng và gạt mạnh cần gạt ----------
export const P4S8: React.FC<ShotProps> = ({ t, len }) => {
  const HIT = 7;
  const pose = poseAt(t, [
    { f: 0, p: idle(500, MINH0.y, MINH0.s, { facing: -1, yaw: -0.45, look: -0.5, headTilt: 2, armL: { a: 40, b: -30 }, armR: { a: -46, b: -78 }, handR: 'open' }) },
    { f: HIT, p: { armR: { a: 108, b: -10 }, armL: { a: 55, b: -40 }, tilt: -6 }, ease: easeIn },   // fist through the glass
    { f: HIT + 8, p: { armR: { a: 70, b: -34 }, tilt: 0 }, ease: easeOut },
    { f: 34, p: { armR: { a: 96, b: -52 }, look: -0.7, headTilt: -6 } },                                // hand drops to the lever
    { f: 52, p: { armR: { a: 92, b: -48 }, headTilt: -8 } },
    { f: len, p: { armR: { a: 94, b: -50 } } },
  ]);
  const smashed = t > HIT + 1 ? 1 : 0;
  const pulled = easeInOut(clamp((t - 30) / 26));
  const camShake = shake(t, HIT, 12, 9);
  return (
    <g transform={camT(
      kf(t, [[0, 545], [HIT, 545], [HIT + 10, 560], [len, 570]]) + camShake.x,
      kf(t, [[0, 585], [HIT, 585], [HIT + 10, 575], [len, 570]]) + camShake.y,
      kf(t, [[0, 1.56], [len, 1.66]]),
    )}>
        <Hallway t={t + 320} door="shut" />
        <AlarmUnit t={t} smashed={smashed} pulled={pulled} alert={pulled * 0.4} />
        <Shards t={t} at={HIT + 2} />
        <ImpactStar t={t} at={HIT} x={ALARM.x + 26} y={ALARM.y - 52} />
        <FeetGlue x={TUNG0.x} y={FLOOR + 4} />
        <FeetGlue x={500} />
        <Hero look={CHI} pose={{ ...chiLean(), ...faceAt(t, [[0, 'dizzy'], [HIT, 'shock']]) }} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={{ ...idle(TUNG0.x, TUNG0.y, TUNG0.s, { facing: -1, yaw: -0.7, look: -1, armR: { a: 100, b: -64 }, headTilt: 10 }), ...faceAt(t, [[0, 'shock']]) }} rimId="rimR" shadow={0.5} />
        <Hero look={MINH} pose={{ ...pose, ...faceAt(t, [[0, 'cool'], [HIT, 'shock'], [HIT + 14, 'cool']]) }} rimId="rimR" shadow={0.5} />
        <HallForeground t={t} />
    </g>
  );
};

// ---------- P4S9: một giây im lặng nghẹt thở ----------
export const P4S9: React.FC<ShotProps> = ({ t, len }) => {
  const tremble = Math.sin(t * 2.2) * 0.7 * clamp(1 - t / 40);
  const pose = idle(500, MINH0.y, MINH0.s, {
    facing: -1, yaw: -0.5, look: -0.6, headTilt: -6,
    armL: { a: 30, b: -22 }, armR: { a: 94, b: -50 },
    expr: 'neutral',
  });
  return (
    <g transform={camT(kf(t, [[0, 575], [len, 720]]), kf(t, [[0, 580], [len, 645]]), kf(t, [[0, 1.62], [len, 1.18]]))}>
      <Hallway t={t + 360} door="shut" />
      <AlarmUnit t={t} smashed={1} pulled={1} alert={0.1 + 0.06 * Math.sin(t * 0.5) + (Math.sin(t * 0.5) > 0 ? 0.06 : 0)} />
      <FeetGlue x={TUNG0.x} y={FLOOR + 4} />
      <FeetGlue x={500} />
      <Hero look={CHI} pose={{ ...chiLean(), ...faceAt(t, [[0, 'dizzy'], [10, 'shock']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={{ ...idle(TUNG0.x + tremble * 0.4, TUNG0.y, TUNG0.s, { facing: -1, yaw: -0.7, look: -1, armR: { a: 100, b: -64 }, headTilt: 10 }), ...faceAt(t, [[0, 'shock']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={MINH} pose={{ ...pose, x: pose.x + tremble }} rimId="rimR" shadow={0.5} />
      {/* drifting dust in the held silence */}
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={200 + rnd(51, i) * 1200} cy={300 + rnd(52, i) * 500 + Math.sin(t * 0.1 + i) * 8} r={1.5 + rnd(53, i) * 2.5} fill="#FFE9B0" opacity={0.15 + rnd(54, i) * 0.2} />
      ))}
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P4S10: RENG! RENG! RENG! — alarm overrides everything ----------
const BELLS = [45, 57, 77, 89, 92, 108];
const bellFlash = (t: number) =>
  BELLS.reduce((a, b) => a + (t >= b ? Math.exp(-(t - b) / 8) : 0), 0);
const bellShake = (t: number) =>
  BELLS.reduce((a, b) => { const s = shake(t, b, 7, 4); return { x: a.x + s.x, y: a.y + s.y }; }, { x: 0, y: 0 });

// Extra classroom doors on the right wall burst open after the first bell.
const BurstDoor: React.FC<{ x: number; y: number; t: number; at: number; flip?: boolean }> = ({ x, y, t, at, flip }) => {
  const o = easeOut(clamp((t - at) / 14));
  const ang = o * 78 * (flip ? -1 : 1);
  if (o <= 0) {
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x={-46} y={-80} width={92} height={160} fill="#3A3468" stroke={INK} strokeWidth={4} />
        <rect x={-34} y={-66} width={68} height={132} fill="#4A4290" stroke="#2C2650" strokeWidth={3} />
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-46} y={-80} width={92} height={160} fill="#141126" stroke={INK} strokeWidth={4} />
      {/* warm classroom light spilling out */}
      <polygon points={`${flip ? -46 : 46},${-66} ${flip ? -46 : 46},66 ${flip ? -160 : 160},140 ${flip ? 20 : -20},140`} fill="#F2B95C" opacity={0.4} />
      <g transform={`translate(${flip ? -46 : 46} 0) rotate(${ang})`}>
        <rect x={flip ? 0 : -92} y={-80} width={92} height={160} fill="#4A4290" stroke={INK} strokeWidth={4} />
        <rect x={flip ? 8 : -84} y={-66} width={76} height={132} fill="none" stroke="#2C2650" strokeWidth={3} />
      </g>
    </g>
  );
};

export const P4S10: React.FC<ShotProps> = ({ t, len }) => {
  const alarmOn = t >= BELLS[0];
  const flash = bellFlash(t);
  const alert = alarmOn ? 0.28 + 0.1 * Math.sin(t * 0.55) : 0;
  const glueO = t < BELLS[0] ? 1 : clamp(1 - (t - BELLS[0]) / 12);
  const bsh = bellShake(t);

  // escape: from t≈125 they move — Minh shoulders Chi, all three sprint right
  const runStart = 122;
  const running = t >= runStart;
  const rx = kf(t, [[runStart, 500], [runStart + 14, 540], [len, 1330]]);
  const runPhase = walkPhase(rx, 500, 1.0);

  // Minh carries Chi on his back once running
  const carryP = clamp((t - runStart - 4) / 16);
  const chiCarried = {
    ...idle(rx - 52 - carryP * 10, lerp(950, 700, carryP), 0.82, {
      facing: 1, tilt: -16, headTilt: 14, squash: 0.12,
      legL: { a: 70, b: -30 }, legR: { a: 62, b: -24 },
      armL: { a: 30, b: -34 }, armR: { a: 36, b: -40 },
    }),
    expr: 'dizzy' as const,
  };
  const minhRun = walkPose(rx, runPhase, HIP_Y + 140, 1.0, {
    facing: 1, expr: running ? 'cool' : 'neutral', look: 0.4,
    armL: { a: running ? 30 : 20, b: running ? -30 : -14 },
    armR: { a: running ? 34 : 20, b: running ? -32 : -14 },
  }, 1);
  const tungRun = walkPose(rx + 180, walkPhase(rx + 180, 680, 0.95) + 0.6, HIP_Y + 140, 0.95, {
    facing: 1, expr: 'shock', look: 0.5,
    armL: { a: 40, b: -34 }, armR: { a: 46, b: -38 },
  }, 1);
  // pre-run poses (frozen in the silence, then flinch on bells)
  const minhStill = poseAt(t, [
    { f: 0, p: idle(500, MINH0.y, MINH0.s, { facing: -1, yaw: -0.5, look: -0.6, headTilt: -6, armL: { a: 30, b: -22 }, armR: { a: 94, b: -50 } }) },
    { f: runStart - 4, p: { yaw: -0.2, look: 0.5, armL: { a: 30, b: -30 }, armR: { a: 40, b: -30 }, facing: -1 } },
    { f: runStart + 4, p: { facing: 1, yaw: 0.3, look: 0.5 }, ease: easeOut },
    { f: len, p: {} },
  ]);
  const tungStill = poseAt(t, [
    { f: 0, p: idle(TUNG0.x, TUNG0.y, TUNG0.s, { facing: -1, yaw: -0.7, look: -1, armR: { a: 100, b: -64 }, headTilt: 10, expr: 'shock' }) },
    { f: runStart - 2, p: { yaw: -0.4, look: -0.5 }, ease: easeInOut },
    { f: runStart + 4, p: { facing: 1, yaw: 0.4, look: 0.6 }, ease: easeOut },
    { f: len, p: {} },
  ]);

  return (
    <>
      <g transform={camT(
        kf(t, [[0, 700], [60, 700], [110, 760], [runStart, 860], [len, 1290]]) + bsh.x,
        kf(t, [[0, 620], [60, 620], [len, 600]]) + bsh.y,
        kf(t, [[0, 1.18], [BELLS[0], 1.24], [runStart, 1.12], [len, 1.02]]),
      )}>
          <Hallway t={t + 400} door={alarmOn ? 'open' : 'shut'} />
          <AlarmUnit t={t} smashed={1} pulled={1} alert={alert} />
          {/* extra doors bursting open on the right wall */}
          <BurstDoor x={1470} y={800} t={t} at={BELLS[0] + 3} />
          <BurstDoor x={1760} y={830} t={t} at={BELLS[0] + 8} flip />
          {/* door-burst debris */}
          {alarmOn ? Array.from({ length: 16 }, (_, i) => {
            const dt = t - BELLS[0] - (i % 5) * 2;
            if (dt < 0 || dt > 50) return null;
            const px = 1125 + (rnd(61, i) - 0.5) * 160 + (rnd(62, i) - 0.5) * dt * 3.2;
            const py = 560 + (rnd(63, i) - 0.5) * 260 + dt * dt * 0.22;
            return <rect key={i} x={px} y={py} width={8 + rnd(64, i) * 10} height={5 + rnd(65, i) * 6} fill={i % 2 ? '#F4EEE0' : '#8FD3FF'} stroke={INK} strokeWidth={1.5} opacity={clamp(1 - dt / 50)} transform={`rotate(${dt * 6 + i * 40} ${px} ${py})`} />;
          }) : null}
          <FeetGlue x={CHI_SLUMP.x} y={FLOOR + 10} o={glueO} />
          <FeetGlue x={TUNG0.x} y={FLOOR + 4} o={glueO} />
          <FeetGlue x={500} o={glueO} />
          {running ? (
            <>
              <Hero look={CHI} pose={{ ...chiCarried, ...faceAt(t, [[0, 'dizzy']]) }} rimId="rimR" shadow={0.4} />
              <Hero look={MINH} pose={{ ...minhRun, ...faceAt(t, [[0, 'cool']]) }} rimId="rimR" shadow={0.5} />
              <Hero look={TUNG} pose={{ ...tungRun, ...faceAt(t, [[0, 'shock'], [runStart + 30, 'worried']]) }} rimId="rimR" shadow={0.5} />
            </>
          ) : (
            <>
              <Hero look={CHI} pose={{ ...chiLean(812, 946), ...faceAt(t, [[0, 'dizzy'], [BELLS[0], 'shock']]) }} rimId="rimR" shadow={0.5} />
              <Hero look={TUNG} pose={{ ...tungStill, ...faceAt(t, [[0, 'shock']]) }} rimId="rimR" shadow={0.5} />
              <Hero look={MINH} pose={{ ...minhStill, ...faceAt(t, [[0, 'neutral'], [BELLS[0], 'shock']]) }} rimId="rimR" shadow={0.5} />
            </>
          )}
          {/* speed lines once they bolt */}
          {running ? [-30, -8, 16, 40].map((o, i) => (
            <line key={i} x1={rx - 160 - i * 60} y1={760 + o * 3} x2={rx - 300 - i * 80} y2={760 + o * 3} stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={clamp((t - runStart) / 12) * 0.55} />
          )) : null}
          <HallForeground t={t} />
      </g>
      {/* alarm wash + per-bell "RENG!" + override banner — screen space */}
      <rect x={0} y={0} width={1920} height={1080} fill="#FF2418" opacity={clamp(flash * 0.5 + (alarmOn ? 0.1 : 0))} />
      {BELLS.map((b, i) => {
        const lt = t - b;
        if (lt < 0 || lt > 20) return null;
        const o = spring(lt, { damping: 12, stiffness: 160 });
        return (
          <text key={i} x={960 + (i % 2 ? 90 : -90)} y={170 + (i % 3) * 46} textAnchor="middle"
            fontFamily="'Segoe Print',cursive" fontSize={64 + (i % 2) * 10} fontWeight={700}
            fill="#FFD9A0" stroke={INK} strokeWidth={7} paintOrder="stroke" opacity={clamp(o * 1.4)}>
            RENG!
          </text>
        );
      })}
      {/* override banner — pops in after the bells and stays */}
      {t > 102 ? (() => {
        const o = spring(t - 102, { damping: 12, stiffness: 140 });
        return (
          <g transform={`translate(960 880) scale(${Math.max(0.01, o)})`} opacity={clamp(o * 1.6)}>
            <rect x={-560} y={-44} width={1120} height={88} rx={16} fill="#1A0E0E" stroke="#FF4A3D" strokeWidth={5} opacity={0.88} />
            <text x={0} y={16} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={46} fontWeight={700} fill="#FF8A7A" letterSpacing={2}>
              KHẨN CẤP ĐÃ GHI ĐÈ MỌI LỆNH CẤM KHÁC
            </text>
          </g>
        );
      })() : null}
    </>
  );
};

export const p4c1Shots: ShotMap = {
  P4S1, P4S2, P4S3, P4S4, P4S5, P4S6, P4S7, P4S8, P4S9, P4S10,
};
