import React from 'react';
import {
  clamp, rnd, depthT, LEG_LEN,
  Foreground, Bokeh, Dust, Snow,
} from '../../../engine';
import type { Pose } from '../../../engine';

// Fake-3D multiplane dressing for "INTERSTATE 99 – THE RULES WERE CHANGED" (interstate99).
// Same trick as episodes/fake3d: every depth plane shares the shot's camera anchor (cx, cy)
// but carries its own zoom z, so camera moves slide the layers at different rates.
// Depth sizing is AUTOMATIC: zAt(y) derives a plane's zoom from its world ground-y —
// nothing near/far is hand-tuned. Characters get charZ(feetY(pose)) per frame.

const INK = '#0D0A14';

export interface Cam { cx: number; cy: number; s: number }

/** World → screen through a depth plane (cam + z). */
export const scrZ = (cam: Cam, z: number, wx: number, wy: number): [number, number] => [
  960 + cam.s * z * (wx - cam.cx),
  540 + cam.s * z * (wy - cam.cy),
];

/** Feet (ground contact) world-y of a pose: pose.y is the hip, legs hang LEG_LEN·scale below. */
export const feetY = (p: Pose): number => p.y + LEG_LEN * p.scale;

/** Automatic depth sizing: world ground-y → plane zoom. Far horizon ≈0.72, front lens ≈1.45.
 *  y0/y1 = the world-y band that maps to z0/z1; results clamp just past both ends. */
export const zAt = (y: number, z0 = 0.9, z1 = 1.45, y0 = 660, y1 = 1240): number =>
  clamp(z0 + (z1 - z0) * ((y - y0) / (y1 - y0)), z0 * 0.92, z1 * 1.06);

/** Character plane zoom from feet depth — auto near/far size per frame. Calibrated so a
 *  character standing at the counter line (feet ≈950) sits at z≈1.0, the Say-tail plane. */
export const charZ = (feet: number): number => zAt(feet, 0.97, 1.12, 880, 1180);

// ---------- named plane presets ----------
// Lot (exterior): set .96, haze .7 (translucent, drawn after the set), props via zAt,
// yard dressing ≈1.15, foreground drift 1.52.
export const ZL = { haze: 0.7, set: 0.96, yard: 1.15, fg: 1.52 } as const;
// Store (interior): shell .88, characters 1.0 (charZ hovers ~1.0), air 1.12, counter 1.2, fg 1.48.
export const ZI = { shell: 0.88, char: 1.0, air: 1.12, counter: 1.2, fg: 1.48 } as const;
// Stockroom corridor: hall .86, characters 1.0, air 1.1, near jamb 1.3, fg 1.55.
export const ZH = { hall: 0.86, char: 1.0, air: 1.1, near: 1.3, fg: 1.55 } as const;

/** Depth-of-field: plane zoom distance from the focus plane → blur radius (engine blur3/6/10).
 *  Keeps the subject plane sharp while near/far planes soften — pairs with multiplane fake-3D. */
export const dofBlur = (z: number, focus = 1.0): number | undefined => {
  const d = Math.abs(z - focus);
  return d > 0.45 ? 10 : d > 0.25 ? 6 : d > 0.12 ? 3 : undefined;
};

/** One depth plane: <DG cam={cam} z={ZI.counter}>…</DG>. `blur` = engine blurN id number. */
export const DG: React.FC<{ cam: Cam; z: number; dx?: number; dy?: number; blur?: number; children?: React.ReactNode }> = ({
  cam, z, dx = 0, dy = 0, blur, children,
}) => (
  <g transform={depthT(cam.cx, cam.cy, cam.s, z, dx, dy)} filter={blur ? `url(#blur${blur})` : undefined}>
    {children}
  </g>
);

// ---------- EXTERIOR planes ----------

/** z≈0.7 — far haze bank: slow blowing snow sheets + a ghost ridge, drawn OVER the set
 *  (the set's sky is opaque) but translucent so it reads as distance, not foreground. */
export const LotHaze: React.FC<{ t: number; o?: number }> = ({ t, o = 1 }) => {
  const drift = (t * 26) % 700;
  return (
    <g opacity={o}>
      {/* ghost far ridge above the lot's own ridge line */}
      <path
        d="M -500 596 L 100 566 L 420 592 L 760 560 L 1120 590 L 1480 564 L 1840 594 L 2240 568 L 2700 596 L 2700 640 L -500 640 Z"
        fill="#0A0818"
        opacity={0.5}
      />
      {/* two translucent snow sheets sliding at different rates */}
      <rect x={-500 + drift} y={540} width={1400} height={120} fill="#C9D4EE" opacity={0.05} />
      <rect x={-900 + ((t * 14) % 900)} y={580} width={1800} height={140} fill="#C9D4EE" opacity={0.045} />
      {/* fine far flakes, slower + smaller than the set's own snow */}
      <Snow t={t * 0.55} n={46} o={0.3} wind={10} x0={-500} y0={480} w={2900} h={260} />
    </g>
  );
};

/** z≈1.15 — yard dressing on the near lot: oil drum, crate stack, cone, pallet. */
export const LotYard: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <g>
    {/* left cluster by the pumps */}
    <g transform="translate(430 1080)">
      <ellipse cx={0} cy={8} rx={58} ry={10} fill="#000" opacity={0.35} />
      <rect x={-46} y={-120} width={92} height={126} rx={10} fill="#7A2E22" stroke={INK} strokeWidth={4} />
      <rect x={-46} y={-92} width={92} height={12} fill="#5A2018" />
      <rect x={-46} y={-48} width={92} height={12} fill="#5A2018" />
      <ellipse cx={0} cy={-120} rx={46} ry={11} fill="#A8503C" stroke={INK} strokeWidth={4} />
      {/* crate leaning on it */}
      <g transform="translate(-120 -30) rotate(-8)">
        <rect x={-56} y={-116} width={112} height={112} rx={4} fill="#5A4630" stroke={INK} strokeWidth={4} />
        <line x1={-56} y1={-60} x2={56} y2={-60} stroke={INK} strokeWidth={4} />
        <line x1={-56} y1={-4} x2={56} y2={-4} stroke={INK} strokeWidth={4} />
      </g>
    </g>
    {/* right cluster: cone + tire stack + flattened box */}
    <g transform="translate(1780 1100)">
      <ellipse cx={0} cy={8} rx={80} ry={12} fill="#000" opacity={0.35} />
      <path d="M -24 0 L -11 -128 L 11 -128 L 24 0 Z" fill="#C96A28" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-16} y={-76} width={32} height={16} fill="#EDE4D0" />
      <rect x={-26} y={-8} width={52} height={10} rx={4} fill="#8A4A20" stroke={INK} strokeWidth={3} />
      <g transform="translate(150 -14)">
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${(i % 2) * 8} ${-i * 26}) rotate(${i * 14})`}>
            <circle r={34} fill="#16121E" stroke="#2A2438" strokeWidth={6} />
            <circle r={15} fill="#0C0A14" stroke="#2A2438" strokeWidth={4} />
          </g>
        ))}
      </g>
      <g transform="translate(-140 -18) rotate(6)">
        <rect x={-70} y={-60} width={140} height={64} rx={4} fill="#6E5638" stroke={INK} strokeWidth={4} />
        <line x1={-70} y1={-28} x2={70} y2={-28} stroke={INK} strokeWidth={3} />
      </g>
    </g>
    {/* snow sacks by the pumps */}
    <g transform="translate(1240 1130)" opacity={0.95}>
      <path d="M -60 0 Q -66 -60 -20 -78 Q 10 -92 44 -70 Q 70 -50 56 0 Z" fill="#1C1A2E" stroke={INK} strokeWidth={4} />
      <path d="M -20 -78 Q 6 -96 30 -80" stroke="#3A3654" strokeWidth={5} fill="none" />
    </g>
  </g>
);

/** z≈1.52 — extreme foreground: snow drift bank + fence posts sweeping the bottom edge.
 *  Drawn oversized; a slow wind shoves the drift lumps. */
export const LotDrift: React.FC<{ t: number; seed?: number }> = ({ t, seed = 3 }) => {
  const shove = Math.sin(t * 0.05 + seed) * 30;
  return (
    <Foreground blur={8}>
      <g>
        {/* ground-level snowbank, lumpy near edge */}
        <path
          d={`M -900 1420 C -300 ${1320 - shove} 300 ${1380 + shove} 900 1300 S 2100 1290 3050 1380 L 3050 1900 L -900 1900 Z`}
          fill="#0A0818"
        />
        {/* fence posts + two rails + sagging wire */}
        {[0, 1, 2, 3, 4].map((i) => {
          const fx = 260 + i * 380 + (i % 2) * 60;
          const top = 1080 - (560 + (i % 2) * 80);
          return (
            <g key={i}>
              <rect x={fx - 14} y={top} width={28} height={1400 - top} fill="#0A0818" />
              <path d={`M ${fx - 14} ${top} L ${fx} ${top - 44} L ${fx + 14} ${top} Z`} fill="#0A0818" />
            </g>
          );
        })}
        <rect x={-900} y={1180} width={3900} height={16} fill="#0A0818" transform="rotate(-2 960 1188)" />
        <rect x={-900} y={1330} width={3900} height={20} fill="#0A0818" transform="rotate(-2 960 1340)" />
        <path d="M -900 1210 Q 960 1330 2850 1180" stroke="#0A0818" strokeWidth={6} fill="none" />
        {/* fast near flakes */}
        <Snow t={t * 1.7} n={70} o={0.85} wind={80} x0={-500} y0={900} w={2900} h={700} />
      </g>
    </Foreground>
  );
};

// ---------- INTERIOR planes ----------

/** z≈1.12 — dust motes hanging in the air between the characters and the counter. */
export const StoreAir: React.FC<{ t: number; seed?: number; o?: number }> = ({ t, seed = 5, o = 0.5 }) => (
  <g>
    <Dust t={t} seed={seed} x0={420} y0={300} w={1500} h={560} n={30} o={o * 0.5} />
    {/* a few larger, closer motes catching the tube light */}
    {Array.from({ length: 12 }, (_, i) => {
      const mx = 520 + rnd(seed + 9, i) * 1300;
      const my = 340 + rnd(seed + 4, i) * 480;
      const tw = 0.5 + 0.5 * Math.sin(t * 0.3 + i * 1.9);
      return <circle key={i} cx={mx + Math.sin(t * 0.11 + i) * 22} cy={my + Math.cos(t * 0.09 + i * 2) * 14} r={2.5 + rnd(seed + 2, i) * 4} fill="#FFE9B0" opacity={0.28 * tw * o} />;
    })}
  </g>
);

/** z≈1.48 — extreme foreground inside the store: shelf unit edge bottom-left,
 *  a hanging strap/sign edge top-right, all dark and soft. */
export const StoreFg: React.FC<{ t?: number; seed?: number }> = ({ t = 0, seed = 7 }) => {
  const sway = Math.sin(t * 0.06 + seed) * 10;
  return (
    <Foreground blur={9}>
      <g>
        {/* shelf unit intruding from bottom-left */}
        <g transform="translate(-160 1560)">
          <rect x={-60} y={-900} width={560} height={980} rx={8} fill="#0C0A16" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-30} y={-760 + i * 250} width={500} height={18} fill="#141126" />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={-16 + (i % 3) * 160} y={-730 + Math.floor(i / 3) * 250} width={60} height={70} rx={4} fill="#1C1830" />
          ))}
        </g>
        {/* hanging promo strap top-right, swaying */}
        <g transform={`translate(2150 60) rotate(${sway * 0.4})`}>
          <line x1={0} y1={-80} x2={0} y2={0} stroke="#0C0A16" strokeWidth={8} />
          <rect x={-90} y={0} width={180} height={300} rx={10} fill="#0C0A16" />
          <rect x={-70} y={40} width={140} height={16} fill="#1C1830" />
          <rect x={-70} y={80} width={100} height={16} fill="#1C1830" />
          <rect x={-70} y={150} width={140} height={60} rx={6} fill="#221C3A" />
        </g>
      </g>
    </Foreground>
  );
};

/** Warm bokeh cluster for the counter lamp — draw on the air plane. */
export const CounterBokeh: React.FC<{ t: number; x?: number; y?: number; o?: number }> = ({ t, x = 1200, y = 620, o = 0.5 }) => (
  <Bokeh seed={31} n={7} x0={x - 260} y0={y - 220} w={520} h={440} t={t} o={o * 0.4} />
);

// ---------- STOCKROOM HALL planes ----------

/** z≈1.1 — dust in the corridor air. */
export const HallAir: React.FC<{ t: number; o?: number }> = ({ t, o = 0.5 }) => (
  <Dust t={t} seed={17} x0={500} y0={320} w={1400} h={520} n={22} o={o * 0.4} />
);

/** z≈1.3 — near corridor jambs: dark wall edges + doorframe silhouette sweeping the sides. */
export const HallJamb: React.FC = () => (
  <Foreground blur={8}>
    <g>
      {/* left wall edge rushing past */}
      <path d="M -500 220 L 420 300 L 420 1400 L -500 1500 Z" fill="#08060F" />
      {/* right wall edge */}
      <path d="M 2900 240 L 2380 320 L 2380 1420 L 2900 1520 Z" fill="#08060F" />
      {/* floor edge bottom */}
      <path d="M -500 1380 L 2900 1300 L 2900 1700 L -500 1700 Z" fill="#08060F" opacity={0.9} />
      {/* hanging cable + tag near the lens */}
      <path d="M 2080 -60 q 30 160 -10 300" stroke="#08060F" strokeWidth={10} fill="none" />
      <rect x={2040} y={240} width={70} height={46} rx={6} fill="#0E0C18" />
    </g>
  </Foreground>
);
