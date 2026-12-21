import React from 'react';
import {
  ShotProps, Pose, poseAt, faceAt, kf, clamp, lerp, easeInOut, easeOut, easeIn, backOut, camT, Hero, Actor,
  TitleCard, Tag, FloatLabel, Glow, Dust, Sparkle, shake, rnd, spring, walkPose, walkPhase,
  EVELYN, MOM, LEO, idle, scr, Bubble, INK,
  GardenWell, GARDEN,
} from './common';

// Scene p1c3 — the garden and the stone well (P1S17–P1S31, ~67.9–132.5 s).
// Design: flat outdoor set; well centre-right (pulley y≈540, bucket rides bucketY), cottage + kitchen
// window far left (Evelyn peeks out S26+), Leo5 kid at the well's left side.
// Beats: establishing walk → well intro → birthday pitch (bubble) → weeks of hauling (bucket rises
// step by step) → mirror-still water → two tugs + the yank → "who's pulling back?" → Evelyn at the
// window (deadpan Barnaby) → shutters swing open → next morning the rope won't budge → porch tea.

const WELL = GARDEN.well;
const LEO5 = { x: 1110, y: 905, s: 0.72 };
const EV_GARDEN = { x: 960, y: 858, s: 0.9 };
const WIN = GARDEN.window;
const WIN_C = { x: WIN.x + WIN.w / 2, y: WIN.y + WIN.h / 2 };

/** Evelyn visible from the shoulders up inside the kitchen window (drawn over the glass). */
const WindowEvelyn: React.FC<{ t: number; pose: Pose; shutters?: number; tea?: number }> = ({ t, pose, shutters = 0, tea = 0 }) => (
  <g>
    <Hero look={EVELYN} pose={pose} rimId="rimR" shadow={0} />
    {/* cover her legs below the sill line so she reads as inside */}
    <rect x={WIN.x + 8} y={WIN.y + WIN.h - 66} width={WIN.w - 16} height={66} fill="#8A6B52" />
    {/* glass tint + mullions over her */}
    <rect x={WIN.x + 14} y={WIN.y + 14} width={WIN.w - 28} height={WIN.h - 28} fill="#CFE4EE" opacity={0.35} />
    <line x1={WIN_C.x} y1={WIN.y + 14} x2={WIN_C.x} y2={WIN.y + WIN.h - 14} stroke="#5E4634" strokeWidth={8} />
    <line x1={WIN.x + 14} y1={WIN_C.y} x2={WIN.x + WIN.w - 14} y2={WIN_C.y} stroke="#5E4634" strokeWidth={8} />
    {/* shutters: two panels hinged at the outer edges, swing open with `shutters` 0..1 */}
    {shutters > 0 ? (
      <g opacity={shutters}>
        <g transform={`translate(${WIN.x + 14} ${WIN.y + 14}) rotate(${-78 * shutters})`}>
          <rect x={0} y={0} width={WIN.w / 2 - 16} height={WIN.h - 28} fill="#7A5F45" stroke="#5E4634" strokeWidth={4} />
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1={8} y1={(WIN.h - 28) * f} x2={WIN.w / 2 - 24} y2={(WIN.h - 28) * f} stroke="#5E4634" strokeWidth={3} />
          ))}
        </g>
        <g transform={`translate(${WIN.x + WIN.w - 14} ${WIN.y + 14}) rotate(${78 * shutters})`}>
          <rect x={-(WIN.w / 2 - 16)} y={0} width={WIN.w / 2 - 16} height={WIN.h - 28} fill="#7A5F45" stroke="#5E4634" strokeWidth={4} />
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1={-(WIN.w / 2 - 24)} y1={(WIN.h - 28) * f} x2={-8} y2={(WIN.h - 28) * f} stroke="#5E4634" strokeWidth={3} />
          ))}
        </g>
      </g>
    ) : null}
    {tea > 0 ? (
      <g transform={`translate(${WIN_C.x + 70} ${WIN.y + WIN.h - 60}) rotate(${-14 * tea})`} opacity={tea}>
        <path d="M -14 -12 L 14 -12 L 10 10 L -10 10 Z" fill="#E8DCC8" stroke={INK} strokeWidth={3} />
        <path d="M 8 -4 q 12 2 0 10" fill="none" stroke="#E8DCC8" strokeWidth={4} />
        <path d="M -6 -18 q 4 -8 0 -14 M 4 -18 q 4 -8 0 -14" fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.7} />
      </g>
    ) : null}
  </g>
);

/** Rope-handled bucket state for the GardenWell prop. */
const bucketYAt = (t: number, keys: [number, number][]) => {
  let y = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, v0] = keys[i - 1];
    const [f1, v1] = keys[i];
    if (t <= f0) break;
    if (t >= f1) { y = v1; continue; }
    y = lerp(v0, v1, easeInOut(clamp((t - f0) / (f1 - f0))));
    break;
  }
  return y;
};

// ---------- P1S17: "every morning you walked up to grandma's on Stormpoint cliff" ----------
export const P1S17: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 0.8], [len, 0.95]]);
  const cx = kf(t, [[0, 820], [len, 980]]);
  const cy = kf(t, [[0, 620], [len, 600]]);
  // Leo walks in from the left along the path, stops near the well
  const x0 = 420, x1 = 1060;
  const wk = easeInOut(clamp(t / (len * 0.7)));
  const x = lerp(x0, x1, wk);
  const walking = wk < 0.98;
  const pose = walking
    ? walkPose(0, walkPhase(x, x0, LEO5.s), 1010, LEO5.s, { yaw: 0.55, look: 0.4, expr: 'happy' }, 1)
    : poseAt(t, [
        { f: len * 0.7, p: idle(x, LEO5.y, LEO5.s, { yaw: 0.55, look: 0.5, expr: 'happy' }) },
        { f: len, p: { headTilt: 4 } },
      ]);
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 20} bucketY={30} />
      <Hero look={LEO} pose={{ ...pose, x, y: walking ? LEO5.y : LEO5.y }} rimId="rimL" shadow={0.5} />
      <Tag x={1700} y={210} t={t + 40} text="VƯỜN NHÀ BÀ — STORMPOINT" w={420} />
    </g>
  );
};

// ---------- P1S18: "at the far end of the garden, a stone well" ----------
export const P1S18: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.3], [len, 1.7]]);
  const cx = kf(t, [[0, 1180], [len, 1240]]);
  const cy = kf(t, [[0, 620], [len, 600]]);
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 100} bucketY={30} />
      <Tag x={WELL.x - 60} y={WELL.y - 260} t={t + 24} text="GIẾNG ĐÁ" w={190} />
      {/* water shimmer inside the well */}
      <ellipse cx={WELL.x} cy={WELL.y + 46} rx={90} ry={16} fill="#BFE0EA" opacity={0.25 + 0.15 * Math.sin(t / 20)} />
    </g>
  );
};

// ---------- P1S19: "on your fifth birthday, grandma pointed at the well" ----------
export const P1S19: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.5], [len, 1.7]]);
  const cx = kf(t, [[0, 1100], [len, 1060]]);
  const cy = kf(t, [[0, 640], [len, 620]]);
  const evPose = poseAt(t, [
    { f: 0, p: idle(EV_GARDEN.x, EV_GARDEN.y, EV_GARDEN.s, { yaw: 0.5, look: 0.5, armR: { a: 40, b: -50 }, expr: 'happy' }) },
    { f: len * 0.5, p: { armR: { a: 70, b: -60 }, look: 0.6 }, ease: easeOut },
    { f: len, p: { armR: { a: 74, b: -62 } } },
  ]);
  const leoPose = idle(LEO5.x, LEO5.y, LEO5.s, { yaw: -0.4, look: -0.5, expr: 'happy', headTilt: 5 });
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 180} bucketY={30} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.5} />
      <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
      {/* she holds the little bucket at her side */}
      <g transform={`translate(${EV_GARDEN.x + 70} ${EV_GARDEN.y - 90}) scale(0.8)`}>
        <path d="M -20 -8 L 20 -8 L 15 24 L -15 24 Z" fill="#8A6B4E" stroke={INK} strokeWidth={3} />
        <ellipse cx={0} cy={-8} rx={20} ry={7} fill="#A5855F" stroke={INK} strokeWidth={3} />
      </g>
      {/* birthday flowers by the well */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${WELL.x - 190 + i * 60} ${WELL.y + 110})`}>
          <line x1={0} y1={0} x2={0} y2={-22} stroke="#4E7A4E" strokeWidth={4} />
          <circle cx={0} cy={-26} r={8} fill={['#F2B33D', '#E8A0A8', '#F6EFDF'][i]} />
        </g>
      ))}
    </g>
  );
};

// ---------- P1S20: "want to grow sunflowers? taller = more ice cream money" ----------
export const P1S20: React.FC<ShotProps> = ({ t, len }) => {
  const line = 'Cháu muốn tự trồng vườn hướng dương không? Mọc cao bao nhiêu, bà thưởng bấy nhiêu tiền ăn kem?';
  const s = kf(t, [[0, 1.8], [len, 2.0]]);
  const cx = kf(t, [[0, 1020], [len, 990]]);
  const cy = kf(t, [[0, 600], [len, 590]]);
  const bub = scr(EV_GARDEN.x + 190, EV_GARDEN.y - 340, 960, 545, 1.9);
  const head = scr(EV_GARDEN.x + 30, EV_GARDEN.y - 250, 960, 545, 1.9);
  const evPose = poseAt(t, [
    { f: 0, p: idle(EV_GARDEN.x, EV_GARDEN.y, EV_GARDEN.s, { yaw: 0.45, look: 0.55, armR: { a: 30, b: -40 }, expr: 'happy' }) },
    { f: len * 0.3, p: { armR: { a: 160, b: -15 }, look: 0.6 }, ease: easeOut },
    { f: len * 0.6, p: { armR: { a: 120, b: -40 } } },
    { f: len, p: { armR: { a: 130, b: -35 }, expr: 'smug' } },
  ]);
  const leoPose = poseAt(t, [
    { f: 0, p: idle(LEO5.x, LEO5.y, LEO5.s, { yaw: -0.4, look: -0.5, expr: 'happy' }) },
    { f: len * 0.5, p: { expr: 'shock', look: -0.7, headTilt: -6 }, ease: easeInOut },
    { f: len, p: { expr: 'happy', headTilt: 4 } },
  ]);
  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <GardenWell t={t + 240} bucketY={30} />
        <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.5} />
        <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
        {/* she mimes "tall": arm rises with a little sunflower sprout icon */}
        <g transform={`translate(${EV_GARDEN.x + 90} ${EV_GARDEN.y - 260}) rotate(${-18})`} opacity={clamp((t - len * 0.35) / 20)}>
          <line x1={0} y1={0} x2={0} y2={-70} stroke="#4E7A4E" strokeWidth={5} />
          <circle cx={0} cy={-82} r={18} fill="#F2B33D" stroke="#8A6A1E" strokeWidth={3} />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <ellipse key={i} cx={Math.cos(a) * 24} cy={-82 + Math.sin(a) * 24} rx={9} ry={5} fill="#F2B33D" stroke="#8A6A1E" strokeWidth={2} transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * 24} ${-82 + Math.sin(a) * 24})`} />;
          })}
        </g>
      </g>
      <Bubble t={t} text={line} x={bub.x} y={bub.y} tx={head.x} ty={head.y} at={6} until={len - 10} fs={32} maxW={680} />
    </g>
  );
};

// ---------- P1S21: "the first weeks: hauling, the bucket barely wet" ----------
export const P1S21: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.9], [len, 2.1]]);
  const cx = kf(t, [[0, 1180], [len, 1150]]);
  const cy = kf(t, [[0, 640], [len, 620]]);
  const haul = Math.sin(t / 9) * 0.5 + 0.5;
  const leoPose = poseAt(t, [
    { f: 0, p: idle(LEO5.x, LEO5.y, LEO5.s, { yaw: 0.6, look: 0.5, expr: 'tired', tilt: -6, armR: { a: 55, b: -50 }, armL: { a: 45, b: -45 } }) },
    { f: len * 0.5, p: { armR: { a: 75, b: -30 }, armL: { a: 60, b: -35 }, tilt: -10, expr: 'tired' } },
    { f: len, p: { armR: { a: 70, b: -35 }, expr: 'worried' } },
  ]);
  const by = bucketYAt(t, [[0, 34], [len * 0.4, 30], [len * 0.75, 26]]);
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 400} bucketY={by} bucketRot={Math.sin(t / 9) * 6} />
      <Hero look={LEO} pose={leoPose} rimId="rimL" shadow={0.5} />
      {/* effort lines + sweat */}
      {[-1, 1].map((d, i) => (
        <line key={i} x1={LEO5.x + d * 90} y1={LEO5.y - 160 - i * 20} x2={LEO5.x + d * 130} y2={LEO5.y - 160 - i * 20} stroke="#FFF" strokeWidth={4} strokeLinecap="round" opacity={0.4 + haul * 0.3} />
      ))}
      <FloatLabel x={LEO5.x - 60} y={LEO5.y - 240} t={t + 30} text="hộc… hộc…" color="#BFD6FF" size={36} />
      {/* nearly-empty bucket: only a puddle line inside */}
      <ellipse cx={WELL.x} cy={WELL.y + 750 - 700} rx={0} ry={0} fill="none" />
    </g>
  );
};

// ---------- P1S22: "every day he pulled again until the water lay flat as a mirror" ----------
export const P1S22: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 2.0], [len, 2.3]]);
  const cx = kf(t, [[0, 1160], [len, 1120]]);
  const cy = kf(t, [[0, 620], [len, 600]]);
  // two hard pulls: bucket rises in steps
  const by = bucketYAt(t, [[0, 26], [len * 0.35, -40], [len * 0.4, -30], [len * 0.7, -110], [len, -118]]);
  const pull = Math.sin(t / 8) * 0.5 + 0.5;
  const leoPose = poseAt(t, [
    { f: 0, p: idle(LEO5.x, LEO5.y, LEO5.s, { yaw: 0.6, look: 0.55, expr: 'tired', tilt: -8, armR: { a: 65, b: -35 }, armL: { a: 55, b: -40 } }) },
    { f: len * 0.45, p: { armR: { a: 80, b: -25 }, tilt: -12, expr: 'worried' } },
    { f: len * 0.75, p: { armR: { a: 75, b: -30 }, expr: 'happy', tilt: -6 } },
    { f: len, p: { expr: 'smug', tilt: 0 } },
  ]);
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 560} bucketY={by} bucketRot={Math.sin(t / 8) * 8} />
      <Hero look={LEO} pose={leoPose} rimId="rimL" shadow={0.5} />
      {/* water slosh arcs inside the rising bucket */}
      {by < -60 ? (
        <path d={`M ${WELL.x - 20} ${WELL.y + 40 + by} q 20 -14 40 0`} fill="none" stroke="#BFE0EA" strokeWidth={4} opacity={0.7} />
      ) : null}
      <FloatLabel x={WELL.x + 140} y={WELL.y - 160} t={t + len * 0.5} text="ngày nào cũng kéo…" color="#FFE9B0" size={38} />
    </g>
  );
};

// ---------- P1S23: "the water lay flat as glass — then one morning the rope trembled" ----------
export const P1S23: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.8], [len, 2.2]]);
  const cx = kf(t, [[0, 1240], [len, 1200]]);
  const cy = kf(t, [[0, 600], [len, 580]]);
  const by = bucketYAt(t, [[0, -118], [len * 0.7, -172], [len, -172]]);
  const tremble = t > len * 0.62 ? Math.sin(t * 2.2) * 5 * clamp((t - len * 0.62) / 20) : 0;
  const leoPose = poseAt(t, [
    { f: 0, p: idle(LEO5.x, LEO5.y, LEO5.s, { yaw: 0.6, look: 0.6, expr: 'happy', armR: { a: 80, b: -25 }, tilt: -8 }) },
    { f: len * 0.65, p: { expr: 'neutral', look: 0.3 }, ease: easeInOut },
    { f: len, p: { expr: 'shock', look: 0.1, headTilt: 8 } },
  ]);
  return (
    <g transform={camT(cx + tremble * 0.4, cy, s)}>
      <GardenWell t={t + 720} bucketY={by} bucketRot={tremble} />
      <Hero look={LEO} pose={leoPose} rimId="rimL" shadow={0.5} />
      {/* mirror-still water surface in the bucket */}
      <ellipse cx={WELL.x} cy={WELL.y + 16 + by + 10} rx={30} ry={8} fill="#EAF6FA" opacity={0.8} />
      <ellipse cx={WELL.x - 8} cy={WELL.y + 14 + by + 8} rx={12} ry={3} fill="#FFFFFF" opacity={0.7} />
      {/* morning light rays */}
      <path d={`M ${WELL.x - 300} ${WELL.y - 320} L ${WELL.x - 40} ${WELL.y + 200} L ${WELL.x + 60} ${WELL.y + 200} L ${WELL.x - 220} ${WELL.y - 320} Z`} fill="#FFF3D0" opacity={0.08} />
    </g>
  );
};

// ---------- P1S24: "two soft taps — then a yank that nearly took his hands" ----------
export const P1S24: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 2.3], [len, 2.0]]);
  const cx = kf(t, [[0, 1180], [len, 1140]]);
  const cy = kf(t, [[0, 620], [len, 640]]);
  // two soft dips then the big yank
  const dip = t < 46 ? Math.sin(clamp(t / 46) * Math.PI) * 8 : t < 88 ? Math.sin(clamp((t - 46) / 42) * Math.PI) * 8 : 0;
  const yankK = easeIn(clamp((t - 92) / 26));
  const by = -172 + dip - yankK * 60;
  const slide = yankK * 130;
  const leoPose = poseAt(t, [
    { f: 0, p: idle(LEO5.x, LEO5.y, LEO5.s, { yaw: 0.6, look: 0.5, expr: 'neutral', armR: { a: 80, b: -25 }, tilt: -8 }) },
    { f: 92, p: { expr: 'shock', tilt: 18, armR: { a: 95, b: -10 }, armL: { a: 80, b: -20 }, look: 0.8 }, ease: easeIn },
    { f: len, p: { tilt: 14, expr: 'worried' } },
  ]);
  return (
    <g transform={camT(cx + shake(t, 95, len - 95, 7).x, cy + shake(t, 95, len - 95, 5).y, s)}>
      <GardenWell t={t + 820} bucketY={by} bucketRot={yankK * 20} />
      <Hero look={LEO} pose={{ ...leoPose, x: LEO5.x + slide }} rimId="rimL" shadow={0.5} />
      {/* rope burns through his hands: motion streaks */}
      {yankK > 0.2 ? (
        <g stroke="#FFF" strokeWidth={4} strokeLinecap="round" opacity={yankK * 0.7}>
          <line x1={LEO5.x + 200} y1={800} x2={LEO5.x + 260} y2={795} />
          <line x1={LEO5.x + 190} y1={830} x2={LEO5.x + 255} y2={826} />
        </g>
      ) : null}
      {/* "cốc… cốc…" ripple marks at the two taps */}
      {t > 20 && t < 46 ? <circle cx={WELL.x} cy={WELL.y + 16 + by + 10} r={20 + (t - 20) * 2} fill="none" stroke="#BFE0EA" strokeWidth={3} opacity={0.6} /> : null}
      {t > 62 && t < 88 ? <circle cx={WELL.x} cy={WELL.y + 16 + by + 10} r={20 + (t - 62) * 2} fill="none" stroke="#BFE0EA" strokeWidth={3} opacity={0.6} /> : null}
    </g>
  );
};

// ---------- P1S25: "grandma! is someone pulling back down there?!" ----------
export const P1S25: React.FC<ShotProps> = ({ t, len }) => {
  const line = 'Bà ơi! Dưới giếng có ai kéo ngược lại!';
  const s = kf(t, [[0, 2.0], [len, 2.3]]);
  const cx = kf(t, [[0, 1120], [len, 1080]]);
  const cy = kf(t, [[0, 620], [len, 600]]);
  const bub = scr(LEO5.x + 220, LEO5.y - 300, 980, 545, 2.1);
  const head = scr(LEO5.x + 30, LEO5.y - 230, 980, 545, 2.1);
  const pose = poseAt(t, [
    { f: 0, p: idle(LEO5.x + 130, LEO5.y, LEO5.s, { yaw: -0.7, look: -0.8, expr: 'shock', tilt: 14 }) },
    { f: len, p: { expr: 'worried', tilt: 10 } },
  ]);
  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <GardenWell t={t + 900} bucketY={-200} bucketRot={8} />
        <Hero look={LEO} pose={pose} rimId="rimL" shadow={0.5} />
      </g>
      <Bubble t={t} text={line} x={bub.x} y={bub.y} tx={head.x} ty={head.y} at={2} until={len - 6} fs={36} maxW={600} />
    </g>
  );
};

// ---------- P1S26: "grandma pokes her head out the kitchen window, unbothered" ----------
export const P1S26: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.6], [len, 1.9]]);
  const cx = kf(t, [[0, WIN_C.x + 40], [len, WIN_C.x + 20]]);
  const cy = kf(t, [[0, WIN_C.y - 20], [len, WIN_C.y - 10]]);
  const pose = poseAt(t, [
    { f: 0, p: idle(WIN_C.x, WIN.y + 120, 0.46, { yaw: 0.3, look: 0.4, expr: 'neutral' }) },
    { f: len * 0.4, p: { expr: 'happy', look: 0.55 }, ease: easeOut },
    { f: len, p: { expr: 'smug', headTilt: 4 } },
  ]);
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 960} bucketY={-200} />
      <WindowEvelyn t={t} pose={pose} tea={0.4} />
      <Tag x={WIN_C.x + 180} y={WIN.y - 60} t={t + 30} text="CỬA SỔ BẾP" w={210} />
    </g>
  );
};

// ---------- P1S27: "oh, old Barnaby the seal dropped by. pull harder than him." ----------
export const P1S27: React.FC<ShotProps> = ({ t, len }) => {
  const line = 'À, con hải cẩu già Barnaby lại ghé chơi đấy. Kéo mạnh hơn nó là được.';
  const s = kf(t, [[0, 1.9], [len, 2.1]]);
  const cx = kf(t, [[0, WIN_C.x + 30], [len, WIN_C.x + 10]]);
  const cy = kf(t, [[0, WIN_C.y - 30], [len, WIN_C.y - 20]]);
  const bub = scr(WIN_C.x + 210, WIN.y - 130, WIN_C.x + 20, WIN_C.y - 20, 2.0);
  const head = scr(WIN_C.x + 20, WIN.y + 60, WIN_C.x + 20, WIN_C.y - 20, 2.0);
  const pose = poseAt(t, [
    { f: 0, p: idle(WIN_C.x, WIN.y + 120, 0.46, { yaw: 0.35, look: 0.5, expr: 'happy', headTilt: 5 }) },
    { f: len * 0.4, p: { armR: { a: 40, b: -40 }, expr: 'smug' } },
    { f: len, p: { armR: { a: 30, b: -30 }, expr: 'smug' } },
  ]);
  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <GardenWell t={t + 1020} bucketY={-200} />
        <WindowEvelyn t={t} pose={pose} tea={0.7} />
      </g>
      <Bubble t={t} text={line} x={bub.x} y={bub.y} tx={head.x} ty={head.y} at={4} until={len - 8} fs={32} maxW={640} />
      <Tag x={scr(WIN_C.x - 140, WIN.y - 40, cx, cy, s).x} y={scr(WIN_C.x - 140, WIN.y - 40, cx, cy, s).y} t={t + 60} text="BARNABY" w={160} />
    </g>
  );
};

// ---------- P1S28: "you asked: how big is he?" ----------
export const P1S28: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.9], [len, 2.2]]);
  const cx = kf(t, [[0, 1150], [len, 1100]]);
  const cy = kf(t, [[0, 620], [len, 600]]);
  const leoPose = poseAt(t, [
    { f: 0, p: idle(LEO5.x + 100, LEO5.y, LEO5.s, { yaw: -0.7, look: -0.8, expr: 'neutral', headTilt: -4 }) },
    { f: len * 0.5, p: { look: -0.9, headTilt: -10, expr: 'worried' }, ease: easeInOut },
    { f: len, p: { expr: 'neutral' } },
  ]);
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 1100} bucketY={-200} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.5} />
      {/* he stares up at the window, tiny against the sky */}
      <line x1={LEO5.x + 160} y1={LEO5.y - 260} x2={WIN_C.x} y2={WIN.y + 60} stroke="#FFF" strokeWidth={3} strokeDasharray="8 10" opacity={0.35} />
    </g>
  );
};

// ---------- P1S29: "she spread her arms — then flung both shutters wide open" ----------
export const P1S29: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.7], [len, 2.0]]);
  const cx = kf(t, [[0, WIN_C.x + 60], [len, WIN_C.x + 20]]);
  const cy = kf(t, [[0, WIN_C.y - 20], [len, WIN_C.y - 30]]);
  const shut = easeInOut(clamp((t - len * 0.3) / 30));
  const arms = easeOut(clamp((t - len * 0.45) / 25));
  const pose = poseAt(t, [
    { f: 0, p: idle(WIN_C.x, WIN.y + 120, 0.46, { yaw: 0.3, look: 0.4, expr: 'smug', armL: { a: 20, b: -30 }, armR: { a: 25, b: -35 } }) },
    { f: len * 0.5, p: { armL: { a: 165, b: -10 }, armR: { a: 165, b: -10 }, expr: 'happy', headTilt: -8 }, ease: backOut },
    { f: len, p: { armL: { a: 170, b: -8 }, armR: { a: 170, b: -8 } } },
  ]);
  // her "size" grows: a huge shadow-line behind the window suggests the seal
  const seal = easeOut(clamp((t - len * 0.55) / 30));
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 1160} bucketY={-200} />
      {/* imagined giant seal silhouette in the garden (daydream gag) */}
      <g opacity={seal * 0.5} transform={`translate(${WELL.x - 60} ${WELL.y + 260}) scale(${1 + seal * 0.4})`}>
        <ellipse cx={0} cy={0} rx={190} ry={70} fill="#3E5E6E" />
        <circle cx={150} cy={-40} r={46} fill="#3E5E6E" />
        <path d="M -190 -10 q -60 -30 -90 -60" fill="none" stroke="#3E5E6E" strokeWidth={26} strokeLinecap="round" />
        <circle cx={165} cy={-48} r={6} fill="#0E0C1E" />
      </g>
      <WindowEvelyn t={t} pose={pose} shutters={shut} tea={0.8} />
      <FloatLabel x={scr(WELL.x - 60, WELL.y + 140, cx, cy, s).x} y={scr(WELL.x - 60, WELL.y + 140, cx, cy, s).y - 120} t={t + len * 0.6} text="TO CỠ NÀY" color="#FFD39A" size={52} />
    </g>
  );
};

// ---------- P1S30: "from then on, every morning before breakfast" ----------
export const P1S30: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.1], [len, 1.35]]);
  const cx = kf(t, [[0, 1000], [len, 1080]]);
  const cy = kf(t, [[0, 620], [len, 610]]);
  const leoPose = poseAt(t, [
    { f: 0, p: idle(LEO5.x, LEO5.y, LEO5.s, { yaw: 0.6, look: 0.6, expr: 'smug', armR: { a: 70, b: -30 }, tilt: -6 }) },
    { f: len, p: { armR: { a: 78, b: -26 }, expr: 'happy' } },
  ]);
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 1240} bucketY={30} />
      <Hero look={LEO} pose={leoPose} rimId="rimL" shadow={0.5} />
      {/* morning sun lower + long shadows */}
      <ellipse cx={LEO5.x + 200} cy={LEO5.y + 120} rx={120} ry={18} fill="#000" opacity={0.2} />
      <Tag x={960} y={200} t={t + 30} text="MỖI SÁNG" w={200} />
    </g>
  );
};

// ---------- P1S31: "your rival was an invisible creature — 'how big is he?'" ----------
export const P1S31: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.6], [len, 1.9]]);
  const cx = kf(t, [[0, 1150], [len, 1000]]);
  const cy = kf(t, [[0, 620], [len, 600]]);
  // he hauls but the rope doesn't move — bucket stays put
  const stuck = t > len * 0.4;
  const haulK = stuck ? 0 : Math.sin(t / 10) * 4;
  const leoPose = poseAt(t, [
    { f: 0, p: idle(LEO5.x, LEO5.y, LEO5.s, { yaw: 0.6, look: 0.6, expr: 'smug', armR: { a: 75, b: -28 }, tilt: -8 }) },
    { f: len * 0.4, p: { expr: 'neutral', look: 0.4 } },
    { f: len * 0.55, p: { armR: { a: 40, b: -45 }, expr: 'shock', look: -0.8, yaw: -0.6 }, ease: easeInOut },
    { f: len, p: { expr: 'worried', yaw: -0.6, look: -0.8 } },
  ]);
  // Evelyn on the porch sipping tea, deadpan
  const evPose = poseAt(t, [
    { f: 0, p: idle(430, 880, 0.62, { yaw: 0.7, look: 0.7, expr: 'neutral', armR: { a: 50, b: -40 } }) },
    { f: len * 0.5, p: { expr: 'smug', armR: { a: 55, b: -35 } } },
    { f: len, p: { expr: 'smug' } },
  ]);
  // porch bench under the cottage overhang
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 1300} bucketY={30 + haulK} bucketRot={stuck ? 0 : Math.sin(t / 10) * 3} />
      <Hero look={EVELYN} pose={evPose} rimId="rimR" shadow={0.4} />
      {/* porch bench + railing under the cottage eave */}
      <g>
        <rect x={330} y={960} width={260} height={18} fill="#6E523E" />
        <rect x={350} y={978} width={18} height={60} fill="#5E4634" />
        <rect x={552} y={978} width={18} height={60} fill="#5E4634" />
        <rect x={330} y={930} width={260} height={12} fill="#74593F" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={340 + i * 48} y={912} width={10} height={50} fill="#6E523E" />
        ))}
        {/* her tea mug */}
        <g transform={`translate(${560} ${918})`}>
          <path d="M -12 -14 L 12 -14 L 9 8 L -9 8 Z" fill="#E8DCC8" stroke={INK} strokeWidth={3} />
          <path d="M 9 -8 q 10 2 0 10" fill="none" stroke="#E8DCC8" strokeWidth={3} />
        </g>
      </g>
      <Hero look={LEO} pose={leoPose} rimId="rimL" shadow={0.5} />
      {/* rope strain marks: it won't budge */}
      {stuck ? (
        <g stroke="#FFF" strokeWidth={4} strokeLinecap="round" opacity={0.6}>
          <line x1={LEO5.x + 190} y1={790} x2={LEO5.x + 230} y2={786} />
          <line x1={LEO5.x + 195} y1={815} x2={LEO5.x + 235} y2={811} />
        </g>
      ) : null}
      {/* his eyeline to grandma */}
      <line x1={LEO5.x - 60} y1={LEO5.y - 250} x2={560} y2={880} stroke="#FFF" strokeWidth={3} strokeDasharray="8 10" opacity={0.3} />
    </g>
  );
};
