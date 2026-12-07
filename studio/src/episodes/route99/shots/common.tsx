import React from 'react';
import {
  ShotProps,
  ShotMap,
  Pose,
  basePose,
  poseAt,
  faceAt,
  kf,
  clamp,
  lerp,
  easeOut,
  easeIn,
  easeInOut,
  backOut,
  spring,
  settle,
  shake,
  rnd,
  camT,
  LOOKS,
  LEG_LEN,
  HEAD,
  joints,
  toWorld,
  reachAngle,
  Hero,
  walkPose,
  travel,
  life,
  Say,
  Glow,
  Dust,
  Foreground,
  Sparkle,
  Tag,
} from '../../../engine';
import { GasLot, GasStore, StockHall, LotThroughGlass, Snow, BlackTruck, GasPump, NeonOpen } from '../../../engine';

// Shared kit for "XA LỘ 99" (route99) — gas-station horror story, Vietnamese narration.
// Caleb = ex-911 dispatcher; Arthur = missing night manager; Maya/entity = the mimic;
// rainman = yellow-slicker customer; cop = police chief.
// Sets: GasLot (exterior), GasStore (interior, glass band shows outside), StockHall.

export const CALEB = LOOKS.caleb;
export const ARTHUR = LOOKS.arthur;
export const MAYA = LOOKS.maya;
export const ENTITY = LOOKS.entity;
export const RAINMAN = LOOKS.rainman;
export const COP = LOOKS.suit;

export const INK = '#0D0A14';
export const PAPER = '#F6EFDF';

export const idle = (x: number, y: number, s: number, extra: Partial<Pose> = {}): Pose => ({
  ...basePose, x, y, scale: s, ...extra,
});

/** World → screen through a camT(cx,cy,s) camera (for Say tails / labels). */
export const scr = (cx: number, cy: number, s: number, wx: number, wy: number): [number, number] => [
  960 + s * (wx - cx),
  540 + s * (wy - cy),
];

/** Approx top-of-head in world space. */
export const headTop = (pose: Pose): [number, number] => [pose.x + pose.look * 10 * pose.scale, pose.y - 236 * pose.scale];

// ---------- blocking ----------
// GasStore interior: glass band x 480-1320 y 310-660 on the back wall.
// Counter runs bottom-right; Caleb's stool is behind it around x 1250-1500, feet ~y 800.
export const COUNTER = { x0: 960, y0: 690, x1: 2320, y1: 860 };
export const CAL_SEAT = { x: 1330, y: 780, s: 0.98 };       // behind counter, facing glass (-x)
export const CAL_STAND = { x: 1150, y: 800, s: 0.95 };      // front of counter
export const ARTHUR_POS = { x: 1050, y: 800, s: 0.96 };     // at the counter, handover
export const SHELF_POS = { x: 300, y: 860, s: 0.9 };

// ---------- the rules notebook ----------
// Open leather ledger seen from a high 3/4 angle. `page` = which page is up,
// `gloss` = rules with chemically-erased-then-rewritten ink (1 & 4 on page 1).
export const RULE_TEXT = [
  '1. Giữ đèn OPEN sáng đến 2 giờ sáng.',
  '2. Ba chai nước + xu cũ: không nhìn mắt.',
  '3. Gõ cửa kho: gõ trả 2 nhịp.',
  '4. 2:17 xe tải đen ở trụ bơm 4.',
  '5. Không nghe điện thoại sau 1 giờ.',
];

export const Notebook: React.FC<{
  x: number; y: number; w?: number; rot?: number;
  page?: number; gloss?: number[]; dark?: number; t?: number;
}> = ({ x, y, w = 460, rot = -6, page = 0, gloss = [], dark = 0, t = 0 }) => {
  const h = w * 0.62;
  const lines = RULE_TEXT;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <ellipse cx={0} cy={h * 0.52} rx={w * 0.56} ry={h * 0.2} fill="#000" opacity={0.35} />
      {/* cover edge */}
      <rect x={-w / 2 - 8} y={-h / 2 - 6} width={w + 16} height={h + 12} rx={10} fill="#4A2E1C" stroke={INK} strokeWidth={5} />
      {/* pages */}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="#E8DCC0" stroke={INK} strokeWidth={4} />
      <line x1={0} y1={-h / 2 + 6} x2={0} y2={h / 2 - 6} stroke="#B8A888" strokeWidth={3} />
      {/* title */}
      <text x={0} y={-h / 2 + 30} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={w * 0.052} fontWeight={700} fill="#2B4A7A" letterSpacing={1}>
        QUY TẮC CA ĐÊM — TRẠM 99
      </text>
      {lines.map((ln, i) => {
        const ly = -h / 2 + 66 + i * (h * 0.17);
        const isGloss = gloss.includes(i);
        return (
          <g key={i}>
            {/* handwriting scribble lines */}
            <path d={`M ${-w * 0.42} ${ly} q ${w * 0.2} -6 ${w * 0.4} 0`} stroke={isGloss ? '#3A5A9A' : '#2B4A7A'} strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={1 - dark * 0.5} />
            <path d={`M ${-w * 0.42} ${ly + 14} q ${w * 0.16} -5 ${w * 0.34} 0`} stroke={isGloss ? '#3A5A9A' : '#2B4A7A'} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.8 - dark * 0.4} />
            {/* erased-ink gloss sheen on faked lines */}
            {isGloss ? <rect x={-w * 0.44} y={ly - 10} width={w * 0.88} height={30} fill="#CFE0F4" opacity={0.28 + 0.1 * Math.sin(t * 0.15 + i)} /> : null}
          </g>
        );
      })}
      {/* coffee ring stain */}
      <circle cx={w * 0.3} cy={h * 0.3} r={w * 0.09} fill="none" stroke="#8A6A3A" strokeWidth={4} opacity={0.4} />
    </g>
  );
};

/** The torn original page — same rules but rule 4 reads the TRUE warning. */
export const TornPage: React.FC<{ x: number; y: number; w?: number; rot?: number; t?: number; dark?: number }> = ({ x, y, w = 400, rot = 8, t = 0, dark = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M ${-w / 2} ${-w * 0.3} L ${-w * 0.3} ${-w * 0.36} L ${w * 0.1} ${-w * 0.28} L ${w / 2} ${-w * 0.33} L ${w * 0.46} ${w * 0.05} L ${w * 0.3} ${w * 0.34} L ${-w * 0.05} ${w * 0.4} L ${-w * 0.42} ${w * 0.12} L ${-w / 2} ${-w * 0.08} Z`}
      fill="#E2D4B4" stroke="#8A7A5A" strokeWidth={4} />
    {/* jagged tear edge */}
    <path d={`M ${-w * 0.05} ${w * 0.4} l ${w * 0.1} ${w * 0.08} l ${-w * 0.06} ${w * 0.1} l ${w * 0.12} ${w * 0.05}`} fill="none" stroke="#8A7A5A" strokeWidth={4} strokeLinecap="round" />
    <text x={0} y={-w * 0.16} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={w * 0.05} fontWeight={700} fill="#7A3A2A" opacity={1 - dark * 0.5}>QUY TẮC SỐ 4 (BẢN GỐC)</text>
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M ${-w * 0.4} ${-w * 0.02 + i * 22} q ${w * 0.18} -5 ${w * 0.38} 0`} stroke="#4A5A8A" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.9 - dark * 0.4} />
    ))}
    {/* the true rule, underlined twice */}
    <g opacity={1 - dark * 0.4}>
      <path d={`M ${-w * 0.4} ${w * 0.16} q ${w * 0.2} -6 ${w * 0.4} 0`} stroke="#8A2A1A" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M ${-w * 0.4} ${w * 0.16} q ${w * 0.2} -6 ${w * 0.4} 0`} stroke="none" strokeWidth={0} fill="none" />
      <line x1={-w * 0.4} y1={w * 0.2} x2={w * 0.02} y2={w * 0.18} stroke="#8A2A1A" strokeWidth={3} />
    </g>
    <text x={0} y={w * 0.32} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={w * 0.038} fill="#8A2A1A" opacity={1 - dark * 0.4}>TUYỆT ĐỐI KHÔNG MỞ CỬA</text>
  </g>
);

/** 1964 silver dollar seen from above. */
export const Coin64: React.FC<{ x: number; y: number; r?: number; t?: number }> = ({ x, y, r = 60, t = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={r * 0.25} rx={r * 1.05} ry={r * 0.4} fill="#000" opacity={0.3} />
    <circle r={r} fill="#C9CDD6" stroke="#8A8E9A" strokeWidth={4} />
    <circle r={r * 0.82} fill="none" stroke="#9AA0AC" strokeWidth={3} />
    <circle r={r * 0.5} fill="none" stroke="#9AA0AC" strokeWidth={2.5} />
    {/* Liberty-ish profile scribble + date */}
    <path d={`M ${-r * 0.2} ${-r * 0.1} q ${r * 0.3} -${r * 0.3} ${r * 0.55} -${r * 0.05} q ${r * 0.2} ${r * 0.2} -${r * 0.1} ${r * 0.35}`} fill="none" stroke="#7A7E8A" strokeWidth={4} strokeLinecap="round" />
    <text x={0} y={r * 0.62} textAnchor="middle" fontFamily="monospace" fontSize={r * 0.3} fill="#7A7E8A">1964</text>
    {/* cold glint sweep */}
    <path d={`M ${-r * 0.7} ${-r * 0.5} L ${-r * 0.2} ${-r * 0.75} L ${r * 0.05} ${-r * 0.3} L ${-r * 0.4} ${-r * 0.15} Z`} fill="#FFFFFF" opacity={0.35 + 0.15 * Math.sin(t * 0.2)} />
  </g>
);

/** Crumpled paper scrap with ragged edges. */
export const PaperScrap: React.FC<{ x: number; y: number; w?: number; rot?: number; t?: number; dark?: number }> = ({ x, y, w = 300, rot = -10, t = 0, dark = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M ${-w / 2} ${-w * 0.28} L ${-w * 0.18} ${-w * 0.36} L ${w * 0.24} ${-w * 0.3} L ${w / 2} ${-w * 0.1} L ${w * 0.4} ${w * 0.26} L ${w * 0.02} ${w * 0.38} L ${-w * 0.34} ${w * 0.24} L ${-w * 0.48} ${-w * 0.02} Z`}
      fill="#DDD0B0" stroke="#9A8A6A" strokeWidth={4} />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M ${-w * 0.36 + i * 6} ${-w * 0.14 + i * 20} q ${w * 0.2} -5 ${w * 0.4} 0`} stroke="#4A5A8A" strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.9 - dark * 0.5} />
    ))}
    {/* flashlight sheen */}
    <ellipse cx={-w * 0.1} cy={-w * 0.1} rx={w * 0.3} ry={w * 0.16} fill="#FFFFFF" opacity={0.22 + 0.08 * Math.sin(t * 0.3)} transform="rotate(-18)" />
  </g>
);

/** Bloodied hand pressed on the inside of the glass (cold open). World coords, glass plane. */
export const BloodyHand: React.FC<{ x: number; y: number; s?: number; press?: number; t?: number }> = ({ x, y, s = 1, press = 1, t = 0 }) => {
  const squash = 1 - press * 0.06 + Math.sin(t * 0.8) * 0.01;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * squash} ${s})`} opacity={press}>
      {/* palm */}
      <path d="M -46 30 Q -52 -30 -20 -52 Q 0 -62 22 -54 Q 52 -40 50 10 Q 48 40 30 52 Q 0 62 -22 54 Q -44 48 -46 30 Z"
        fill="#C99A7A" stroke={INK} strokeWidth={5} />
      {/* fingers */}
      {[-1, 0, 1, 2].map((i) => {
        const fx = -34 + i * 22;
        const len = 46 - Math.abs(i - 1.5) * 8;
        return (
          <g key={i}>
            <rect x={fx - 9} y={-92 - len * 0.4} width={18} height={len + 20} rx={9}
              fill="#C99A7A" stroke={INK} strokeWidth={4} transform={`rotate(${(i - 1.5) * 7} ${fx} -50)`} />
          </g>
        );
      })}
      {/* blood streaks running down the glass */}
      {[0, 1, 2, 3].map((i) => {
        const bx = -30 + i * 20;
        const drop = 60 + ((t * 30 + i * 47) % 160);
        return (
          <g key={i} opacity={0.75}>
            <path d={`M ${bx} ${-60} q ${4 + i} ${drop * 0.4} ${2 + i} ${drop}`} stroke="#8E1A1A" strokeWidth={7 - i} fill="none" strokeLinecap="round" />
            <circle cx={bx + 3} cy={-60 + drop} r={5 - i * 0.7} fill="#8E1A1A" />
          </g>
        );
      })}
      {/* knuckle blood */}
      <ellipse cx={0} cy={-20} rx={30} ry={18} fill="#8E1A1A" opacity={0.4} />
    </g>
  );
};

/** Claw-scratch marks on glass (entity reveal). */
export const GlassClaws: React.FC<{ x: number; y: number; s?: number; t?: number; n?: number }> = ({ x, y, s = 1, t = 0, n = 5 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: n }, (_, i) => {
      const bx = (i - (n - 1) / 2) * 34 + Math.sin(i * 3.7) * 10;
      const sway = Math.sin(t * 0.4 + i * 1.3) * 4;
      return (
        <g key={i}>
          <path d={`M ${bx} -140 q ${sway} 60 ${sway * 1.6} 130`} stroke="#EAF2FF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />
          <path d={`M ${bx} -140 q ${sway} 60 ${sway * 1.6} 130`} stroke="#FFFFFF" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.9} />
        </g>
      );
    })}
  </g>
);

/** Pale blank eyes for the entity close-up (drawn over the face). */
export const BlankEyes: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((sd) => (
      <g key={sd} transform={`translate(${sd * 26} 0)`}>
        <ellipse rx={17} ry={13} fill="#F4F6FA" />
        <ellipse rx={17} ry={13} fill="none" stroke={INK} strokeWidth={3} />
        {/* no pupil — just a dark slit glint */}
        <ellipse rx={4} ry={9} fill="#0E0C1E" opacity={0.85} />
      </g>
    ))}
  </g>
);

/** Full-frame black fade for bookends / blackout beats (screen space, after camT). */
export const FadeBlack: React.FC<{ k: number; color?: string; max?: number }> = ({ k, color = '#0E0C1E', max = 0.96 }) =>
  k > 0 ? <rect x={0} y={0} width={1920} height={1080} fill={color} opacity={clamp(k) * max} /> : null;

/** Red emergency/pulse vignette for dread beats. */
export const DreadPulse: React.FC<{ t: number; from?: number; o?: number }> = ({ t, from = 0, o = 0.22 }) => {
  const k = 0.5 + 0.5 * Math.sin((t - from) * 0.11);
  return <rect x={0} y={0} width={1920} height={1080} fill="#5A0E1E" opacity={o * k} style={{ mixBlendMode: 'multiply' }} />;
};

/** Counter front occluder — draw AFTER characters seated behind the counter
 *  (same polygons GasStore paints, so bodies never show through the desk). */
export const CounterFace: React.FC = () => (
  <g>
    <polygon points="960,700 1900,640 2320,780 960,860" fill="#4A3A2C" stroke={INK} strokeWidth={5} />
    <polygon points="960,700 1900,640 2320,780 960,860" fill="#000" opacity={0.15} />
    <polygon points="960,690 1900,632 2320,770 960,850" fill="#6E5638" stroke={INK} strokeWidth={5} />
  </g>
);

/** Props that live on the counter top (register, phone, coffee, ledger, lamp) —
 *  draw after CounterFace so they sit on the desk surface. */
export const CounterProps: React.FC<{ t?: number; dark?: number }> = ({ t = 0, dark = 0 }) => (
  <g>
    <g transform="translate(1560 660)">
      <rect x={-70} y={-56} width={140} height={60} rx={8} fill="#8A4A3A" stroke={INK} strokeWidth={4} />
      <rect x={-52} y={-44} width={104} height={30} rx={4} fill="#1E1A26" />
      <text x={0} y={-22} textAnchor="middle" fontFamily="monospace" fontSize={14} fill="#8FD3FF">$0.00</text>
      <rect x={-30} y={-12} width={60} height={8} rx={3} fill="#3A2A20" />
    </g>
    <g transform="translate(1760 640)">
      <rect x={-58} y={-34} width={116} height={36} rx={10} fill="#1C1A22" stroke="#000" strokeWidth={3} />
      <rect x={-40} y={-24} width={80} height={14} rx={4} fill="#2A2836" />
      <path d="M -58 -26 q -30 -8 -34 -30" fill="none" stroke="#1C1A22" strokeWidth={6} strokeLinecap="round" />
    </g>
    <g transform="translate(1680 628)">
      <path d="M -18 -40 L 18 -40 L 12 6 L -12 6 Z" fill="#BFE3F0" opacity={0.55} stroke={INK} strokeWidth={3} />
      <path d="M -14 -34 L 14 -34 L 10 -4 L -10 -4 Z" fill="#5A3A22" opacity={0.85} />
      <path d="M 12 -30 q 14 4 10 18" fill="none" stroke="#BFE3F0" opacity={0.6} strokeWidth={4} />
      {[0, 1].map((i) => (
        <path key={i} d={`M ${-6 + i * 12} -52 q ${i ? 6 : -6} -12 0 -22`} stroke="#FFFFFF" strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.4 + 0.15 * Math.sin(t * 0.1 + i)} />
      ))}
    </g>
    <g transform="translate(1420 646) rotate(-4)">
      <rect x={-64} y={-26} width={128} height={34} rx={6} fill="#5A3A24" stroke={INK} strokeWidth={4} />
      <rect x={-56} y={-20} width={112} height={22} rx={3} fill="#F4EEE0" opacity={0.9} />
      <line x1={-44} y1={-12} x2={44} y2={-12} stroke="#3A3448" strokeWidth={2.5} />
      <line x1={-44} y1={-4} x2={30} y2={-4} stroke="#3A3448" strokeWidth={2.5} />
    </g>
    <g transform="translate(1200 668)">
      <rect x={-30} y={-10} width={60} height={12} rx={4} fill="#3A3448" stroke={INK} strokeWidth={3} />
      <path d="M 0 -10 L 0 -44 L 26 -52" stroke="#3A3448" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M 18 -62 L 44 -52 L 30 -34 L 12 -44 Z" fill="#2E6E5A" stroke={INK} strokeWidth={3} />
      <Glow x={30} y={-30} r={120} o={0.35 * (1 - dark * 0.9)} />
    </g>
  </g>
);

// Re-export everything scene files need in one place.
export {
  ShotProps, ShotMap, Pose, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, spring, settle, shake, rnd,
  LOOKS, LEG_LEN, HEAD, joints, toWorld, reachAngle, Hero, walkPose, travel, life, poseAt, faceAt, basePose,
  Say, Glow, Dust, Foreground, Sparkle, Tag,
  GasLot, GasStore, StockHall, LotThroughGlass, Snow, BlackTruck, GasPump, NeonOpen,
};
