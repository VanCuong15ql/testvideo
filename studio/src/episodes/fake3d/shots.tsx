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
  GasLot,
  GasStore,
  LotThroughGlass,
} from '../../engine';
import {
  FarTown,
  FarHorizon,
  RoadDressing,
  YardProps,
  CloseProps,
  NearFence,
  ExtremeDrift,
  CounterFront,
  NearShelf,
  StoreDressing,
  FloorBoxes,
  AirDust,
} from './layers';

// FAKE-3D DEMO — "cách 1": real depth inside the flat SVG pipeline.
//
// The trick is a multiplane camera. Every depth layer shares the same world anchor (cx, cy)
// but gets its own zoom factor z — far ≈0.58, mid = 1.0, near ≈1.7. Because
// screen = 960 + s·z·(world − anchor), any camera move (zoom or pan) makes the layers slide
// at different rates: the foreground rushes past like a real dolly. World coordinates are
// shared, so draw foreground layers oversized — their edges must never show.
//
// The exterior now stacks eight planes: town → far range → poles/sign → the lot itself →
// yard clutter → close props → snow fence → extreme drift. The interior stacks seven:
// store shell → wall dressing → staff → air dust → counter → floor boxes → shelf slab.
// On top of that: rim-light + contact shadow on every character (Hero's rimId/shadow props),
// blurred foreground occluders (Foreground), bokeh lights, and motivated camera moves only.

const PIP = LOOKS.pip;
const MO = LOOKS.mo;

/** Multiplane transform: shared anchor, per-layer depth zoom z, optional screen-space nudge. */
const depthT = (cx: number, cy: number, s: number, z: number, dx = 0, dy = 0) =>
  `translate(${960 + dx} ${540 + dy}) scale(${s * z}) translate(${-cx} ${-cy})`;

/** Feet-on-floor pose: pose.y sits LEG_LEN·scale above the ground line. */
const stand = (x: number, ground: number, s: number, extra: Partial<Pose> = {}): Pose => ({
  ...basePose,
  x,
  y: ground - LEG_LEN * s,
  scale: s,
  ...extra,
});

/** Full-frame fade, screen space — draw AFTER all depth layers. */
const Fade: React.FC<{ k: number; color?: string; max?: number }> = ({ k, color = '#0E0C1E', max = 0.96 }) =>
  k > 0 ? <rect x={0} y={0} width={1920} height={1080} fill={color} opacity={clamp(k) * max} /> : null;

/** The eight-plane exterior stack shared by S1, S2 and S4. */
const LotPlanes: React.FC<{ t: number; cam: { cx: number; cy: number; s: number }; chars?: React.ReactNode; fenceSeed?: number }> = ({
  t, cam, chars, fenceSeed = 3,
}) => (
  <>
    <g transform={depthT(cam.cx, cam.cy, cam.s, 0.58)}>
      <FarTown t={t} />
    </g>
    <g transform={depthT(cam.cx, cam.cy, cam.s, 0.72)}>
      <FarHorizon t={t} />
    </g>
    <g transform={depthT(cam.cx, cam.cy, cam.s, 0.86)}>
      <RoadDressing t={t} />
    </g>
    <g transform={depthT(cam.cx, cam.cy, cam.s, 1)}>
      <GasLot t={t} id="fk" />
      {chars}
    </g>
    <g transform={depthT(cam.cx, cam.cy, cam.s, 1.15)}>
      <YardProps t={t} />
    </g>
    <g transform={depthT(cam.cx, cam.cy, cam.s, 1.32)}>
      <CloseProps t={t} />
    </g>
    <g transform={depthT(cam.cx, cam.cy, cam.s, 1.45)}>
      <NearFence t={t} seed={fenceSeed} />
    </g>
    <g transform={depthT(cam.cx, cam.cy, cam.s, 1.7)}>
      <ExtremeDrift t={t} />
    </g>
  </>
);

// ---------- S1: Route 99 dolly-in (0–4 s) ----------
// Wide night lot. Camera pushes toward the pumps; every plane slides at its own rate.
export const S1: React.FC<ShotProps> = ({ t, len }) => {
  const cam = {
    cx: kf(t, [[0, 960], [len, 1035]]),
    cy: kf(t, [[0, 565], [len, 542]]),
    s: kf(t, [[0, 1.0], [len, 1.3]]),
  };
  const pose = poseAt(t, [
    { f: 0, p: stand(905, 878, 0.95, { look: 0.55, headTilt: -4, expr: 'neutral' }) },
    { f: len * 0.55, p: { look: 0.75, headTilt: -6, armR: { a: 24, b: -38 } } },
    { f: len, p: { look: 0.7, headTilt: -5, armR: { a: 18, b: -30 } } },
  ]);
  return (
    <>
      <LotPlanes t={t + 7} cam={cam} fenceSeed={3} chars={<Hero look={PIP} pose={pose} rimId="rimBlue" shadow={1} />} />
      <Fade k={1 - t / 14} />
    </>
  );
};

// ---------- S2: hero beat at the pumps (4–8 s) ----------
// Medium close-up. Slow push + slight pan; Pip looks up at the neon, half-wave.
// Mo crosses the storefront far behind — scale does the depth work inside the mid plane.
// Tight frame: the far ground planes sit off-frame, the fence still sweeps the bottom.
export const S2: React.FC<ShotProps> = ({ t, len }) => {
  const cam = {
    cx: kf(t, [[0, 985], [len, 1008]]),
    cy: kf(t, [[0, 602], [len, 566]]),
    s: kf(t, [[0, 1.5], [len, 1.78]]),
  };
  const pose = poseAt(t, [
    { f: 0, p: stand(985, 876, 1.12, { look: -0.35, expr: 'neutral' }) },
    { f: 42, p: { look: 0.55, headTilt: -6, expr: 'neutral' } },
    { f: 82, p: { look: 0.75, headTilt: -7, armR: { a: 60, b: -50 }, handR: 'open' } },
    { f: len, p: { look: 0.6, headTilt: -5, armR: { a: 30, b: -30 } } },
  ]);
  const mo = travel(t, 1380, 1560, {
    f0: 14, f1: len - 8, ground: 838, scale: 0.55, facing: 1,
    extra: { look: -0.4, expr: 'neutral' },
  });
  return (
    <>
      <LotPlanes
        t={t + 21}
        cam={cam}
        fenceSeed={8}
        chars={
          <>
            <Hero look={MO} pose={mo} rimId="rimBlue" shadow={0.6} />
            <Hero look={PIP} pose={pose} rimId="rimBlue" shadow={1} />
          </>
        }
      />
    </>
  );
};

// ---------- S3: GasStore interior multiplane (8–12 s) ----------
// Seven planes indoors: store shell z0.82 → wall dressing z0.92 → staff z1.0 →
// air dust z1.25 → counter z1.35 → floor boxes z1.5 → shelf slab z1.6.
// A lateral pan sells the depth.
export const S3: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 1030], [len, 872]]);
  const cy = kf(t, [[0, 562], [len, 584]]);
  const s = kf(t, [[0, 1.12], [len, 1.3]]);
  const mo = poseAt(t, [
    { f: 0, p: stand(1330, 812, 0.95, { facing: -1, look: 0.5, expr: 'neutral', armR: { a: 14, b: -20 } }) },
    { f: len * 0.5, p: { look: 0.3, headTilt: 3 } },
    { f: len, p: { look: 0.55, headTilt: -2, armR: { a: 20, b: -26 } } },
  ]);
  const pip = poseAt(t, [
    { f: 0, p: stand(1150, 810, 0.98, { facing: -1, look: 0.65, expr: 'happy' }) },
    { f: len * 0.45, p: { look: 0.4, headTilt: 4, armL: { a: 30, b: -30 } } },
    { f: len, p: { look: 0.5, headTilt: 3, armL: { a: 18, b: -20 } } },
  ]);
  return (
    <>
      {/* back plane: walls, glass, shelves */}
      <g transform={depthT(cx, cy, s, 0.82)}>
        <GasStore t={t + 33} id="fk3" tubes={0.9} neon={0.9}
          out={<LotThroughGlass t={t} neon={0.8} truck={false} />} />
      </g>
      {/* wall dressing just in front of the shell */}
      <g transform={depthT(cx, cy, s, 0.92)}>
        <StoreDressing t={t} />
      </g>
      {/* mid plane: the two staff behind the counter */}
      <g transform={depthT(cx, cy, s, 1)}>
        <Hero look={MO} pose={mo} rimId="rimR" shadow={0.8} />
        <Hero look={PIP} pose={pip} rimId="rimR" shadow={0.8} />
      </g>
      {/* dust motes hanging in the air between staff and counter */}
      <g transform={depthT(cx, cy, s, 1.22)}>
        <AirDust t={t} />
      </g>
      {/* near planes: counter face, floor boxes, shelf slab — each its own rate */}
      <g transform={depthT(cx, cy, s, 1.35)}>
        <CounterFront />
      </g>
      <g transform={depthT(cx, cy, s, 1.5)}>
        <FloorBoxes />
      </g>
      <g transform={depthT(cx, cy, s, 1.6, -60, 40)}>
        <NearShelf />
      </g>
    </>
  );
};

// ---------- S4: pull-back + walk-off (12–15 s) ----------
// Camera eases out while Pip and Mo cross the lot; same eight-plane exterior as S1.
// Ends on the bookend fade-to-dark.
export const S4: React.FC<ShotProps> = ({ t, len }) => {
  const cam = {
    cx: kf(t, [[0, 1000], [len, 956]]),
    cy: kf(t, [[0, 545], [len, 566]]),
    s: kf(t, [[0, 1.32], [len, 1.04]]),
  };
  const pip = travel(t, 780, 505, {
    f0: 6, f1: len - 20, ground: 882, scale: 0.95, facing: -1,
    extra: { look: -0.3, expr: 'neutral' },
  });
  const mo = travel(t, 1420, 1620, {
    f0: 30, f1: len - 30, ground: 840, scale: 0.55, facing: 1,
    extra: { look: -0.4, expr: 'neutral' },
  });
  return (
    <>
      <LotPlanes
        t={t + 55}
        cam={cam}
        fenceSeed={15}
        chars={
          <>
            <Hero look={MO} pose={mo} rimId="rimBlue" shadow={0.6} />
            <Hero look={PIP} pose={pip} rimId="rimBlue" shadow={1} />
          </>
        }
      />
      <Fade k={(t - (len - 24)) / 24} color="#14101E" max={0.85} />
    </>
  );
};

export const shots: ShotMap = { S1, S2, S3, S4 };
