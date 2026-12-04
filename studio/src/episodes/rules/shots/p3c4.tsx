import React from 'react';
import { ShotMap, ShotProps, Pose, basePose } from '../../../engine';
import * as K from './common';

// Scene p3c4 — the scan and the rule: Minh's eyes sweep the empty hallway (extinguisher → trash →
// the red call-point), the memory of the handbook's last rule, the tiny warning strip under the
// glass, and the doubt: "would the system swat his hand away?" P3S30–P3S38, all Hallway.
//
// DESIGN NOTE
// Set inventory: Hallway (far wall + classroom door, notice boards, lockers, built-in EXIT sign),
// story clock re-drawn at (960,352) = 8:40, FireAlarm call-point on the far wall at (990,512) —
// SAME spot p3c3 planted it (no pop-in), extinguisher on the left wall at (596,648), trash bin at
// (1290,792), HallForeground plant at screen-left.
// Depth layers: bg = Hallway walls/windows/light shafts; mid = characters + wall props; fg =
// HallForeground + breath puffs/dust.
// Blocking (unchanged from p3c3): Minh centre-left at (880,840) still piggyback-carrying Chi,
// Tùng centre-right at (1150,825). Feet line ≈ y 985. The trio stays in frame even in the tight
// prop shots — their heads peek over the bottom edge, keeping the POV grounded.
// Keyframe budget: every shot ≥3 independent movers — camera pans/pushes, pose/look keys,
// prop pops, glow pulses, particles.
// Geography of the sweep (motivated): extinguisher far-left (596) → trash far-right (1290)
// → eyes SNAP BACK to the alarm dead-centre (990). P3S31 pans right past the alarm (audience sees
// it before Minh does), P3S32 swings back onto it.

const {
  Hallway, HallClock, HallForeground, FireAlarm, Tag, Glow, DrawOn, Dust, camT, kf, clamp,
  easeOut, easeInOut, backOut, spring, poseAt, faceAt, idle,
  MINH, TUNG, CHI, INK, PAPER,
} = K;

const FEET = 985;
const MX = { x: 880, y: FEET - 145, s: 1.0 };
const TX = { x: 1150, y: FEET - 160, s: 0.94 };
const ALARM = { x: 990, y: 512 };
const EX = { x: 596, y: 648 };
const TR = { x: 1290, y: 792 };

// ---------- carried Chi (same piggyback rig as p3c3) ----------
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

const CARRY_ARMS = { armL: { a: -72, b: -42 }, armR: { a: -66, b: -38 } } as const;

// ---------- wall props (same drawings as p3c3) ----------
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

// ---------- shared hallway dressing (identical to p3c3) ----------
const HW: React.FC<{ t: number; children?: React.ReactNode; clockR?: number }> = ({ t, children, clockR = 36 }) => (
  <g>
    <Hallway t={t} glow={0.85} clock={false} door="shut" />
    <HallClock x={960} y={352} r={clockR} hh={8} mm={40} />
    <FireAlarm x={ALARM.x} y={ALARM.y} s={1.05} t={t} />
    <Extinguisher x={EX.x} y={EX.y} s={0.95} />
    <TrashBin x={TR.x} y={TR.y} s={0.9} />
    {children}
    <HallForeground t={t} />
  </g>
);

const trio = (t: number, extraT = 0) => Math.sin(t * 0.11 + extraT) * 2;

// winded breath puffs drifting off the carrier
const BreathPuffs: React.FC<{ t: number; x: number; y: number; rate?: number }> = ({ t, x, y, rate = 0.55 }) => (
  <g>
    {[0, 1].map((i) => {
      const bt = (t * rate + i * 26) % 52;
      return <circle key={i} cx={x + 90 + bt * 1.7} cy={y - 190 - bt * 0.7} r={7 + bt * 0.28} fill="#FFFFFF" opacity={clamp(1 - bt / 52) * 0.4} />;
    })}
  </g>
);

// dashed highlight ring that pops on a prop, then breathes
const Ring: React.FC<{ x: number; y: number; r: number; t: number; at: number; color?: string }> = ({ x, y, r, t, at, color = '#FFE9B0' }) => {
  const k = spring(t - at, { damping: 12, stiffness: 140 });
  if (k <= 0.01) return null;
  const rr = r * (0.7 + 0.3 * k) + Math.sin(t * 0.2) * 3;
  return (
    <circle cx={x} cy={y} r={rr} fill="none" stroke={color} strokeWidth={5}
      strokeDasharray="16 12" opacity={k * 0.9} transform={`rotate(${t * 0.8} ${x} ${y})`} />
  );
};

// screen-space reveal caption (drawn AFTER the camT group — cinematic title beat)
const Reveal: React.FC<{ t: number; at: number; text: string; y?: number; fs?: number; color?: string }> = ({ t, at, text, y = 150, fs = 52, color = '#F6EFDF' }) => {
  const k = spring(t - at, { damping: 13, stiffness: 160 });
  if (k <= 0.01) return null;
  const o = clamp(k * 1.4);
  return (
    <g transform={`translate(960 ${y}) scale(${k})`} opacity={o}>
      <text textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={fs} fontWeight={700} fill={color}
        stroke={INK} strokeWidth={fs * 0.14} paintOrder="stroke">{text}</text>
    </g>
  );
};

// ---------- P3S30 (76f): "Mắt mình quét dọc hành lang vắng tanh." — the sweep ----------
// Wide shot; camera pans right with his gaze (motivated by the scan), his eyes run
// left→right across the hall then settle toward the alarm side.
export const P3S30: React.FC<ShotProps> = ({ t, len }) => {
  const mx = poseAt(t, [
    { f: 0, p: idle(MX.x, MX.y, MX.s, { yaw: 0.4, look: -0.35, headTilt: 2, ...CARRY_ARMS, armR: { a: -66, b: -38 } }) },
    { f: 20, p: { look: 0.3, headTilt: 6 }, ease: easeInOut },
    { f: 46, p: { look: 0.9, headTilt: 10, yaw: 0.55 }, ease: easeInOut },
    { f: len - 10, p: { look: 0.7, headTilt: 7 } },
  ]);
  const tu = poseAt(t, [
    { f: 0, p: idle(TX.x, TX.y, TX.s, { yaw: -0.55, look: -0.8, headTilt: 8 }) },
    { f: len * 0.5, p: { look: -0.95, headTilt: 12 } },
    { f: len, p: {} },
  ]);
  const chi = chiPose(mx, 30 + Math.sin(t * 0.11) * 3, 12 + Math.sin(t * 0.07) * 1.5, trio(t, 1));
  return (
    <g transform={camT(kf(t, [[0, 850], [len, 1180]]), kf(t, [[0, 645], [len, 612]]), kf(t, [[0, 0.92], [len, 1.02]]))}>
      <HW t={t}>
        <K.Actor look={CHI} pose={chi} shadow={0} />
        <K.Hero look={TUNG} pose={{ ...tu, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimL" shadow={0.4} />
        <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'worried'], [len * 0.6, 'neutral'], [len, 'worried']]) }} rimId="rimR" shadow={0.55} />
        <BreathPuffs t={t} x={MX.x} y={MX.y} />
      </HW>
      <Dust t={t} seed={31} x0={300} y0={220} w={1300} h={680} n={26} o={0.32} />
    </g>
  );
};

// ---------- P3S31 (75f): "bình cú hỏa … thùng rác." — the two false leads ----------
// Insert sweep: hold on the extinguisher, then a motivated pan right that slides PAST
// the alarm (audience clocks it) and lands on the trash bin.
export const P3S31: React.FC<ShotProps> = ({ t, len }) => {
  const exK = spring(t - 5, { damping: 12, stiffness: 110 });
  const trK = spring(t - 47, { damping: 12, stiffness: 110 });
  const cx = kf(t, [[0, EX.x], [42, 700], [len, TR.x]]);
  const cy = kf(t, [[0, 615], [42, 655], [len, 762]]);
  const zoom = kf(t, [[0, 1.9], [42, 1.75], [len, 1.65]]);
  return (
    <g transform={camT(cx, cy, zoom)}>
      <Hallway t={t} glow={0.85} clock={false} door="shut" />
      {/* the extinguisher pops into focus, then holds while we travel */}
      <g transform={`translate(${EX.x} ${EX.y}) scale(${0.95 * (0.4 + 0.6 * exK)})`} opacity={clamp(exK * 2)}>
        <Extinguisher x={0} y={0} s={1} />
      </g>
      <Ring x={EX.x} y={EX.y - 70} r={105} t={t} at={10} />
      <Tag x={EX.x + 30} y={EX.y - 185} t={t - 16} text="BÌNH CỨU HỎA" w={380} />
      {/* trash bin waits off-frame right, pops as the pan lands */}
      <g transform={`translate(${TR.x} ${TR.y}) scale(${0.9 * (0.4 + 0.6 * trK)})`} opacity={clamp(trK * 2)}>
        <TrashBin x={0} y={0} s={1} />
      </g>
      <Ring x={TR.x} y={TR.y - 62} r={95} t={t} at={52} />
      <Tag x={TR.x - 10} y={TR.y - 175} t={t - 58} text="THÙNG RÁC" w={300} />
      {/* the alarm slides through the middle of the pan — planted, unremarked */}
      <Glow x={ALARM.x} y={ALARM.y - 30} r={150} kind="red" o={0.1} />
      <Dust t={t} seed={32} x0={200} y0={240} w={1500} h={660} n={22} o={0.28} />
    </g>
  );
};

// ---------- P3S32 (96f): "ánh mắt cậu dừng lại ở chiếc hộp kính đỏ" — the snap ----------
// Whip-pan back left onto the red box; it blooms red as his gaze lands (cue at f≈13).
export const P3S32: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 1240], [16, 1100], [len, ALARM.x]]);
  const cy = kf(t, [[0, 745], [16, 645], [len, 540]]);
  const zoom = kf(t, [[0, 1.7], [16, 2.0], [len, 2.35]]);
  const land = t > 13 ? clamp((t - 13) / 8) : 0;
  const pulse = land > 0 ? 0.3 + Math.sin((t - 13) * 0.45) * 0.12 : 0;
  const mx = idle(MX.x - 60, MX.y + 40, MX.s * 0.72, { yaw: 0.5, look: 0.95, headTilt: -4 });
  const chi = chiPose(mx, 26, 10, trio(t, 2));
  return (
    <g transform={camT(cx, cy, zoom)}>
      <Hallway t={t} glow={0.85} clock={false} door="shut" />
      <FireAlarm x={ALARM.x} y={ALARM.y} s={1.05} t={t} />
      {/* heads of the trio peek over the bottom edge — his POV has a body */}
      <K.Actor look={CHI} pose={chi} shadow={0} />
      <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.4} />
      <Glow x={ALARM.x} y={ALARM.y - 20} r={230} kind="red" o={pulse} />
      <Ring x={ALARM.x} y={ALARM.y - 20} r={150} t={t} at={15} color="#FF8A7A" />
      <SparkleK x={ALARM.x + 58} y={ALARM.y - 62} t={t - 30} />
    </g>
  );
};

const SparkleK: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  if (t <= 0 || t > 18) return null;
  const k = Math.sin((t / 18) * Math.PI);
  return <path transform={`translate(${x} ${y}) scale(${k * s}) rotate(${t * 6})`} d="M 0 -34 Q 5 -5 34 0 Q 5 5 0 34 Q -5 5 -34 0 Q -5 -5 0 -34 Z" fill="#FFD9A0" />;
};

// ---------- P3S33 (67f): "Chuông báo cháy khẩn cấp." — the reveal ----------
// Tight hold on the call-point; red breathes, a shockwave ring pops, caption lands.
export const P3S33: React.FC<ShotProps> = ({ t, len }) => {
  const zoom = kf(t, [[0, 2.45], [len, 2.62]]);
  const mx = idle(MX.x - 40, MX.y + 30, MX.s * 0.7, { yaw: 0.5, look: 0.95, headTilt: -6 });
  const chi = chiPose(mx, 24, 9, trio(t, 3));
  const tu = idle(TX.x - 120, TX.y + 60, TX.s * 0.7, { yaw: -0.5, look: -0.7, headTilt: 8 });
  return (
    <>
    <g transform={camT(ALARM.x, 535, zoom)}>
      <Hallway t={t} glow={0.85} clock={false} door="shut" />
      <FireAlarm x={ALARM.x} y={ALARM.y} s={1.05} t={t} />
      <K.Actor look={CHI} pose={chi} shadow={0} />
      <K.Hero look={TUNG} pose={{ ...tu, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimL" shadow={0.35} />
      <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'shock'], [14, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.4} />
      <Glow x={ALARM.x} y={ALARM.y - 20} r={240} kind="red" o={0.34 + Math.sin(t * 0.35) * 0.1} />
      {/* shockwave ring as the name lands (cue ≈ f37) */}
      <circle cx={ALARM.x} cy={ALARM.y - 20} r={kf(t, [[36, 60], [58, 190]])} fill="none" stroke="#FF8A7A"
        strokeWidth={6} opacity={t > 36 ? clamp(1 - (t - 36) / 26) * 0.8 : 0} />
      <Dust t={t} seed={33} x0={500} y0={260} w={1000} h={560} n={20} o={0.3} />
    </g>
    <Reveal t={t} at={38} text="CHUÔNG BÁO CHÁY KHẨN CẤP" y={132} fs={46} color="#FF9A8A" />
    </>
  );
};

// ---------- P3S34 (135f): "sực nhớ đến điều luật cuối cùng trong sổ tay … thầy Hùng đọc" ----------
// Flashback: hallway dims under a veil, the handbook card springs in, last rule highlights.
export const P3S34: React.FC<ShotProps> = ({ t, len }) => {
  const veil = kf(t, [[6, 0], [30, 0.55]]);
  const cardK = spring(t - 12, { damping: 12, stiffness: 110 });
  const ruleLines = [
    'TRUNG THỰC TRONG THI CỬ',
    'KHÔNG ĂN QUẢ VẶT',
    'GIỮ GÌN VỆ SINH CHUNG',
    'CẤM BẮT NẠT',
  ];
  const hiK = clamp((t - 78) / 14);
  const mx = idle(MX.x, MX.y, MX.s, { yaw: 0.45, look: 0.6, ...CARRY_ARMS });
  const chi = chiPose(mx, 28, 11, trio(t, 4));
  const tu = idle(TX.x, TX.y, TX.s, { yaw: -0.55, look: -0.75 });
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 985]]), kf(t, [[0, 560], [len, 548]]), kf(t, [[0, 1.0], [len, 1.07]]))}>
      <HW t={t} clockR={30}>
        <K.Actor look={CHI} pose={chi} shadow={0} />
        <K.Hero look={TUNG} pose={{ ...tu, ...faceAt(t, [[0, 'worried'], [len, 'tired']]) }} rimId="rimL" shadow={0.4} />
        <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'worried'], [len, 'tired']]) }} rimId="rimR" shadow={0.55} />
        {/* memory veil */}
        <rect x={-200} y={-200} width={2400} height={1500} fill="#0E0A1C" opacity={veil} />
        {/* the handbook */}
        <g transform={`translate(960 548) rotate(-1.6) scale(${0.6 + 0.4 * cardK})`} opacity={clamp(cardK * 1.6)}>
          <rect x={-400} y={-235} width={800} height={470} rx={16} fill={PAPER} stroke={INK} strokeWidth={6} />
          <rect x={-400} y={-235} width={800} height={64} rx={16} fill="#B4543F" />
          <rect x={-400} y={-190} width={800} height={19} fill="#B4543F" />
          <text x={0} y={-192} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={36} fontWeight={700} fill={PAPER}>SỔ TAY HỌC SINH</text>
          <text x={0} y={-138} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={21} fill="#7A6A55">ĐIỀU CUỐI CÙNG · THẦY HÙNG ĐỌC SÁNG NAY</text>
          {ruleLines.map((r, i) => {
            const at = 34 + i * 9;
            const k = clamp((t - at) / 10);
            return (
              <g key={i} opacity={k} transform={`translate(0 ${-80 + i * 52}) scale(${0.8 + 0.2 * k})`}>
                <circle cx={-330} cy={0} r={8} fill="#3E7A4E" opacity={k} />
                <text x={-300} y={9} fontFamily="'Segoe Print',cursive" fontSize={30} fill={INK}>{r}</text>
              </g>
            );
          })}
          {/* the last rule — highlighted */}
          <g opacity={clamp(hiK * 1.5)} transform={`translate(0 152) scale(${0.85 + 0.15 * clamp(hiK)})`}>
            <rect x={-368} y={-34} width={736} height={64} rx={10} fill="#F2D98C" stroke="#B4543F" strokeWidth={4} />
            <text x={0} y={10} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={29} fontWeight={700} fill="#8A3A28">
              …KHI CÓ BÁO ĐỘNG KHẨN CẤP…
            </text>
          </g>
          <DrawOn d="M -360 196 L 360 196" t={t - 88} dur={16} color="#B4543F" width={5} />
        </g>
      </HW>
    </g>
  );
};

// ---------- P3S35 (159f): the rule itself, word-group by word-group ----------
// Push into the card; the two clauses land on their cues, then the exit arrow draws on.
export const P3S35: React.FC<ShotProps> = ({ t, len }) => {
  const veil = 0.55;
  const cardK = 1;
  const l1 = clamp((t - 16) / 12);   // cue1 "Khi có tín hiệu báo động khẩn cấp," f≈16–61
  const l2 = clamp((t - 63) / 12);   // cue2 "toàn bộ giáo viên…" f≈63–159
  const arrowK = clamp((t - 108) / 16);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 975]]), kf(t, [[0, 548], [len, 540]]), kf(t, [[0, 1.28], [len, 1.42]]))}>
      <Hallway t={t} glow={0.85} clock={false} door="shut" />
      <rect x={-200} y={-200} width={2400} height={1500} fill="#0E0A1C" opacity={veil} />
      {/* same handbook, zoomed — now the rule is the picture */}
      <g transform={`translate(960 545) rotate(-1.2) scale(${cardK})`}>
        <rect x={-430} y={-215} width={860} height={430} rx={16} fill={PAPER} stroke={INK} strokeWidth={6} />
        <rect x={-430} y={-215} width={860} height={52} rx={16} fill="#8A3A28" />
        <rect x={-430} y={-178} width={860} height={15} fill="#8A3A28" />
        <text x={0} y={-176} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={30} fontWeight={700} fill={PAPER}>ĐIỀU LUẬT CUỐI CÙNG</text>
        {/* clause 1 */}
        <g opacity={clamp(l1 * 1.5)} transform={`translate(0 -80) scale(${0.85 + 0.15 * l1})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={36} fontWeight={700} fill={INK}>
            Khi có tín hiệu báo động khẩn cấp,
          </text>
        </g>
        {/* clause 2 — the obligation */}
        <g opacity={clamp(l2 * 1.5)}>
          <text x={0} y={30} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={30} fill="#8A3A28" opacity={clamp(l2 * 1.5)}>
            toàn bộ giáo viên và học sinh
          </text>
          <text x={0} y={72} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={30} fontWeight={700} fill={INK} opacity={clamp((l2 - 0.35) * 1.6)}>
            phải lập tức chạy thoát hiểm ra sân trường.
          </text>
        </g>
        {/* the way out */}
        <g opacity={arrowK}>
          <DrawOn d="M -300 158 Q 0 178 300 158" t={t - 110} dur={18} color="#3E7A4E" width={6} />
          <path d="M 292 152 L 312 158 L 292 166 Z" fill="#3E7A4E" opacity={clamp((arrowK - 0.7) * 3)} />
          <text x={0} y={196} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={30} fontWeight={700} fill="#3E7A4E" opacity={clamp((arrowK - 0.5) * 2)}>
            → SÂN TRƯỜNG
          </text>
        </g>
      </g>
      <Dust t={t} seed={34} x0={400} y0={240} w={1100} h={560} n={20} o={0.25} />
    </g>
  );
};

// ---------- P3S36 (109f): "ngay bên dưới hộp kính cũng có một dòng cảnh báo nhỏ" ----------
// Hard cut back to reality: tight on the alarm's warning strip, magnifier pops (cue ≈ f33).
export const P3S36: React.FC<ShotProps> = ({ t, len }) => {
  const zoom = kf(t, [[0, 2.5], [len, 2.66]]);
  const mx = idle(MX.x - 30, MX.y + 45, MX.s * 0.62, { yaw: 0.5, look: 0.95, headTilt: -8 });
  const chi = chiPose(mx, 30, 12, trio(t, 5));
  const tu = idle(TX.x - 110, TX.y + 70, TX.s * 0.6, { yaw: -0.5, look: -0.8 });
  const mag = spring(t - 34, { damping: 12, stiffness: 130 });
  return (
    <g transform={camT(ALARM.x, 612, zoom)}>
      <Hallway t={t} glow={0.85} clock={false} door="shut" />
      <FireAlarm x={ALARM.x} y={ALARM.y} s={1.05} t={t} />
      {/* trio heads along the bottom — they're watching too */}
      <K.Actor look={CHI} pose={chi} shadow={0} />
      <K.Hero look={TUNG} pose={{ ...tu, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimL" shadow={0.3} />
      <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'neutral'], [len, 'worried']]) }} rimId="rimR" shadow={0.35} />
      {/* magnifier on the tiny strip */}
      {mag > 0.01 ? (
        <g opacity={mag}>
          <circle cx={ALARM.x} cy={618} r={86} fill="none" stroke="#FFE9B0" strokeWidth={5}
            strokeDasharray="14 10" transform={`rotate(${-t * 1.2} ${ALARM.x} 618)`} />
          <line x1={ALARM.x + 60} y1={690} x2={ALARM.x + 96} y2={726} stroke="#FFE9B0" strokeWidth={7} strokeLinecap="round" />
          <Glow x={ALARM.x} y={618} r={170} kind="red" o={0.16 + Math.sin(t * 0.3) * 0.05} />
        </g>
      ) : null}
      <Dust t={t} seed={35} x0={700} y0={300} w={900} h={480} n={18} o={0.26} />
    </g>
  );
};

// ---------- P3S37 (112f): "Nghiêm cấm tự ý bấm chuông báo động khi không có sự cố." ----------
// Same tight frame; the warning is read aloud — a paper callout card slides in screen-space
// with a pointer to the strip.
export const P3S37: React.FC<ShotProps> = ({ t, len }) => {
  const zoom = kf(t, [[0, 2.62], [len, 2.72]]);
  const mx = idle(MX.x - 30, MX.y + 45, MX.s * 0.62, { yaw: 0.5, look: 0.95, headTilt: -8 });
  const chi = chiPose(mx, 30, 12, trio(t, 6));
  const cardK = spring(t - 24, { damping: 12, stiffness: 130 });
  const ptrK = clamp((t - 42) / 12);
  return (
    <>
      <g transform={camT(ALARM.x, 616, zoom)}>
        <Hallway t={t} glow={0.85} clock={false} door="shut" />
        <FireAlarm x={ALARM.x} y={ALARM.y} s={1.05} t={t} />
        <K.Actor look={CHI} pose={chi} shadow={0} />
        <K.Hero look={TUNG} pose={{ ...idle(TX.x - 110, TX.y + 70, TX.s * 0.6, { yaw: -0.5, look: -0.8 }), ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimL" shadow={0.3} />
        <K.Hero look={MINH} pose={{ ...mx, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.35} />
        <Glow x={ALARM.x} y={618} r={180} kind="red" o={0.18 + Math.sin(t * 0.32) * 0.06} />
        <circle cx={ALARM.x} cy={618} r={86 + Math.sin(t * 0.2) * 4} fill="none" stroke="#FFE9B0" strokeWidth={5}
          strokeDasharray="14 10" opacity={0.85} transform={`rotate(${-t * 1.1} ${ALARM.x} 618)`} />
        <Dust t={t} seed={36} x0={700} y0={300} w={900} h={480} n={16} o={0.24} />
      </g>
      {/* the rule, magnified — screen-space callout */}
      {cardK > 0.01 ? (
        <g transform={`translate(310 300) rotate(-3) scale(${0.7 + 0.3 * cardK})`} opacity={clamp(cardK * 1.5)}>
          <rect x={-285} y={-105} width={570} height={210} rx={16} fill={PAPER} stroke={INK} strokeWidth={6} />
          <rect x={-285} y={-105} width={570} height={52} rx={16} fill="#8A3A28" />
          <rect x={-285} y={-66} width={570} height={13} fill="#8A3A28" />
          <text x={0} y={-70} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={26} fontWeight={700} fill={PAPER}>CẢNH BÁO NHỎ</text>
          {['NGHIÊM CẤM TỰ Ý BẤM', 'CHUÔNG BÁO ĐỘNG', 'KHI KHÔNG CÓ SỰ CỐ'].map((s, i) => (
            <text key={i} x={0} y={-18 + i * 42} textAnchor="middle" fontFamily="'Segoe Print',cursive"
              fontSize={i === 2 ? 30 : 32} fontWeight={i === 2 ? 700 : 400}
              fill={i === 2 ? '#B4543F' : INK}>
              {s}
            </text>
          ))}
        </g>
      ) : null}
      {/* pointer from card to the strip (strip sits at screen ≈ 960,553) */}
      {ptrK > 0 ? (
        <g opacity={ptrK}>
          <DrawOn d="M 560 340 Q 780 430 915 520" t={t - 44} dur={14} color={INK} width={6} />
          <path d="M 906 512 L 928 524 L 910 534 Z" fill={INK} opacity={clamp((ptrK - 0.6) * 2.5)} />
        </g>
      ) : null}
    </>
  );
};

// ---------- P3S38 (115f): "Nếu không có cháy thật, hệ thống có hất văng tay cậu ra không?" ----------
// Pull back to the standoff: Minh squared up to the call-point, fist half-raised, frozen on doubt.
export const P3S38: React.FC<ShotProps> = ({ t, len }) => {
  // camera: slow settle, then a last push-in for the cliffhanger
  const cx = kf(t, [[0, 1030], [len * 0.65, 1010], [len, 985]]);
  const cy = kf(t, [[0, 640], [len * 0.65, 625], [len, 605]]);
  const zoom = kf(t, [[0, 1.1], [len * 0.65, 1.12], [len, 1.3]]);
  // fist trembles — the doubt made physical
  const tremble = t > len * 0.55 ? Math.sin(t * 1.35) * 3.2 * clamp((t - len * 0.55) / 14) : 0;
  const mx = poseAt(t, [
    { f: 0, p: idle(MX.x, MX.y, MX.s, { yaw: 0.55, look: 0.75, headTilt: -4, ...CARRY_ARMS }) },
    { f: len * 0.45, p: { armR: { a: -88, b: -52 }, handR: 'open', look: 0.95, headTilt: -8 }, ease: easeOut },
    { f: len - 10, p: { look: 0.9, headTilt: -6 } },
  ]);
  const armR = { a: mx.armR.a + tremble, b: mx.armR.b };
  const mxPose = { ...mx, armR };
  const chi = chiPose(mxPose, 34 + Math.sin(t * 0.09) * 2, 14 + (t / len) * 3, trio(t, 7));
  const tu = poseAt(t, [
    { f: 0, p: idle(TX.x, TX.y + 8, TX.s, { yaw: -0.6, look: -0.85, headTilt: 10 }) },
    { f: len * 0.5, p: { y: TX.y + 14, headTilt: 14 }, ease: easeInOut },
    { f: len, p: {} },
  ]);
  const qK = clamp((t - 70) / 12);
  return (
    <g transform={camT(cx, cy, zoom)}>
      <HW t={t}>
        <K.Actor look={CHI} pose={chi} shadow={0} />
        <K.Hero look={TUNG} pose={{ ...tu, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimL" shadow={0.4} />
        <K.Hero look={MINH} pose={{ ...mxPose, ...faceAt(t, [[0, 'worried'], [len - 22, 'shock'], [len, 'shock']]) }} rimId="rimR" shadow={0.55} />
        {/* the lever he's eyeing — target reticle pulses once doubt sets in */}
        {t > 58 ? (
          <circle cx={ALARM.x + 4} cy={ALARM.y - 74} r={64 + Math.sin(t * 0.25) * 5}
            fill="none" stroke="#FFD27A" strokeWidth={5} strokeDasharray="12 9"
            opacity={0.35 + 0.3 * Math.sin(t * 0.25)} transform={`rotate(${t * 0.7} ${ALARM.x + 4} ${ALARM.y - 74})`} />
        ) : null}
        <BreathPuffs t={t} x={MX.x} y={MX.y} rate={0.5} />
      </HW>
      <Glow x={ALARM.x} y={ALARM.y - 20} r={260} kind="red" o={0.14 + Math.sin(t * 0.3) * 0.05} />
      {/* the question mark over Minh's head */}
      {qK > 0 ? (
        <text x={MX.x - 30} y={MX.y - 320 - qK * 14} textAnchor="middle" fontFamily="'Segoe Print',cursive"
          fontSize={64 * (0.6 + 0.4 * backOut(qK))} fontWeight={700} fill="#FFE9B0"
          stroke={INK} strokeWidth={7} paintOrder="stroke" opacity={qK}>?</text>
      ) : null}
      <Dust t={t} seed={37} x0={350} y0={240} w={1250} h={660} n={26} o={0.3} />
    </g>
  );
};

export const p3c4Shots: ShotMap = {
  P3S30, P3S31, P3S32, P3S33, P3S34, P3S35, P3S36, P3S37, P3S38,
};
