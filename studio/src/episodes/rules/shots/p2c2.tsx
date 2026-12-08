import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p2c2 — THE TURN. The high-five fades: fairness without humanity curdles into a
// nightmare. P2S10–P2S17.
//   S10 high-five in the canteen (warm) → S11 "công bằng tuyệt đối" wide cheer →
//   S12 the same cheer as the light drains cold + a red tint creeps in (the turn) →
//   S13 "tiết thứ tư" classroom, rule-walls shimmer ominously → S14 the gate SLAMS at
//   07:00 behind an invisible force field → S15 thầy Hùng locked OUTSIDE on the sidewalk,
//   no teacher ID → S16 "không nói chuyện riêng" — whispers condense into water balloons →
//   S17 the balloons drift and POP before reaching the listener's ear.
//
// SET INVENTORY: Canteen (S10–S12), Classroom `Cls` morning (S13, S16–S17), Gate dusk
//   (S14–S15). Props: CanteenTable, RuleWall (gate field + faint classroom shimmer),
//   WhisperBalloon, Tag, Glow, chalk-style `board` node, custom droplets/clock/cup.
// DEPTH LAYERS: bg = set sky/walls + far KIDS; mid = characters at desks/yard; fg =
//   ClsForeground silhouettes (classroom only), droplets + impact stars on top.
// BLOCKING: canteen — MINH left / TUNG right, hands meet centre; classroom — CLS_MINH /
//   CLS_TUNG / CLS_CHI desk spots, whisper pair TUNG→MINH, second pair of KIDS far row;
//   gate — field plane across the doorway x790–1130, MINH+TUNG inside-left, THAY
//   outside-right on the sidewalk pounding the membrane.
// KEYFRAME BUDGET: every shot ≥3 movers — pose keys (cheer→worried, pound loops),
//   camera pushes/pans, prop motion (gate slide, field wobble via RuleWall t,
//   balloon flight + droplets, clock pop, steam/bob).

const {
  MINH, TUNG, CHI, THAY, Kid, KIDS, Canteen, CanteenTable, Cls, ClsForeground,
  Gate, RuleWall, WhisperBalloon, Tag, camT, kf, clamp, lerp, easeOut, easeIn,
  easeInOut, backOut, shake, rnd, poseAt, faceAt, walkPose, walkPhase, idle, Actor,
  INK, PAPER,
} = K;

// ---------- shared blocking ----------
const CN_MINH = { x: 700, y: 880, s: 0.95 };
const CN_TUNG = { x: 990, y: 862, s: 0.9 };
const HF = { x: 845, y: 645 }; // where the palms meet

// classroom mouths/ears for the whisper gag (world coords, head ≈ y-190..-215)
const MOUTH_T = { x: 928, y: 632 };
const EAR_M = { x: 692, y: 620 };
const MOUTH_K1 = { x: 1405, y: 700 };
const EAR_K2 = { x: 1250, y: 690 };

// ---------- helpers ----------

/** The invisible gate field: translucent plane + shimmering RuleWall edges. */
const GateField: React.FC<{ o: number; t: number }> = ({ o, t }) => (
  <g opacity={o}>
    <polygon points="790,430 1130,430 1130,700 790,700" fill="#8FD3FF" opacity={0.10} />
    <polygon points="790,430 1130,430 1130,700 790,700" fill="none" stroke="#BFE6FF" strokeWidth={4} opacity={0.5} />
    <RuleWall x0={792} y0={436} x1={792} y1={694} o={0.9} t={t} />
    <RuleWall x0={1128} y0={436} x1={1128} y1={694} o={0.9} t={t} />
    <RuleWall x0={795} y0={440} x1={1125} y1={440} o={0.55} t={t + 40} />
  </g>
);

/** Big "07:00" digital readout that pops over the gate arch at the slam. */
const GateClock: React.FC<{ t: number; at: number; x?: number; y?: number }> = ({ t, at, x = 960, y = 250 }) => {
  const p = backOut(clamp((t - at) / 14));
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0.01, p)})`}>
      <rect x={-130} y={-56} width={260} height={112} rx={14} fill="#1A0E0E" stroke="#FF4A3D" strokeWidth={6} />
      <text x={0} y={26} textAnchor="middle" fontFamily="monospace" fontSize={58} fontWeight={700} fill="#FF4A3D">07:00</text>
      <text x={0} y={-30} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={20} fill="#FF8A7A">CỔNG ĐÓNG</text>
    </g>
  );
};

/** Water droplets flung out of a popped whisper-balloon. */
const Drops: React.FC<{ x: number; y: number; t: number; at: number; seed?: number }> = ({ x, y, t, at, seed = 7 }) => {
  const dt = t - at;
  if (dt < 0 || dt > 60) return null;
  const o = clamp(1 - dt / 60);
  return (
    <g opacity={o}>
      {Array.from({ length: 10 }, (_, i) => {
        const a = rnd(seed, i) * Math.PI * 2;
        const sp = 1.6 + rnd(seed + 3, i) * 2.6;
        const d = Math.min(dt * sp, 30 + rnd(seed + 5, i) * 60);
        const px = x + Math.cos(a) * d * (0.7 + rnd(seed + 9, i) * 0.6);
        const py = y + Math.sin(a) * d * 0.7 + dt * dt * 0.09;
        return <circle key={i} cx={px} cy={py} r={4 + rnd(seed + 11, i) * 5} fill="#BFE6FF" stroke="#8FD3FF" strokeWidth={2} />;
      })}
    </g>
  );
};

/** Takeaway coffee cup for thầy Hùng. */
const CoffeeCup: React.FC<{ x: number; y: number; rot?: number; t?: number }> = ({ x, y, rot = 0, t = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse cx={0} cy={34} rx={34} ry={8} fill="#171327" opacity={0.3} />
    <path d="M -24 -26 L 24 -26 L 19 30 L -19 30 Z" fill="#F4EEE0" stroke={INK} strokeWidth={4} />
    <path d="M -24 -10 L 24 -10 L 22 4 L -22 4 Z" fill="#B07A4A" />
    <path d="M 24 -18 q 22 2 16 18 q -5 12 -20 8" fill="none" stroke={INK} strokeWidth={5} />
    <path d={`M -6 -30 q 4 -12 0 -22 M 6 -30 q -4 -12 0 -22`} stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5 + 0.2 * Math.sin(t * 0.2)} />
  </g>
);

// ---------- P2S10: "Mình và Tùng đập tay cái bốp, cười hả hê." ----------
// Still warm canteen; palms meet centre, impact star, both laugh. Last beat: light starts to cool.
export const P2S10: React.FC<ShotProps> = ({ t, len }) => {
  const clap = clamp((t - 20) / 10); // palms meet ~0.67s in
  const hf = easeOut(clap);
  const ch = Math.exp(-Math.max(0, t - 34) / 9); // impact star decay
  const cool = easeInOut(clamp((t - len * 0.72) / (len * 0.28))); // mood sours at the tail
  const minh = poseAt(t, [
    { f: 0, p: idle(CN_MINH.x, CN_MINH.y, CN_MINH.s, { yaw: 0.45, look: 0.5, armR: { a: 20, b: -14 } }) },
    { f: 26, p: { armR: { a: lerp(20, 74, hf), b: lerp(-14, -34, hf) }, headTilt: -4 } },
    { f: len, p: { armR: { a: 74, b: -34 }, sway: 6 } },
  ]);
  const tung = poseAt(t, [
    { f: 0, p: idle(CN_TUNG.x, CN_TUNG.y, CN_TUNG.s, { facing: -1, yaw: -0.5, look: -0.6, armL: { a: 20, b: -14 } }) },
    { f: 26, p: { armL: { a: lerp(20, 74, hf), b: lerp(-14, -34, hf) }, headTilt: 4 } },
    { f: len, p: { armL: { a: 74, b: -34 } } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 930], [len, 900]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.05], [len, 1.22]]))}>
      <Canteen t={t + 30} glow={1 - cool * 0.45} />
      <CanteenTable x={560} y={920} s={0.9} />
      <CanteenTable x={1330} y={930} s={0.85} />
      <Kid x={1330} y={1010} s={0.8} look={KIDS[1]} t={t} turn={0.4} />
      <Actor look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'happy'], [len, 'happy']]) }} rimId="rimR" shadow={0.5} />
      <Actor look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'happy'], [len, 'happy']]) }} rimId="rimL" shadow={0.5} />
      {/* impact star at the palms */}
      {ch > 0.05 ? (
        <g transform={`translate(${HF.x} ${HF.y}) scale(${backOut(clamp(ch * 1.4))})`} opacity={clamp(ch * 2)}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i / 8) * Math.PI * 2 + 0.3;
            return <line key={i} x1={Math.cos(a) * 26} y1={Math.sin(a) * 26} x2={Math.cos(a) * (52 + 30 * (1 - ch))} y2={Math.sin(a) * (52 + 30 * (1 - ch))} stroke="#FFE9B0" strokeWidth={6} strokeLinecap="round" />;
          })}
          <circle r={16} fill="#FFE9B0" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      {/* laugh marks */}
      {t > 40 ? [0, 1].map((i) => (
        <g key={i} transform={`translate(${CN_MINH.x - 90 - i * 30} ${CN_MINH.y - 300 - i * 26})`} opacity={clamp(1 - (t - 40 - i * 8) / 50)}>
          <text x={0} y={0} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={46} fontWeight={700} fill={PAPER} stroke={INK} strokeWidth={6} paintOrder="stroke">ha</text>
        </g>
      )) : null}
      {/* the warmth draining: cold veil creeping in from the edges */}
      <rect x={0} y={0} width={1920} height={1080} fill="#23304E" opacity={0.22 * cool} />
      <rect x={0} y={0} width={1920} height={1080} fill="#5A1620" opacity={0.10 * cool} />
    </g>
  );
};

// ---------- P2S11: "Cuối cùng thì thế giới học đường cũng công bằng tuyệt đối." ----------
// Wide canteen: both kids cheering, rule-walls shimmering behind = "the system works".
export const P2S11: React.FC<ShotProps> = ({ t, len }) => {
  const jump = Math.abs(Math.sin(t * 0.16)) * 14;
  const minh = poseAt(t, [
    { f: 0, p: idle(CN_MINH.x, CN_MINH.y, CN_MINH.s, { yaw: 0.4, look: 0.5 }) },
    { f: len * 0.5, p: { armL: { a: 150, b: -20 }, armR: { a: 120, b: -30 }, headTilt: -8, y: CN_MINH.y - jump } },
    { f: len, p: { armL: { a: 150, b: -20 }, armR: { a: 120, b: -30 } } },
  ]);
  const tung = poseAt(t, [
    { f: 0, p: idle(CN_TUNG.x, CN_TUNG.y, CN_TUNG.s, { facing: -1, yaw: -0.5, look: -0.5 }) },
    { f: len * 0.5, p: { armL: { a: 150, b: -20 }, armR: { a: 120, b: -30 }, headTilt: 8, y: CN_TUNG.y - jump } },
    { f: len, p: { armL: { a: 150, b: -20 }, armR: { a: 120, b: -30 } } },
  ]);
  const wallO = clamp((t - 6) / 30);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 950]]), kf(t, [[0, 620], [len, 590]]), kf(t, [[0, 0.95], [len, 1.05]]))}>
      <Canteen t={t + 90} glow={1.25} />
      {/* rule-walls rising behind them — fairness made visible */}
      <g opacity={wallO * 0.5}>
        <RuleWall x0={430} y0={700} x1={430} y1={240} o={0.8} t={t} />
        <RuleWall x0={560} y0={710} x1={560} y1={230} o={0.8} t={t + 30} />
        <RuleWall x0={1330} y0={710} x1={1330} y1={240} o={0.7} t={t + 15} />
        <RuleWall x0={1470} y0={700} x1={1470} y1={250} o={0.7} t={t + 45} />
      </g>
      <CanteenTable x={560} y={920} s={0.9} />
      <CanteenTable x={1330} y={930} s={0.85} />
      <Kid x={1330} y={1010} s={0.8} look={KIDS[1]} t={t} turn={0.4} laugh={0.5} />
      <Actor look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'happy'], [len, 'happy']]) }} rimId="rimR" shadow={0.5} />
      <Actor look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'happy'], [len, 'happy']]) }} rimId="rimL" shadow={0.5} />
      {/* banner of absolute fairness */}
      <Tag x={960} y={170} t={t + 12} text="CÔNG BẰNG TUYỆT ĐỐI" w={460} />
      {/* confetti-ish sparks */}
      {Array.from({ length: 12 }, (_, i) => {
        const px = 500 + rnd(31, i) * 900;
        const ph = (t * (0.5 + rnd(37, i)) + i * 20) % 120;
        return <circle key={i} cx={px} cy={300 + ph * 4} r={3 + rnd(41, i) * 4} fill={i % 2 ? '#F2B95C' : '#8FD3FF'} opacity={clamp(1 - ph / 120) * 0.8} />;
      })}
    </g>
  );
};

// ---------- P2S12: "Nhưng sự công bằng không có tình người sớm biến thành cơn ác mộng." ----------
// THE TURN: same cheer freezes; warm light drains, cold + red creep in, smiles die.
export const P2S12: React.FC<ShotProps> = ({ t, len }) => {
  const drain = easeInOut(clamp((t - 14) / (len * 0.7))); // light drains over the shot
  const slump = easeIn(clamp((t - len * 0.42) / (len * 0.45))); // slow, heavy droop
  const minh = poseAt(t, [
    { f: 0, p: idle(CN_MINH.x, CN_MINH.y, CN_MINH.s, { yaw: 0.4, look: 0.5, armL: { a: 140, b: -22 }, armR: { a: 110, b: -28 }, headTilt: -6 }) },
    { f: len * 0.45, p: { armL: { a: lerp(140, 30, slump), b: lerp(-22, -12, slump) }, armR: { a: lerp(110, 24, slump), b: lerp(-28, -12, slump) }, headTilt: lerp(-6, 10, slump) } },
    { f: len, p: { armL: { a: 28, b: -12 }, armR: { a: 22, b: -12 }, headTilt: 12, y: CN_MINH.y + slump * 10 } },
  ]);
  const tung = poseAt(t, [
    { f: 0, p: idle(CN_TUNG.x, CN_TUNG.y, CN_TUNG.s, { facing: -1, yaw: -0.5, look: -0.5, armL: { a: 140, b: -22 }, armR: { a: 110, b: -28 }, headTilt: 6 }) },
    { f: len * 0.45, p: { armL: { a: lerp(140, 30, slump), b: lerp(-22, -12, slump) }, armR: { a: lerp(110, 24, slump), b: lerp(-28, -12, slump) }, headTilt: lerp(6, -10, slump) } },
    { f: len, p: { armL: { a: 28, b: -12 }, armR: { a: 22, b: -12 }, headTilt: -12, y: CN_TUNG.y + slump * 10 } },
  ]);
  const sh = shake(t, len * 0.5, 10, 3 * drain);
  return (
    <g transform={camT(kf(t, [[0, 930], [len, 880]]), kf(t, [[0, 620], [len, 590]]), kf(t, [[0, 1.0], [len, 1.35]]))}>
      <Canteen t={t + 150} glow={1.25 - drain * 1.1} />
      <CanteenTable x={560} y={920} s={0.9} />
      <CanteenTable x={1330} y={930} s={0.85} />
      <Kid x={1330} y={1010} s={0.8} look={KIDS[1]} t={t} turn={0.4} />
      <Actor look={MINH} pose={{ ...minh, x: minh.x + sh.x, y: minh.y + sh.y, ...faceAt(t, [[0, 'happy'], [len * 0.4, 'happy'], [len * 0.5, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Actor look={TUNG} pose={{ ...tung, x: tung.x - sh.x, y: tung.y + sh.y, ...faceAt(t, [[0, 'happy'], [len * 0.4, 'happy'], [len * 0.5, 'worried'], [len, 'worried']]) }} rimId="rimL" shadow={0.5} />
      {/* the rule-walls keep shimmering — now they read as a cage */}
      <g opacity={drain * 0.65}>
        <RuleWall x0={430} y0={700} x1={430} y1={240} o={1} t={t} />
        <RuleWall x0={560} y0={710} x1={560} y1={230} o={1} t={t + 30} />
        <RuleWall x0={1330} y0={710} x1={1330} y1={240} o={0.9} t={t + 15} />
        <RuleWall x0={1470} y0={700} x1={1470} y1={250} o={0.9} t={t + 45} />
      </g>
      {/* cold wash + creeping red vignette */}
      <rect x={0} y={0} width={1920} height={1080} fill="#1A2440" opacity={0.30 * drain} />
      <rect x={0} y={0} width={1920} height={1080} fill="#5A1020" opacity={0.20 * drain} />
      <rect x={0} y={0} width={1920} height={1080} fill="none" stroke="#8C1F2E" strokeWidth={26} opacity={0.35 * drain} />
    </g>
  );
};

// ---------- P2S13: "Đến tiết thứ tư, mọi mặt trái bắt đầu lộ rõ." ----------
// Establishing: 4th period classroom, Tag pops, faint rule-walls already inside.
export const P2S13: React.FC<ShotProps> = ({ t, len }) => {
  const wallO = clamp((t - 20) / 50);
  const minh = poseAt(t, [
    { f: 0, p: idle(K.CLS_MINH.x, K.CLS_MINH.y, K.CLS_MINH.s, { yaw: 0.4, look: 0.3 }) },
    { f: len, p: { headTilt: 3, look: 0.2 } },
  ]);
  const tung = poseAt(t, [
    { f: 0, p: idle(K.CLS_TUNG.x, K.CLS_TUNG.y, K.CLS_TUNG.s, { yaw: 0.3, look: 0.2 }) },
    { f: len * 0.6, p: { yaw: 0.55, look: 0.6, headTilt: -4 } },
    { f: len, p: { yaw: 0.5, look: 0.5 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 945]]), kf(t, [[0, 600], [len, 585]]), kf(t, [[0, 0.98], [len, 1.08]]))}>
      <Cls t={t + 500} time="morning" />
      {/* faint rule-walls inside the room — the downsides surfacing */}
      <g opacity={wallO * 0.35}>
        <RuleWall x0={1500} y0={260} x1={1500} y1={640} o={0.9} t={t} />
        <RuleWall x0={1560} y0={250} x1={1560} y1={650} o={0.9} t={t + 35} />
        <RuleWall x0={1620} y0={265} x1={1620} y1={630} o={0.8} t={t + 20} />
      </g>
      <ClsForeground t={t} />
      <Actor look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'neutral'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Actor look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'neutral'], [len * 0.6, 'neutral'], [len, 'smug']]) }} rimId="rimL" shadow={0.5} />
      <Actor look={CHI} pose={idle(K.CLS_CHI.x, K.CLS_CHI.y, K.CLS_CHI.s, { yaw: -0.3, look: -0.4, ...faceAt(t, [[0, 'neutral'], [len, 'worried']]) })} rimId="rimL" shadow={0.45} />
      <Tag x={960} y={150} t={t + 8} text="TIẾT THỨ TƯ" w={360} />
      <Tag x={1560} y={420} t={t + len * 0.55} text="MẶT TRÁI LỘ RÕ" w={300} />
    </g>
  );
};

// ---------- P2S14: "Cổng trường đóng sập bằng một lớp màn lực vô hình đúng 7 giờ 00." ----------
// Gate slams: doors slide shut, force field pops across the opening, 07:00 flashes.
export const P2S14: React.FC<ShotProps> = ({ t, len }) => {
  const slam = 34; // doors start closing
  const open = kf(t, [[0, 1], [slam, 1], [slam + 16, 0], [len, 0]], easeIn);
  const field = clamp((t - slam - 12) / 10);
  const fld = backOut(field);
  const sh = shake(t, slam + 14, 12, 9);
  return (
    <g transform={camT(kf(t, [[0, 960], [slam + 20, 960], [len, 940]]), kf(t, [[0, 560], [len, 575]]), kf(t, [[0, 1.0], [slam + 20, 1.0], [len, 1.28]]))}>
      <g transform={`translate(${sh.x} ${sh.y})`}>
        <Gate t={t} sky="dusk" alarm={field > 0.3 ? 1 : 0} open={open} />
      </g>
      <GateField o={fld} t={t} />
      <GateClock t={t} at={slam + 16} />
      {/* two students inside, frozen mid-step as the gate dies */}
      <Actor look={MINH} pose={walkPose(760, t * 0.05, 880, 0.9, { ...faceAt(t, [[0, 'neutral'], [slam + 10, 'shock'], [len, 'shock']]) }, 1)} rimId="rimR" shadow={0.5} />
      <Actor look={TUNG} pose={walkPose(1010, t * 0.05 + 1.2, 900, 0.86, { ...faceAt(t, [[0, 'neutral'], [slam + 10, 'shock'], [len, 'shock']]) }, -1)} rimId="rimL" shadow={0.5} />
      {/* "đúng 7 giờ 00" caption card */}
      <Tag x={330} y={240} t={t + slam + 24} text="ĐÚNG 7 GIỜ 00" w={330} />
      {/* red alarm wash at the slam */}
      <rect x={0} y={0} width={1920} height={1080} fill="#8C1F2E" opacity={0.12 * Math.exp(-Math.max(0, t - slam - 14) / 30)} />
    </g>
  );
};

// ---------- P2S15: "thầy Hùng chạy ra ngoài mua ly cà phê, quên đeo thẻ giáo viên, cũng bị nhốt luôn ở vỉa hè." ----------
// THAY outside on the sidewalk, coffee in hand, pounding the invisible wall; ID card missing.
export const P2S15: React.FC<ShotProps> = ({ t, len }) => {
  const runIn = easeOut(clamp(t / 34)); // he jogs in from the right
  const x = lerp(1560, 1230, runIn);
  const pound0 = 96; // ~cue "quên đeo thẻ" lands ~94f
  const pound = t > pound0 ? (Math.sin((t - pound0) * 0.55) * 0.5 + 0.5) : 0;
  const pat = clamp((t - pound0 - 30) / 14) * (1 - clamp((t - pound0 - 70) / 20)); // chest-pat beat
  // walk cycle keeps its own arms until the pounding starts; then armR pounds, armL pats chest
  const th = poseAt(t, [
    { f: 0, p: { ...walkPose(x, walkPhase(x, 1560, 0.95), 960, 0.95, { yaw: -1, look: -0.8, ...faceAt(t, [[0, 'neutral'], [pound0, 'worried'], [pound0 + 40, 'shock'], [len, 'shock']]) }, -1) } },
    { f: pound0, p: {} },
    { f: len, p: {} },
  ]);
  const armR = t > pound0
    ? { a: lerp(60, 96, pound) + Math.sin(t * 0.55) * 14, b: -34 }
    : th.armR;
  const armL = pat > 0 ? { a: lerp(20, 70, pat), b: lerp(-14, -60, pat) } : th.armL;
  const pose: Pose = { ...th, x, armR, armL };
  const wallSh = shake(t, pound0 + 20, 30, 2.5);
  return (
    <g transform={camT(kf(t, [[0, 1150], [pound0, 1120], [len, 1090]]), kf(t, [[0, 640], [len, 620]]), kf(t, [[0, 1.15], [pound0, 1.25], [len, 1.3]]))}>
      <Gate t={t + 400} sky="dusk" alarm={0.4} open={0} />
      {/* sidewalk strip he's stranded on */}
      <rect x={0} y={960} width={1920} height={120} fill="#575270" />
      <line x1={0} y1={962} x2={1920} y2={962} stroke="#6E6A80" strokeWidth={6} />
      {/* the membrane he keeps hitting — right edge of the gate field plane */}
      <g transform={`translate(${wallSh.x} ${wallSh.y})`}>
        <GateField o={0.85} t={t} />
      </g>
      {/* students inside watching him (through the field) */}
      <Actor look={MINH} pose={idle(700, 880, 0.9, { yaw: 0.6, look: 0.7, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) })} rimId="rimR" shadow={0.5} />
      <Actor look={TUNG} pose={idle(940, 890, 0.85, { yaw: 0.5, look: 0.6, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) })} rimId="rimL" shadow={0.5} />
      {/* THAY pounding on the field */}
      <Actor look={THAY} pose={pose} rimId="rimR" shadow={0.5} />
      <CoffeeCup x={x + 78} y={pose.y - 165 + Math.sin(t * 0.4) * 3} rot={-8} t={t} />
      {/* missing ID card beat */}
      {pat > 0.2 ? (
        <g transform={`translate(${x - 60} ${pose.y - 320}) scale(${backOut(pat)})`} opacity={clamp(pat * 2)}>
          <rect x={-90} y={-30} width={180} height={60} rx={10} fill={PAPER} stroke={INK} strokeWidth={5} />
          <rect x={-72} y={-18} width={34} height={36} rx={4} fill="#8A93AE" stroke={INK} strokeWidth={3} />
          <text x={10} y={10} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={24} fontWeight={700} fill="#B4543F">THẺ GV?</text>
        </g>
      ) : null}
      <Tag x={330} y={220} t={t + pound0 - 10} text="QUÊN THẺ GIÁO VIÊN" w={340} />
      {/* pound impact ripples on the field */}
      {t > pound0 ? [0, 1].map((i) => {
        const pt = (t - pound0 - i * 18) % 36;
        if (pt < 0 || pt > 20) return null;
        return <circle key={i} cx={1128} cy={640} r={20 + pt * 5} fill="none" stroke="#BFE6FF" strokeWidth={4} opacity={clamp(1 - pt / 20) * 0.7} />;
      }) : null}
    </g>
  );
};

// ---------- P2S16: "Trong lớp, nội quy không nói chuyện riêng," ----------
// Classroom: the rule is chalked on the board; Tùng leans to Minh whispering,
// a second pair of kids does it too. A water-balloon is already condensing.
const RuleChalk: React.FC = () => (
  <g>
    <text x={740} y={300} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={46} fontWeight={700} fill="#F4EEE0">KHÔNG NÓI CHUYỆN RIÊNG</text>
    <line x1={560} y1={330} x2={920} y2={330} stroke="#F4EEE0" strokeWidth={4} opacity={0.7} />
    <text x={740} y={380} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={30} fill="#F2B95C">→ tiếng thì thầm = bóng nước</text>
  </g>
);

export const P2S16: React.FC<ShotProps> = ({ t, len }) => {
  const whisper = easeOut(clamp((t - 30) / 30)); // Tùng leans in
  const tung = poseAt(t, [
    { f: 0, p: idle(K.CLS_TUNG.x, K.CLS_TUNG.y, K.CLS_TUNG.s, { yaw: 0.3, look: 0.3 }) },
    { f: len * 0.6, p: { yaw: lerp(0.3, 0.85, whisper), look: lerp(0.3, 0.9, whisper), headTilt: 8, armR: { a: lerp(10, 62, whisper), b: -30 }, x: K.CLS_TUNG.x - whisper * 30 } },
    { f: len, p: {} },
  ]);
  const minh = poseAt(t, [
    { f: 0, p: idle(K.CLS_MINH.x, K.CLS_MINH.y, K.CLS_MINH.s, { yaw: 0.4, look: 0.4 }) },
    { f: len * 0.6, p: { look: 0.75, yaw: 0.55, ...faceAt(t, [[0, 'neutral'], [len * 0.7, 'worried']]) } },
    { f: len, p: {} },
  ]);
  const balloonO = clamp((t - len * 0.72) / 18); // first drop condenses at the tail
  return (
    <g transform={camT(kf(t, [[0, 830], [len, 810]]), kf(t, [[0, 660], [len, 645]]), kf(t, [[0, 1.25], [len, 1.38]]))}>
      <Cls t={t + 700} time="morning" board={<RuleChalk />} />
      <ClsForeground t={t} />
      <Actor look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
      <Actor look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'neutral'], [len, 'smug']]) }} rimId="rimL" shadow={0.5} />
      <Actor look={CHI} pose={idle(K.CLS_CHI.x, K.CLS_CHI.y, K.CLS_CHI.s, { yaw: -0.3, look: -0.5, headTilt: 6, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) })} rimId="rimL" shadow={0.45} />
      {/* second whisper pair, far row */}
      <Kid x={1330} y={880} s={0.85} look={KIDS[2]} t={t} turn={0.5} />
      <Kid x={1480} y={900} s={0.8} look={KIDS[4]} t={t} turn={0.5} />
      {/* whisper-balloon condensing at Tùng's mouth */}
      {balloonO > 0 ? (
        <WhisperBalloon x={MOUTH_T.x} y={MOUTH_T.y - 20} s={0.55 + balloonO * 0.3} pop={0} t={t} text="…" />
      ) : null}
      {/* tiny one between the far-row kids too */}
      <WhisperBalloon x={1405} y={655} s={0.4} pop={0} t={t + 20} />
    </g>
  );
};

// ---------- P2S17: "biến mọi tiếng thị thầm thành những quả bóng nước vỡ tan tành trước khi kịp chạm tới tay người nghe." ----------
// Balloons drift mouth→ear and POP into droplets mid-flight; Minh flinches, Tùng keeps whispering.
export const P2S17: React.FC<ShotProps> = ({ t, len }) => {
  // Balloon A: Tùng → Minh ear. Flight u in [0,1]; pop at u≈0.72.
  const flyA = clamp((t - 8) / 52);
  const popA = flyA >= 0.72 ? flyA : 0;
  const pxA = lerp(MOUTH_T.x, EAR_M.x, easeInOut(flyA));
  const pyA = lerp(MOUTH_T.y, EAR_M.y, easeInOut(flyA)) - Math.sin(flyA * Math.PI) * 46;
  const popAtA = 8 + 52 * 0.72;
  const popT = t - popAtA;
  const popP = popT > 0 ? clamp(popT / 8) : 0;
  // Balloon B: retry, shorter fuse — pops at u≈0.55.
  const flyB = clamp((t - 66) / 44);
  const popAtB = 66 + 44 * 0.55;
  const pxB = lerp(MOUTH_T.x + 10, EAR_M.x + 16, easeInOut(flyB));
  const pyB = lerp(MOUTH_T.y - 14, EAR_M.y - 10, easeInOut(flyB)) - Math.sin(flyB * Math.PI) * 60;
  const popTB = t - popAtB;
  const popPB = popTB > 0 ? clamp(popTB / 8) : 0;
  // far-row balloon C
  const flyC = clamp((t - 30) / 60);
  const popAtC = 30 + 60 * 0.6;
  const pxC = lerp(MOUTH_K1.x, EAR_K2.x, easeInOut(flyC));
  const pyC = lerp(MOUTH_K1.y, EAR_K2.y, easeInOut(flyC)) - Math.sin(flyC * Math.PI) * 30;
  const popTC = t - popAtC;
  const popPC = popTC > 0 ? clamp(popTC / 8) : 0;

  const minh = poseAt(t, [
    { f: 0, p: idle(K.CLS_MINH.x, K.CLS_MINH.y, K.CLS_MINH.s, { yaw: 0.4, look: 0.4 }) },
    { f: popAtA, p: { yaw: 0.6, look: 0.8 } },
    { f: popAtA + 10, p: { armL: { a: 95, b: -40 }, headTilt: -10 } }, // claps hand to ear
    { f: popAtB + 6, p: { armL: { a: 60, b: -25 }, headTilt: 4 } },
    { f: len, p: { ...faceAt(t, [[0, 'neutral'], [popAtA, 'shock'], [popAtA + 30, 'worried'], [len, 'worried']]) } },
  ]);
  const tung = poseAt(t, [
    { f: 0, p: idle(K.CLS_TUNG.x, K.CLS_TUNG.y, K.CLS_TUNG.s, { yaw: 0.85, look: 0.9, headTilt: 8, armR: { a: 62, b: -30 } }) },
    { f: len, p: { headTilt: 8 } },
  ]);
  const shA = shake(t, popAtA, 8, 4);
  const shB = shake(t, popAtB, 8, 3);
  return (
    <g transform={camT(kf(t, [[0, 830], [len, 800]]), kf(t, [[0, 660], [len, 635]]), kf(t, [[0, 1.25], [len, 1.42]]))}>
      <Cls t={t + 900} time="morning" board={<RuleChalk />} />
      <ClsForeground t={t} />
      <Actor look={MINH} pose={{ ...minh, x: minh.x + shA.x + shB.x * 0.5, y: minh.y + shA.y, ...faceAt(t, [[0, 'neutral'], [popAtA, 'shock'], [popAtA + 30, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Actor look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'smug'], [len, 'smug']]) }} rimId="rimL" shadow={0.5} />
      <Actor look={CHI} pose={idle(K.CLS_CHI.x, K.CLS_CHI.y, K.CLS_CHI.s, { yaw: -0.3, look: -0.5, armR: { a: 80, b: -45 }, ...faceAt(t, [[0, 'shock'], [len, 'worried']]) })} rimId="rimL" shadow={0.45} />
      <Kid x={1330} y={880} s={0.85} look={KIDS[2]} t={t} turn={0.6} />
      <Kid x={1480} y={900} s={0.8} look={KIDS[4]} t={t} turn={0.6} />
      {/* balloon A in flight, then burst */}
      {flyA < 1 ? <WhisperBalloon x={pxA} y={pyA} s={0.85} pop={popP} t={t} /> : null}
      {popP > 0 ? <Drops x={pxA} y={pyA} t={t} at={popAtA + 4} seed={7} /> : null}
      {/* balloon B */}
      {flyB > 0 && flyB < 1 ? <WhisperBalloon x={pxB} y={pyB} s={0.75} pop={popPB} t={t} /> : null}
      {popPB > 0 ? <Drops x={pxB} y={pyB} t={t} at={popAtB + 4} seed={19} /> : null}
      {/* far-row balloon C */}
      {flyC > 0 && flyC < 1 ? <WhisperBalloon x={pxC} y={pyC} s={0.55} pop={popPC} t={t} /> : null}
      {popPC > 0 ? <Drops x={pxC} y={pyC} t={t} at={popAtC + 4} seed={33} /> : null}
      <Tag x={960} y={140} t={t + popAtA + 10} text="VỠ TAN TRƯỚC KHI TỚI TAI" w={520} />
    </g>
  );
};

export const p2c2Shots: ShotMap = {
  P2S10, P2S11, P2S12, P2S13, P2S14, P2S15, P2S16, P2S17,
};
