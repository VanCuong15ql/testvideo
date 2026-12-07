import React from 'react';
import {
  ShotProps,
  ShotMap,
  Pose,
  basePose,
  poseAt,
  kf,
  clamp,
  LEG_LEN,
  LOOKS,
  Hero,
  travel,
  turnPose,
  GasLot,
} from '../../engine';
import { NearFence } from '../fake3d/layers';

// RIG CHECK — one character, every action/pose/expression, for elbow + life review.
// Background is deliberately plain (GasLot + one foreground fence) so the rig reads clean.
// Beats: S1 expressions → S2 walk right → S3 walk left → S4 gestures → S5 turns + facing holds.

const PIP = LOOKS.pip;

const depthT = (cx: number, cy: number, s: number, z: number) =>
  `translate(960 540) scale(${s * z}) translate(${-cx} ${-cy})`;

const stand = (x: number, ground: number, s: number, extra: Partial<Pose> = {}): Pose => ({
  ...basePose, x, y: ground - LEG_LEN * s, scale: s, ...extra,
});

const Fade: React.FC<{ k: number }> = ({ k }) =>
  k > 0 ? <rect x={0} y={0} width={1920} height={1080} fill="#0E0C1E" opacity={clamp(k) * 0.96} /> : null;

/** Plain lot + optional character + light foreground. */
const Stage: React.FC<{ t: number; cam: { cx: number; cy: number; s: number }; who?: React.ReactNode; fence?: boolean }> = ({
  t, cam, who, fence = true,
}) => (
  <>
    <g transform={depthT(cam.cx, cam.cy, cam.s, 1)}>
      <GasLot t={t + 11} id="rc" />
      {who}
    </g>
    {fence ? (
      <g transform={depthT(cam.cx, cam.cy, cam.s, 1.45)}>
        <NearFence t={t} seed={5} />
      </g>
    ) : null}
  </>
);

// ---------- R1: every expression (0–4 s) ----------
// Pip centre frame, camera pushes in slowly; expr steps through the whole set.
const EXPRS: Pose['expr'][] = ['neutral', 'happy', 'smug', 'shock', 'worried', 'oops', 'cool', 'dizzy', 'tired'];
export const R1: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: 960, cy: kf(t, [[0, 580], [len, 555]]), s: kf(t, [[0, 1.35], [len, 1.55]]) };
  const keys = EXPRS.map((e, i) => ({ f: Math.round((i * len) / EXPRS.length), p: { expr: e } }));
  const pose = poseAt(t, [{ f: 0, p: stand(960, 880, 1.25, { look: 0 }) }, ...keys]);
  return (
    <>
      <Stage t={t} cam={cam} who={<Hero look={PIP} pose={pose} rimId="rimBlue" shadow={1} />} fence={false} />
      <Fade k={1 - t / 14} />
    </>
  );
};

// ---------- R2: walk right (4–8 s) ----------
// travel() facing +1 across the lot — elbow bend + no jitter check.
export const R2: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: kf(t, [[0, 960], [len, 980]]), cy: 560, s: 1.25 };
  const pose = travel(t, 640, 1280, {
    f0: 8, f1: len - 10, ground: 880, scale: 1.05, facing: 1,
    extra: { look: 0, expr: 'neutral' },
  });
  return <Stage t={t} cam={cam} who={<Hero look={PIP} pose={pose} rimId="rimBlue" shadow={1} />} />;
};

// ---------- R3: walk left (8–12 s) ----------
// Same walk mirrored — facing -1, the elbow-order fix check.
export const R3: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: kf(t, [[0, 960], [len, 940]]), cy: 560, s: 1.25 };
  const pose = travel(t, 1280, 640, {
    f0: 8, f1: len - 10, ground: 880, scale: 1.05, facing: -1,
    extra: { look: 0, expr: 'neutral' },
  });
  return <Stage t={t} cam={cam} who={<Hero look={PIP} pose={pose} rimId="rimBlue" shadow={1} />} />;
};

// ---------- R4: arm gestures (12–16 s) ----------
// Idle → wave → point → shrug → hop. Watch elbow direction on every key.
export const R4: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: 960, cy: kf(t, [[0, 575], [len, 560]]), s: kf(t, [[0, 1.3], [len, 1.45]]) };
  const baseY = 880 - LEG_LEN * 1.2;
  const pose = poseAt(t, [
    { f: 0, p: stand(960, 880, 1.2, { look: 0, expr: 'neutral' }) },
    // wave: upper arm up-forward, forearm folded up
    { f: 22, p: { armR: { a: 62, b: 42 }, handR: 'open', look: 0.3, expr: 'happy' } },
    { f: 44, p: { armR: { a: 62, b: 42 }, look: 0.3, expr: 'happy' } },
    // point: arm extended, hand kind 'point'
    { f: 66, p: { armR: { a: 88, b: -12 }, handR: 'point', look: 0.5, expr: 'neutral' } },
    { f: 86, p: { armR: { a: 88, b: -12 }, handR: 'point', look: 0.5, expr: 'neutral' } },
    // shrug: both arms half-up, worried face
    { f: 104, p: { armL: { a: 48, b: -18 }, armR: { a: 48, b: -18 }, handL: 'open', handR: 'open', look: 0, headTilt: 6, expr: 'worried' } },
    { f: 116, p: { armL: { a: 48, b: -18 }, armR: { a: 48, b: -18 }, handL: 'open', handR: 'open', look: 0, headTilt: 6, expr: 'worried' } },
    // hop: small jump, lands with a squash
    { f: 124, p: { y: baseY - 78, expr: 'happy', armL: { a: 20, b: -30 }, armR: { a: 20, b: -30 }, squash: 0.04 } },
    { f: 134, p: { y: baseY, squash: -0.12, expr: 'happy' } },
    { f: len, p: { y: baseY, squash: 0, expr: 'happy' } },
  ]);
  return <Stage t={t} cam={cam} who={<Hero look={PIP} pose={pose} rimId="rimBlue" shadow={1} />} />;
};

// ---------- R5: turns + facing holds (16–20 s) ----------
// turnPose left/right/front/back, then a long facing:-1 idle — THE elbow-order check.
export const R5: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: 960, cy: 575, s: 1.4 };
  const pose = poseAt(t, [
    { f: 0, p: stand(960, 880, 1.2, { look: 0, expr: 'neutral' }) },
    { f: 20, p: { ...turnPose('left'), look: -0.3, expr: 'neutral' } },
    { f: 40, p: { ...turnPose('right'), look: 0.3, expr: 'neutral' } },
    { f: 60, p: { ...turnPose('back'), expr: 'neutral' } },
    { f: 80, p: { ...turnPose('front'), look: 0, expr: 'neutral' } },
    // hold facing -1 (mirrored idle) — elbows must stay symmetric, not cross inward
    { f: 100, p: stand(960, 880, 1.2, { facing: -1, look: -0.2, expr: 'neutral' }) },
    // and back to facing +1 for comparison
    { f: 122, p: stand(960, 880, 1.2, { facing: 1, look: 0.2, expr: 'neutral' }) },
    { f: len, p: stand(960, 880, 1.2, { facing: 1, look: 0, expr: 'neutral' }) },
  ]);
  return <Stage t={t} cam={cam} who={<Hero look={PIP} pose={pose} rimId="rimBlue" shadow={1} />} fence={false} />;
};

export const shots: ShotMap = { R1, R2, R3, R4, R5 };
