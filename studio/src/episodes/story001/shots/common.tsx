import React from 'react';
import {
  ShotProps, ShotMap, Pose, basePose, poseAt, faceAt, kf, clamp, lerp, easeInOut, easeOut, easeIn, backOut,
  shake, rnd, settle, spring, camT, LOOKS, Hero, Actor, walkPose, walkPhase, TitleCard, Tag, Toast, FloatLabel,
  LightVeil, DrawOn, Glow, Dust, Foreground, ShotFrame, Sparkle, UI, Say, IconTag, IC, handWorld,
  Look, toWorld, joints,
} from '../../../engine';
import { HospitalRoom, HOSPITAL, cribSide, hospBedSit, cribTop, CLOCK, HOSP_WINDOW as HWIN } from '../../../engine/sets/hospital';
import { Parlor, PARLOR, standAt, rugAt, YarnBall, RUG } from '../../../engine/sets/parlor';
import { GardenWell, GARDEN } from '../../../engine/sets/gardenwell';

// Shared kit for story001 — "What if grandma secretly trained you since birth?"
// Page 1 = chapters' scenes 1.1 (hospital birth), 1.2 (yarn balls), 1.3 (the well).
// Leo is the kid (Pip rig at child scales); Evelyn is grandma (custom Look: grey bob, sage apron cardigan);
// Mom is LOOKS.mom. Dialogue = Say bubbles in screen space (tail at the speaker's head via scr()).

export const INK = '#0D0A14';

// ---------- characters ----------
export const LEO = LOOKS.pip;        // mustard jacket kid
export const LEO_HOOD = LOOKS.pipHood;
export const MOM = LOOKS.mom;
/** Evelyn: silver bob, sage apron-cardigan, warm grandma. Built on the mom silhouette (bust). */
export const EVELYN: Look = {
  skin: '#F3D9BC', skinShade: '#DDBB98', hand: '#F3D9BC',
  jacket: '#7E8B6A', jacketShade: '#66754F', accent: '#E9C46A',
  limb: '#7E8B6A', line: '#241E1C', shoe: '#6B5B4A', face: '#241E1C',
  hair: '#D9D2C2', bust: true, hipX: 22, pants: '#5E5648', pantsDark: '#4C463C', extra: 'bob',
};

export const BABY_C = '#F6EFE3';
export const BABY_BLANKET = '#8FB6C9';
export const BABY_BLANKET_D = '#6E97AB';

export const idle = (x: number, y: number, s: number, extra: Partial<Pose> = {}): Pose => ({
  ...basePose, x, y, scale: s, ...extra,
});

/** Screen projection of a world point for a camera at (cx, cy, s). */
export const scr = (wx: number, wy: number, cx: number, cy: number, s: number) => ({
  x: (wx - cx) * s + 960,
  y: (wy - cy) * s + 540,
});

/** Comic speech bubble in screen space — call it OUTSIDE the camT group. */
export const Bubble: React.FC<{
  t: number; text: string; x: number; y: number; tx: number; ty: number;
  at: number; until: number; fs?: number; maxW?: number;
}> = ({ t, text, x, y, tx, ty, at, until, fs = 40, maxW = 560 }) => (
  <Say x={x} y={y} tx={tx} ty={ty} text={text} at={at} until={until} t={t} fs={fs} maxW={maxW} />
);

// ---------- baby Leo: swaddled bundle for the hospital ----------
/** Newborn in a crib: swaddle bundle + tiny face + tiny fist. (x,y) = body centre. */
export const Baby: React.FC<{ x: number; y: number; s?: number; grip?: number; blink?: number; look?: number }> = ({ x, y, s = 1, grip = 0, blink = 0, look = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={46} rx={70} ry={12} fill="#000" opacity={0.2} />
    {/* swaddle body */}
    <path d="M -62 20 Q -70 -30 -30 -44 Q 0 -54 34 -44 Q 68 -32 60 16 Q 56 44 20 48 L -22 48 Q -58 44 -62 20 Z" fill={BABY_BLANKET} stroke={INK} strokeWidth={4} />
    <path d="M -62 8 Q -20 22 60 6" fill="none" stroke={BABY_BLANKET_D} strokeWidth={6} />
    <path d="M -30 -44 Q 0 -30 34 -44" fill="none" stroke={BABY_BLANKET_D} strokeWidth={4} />
    {/* face peeking from the swaddle */}
    <circle cx={0} cy={-18} r={34} fill={BABY_C} stroke={INK} strokeWidth={3.5} />
    {/* eyes: open or shut */}
    {blink > 0.5 ? (
      <g stroke={INK} strokeWidth={3.5} strokeLinecap="round" fill="none">
        <path d="M -16 -22 q 6 5 12 0" />
        <path d="M 4 -22 q 6 5 12 0" />
      </g>
    ) : (
      <g>
        <circle cx={-10 + look * 4} cy={-22} r={4.5} fill={INK} />
        <circle cx={10 + look * 4} cy={-22} r={4.5} fill={INK} />
        <circle cx={-8.6 + look * 4} cy={-23.6} r={1.5} fill="#fff" />
        <circle cx={11.4 + look * 4} cy={-23.6} r={1.5} fill="#fff" />
      </g>
    )}
    {/* tiny mouth */}
    <path d="M -7 -8 Q 0 -4 7 -8" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    {/* tiny fist, rises with grip */}
    <g transform={`translate(${46} ${-30 - grip * 26}) rotate(${-20 - grip * 30})`}>
      <circle cx={0} cy={0} r={13} fill={BABY_C} stroke={INK} strokeWidth={3} />
      <path d="M -8 -4 Q -12 -12 -4 -14 M 0 -6 Q 0 -14 6 -14 M 8 -4 Q 12 -10 10 -2" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
    </g>
    {/* hat */}
    <path d="M -30 -44 Q -34 -66 0 -68 Q 34 -66 30 -44 Q 14 -54 0 -54 Q -16 -54 -30 -44 Z" fill="#E8A0A8" stroke={INK} strokeWidth={3} />
    <circle cx={0} cy={-68} r={6} fill="#E8A0A8" stroke={INK} strokeWidth={3} />
  </g>
);

/** Extreme close-up of the newborn's tiny fist + Evelyn's pinky. Drawn in raw screen units. */
export const PinkyGrip: React.FC<{ t: number; close?: number }> = ({ t, close = 1 }) => {
  const c = close;
  const squeeze = Math.sin(clamp((t - 30) / 60) * Math.PI) * 0.12 + 1;
  return (
    <g transform={`translate(960 540) scale(${c})`}>
      {/* Evelyn's hand from the right: skin, sleeve */}
      <path d="M 120 -160 Q 40 -120 10 -40 Q -6 20 40 60 Q 90 100 160 80 L 260 40 L 300 -40 L 240 -110 Q 190 -160 120 -160 Z" fill={EVELYN.skin} stroke={INK} strokeWidth={6} />
      <path d="M 200 -170 L 320 -140 L 340 -60 L 220 -80 Z" fill={EVELYN.jacket} stroke={INK} strokeWidth={5} />
      {/* her pinky, extended left */}
      <g transform="translate(30 -10) rotate(24)">
        <rect x={-90} y={-13} width={110} height={26} rx={13} fill={EVELYN.skin} stroke={INK} strokeWidth={5} />
        <ellipse cx={-92} cy={0} rx={10} ry={13} fill={EVELYN.skin} stroke={INK} strokeWidth={5} />
      </g>
      {/* the baby's tiny fist from the left, wrapping the pinky */}
      <g transform={`translate(-60 60) scale(${squeeze})`}>
        <circle cx={0} cy={0} r={86} fill={BABY_C} stroke={INK} strokeWidth={6} />
        {/* knuckle creases */}
        <path d="M -60 -20 Q -20 -50 30 -30 M -70 10 Q -20 -10 40 10 M -50 50 Q -10 30 30 50" fill="none" stroke="#D9C8AE" strokeWidth={4} />
        {/* fingers curled around the pinky */}
        <path d="M -30 -70 Q -90 -80 -110 -30 Q -120 10 -80 30 Q -50 40 -40 10" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d="M 40 -80 Q 90 -70 100 -20 Q 105 20 70 40 Q 40 50 30 20" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      </g>
      {/* sparkles on contact */}
      <Sparkle x={-60} y={-30} t={t} s={0.8} />
    </g>
  );
};

/** Evelyn's pocket watch, macro. face='open' shows the wound mechanism. */
export const PocketWatch: React.FC<{ x: number; y: number; s?: number; t?: number; open?: number; hand?: 'L' | 'R' }> = ({ x, y, s = 1, t = 0, open = 0, hand = 'R' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* chain */}
    <path d="M -160 -120 q 40 30 90 10 q 60 -24 130 6" fill="none" stroke="#C9A46A" strokeWidth={6} strokeDasharray="10 8" />
    {/* case */}
    <circle cx={0} cy={0} r={120} fill="#C9A46A" stroke="#6E5232" strokeWidth={8} />
    <circle cx={0} cy={0} r={104} fill="#F4EFE2" stroke="#8A6F42" strokeWidth={4} />
    {/* ticks */}
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <line key={i} x1={Math.cos(a) * 88} y1={Math.sin(a) * 88} x2={Math.cos(a) * 98} y2={Math.sin(a) * 98} stroke="#4A3A24" strokeWidth={i % 3 === 0 ? 5 : 2.5} />;
    })}
    {/* hands at 00:04.2 — minute hand on 12, second hand sweeping */}
    <line x1={0} y1={0} x2={0} y2={-56} stroke="#2E2418" strokeWidth={6} strokeLinecap="round" />
    <line x1={0} y1={0} x2={Math.sin(t / 18) * 78} y2={-Math.cos(t / 18) * 78} stroke="#A8323E" strokeWidth={3.5} strokeLinecap="round" />
    <circle cx={0} cy={0} r={8} fill="#C9A46A" stroke="#6E5232" strokeWidth={3} />
    {/* winding crown + open back hint */}
    <rect x={108} y={-14} width={22} height={28} rx={6} fill="#B98A4A" stroke="#6E5232" strokeWidth={4} />
    {open > 0 ? (
      <g opacity={open} transform="translate(0 150)">
        <circle cx={0} cy={0} r={86} fill="#8A6F42" stroke="#5E4626" strokeWidth={6} />
        <circle cx={0} cy={0} r={60} fill="#C9A46A" />
        <circle cx={0} cy={0} r={16} fill="#4A3A24" />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={0} y1={-52} x2={0} y2={-30} stroke="#5E4626" strokeWidth={7} transform={`rotate(${i * 90 + t / 6})`} />
        ))}
      </g>
    ) : null}
    {hand === 'L' ? <text x={0} y={140} textAnchor="middle" fontSize={30} fill="#6E5232" fontFamily="monospace">LEFT</text> : null}
  </g>
);

// ---------- re-exports ----------
export {
  ShotProps, ShotMap, Pose, basePose, poseAt, faceAt, kf, clamp, lerp, easeInOut, easeOut, easeIn, backOut,
  shake, rnd, settle, spring, camT, LOOKS, Hero, Actor, walkPose, walkPhase, TitleCard, Tag, Toast, FloatLabel,
  LightVeil, DrawOn, Glow, Dust, Foreground, ShotFrame, Sparkle, UI, Say, IconTag, IC, handWorld, toWorld, joints,
};
export { HospitalRoom, HOSPITAL, cribSide, cribTop, CLOCK, HWIN };
export { hospBedSit };
export { Parlor, PARLOR, standAt, rugAt, YarnBall, RUG };
export { GardenWell, GARDEN };
