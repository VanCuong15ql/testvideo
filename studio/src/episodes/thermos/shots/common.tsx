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
  Classroom,
  CLS,
  Kid,
  KIDS,
  SchoolDesk,
  Bedroom,
  BEDROOM,
  bedTop,
  bedSit,
  BedDuvet,
  LAMP,
  WINDOW,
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

// Shared kit for the thermos story. "You" is the student (Pip); best friend Khải is Mo;
// the crush Minh Anh is Nina. Sets: Classroom for pages 1-2, Bedroom + Phone for page 3.

export const YOU = LOOKS.pipHood;
export const KHANH = LOOKS.mo;
export const MINH = LOOKS.nina;

export const INK = '#0D0A14';
export const PAPER = '#F6EFDF';

export const idle = (x: number, y: number, s: number, extra: Partial<Pose> = {}): Pose => ({
  ...basePose, x, y, scale: s, ...extra,
});

// ---------- the thermos: the story's hero prop ----------
export type ThermosKind = 'you' | 'minh';
/** "you" = grey-silver with a fat-cat sticker; "minh" = moss green with a tiny coffee-cup sticker.
 *  Drawn upright, ~150 units tall at s=1, centred at (x,y) = middle of the body. */
export const Thermos: React.FC<{ x: number; y: number; s?: number; rot?: number; kind?: ThermosKind; t?: number; steam?: number }> = ({
  x, y, s = 1, rot = 0, kind = 'you', t = 0, steam = 0,
}) => {
  const green = kind === 'minh';
  const body = green ? '#4E7A4E' : '#9AA4AE';
  const bodyD = green ? '#3D6240' : '#7C8792';
  const cap = green ? '#2F4A33' : '#5C6670';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {/* lid */}
      <rect x={-26} y={-76} width={52} height={20} rx={8} fill={cap} stroke={INK} strokeWidth={4} />
      <rect x={-14} y={-86} width={28} height={14} rx={6} fill={cap} stroke={INK} strokeWidth={4} />
      {/* body */}
      <path d="M -30 -56 L -34 -10 Q -34 6 -22 6 L 22 6 Q 34 6 34 -10 L 30 -56 Z" fill={body} stroke={INK} strokeWidth={4} />
      <path d="M -34 -44 L 34 -44 L 34 -30 L -34 -30 Z" fill={bodyD} opacity={0.55} />
      {/* highlight */}
      <rect x={-22} y={-50} width={8} height={48} rx={4} fill="#FFFFFF" opacity={0.28} />
      {/* sticker */}
      {green ? (
        <g transform="translate(0 0)">
          <rect x={-16} y={-26} width={32} height={26} rx={5} fill="#F6EFDF" stroke={INK} strokeWidth={2.5} />
          <path d="M -9 -8 L -9 -14 Q -9 -17 -6 -17 L -4 -20 L -2 -17 L 2 -17 L 4 -20 L 6 -17 Q 9 -17 9 -14 L 9 -8 Z" fill="#C96F4A" stroke={INK} strokeWidth={2} />
          <rect x={-7} y={-8} width={14} height={10} rx={2} fill="#8A5A3B" />
        </g>
      ) : (
        <g>
          <circle cx={0} cy={-13} r={17} fill="#F6EFDF" stroke={INK} strokeWidth={2.5} />
          <circle cx={-6} cy={-17} r={2.6} fill={INK} />
          <circle cx={6} cy={-17} r={2.6} fill={INK} />
          <path d="M -5 -8 Q 0 -4 5 -8" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M -14 -21 L -19 -25 M 14 -21 L 19 -25" stroke={INK} strokeWidth={2} strokeLinecap="round" />
        </g>
      )}
      {steam ? (
        <g opacity={steam}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${-8 + i * 8} -92 q ${i % 2 ? 6 : -6} -12 0 -22`} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.7 - i * 0.18} />
          ))}
        </g>
      ) : null}
    </g>
  );
};

/** Thermos gripped in a hand: drawn at the wrist joint, tilted with the forearm. */
export const HeldThermos: React.FC<{ pose: Pose; side?: 'L' | 'R'; kind?: ThermosKind; hipX?: number; bust?: boolean; s?: number; t?: number; steam?: number; dy?: number }> = ({
  pose, side = 'R', kind = 'you', hipX, bust, s = 0.6, t = 0, steam, dy = 10,
}) => {
  const h = handWorld(pose, side, hipX, bust ? SHOULDER_BUST_X : SHOULDER.x);
  return (
    <g transform={`translate(${h.x} ${h.y + dy}) rotate(${h.a * 0.45})`}>
      <Thermos x={0} y={0} s={s} kind={kind} t={t} steam={steam} />
    </g>
  );
};

// ---------- classroom blocking (pages 1-2) ----------
// "You" sits front-left by the window; Khải sits beside; Minh Anh sits across the room.
export const CLS_YOU = { x: 640, y: 830, s: 1.0 };
export const CLS_KHANH = { x: 880, y: 812, s: 0.94 };
export const CLS_MINH_NEAR = { x: 1120, y: 790, s: 0.9 };
export const CLS_MINH_FAR = { x: 1330, y: 742, s: 0.78 };

/** Classroom stack: engine set + optional chalk board + foreground silhouettes.
 *  `time` = time of day for the windows/light ('morning' for this story's pages 1-2). */
export const Cls: React.FC<{ t: number; id?: string; board?: React.ReactNode; fg?: boolean; time?: 'dusk' | 'morning' | 'day' | 'night' }> = ({ t, id = 'th', board, fg = true, time = 'morning' }) => (
  <>
    <Classroom t={t + 400} id={id} board={board} time={time} />
    {fg ? <ClsForeground t={t} /> : null}
  </>
);

/** Blurred seated classmates at the frame edges for depth. */
export const ClsForeground: React.FC<{ t: number }> = ({ t }) => (
  <g opacity={0.9}>
    <g transform={`translate(60 1080) scale(0.9)`}>
      <ellipse cx={0} cy={0} rx={90} ry={14} fill="#0E0A1C" opacity={0.5} />
      <circle cx={0} cy={-120} r={34} fill="#2A2233" />
      <path d="M -46 -96 Q 0 -140 46 -96 L 60 0 L -60 0 Z" fill="#2A2233" />
    </g>
    <g transform={`translate(1880 1090) scale(-0.85 0.85)`}>
      <ellipse cx={0} cy={0} rx={90} ry={14} fill="#0E0A1C" opacity={0.5} />
      <circle cx={0} cy={-120} r={34} fill="#241E2E" />
      <path d="M -46 -96 Q 0 -140 46 -96 L 60 0 L -60 0 Z" fill="#241E2E" />
    </g>
  </g>
);

export {
  ShotProps, ShotMap, Pose, poseAt, faceAt, kf, clamp, lerp, easeInOut, easeOut, easeIn, backOut,
  shake, rnd, settle, spring, camT, LOOKS, Hero, Actor, walkPose, walkPhase, Classroom, CLS, Kid, KIDS,
  SchoolDesk, Bedroom, BEDROOM, bedTop, bedSit, BedDuvet, LAMP, WINDOW, Phone, TitleCard, Tag, Toast, FloatLabel,
  LightVeil, DrawOn, Glow, Dust, Foreground, ShotFrame, Sparkle, UI,
  Say, ChatScreen, IconTag, IC, handWorld,
};
export type { ChatMsg };
