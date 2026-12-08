import React from 'react';
import { ShotMap, ShotProps, Pose, basePose } from '../../../engine';
import * as K from './common';

// Scene p3c3 — the desperate brainstorm: moon-walk pace means Chi will be exhausted before the
// ground-floor infirmary; 20 minutes left; Tùng suggests breaking a rule, Minh refuses.
// P3S21–P3S29, all in the Hallway set (locked classroom behind them).
//
// DESIGN NOTE
// Set inventory: Hallway (far wall + door, notice boards, lockers, built-in EXIT sign), wall clock
// (re-drawn bigger at 960,352 showing 8:40 — 20 min left), FireAlarm call-point on the far wall at
// (990,505) for continuity with p3c4, extinguisher on the left wall, trash bin near the right wall,
// HallForeground plant at screen-left.
// Depth layers: bg = Hallway walls/windows/light shafts; mid = characters + wall props; fg =
// HallForeground + breath puffs/dust.
// Blocking: Minh centre-left carrying Chi on his back (piggyback — Chi rendered as a second Actor
// with spin≈70° so she lies along his back, head over his front shoulder, legs trailing), Tùng
// centre-right half a step behind. Feet line ≈ y 985.
// Keyframe budget: every shot ≥3 independent movers — character pose keys, camera drifts/pans,
// clock hands, prop pops, particles.

const {
  Hallway, HallClock, HallForeground, FireAlarm, Say, Tag, Glow, camT, kf, clamp, lerp,
  easeOut, easeIn, easeInOut, backOut, spring, settle, poseAt, faceAt, walkPose, walkPhase, idle,
  MINH, TUNG, CHI, INK, Dust,
} = K;

const FEET = 985;
const MX = { x: 880, y: FEET - 145, s: 1.0 };
const TX = { x: 1150, y: FEET - 160, s: 0.94 };

// ---------- carried Chi ----------
// Piggyback: spin rotates her whole body ~70° around her chest pivot so she lies along Minh's
// back — head lolls over his front shoulder, legs trail down behind. `droop` = exhaustion (head loll),
// `slump` = extra spin sag as she wears down.
const chiPose = (p: Pose, droop: number, slump: number, sway = 0): Pose => ({
  ...basePose,
  x: p.x + 16 * p.scale,
  y: p.y - 125 * p.scale,
  scale: 0.8 * p.scale,
  facing: 1,
  spin: 68 + slump + sway,
  headTilt: droop,
  armL: { a: 8, b: -10 },
  armR: { a: 8, b: -10 },
  legL: { a: -18, b: 8 },
  legR: { a: 18, b: 8 },
  expr: 'tired',
  look: 0.15,
  yaw: 0.15,
  back: 0.55,
  sway: sway * 0.4,
});

// Minh's "carrying" arms — hooked up behind Chi's knees.
const CARRY_ARMS = { armL: { a: -72, b: -42 }, armR: { a: -66, b: -38 } } as const;

// ---------- wall props ----------
const Extinguisher: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-16} y={-120} width={32} height={120} rx={10} fill="#D9534F" stroke={INK} strokeWidth={4} />
    <rect x={-16} y={-96} width={32} height={16} fill="#F4EEE0" opacity={0.85} />
    <rect x={-10} y={-140} width={20} height={22} rx={5} fill="#8A93AE" stroke={INK} strokeWidth={3.5} />
    <path d="M 0 -140 Q 26 -150 22 -118" fill="none" stroke="#8A93AE" strokeWidth={7} strokeLinecap="round" />
    <rect x={-26} y={-6} width={52} height={8} rx={3} fill="#3A3462" stroke={INK} strokeWidth={3} />
  </g>
);

const TrashBin: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={46} ry={10} fill="#171327" opacity={0.4} />
    <path d="M -38 -110 L -30 -8 L 30 -8 L 38 -110 Z" fill="#4A5568" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-112} rx={40} ry={12} fill="#5A6478" stroke={INK} strokeWidth={4} />
    <rect x={-24} y={-80} width={48} height={9} fill="#F4EEE0" opacity={0.6} />
    <path d="M -8 -128 q 6 -14 0 -26 M 8 -128 q -6 -14 0 -26" stroke="#8B7BB8" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5} />
  </g>
);

// One flight of stairs, descending left→right (for the "ba dãy cầu thang" beat).
const StairFlight: React.FC<{ x: number; y: number; s?: number; pop: number; label?: string }> = ({ x, y, s = 1, pop, label }) => {
  const k = clamp(pop);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (0.6 + 0.4 * backOut(k))})`} opacity={k}>
      <path d="M -64 44 L -64 -24 L -34 -24 L -34 2 L -4 2 L -4 -42 L 26 -42 L 26 -14 L 56 -14 L 56 44 Z"
        fill="#4A4480" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {label ? (
        <text x={0} y={86} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={34} fontWeight={700} fill="#F6EFDF" stroke={INK} strokeWidth={5} paintOrder="stroke">{label}</text>
      ) : null}
    </g>
  );
};

// ---------- shared hallway dressing ----------
const HW: React.FC<{ t: number; children?: React.ReactNode; clockR?: number }> = ({ t, children, clockR = 36 }) => (
  <g>
    <Hallway t={t} glow={0.85} clock={false} door="shut" />
    {/* story clock: 8:40 — "còn 20 phút nữa hết tiết" */}
    <HallClock x={960} y={352} r={clockR} hh={8} mm={40} />
    {/* red call-point on the far wall — planted here so p3c4's reveal isn't a pop-in */}
    <FireAlarm x={990} y={512} s={1.05} t={t} />
    <Extinguisher x={596} y={648} s={0.95} />
    <TrashBin x={1290} y={792} s={0.9} />
    {children}
    <HallForeground t={t} />
  </g>
);

const trio = (t: number, extraT = 0) => Math.sin(t * 0.11 + extraT) * 2;

// ---------- P3S21 (81f): "Phòng y tế ở tận tầng trệt." — wide, Minh explains the distance ----------
export const P3S21: React.FC<ShotProps> = ({ t, len }) => {
  const mx = poseAt(t, [
    { f: 0, p: idle(MX.x, MX.y, MX.s, { yaw: 0.35, look: 0.4, ...CARRY_ARMS, armR: { a: 8, b: -8 } }) },
    { f: 22, p: { armR: { a: -62, b: -30 }, headTilt: 5, look: 0.55 }, ease: easeOut },
    { f: 52, p: { armR: { a: -58, b: -28 } } },
    { f: len, p: { armR: { a: -40, b: -20 }, headTilt: 2 } },
  ]);
  const tu = poseAt(t, [
    { f: 0, p: idle(TX.x, TX.y, TX.s, { yaw: -0.5, look: -0.7 }) },
    { f: len * 0.5, p: { headTilt: 7, look: -0.9 } },
    { f: len, p: {} },
  ]);
  const chi = chiPose(mx, 14 + Math.sin(t * 0.12) * 3, Math.sin(t * 0.09) * 2);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 935]]), kf(t, [[0, 585], [len, 568]]), kf(t, [[0, 1.02], [len, 1.13]]))}>
      <HW t={t}>
        <K.Actor look={CHI} pose={chi} shadow={0} />
        <K.Hero look={TUNG} pose={{ ...tu, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimL" shadow={0.4} />
        <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'worried'], [len * 0.6, 'tired'], [len, 'worried']]) }} rimId="rimR" shadow={0.55} />
      </HW>
      {/* breath puffs — they're already winded */}
      {[0, 1].map((i) => {
        const bt = (t * 0.55 + i * 26) % 52;
        return <circle key={i} cx={MX.x + 90 + bt * 1.7} cy={MX.y - 190 - bt * 0.7} r={7 + bt * 0.28} fill="#FFFFFF" opacity={clamp(1 - bt / 52) * 0.4} />;
      })}
      <Dust t={t} seed={11} x0={300} y0={200} w={1300} h={700} n={24} o={0.3} />
    </g>
  );
};

// ---------- P3S22 (53f): "Cách đây ba dãy cầu thang." — the distance made visible ----------
export const P3S22: React.FC<ShotProps> = ({ t, len }) => {
  const mx = idle(MX.x - 40, MX.y + 8, MX.s * 0.96, { yaw: 0.3, look: 0.6, headTilt: 8, ...CARRY_ARMS });
  const tu = idle(TX.x - 60, TX.y + 10, TX.s * 0.95, { yaw: -0.55, look: -0.8, headTilt: 6 });
  const chi = chiPose(mx, 18, 4, trio(t, 2));
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 955]]), kf(t, [[0, 560], [len, 535]]), kf(t, [[0, 0.98], [len, 0.9]]))}>
      <HW t={t} clockR={30}>
        {/* three flights, popping in staggered as the narration lands */}
        <StairFlight x={700} y={330} pop={spring(t - 6, { damping: 13, stiffness: 160 })} label="1" />
        <StairFlight x={960} y={330} pop={spring(t - 18, { damping: 13, stiffness: 160 })} label="2" />
        <StairFlight x={1220} y={330} pop={spring(t - 30, { damping: 13, stiffness: 160 })} label="3" />
        {/* dashed descent path */}
        {[0, 1].map((i) => {
          const p = clamp((t - 20 - i * 12) / 14);
          return p > 0 ? (
            <path key={i} d={`M ${800 + i * 260} 372 Q ${930 + i * 260} 400 ${1060 + i * 260} 372`}
              fill="none" stroke="#F6EFDF" strokeWidth={5} strokeDasharray="14 12" opacity={0.7 * p} />
          ) : null;
        })}
        <K.Actor look={CHI} pose={chi} shadow={0} />
        <K.Hero look={TUNG} pose={{ ...tu, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimL" shadow={0.4} />
        <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'tired'], [len, 'worried']]) }} rimId="rimR" shadow={0.55} />
      </HW>
      <Tag x={960} y={520} t={t - 34} text="3 DÃY CẦU THANG" />
    </g>
  );
};

// ---------- P3S23 (147f): moon-walk creep — Chi visibly gives out ----------
export const P3S23: React.FC<ShotProps> = ({ t, len }) => {
  // they inch right the whole shot — the "moon walk"
  const mxX = kf(t, [[0, 620], [len * 0.55, 860], [len, 1030]]);
  const tuX = kf(t, [[0, 850], [len * 0.55, 1090], [len, 1260]]);
  const mx = walkPose(mxX, walkPhase(mxX, 620, MX.s), FEET, MX.s, {
    ...CARRY_ARMS,
    yaw: 0.9, look: 0.5, tilt: 3,
  });
  const tu = walkPose(tuX, walkPhase(tuX, 850, TX.s) + 0.7, FEET - 8, TX.s, { yaw: -0.4, look: -0.5, tilt: 2 }, -1);
  // Chi sags lower and lower — the exhaustion beat
  const droop = kf(t, [[0, 12], [len * 0.5, 30], [len, 52]]);
  const slump = kf(t, [[0, 0], [len * 0.6, 6], [len, 14]]);
  const chi = chiPose(mx, droop + Math.sin(t * 0.1) * 3, slump, Math.sin(t * 0.07) * 2.5);
  // journey progress line along the floor
  const prog = kf(t, [[0, 0.04], [len, 0.5]]);
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 1060]]), kf(t, [[0, 590], [len, 585]]), kf(t, [[0, 1.06], [len, 1.0]]))}>
      <HW t={t}>
        <K.Actor look={CHI} pose={chi} shadow={0} />
        <K.Hero look={TUNG} pose={{ ...tu, ...faceAt(t, [[0, 'tired'], [len * 0.6, 'worried'], [len, 'tired']]) }} rimId="rimL" shadow={0.4} />
        <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'worried'], [len, 'tired']]) }} rimId="rimR" shadow={0.55} />
        {/* snail-pace progress marker */}
        <g opacity={0.55}>
          <line x1={240} y1={1040} x2={1700} y2={1040} stroke="#8B7BB8" strokeWidth={4} strokeDasharray="18 14" />
          <circle cx={lerp(240, 1700, prog)} cy={1040} r={13} fill="#F2B95C" stroke={INK} strokeWidth={4} />
          <text x={1700} y={1078} textAnchor="end" fontFamily="monospace" fontSize={26} fill="#F6EFDF" opacity={0.8}>PHÒNG Y TẾ →</text>
        </g>
      </HW>
      {/* Tùng huffing harder as they crawl */}
      {[0, 1].map((i) => {
        const bt = (t * 0.4 + i * 24) % 48;
        return <circle key={i} cx={tuX + 60 + bt * 2} cy={TX.y - 200 - bt * 0.9} r={8 + bt * 0.32} fill="#FFFFFF" opacity={clamp(1 - bt / 48) * 0.45} />;
      })}
      <Dust t={t} seed={23} x0={500} y0={250} w={1200} h={650} n={26} o={0.32} />
    </g>
  );
};

// ---------- P3S24 (87f): "Chết tiệt! Phải làm sao bây giờ?" — Minh vents ----------
export const P3S24: React.FC<ShotProps> = ({ t, len }) => {
  const mx = poseAt(t, [
    { f: 0, p: idle(MX.x, MX.y, MX.s, { yaw: 0.4, look: 0.45, ...CARRY_ARMS }) },
    { f: 20, p: { armR: { a: -95, b: -30 }, headTilt: -4, look: 0.2 }, ease: easeOut },
    { f: 46, p: { armR: { a: 30, b: -15 }, tilt: 4 }, ease: easeIn },
    { f: 60, p: { armR: { a: 18, b: -10 }, tilt: 2 } },
    { f: len, p: {} },
  ]);
  const tu = poseAt(t, [
    { f: 0, p: idle(TX.x, TX.y + 14, TX.s, { yaw: -0.6, look: -0.8 }) },
    { f: 24, p: { y: TX.y + 14 - 18, headTilt: -8 }, ease: easeOut },
    { f: 40, p: { y: TX.y + 14, headTilt: 4 } },
    { f: len, p: {} },
  ]);
  const chi = chiPose(mx, 30 + Math.sin(t * 0.12) * 3, 10);
  return (
    <g transform={camT(kf(t, [[0, 985], [len, 960]]), kf(t, [[0, 600], [len, 585]]), kf(t, [[0, 1.18], [len, 1.32]]))}>
      <HW t={t}>
        <K.Actor look={CHI} pose={chi} shadow={0} />
        <K.Hero look={TUNG} pose={{ ...tu, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimL" shadow={0.4} />
        <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'worried'], [18, 'shock'], [50, 'worried'], [len, 'tired']]) }} rimId="rimR" shadow={0.55} />
      </HW>
      <Say x={1360} y={320} tx={MX.x + 20} ty={MX.y - 235} text="Chết tiệt! Phải làm sao bây giờ?" at={24} until={len - 1} t={t} fs={38} maxW={600} />
      <Glow x={MX.x} y={MX.y - 160} r={260} kind="warm" o={0.1} />
    </g>
  );
};

// ---------- P3S25 (86f): "nghiến răng, nhìn đồng hồ trên tường" — face → clock pan ----------
export const P3S25: React.FC<ShotProps> = ({ t, len }) => {
  // camera rides his glare upward to the clock
  const cx = kf(t, [[0, 915], [len * 0.55, 960], [len, 960]]);
  const cy = kf(t, [[0, 665], [len * 0.55, 580], [len, 445]]);
  const zoom = kf(t, [[0, 1.45], [len * 0.6, 1.9], [len, 2.05]]);
  const mx = poseAt(t, [
    { f: 0, p: idle(MX.x + 10, MX.y, MX.s * 1.04, { yaw: 0.3, look: 0.5, headTilt: 6, ...CARRY_ARMS }) },
    { f: len * 0.55, p: { look: -0.1, headTilt: 14 }, ease: easeInOut },
    { f: len, p: { look: 0.55, headTilt: 10 } },
  ]);
  const chi = chiPose(mx, 34, 12);
  const secA = (t * 0.22) % 360;
  return (
    <g transform={camT(cx, cy, zoom)}>
      <Hallway t={t} glow={0.85} clock={false} door="shut" />
      {/* big clock insert — 8:40 */}
      <g transform="translate(960 360)">
        <HallClock x={0} y={0} r={86} hh={8} mm={40} />
        <line x1={0} y1={8} x2={Math.sin((secA * Math.PI) / 180) * 62} y2={-Math.cos((secA * Math.PI) / 180) * 62 + 8}
          stroke="#B4543F" strokeWidth={5} strokeLinecap="round" />
        <circle r={7} fill={INK} />
      </g>
      <FireAlarm x={990} y={512} s={1.05} t={t} />
      <K.Actor look={CHI} pose={chi} shadow={0} />
      <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'worried'], [len * 0.5, 'shock'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P3S26 (86f): "Còn tận hai mươi phút nữa mới hết tiết." — the clock looms ----------
export const P3S26: React.FC<ShotProps> = ({ t, len }) => {
  const secA = (t * 0.22 + 30) % 360;
  // Minh tiny at the bottom, staring up, breathing hard
  const mx = idle(MX.x - 60, FEET + 60, MX.s * 0.82, { yaw: 0.2, look: -0.6, headTilt: 18, ...CARRY_ARMS });
  const chi = chiPose(mx, 40, 14);
  const breathe = Math.sin(t * 0.5) * 3;
  const pulse = 0.5 + Math.sin(t * 0.3) * 0.5;
  return (
    <g transform={camT(960, kf(t, [[0, 430], [len, 420]]), kf(t, [[0, 2.0], [len, 2.12]]))}>
      <Hallway t={t} glow={0.85} clock={false} door="shut" />
      <g transform="translate(960 360)">
        <HallClock x={0} y={0} r={96} hh={8} mm={40} />
        <line x1={0} y1={8} x2={Math.sin((secA * Math.PI) / 180) * 70} y2={-Math.cos((secA * Math.PI) / 180) * 70 + 8}
          stroke="#B4543F" strokeWidth={6} strokeLinecap="round" />
        <circle r={8} fill={INK} />
      </g>
      <Glow x={960} y={360} r={380} kind="red" o={0.1 + pulse * 0.08} />
      {/* the twenty-minute countdown */}
      <Tag x={960} y={140} t={t - 14} text="CÒN 20 PHÚT" w={380} />
      <FireAlarm x={990} y={512} s={1.05} t={t} />
      <g transform={`translate(0 ${breathe})`}>
        <K.Actor look={CHI} pose={chi} shadow={0} />
        <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'tired'], [len, 'tired']]) }} rimId="rimR" shadow={0.4} />
      </g>
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P3S27 (87f): "Hay là tao ném cái gì đó để phá luật?" — Tùng's bad idea ----------
export const P3S27: React.FC<ShotProps> = ({ t, len }) => {
  const tu = poseAt(t, [
    { f: 0, p: idle(TX.x, TX.y, TX.s, { yaw: -0.7, look: -0.9 }) },
    { f: 16, p: { x: TX.x - 36, yaw: -0.9, look: -1.0, headTilt: -4 }, ease: easeOut },
    { f: 34, p: { armR: { a: -110, b: -35 }, armL: { a: 20, b: -10 } }, ease: easeOut },   // wind-up
    { f: 48, p: { armR: { a: 55, b: -15 }, armL: { a: -30, b: -20 }, tilt: 6 }, ease: easeIn }, // the throw mime
    { f: 62, p: { armR: { a: 30, b: -12 }, tilt: 3 } },
    { f: len, p: {} },
  ]);
  const mx = poseAt(t, [
    { f: 0, p: idle(MX.x, MX.y, MX.s, { yaw: 0.45, look: 0.55, ...CARRY_ARMS }) },
    { f: 20, p: { look: 0.9, headTilt: 5 } },
    { f: len, p: { look: 0.7, armR: { a: -30, b: -25 } } },
  ]);
  const chi = chiPose(mx, 26, 10, Math.sin(t * 0.1) * 2);
  return (
    <g transform={camT(kf(t, [[0, 1010], [len, 985]]), kf(t, [[0, 595], [len, 580]]), kf(t, [[0, 1.22], [len, 1.34]]))}>
      <HW t={t}>
        <K.Actor look={CHI} pose={chi} shadow={0} />
        <K.Hero look={TUNG} pose={{ ...tu, ...faceAt(t, [[0, 'worried'], [len * 0.4, 'neutral'], [len, 'worried']]) }} rimId="rimL" shadow={0.4} />
        <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.55} />
      </HW>
      <Say x={1380} y={310} tx={TX.x - 40} ty={TX.y - 235} text="Hay là tao ném cái gì đó để phá luật?" at={16} until={len - 1} t={t} fs={36} maxW={620} />
      {/* imaginary projectile arc from his gesture */}
      <path d={`M ${TX.x - 40} ${TX.y - 260} Q ${TX.x + 160} ${TX.y - 420} ${TX.x + 320} ${TX.y - 240}`}
        fill="none" stroke="#F2B95C" strokeWidth={4} strokeDasharray="10 12" opacity={clamp((t - 46) / 10) * 0.6} />
    </g>
  );
};

// ---------- P3S28 (66f): "Tùng cuống quýt. / Không được," — panic vs. palm-out refusal ----------
export const P3S28: React.FC<ShotProps> = ({ t, len }) => {
  const tu = poseAt(t, [
    { f: 0, p: idle(TX.x, TX.y, TX.s, { yaw: -0.7, look: -0.9, headTilt: 8 }) },
    { f: 18, p: { y: TX.y - 12, look: -0.4 }, ease: easeOut },
    { f: 34, p: { y: TX.y, look: 0.5, armL: { a: -40, b: -30 }, armR: { a: -30, b: -35 } } },
    { f: 50, p: { y: TX.y - 8, look: -0.7 } },
    { f: len, p: {} },
  ]);
  const mx = poseAt(t, [
    { f: 0, p: idle(MX.x, MX.y, MX.s, { yaw: 0.5, look: 0.6, ...CARRY_ARMS }) },
    { f: 30, p: { armR: { a: -95, b: -8 }, handR: 'open', look: 0.75, headTilt: -3 }, ease: easeOut },
    { f: len, p: { armR: { a: -80, b: -12 } } },
  ]);
  const chi = chiPose(mx, 30, 12, Math.sin(t * 0.13) * 3);
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 975]]), kf(t, [[0, 600], [len, 585]]), kf(t, [[0, 1.26], [len, 1.38]]))}>
      <HW t={t}>
        <K.Actor look={CHI} pose={chi} shadow={0} />
        <K.Hero look={TUNG} pose={{ ...tu, ...faceAt(t, [[0, 'worried'], [len * 0.5, 'shock'], [len, 'worried']]) }} rimId="rimL" shadow={0.4} />
        <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'worried'], [32, 'shock'], [len, 'worried']]) }} rimId="rimR" shadow={0.55} />
      </HW>
      <Say x={640} y={300} tx={MX.x + 10} ty={MX.y - 240} text="Không được," at={48} until={len} t={t} fs={44} />
    </g>
  );
};

// ---------- P3S29 (82f): "phá luật chỉ bị phạt ngược lại thôi, phải có cách nào hợp lệ." ----------
export const P3S29: React.FC<ShotProps> = ({ t, len }) => {
  const mx = poseAt(t, [
    { f: 0, p: idle(MX.x, MX.y, MX.s, { yaw: 0.5, look: 0.7, headTilt: 4, ...CARRY_ARMS, armR: { a: -80, b: -12 } }) },
    { f: 26, p: { armR: { a: -45, b: -55 }, headTilt: 8, look: 0.4 }, ease: easeInOut },   // "no-no" → thinking
    { f: 52, p: { armR: { a: -70, b: -60 }, look: 0.6 }, ease: easeInOut },
    { f: len - 8, p: { look: 0.95, headTilt: 5 }, ease: easeOut },                            // eyes drift right — next scene's sweep
  ]);
  const tu = poseAt(t, [
    { f: 0, p: idle(TX.x, TX.y + 6, TX.s, { yaw: -0.6, look: -0.8, headTilt: 10 }) },
    { f: 30, p: { y: TX.y + 16, headTilt: 14, look: -0.4 } },
    { f: len, p: {} },
  ]);
  const chi = chiPose(mx, 32 + Math.sin(t * 0.1) * 2, 13);
  return (
    <g transform={camT(kf(t, [[0, 995], [len, 970]]), kf(t, [[0, 592], [len, 578]]), kf(t, [[0, 1.28], [len, 1.42]]))}>
      <HW t={t}>
        <K.Actor look={CHI} pose={chi} shadow={0} />
        <K.Hero look={TUNG} pose={{ ...tu, ...faceAt(t, [[0, 'worried'], [len, 'tired']]) }} rimId="rimL" shadow={0.4} />
        <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'worried'], [len, 'neutral']]) }} rimId="rimR" shadow={0.55} />
      </HW>
      <Say x={1390} y={300} tx={MX.x + 10} ty={MX.y - 245} text="Phá luật chỉ bị phạt ngược lại thôi! Phải có cách nào hợp lệ…" at={4} until={len} t={t} fs={33} maxW={680} />
      {/* slow push of tension as the idea searches for an answer */}
      <Glow x={960} y={480} r={500} kind="cool" o={0.08} />
    </g>
  );
};

export const p3c3Shots: ShotMap = {
  P3S21, P3S22, P3S23, P3S24, P3S25, P3S26, P3S27, P3S28, P3S29,
};
