import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p3c4 — two hours of waiting, then the knock (P3S20–P3S32, 338.7–384.2 s).
// Design: GasStore wide → clock time-lapse → StockHall corridor for the 1:05 knock.
// Keyframe budget: clock sweep, lamp flicker, knock rings, breath fog, dust motes.

const {
  GasStore, StockHall, LotThroughGlass, Notebook, Glow, Dust, Snow, Foreground,
  CALEB, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, walkPose, joints, toWorld, Hero, Tag, Sparkle, DreadPulse, Say,
} = K;

const calebAt = (t: number, expr: Pose['expr'], look = 0.5, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1400, 726, 1.0, {
    yaw: -0.45, look, expr,
    armL: { a: 10, b: -8 }, armR: { a: 14, b: -12 },
    ...extra,
  }),
  ...faceAt(t, [[0, expr]]),
});

/** Wall clock showing HH:MM. */
const WallClock = ({ x, y, r, hh, mm, t }: { x: number; y: number; r: number; hh: number; mm: number; t: number }) => {
  const ma = (mm / 60) * Math.PI * 2 - Math.PI / 2;
  const ha = (((hh % 12) + mm / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#F4EEE0" stroke={K.INK} strokeWidth={5} />
      <circle r={r * 0.82} fill="none" stroke="#C9C0AE" strokeWidth={2} />
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2;
        return <line key={i} x1={Math.cos(a) * r * 0.7} y1={Math.sin(a) * r * 0.7} x2={Math.cos(a) * r * 0.8} y2={Math.sin(a) * r * 0.8} stroke={K.INK} strokeWidth={3} />;
      })}
      <line x1={0} y1={r * 0.1} x2={Math.cos(ha) * r * 0.45} y2={Math.sin(ha) * r * 0.45 + r * 0.1} stroke={K.INK} strokeWidth={6} strokeLinecap="round" />
      <line x1={0} y1={r * 0.1} x2={Math.cos(ma) * r * 0.65} y2={Math.sin(ma) * r * 0.65 + r * 0.1} stroke="#B4543F" strokeWidth={4} strokeLinecap="round" />
      <circle cy={r * 0.1} r={4} fill={K.INK} />
    </g>
  );
};

// ---------- P3S20: two hours — he keeps watch ----------
export const P3S20: React.FC<ShotProps> = ({ t, len }) => {
  const drift = Math.sin(t * 0.02) * 4;
  const pose = poseAt(t, [
    { f: 0, p: calebAt(t, 'worried', 0.6, { headTilt: 4 }) },
    { f: len * 0.5, p: { look: 0.7, headTilt: 6 + drift * 0.1, expr: 'tired' } },
    { f: len, p: { look: 0.65, expr: 'worried' } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1300], [len, 1260]]), kf(t, [[0, 590], [len, 570]]), kf(t, [[0, 1.4], [len, 1.65]]))}>
      <GasStore t={t + 600} id="gs320" dark={0.5} tubes={0.75} out={<LotThroughGlass t={t} neon={0.55} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <WallClock x={1560} y={380} r={54} hh={23} mm={45 + Math.floor(t / 60) % 60} t={t} />
      <Tag x={960} y={150} t={t} text="23:45 → 01:45" w={300} />
    </g>
  );
};

// ---------- P3S21–S24: waiting beats — lamp flicker, coffee gone cold ----------
export const P3S21: React.FC<ShotProps> = ({ t, len }) => {
  const flick = Math.sin(t * 0.4) > 0.97 ? 0.4 : 1;
  return (
    <g transform={camT(kf(t, [[0, 1200], [len, 1150]]), kf(t, [[0, 580], [len, 560]]), kf(t, [[0, 1.3], [len, 1.6]]))}>
      <GasStore t={t + 610} id="gs321" dark={0.55} tubes={0.7 * flick} out={<LotThroughGlass t={t} neon={0.5} />} />
      <Hero look={CALEB} pose={calebAt(t, 'tired', 0.65)} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* cold coffee */}
      <g transform="translate(1200 800)">
        <rect x={-34} y={-40} width={68} height={80} rx={10} fill="#F4EEE0" stroke={K.INK} strokeWidth={4} />
        <path d="M 34 -26 q 40 4 0 50" fill="none" stroke={K.INK} strokeWidth={5} />
        <ellipse cx={0} cy={-40} rx={34} ry={8} fill="#3A2A1A" opacity={0.85} />
        {/* no steam */}
      </g>
      <DreadPulse t={t} o={0.15} />
    </g>
  );
};

export const P3S22: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebAt(t, 'worried', 0.5) },
    { f: len * 0.5, p: { look: -0.5, headTilt: -5, expr: 'shock' } },
    { f: len, p: { look: -0.4 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1350], [len, 1300]]), kf(t, [[0, 580], [len, 555]]), kf(t, [[0, 1.7], [len, 2.0]]))}>
      <GasStore t={t + 620} id="gs322" dark={0.55} tubes={0.7} out={<LotThroughGlass t={t} neon={0.5} dark={0.4} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* his gaze left toward the stockroom door */}
      <rect x={1560} y={430} width={24} height={320} fill="#0A0C12" opacity={0.7} />
    </g>
  );
};

export const P3S23: React.FC<ShotProps> = ({ t, len }) => {
  // extreme close on his eyes — reflection of dark hallway
  return (
    <g transform={camT(kf(t, [[0, 1420], [len, 1390]]), kf(t, [[0, 640], [len, 620]]), kf(t, [[0, 3.2], [len, 3.6]]))}>
      <GasStore t={t + 630} id="gs323" dark={0.7} tubes={0.5} out={<LotThroughGlass t={t} neon={0.4} dark={0.6} />} />
      <Hero look={CALEB} pose={calebAt(t, 'shock', 0.9, { headTilt: 3 })} rimId="rimR" shadow={0} />
      <DreadPulse t={t} o={0.3} />
    </g>
  );
};

export const P3S24: React.FC<ShotProps> = ({ t, len }) => {
  // notebook open to rule 3 — he re-reads it
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1130]]), kf(t, [[0, 800], [len, 790]]), kf(t, [[0, 1.6], [len, 1.9]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#2E241A" />
      <polygon points="500,560 1700,530 2100,1060 -100,1080" fill="#5A4630" />
      <Notebook x={1150} y={800} w={640} rot={-3} gloss={[0, 3]} t={t} />
      {/* highlight on rule 3 line */}
      <g transform="translate(1150 800) rotate(-3)" opacity={0.45 + 0.1 * Math.sin(t * 0.1)}>
        <rect x={-290} y={-110} width={580} height={52} rx={10} fill="#FFE9B0" />
      </g>
    </g>
  );
};

// ---------- P3S25–S28: 1:05 AM — the knock at the back door ----------
export const P3S25: React.FC<ShotProps> = ({ t, len }) => {
  // StockHall corridor — Caleb at counter end, door at far end
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 900]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 0.9], [len, 1.15]]))}>
      <StockHall t={t + 640} id="hall325" dark={0.2} />
      <Hero look={CALEB} pose={calebAt(t, 'worried', -0.6)} rimId="rimL" shadow={0} />
      <Tag x={960} y={150} t={t} text="01:05" w={220} />
      {/* knock pulse at far door */}
      <circle cx={1560} cy={560} r={20 + t * 1.5} fill="none" stroke="#8FD3FF" strokeWidth={3} opacity={clamp(1 - t / 50) * 0.5} />
    </g>
  );
};

export const P3S26: React.FC<ShotProps> = ({ t, len }) => {
  // Caleb walks down the hall toward the knock
  const x = kf(t, [[0, 500], [len * 0.8, 1150], [len, 1180]]);
  const pose = walkPose(x, t * 0.55, 880, 0.95, { yaw: 0.7, look: 0.5, expr: 'worried', handR: 'open' }, 1);
  return (
    <g transform={camT(kf(t, [[0, 800], [len, 1050]]), kf(t, [[0, 640], [len, 620]]), kf(t, [[0, 1.0], [len, 1.3]]))}>
      <StockHall t={t + 650} id="hall326" dark={0.3} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      {/* knock rings at the door */}
      {[0, 1].map((i) => (
        <circle key={i} cx={1560} cy={560} r={16 + i * 26 + ((t + i * 20) % 40)} fill="none" stroke="#8FD3FF" strokeWidth={3} opacity={clamp(1 - ((t + i * 20) % 40) / 40) * 0.6} />
      ))}
    </g>
  );
};

export const P3S27: React.FC<ShotProps> = ({ t, len }) => {
  // close on the back door — two knocks, then silence
  const knockGlow = Math.max(0, Math.sin(t * 1.2)) * clamp(1 - t / (len * 0.7));
  return (
    <g transform={camT(kf(t, [[0, 1500], [len, 1470]]), kf(t, [[0, 600], [len, 585]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
      <StockHall t={t + 660} id="hall327" dark={0.4} />
      {/* the door */}
      <g transform="translate(1560 560)">
        <rect x={-90} y={-200} width={180} height={400} fill="#3A3F4A" stroke={K.INK} strokeWidth={7} />
        <rect x={-72} y={-180} width={144} height={360} fill="#4A505E" stroke="#2A2E38" strokeWidth={5} />
        <circle cx={52} cy={0} r={9} fill="#8A93AE" />
        {/* knock flash */}
        <circle cx={-72} cy={-30} r={14} fill="#BFD4F0" opacity={knockGlow * 0.6} />
        <circle cx={-72} cy={60} r={14} fill="#BFD4F0" opacity={knockGlow * 0.4} />
      </g>
      <Glow x={1500} y={560} r={200} o={0.15} />
      {/* Caleb's silhouette at frame left */}
      <Hero look={CALEB} pose={calebAt(t, 'shock', -0.7)} rimId="rimR" shadow={0} />
    </g>
  );
};

export const P3S28: React.FC<ShotProps> = ({ t, len }) => {
  // silence — only breathing fog
  const pose = calebAt(t, 'worried', -0.6, { headTilt: 5 });
  return (
    <g transform={camT(kf(t, [[0, 1350], [len, 1320]]), kf(t, [[0, 590], [len, 580]]), kf(t, [[0, 1.6], [len, 1.9]]))}>
      <StockHall t={t + 670} id="hall328" dark={0.45} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      {/* breath fog puffs */}
      {[0, 1, 2].map((i) => {
        const ph = (t + i * 30) % 90;
        return ph < 30 ? <ellipse key={i} cx={1200 + ph} cy={700 - ph * 0.5} rx={8 + ph * 0.3} ry={5 + ph * 0.2} fill="#C9D4E8" opacity={(1 - ph / 30) * 0.15} /> : null;
      })}
      <DreadPulse t={t} o={0.3} />
    </g>
  );
};

// ---------- P3S29–S32: he doesn't answer — belief in the notebook ----------
export const P3S29: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebAt(t, 'worried', -0.5) },
    { f: len * 0.5, p: { look: 0.5, expr: 'neutral', headTilt: -3 } },
    { f: len, p: { expr: 'worried' } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1250], [len, 1200]]), kf(t, [[0, 600], [len, 580]]), kf(t, [[0, 1.3], [len, 1.55]]))}>
      <GasStore t={t + 680} id="gs329" dark={0.6} tubes={0.6} out={<LotThroughGlass t={t} neon={0.4} dark={0.6} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <Notebook x={1150} y={740} w={380} rot={-6} gloss={[0, 3]} t={t} />
    </g>
  );
};

export const P3S30: React.FC<ShotProps> = ({ t, len }) => {
  // notebook rule 3 close — "turn off the lights and come back"
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1130]]), kf(t, [[0, 800], [len, 790]]), kf(t, [[0, 1.8], [len, 2.2]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#2E241A" />
      <polygon points="500,560 1700,530 2100,1060 -100,1080" fill="#5A4630" />
      <Notebook x={1150} y={800} w={680} rot={-3} gloss={[0, 3]} t={t} />
      <g transform="translate(1150 800) rotate(-3)" opacity={0.5}>
        <rect x={-300} y={-100} width={600} height={56} rx={10} fill="#FFE9B0" />
      </g>
    </g>
  );
};

export const P3S31: React.FC<ShotProps> = ({ t, len }) => {
  // Caleb kills the hallway lights — lamps drop
  const lamps = kf(t, [[0, 0.55], [len * 0.4, 0.55], [len * 0.5, 0.1], [len, 0.08]]);
  const pose = calebAt(t, 'worried', -0.5, { armL: { a: 30, b: -16 }, handL: 'open' });
  return (
    <g transform={camT(kf(t, [[0, 1300], [len, 1250]]), kf(t, [[0, 600], [len, 575]]), kf(t, [[0, 1.4], [len, 1.7]]))}>
      <StockHall t={t + 690} id="hall331" dark={1 - lamps} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
    </g>
  );
};

export const P3S32: React.FC<ShotProps> = ({ t, len }) => {
  // he retreats to the counter — absolute belief
  const pose = poseAt(t, [
    { f: 0, p: calebAt(t, 'worried', 0.5, { armL: { a: 16, b: -10 }, armR: { a: 18, b: -12 } }) },
    { f: len * 0.5, p: { expr: 'neutral', look: 0.6, headTilt: 4 } },
    { f: len, p: { look: 0.65 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1280], [len, 1240]]), kf(t, [[0, 590], [len, 570]]), kf(t, [[0, 1.4], [len, 1.7]]))}>
      <GasStore t={t + 700} id="gs332" dark={0.65} tubes={0.5} out={<LotThroughGlass t={t} neon={0.4} dark={0.6} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <Notebook x={1150} y={740} w={400} rot={-6} gloss={[0, 3]} t={t} />
      <DreadPulse t={t} o={0.2} />
    </g>
  );
};

export const p3c4Shots: ShotMap = {
  P3S20, P3S21, P3S22, P3S23, P3S24, P3S25, P3S26, P3S27, P3S28,
  P3S29, P3S30, P3S31, P3S32,
};
