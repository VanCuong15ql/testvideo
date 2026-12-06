import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p3c2 — the coin, the empty snow (P3S7–P3S13, 292.2–321.4 s).
// Design: coin macro inserts on the counter → Caleb looking out the glass → GasLot
// exterior with PRISTINE snow (no tracks, no figure). Keyframe budget: coin glint,
// flashlight-ish lamp swing, camera pushes, snow fall, heartbeat pulse.

const {Snow, 
  GasLot, GasStore, LotThroughGlass, Coin64, Notebook, Glow, Dust,
  CALEB, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, Hero, Tag, Sparkle, DreadPulse,
} = K;

const calebLook = (t: number, expr: Pose['expr'] = 'shock', look = 0.7) => ({
  ...idle(1400, 726, 1.0, { yaw: -0.5, look, expr, armL: { a: 10, b: -8 }, armR: { a: 14, b: -12 } }),
  ...faceAt(t, [[0, expr]]),
});

const deskTop = (t: number) => (
  <g>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#33281E" />
    <polygon points="700,560 2000,520 2300,980 400,1020" fill="#5A4630" />
    <polygon points="700,560 2000,520 2300,980 400,1020" fill="#000" opacity={0.22} />
    <Glow x={1500} y={740} r={420} o={0.34} />
    {/* bottles he bought, still on the counter */}
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${1080 + i * 34} 760)`}>
        <rect x={-12} y={-64} width={24} height={78} rx={8} fill="#BFE3F0" opacity={0.8} stroke={K.INK} strokeWidth={3.5} />
        <rect x={-7} y={-80} width={14} height={18} rx={4} fill="#7AB8CC" stroke={K.INK} strokeWidth={3} />
      </g>
    ))}
  </g>
);

// ---------- P3S7: he lifts the coin into the lamplight ----------
export const P3S7: React.FC<ShotProps> = ({ t, len }) => {
  const lift = kf(t, [[0, 0], [len * 0.5, -40], [len, -20]]);
  const glint = 0.4 + 0.3 * Math.sin(t * 0.25);
  return (
    <g transform={camT(kf(t, [[0, 1500], [len, 1450]]), kf(t, [[0, 700], [len, 680]]), kf(t, [[0, 1.6], [len, 1.9]]))}>
      {deskTop(t)}
      {/* his hand holding the coin up */}
      <g transform={`translate(${kf(t, [[0, 1350], [len * 0.5, 1420], [len, 1400]])} ${680 + lift})`}>
        <path d="M -30 10 Q -40 -20 -16 -34 Q 0 -42 16 -34 Q 38 -18 30 8 Q 20 26 -4 28 Q -22 26 -30 10 Z" fill="#EAC9A6" stroke={K.INK} strokeWidth={4} />
        <Coin64 x={0} y={-46} r={34} t={t} />
        {/* glint sweep */}
        <circle cx={-8} cy={-58} r={8} fill="#FFFFFF" opacity={glint} />
      </g>
      <Glow x={1420} y={620} r={160} o={0.3} />
    </g>
  );
};

// ---------- P3S8: 1964, cold as ice ----------
export const P3S8: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1450], [len, 1420]]), kf(t, [[0, 690], [len, 700]]), kf(t, [[0, 2.6], [len, 3.0]]))}>
      {deskTop(t)}
      <Coin64 x={1500} y={700} r={110} t={t} />
      {/* frost sheen */}
      <ellipse cx={1460} cy={660} rx={60} ry={26} fill="#EAF2FF" opacity={0.25 + 0.1 * Math.sin(t * 0.15)} transform="rotate(-20 1460 660)" />
      <Tag x={960} y={200} t={t} text="1964" w={200} />
    </g>
  );
};

// ---------- P3S9: he looks out through the glass ----------
export const P3S9: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebLook(t, 'shock', 0.5) },
    { f: len * 0.5, p: { look: 0.85, headTilt: 4, expr: 'worried' } },
    { f: len, p: { look: 0.8 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1250], [len, 1180]]), kf(t, [[0, 590], [len, 570]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
      <GasStore t={t + 540} id="gs309" dark={0.4} tubes={0.9}
        out={
          <g>
            <rect x={480} y={310} width={840} height={350} fill="#0C1020" />
            <Snow t={t} n={70} o={0.9} wind={44} x0={480} y0={310} w={840} h={350} />
            <rect x={480} y={520} width={840} height={140} fill="#8E9CC4" opacity={0.9} />
            <rect x={480} y={600} width={840} height={60} fill="#2A2C44" />
            {/* EMPTY lot — nothing, no tracks */}
          </g>
        } />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <K.CounterProps t={t} />
      <Coin64 x={1330} y={690} r={30} t={t} />
    </g>
  );
};

// ---------- P3S10–S13: pristine snow — no footprints, no tires, gone ----------
export const P3S10: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 640], [len, 610]]), kf(t, [[0, 1.0], [len, 1.3]]))}>
      <GasLot t={t + 550} id="lot310" neon={0.7} />
      <Snow t={t * 1.2} n={140} o={0.95} wind={50} />
      {/* the lot: pumps only, snow undisturbed */}
      <ellipse cx={960} cy={790} rx={480} ry={56} fill="#C9D2E8" opacity={0.5} />
      <DreadPulse t={t} o={0.1} />
    </g>
  );
};

export const P3S11: React.FC<ShotProps> = ({ t, len }) => {
  // tight on the snow in front of the door — featureless
  return (
    <g transform={camT(kf(t, [[0, 800], [len, 780]]), kf(t, [[0, 860], [len, 840]]), kf(t, [[0, 2.0], [len, 2.4]]))}>
      <GasLot t={t + 555} id="lot311" neon={0.6} />
      <Snow t={t} n={120} o={0.9} wind={40} />
      {/* door swing area — perfectly smooth snow */}
      <polygon points="600,860 1000,840 1120,1080 480,1080" fill="#DCE4F4" opacity={0.7} />
    </g>
  );
};

export const P3S12: React.FC<ShotProps> = ({ t, len }) => {
  // wide: road + lot + station, nothing moving
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 620], [len, 590]]), kf(t, [[0, 0.85], [len, 1.05]]))}>
      <GasLot t={t + 560} id="lot312" neon={0.75} />
      <Snow t={t * 1.1} n={130} o={0.9} wind={42} />
      <Glow x={960} y={700} r={400} o={0.1} />
    </g>
  );
};

export const P3S13: React.FC<ShotProps> = ({ t, len }) => {
  // he vanished "into nothing" — black glass reflection shot inside
  return (
    <g transform={camT(kf(t, [[0, 1100], [len, 1050]]), kf(t, [[0, 560], [len, 545]]), kf(t, [[0, 1.4], [len, 1.7]]))}>
      <GasStore t={t + 565} id="gs313" dark={0.55} tubes={0.7}
        out={
          <g>
            <rect x={480} y={310} width={840} height={350} fill="#0A0E1C" />
            <Snow t={t} n={50} o={0.8} wind={36} x0={480} y0={310} w={840} h={350} />
            <rect x={480} y={520} width={840} height={140} fill="#6A74A0" opacity={0.8} />
            {/* faint yellow smear where he stood — already gone */}
            <ellipse cx={980} cy={580} rx={60} ry={90} fill="#C9A227" opacity={0.08} />
          </g>
        } />
      <Hero look={CALEB} pose={calebLook(t, 'shock', 0.8)} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <DreadPulse t={t} o={0.18} />
    </g>
  );
};

export const p3c2Shots: ShotMap = { P3S7, P3S8, P3S9, P3S10, P3S11, P3S12, P3S13 };
