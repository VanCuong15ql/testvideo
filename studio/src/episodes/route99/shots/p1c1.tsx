import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p1c1 — COLD OPEN (P1S1–P1S10, 0–39.7 s).
// Design: interior POV through the storefront glass. Depth: dark store shell → glass band
// (snow lot + black truck + headlights) → Caleb silhouette mid-ground behind counter →
// foreground counter edge + falling-snow bokeh. Keyframe budget per shot: pose keys (Caleb's
// freeze/twitch), motivated camera (slow push toward glass, punch on the hand), prop motion
// (snow, neon flicker, headlight haze, blood drip), particles (Snow, Dust, drips).

const {GasLot, 
  GasStore, LotThroughGlass, BlackTruck, Snow, NeonOpen, Glow, Dust, Foreground,
  CALEB, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, shake, rnd, settle,
  poseAt, faceAt, idle, joints, toWorld, Hero, Say, Tag, Sparkle,
  BloodyHand, GlassClaws, FadeBlack, DreadPulse, INK,
} = K;

/** Caleb as a dim silhouette behind the counter — mostly rim + eyes catching window light. */
const calebSil = (t: number, x: number, y: number, s: number, extra: Partial<Pose> = {}): Pose => ({
  ...idle(x, y, s, {
    look: -0.8, expr: 'shock', armL: { a: 12, b: -10 }, armR: { a: 14, b: -12 },
    ...extra,
  }),
  ...faceAt(t, [[0, 'shock']]),
});

// ---------- P1S1: 02:16:58 (0–2.7 s) — fade from black, first dread ----------
export const P1S1: React.FC<ShotProps> = ({ t, len }) => {
  const pose = calebSil(t, 1400, 720, 0.92);
  return (
    <>
      <g transform={camT(1180, 560, kf(t, [[0, 1.0], [len, 1.12]]))}>
        <GasStore t={t + 11} id="gs1" dark={0.8} tubes={0.2} out={<LotThroughGlass t={t} truck neon={0.4} dark={0.7} />} />
        <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
        <K.CounterFace />
        <K.CounterProps t={t} dark={0.9} />
        <Dust t={t} seed={3} x0={500} y0={350} w={1400} h={400} n={18} o={0.3} />
      </g>
      <FadeBlack k={1 - t / 16} />
      {/* time readout chip */}
      <Tag x={960} y={120} t={t - 4} text="02:16:58" w={300} />
    </>
  );
};

// ---------- P1S2: through the glass — Route 99 + the glass itself (2.7–7.1 s) ----------
export const P1S2: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1180], [len, 1120]]), kf(t, [[0, 500], [len, 490]]), kf(t, [[0, 1.35], [len, 1.6]]))}>
      <GasStore t={t + 21} id="gs2" dark={0.55} tubes={0.5}
        out={
          <g>
            <rect x={480} y={310} width={840} height={350} fill="#101426" />
            <Snow t={t} n={60} o={0.8} wind={40} x0={480} y0={310} w={840} h={350} />
            <rect x={480} y={520} width={840} height={140} fill="#5A6490" opacity={0.85} />
            <rect x={480} y={600} width={840} height={60} fill="#23253A" />
            {/* the truck parked at pump 4, headlights on */}
            <g transform="translate(760 585) scale(0.62)">
              <BlackTruck x={0} y={0} s={1} lights={1} id="gs2tk" />
            </g>
            <rect x={480} y={310} width={840} height={350} fill="#FF3B30" opacity={0.04} style={{ mixBlendMode: 'screen' }} />
          </g>
        } />
      {/* Caleb's shoulder silhouette bottom-right, out of focus */}
      <g opacity={0.85}>
        <path d="M 1750 1080 Q 1780 700 1900 640 L 2320 620 L 2320 1080 Z" fill="#0E0C1E" />
      </g>
    </g>
  );
};

// ---------- P1S3: the blizzard screams (7.1–12.2 s) — glass-wide, snow fury ----------
export const P1S3: React.FC<ShotProps> = ({ t, len }) => {
  const gust = Math.sin(t * 0.07) * 30;
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 500], [len, 470]]), kf(t, [[0, 1.05], [len, 1.22]]))}>
      <GasStore t={t + 33} id="gs3" dark={0.62} tubes={0.4}
        out={
          <g>
            <rect x={480} y={310} width={840} height={350} fill="#0E1226" />
            <Snow t={t * 1.6} n={130} o={0.95} wind={70 + gust} x0={480} y0={310} w={840} h={350} />
            <rect x={480} y={520} width={840} height={140} fill="#46508A" opacity={0.7} />
            <rect x={480} y={600} width={840} height={60} fill="#1B1D33" />
            <g transform={`translate(${700 + Math.sin(t * 0.05) * 8} 585) scale(0.6)`}>
              <BlackTruck x={0} y={0} s={1} lights={1} id="gs3tk" />
            </g>
          </g>
        } />
      {/* interior darkness pressing in */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0E0C1E" opacity={0.18} />
      <Dust t={t} seed={9} x0={500} y0={330} w={1400} h={380} n={26} o={0.35} />
    </g>
  );
};

// ---------- P1S4: Caleb frozen (12.2–17.9 s) — medium close, face half-lit ----------
export const P1S4: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(1360, 726, 1.15, { look: -0.7, expr: 'neutral', armL: { a: 10, b: -8 }, armR: { a: 12, b: -10 } }) },
    { f: len * 0.45, p: { expr: 'shock', headTilt: -4, armR: { a: 30, b: -14 } }, ease: easeOut },
    { f: len, p: { expr: 'shock', armR: { a: 24, b: -10 }, look: -0.85 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1330], [len, 1310]]), kf(t, [[0, 590], [len, 575]]), kf(t, [[0, 1.7], [len, 1.95]]))}>
      <GasStore t={t + 44} id="gs4" dark={0.5} tubes={0.6}
        out={<LotThroughGlass t={t} truck neon={0.8} dark={0.4} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <K.CounterProps t={t} dark={0.4} />
      {/* headlight glare washing over him */}
      <rect x={480} y={310} width={840} height={350} fill="#FFF6DC" opacity={0.05 + 0.02 * Math.sin(t * 0.3)} style={{ mixBlendMode: 'screen' }} />
      <Glow x={1000} y={520} r={300} o={0.2} />
    </g>
  );
};

// ---------- P1S5: the truck at pump 4 (17.9–22.8 s) — exterior GasLot ----------
export const P1S5: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 960]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.0], [len, 1.18]]))}>
      <GasLot t={t + 55} id="lot1" neon={0.7} />
      {/* the truck rolls in and settles at pump 4 */}
      <g transform={`translate(${kf(t, [[0, 1500], [len * 0.4, 1050], [len, 1050]])} ${kf(t, [[0, 800], [len, 795]])}) scale(0.9)`}>
        <BlackTruck x={0} y={0} s={1} lights={1} id="lot1tk" />
      </g>
      <Snow t={t * 1.2} n={130} o={0.9} wind={44} />
      <DreadPulse t={t} from={0} o={0.12} />
    </g>
  );
};

// ---------- P1S6: headlights bleach the counter (22.8–27.3 s) — interior wide ----------
export const P1S6: React.FC<ShotProps> = ({ t, len }) => {
  const pose = calebSil(t, 1420, 724, 0.95, { look: -0.9 });
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1100]]), kf(t, [[0, 560], [len, 540]]), kf(t, [[0, 1.15], [len, 1.3]]))}>
      <GasStore t={t + 66} id="gs6" dark={0.35} tubes={1}
        out={
          <g>
            <rect x={480} y={310} width={840} height={350} fill="#0E1226" />
            <Snow t={t} n={50} o={0.8} wind={36} x0={480} y0={310} w={840} h={350} />
            <rect x={480} y={520} width={840} height={140} fill="#5A6490" opacity={0.85} />
            <rect x={480} y={600} width={840} height={60} fill="#23253A" />
            <g transform="translate(800 580) scale(0.6)"><BlackTruck x={0} y={0} s={1} lights={1} id="gs6tk" /></g>
            {/* twin headlight beams through the glass */}
            <polygon points="830,585 480,660 480,310 900,470" fill="#FFF6DC" opacity={0.12} style={{ mixBlendMode: 'screen' }} />
            <polygon points="1000,585 1320,660 1320,310 960,470" fill="#FFF6DC" opacity={0.12} style={{ mixBlendMode: 'screen' }} />
          </g>
        } />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <K.CounterProps t={t} dark={0.2} />
      {/* the room bleached white */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#FFF6DC" opacity={0.05} style={{ mixBlendMode: 'screen' }} />
    </g>
  );
};

// ---------- P1S7: the room goes white (27.3–29.3 s) — tight on the lit interior ----------
export const P1S7: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 990]]), kf(t, [[0, 520], [len, 505]]), kf(t, [[0, 1.4], [len, 1.55]]))}>
      <GasStore t={t + 77} id="gs7" dark={0.15} tubes={1}
        out={<LotThroughGlass t={t} truck neon={0.9} dark={0.1} />} />
      <Glow x={960} y={500} r={500} o={0.3} />
      <Glow x={1400} y={600} r={300} o={0.22} />
      <Dust t={t} seed={14} x0={500} y0={340} w={1500} h={400} n={40} o={0.5} />
    </g>
  );
};

// ---------- P1S8: no door opens, no one steps down (29.3–33.9 s) — exterior stillness ----------
export const P1S8: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1050], [len, 1010]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 1.05], [len, 1.25]]))}>
      <GasLot t={t + 88} id="lot8" neon={0.6} />
      <g transform="translate(1030 700) scale(0.85)">
        <BlackTruck x={0} y={0} s={1} lights={1} id="lot8tk" />
      </g>
      {/* cab doors stay shut — draw seams + handles, nothing moves */}
      <Snow t={t * 1.3} n={140} o={0.9} wind={52} />
      <Glow x={1030} y={640} r={220} o={0.25} />
    </g>
  );
};

// ---------- P1S9: "Và rồi…" (33.9–35.3 s) — held beat on the glass ----------
export const P1S9: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(1100, 540, 1.5)}>
      <GasStore t={t + 99} id="gs9" dark={0.7} tubes={0.3}
        out={
          <g>
            <rect x={480} y={310} width={840} height={350} fill="#0C1020" />
            <Snow t={t} n={60} o={0.7} wind={30} x0={480} y0={310} w={840} h={350} />
            <g transform="translate(800 580) scale(0.6)"><BlackTruck x={0} y={0} s={1} lights={1} id="gs9tk" /></g>
          </g>
        } />
      {/* silence: everything dims, snow slows */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0A0812" opacity={0.35} />
    </g>
  );
};

// ---------- P1S10: the bloody hand on the glass (35.3–39.7 s) — extreme insert ----------
export const P1S10: React.FC<ShotProps> = ({ t, len }) => {
  const press = kf(t, [[0, 0.2], [6, 1.15], [12, 1], [len, 1]]);
  const shakeX = t > 10 ? shake(t, 10).x * 0.6 : 0;
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 1010]]), kf(t, [[0, 480], [len, 470]]), kf(t, [[0, 2.6], [len, 3.1]]))}>
      {/* interior darkness behind the glass */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0B0914" />
      {/* glass plane sheen */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#8FB4D8" opacity={0.05} />
      <polygon points="600,-400 900,-400 300,1500 -200,1500" fill="#FFFFFF" opacity={0.04} />
      {/* Caleb's blurred face behind the glass, out of focus */}
      <g opacity={0.5} transform="translate(1500 700) scale(1.6)">
        <ellipse cx={0} cy={-60} rx={60} ry={70} fill="#D8C4AC" />
        <path d="M -60 -90 Q 0 -160 60 -90 L 66 -30 Q 60 20 30 40 L -30 40 Q -60 20 -66 -30 Z" fill="#3E4A6B" />
      </g>
      {/* the hand slams on, blood runs */}
      <g transform={`translate(${960 + shakeX} 620)`}>
        <BloodyHand x={0} y={0} s={1.5} press={press} t={t} />
      </g>
      {/* impact ring on the glass */}
      {t > 4 && t < 26 ? (
        <circle cx={960 + shakeX} cy={560} r={kf(t, [[4, 20], [26, 190]])} fill="none" stroke="#EAF2FF" strokeWidth={4} opacity={clamp(1 - (t - 4) / 22) * 0.6} />
      ) : null}
      {/* condensation burst */}
      <Snow t={t * 2} n={50} o={0.5} wind={8} x0={600} y0={300} w={800} h={700} />
      <DreadPulse t={t} from={4} o={0.2} />
    </g>
  );
};

export const p1c1Shots: ShotMap = { P1S1, P1S2, P1S3, P1S4, P1S5, P1S6, P1S7, P1S8, P1S9, P1S10 };
