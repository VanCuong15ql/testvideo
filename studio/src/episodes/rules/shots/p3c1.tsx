import React from 'react';
import { ShotMap, ShotProps, Pose, DizzyStars } from '../../../engine';
import * as K from './common';

// Scene p3c1 — Chi collapses in class; cô giáo's phone dies under the no-phones rule;
// Minh volunteers, strides to the classroom door — and finds it welded shut by the
// "no leaving class" rule, which burns itself onto the door as glowing letters.
// P3S1–P3S10.
//
// SET INVENTORY: Cls (Classroom, time='morning') everywhere — back wall, chalkboard,
// pinboard, clock, teacher desk. A heavy wooden `Door` prop is drawn locally on the
// back wall at the right (x≈1430–1670, y 296–800) with frame, planks, panels, lever
// handle + lock plate; `weld` grows orange seam-glow, `jolt` vibrates it.
// DEPTH LAYERS: Cls bg (walls/windows/desks) → Door + weld/rule glow on the wall →
// heroes (COGIAO at podium, CHI slumped, MINH/TUNG at desks) → DeskAt fronts →
// Phone/props at handWorld → screen-space Say siblings after the camT group.
// BLOCKING: COGIAO podium right (1330,700); CHI front-centre slumped (1120,798);
// MINH front-left (640,838) → strides right to the door handle (~1456,611);
// TUNG beside Minh (880,818). Door-side stand point for Minh ≈ (1360,835).
// KEYFRAME BUDGET: every shot has motivated camera move + ≥3 animated elements
// (pose keys, phone on/off, weld glow, spark particles, rule-letter reveals, shake).

const {
  MINH, TUNG, CHI, COGIAO, INK, PAPER,
  idle, Cls, CLS_MINH, CLS_TUNG, CLS_CHI, CLS_PODIUM,
  Hero, Tag, Toast, Glow, Phone,
  camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, walkPose, walkPhase, Say, handWorld, UI, FloatLabel, IconTag, IC,
} = K;

// ---------- local props ----------

/** A school desk front (same recipe as p1c2's DeskAt). */
const DeskAt: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-95} y={-14} width={190} height={16} rx={4} fill="#8A6452" stroke={INK} strokeWidth={4} />
    <rect x={-85} y={2} width={14} height={70} fill="#6E4C30" stroke={INK} strokeWidth={3} />
    <rect x={71} y={2} width={14} height={70} fill="#6E4C30" stroke={INK} strokeWidth={3} />
  </g>
);

const DOOR = { x: 1430, y: 296, w: 240, h: 504 }; // bottom edge y=800, handle ≈ (1456, 611)
export const DOOR_HANDLE = { x: DOOR.x + 26, y: DOOR.y + DOOR.h * 0.58 + 20 };

/** The heavy wooden classroom door. `weld` 0..1 grows glowing seam-lines + rivets;
 *  `jolt` is a small decaying shake for impacts. */
const Door: React.FC<{ t: number; weld?: number; jolt?: number }> = ({ t, weld = 0, jolt = 0 }) => {
  const { x, y, w, h } = DOOR;
  const seamO = weld * (0.55 + 0.45 * Math.sin(t * 0.35));
  const jx = jolt ? Math.sin(t * 2.1) * jolt : 0;
  return (
    <g transform={`translate(${jx} 0)`}>
      {/* frame + architrave */}
      <rect x={x - 20} y={y - 20} width={w + 40} height={h + 20} fill="#332A4E" stroke={INK} strokeWidth={6} />
      <rect x={x - 9} y={y - 9} width={w + 18} height={h + 9} fill="none" stroke="#221D3C" strokeWidth={4} />
      {/* leaf — thick wood */}
      <rect x={x} y={y} width={w} height={h} fill="#6E4A30" stroke={INK} strokeWidth={5} />
      {[0.25, 0.5, 0.75].map((u) => (
        <line key={u} x1={x + w * u} y1={y + 8} x2={x + w * u} y2={y + h - 8} stroke="#5A3A24" strokeWidth={4} opacity={0.7} />
      ))}
      {/* two recessed panels */}
      <rect x={x + 24} y={y + 30} width={w - 48} height={h * 0.3} rx={6} fill="#7D5638" stroke={INK} strokeWidth={4} />
      <rect x={x + 24} y={y + h * 0.52} width={w - 48} height={h * 0.4} rx={6} fill="#7D5638" stroke={INK} strokeWidth={4} />
      {/* lever handle + lock plate on the room (left) side */}
      <rect x={x - 2} y={y + h * 0.56} width={30} height={56} rx={9} fill="#8A93AE" stroke={INK} strokeWidth={4} />
      <rect x={x + 12} y={y + h * 0.56 + 13} width={36} height={15} rx={7} fill="#AEB6CC" stroke={INK} strokeWidth={3.5} />
      <circle cx={x + 32} cy={y + h * 0.56 + 20.5} r={6} fill={INK} />
      <rect x={x + 6} y={y + h * 0.56 + 62} width={20} height={26} rx={5} fill="#5A6470" stroke={INK} strokeWidth={3.5} />
      {/* weld seams — the rule made visible */}
      {weld > 0 ? (
        <g opacity={seamO}>
          <Glow x={x + w / 2} y={y + h / 2} r={w * 1.1} kind="warm" o={0.45} />
          {[
            `M ${x - 14} ${y - 6} L ${x + w + 12} ${y - 14}`,
            `M ${x - 12} ${y + h + 8} L ${x + w + 10} ${y + h - 6}`,
            `M ${x - 8} ${y + 4} L ${x - 16} ${y + h - 4}`,
            `M ${x + w + 10} ${y + 8} L ${x + w - 4} ${y + h - 10}`,
          ].map((d, i) => (
            <path key={i} d={d} stroke="#FFB15A" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="18 10" />
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <circle key={i} cx={x + 16 + rnd(9, i) * (w - 32)} cy={y + 12 + rnd(13, i) * (h - 24)} r={4} fill="#FFD9A0" />
          ))}
        </g>
      ) : null}
    </g>
  );
};

const RULE_LINES = ['TRONG GIỜ HỌC,', 'HỌC SINH KHÔNG ĐƯỢC', 'TỰ Ý RỜI KHỎI LỚP'];

/** One glowing rule line; `at`/`step` reveal it character-by-character (shot-clock frames). */
const RuleLine: React.FC<{ x: number; y: number; text: string; fs?: number; o: number; t: number; at?: number; step?: number; hot?: number }> = ({ x, y, text, fs = 30, o, t, at, step = 4, hot = 0 }) => {
  if (o <= 0) return null;
  const fill = hot > 0 ? '#FFE9B0' : '#BFE8FF';
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={fs} fontWeight={700}
      fill={fill} stroke="#0B1E33" strokeWidth={fs * 0.16} paintOrder="stroke" opacity={o}>
      {[...text].map((c, i) => (
        <tspan key={i} opacity={at === undefined ? 1 : clamp((t - at - i * step) / 6) * o}>{c}</tspan>
      ))}
    </text>
  );
};

/** Chi slumped unconscious at her desk — dizzy eyes, head down on the desktop. */
const chiSlump = (t: number, len: number): Pose => ({
  ...idle(CLS_CHI.x, CLS_CHI.y + 10, CLS_CHI.s, {
    headTilt: 30 + Math.sin(t * 0.1) * 1.5, yaw: 0.12, look: 0.15, tilt: 12,
    armL: { a: 82, b: -26 }, armR: { a: 82, b: -26 },
    sway: Math.sin(t * 0.14) * 1.5,
  }),
  ...faceAt(t, [[0, 'dizzy'], [len * 0.7, 'dizzy']]),
});

/** Cô giáo's panicked phone pose — armR raised holding the Phone prop. */
const teacherPhone = (t: number, len: number): Pose =>
  poseAt(t, [
    { f: 0, p: idle(CLS_PODIUM.x, CLS_PODIUM.y, CLS_PODIUM.s, { yaw: -0.3, look: -0.55, headTilt: 8, armL: { a: 24, b: -14 }, armR: { a: 26, b: -14 } }) },
    { f: 30, p: { yaw: -0.45, look: -0.7, headTilt: 10, armL: { a: 30, b: -18 } } },
    { f: 52, p: { armR: { a: 128, b: -30 }, headTilt: -6, look: -0.2, yaw: -0.15 } },
    { f: len, p: { armR: { a: 124, b: -28 }, headTilt: -8, look: -0.3 } },
  ]);

// ---------- P3S1: "Em phải xuống phòng y tế ngay!" — cô giáo shouts, Chi slumped ----------
export const P3S1: React.FC<ShotProps> = ({ t, len }) => {
  const cog: Pose = {
    ...idle(CLS_PODIUM.x, CLS_PODIUM.y, CLS_PODIUM.s, {
      yaw: -0.35, look: -0.6, headTilt: 7,
      armR: { a: 96 + Math.sin(t * 0.7) * 6, b: -30 },
    }),
    ...faceAt(t, [[0, 'shock'], [14, 'worried'], [len, 'worried']]),
  };
  const minh: Pose = {
    ...idle(CLS_MINH.x, CLS_MINH.y, CLS_MINH.s, { yaw: 0.5, look: 0.6, headTilt: 4, armR: { a: 30, b: -20 } }),
    ...faceAt(t, [[0, 'worried'], [len, 'worried']]),
  };
  const tung: Pose = {
    ...idle(CLS_TUNG.x, CLS_TUNG.y, CLS_TUNG.s, { yaw: -0.4, look: -0.5, headTilt: 6 }),
    ...faceAt(t, [[0, 'worried'], [len, 'worried']]),
  };
  return (
    <g>
      <g transform={camT(kf(t, [[0, 980], [len, 1100]]), kf(t, [[0, 580], [len, 592]]), kf(t, [[0, 1.0], [len, 1.3]]))}>
        <Cls t={t} time="morning" />
        <Door t={t} />
        <Hero look={CHI} pose={chiSlump(t, len)} rimId="rimR" shadow={0.4} />
        <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.4} />
        <Hero look={COGIAO} pose={cog} rimId="rimL" shadow={0.5} />
        <DeskAt x={CLS_MINH.x} y={CLS_MINH.y + 58} s={CLS_MINH.s} />
        <DeskAt x={CLS_TUNG.x} y={CLS_TUNG.y + 58} s={CLS_TUNG.s} />
        <DeskAt x={CLS_CHI.x} y={CLS_CHI.y + 56} s={CLS_CHI.s} />
        <Glow x={CLS_CHI.x} y={CLS_CHI.y - 60} r={140} kind="red" o={0.25 + 0.1 * Math.sin(t * 0.4)} />
        <DizzyStars x={CLS_CHI.x + 30} y={CLS_CHI.y - 210} t={t} rx={80} ry={36} />
      </g>
      <Say x={1130} y={300} tx={1245} ty={480} text="Em phải xuống phòng y tế ngay!" at={10} until={44} t={t} fs={42} maxW={620} />
    </g>
  );
};

// ---------- P3S2: "Cô giáo hoảng hốt, rút điện thoại, định gọi y tế trường." ----------
export const P3S2: React.FC<ShotProps> = ({ t, len }) => {
  const base = teacherPhone(t, len);
  const cog: Pose = { ...base, ...faceAt(t, [[0, 'worried'], [18, 'shock'], [55, 'worried'], [len, 'worried']]) };
  const phoneK = spring(t - 42, { damping: 12, stiffness: 130 });
  const hw = handWorld(cog, 'R');
  const on = kf(t, [[46, 0], [58, 1], [len, 1]]);
  const cx = kf(t, [[0, 1180], [len * 0.6, 1300], [len, 1340]]);
  return (
    <g>
      <g transform={camT(cx, kf(t, [[0, 640], [len, 600]]), kf(t, [[0, 1.15], [len * 0.7, 1.5], [len, 1.62]]))}>
        <Cls t={t} time="morning" />
        <Door t={t} />
        <Hero look={CHI} pose={chiSlump(t, len)} rimId="rimR" shadow={0.4} />
        <Hero look={COGIAO} pose={cog} rimId="rimL" shadow={0.5} />
        {/* the phone pops out of her hand and lights up */}
        <g transform={`translate(${hw.x} ${hw.y - 26}) scale(${Math.max(0.01, phoneK)}) rotate(${hw.a * 0.35 - 12})`} opacity={clamp(phoneK * 2)}>
          <Phone x={0} y={0} w={130} on={on * (0.85 + 0.15 * Math.sin(t * 0.9))} caller="Y TẾ" f={t} buzz={on * 0.5} />
        </g>
        {on > 0.3 ? <Glow x={hw.x} y={hw.y - 40} r={120} kind="cool" o={0.3 * on} /> : null}
        <IconTag t={t - 20} x={CLS_PODIUM.x + 120} y={CLS_PODIUM.y - 260} icon={IC.warn} r={50} />
      </g>
    </g>
  );
};

// ---------- P3S3: "Tiếp, chiếc điện thoại tự động tắt ngóm màn hình." — the rule kills it ----------
export const P3S3: React.FC<ShotProps> = ({ t, len }) => {
  const base = teacherPhone(t, len);
  const cog: Pose = { ...base, ...faceAt(t, [[0, 'worried'], [48, 'shock'], [62, 'worried'], [len, 'worried']]) };
  const hw = handWorld(cog, 'R');
  // screen dies at ~f55 with one last flicker
  const on = kf(t, [[0, 1], [50, 1], [55, 0], [62, 0.7], [66, 0], [len, 0]]);
  const cx = lerp(1300, hw.x + 6, easeOut(clamp(t / 46)));
  const cy = lerp(590, hw.y - 70, easeOut(clamp(t / 46)));
  const zoom = kf(t, [[0, 1.5], [len, 2.05]]);
  return (
    <g>
      <g transform={camT(cx, cy, zoom)}>
        <Cls t={t} time="morning" />
        <Door t={t} />
        <Hero look={COGIAO} pose={cog} rimId="rimL" shadow={0.5} />
        <g transform={`translate(${hw.x} ${hw.y - 26}) rotate(${hw.a * 0.35 - 12})`}>
          <Phone x={0} y={0} w={150} on={on * (0.85 + 0.15 * Math.sin(t * 0.9))} caller="Y TẾ" f={t} buzz={on * 0.4} />
        </g>
        {/* dead-screen slash */}
        <g transform={`translate(${hw.x} ${hw.y - 26}) rotate(-18)`} opacity={clamp((t - 64) / 8)}>
          <line x1={-52} y1={-52} x2={52} y2={52} stroke="#FF5A4A" strokeWidth={9} strokeLinecap="round" />
          <line x1={-52} y1={52} x2={52} y2={-52} stroke="#FF5A4A" strokeWidth={9} strokeLinecap="round" />
        </g>
        {on > 0.4 ? <Glow x={hw.x} y={hw.y - 40} r={110} kind="cool" o={0.28 * on} /> : null}
        <FloatLabel x={hw.x} y={hw.y - 170} t={t - 62} text="TẮT!" size={54} color="#FF8A7A" />
      </g>
    </g>
  );
};

// ---------- P3S4: "Không sử dụng điện thoại trong giờ học." — the rule flares over the dead phone ----------
export const P3S4: React.FC<ShotProps> = ({ t, len }) => {
  const base = teacherPhone(t, len);
  const cog: Pose = { ...base, ...faceAt(t, [[0, 'worried'], [30, 'shock'], [len, 'worried']]) };
  const hw = handWorld(cog, 'R');
  const rx = hw.x + 30;
  const ry = hw.y - 210;
  const o = easeOut(clamp((t - 20) / 16));
  return (
    <g>
      <g transform={camT(hw.x + 8, hw.y - 90, kf(t, [[0, 1.95], [len, 2.1]]))}>
        <Cls t={t} time="morning" />
        <Door t={t} />
        <Hero look={COGIAO} pose={cog} rimId="rimL" shadow={0.5} />
        <g transform={`translate(${hw.x} ${hw.y - 26}) rotate(${hw.a * 0.35 - 12})`}>
          <Phone x={0} y={0} w={150} on={0} caller="Y TẾ" f={t} />
        </g>
        {/* the rule, glowing into the air above the dead phone */}
        {o > 0 ? <Glow x={rx} y={ry - 30} r={300} kind="cool" o={0.4 * o} /> : null}
        <RuleLine x={rx} y={ry} text="KHÔNG SỬ DỤNG" fs={38} o={o} t={t} at={22} step={3} />
        <RuleLine x={rx} y={ry + 52} text="ĐIỆN THOẠI TRONG GIỜ HỌC" fs={38} o={o} t={t} at={34} step={3} />
        <IconTag t={t - 26} x={hw.x - 150} y={hw.y - 190} icon={IC.warn} color="#8FD3FF" r={46} />
      </g>
    </g>
  );
};

// ---------- P3S5: "Để em đưa bạn ấy đi!" Minh stands and strides to the door ----------
export const P3S5: React.FC<ShotProps> = ({ t, len }) => {
  const seated: Pose = {
    ...poseAt(t, [
      { f: 0, p: idle(CLS_MINH.x, CLS_MINH.y, CLS_MINH.s, { yaw: 0.3, look: 0.4, headTilt: 24, armL: { a: 40, b: -20 }, armR: { a: 44, b: -24 } }) },
      { f: 72, p: { headTilt: 18, armL: { a: 30, b: -16 }, armR: { a: 36, b: -20 }, yaw: 0.45 } },
      { f: 92, p: { headTilt: 6, armL: { a: 16, b: -10 }, armR: { a: 24, b: -14 }, yaw: 0.55, look: 0.6 } },
    ]),
    ...faceAt(t, [[0, 'worried'], [30, 'neutral'], [len, 'worried']]),
  };
  // the pop-up: switch to a stride once he's on his feet (~f92)
  const x = kf(t, [[92, 668], [len - 6, 1360]], easeInOut);
  const walk = walkPose(x, walkPhase(x, 668, CLS_MINH.s), CLS_MINH.y, CLS_MINH.s, {
    look: 0.55, headTilt: 3, sway: 12,
  }, 1);
  const minh: Pose = t < 92
    ? seated
    : { ...walk, ...faceAt(t, [[92, 'worried'], [len, 'worried']]), squash: settle(t - 92, 0.06, 1.2, 7) };
  const tung: Pose = {
    ...poseAt(t, [
      { f: 0, p: idle(CLS_TUNG.x, CLS_TUNG.y, CLS_TUNG.s, { yaw: -0.4, look: -0.4, headTilt: 8 }) },
      { f: 60, p: { yaw: -0.55, look: -0.6, headTilt: 12, armR: { a: 40, b: -26 } } },
      { f: len, p: { yaw: -0.6, look: -0.7, headTilt: 14, armR: { a: 46, b: -30 } } },
    ]),
    ...faceAt(t, [[0, 'worried'], [len, 'worried']]),
  };
  return (
    <g>
      <g transform={camT(kf(t, [[0, 800], [len * 0.55, 1080], [len, 1230]]), kf(t, [[0, 600], [len, 615]]), kf(t, [[0, 1.12], [len, 1.22]]))}>
        <Cls t={t} time="morning" />
        <Door t={t} />
        <Hero look={CHI} pose={chiSlump(t, len)} rimId="rimR" shadow={0.4} />
        <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.4} />
        <Hero look={COGIAO} pose={idle(CLS_PODIUM.x, CLS_PODIUM.y, CLS_PODIUM.s, { yaw: -0.2, look: -0.5, headTilt: 4, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) })} rimId="rimL" shadow={0.5} />
        <DeskAt x={CLS_MINH.x} y={CLS_MINH.y + 58} s={CLS_MINH.s} />
        <DeskAt x={CLS_TUNG.x} y={CLS_TUNG.y + 58} s={CLS_TUNG.s} />
        <DeskAt x={CLS_CHI.x} y={CLS_CHI.y + 56} s={CLS_CHI.s} />
        {/* speed lines behind his stride */}
        {t > 96 ? [0, 1, 2].map((i) => (
          <line key={i} x1={minh.x - 90 - i * 26} y1={minh.y - 120 - i * 30} x2={minh.x - 140 - i * 30} y2={minh.y - 120 - i * 30}
            stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={0.5 * clamp((t - 96) / 14)} />
        )) : null}
      </g>
      <Say x={640} y={330} tx={610} ty={585} text="Để em đưa bạn ấy đi!" at={27} until={54} t={t} fs={40} maxW={560} />
    </g>
  );
};

// ---------- P3S6: "Kẹt." — he hauls the handle and the door doesn't budge ----------
export const P3S6: React.FC<ShotProps> = ({ t, len }) => {
  const sh = shake(t, 18, 9, 9);
  const jolt = t > 18 && t < 30 ? 3 * (1 - (t - 18) / 12) : 0;
  const minh: Pose = {
    ...idle(1360, 835, 1.0, {
      yaw: 0.55, look: 0.5, headTilt: 6, tilt: -4,
      armL: { a: 55, b: -35 }, armR: { a: 96, b: -30 },
      legL: { a: -18, b: 12 }, legR: { a: 16, b: 0 },
    }),
    ...faceAt(t, [[0, 'worried'], [18, 'shock'], [len, 'worried']]),
    squash: settle(t - 20, 0.05, 1.4, 6),
  };
  return (
    <g>
      <g transform={camT(1490 + sh.x, 610 + sh.y, kf(t, [[0, 1.8], [len, 1.9]]))}>
        <Cls t={t} time="morning" fg={false} />
        <Door t={t} jolt={jolt} />
        <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
        {/* both hands gripping the handle */}
        <g transform={`translate(${DOOR_HANDLE.x} ${DOOR_HANDLE.y})`}>
          <rect x={-10} y={-8} width={20} height={16} rx={5} fill="#F6EFE3" stroke={INK} strokeWidth={3} opacity={0.9} />
        </g>
        <FloatLabel x={1560} y={430} t={t - 12} text="KẸT!" size={72} color="#FF8A7A" />
        <DizzyStars x={1360} y={640} t={t - 20} rx={70} ry={30} />
      </g>
    </g>
  );
};

// ---------- P3S7: "Cánh cửa gỗ nặng trịch như bị hàn chết vào khung." — weld glow grows ----------
export const P3S7: React.FC<ShotProps> = ({ t, len }) => {
  const weld = kf(t, [[0, 0.15], [34, 1], [len, 1]]);
  const straining = poseAt(t, [
    { f: 0, p: idle(1360, 838, 1.0, { yaw: 0.55, look: 0.4, headTilt: 4, tilt: -5, armL: { a: 60, b: -38 }, armR: { a: 100, b: -32 }, legL: { a: -22, b: 14 }, legR: { a: 18, b: 0 } }) },
    { f: len * 0.5, p: { tilt: -8, headTilt: 8, armL: { a: 66, b: -42 }, armR: { a: 106, b: -36 } } },
    { f: len, p: { tilt: -6, headTilt: 5 } },
  ]);
  const minh: Pose = { ...straining, ...faceAt(t, [[0, 'worried'], [40, 'shock'], [len, 'worried']]), squash: settle(t - 36, 0.04, 1.1, 9) };
  // weld sparks around the frame
  const sparks = Array.from({ length: 10 }, (_, i) => {
    const on = t > 30 + (i % 5) * 9;
    if (!on) return null;
    const age = t - (30 + (i % 5) * 9);
    const sx = DOOR.x + rnd(21, i) * DOOR.w;
    const sy = DOOR.y + (i % 2 ? 0 : DOOR.h) + (rnd(33, i) - 0.5) * 16;
    const dx = (rnd(37, i) - 0.5) * 90;
    const dy = (rnd(41, i) - 0.5) * 60 - 20;
    return (
      <circle key={i} cx={sx + dx * age * 0.35} cy={sy + dy * age * 0.35 - age * 1.2} r={3.5}
        fill={i % 3 ? '#FFD9A0' : '#FFB15A'} opacity={clamp(1 - age / 22)} />
    );
  });
  return (
    <g>
      <g transform={camT(kf(t, [[0, 1470], [len, 1430]]), kf(t, [[0, 605], [len, 585]]), kf(t, [[0, 1.62], [len, 1.8]]))}>
        <Cls t={t} time="morning" fg={false} />
        <Door t={t} weld={weld} />
        {sparks}
        <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
        <Tag x={1420} y={300} t={t - 40} text="hàn chết vào khung" w={330} />
      </g>
    </g>
  );
};

// ---------- P3S8: "Phía trên tay nắm cửa, dòng chữ mờ hiện ra." — first rule letters ----------
export const P3S8: React.FC<ShotProps> = ({ t, len }) => {
  const minh: Pose = {
    ...idle(1360, 835, 1.0, { yaw: 0.5, look: 0.7, headTilt: 14, tilt: -3, armL: { a: 50, b: -32 }, armR: { a: 92, b: -30 } }),
    ...faceAt(t, [[0, 'worried'], [50, 'shock'], [len, 'worried']]),
  };
  const o = kf(t, [[18, 0], [40, 0.55], [len, 0.55]]);
  return (
    <g>
      <g transform={camT(kf(t, [[0, 1560], [len, 1545]]), kf(t, [[0, 470], [len, 455]]), kf(t, [[0, 1.95], [len, 2.05]]))}>
        <Cls t={t} time="morning" fg={false} />
        <Door t={t} weld={1} />
        {/* faint glowing letters above the handle */}
        <Glow x={1550} y={390} r={280} kind="cool" o={0.3 * o} />
        <RuleLine x={1550} y={382} text="TRONG GIỜ HỌC," fs={34} o={o} t={t} at={20} step={4} />
        <RuleLine x={1550} y={428} text="HỌC SINH KHÔNG ĐƯỢC" fs={30} o={o * 0.5} t={t} at={58} step={5} />
        <RuleLine x={1550} y={470} text="TỰ Ý RỜI KHỎI LỚP" fs={30} o={o * 0.5} t={t} at={72} step={5} />
        <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
      </g>
    </g>
  );
};

// ---------- P3S9: "Trong giờ học, học sinh không được tự ý rời khỏi lớp." — full rule burns on ----------
export const P3S9: React.FC<ShotProps> = ({ t, len }) => {
  const minh: Pose = {
    ...idle(1360, 835, 1.0, { yaw: 0.45, look: 0.3, headTilt: -12, tilt: -2, armL: { a: 40, b: -26 }, armR: { a: 80, b: -34 } }),
    ...faceAt(t, [[0, 'worried'], [40, 'shock'], [len, 'worried']]),
  };
  const o1 = easeOut(clamp((t - 30) / 18));
  const o2 = easeOut(clamp((t - 52) / 18));
  const o3 = easeOut(clamp((t - 74) / 18));
  const pulse = 0.75 + 0.25 * Math.sin(t * 0.22);
  return (
    <g>
      <g transform={camT(kf(t, [[0, 1470], [len, 1400]]), kf(t, [[0, 560], [len, 575]]), kf(t, [[0, 1.55], [len, 1.68]]))}>
        <Cls t={t} time="morning" />
        <Door t={t} weld={1} />
        {/* the full rule, line by line */}
        <Glow x={1550} y={420} r={340} kind="cool" o={0.45 * Math.max(o1, o3) * pulse} />
        <RuleLine x={1550} y={372} text={RULE_LINES[0]} fs={32} o={o1} t={t} hot={o1} />
        <RuleLine x={1550} y={418} text={RULE_LINES[1]} fs={32} o={o2} t={t} hot={o2} />
        <RuleLine x={1550} y={464} text={RULE_LINES[2]} fs={32} o={o3} t={t} hot={o3} />
        <Hero look={CHI} pose={chiSlump(t, len)} rimId="rimR" shadow={0.4} />
        <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={idle(CLS_TUNG.x, CLS_TUNG.y, CLS_TUNG.s, { yaw: -0.5, look: -0.6, headTilt: 10, armR: { a: 44, b: -28 }, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) })} rimId="rimL" shadow={0.4} />
        <DeskAt x={CLS_MINH.x} y={CLS_MINH.y + 58} s={CLS_MINH.s} />
        <DeskAt x={CLS_TUNG.x} y={CLS_TUNG.y + 58} s={CLS_TUNG.s} />
        <DeskAt x={CLS_CHI.x} y={CLS_CHI.y + 56} s={CLS_CHI.s} />
        <DizzyStars x={CLS_CHI.x + 30} y={CLS_CHI.y - 210} t={t} rx={80} ry={36} />
      </g>
    </g>
  );
};

// ---------- P3S10: "Thưa cô! Cô cho phép bọn em ra ngoài đi!" — Minh yells up at the teacher ----------
export const P3S10: React.FC<ShotProps> = ({ t, len }) => {
  const minh: Pose = {
    ...idle(1360, 835, 1.0, {
      yaw: -0.5, look: -0.6, headTilt: -16, tilt: 3,
      armL: { a: 30, b: -18 }, armR: { a: 132, b: -24 }, handR: 'point',
      legL: { a: -14, b: 8 }, legR: { a: 12, b: 0 },
    }),
    ...faceAt(t, [[0, 'worried'], [30, 'shock'], [len, 'worried']]),
  };
  const cog: Pose = {
    ...idle(1130, 742, 0.88, {
      yaw: -0.25, look: 0.5, headTilt: 6,
      armR: { a: lerp(20, 62, easeOut(clamp((t - 55) / 20))), b: -20 },
    }),
    ...faceAt(t, [[0, 'worried'], [50, 'neutral'], [len, 'happy']]),
  };
  return (
    <g>
      <g transform={camT(kf(t, [[0, 1140], [len, 1120]]), kf(t, [[0, 660], [len, 650]]), kf(t, [[0, 1.0], [len, 1.06]]))}>
        <Cls t={t} time="morning" />
        <Door t={t} weld={1} />
        <Hero look={CHI} pose={chiSlump(t, len)} rimId="rimR" shadow={0.4} />
        <Hero look={COGIAO} pose={cog} rimId="rimL" shadow={0.5} />
        <Hero look={TUNG} pose={idle(CLS_TUNG.x, CLS_TUNG.y, CLS_TUNG.s, { yaw: -0.6, look: -0.7, headTilt: 12, armR: { a: 48, b: -30 }, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) })} rimId="rimL" shadow={0.4} />
        <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
        <DeskAt x={CLS_MINH.x} y={CLS_MINH.y + 58} s={CLS_MINH.s} />
        <DeskAt x={CLS_TUNG.x} y={CLS_TUNG.y + 58} s={CLS_TUNG.s} />
        <DeskAt x={CLS_CHI.x} y={CLS_CHI.y + 56} s={CLS_CHI.s} />
        {/* shout marks over Minh */}
        {[0, 1].map((i) => {
          const k = (t * 0.5 + i * 20) % 40;
          return <path key={i} d={`M ${1420 + i * 60} ${560 - k} l 12 -18 l -12 -18`} fill="none" stroke="#FFE9B0" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={clamp(1 - k / 40) * 0.9} />;
        })}
      </g>
      <Say x={1330} y={300} tx={1240} ty={528} text="Thưa cô! Cô cho phép bọn em ra ngoài đi!" at={20} until={82} t={t} fs={42} maxW={640} />
    </g>
  );
};

export const p3c1Shots: ShotMap = {
  P3S1, P3S2, P3S3, P3S4, P3S5, P3S6, P3S7, P3S8, P3S9, P3S10,
};
