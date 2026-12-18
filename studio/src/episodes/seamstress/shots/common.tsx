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
  easeInOut,
  easeOut,
  easeIn,
  backOut,
  shake,
  rnd,
  settle,
  spring,
  camT,
  LOOKS,
  Hero,
  Actor,
  walkPose,
  walkPhase,
  travel,
  Phone,
  TitleCard,
  Tag,
  Toast,
  FloatLabel,
  LightVeil,
  DrawOn,
  Glow,
  Dust,
  Foreground,
  ShotFrame,
  Sparkle,
  UI,
  joints,
  Say,
  ChatScreen,
  ChatMsg,
  IconTag,
  IC,
  handWorld,
  SHOULDER,
  SHOULDER_BUST_X,
} from '../../../engine';
import { Workshop, WORKSHOP, benchTop } from '../../../engine/sets/workshop';
import { Bedroom, BEDROOM, bedTop, bedSit, BedDuvet, LAMP, WINDOW } from '../../../engine/sets/bedroom';

// Shared kit for the seamstress story. June (original body) and Vivian (the body she wakes in),
// Willa (the daughter), Owen (the husband). Sets: Workshop, Bedroom.

export const JUNE = LOOKS.june;
export const VIVIAN = LOOKS.vivian;
export const WILLA = LOOKS.willa;
export const OWEN = LOOKS.owen;

export const INK = '#0D0A14';
export const PAPER = '#F6EFDF';

export const idle = (x: number, y: number, s: number, extra: Partial<Pose> = {}): Pose => ({
  ...basePose, x, y, scale: s, ...extra,
});

// ---------- props for the story ----------
// Sewing machine
export const SewingMachine: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => {
  const needleY = Math.sin(t * 0.8) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* base */}
      <rect x={-50} y={-20} width={100} height={40} rx={6} fill="#3A2E28" stroke={INK} strokeWidth={4} />
      {/* machine body */}
      <path d="M -40 -20 L -40 -80 Q -40 -100 -20 -100 L 20 -100 Q 40 -100 40 -80 L 40 -20 Z" fill="#4A3E38" stroke={INK} strokeWidth={4} />
      {/* needle arm */}
      <rect x={-6} y={-90} width={12} height={70} rx={4} fill="#2A1E18" stroke={INK} strokeWidth={3} />
      {/* needle */}
      <line x1={0} y1={-20 + needleY} x2={0} y2={10 + needleY} stroke="#8A7A6A" strokeWidth={3} />
      {/* wheel on side */}
      <circle cx={45} cy={-50} r={14} fill="#3A2E28" stroke={INK} strokeWidth={3} />
      <circle cx={45} cy={-50} r={5} fill="#2A1E18" />
    </g>
  );
};

// Wedding dress on mannequin
export const WeddingDress: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* mannequin torso */}
    <ellipse cx={0} cy={-80} rx={30} ry={40} fill="#E8D8C8" stroke={INK} strokeWidth={3} />
    {/* dress */}
    <path d="M -25 -40 Q -60 0 -70 80 L 70 80 Q 60 0 25 -40 Z" fill="#F8F8F8" stroke={INK} strokeWidth={3} />
    {/* dress details */}
    <path d="M -30 -20 Q -50 30 -55 70" fill="none" stroke="#E8E8E8" strokeWidth={2} />
    <path d="M 30 -20 Q 50 30 55 70" fill="none" stroke="#E8E8E8" strokeWidth={2} />
    {/* lace pattern */}
    {[0, 1, 2, 3].map((i) => (
      <circle key={i} cx={-50 + i * 12} cy={70} r={3} fill="#F0F0F0" stroke={INK} strokeWidth={1} />
    ))}
  </g>
);

// Scissors
export const Scissors: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {/* blade 1 */}
    <path d="M -8 -40 L -8 0 L 8 0 L 8 -40 Q 0 -35 -8 -40 Z" fill="#7A6A5A" stroke={INK} strokeWidth={2} />
    {/* blade 2 */}
    <path d="M -8 -40 L -8 0 L 8 0 L 8 -40 Q 0 -35 -8 -40 Z" fill="#6A5A4A" stroke={INK} strokeWidth={2} transform="rotate(15)" />
    {/* handles */}
    <circle cx={-8} cy={-45} r={8} fill="none" stroke="#5A4A3A" strokeWidth={4} />
    <circle cx={8} cy={-45} r={8} fill="none" stroke="#5A4A3A" strokeWidth={4} />
  </g>
);

// ---------- blocking positions ----------
// Workshop scene
export const WORKSHOP_JUNE = { x: 960, y: 780, s: 1.0 };
export const WORKSHOP_TABLE = { x: 960, y: 750 };

// Bedroom scene (Vivian's room)
export const BED_JUNE = { x: 900, y: 780, s: 0.95 };
export const BED_DOOR = { x: 1400, y: 760 };

// Hallway scene
export const HALL_JUNE = { x: 700, y: 820, s: 1.0 };
export const HALL_WILLA = { x: 500, y: 860, s: 0.7 };

export {
  ShotProps, ShotMap, Pose, poseAt, faceAt, kf, clamp, lerp, easeInOut, easeOut, easeIn, backOut,
  shake, rnd, settle, spring, camT, LOOKS, Hero, Actor, walkPose, walkPhase, travel,
  Phone, TitleCard, Tag, Toast, FloatLabel,
  LightVeil, DrawOn, Glow, Dust, Foreground, ShotFrame, Sparkle, UI,
  Say, ChatScreen, IconTag, IC, handWorld,
  Workshop, WORKSHOP, benchTop,
  Bedroom, BEDROOM, bedTop, bedSit, BedDuvet, LAMP, WINDOW,
};
export type { ChatMsg };
