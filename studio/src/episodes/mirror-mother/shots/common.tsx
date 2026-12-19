import React from 'react';
import { LOOKS, Say, basePose, type Pose } from '../../../engine';

// Shared kit for "Mirror-Mother" — Chương 1: Người Mẹ Trong Gương.
// June (the seamstress), Willa (the child), Owen (the father), Vivian (the reflection).
export const JUNE = LOOKS.june;
export const WILLA = LOOKS.willa;
export const OWEN = LOOKS.owen;
export const VIVIAN = LOOKS.vivian;

export const INK = '#0D0A14';
export const SEW_LINE = '#1A1210';

/** A standing pose at (x, y) with a scale and any overrides. */
export const idle = (x: number, y: number, s: number, extra: Partial<Pose> = {}): Pose => ({
  ...basePose,
  x,
  y,
  scale: s,
  ...extra,
});

/** Comic speech bubble in screen space (call it OUTSIDE the camT group). */
export const Bubble: React.FC<{
  t: number;
  text: string;
  x: number;
  y: number;
  tx: number;
  ty: number;
  at: number;
  until: number;
  fs?: number;
  maxW?: number;
}> = ({ t, text, x, y, tx, ty, at, until, fs = 40, maxW = 560 }) => (
  <Say x={x} y={y} tx={tx} ty={ty} text={text} at={at} until={until} t={t} fs={fs} maxW={maxW} />
);

/** Screen projection of a world point for a camera at (cx, cy, s). */
export const scr = (wx: number, wy: number, cx: number, cy: number, s: number) => ({
  x: (wx - cx) * s + 960,
  y: (wy - cy) * s + 540,
});
