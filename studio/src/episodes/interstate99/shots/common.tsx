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
  depthT,
  LOOKS,
  LEG_LEN,
  HEAD,
  joints,
  toWorld,
  reachAngle,
  Hero,
  walkPose,
  travel,
  Say,
  Glow,
  Dust,
  Foreground,
  Sparkle,
  Tag,
  IconTag,
  IC,
  FocusRings,
  wrapWords,
  textW,
  FONT,
  GasLot,
  GasStore,
  StockHall,
  LotThroughGlass,
  Snow,
  BlackTruck,
  GasPump,
  NeonOpen,
} from '../../../engine';
import { DG, ZI, ZL, ZH, charZ, feetY, dofBlur, StoreAir, StoreFg, LotHaze, LotYard, LotDrift, HallAir, HallJamb } from './layers';

// Shared scene kit for "INTERSTATE 99 – THE RULES WERE CHANGED" (interstate99).
// Cast on the shared rig: Caleb (ex-911 dispatcher), Arthur (night manager),
// Maya / Entity (the mimic at the glass), Rainman (yellow-slicker customer), Cop (police chief).
// Sets reused from engine/sets/gasstation.tsx: GasLot, GasStore, StockHall, LotThroughGlass.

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

/** World → screen through camT(cx, cy, s) (for Say tail tips / overlays). */
export const scr = (cx: number, cy: number, s: number, wx: number, wy: number): [number, number] => [
  960 + s * (wx - cx),
  540 + s * (wy - cy),
];

/** Top-of-head world coords from pose. */
export const headTop = (pose: Pose): [number, number] => [
  pose.x + pose.look * 10 * pose.scale,
  pose.y - 236 * pose.scale,
];

// ---------- Blocking landmarks (GasStore) ----------
// Storefront glass: x 480..1320, y 310..660. Counter sits bottom-right;
// Caleb's stool sits behind the counter facing the glass (-x).
export const COUNTER = { x0: 960, y0: 690, x1: 2320, y1: 860 };
export const CAL_SEAT = { x: 1330, y: 780, s: 0.98 };
export const CAL_STAND = { x: 1150, y: 800, s: 0.95 };
export const ARTHUR_POS = { x: 1050, y: 800, s: 0.96 };
export const SHELF_POS = { x: 300, y: 860, s: 0.9 };

/** Counter front occluder — draw AFTER characters behind the counter so legs never peek through. */
export const CounterFace: React.FC = () => (
  <g>
    <polygon points="960,700 1900,640 2320,780 960,860" fill="#4A3A2C" stroke={INK} strokeWidth={5} />
    <polygon points="960,700 1900,640 2320,780 960,860" fill="#000" opacity={0.15} />
    <polygon points="960,690 1900,632 2320,770 960,850" fill="#6E5638" stroke={INK} strokeWidth={5} />
  </g>
);

/** Counter-top hero dressing: cash register, black landline phone, glass coffee carafe, ledger, desk lamp. */
export const CounterProps: React.FC<{ t?: number; dark?: number; unlockGlow?: number }> = ({
  t = 0, dark = 0, unlockGlow = 0,
}) => (
  <g>
    {/* cash register */}
    <g transform="translate(1560 660)">
      <rect x={-70} y={-56} width={140} height={60} rx={8} fill="#8A4A3A" stroke={INK} strokeWidth={4} />
      <rect x={-52} y={-44} width={104} height={30} rx={4} fill="#1E1A26" />
      <text x={0} y={-22} textAnchor="middle" fontFamily="monospace" fontSize={14} fill="#8FD3FF">$0.00</text>
      <rect x={-30} y={-12} width={60} height={8} rx={3} fill="#3A2A20" />
    </g>
    {/* landline phone */}
    <g transform="translate(1760 640)">
      <rect x={-58} y={-34} width={116} height={36} rx={10} fill="#1C1A22" stroke="#000" strokeWidth={3} />
      <rect x={-40} y={-24} width={80} height={14} rx={4} fill="#2A2836" />
      <path d="M -58 -26 q -30 -8 -34 -30" fill="none" stroke="#1C1A22" strokeWidth={6} strokeLinecap="round" />
    </g>
    {/* glass coffee carafe with rising steam */}
    <g transform="translate(1680 628)">
      <path d="M -18 -40 L 18 -40 L 12 6 L -12 6 Z" fill="#BFE3F0" opacity={0.55} stroke={INK} strokeWidth={3} />
      <path d="M -14 -34 L 14 -34 L 10 -4 L -10 -4 Z" fill="#5A3A22" opacity={0.85} />
      <path d="M 12 -30 q 14 4 10 18" fill="none" stroke="#BFE3F0" opacity={0.6} strokeWidth={4} />
      {[0, 1].map((i) => (
        <path
          key={i}
          d={`M ${-6 + i * 12} -52 q ${i ? 6 : -6} -12 0 -22`}
          stroke="#FFFFFF"
          strokeWidth={3.5}
          fill="none"
          strokeLinecap="round"
          opacity={0.4 + 0.15 * Math.sin(t * 0.1 + i)}
        />
      ))}
    </g>
    {/* leather ledger */}
    <g transform="translate(1420 646) rotate(-4)">
      <rect x={-64} y={-26} width={128} height={34} rx={6} fill="#5A3A24" stroke={INK} strokeWidth={4} />
      <rect x={-56} y={-20} width={112} height={22} rx={3} fill="#F4EEE0" opacity={0.9} />
      <line x1={-44} y1={-12} x2={44} y2={-12} stroke="#3A3448" strokeWidth={2.5} />
      <line x1={-44} y1={-4} x2={30} y2={-4} stroke="#3A3448" strokeWidth={2.5} />
    </g>
    {/* small green-shaded desk lamp */}
    <g transform="translate(1200 668)">
      <rect x={-30} y={-10} width={60} height={12} rx={4} fill="#3A3448" stroke={INK} strokeWidth={3} />
      <path d="M 0 -10 L 0 -44 L 26 -52" stroke="#3A3448" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M 18 -62 L 44 -52 L 30 -34 L 12 -44 Z" fill="#2E6E5A" stroke={INK} strokeWidth={3} />
      <Glow x={30} y={-30} r={120} o={0.35 * (1 - dark * 0.9)} />
    </g>
    {/* green auto-unlock door switch on counter edge */}
    <g transform="translate(1110 676)">
      <rect x={-22} y={-10} width={44} height={14} rx={4} fill="#2A2838" stroke={INK} strokeWidth={3} />
      <circle cx={0} cy={-6} r={9} fill={unlockGlow > 0 ? '#5AE28A' : '#2D7A4E'} stroke={INK} strokeWidth={2.5} />
      {unlockGlow > 0 ? <Glow x={0} y={-6} r={46} o={0.45 * unlockGlow} kind="cool" /> : null}
    </g>
  </g>
);

// ---------- Episode Props ----------

/** Open leather ledger in high-angle close-up; `gloss` highlights chemically-erased rules (0=R1, 3=R4). */
export const Notebook: React.FC<{
  x: number; y: number; w?: number; rot?: number;
  gloss?: number[]; dark?: number; t?: number; activeRule?: number;
}> = ({ x, y, w = 460, rot = -6, gloss = [], dark = 0, t = 0, activeRule = -1 }) => {
  const h = w * 0.62;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <ellipse cx={0} cy={h * 0.52} rx={w * 0.56} ry={h * 0.2} fill="#000" opacity={0.35} />
      <rect x={-w / 2 - 8} y={-h / 2 - 6} width={w + 16} height={h + 12} rx={10} fill="#4A2E1C" stroke={INK} strokeWidth={5} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="#E8DCC0" stroke={INK} strokeWidth={4} />
      <line x1={0} y1={-h / 2 + 6} x2={0} y2={h / 2 - 6} stroke="#B8A888" strokeWidth={3} />
      <text
        x={0}
        y={-h / 2 + 30}
        textAnchor="middle"
        fontFamily={FONT.hand}
        fontSize={w * 0.048}
        fontWeight={700}
        fill="#2B4A7A"
      >
        NIGHT SHIFT RULES — STATION 99
      </text>
      {[0, 1, 2, 3, 4].map((i) => {
        const ly = -h / 2 + 66 + i * (h * 0.17);
        const isGloss = gloss.includes(i);
        const isAct = activeRule === i;
        return (
          <g key={i}>
            {isAct ? <rect x={-w * 0.45} y={ly - 14} width={w * 0.9} height={36} rx={4} fill="#F2B95C" opacity={0.22} /> : null}
            <path
              d={`M ${-w * 0.42} ${ly} q ${w * 0.2} -6 ${w * 0.4} 0`}
              stroke={isGloss ? '#3A5A9A' : '#2B4A7A'}
              strokeWidth={4.5}
              fill="none"
              strokeLinecap="round"
              opacity={1 - dark * 0.5}
            />
            <path
              d={`M ${-w * 0.42} ${ly + 14} q ${w * 0.16} -5 ${w * 0.34} 0`}
              stroke={isGloss ? '#3A5A9A' : '#2B4A7A'}
              strokeWidth={3.5}
              fill="none"
              strokeLinecap="round"
              opacity={0.8 - dark * 0.4}
            />
            {isGloss ? (
              <rect
                x={-w * 0.44}
                y={ly - 10}
                width={w * 0.88}
                height={30}
                fill="#CFE0F4"
                opacity={0.3 + 0.12 * Math.sin(t * 0.16 + i)}
              />
            ) : null}
          </g>
        );
      })}
      <circle cx={w * 0.3} cy={h * 0.3} r={w * 0.09} fill="none" stroke="#8A6A3A" strokeWidth={4} opacity={0.4} />
    </g>
  );
};

/** Torn original rule page revealing true Rule 4. */
export const TornPage: React.FC<{ x: number; y: number; w?: number; rot?: number; t?: number; dark?: number }> = ({
  x, y, w = 400, rot = 8, t = 0, dark = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path
      d={`M ${-w / 2} ${-w * 0.3} L ${-w * 0.3} ${-w * 0.36} L ${w * 0.1} ${-w * 0.28} L ${w / 2} ${-w * 0.33} L ${w * 0.46} ${w * 0.05} L ${w * 0.3} ${w * 0.34} L ${-w * 0.05} ${w * 0.4} L ${-w * 0.42} ${w * 0.12} L ${-w / 2} ${-w * 0.08} Z`}
      fill="#E2D4B4"
      stroke="#8A7A5A"
      strokeWidth={4}
    />
    <path
      d={`M ${-w * 0.05} ${w * 0.4} l ${w * 0.1} ${w * 0.08} l ${-w * 0.06} ${w * 0.1} l ${w * 0.12} ${w * 0.05}`}
      fill="none"
      stroke="#8A7A5A"
      strokeWidth={4}
      strokeLinecap="round"
    />
    <text x={0} y={-w * 0.16} textAnchor="middle" fontFamily={FONT.hand} fontSize={w * 0.048} fontWeight={700} fill="#7A3A2A" opacity={1 - dark * 0.5}>
      RULE No. 4 (ORIGINAL)
    </text>
    {[0, 1, 2].map((i) => (
      <path
        key={i}
        d={`M ${-w * 0.4} ${-w * 0.02 + i * 22} q ${w * 0.18} -5 ${w * 0.38} 0`}
        stroke="#4A5A8A"
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
        opacity={0.9 - dark * 0.4}
      />
    ))}
    <g opacity={1 - dark * 0.4}>
      <path d={`M ${-w * 0.4} ${w * 0.16} q ${w * 0.2} -6 ${w * 0.4} 0`} stroke="#8A2A1A" strokeWidth={5} fill="none" strokeLinecap="round" />
      <line x1={-w * 0.4} y1={w * 0.2} x2={w * 0.02} y2={w * 0.18} stroke="#8A2A1A" strokeWidth={3} />
    </g>
    <text x={0} y={w * 0.32} textAnchor="middle" fontFamily={FONT.hand} fontSize={w * 0.036} fontWeight={700} fill="#8A2A1A" opacity={1 - dark * 0.4}>
      NEVER OPEN THE DOOR
    </text>
    <ellipse cx={-w * 0.12} cy={0} rx={w * 0.24} ry={w * 0.12} fill="#FFFDF5" opacity={0.14 + 0.06 * Math.sin(t * 0.25)} />
  </g>
);

/** Crumpled paper scrap hidden behind counter panel. */
export const PaperScrap: React.FC<{ x: number; y: number; w?: number; rot?: number; t?: number; dark?: number }> = ({
  x, y, w = 300, rot = -10, t = 0, dark = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path
      d={`M ${-w / 2} ${-w * 0.28} L ${-w * 0.18} ${-w * 0.36} L ${w * 0.24} ${-w * 0.3} L ${w / 2} ${-w * 0.1} L ${w * 0.4} ${w * 0.26} L ${w * 0.02} ${w * 0.38} L ${-w * 0.34} ${w * 0.24} L ${-w * 0.48} ${-w * 0.02} Z`}
      fill="#DDD0B0"
      stroke="#9A8A6A"
      strokeWidth={4}
    />
    {[0, 1, 2].map((i) => (
      <path
        key={i}
        d={`M ${-w * 0.36 + i * 6} ${-w * 0.14 + i * 20} q ${w * 0.2} -5 ${w * 0.4} 0`}
        stroke="#4A5A8A"
        strokeWidth={3.5}
        fill="none"
        strokeLinecap="round"
        opacity={0.9 - dark * 0.5}
      />
    ))}
    <ellipse cx={-w * 0.1} cy={-w * 0.1} rx={w * 0.3} ry={w * 0.16} fill="#FFFFFF" opacity={0.22 + 0.08 * Math.sin(t * 0.3)} transform="rotate(-18)" />
  </g>
);

/** 1964 silver dollar seen in close-up. */
export const Coin64: React.FC<{ x: number; y: number; r?: number; t?: number }> = ({ x, y, r = 60, t = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={r * 0.25} rx={r * 1.05} ry={r * 0.4} fill="#000" opacity={0.3} />
    <circle r={r} fill="#C9CDD6" stroke="#8A8E9A" strokeWidth={4} />
    <circle r={r * 0.82} fill="none" stroke="#9AA0AC" strokeWidth={3} />
    <circle r={r * 0.5} fill="none" stroke="#9AA0AC" strokeWidth={2.5} />
    <path
      d={`M ${-r * 0.2} ${-r * 0.1} q ${r * 0.3} -${r * 0.3} ${r * 0.55} -${r * 0.05} q ${r * 0.2} ${r * 0.2} -${r * 0.1} ${r * 0.35}`}
      fill="none"
      stroke="#7A7E8A"
      strokeWidth={4}
      strokeLinecap="round"
    />
    <text x={0} y={r * 0.62} textAnchor="middle" fontFamily="monospace" fontSize={r * 0.3} fill="#7A7E8A">1964</text>
    <path
      d={`M ${-r * 0.7} ${-r * 0.5} L ${-r * 0.2} ${-r * 0.75} L ${r * 0.05} ${-r * 0.3} L ${-r * 0.4} ${-r * 0.15} Z`}
      fill="#FFFFFF"
      opacity={0.35 + 0.15 * Math.sin(t * 0.2)}
    />
  </g>
);

/** Three bottled waters set on the counter. */
export const WaterBottles: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-32, 0, 32].map((bx, i) => (
      <g key={i} transform={`translate(${bx} ${(i % 2) * -3})`}>
        <ellipse cx={0} cy={4} rx={14} ry={4} fill="#000" opacity={0.3} />
        <rect x={-11} y={-52} width={22} height={54} rx={5} fill="#AEE0F4" opacity={0.8} stroke={INK} strokeWidth={3} />
        <rect x={-11} y={-32} width={22} height={16} fill="#3A7CA5" opacity={0.85} />
        <rect x={-6} y={-62} width={12} height={10} rx={2} fill="#E6EEF6" stroke={INK} strokeWidth={2.5} />
      </g>
    ))}
  </g>
);

/** Bloodied hand pressed on storefront glass. */
export const BloodyHand: React.FC<{ x: number; y: number; s?: number; press?: number; t?: number }> = ({
  x, y, s = 1, press = 1, t = 0,
}) => {
  const squash = 1 - press * 0.06 + Math.sin(t * 0.8) * 0.01;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * squash} ${s})`} opacity={press}>
      <path
        d="M -46 30 Q -52 -30 -20 -52 Q 0 -62 22 -54 Q 52 -40 50 10 Q 48 40 30 52 Q 0 62 -22 54 Q -44 48 -46 30 Z"
        fill="#C99A7A"
        stroke={INK}
        strokeWidth={5}
      />
      {[-1, 0, 1, 2].map((i) => {
        const fx = -34 + i * 22;
        const len = 46 - Math.abs(i - 1.5) * 8;
        return (
          <rect
            key={i}
            x={fx - 9}
            y={-92 - len * 0.4}
            width={18}
            height={len + 20}
            rx={9}
            fill="#C99A7A"
            stroke={INK}
            strokeWidth={4}
            transform={`rotate(${(i - 1.5) * 7} ${fx} -50)`}
          />
        );
      })}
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
      <ellipse cx={0} cy={-20} rx={30} ry={18} fill="#8E1A1A" opacity={0.4} />
    </g>
  );
};

/** Claw-scratch lines on glass. */
export const GlassClaws: React.FC<{ x: number; y: number; s?: number; t?: number; n?: number }> = ({
  x, y, s = 1, t = 0, n = 5,
}) => (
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

/** Blank white eyes for entity close-up. */
export const BlankEyes: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((sd) => (
      <g key={sd} transform={`translate(${sd * 26} 0)`}>
        <ellipse rx={17} ry={13} fill="#F4F6FA" stroke={INK} strokeWidth={3} />
        <ellipse rx={4} ry={9} fill="#0E0C1E" opacity={0.85} />
      </g>
    ))}
  </g>
);

/** Smartphone showing dead signal ("NO SIGNAL") or flashlight beam. */
export const PhoneSignal: React.FC<{ x: number; y: number; s?: number; t?: number; bars?: number }> = ({
  x, y, s = 1, t = 0, bars = 0,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-70} y={-120} width={140} height={240} rx={18} fill="#181822" stroke={INK} strokeWidth={6} />
    <rect x={-58} y={-100} width={116} height={196} rx={10} fill="#0F1422" />
    {/* signal bars */}
    {[0, 1, 2, 3].map((i) => (
      <rect
        key={i}
        x={12 + i * 9}
        y={-72 - i * 5}
        width={6}
        height={10 + i * 5}
        rx={1}
        fill={i < bars ? '#8FD3FF' : '#3A3A4A'}
      />
    ))}
    <text x={0} y={-12} textAnchor="middle" fontFamily="monospace" fontSize={18} fill="#FF5540" opacity={0.7 + 0.3 * Math.sin(t * 0.25)}>
      NO SIGNAL
    </text>
    <text x={0} y={24} textAnchor="middle" fontFamily="monospace" fontSize={14} fill="#9BA8C0">
      911 N/A
    </text>
  </g>
);

/** State patrol cruiser for dawn ending. */
export const PatrolCar: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => {
  const red = Math.sin(t * 0.45) > 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={12} rx={210} ry={24} fill="#000" opacity={0.35} />
      <path d="M -180 0 L -165 -60 L -90 -108 L 70 -108 L 130 -60 L 185 -46 L 190 0 Z" fill="#1F2436" stroke={INK} strokeWidth={5} />
      <rect x={-70} y={-60} width={150} height={54} fill="#F2F0E8" stroke={INK} strokeWidth={3} />
      <text x={5} y={-28} textAnchor="middle" fontFamily="monospace" fontSize={18} fontWeight={700} fill="#1F2436">STATE POLICE</text>
      <path d="M -82 -98 L 62 -98 L 106 -62 L -116 -62 Z" fill="#3E4E6E" stroke={INK} strokeWidth={4} />
      {/* lightbar */}
      <rect x={-32} y={-122} width={28} height={14} rx={4} fill={red ? '#FF3B30' : '#4A1818'} stroke={INK} strokeWidth={3} />
      <rect x={4} y={-122} width={28} height={14} rx={4} fill={!red ? '#4895EF' : '#18284A'} stroke={INK} strokeWidth={3} />
      {red ? <Glow x={-18} y={-115} r={80} o={0.5} kind="red" /> : <Glow x={18} y={-115} r={80} o={0.5} kind="cool" />}
      {[-115, 115].map((wx) => (
        <g key={wx} transform={`translate(${wx} 0)`}>
          <circle r={32} fill="#101218" stroke="#3A3E4A" strokeWidth={5} />
          <circle r={13} fill="#8A93AE" />
        </g>
      ))}
    </g>
  );
};

/** Looped 911 audio waveform visualizer (page 6 anomaly 1). */
export const CryLoopWave: React.FC<{ x: number; y: number; w?: number; h?: number; t: number }> = ({
  x, y, w = 520, h = 140, t,
}) => {
  const n = 26;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill="#101426" opacity={0.85} stroke="#8FD3FF" strokeWidth={3} />
      <text x={-w / 2 + 18} y={-h / 2 + 24} fontFamily="monospace" fontSize={15} fill="#8FD3FF">LOOP 00:01.400</text>
      {Array.from({ length: n }, (_, i) => {
        const phase = (i % 7) / 7;
        const amp = 14 + Math.abs(Math.sin(phase * Math.PI + Math.floor(t / 14) * 0.4)) * 38;
        const bx = -w / 2 + 28 + i * ((w - 56) / (n - 1));
        return <rect key={i} x={bx - 4} y={-amp / 2 + 10} width={8} height={amp} rx={3} fill="#E86A92" opacity={0.85} />;
      })}
    </g>
  );
};

/** Full-frame dark fade (screen space, sibling after camT). */
export const FadeBlack: React.FC<{ k: number; color?: string; max?: number }> = ({ k, color = '#0E0C1E', max = 0.96 }) =>
  k > 0 ? <rect x={0} y={0} width={1920} height={1080} fill={color} opacity={clamp(k) * max} /> : null;

/** Subtle red dread pulse (screen space). */
export const DreadPulse: React.FC<{ t: number; from?: number; o?: number }> = ({ t, from = 0, o = 0.22 }) => {
  const k = 0.5 + 0.5 * Math.sin((t - from) * 0.11);
  return <rect x={0} y={0} width={1920} height={1080} fill="#5A0E1E" opacity={o * k} style={{ mixBlendMode: 'multiply' }} />;
};

/** Cine lens dim: screen-space radial vignette that keeps the centre clear and darkens the
 *  edges — reads as focus on whoever/whatever is framed centre. Draw AFTER the stacks, BEFORE Say. */
export const FocusDim: React.FC<{ o?: number }> = ({ o = 0.5 }) => (
  <>
    <defs>
      <radialGradient id="focusDimG" cx="50%" cy="46%" r="72%">
        <stop offset="52%" stopColor="#05040C" stopOpacity="0" />
        <stop offset="88%" stopColor="#05040C" stopOpacity={0.55 * o} />
        <stop offset="100%" stopColor="#05040C" stopOpacity={0.8 * o} />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={1920} height={1080} fill="url(#focusDimG)" />
  </>
);

/** Imagined/memory treatment: sepia + desaturate + heavy vignette + slow film weave.
 *  Wrap the world content (NOT screen-space Say/Tag). Signals "this is not real time". */
export const Flashback: React.FC<{ t: number; children: React.ReactNode; o?: number }> = ({ t, children, o = 1 }) => {
  const wx = Math.sin(t * 0.07) * 2.2 + Math.sin(t * 0.61) * 0.7;
  const wy = Math.cos(t * 0.09) * 1.6;
  return (
    <g style={{ filter: 'sepia(0.55) saturate(0.5) contrast(1.08) brightness(0.9)' }}>
      <defs>
        <radialGradient id="flashVig" cx="50%" cy="50%" r="75%">
          <stop offset="55%" stopColor="#0A0812" stopOpacity="0" />
          <stop offset="100%" stopColor="#0A0812" stopOpacity={0.55 * o} />
        </radialGradient>
      </defs>
      <g transform={`translate(${wx} ${wy})`}>{children}</g>
      <rect x={0} y={0} width={1920} height={1080} fill="url(#flashVig)" />
    </g>
  );
};

/** Auto-fitted warning/rule callout card in screen space (measures text via wrapWords + textW). */
export const NoteCard: React.FC<{
  x: number; y: number; text: string; t: number; at?: number; until?: number; fs?: number; maxW?: number; accent?: string;
}> = ({ x, y, text, t, at = 0, until = 9999, fs = 32, maxW = 680, accent = '#8A2A1A' }) => {
  if (t < at - 2 || t > until + 2) return null;
  const lines = wrapWords(text, maxW, fs);
  const w = Math.max(...lines.map((l) => textW(l, fs))) + fs * 1.8;
  const h = lines.length * fs * 1.38 + fs * 1.3;
  const pin = spring(t - at, { damping: 12, stiffness: 150 });
  const pout = clamp((until - t) / 8);
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0.01, pin * (0.85 + 0.15 * pout))})`} opacity={clamp(pin * 2.5) * pout}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill="#E8DCC0" stroke={accent} strokeWidth={5} />
      {lines.map((l, i) => (
        <text
          key={i}
          x={0}
          y={-h / 2 + fs * 1.15 + i * fs * 1.38}
          textAnchor="middle"
          fontFamily={FONT.hand}
          fontSize={fs}
          fontWeight={700}
          fill={accent}
        >
          {l}
        </text>
      ))}
    </g>
  );
};

// ---------- Fake-3D composite stacks ----------
// Standard multiplane assemblies so scene files stay terse. Planes (z):
//   StoreStack: shell .88 → chars ~1.0 (charZ auto per feetY) → air 1.12 → counter 1.2 → fg 1.48
//   LotStack:   set .96 → haze .7 → props (caller zAt) → yard 1.15 → drift+snow 1.52

/** Interior stack. `chars` may be one node or an array paired with `charFeet` (feetY per char).
 *  `focusZ` = plane zoom kept sharp; other planes auto-blur via dofBlur (pass dof={false} to disable). */
export const StoreStack: React.FC<{
  t: number; cam: { cx: number; cy: number; s: number }; id: string;
  dark?: number; tubes?: number; neon?: number; unlockGlow?: number;
  chars: React.ReactNode; charFeet?: number[];
  air?: React.ReactNode; counter?: React.ReactNode; fg?: React.ReactNode;
  out?: React.ReactNode; focusZ?: number; dof?: boolean;
}> = ({ t, cam, id, dark, tubes, neon, unlockGlow, chars, charFeet = [], air, counter, fg, out, focusZ = ZI.char, dof = true }) => {
  const db = (z: number) => (dof ? dofBlur(z, focusZ) : undefined);
  // Auto depth-sort: far characters (smaller charZ) draw first, near ones on top.
  const order = charFeet.map((f, i) => ({ f, i, z: charZ(f) }))
    .sort((a, b) => a.z - b.z || a.i - b.i);
  return (
  <>
    <DG cam={cam} z={ZI.shell} blur={db(ZI.shell)}>
      <GasStore t={t} id={id} dark={dark} tubes={tubes} neon={neon} noCounter out={out ?? <LotThroughGlass t={t} neon={neon ?? 1} />} />
    </DG>
    {charFeet.length
      ? order.map(({ f, i }) => <DG key={i} cam={cam} z={charZ(f)} blur={db(charZ(f))}>{Array.isArray(chars) ? chars[i] : chars}</DG>)
      : <DG cam={cam} z={ZI.char} blur={db(ZI.char)}>{chars}</DG>}
    <DG cam={cam} z={ZI.air} blur={db(ZI.air)}>
      <StoreAir t={t} seed={id.length * 7 + 3} o={0.45} />
      {air}
    </DG>
    <DG cam={cam} z={ZI.counter} blur={db(ZI.counter)}>
      <CounterFace />
      <CounterProps t={t} dark={dark ?? 0} unlockGlow={unlockGlow ?? 0} />
      {counter}
    </DG>
    <DG cam={cam} z={ZI.fg} blur={db(ZI.fg)}>
      {fg ?? <StoreFg t={t} seed={id.length * 5 + 1} />}
    </DG>
  </>
  );
};

/** Exterior stack. Caller slots `mid` for vehicles/figures (use zAt(depthY) per element). */
export const LotStack: React.FC<{
  t: number; cam: { cx: number; cy: number; s: number }; id: string;
  time?: 'night' | 'dead' | 'dawn' | 'morning'; dark?: number; neon?: number; noTruck?: boolean;
  mid?: React.ReactNode; yard?: boolean; hazeO?: number; overlay?: React.ReactNode;
  snowN?: number; snowWind?: number; snowO?: number; seed?: number;
  focusZ?: number; dof?: boolean;
}> = ({ t, cam, id, time = 'night', dark, neon, noTruck, mid, yard = true, hazeO, overlay, snowN = 95, snowWind = 40, snowO = 0.82, seed = 13, focusZ = ZL.yard, dof = true }) => {
  const db = (z: number) => (dof ? dofBlur(z, focusZ) : undefined);
  return (
  <>
    <DG cam={cam} z={ZL.set} blur={db(ZL.set)}>
      <GasLot t={t} id={id} time={time} dark={dark} neon={neon} noTruck={noTruck} />
    </DG>
    <DG cam={cam} z={ZL.haze} blur={db(ZL.haze)}>
      <LotHaze t={t} o={hazeO} />
      {overlay}
    </DG>
    {mid}
    {yard ? (
      <DG cam={cam} z={ZL.yard} blur={db(ZL.yard)}>
        <LotYard t={t} />
      </DG>
    ) : null}
    <DG cam={cam} z={ZL.fg} blur={db(ZL.fg)}>
      <Snow t={t * 1.15} n={snowN} o={snowO} wind={snowWind} x0={-300} y0={700} w={2500} h={800} />
      <LotDrift t={t} seed={seed} />
    </DG>
  </>
  );
};

/** Stockroom corridor stack: hall .86 → chars ~1.0 → air 1.1 → jamb fg 1.55. */
export const HallStack: React.FC<{
  t: number; cam: { cx: number; cy: number; s: number }; id: string;
  dark?: number; doorGlow?: number; ajar?: boolean;
  chars?: React.ReactNode; charFeet?: number[];
  mid?: React.ReactNode; fg?: React.ReactNode;
  focusZ?: number; dof?: boolean;
}> = ({ t, cam, id, dark, doorGlow, ajar, chars, charFeet = [], mid, fg, focusZ = ZH.char, dof = true }) => {
  const db = (z: number) => (dof ? dofBlur(z, focusZ) : undefined);
  const order = charFeet.map((f, i) => ({ f, i, z: charZ(f) }))
    .sort((a, b) => a.z - b.z || a.i - b.i);
  return (
  <>
    <DG cam={cam} z={ZH.hall} blur={db(ZH.hall)}>
      <StockHall t={t} id={id} dark={dark} doorGlow={doorGlow} ajar={ajar} />
    </DG>
    {chars
      ? (charFeet.length
          ? order.map(({ f, i }) => <DG key={i} cam={cam} z={charZ(f)} blur={db(charZ(f))}>{Array.isArray(chars) ? chars[i] : chars}</DG>)
          : <DG cam={cam} z={ZH.char} blur={db(ZH.char)}>{chars}</DG>)
      : null}
    <DG cam={cam} z={ZH.air} blur={db(ZH.air)}>
      <HallAir t={t} />
      {mid}
    </DG>
    <DG cam={cam} z={ZH.fg} blur={db(ZH.fg)}>
      {fg ?? <HallJamb />}
    </DG>
  </>
  );
};

export {
  ShotProps, ShotMap, Pose, camT, depthT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, spring, settle, shake, rnd,
  LOOKS, LEG_LEN, HEAD, joints, toWorld, reachAngle, Hero, walkPose, travel, poseAt, faceAt, basePose,
  Say, Glow, Dust, Foreground, Sparkle, Tag, IconTag, IC, FocusRings, FONT,
  GasLot, GasStore, StockHall, LotThroughGlass, Snow, BlackTruck, GasPump, NeonOpen,
};

// Fake-3D multiplane kit: depthT planes (DG), automatic depth sizing (zAt/charZ/feetY),
// and the lot/store/hall dressing layers. See shots/layers.tsx.
export * from './layers';
