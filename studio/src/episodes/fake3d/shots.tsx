import React from 'react';
import {
  ShotProps,
  ShotMap,
  Pose,
  basePose,
  poseAt,
  kf,
  clamp,
  rnd,
  LEG_LEN,
  LOOKS,
  Hero,
  travel,
  Bokeh,
  Foreground,
  GasLot,
  GasStore,
  LotThroughGlass,
} from '../../engine';

// FAKE-3D DEMO — "cách 1": real depth inside the flat SVG pipeline.
//
// The trick is a multiplane camera. Every depth layer shares the same world anchor (cx, cy)
// but gets its own zoom factor z — far ≈0.72, mid = 1.0, near ≈1.4–1.6. Because
// screen = 960 + s·z·(world − anchor), any camera move (zoom or pan) makes the layers slide
// at different rates: the foreground rushes past like a real dolly. World coordinates are
// shared, so draw foreground layers oversized — their edges must never show.
//
// On top of that: rim-light + contact shadow on every character (Hero's rimId/shadow props),
// blurred foreground occluders (Foreground), bokeh lights, and motivated camera moves only
// (push toward what the shot is about, never random drift).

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

// ---------- shared depth layers ----------

/** Extra-far silhouettes (z≈0.72): a second, darker range behind GasLot's own ridge plus a
 *  water tower and silo — drawn after GasLot (its sky is opaque) but kept darker and
 *  lower so they read as beyond it. Base lines hide behind the near ridge (~y 615). */
const FarHorizon: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <path
      d="M -700 615 L -420 572 L -120 602 L 240 556 L 620 596 L 980 562 L 1330 600 L 1720 566 L 2120 602 L 2560 572 L 2950 606 L 2950 640 L -700 640 Z"
      fill="#12102A"
      opacity={0.9}
    />
    {/* water tower with a blinking beacon */}
    <g transform="translate(2050 430)" opacity={0.95}>
      <line x1={-36} y1={180} x2={0} y2={-8} stroke="#12102A" strokeWidth={7} />
      <line x1={36} y1={180} x2={0} y2={-8} stroke="#12102A" strokeWidth={7} />
      <line x1={0} y1={180} x2={0} y2={-8} stroke="#12102A" strokeWidth={5} />
      <rect x={-46} y={-58} width={92} height={52} rx={9} fill="#12102A" />
      <path d="M -46 -32 L 0 -58 L 46 -32 Z" fill="#12102A" />
      <circle cx={0} cy={-74} r={5.5} fill="#FF4A3D" opacity={Math.sin(t * 0.13) > 0.55 ? 0.95 : 0.12} />
    </g>
    {/* silo cluster */}
    <g transform="translate(300 615)" opacity={0.9}>
      <rect x={-30} y={-128} width={60} height={128} rx={12} fill="#12102A" />
      <path d="M -34 -128 L 0 -162 L 34 -128 Z" fill="#12102A" />
      <rect x={42} y={-98} width={44} height={98} rx={9} fill="#12102A" />
      <path d="M 40 -98 L 64 -122 L 88 -98 Z" fill="#12102A" />
    </g>
  </g>
);

/** Near plane (z≈1.45): a snow fence sweeping the bottom of frame plus big soft flakes
 *  and warm bokeh — all blurred, all oversized so edges never show. */
const NearFence: React.FC<{ t: number; seed?: number }> = ({ t, seed = 3 }) => (
  <Foreground blur={10}>
    <g>
      {/* ground-level snowbank */}
      <path
        d="M -900 1330 C -300 1150 300 1250 900 1180 S 2100 1150 3050 1260 L 3050 1850 L -900 1850 Z"
        fill="#080614"
      />
      {/* fence posts + rails + a sagging wire */}
      {[0, 1, 2, 3, 4].map((i) => {
        const fx = 380 + i * 320;
        const top = 980 - (520 + (i % 2) * 70);
        return (
          <g key={i}>
            <rect x={fx - 15} y={top} width={30} height={1250 - top} fill="#080614" />
            <path d={`M ${fx - 15} ${top} L ${fx} ${top - 46} L ${fx + 15} ${top} Z`} fill="#080614" />
          </g>
        );
      })}
      <rect x={330} y={742} width={1560} height={20} fill="#080614" />
      <rect x={410} y={884} width={1500} height={15} fill="#080614" />
      <path d="M 330 690 Q 1050 620 1900 700" stroke="#080614" strokeWidth={5} fill="none" />
      {/* big soft flakes close to the lens */}
      {Array.from({ length: 7 }, (_, i) => {
        const fx = -200 + rnd(seed, i) * 1800 + Math.sin(t * 0.03 + i * 2.1) * 60;
        const fy = 150 + ((rnd(seed + 1, i) * 900 + t * (26 + rnd(seed + 2, i) * 30)) % 1000);
        return <circle key={i} cx={fx} cy={fy} r={12 + rnd(seed + 3, i) * 16} fill="#DCE8FF" opacity={0.07 + rnd(seed + 4, i) * 0.08} />;
      })}
      {/* warm bokeh from the store windows */}
      <Bokeh seed={seed + 9} n={8} x0={500} y0={380} w={1200} h={320} t={t} o={0.16} />
    </g>
  </Foreground>
);

/** Convenience-store counter front + a few props — the fake3d near-layer occluder.
 *  (route99 has richer versions in its shots/common; this is the demo minimum.) */
const CounterFront: React.FC = () => (
  <g>
    <polygon points="960,700 1900,640 2320,780 960,860" fill="#4A3A2C" stroke="#0D0A14" strokeWidth={5} />
    <polygon points="960,690 1900,632 2320,770 960,850" fill="#6E5638" stroke="#0D0A14" strokeWidth={5} />
    {/* register + coffee + ledger silhouettes on the counter top */}
    <g transform="translate(1560 660)">
      <rect x={-70} y={-56} width={140} height={60} rx={8} fill="#8A4A3A" stroke="#0D0A14" strokeWidth={4} />
      <rect x={-52} y={-44} width={104} height={30} rx={4} fill="#1E1A26" />
      <text x={0} y={-22} textAnchor="middle" fontFamily="monospace" fontSize={14} fill="#8FD3FF">$0.00</text>
    </g>
    <g transform="translate(1760 640)">
      <rect x={-58} y={-34} width={116} height={36} rx={10} fill="#1C1A22" stroke="#000" strokeWidth={3} />
      <rect x={-40} y={-24} width={80} height={14} rx={4} fill="#2A2836" />
      <path d="M -58 -26 q -30 -8 -34 -30" fill="none" stroke="#1C1A22" strokeWidth={6} strokeLinecap="round" />
    </g>
    <g transform="translate(1420 646) rotate(-4)">
      <rect x={-64} y={-26} width={128} height={34} rx={6} fill="#5A3A24" stroke="#0D0A14" strokeWidth={4} />
      <rect x={-56} y={-20} width={112} height={22} rx={3} fill="#F4EEE0" opacity={0.9} />
      <line x1={-44} y1={-12} x2={44} y2={-12} stroke="#3A3448" strokeWidth={2.5} />
      <line x1={-44} y1={-4} x2={30} y2={-4} stroke="#3A3448" strokeWidth={2.5} />
    </g>
  </g>
);

/** Big blurred shelf unit hugging the left edge — the deepest foreground layer in F3. */
const NearShelf: React.FC = () => (
  <Foreground blur={16}>
    <g>
      <rect x={-650} y={150} width={820} height={1500} fill="#070512" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={-650} y={330 + i * 300} width={820} height={16} fill="#0D0A1A" />
      ))}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-560 + i * 190} y={430 + (i % 2) * 60} width={120} height={110} rx={6} fill="#141126" />
      ))}
    </g>
  </Foreground>
);

// ---------- S1: Route 99 dolly-in (0–4 s) ----------
// Wide night lot. Camera pushes toward the pumps; far range crawls, fence rails sweep.
export const S1: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 960], [len, 1035]]);
  const cy = kf(t, [[0, 565], [len, 542]]);
  const s = kf(t, [[0, 1.0], [len, 1.3]]);
  const pose = poseAt(t, [
    { f: 0, p: stand(905, 878, 0.95, { look: 0.55, headTilt: -4, expr: 'neutral' }) },
    { f: len * 0.55, p: { look: 0.75, headTilt: -6, armR: { a: 24, b: -38 } } },
    { f: len, p: { look: 0.7, headTilt: -5, armR: { a: 18, b: -30 } } },
  ]);
  return (
    <>
      <g transform={depthT(cx, cy, s, 0.72)}>
        <FarHorizon t={t} />
      </g>
      <g transform={depthT(cx, cy, s, 1)}>
        <GasLot t={t + 7} id="fk1" />
        <Hero look={PIP} pose={pose} rimId="rimBlue" shadow={1} />
      </g>
      <g transform={depthT(cx, cy, s, 1.45)}>
        <NearFence t={t} />
      </g>
      <Fade k={1 - t / 14} />
    </>
  );
};

// ---------- S2: hero beat at the pumps (4–8 s) ----------
// Medium close-up. Slow push + slight pan; Pip looks up at the neon, half-wave.
// Mo crosses the storefront far behind — scale does the depth work inside the mid plane.
export const S2: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 985], [len, 1008]]);
  const cy = kf(t, [[0, 602], [len, 566]]);
  const s = kf(t, [[0, 1.5], [len, 1.78]]);
  const pose = poseAt(t, [
    { f: 0, p: stand(985, 876, 1.12, { look: -0.35, expr: 'neutral' }) },
    { f: 42, p: { look: 0.55, headTilt: -6, expr: 'neutral' } },
    { f: 82, p: { look: 0.75, headTilt: -7, armR: { a: 46, b: -46 }, handR: 'open' } },
    { f: len, p: { look: 0.6, headTilt: -5, armR: { a: 22, b: -24 } } },
  ]);
  const mo = travel(t, 1380, 1560, {
    f0: 14, f1: len - 8, ground: 838, scale: 0.55, facing: 1,
    extra: { look: -0.4, expr: 'neutral' },
  });
  return (
    <>
      <g transform={depthT(cx, cy, s, 0.72)}>
        <FarHorizon t={t + 40} />
      </g>
      <g transform={depthT(cx, cy, s, 1)}>
        <GasLot t={t + 21} id="fk2" />
        <Hero look={MO} pose={mo} rimId="rimBlue" shadow={0.6} />
        <Hero look={PIP} pose={pose} rimId="rimBlue" shadow={1} />
      </g>
      <g transform={depthT(cx, cy, s, 1.6, 0, 30)}>
        <NearFence t={t + 90} seed={8} />
      </g>
    </>
  );
};

// ---------- S3: GasStore interior multiplane (8–12 s) ----------
// Three planes indoors: back wall/glass at z 0.88, staff at z 1.0, counter face at z 1.35
// plus a blurred shelf slab on the deepest near plane. A lateral pan sells the depth.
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
      <g transform={depthT(cx, cy, s, 0.88)}>
        <GasStore t={t + 33} id="fk3" tubes={0.9} neon={0.9}
          out={<LotThroughGlass t={t} neon={0.8} truck={false} />} />
      </g>
      {/* mid plane: the two staff behind the counter */}
      <g transform={depthT(cx, cy, s, 1)}>
        <Hero look={MO} pose={mo} rimId="rimR" shadow={0.8} />
        <Hero look={PIP} pose={pip} rimId="rimR" shadow={0.8} />
      </g>
      {/* near planes: counter face sweeps one rate, shelf slab another */}
      <g transform={depthT(cx, cy, s, 1.35)}>
        <CounterFront />
      </g>
      <g transform={depthT(cx, cy, s, 1.6, -60, 40)}>
        <NearShelf />
      </g>
    </>
  );
};

// ---------- S4: pull-back + walk-off (12–15 s) ----------
// Camera eases out while Pip walks the lot; same three-plane exterior as S1.
// Ends on the bookend fade-to-dark.
export const S4: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 1000], [len, 956]]);
  const cy = kf(t, [[0, 545], [len, 566]]);
  const s = kf(t, [[0, 1.32], [len, 1.04]]);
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
      <g transform={depthT(cx, cy, s, 0.72)}>
        <FarHorizon t={t + 80} />
      </g>
      <g transform={depthT(cx, cy, s, 1)}>
        <GasLot t={t + 55} id="fk4" />
        <Hero look={MO} pose={mo} rimId="rimBlue" shadow={0.6} />
        <Hero look={PIP} pose={pip} rimId="rimBlue" shadow={1} />
      </g>
      <g transform={depthT(cx, cy, s, 1.45)}>
        <NearFence t={t + 140} seed={15} />
      </g>
      <Fade k={(t - (len - 24)) / 24} color="#14101E" max={0.85} />
    </>
  );
};

export const shots: ShotMap = { S1, S2, S3, S4 };
