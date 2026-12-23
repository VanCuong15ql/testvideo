import React from 'react';
import { travel } from '../../../engine';
import {
  ShotProps, Pose, poseAt, kf, clamp, lerp, easeInOut, easeOut, easeIn, camT, Hero,
  Tag, FloatLabel, Sparkle, shake,
  EVELYN, LEO, idle, scr, Bubble, INK,
  GardenWell, GARDEN,
} from './common';

// Scene p1c3 — the garden and the stone well (P1S17–P1S31, ~67.9–132.5 s).
// Design: flat outdoor set; well centre-right (pulley at WELL.y-160, bucket rides bucketY —
// negative = higher), cottage + kitchen window far left (Evelyn leans out S26+), Leo5 kid.
// Beats: establishing walk → well intro → birthday pitch (3 bubbles) → weeks of hauling
// (bucket rises step by step) → mirror-still water → two tugs + the yank → "who's pulling
// back?" → Evelyn at the window (deadpan Barnaby) → shutters swing open → next morning the
// rope won't budge → porch tea → "how big is he?" page break.

const WELL = GARDEN.well;
const LEO5 = { x: 1140, y: 905, s: 0.72 };
const EV_GARDEN = { x: 975, y: 858, s: 0.9 };
const WIN = GARDEN.window;
const WIN_C = { x: WIN.x + WIN.w / 2, y: WIN.y + WIN.h / 2 };
/** Water surface inside the hanging bucket (bucket centre sits at WELL.y+60+bucketY). */
const wY = (by: number) => WELL.y + 50 + by;

/** Piecewise-eased bucket height driver. */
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

/** 0→1→0 sine bump over [a, a+dur]; used for the two soft knocks and pulls. */
const pulse = (t: number, a: number, dur: number) =>
  t < a || t > a + dur ? 0 : Math.sin(clamp((t - a) / dur) * Math.PI);

/** Water inside the bucket, drawn over the set's static bucket. `by` = bucketY. */
const BucketWater: React.FC<{
  by: number; rx: number; ry: number; fill?: string; glint?: boolean; t?: number;
}> = ({ by, rx, ry, fill = '#8FBECB', glint = false, t = 0 }) => (
  <g>
    <ellipse cx={WELL.x} cy={wY(by)} rx={rx} ry={ry} fill={fill} opacity={0.92} />
    {glint ? <ellipse cx={WELL.x - rx * 0.3} cy={wY(by) - ry * 0.3} rx={rx * 0.4} ry={Math.max(1, ry * 0.28)} fill="#EAF6FA" opacity={0.85} /> : null}
    {glint ? <ellipse cx={WELL.x + rx * 0.25} cy={wY(by) - ry * 0.1} rx={rx * 0.18} ry={Math.max(0.8, ry * 0.16)} fill="#FFFFFF" opacity={0.7} /> : null}
  </g>
);

/** "Barnaby the seal" — imagined/gag silhouette: dark slate, semi-transparent, bobbing. */
const Seal: React.FC<{ x: number; y: number; s?: number; o: number; t: number }> = ({ x, y, s = 1, o, t }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 22) * 6}) scale(${s})`} opacity={o}>
    {/* tail */}
    <path d={`M -140 8 q -70 -18 -104 -52 q 30 6 44 -8 q 16 -16 -6 -26 q 40 2 62 20 Z`} fill="#3E5E6E" />
    {/* body + head */}
    <ellipse cx={0} cy={0} rx={150} ry={58} fill="#3E5E6E" />
    <circle cx={132} cy={-40} r={46} fill="#3E5E6E" />
    {/* rear flipper */}
    <path d="M -60 40 q 26 34 62 36" fill="none" stroke="#3E5E6E" strokeWidth={22} strokeLinecap="round" />
    {/* front flipper — lazy slap */}
    <g transform={`rotate(${Math.sin(t / 17) * 14} 60 30)`}>
      <path d="M 55 26 q 40 22 62 58" fill="none" stroke="#3E5E6E" strokeWidth={24} strokeLinecap="round" />
    </g>
    <circle cx={148} cy={-48} r={6} fill="#0E0C1E" />
  </g>
);

/** Evelyn visible from the shoulders up inside the kitchen window (drawn over the glass). */
const WindowEvelyn: React.FC<{ t: number; pose: Pose; shutters?: number; tea?: number; lean?: number }> = ({ t, pose, shutters = 0, tea = 0, lean = 0 }) => (
  <g>
    <g transform={`translate(${lean * 16} ${-lean * 8}) rotate(${lean * 5} ${WIN_C.x} ${WIN_C.y + 40})`}>
      <Hero look={EVELYN} pose={pose} rimId="rimR" shadow={0} />
    </g>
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
      <g transform={`translate(${WIN_C.x + 62} ${WIN.y + WIN.h - 62}) rotate(${-14 * tea})`} opacity={tea}>
        <path d="M -13 -13 L 13 -13 L 10 9 L -10 9 Z" fill="#E8DCC8" stroke={INK} strokeWidth={3} />
        <path d="M 9 -6 q 11 2 0 10" fill="none" stroke="#E8DCC8" strokeWidth={4} />
        <path d="M -6 -19 q 4 -8 0 -14 M 4 -19 q 4 -8 0 -14" fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.7} />
      </g>
    ) : null}
  </g>
);

/** Rope line from a hand/world point up toward the pulley, for shots where Leo visibly holds it. */
const RopeTo: React.FC<{ x1: number; y1: number; x2: number; y2: number; sag?: number }> = ({ x1, y1, x2, y2, sag = 0 }) => (
  <path d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}`} fill="none" stroke="#C9A46A" strokeWidth={5} strokeLinecap="round" />
);

// ---------- P1S17: "every morning you walked up to grandma's on Stormpoint cliff" ----------
export const P1S17: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 0.75], [40, 0.9], [90, 1.0], [len, 1.05]]);
  const cx = kf(t, [[0, 800], [40, 950], [90, 1010], [len, 1080]]);
  const cy = kf(t, [[0, 620], [40, 600], [90, 630], [len, 640]]);
  // Leo walks in from the left along the path (t17–136), then stops and looks toward the well.
  const lp = travel(t, 420, 1060, {
    f0: 17, f1: 136, ground: 1010, scale: LEO5.s, facing: 1,
    extra: { yaw: 0.5, look: 0.35, expr: 'happy' },
  });
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t} bucketY={30} />
      {/* little backpack, swaying with the walk */}
      <g transform={`translate(${lp.x - 34} ${lp.y - 66}) rotate(${Math.sin(t / 7) * 4})`}>
        <rect x={-17} y={-24} width={34} height={46} rx={9} fill="#C96F4A" stroke={INK} strokeWidth={3.5} />
        <rect x={-17} y={-24} width={34} height={14} rx={7} fill="#A85A3C" stroke={INK} strokeWidth={3} />
      </g>
      <Hero look={LEO} pose={{ ...lp, look: t > 136 ? 0.6 : lp.look }} rimId="rimL" shadow={0.5} />
      <Tag x={860} y={640} t={t - 60} text="MỖI SÁNG" w={200} />
      <Tag x={1720} y={320} t={t - 140} text="STORM POINT" w={280} />
    </g>
  );
};

// ---------- P1S18: "at the far end of the garden, a stone well" ----------
export const P1S18: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.0], [46, 1.5], [len, 1.9]]);
  const cx = kf(t, [[0, 1200], [46, 1280], [len, 1300]]);
  const cy = kf(t, [[0, 640], [46, 620], [75, 655], [len, 665]]);
  const lp = travel(t, 1060, 1150, {
    f0: 13, f1: 46, ground: 1010, scale: LEO5.s, facing: 1,
    extra: { yaw: 0.5, look: 0.55, expr: 'happy', headTilt: -5 },
  });
  const by = 30;
  // "hồ ngầm" insert: the well's dark water breathes + ripple rings late in the shot
  const deepK = clamp((t - 74) / 26);
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 100} bucketY={by} bucketRot={Math.sin(t / 28) * 3} />
      <Hero look={LEO} pose={lp} rimId="rimL" shadow={0.5} />
      {/* pulley wheel slowly turning */}
      <g transform={`translate(${WELL.x} ${WELL.y - 160}) rotate(${t * 2})`} opacity={0.85}>
        <line x1={-18} y1={0} x2={18} y2={0} stroke="#C9A46A" strokeWidth={3} />
        <line x1={0} y1={-18} x2={0} y2={18} stroke="#C9A46A" strokeWidth={3} />
      </g>
      {/* deep-water insert */}
      <ellipse cx={WELL.x} cy={WELL.y + 50} rx={112} ry={36} fill="#0E1E28" opacity={deepK * 0.85} />
      <ellipse cx={WELL.x - 20} cy={WELL.y + 44} rx={46} ry={8} fill="#BFE0EA" opacity={deepK * (0.2 + 0.1 * Math.sin(t / 14))} />
      {t > 82 ? (
        <g stroke="#BFE0EA" fill="none" strokeWidth={3}>
          <circle cx={WELL.x - 30} cy={WELL.y + 46} r={10 + (t - 82) * 2.4} opacity={clamp(1 - (t - 82) / 16) * 0.7} />
          <circle cx={WELL.x + 34} cy={WELL.y + 52} r={8 + (t - 86) * 2} opacity={clamp(1 - (t - 86) / 14) * 0.6} />
        </g>
      ) : null}
      <Tag x={WELL.x - 140} y={WELL.y - 250} t={t - 30} text="GIẾNG ĐÁ" w={220} />
      <Tag x={WELL.x - 60} y={WELL.y - 70} t={t - 85} text="HỒ NGẦM" w={160} />
    </g>
  );
};

// ---------- P1S19: "on your fifth birthday, grandma pointed at the well" ----------
export const P1S19: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.5], [40, 1.6], [len, 1.7]]);
  const cx = kf(t, [[0, 1050], [40, 1080], [len, 1180]]);
  const cy = kf(t, [[0, 660], [len, 640]]);
  const evPose = poseAt(t, [
    { f: 0, p: { armR: { a: 35, b: -40 }, look: 0.5, expr: 'happy' } },
    { f: 20, p: { x: EV_GARDEN.x + 15 } },
    { f: 45, p: { armR: { a: 80, b: -55 }, look: 0.7, headTilt: 5 } },
    { f: len, p: { armR: { a: 82, b: -55 }, expr: 'smug' } },
  ], idle(EV_GARDEN.x, EV_GARDEN.y, EV_GARDEN.s, { yaw: 0.5, look: 0.5, armL: { a: 20, b: -70 }, expr: 'happy' }));
  const leoPose = idle(LEO5.x + 40, LEO5.y, LEO5.s, { yaw: 0.5, look: 0.75, expr: 'happy', headTilt: 5 });
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 180} bucketY={30} bucketRot={Math.sin(t / 26) * 2.5} />
      {/* birthday flower ring around the well's foot */}
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 9) * Math.PI * 2;
        const fx = WELL.x + Math.cos(a) * 185;
        const fy = WELL.y + 118 + Math.sin(a) * 42;
        const c = ['#F2B33D', '#E8A0A8', '#F6EFDF', '#B98AD0'][i % 4];
        return (
          <g key={i}>
            <line x1={fx} y1={fy} x2={fx} y2={fy - 20} stroke="#4E7A4E" strokeWidth={4} />
            <circle cx={fx} cy={fy - 24} r={7} fill={c} />
            <circle cx={fx} cy={fy - 24} r={2.6} fill="#F2B33D" />
          </g>
        );
      })}
      <Sparkle x={WELL.x - 160} y={WELL.y + 60} t={t - 12} s={0.9} />
      <Sparkle x={WELL.x + 150} y={WELL.y + 90} t={t - 30} s={0.7} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.5} />
      <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
      <Tag x={985} y={620} t={t - 20} text="SINH NHẬT 5 TUỔI" w={320} />
    </g>
  );
};

// ---------- P1S20: "want to grow sunflowers? taller = more ice cream money" ----------
export const P1S20: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.8], [60, 1.85], [len, 2.0]]);
  const cx = kf(t, [[0, 1120], [60, 1100], [len, 1100]]);
  const cy = kf(t, [[0, 650], [60, 642], [len, 640]]);
  const evX = EV_GARDEN.x + 15, evY = EV_GARDEN.y, leoX = LEO5.x + 30;
  const evPose = poseAt(t, [
    { f: 0, p: { armR: { a: 70, b: -50}, look: 0.55, expr: 'happy' } },
    { f: 52, p: { armR: { a: 55, b: -45 }, armL: { a: 15, b: -75 }, expr: 'happy' } },
    { f: 110, p: { armR: { a: 160, b: -15 }, look: 0.65, expr: 'smug' } },
    { f: len, p: { armR: { a: 150, b: -20 }, headTilt: 6, expr: 'smug' } },
  ], idle(evX, evY, EV_GARDEN.s, { yaw: 0.5, look: 0.55, armL: { a: 15, b: -75 }, expr: 'happy' }));
  const leoPose = poseAt(t, [
    { f: 0, p: { look: -0.5, expr: 'neutral' } },
    { f: 62, p: { expr: 'shock', look: -0.75, headTilt: -7 } },
    { f: 118, p: { expr: 'happy', headTilt: 5, look: -0.5 } },
    { f: len, p: { headTilt: 8, expr: 'happy' } },
  ], idle(leoX, LEO5.y, LEO5.s, { yaw: -0.4, look: -0.5, expr: 'neutral' }));
  // sunflower sprout icon — pops ~t60, grows tall as her arm rises
  const sprK = clamp((t - 55) / 12);
  const stemH = kf(t, [[55, 0], [112, 96], [len, 112]]);
  const coinK = clamp((t - 140) / 10);
  const bub = scr(evX + 240, evY - 330, cx, cy, s);
  const head = scr(evX + 40, evY - 230, cx, cy, s);
  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <GardenWell t={t + 240} bucketY={30} />
        <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.5} />
        <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
        {/* growing sunflower icon beside her raised hand */}
        <g transform={`translate(${evX + 130} ${evY - 250})`} opacity={sprK}>
          <line x1={0} y1={0} x2={0} y2={-stemH} stroke="#4E7A4E" strokeWidth={6} strokeLinecap="round" />
          <path d={`M -4 ${-stemH * 0.45} q -22 -6 -30 -24 M 4 ${-stemH * 0.6} q 22 -4 30 -20`} fill="none" stroke="#4E7A4E" strokeWidth={5} strokeLinecap="round" />
          {stemH > 60 ? (
            <g transform={`translate(0 ${-stemH - 26}) scale(${clamp((stemH - 60) / 30)})`}>
              {Array.from({ length: 8 }).map((_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return <ellipse key={i} cx={Math.cos(a) * 26} cy={Math.sin(a) * 26} rx={10} ry={5.5} fill="#F2B33D" stroke="#8A6A1E" strokeWidth={2} transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * 26} ${Math.sin(a) * 26})`} />;
              })}
              <circle cx={0} cy={0} r={17} fill="#8A5A2E" stroke="#5E3A1E" strokeWidth={3} />
            </g>
          ) : null}
        </g>
        {/* ice-cream coin icon ~t140 */}
        <g transform={`translate(${evX - 150} ${evY - 300}) scale(${0.2 + coinK * 0.8})`} opacity={coinK}>
          <circle cx={0} cy={0} r={36} fill="#F2B33D" stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={0} r={27} fill="none" stroke="#C9922A" strokeWidth={3} strokeDasharray="6 5" />
          <text y={11} textAnchor="middle" fontFamily="monospace" fontSize={26} fontWeight={700} fill="#7A5A10">KEM</text>
        </g>
        <Tag x={evX + 60} y={evY - 400} t={t - 110} text="CAO = THƯỞNG" w={240} />
      </g>
      <Bubble t={t} text="Cháu muốn tự trồng vườn hướng dương không?" x={bub.x} y={bub.y} tx={head.x} ty={head.y} at={16} until={82} fs={34} maxW={620} />
      <Bubble t={t} text="Mọc cao bao nhiêu…" x={bub.x - 40} y={bub.y - 150} tx={head.x} ty={head.y} at={84} until={134} fs={34} maxW={480} />
      <Bubble t={t} text="…bà thưởng bấy nhiêu tiền ăn kem?" x={bub.x + 40} y={bub.y - 290} tx={head.x} ty={head.y} at={136} until={len + 10} fs={34} maxW={560} />
    </g>
  );
};

// ---------- P1S21: "the first weeks: hauling, the bucket barely wet" ----------
export const P1S21: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.9], [len, 2.4]]);
  const cx = kf(t, [[0, 1200], [60, 1230], [len, 1230]]);
  const cy = kf(t, [[0, 680], [60, 660], [len, 650]]);
  const by = bucketYAt(t, [[0, 36], [50, 32], [105, 8], [135, -8], [len, -10]]);
  const pullFade = t < 112 ? 1 : Math.max(0, 1 - (t - 112) / 16);
  const haul = Math.sin(t / 11) * pullFade;
  const leoPose = poseAt(t, [
    { f: 0, p: { yaw: 0.6, look: 0.5, expr: 'tired', tilt: -8, armR: { a: 55, b: -50 }, armL: { a: 45, b: -45 }, handR: 'open' } },
    { f: 53, p: { armR: { a: 82, b: -28 }, armL: { a: 66, b: -34 }, tilt: -13, expr: 'tired' } },
    { f: 112, p: { expr: 'worried', tilt: -7, look: 0.25 } },
    { f: len, p: { expr: 'worried', tilt: -6 } },
  ], idle(LEO5.x, LEO5.y, LEO5.s, { yaw: 0.6, look: 0.5, expr: 'tired', tilt: -8, armR: { a: 55, b: -50 }, armL: { a: 45, b: -45 } }));
  leoPose.armR = { a: leoPose.armR.a + haul * 22, b: leoPose.armR.b };
  leoPose.armL = { a: leoPose.armL.a - haul * 14, b: leoPose.armL.b };
  leoPose.tilt += haul * 3;
  const shakeX = shake(t, 53, 60, 2.5).x;
  return (
    <g transform={camT(cx + shakeX, cy, s)}>
      <GardenWell t={t + 400} bucketY={by} bucketRot={Math.sin(t / 9) * 7 * Math.max(0, 1 - (t - 100) / 25) + Math.sin(t / 30) * 2} />
      <Hero look={LEO} pose={leoPose} rimId="rimL" shadow={0.5} />
      {/* rope stub from his hands up toward the pulley line */}
      <RopeTo x1={LEO5.x + 42} y1={LEO5.y - 128} x2={WELL.x - 90} y2={WELL.y + 60} sag={26} />
      {/* effort ticks + breath label */}
      {[-1, 0, 1].map((d, i) => (
        <line key={i} x1={LEO5.x + d * 95} y1={LEO5.y - 165 - i * 22} x2={LEO5.x + d * 140} y2={LEO5.y - 165 - i * 22} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.35 + Math.max(0, haul) * 0.3} />
      ))}
      <FloatLabel x={LEO5.x - 60} y={LEO5.y - 245} t={t - 60} text="hộc… hộc…" color="#BFD6FF" size={34} />
      {/* nearly-empty bucket: a thin film of water */}
      <BucketWater by={by} rx={19} ry={2.6} fill="#9CC8D8" />
      <ellipse cx={WELL.x - 5} cy={wY(by) - 1} rx={7} ry={0.9} fill="#EAF6FA" opacity={0.8} />
      <Tag x={1180} y={590} t={t - 20} text="NHỮNG TUẦN ĐẦU" w={280} />
      <Tag x={WELL.x + 80} y={WELL.y - 30} t={t - 158} text="HỤT!" w={130} />
    </g>
  );
};

// ---------- P1S22: "every day he pulled again until the water lay flat" ----------
export const P1S22: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 2.2], [len, 1.9]]);
  const cx = kf(t, [[0, 1230], [60, 1250], [len, 1240]]);
  const cy = kf(t, [[0, 660], [60, 645], [len, 630]]);
  // two hard pulls: the bucket climbs in steps
  const by = bucketYAt(t, [[0, -10], [22, -12], [32, -58], [46, -50], [78, -54], [92, -118], [len, -120]]);
  const pull = pulse(t, 30, 18) + pulse(t, 88, 16);
  const fillK = clamp((-by - 30) / 90);
  const leoPose = poseAt(t, [
    { f: 0, p: { yaw: 0.6, look: 0.5, expr: 'tired', tilt: -9, armR: { a: 62, b: -38 }, armL: { a: 52, b: -42 } } },
    { f: 30, p: { expr: 'cool', tilt: -12 } },
    { f: 60, p: { expr: 'cool', tilt: -9, armR: { a: 70, b: -32 } } },
    { f: 120, p: { expr: 'happy', tilt: -6, look: 0.6 } },
    { f: len, p: { expr: 'smug', tilt: -4 } },
  ], idle(LEO5.x, LEO5.y, LEO5.s, { yaw: 0.6, look: 0.5, expr: 'tired', tilt: -9, armR: { a: 62, b: -38 }, armL: { a: 52, b: -42 } }));
  leoPose.armR = { a: leoPose.armR.a + pull * 26, b: leoPose.armR.b - pull * 8 };
  leoPose.armL = { a: leoPose.armL.a + pull * 18, b: leoPose.armL.b };
  leoPose.tilt += pull * 4;
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 560} bucketY={by} bucketRot={Math.sin(t / 10) * 6 * (0.4 + pull) + Math.sin(t / 33) * 1.5} />
      <Hero look={LEO} pose={leoPose} rimId="rimL" shadow={0.5} />
      <RopeTo x1={LEO5.x + 44} y1={LEO5.y - 126} x2={WELL.x - 70} y2={wY(by) + 30} sag={20 + pull * 10} />
      {/* water climbs inside the bucket as it rises */}
      {fillK > 0.05 ? (
        <g>
          <ellipse cx={WELL.x} cy={wY(by)} rx={9 + fillK * 15} ry={2.4 + fillK * 4.4} fill={fillK > 0.65 ? '#BFE0EA' : '#7FB0C4'} opacity={0.92} />
          {fillK > 0.65 ? <ellipse cx={WELL.x - 6} cy={wY(by) - 1.6} rx={7} ry={1.4} fill="#EAF6FA" opacity={0.8} /> : null}
        </g>
      ) : null}
      {/* slosh arc while hauling */}
      {pull > 0.25 ? (
        <path d={`M ${WELL.x - 26} ${wY(by) - 6} q 26 -16 52 0`} fill="none" stroke="#BFE0EA" strokeWidth={4} strokeLinecap="round" opacity={pull * 0.8} />
      ) : null}
      {/* the big splash as the bucket crests the pulley ~t110 */}
      {t > 104 && t < 122 ? (
        <g stroke="#BFE0EA" strokeWidth={4} strokeLinecap="round" fill="none" opacity={clamp(1 - (t - 104) / 18)}>
          <path d={`M ${WELL.x - 30} ${wY(by) - 4} q -18 -${14 + (t - 104) * 2} -34 -${20 + (t - 104) * 2.4}`} />
          <path d={`M ${WELL.x + 30} ${wY(by) - 4} q 18 -${12 + (t - 104) * 1.8} 36 -${18 + (t - 104) * 2}`} />
          <path d={`M ${WELL.x} ${wY(by) - 6} q 0 -${18 + (t - 104) * 2.6} 4 -${26 + (t - 104) * 3}`} />
        </g>
      ) : null}
      <Tag x={1200} y={570} t={t - 30} text="NGÀY LẠI TỚI" w={260} />
    </g>
  );
};

// ---------- P1S23: "flat as a mirror — then one morning the rope trembled" ----------
export const P1S23: React.FC<ShotProps> = ({ t, len }) => {
  const by = bucketYAt(t, [[0, -122], [18, -160], [len, -160]]);
  const s = kf(t, [[0, 2.6], [34, 3.0], [58, 2.1], [len, 2.05]]);
  const cx = kf(t, [[0, WELL.x], [34, WELL.x], [60, 1210], [len, 1200]]);
  const cy = kf(t, [[0, 585], [34, 590], [60, 650], [len, 645]]);
  // rope trembles from ~t95, harder after ~t150
  const trem = Math.sin(t * 2.3) * 3.5 * clamp((t - 95) / 25) + Math.sin(t * 3.1) * 4.5 * clamp((t - 150) / 12);
  const jby = by + Math.sin(t * 3.4) * 2.5 * clamp((t - 95) / 20);
  const leoPose = poseAt(t, [
    { f: 0, p: { yaw: 0.6, look: 0.7, expr: 'happy', tilt: -6, armR: { a: 82, b: -24 }, armL: { a: 70, b: -30 } } },
    { f: 95, p: { expr: 'neutral', look: 0.3, headTilt: -5 } },
    { f: 132, p: { expr: 'shock', look: 0.1, headTilt: -8, tilt: -9 } },
    { f: len, p: { expr: 'shock', headTilt: -10 } },
  ], idle(LEO5.x, LEO5.y, LEO5.s, { yaw: 0.6, look: 0.7, expr: 'happy', tilt: -6, armR: { a: 82, b: -24 }, armL: { a: 70, b: -30 } }));
  const tag = scr(WELL.x, 500, cx, cy, s);
  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <GardenWell t={t + 720} bucketY={jby} bucketRot={trem + Math.sin(t / 26) * 1.2} />
        <Hero look={LEO} pose={leoPose} rimId="rimL" shadow={0.5} />
        {/* mirror-still water: bright flat sheet + hard glints */}
        <ellipse cx={WELL.x} cy={wY(jby)} rx={24} ry={7} fill="#EAF6FA" opacity={0.95} />
        <ellipse cx={WELL.x - 8} cy={wY(jby) - 2} rx={11} ry={2.2} fill="#FFFFFF" opacity={0.85} />
        <ellipse cx={WELL.x + 7} cy={wY(jby) - 1} rx={5} ry={1.4} fill="#FFFFFF" opacity={0.7} />
        {/* low morning sun shafts */}
        <path d={`M ${WELL.x - 340} ${WELL.y - 380} L ${WELL.x - 60} ${WELL.y + 240} L ${WELL.x + 50} ${WELL.y + 240} L ${WELL.x - 280} ${WELL.y - 380} Z`} fill="#FFF3D0" opacity={0.07 + 0.03 * Math.sin(t / 30)} />
      </g>
      <Tag x={tag.x} y={tag.y} t={t - 15} text="PHẲNG NHƯ GƯƠNG" w={330} />
    </g>
  );
};

// ---------- P1S24: "two soft taps — then a yank that nearly took his hands" ----------
export const P1S24: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 2.1], [95, 1.95], [len, 2.0]]);
  const cx0 = kf(t, [[0, 1200], [50, 1230], [95, 1280], [len, 1270]]);
  const cy = kf(t, [[0, 655], [50, 645], [95, 635], [len, 650]]);
  const shk = shake(t, 88, len - 88, 8);
  // knocks at ~t44 and ~t80 (knock_soft events); the hard yank at t95 (rope_yank)
  const k1 = pulse(t, 40, 12);
  const k2 = pulse(t, 76, 14);
  const yk = easeIn(clamp((t - 95) / 14));
  const settle = t > 109 ? Math.sin((t - 109) * 0.9) * Math.exp(-(t - 109) / 18) * 9 : 0;
  const by = -160 + (k1 * 12 + k2 * 16) - yk * 82 + settle;
  const rot = -7 * k1 + 9 * k2 + 17 * yk * Math.exp(-Math.max(0, t - 109) / 14) + Math.sin(t / 22) * 1.5;
  const slide = easeIn(clamp((t - 95) / 16));
  const leoX = LEO5.x - slide * 92;
  const leoPose = poseAt(t, [
    { f: 0, p: { yaw: 0.6, look: 0.5, expr: 'neutral', tilt: -8, armR: { a: 82, b: -24 }, armL: { a: 70, b: -30 } } },
    { f: 42, p: { expr: 'neutral', tilt: -11, headTilt: 4 } },
    { f: 52, p: { tilt: -13, expr: 'oops' } },
    { f: 78, p: { expr: 'shock', tilt: -12, headTilt: 7 } },
    { f: 96, p: { expr: 'shock', tilt: -18, armR: { a: 97, b: -8 }, armL: { a: 86, b: -12 }, handL: 'open', look: 0.2 } },
    { f: 110, p: { tilt: -15, expr: 'shock', handL: 'open' } },
    { f: len, p: { expr: 'worried', tilt: -10, handL: 'open' } },
  ], idle(LEO5.x, LEO5.y, LEO5.s, { yaw: 0.6, look: 0.5, expr: 'neutral', tilt: -8, armR: { a: 82, b: -24 }, armL: { a: 70, b: -30 } }));
  leoPose.x = leoX;
  leoPose.armR = { a: leoPose.armR.a + yk * 8, b: leoPose.armR.b };
  return (
    <g transform={camT(cx0 + shk.x, cy + shk.y, s)}>
      <GardenWell t={t + 820} bucketY={by} bucketRot={rot} />
      <Hero look={LEO} pose={leoPose} rimId="rimL" shadow={0.5} />
      {/* rope strain streaks while he hauls */}
      {t > 30 ? (
        <g stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.25 + yk * 0.5}>
          <line x1={leoX + 120} y1={LEO5.y - 150} x2={leoX + 165} y2={LEO5.y - 155} />
          <line x1={leoX + 110} y1={LEO5.y - 120} x2={leoX + 158} y2={LEO5.y - 124} />
          <line x1={leoX + 118} y1={LEO5.y - 95} x2={leoX + 160} y2={LEO5.y - 99} />
        </g>
      ) : null}
      {/* knock ripples on the bucket water */}
      {t > 42 && t < 58 ? <circle cx={WELL.x} cy={wY(by)} r={12 + (t - 42) * 3} fill="none" stroke="#BFE0EA" strokeWidth={4} opacity={clamp(1 - (t - 42) / 16) * 0.8} /> : null}
      {t > 78 && t < 96 ? <circle cx={WELL.x} cy={wY(by)} r={14 + (t - 78) * 3.4} fill="none" stroke="#BFE0EA" strokeWidth={5} opacity={clamp(1 - (t - 78) / 18) * 0.85} /> : null}
      {t > 95 ? (
        <g stroke="#BFE0EA" strokeWidth={4} strokeLinecap="round" fill="none" opacity={clamp(1 - (t - 95) / 20)}>
          <path d={`M ${WELL.x - 34} ${wY(by)} q -20 -${16 + (t - 95)} -40 -${24 + (t - 95) * 1.2}`} />
          <path d={`M ${WELL.x + 34} ${wY(by)} q 20 -${14 + (t - 95) * 0.9} 42 -${20 + (t - 95) * 1.1}`} />
        </g>
      ) : null}
      <BucketWater by={by} rx={22} ry={6} fill="#9CC8D8" glint={yk > 0.4} />
    </g>
  );
};

// ---------- P1S25: "grandma! is someone pulling back down there?!" ----------
export const P1S25: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 2.2], [len, 2.0]]);
  const cx = kf(t, [[0, 1230], [40, 1240], [len, 1235]]);
  const cy = kf(t, [[0, 650], [40, 625], [len, 620]]);
  const by = -240 + Math.sin(t * 0.8) * 3 * Math.exp(-t / 40);
  const rot = Math.sin(t * 0.7) * 5 * Math.exp(-t / 30);
  const leoX = LEO5.x - 92;
  const leoPose = poseAt(t, [
    { f: 0, p: { yaw: -0.5, look: -0.7, expr: 'shock', tilt: -14, armR: { a: 88, b: -15 }, armL: { a: 45, b: -60 }, headTilt: 6 } },
    { f: 20, p: { armL: { a: 62, b: -72 }, expr: 'shock' } },
    { f: 64, p: { expr: 'worried', tilt: -10, look: -0.85, headTilt: -6 } },
    { f: len, p: { expr: 'worried' } },
  ], idle(leoX, LEO5.y, LEO5.s, { yaw: -0.5, look: -0.7, expr: 'shock', tilt: -14, armR: { a: 88, b: -15 }, armL: { a: 45, b: -60 } }));
  // the shadowy shape inside the well mouth — one small wriggle ~t75
  const wig = t > 70 ? Math.sin((t - 70) * 1.5) * 9 * clamp((t - 70) / 8) : 0;
  const wigS = t > 70 ? 1 + 0.15 * clamp((t - 70) / 8) : 1;
  const bub = scr(leoX + 170, LEO5.y - 300, cx, cy, s);
  const head = scr(leoX + 30, LEO5.y - 250, cx, cy, s);
  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <GardenWell t={t + 900} bucketY={by} bucketRot={rot} />
        <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.5} />
        {/* something shifting in the dark water */}
        <g transform={`translate(${WELL.x + wig} ${WELL.y + 54}) scale(${wigS})`} opacity={0.3}>
          <ellipse cx={0} cy={0} rx={56} ry={17} fill="#070B10" />
          <ellipse cx={18} cy={-5} rx={20} ry={8} fill="#0E1620" />
        </g>
        <BucketWater by={by} rx={20} ry={5.5} fill="#8FBECB" />
        <Tag x={1150} y={560} t={t - 55} text="KÉO NGƯỢC LẠI?" w={280} />
      </g>
      <Bubble t={t} text="Bà ơi! Dưới giếng…" x={bub.x} y={bub.y} tx={head.x} ty={head.y} at={20} until={64} fs={36} maxW={560} />
      <Bubble t={t} text="…có ai kéo ngược lại?" x={bub.x - 60} y={bub.y - 140} tx={head.x} ty={head.y} at={66} until={len + 10} fs={36} maxW={560} />
    </g>
  );
};

// ---------- P1S26: "grandma pokes her head out the kitchen window, unbothered" ----------
export const P1S26: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.4], [60, 1.8], [len, 2.0]]);
  const cx = kf(t, [[0, WIN_C.x], [60, WIN_C.x + 10], [len, WIN_C.x + 20]]);
  const cy = kf(t, [[0, WIN_C.y - 10], [60, WIN_C.y], [len, WIN.y + 80]]);
  const lean = clamp(t / 30);
  const sip = pulse(t, 52, 12);
  const evPose = poseAt(t, [
    { f: 0, p: { expr: 'neutral', look: 0.4 } },
    { f: 30, p: { expr: 'happy', look: 0.55 } },
    { f: 77, p: { look: 0.6, yaw: 0.35, headTilt: 3 } },
    { f: len, p: { expr: 'smug', headTilt: 4 } },
  ], idle(WIN_C.x, WIN.y + 122, 0.48, { yaw: 0.3, look: 0.4, expr: 'neutral', armR: { a: 55, b: -40 } }));
  const leoPose = idle(LEO5.x - 90, LEO5.y, LEO5.s, { yaw: -0.5, look: -0.7, expr: 'worried', tilt: -8 });
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 960} bucketY={-240} />
      <WindowEvelyn t={t} pose={evPose} tea={clamp(0.4 + sip * 0.5)} lean={lean} />
      <Hero look={LEO} pose={leoPose} rimId="rimL" shadow={0.5} />
      <Tag x={WIN_C.x + 160} y={WIN.y - 70} t={t - 110} text="BÌNH THẢN" w={200} />
    </g>
  );
};

// ---------- P1S27: "oh, old Barnaby the seal dropped by — pull harder than him" ----------
export const P1S27: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 2.0], [70, 2.0], [len, 1.5]]);
  const cx = kf(t, [[0, WIN_C.x], [70, WIN_C.x + 60], [len, 900]]);
  const cy = kf(t, [[0, WIN.y + 60], [70, 620], [len, 620]]);
  const sealO = easeOut(clamp((t - 50) / 40)) * (1 - 0.5 * clamp((t - 140) / 28));
  const evPose = poseAt(t, [
    { f: 0, p: { expr: 'happy', look: 0.5, headTilt: 5 } },
    { f: 105, p: { expr: 'smug', armR: { a: 50, b: -40 } } },
    { f: 150, p: { expr: 'smug', armR: { a: 55, b: -35 } } },
    { f: len, p: { expr: 'smug', armR: { a: 40, b: -45 } } },
  ], idle(WIN_C.x, WIN.y + 122, 0.48, { yaw: 0.35, look: 0.5, expr: 'happy', headTilt: 5, armR: { a: 30, b: -35 } }));
  // she waves "kéo đi" during the second line
  if (t > 105 && t < 160) evPose.armR = { a: evPose.armR.a + Math.sin((t - 105) * 0.5) * 16, b: evPose.armR.b };
  const leoPose = poseAt(t, [
    { f: 0, p: { yaw: -0.5, look: -0.6, expr: 'worried', tilt: -8 } },
    { f: len, p: { expr: 'neutral', look: -0.6 } },
  ], idle(LEO5.x - 60, LEO5.y, LEO5.s, { yaw: -0.5, look: -0.6, expr: 'worried', tilt: -8 }));
  const bub = scr(WIN_C.x + 250, WIN.y - 150, cx, cy, s);
  const head = scr(WIN_C.x + 30, WIN.y + 90, cx, cy, s);
  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <GardenWell t={t + 1020} bucketY={-240} />
        {/* Barnaby silhouette in the garden, near the well */}
        <Seal x={WELL.x - 300} y={950} s={1.15} o={sealO * 0.42} t={t} />
        <WindowEvelyn t={t} pose={evPose} tea={0.7} lean={0.4} />
        <Hero look={LEO} pose={leoPose} rimId="rimL" shadow={0.5} />
        <Tag x={WELL.x - 300} y={WELL.y + 150} t={t - 70} text="BARNABY" w={190} />
      </g>
      <Bubble t={t} text="À, còn hai con hải cẩu già Barnaby lại ghé chơi đấy." x={bub.x} y={bub.y} tx={head.x} ty={head.y} at={38} until={106} fs={32} maxW={640} />
      <Bubble t={t} text="Đấy, kéo mạnh hơn nó là được." x={bub.x + 60} y={bub.y - 170} tx={head.x} ty={head.y} at={110} until={len + 10} fs={34} maxW={520} />
    </g>
  );
};

// ---------- P1S28: "you asked — how big is he?" (low angle) ----------
export const P1S28: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.4], [len, 1.6]]);
  const cx = kf(t, [[0, 1250], [len, 1245]]);
  const cy = kf(t, [[0, 710], [len, 692]]);
  const leoX = LEO5.x + 20;
  const leoPose = poseAt(t, [
    { f: 0, p: { yaw: -0.6, look: -0.85, expr: 'worried', headTilt: -10, armR: { a: 105, b: -25 } } },
    { f: len * 0.5, p: { headTilt: -13, look: -0.9 } },
    { f: len, p: { expr: 'neutral', headTilt: -11 } },
  ], idle(leoX, LEO5.y, LEO5.s, { yaw: -0.6, look: -0.85, expr: 'worried', headTilt: -10, armR: { a: 105, b: -25 } }));
  const bub = scr(leoX + 190, LEO5.y - 290, cx, cy, s);
  const head = scr(leoX + 40, LEO5.y - 240, cx, cy, s);
  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <GardenWell t={t + 1100} bucketY={-240} />
        <WindowEvelyn t={t} pose={idle(WIN_C.x, WIN.y + 122, 0.48, { yaw: 0.4, look: 0.45, expr: 'smug', headTilt: 4 })} tea={0.6} />
        <Hero look={LEO} pose={leoPose} rimId="rimL" shadow={0.5} />
        {/* eyeline: dashed guide from his eyes up toward the kitchen window */}
        <line x1={leoX + 40} y1={LEO5.y - 250} x2={WIN_C.x + 120} y2={WIN.y - 40} stroke="#FFFFFF" strokeWidth={3} strokeDasharray="10 12" opacity={clamp((t - 45) / 12) * 0.3} />
        <Tag x={leoX + 60} y={420} t={t - 60} text="TO CỠ NÀO?" w={210} />
      </g>
      <Bubble t={t} text="Bà ơi, nó to cỡ nào?" x={bub.x} y={bub.y} tx={head.x} ty={head.y} at={24} until={len + 10} fs={36} maxW={520} />
    </g>
  );
};

// ---------- P1S29: "she spread her arms — then flung both shutters wide open" ----------
export const P1S29: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 2.0], [65, 2.0], [len, 1.4]]);
  const cx = kf(t, [[0, WIN_C.x], [65, WIN_C.x + 40], [len, 860]]);
  const cy = kf(t, [[0, WIN.y + 60], [65, 625], [len, 640]]);
  const shutters = easeInOut(clamp((t - 45) / 30));
  const sealIn = easeOut(clamp((t - 70) / 35));
  const sealS = 1.1 + clamp((t - 95) / 40) * 1.0;
  const evPose = poseAt(t, [
    { f: 0, p: { expr: 'smug', armL: { a: 20, b: -30 }, armR: { a: 25, b: -35 }, look: 0.4 } },
    { f: 40, p: { armL: { a: 120, b: -15 }, armR: { a: 120, b: -15 }, expr: 'happy', headTilt: -6 } },
    { f: 65, p: { armL: { a: 165, b: -10 }, armR: { a: 165, b: -10 } } },
    { f: len, p: { armL: { a: 172, b: -8 }, armR: { a: 172, b: -8 } } },
  ], idle(WIN_C.x, WIN.y + 122, 0.48, { yaw: 0.3, look: 0.4, expr: 'smug', armL: { a: 20, b: -30 }, armR: { a: 25, b: -35 } }));
  const leoPose = poseAt(t, [
    { f: 0, p: { yaw: -0.5, look: -0.7, expr: 'worried', headTilt: -8 } },
    { f: 55, p: { expr: 'shock', look: -0.9, headTilt: -14 } },
    { f: len, p: { expr: 'shock', headTilt: -12 } },
  ], idle(LEO5.x + 30, LEO5.y, LEO5.s, { yaw: -0.5, look: -0.7, expr: 'worried', headTilt: -8 }));
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 1160} bucketY={-240} />
      {/* the imagined giant seal, revealed as the shutters open */}
      <Seal x={780} y={960} s={sealS} o={sealIn * 0.36} t={t} />
      <WindowEvelyn t={t} pose={evPose} shutters={shutters} tea={0.8} lean={0.5} />
      <Hero look={LEO} pose={leoPose} rimId="rimL" shadow={0.5} />
      <Tag x={WIN_C.x + 170} y={WIN.y - 80} t={t - 55} text="TO CỠ NÀY" w={230} />
    </g>
  );
};

// ---------- P1S30: "from then on, every morning before breakfast" ----------
export const P1S30: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.9], [len, 2.1]]);
  const cx = kf(t, [[0, 1220], [len, 1240]]);
  const cy = kf(t, [[0, 660], [len, 638]]);
  const p1 = pulse(t, 33, 20);
  const p2 = pulse(t, 70, 16);
  const pull = p1 + p2;
  const by = -30 - pull * 9 + Math.sin(t / 13) * 2;
  const leoPose = poseAt(t, [
    { f: 0, p: { yaw: 0.6, look: 0.6, expr: 'cool', tilt: -9, armR: { a: 75, b: -28 }, armL: { a: 65, b: -34 } } },
    { f: 40, p: { expr: 'cool', tilt: -12 } },
    { f: 80, p: { expr: 'happy', tilt: -7, look: 0.5 } },
    { f: len, p: { expr: 'happy', tilt: -5 } },
  ], idle(LEO5.x, LEO5.y, LEO5.s, { yaw: 0.6, look: 0.6, expr: 'cool', tilt: -9, armR: { a: 75, b: -28 }, armL: { a: 65, b: -34 } }));
  leoPose.armR = { a: leoPose.armR.a + pull * 24, b: leoPose.armR.b };
  leoPose.armL = { a: leoPose.armL.a + pull * 16, b: leoPose.armL.b };
  leoPose.tilt += pull * 3;
  // long morning shadows
  const shK = 1;
  return (
    <g transform={camT(cx, cy, s)}>
      <GardenWell t={t + 1240} bucketY={by} bucketRot={Math.sin(t / 10) * 5 * (0.4 + pull) + Math.sin(t / 31) * 1.5} />
      {/* low morning sun: warmer, longer shadows */}
      <ellipse cx={LEO5.x + 190} cy={LEO5.y + 118} rx={130} ry={17} fill="#3E2A10" opacity={0.18 * shK} />
      <ellipse cx={WELL.x - 120} cy={WELL.y + 160} rx={150} ry={22} fill="#3E2A10" opacity={0.15} />
      <Hero look={LEO} pose={leoPose} rimId="rimL" shadow={0.6} />
      <RopeTo x1={LEO5.x + 44} y1={LEO5.y - 126} x2={WELL.x - 80} y2={wY(by) + 26} sag={18 + pull * 8} />
      <BucketWater by={by} rx={18} ry={4.6} fill="#9CC8D8" />
      {/* Evelyn tiny in the far window with her tea — the ritual is accepted */}
      <WindowEvelyn t={t} pose={idle(WIN_C.x, WIN.y + 122, 0.48, { yaw: 0.4, look: 0.45, expr: 'smug', headTilt: 4 })} tea={0.6} />
      <Tag x={1200} y={560} t={t - 15} text="MỖI SÁNG" w={190} />
    </g>
  );
};

// ---------- P1S31: "your rival was an invisible creature — 'how big is he?'" ----------
export const P1S31: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 2.1], [58, 2.4], [89, 1.7], [len, 1.7]]);
  const cx = kf(t, [[0, 1220], [58, 1250], [89, 880], [len, 880]]);
  const cy = kf(t, [[0, 650], [58, 682], [89, 650], [len, 645]]);
  const by = -30; // the bucket does NOT budge — the rival wins
  const strain = pulse(t, 8, 34);
  const leoX = LEO5.x;
  const leoPose = poseAt(t, [
    { f: 0, p: { yaw: 0.6, look: 0.4, expr: 'cool', tilt: -10, armR: { a: 88, b: -15 }, armL: { a: 76, b: -24 } } },
    { f: 30, p: { expr: 'cool', tilt: -16, armR: { a: 96, b: -10 }, armL: { a: 84, b: -16 } } },
    { f: 45, p: { expr: 'neutral', tilt: -12, look: 0.2, headTilt: -4 } },
    { f: 62, p: { expr: 'worried', look: -0.3, tilt: -12 } },
    { f: 78, p: { expr: 'shock', yaw: -0.4, look: -0.7, headTilt: -9, tilt: -14 } },
    { f: 90, p: { expr: 'worried', yaw: -0.6, look: -0.85, headTilt: -7, tilt: -12 } },
    { f: len, p: { expr: 'worried', yaw: -0.6, look: -0.85 } },
  ], idle(leoX, LEO5.y, LEO5.s, { yaw: 0.6, look: 0.4, expr: 'cool', tilt: -10, armR: { a: 88, b: -15 }, armL: { a: 76, b: -24 } }));
  leoPose.armR = { a: leoPose.armR.a + strain * 8, b: leoPose.armR.b };
  leoPose.armL = { a: leoPose.armL.a + strain * 6, b: leoPose.armL.b };
  const teaSip = pulse(t, 92, 12);
  const bub = scr(leoX - 30, LEO5.y - 300, cx, cy, s);
  const head = scr(leoX - 10, LEO5.y - 250, cx, cy, s);
  const tag2 = scr(leoX + 60, 400, cx, cy, s);
  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <GardenWell t={t + 1300} bucketY={by} bucketRot={0} />
        <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.6} />
        {/* the deep well mouth + slow ripples — something down there */}
        <ellipse cx={WELL.x} cy={WELL.y + 52} rx={110} ry={34} fill="#08121A" opacity={0.5} />
        {t > 60 ? (
          <g stroke="#BFE0EA" fill="none" strokeWidth={3} opacity={0.4}>
            <circle cx={WELL.x - 24} cy={WELL.y + 48} r={14 + (t - 60) * 1.6} opacity={clamp(1 - (t - 60) / 40) * 0.8} />
            <circle cx={WELL.x + 30} cy={WELL.y + 54} r={10 + (t - 70) * 1.4} opacity={clamp(1 - (t - 70) / 34) * 0.6} />
          </g>
        ) : null}
        {/* rope strain marks: it won't budge */}
        {t > 15 ? (
          <g stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.3 + strain * 0.4}>
            <line x1={leoX + 150} y1={LEO5.y - 140} x2={leoX + 196} y2={LEO5.y - 145} />
            <line x1={leoX + 145} y1={LEO5.y - 112} x2={leoX + 190} y2={LEO5.y - 116} />
          </g>
        ) : null}
        <BucketWater by={by} rx={18} ry={4.6} fill="#9CC8D8" />
        <WindowEvelyn t={t} pose={idle(WIN_C.x, WIN.y + 122, 0.48, { yaw: 0.4, look: 0.5, expr: 'smug', headTilt: 4 })} tea={clamp(0.5 + teaSip * 0.5)} lean={0.3} />
        <Tag x={1180} y={540} t={t - 50} text="ĐỐI THỦ VÔ HÌNH" w={340} />
      </g>
      <Bubble t={t} text="…nó to cỡ nào?" x={bub.x} y={bub.y} tx={head.x} ty={head.y} at={84} until={len + 10} fs={36} maxW={480} />
      <Tag x={tag2.x} y={tag2.y} t={t - 92} text="TO CỠ NÀO?" w={190} />
    </g>
  );
};
