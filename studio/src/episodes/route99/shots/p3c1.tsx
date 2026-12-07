import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p3c1 — the yellow rainman (P3S1–P3S6, 268.2–292.2 s).
// Design: GasStore interior. Caleb behind counter; RAINMAN (tall, hooded, face in shadow)
// crosses frame: door → shelf → counter → out. Depth: glass lot → characters mid →
// counter occluder → shelf foreground. Keyframe budget: walk cycles, coin arc, hood sway,
// neon, door chime rings.

const {
  GasStore, LotThroughGlass, Coin64, Glow, Dust, Foreground,
  CALEB, RAINMAN, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, walkPose, travel, joints, toWorld, Hero, Say, Tag, Sparkle, Notebook,
} = K;

const calebWatch = (t: number, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1400, 726, 1.0, {
    yaw: -0.5, look: 0.55, expr: 'worried',
    armL: { a: 10, b: -8 }, armR: { a: 14, b: -12 },
    ...extra,
  }),
  ...faceAt(t, [[0, 'worried']]),
});

/** Rainman walk: hooded silhouette, minimal face, steady stride. */
const rainmanWalk = (t: number, x: number, y: number, s: number, ph: number, extra: Partial<Pose> = {}): Pose => ({
  ...walkPose(x, ph, y, s, { yaw: 0.55, look: -0.2, expr: 'neutral', handL: 'open', handR: 'open', ...extra }, 1),
});

// ---------- P3S1: 11:45 PM — Caleb alone at the counter ----------
export const P3S1: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1250], [len, 1200]]), kf(t, [[0, 600], [len, 580]]), kf(t, [[0, 1.3], [len, 1.5]]))}>
      <GasStore t={t + 480} id="gs301" dark={0.3} tubes={1} out={<LotThroughGlass t={t} neon={0.85} />} />
      <Hero look={CALEB} pose={calebWatch(t, { expr: 'tired' })} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <K.CounterProps t={t} />
      <Tag x={960} y={140} t={t} text="23:45" w={220} />
    </g>
  );
};

// ---------- P3S2: the rainman steps in (door chime) ----------
export const P3S2: React.FC<ShotProps> = ({ t, len }) => {
  const enter = kf(t, [[0, 640], [len * 0.7, 880], [len, 920]]);
  const pose = poseAt(t, [
    { f: 0, p: idle(enter, 880, 1.18, { yaw: 0.6, look: -0.3, expr: 'neutral', armL: { a: 20, b: -14 }, armR: { a: 24, b: -16 }, handL: 'open', handR: 'open' }) },
    { f: len * 0.6, p: { x: enter + 40, armL: { a: 30, b: -20 }, armR: { a: 10, b: -8 } } },
    { f: len, p: { armR: { a: 30, b: -18 } } },
  ]);
  const ring = Math.max(0, Math.sin(t * 1.4)) * clamp(1 - t / 60);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1150], [len, 1080]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 1.3], [len, 1.55]]))}>
        <GasStore t={t + 490} id="gs302" dark={0.3} tubes={1} out={<LotThroughGlass t={t} neon={0.85} />} />
        <Hero look={RAINMAN} pose={pose} rimId="rimL" shadow={0} />
        <Hero look={CALEB} pose={calebWatch(t, { look: 0.7 })} rimId="rimR" shadow={0} />
        <K.CounterFace />
        <K.CounterProps t={t} />
        {/* door chime rings */}
        {[0, 1].map((i) => (
          <circle key={i} cx={700 - i * 50} cy={420 - i * 20} r={20 + i * 30 + t} fill="none" stroke="#FFE9B0" strokeWidth={4} opacity={ring * (0.5 - i * 0.15)} />
        ))}
      </g>
    </>
  );
};

// ---------- P3S3: hood hides everything but a pale chin ----------
export const P3S3: React.FC<ShotProps> = ({ t, len }) => {
  const pose = idle(980, 880, 1.55, { yaw: 0.4, look: -0.4, expr: 'neutral', armL: { a: 8, b: -6 }, armR: { a: 12, b: -8 } });
  return (
    <g transform={camT(kf(t, [[0, 990], [len, 970]]), kf(t, [[0, 700], [len, 690]]), kf(t, [[0, 2.0], [len, 2.3]]))}>
      <GasStore t={t + 500} id="gs303" dark={0.4} tubes={0.9} out={<LotThroughGlass t={t} neon={0.7} />} />
      <Hero look={RAINMAN} pose={pose} rimId="rimL" shadow={0} />
      {/* pale chin sliver under the hood */}
      <ellipse cx={985} cy={712} rx={16} ry={9} fill="#E8D8C8" opacity={0.9} />
      {/* Caleb watching small in background */}
      <Hero look={CALEB} pose={calebWatch(t, { scale: undefined })} rimId="rimR" shadow={0} />
      <K.CounterFace />
    </g>
  );
};

// ---------- P3S4: silent — straight to the shelf ----------
export const P3S4: React.FC<ShotProps> = ({ t, len }) => {
  const pose = travel(t, 920, 560, { f0: 0, f1: len, ground: 880, scale: 1.15, facing: -1, extra: { yaw: -0.6, look: -0.3, expr: 'neutral' } });
  return (
    <g transform={camT(kf(t, [[0, 800], [len, 700]]), kf(t, [[0, 620], [len, 610]]), kf(t, [[0, 1.3], [len, 1.5]]))}>
      <GasStore t={t + 510} id="gs304" dark={0.3} tubes={1} out={<LotThroughGlass t={t} neon={0.8} />} />
      <Hero look={RAINMAN} pose={pose} rimId="rimL" shadow={0} />
      <Hero look={CALEB} pose={calebWatch(t)} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* shelf unit he approaches */}
      <rect x={60} y={380} width={360} height={380} fill="none" stroke={K.INK} strokeWidth={5} opacity={0.6} />
    </g>
  );
};

// ---------- P3S5: exactly three bottles ----------
export const P3S5: React.FC<ShotProps> = ({ t, len }) => {
  const grab = kf(t, [[0, 0], [len * 0.5, -30], [len, 0]]);
  const pose = poseAt(t, [
    { f: 0, p: idle(560, 880, 1.15, { yaw: -0.7, look: -0.4, expr: 'neutral', armL: { a: 50, b: -30 }, armR: { a: 55, b: -32 }, handL: 'open', handR: 'open' }) },
    { f: len * 0.6, p: { armL: { a: 20, b: -14 }, armR: { a: 24, b: -16 }, y: 880 + grab } },
    { f: len, p: { armL: { a: 30, b: -20 }, armR: { a: 34, b: -22 } } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 640], [len, 600]]), kf(t, [[0, 650], [len, 630]]), kf(t, [[0, 1.7], [len, 1.95]]))}>
      <GasStore t={t + 520} id="gs305" dark={0.35} tubes={1} out={<LotThroughGlass t={t} neon={0.75} />} />
      <Hero look={RAINMAN} pose={pose} rimId="rimL" shadow={0} />
      {/* three bottles in his hands */}
      <g transform={`translate(${620 + grab} 700)`}>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${i * 30 - 30} ${-i * 6}) rotate(${-8 + i * 8})`}>
            <rect x={-12} y={-64} width={24} height={76} rx={8} fill="#BFE3F0" opacity={0.8} stroke={K.INK} strokeWidth={3.5} />
            <rect x={-7} y={-80} width={14} height={18} rx={4} fill="#7AB8CC" stroke={K.INK} strokeWidth={3} />
          </g>
        ))}
      </g>
      <Hero look={CALEB} pose={calebWatch(t, { look: 0.7 })} rimId="rimR" shadow={0} />
      <K.CounterFace />
    </g>
  );
};

// ---------- P3S6: coin down, silent turn, out the door ----------
export const P3S6: React.FC<ShotProps> = ({ t, len }) => {
  const toCounter = kf(t, [[0, 560], [len * 0.45, 1250], [len, 1300]]);
  const pose = poseAt(t, [
    { f: 0, p: idle(toCounter, 880, 1.15, { yaw: 0.5, look: -0.2, expr: 'neutral', armR: { a: 40, b: -24 }, handR: 'open' }) },
    { f: len * 0.45, p: { armR: { a: 10, b: -8 } } },
    { f: len, p: { x: 1420, yaw: 0.6, armL: { a: 15, b: -10 }, armR: { a: 18, b: -12 } } },
  ]);
  const coinT = kf(t, [[0, 0], [len * 0.4, 1], [len, 1]]);
  return (
    <g transform={camT(kf(t, [[0, 1100], [len, 1180]]), kf(t, [[0, 620], [len, 610]]), kf(t, [[0, 1.4], [len, 1.65]]))}>
      <GasStore t={t + 530} id="gs306" dark={0.35} tubes={1} out={<LotThroughGlass t={t} neon={0.75} />} />
      <Hero look={RAINMAN} pose={pose} rimId="rimL" shadow={0} />
      {/* bottles on the counter + coin arc */}
      <g transform="translate(1330 690)">
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${i * 26 - 26} 0)`}>
            <rect x={-11} y={-58} width={22} height={70} rx={7} fill="#BFE3F0" opacity={0.8} stroke={K.INK} strokeWidth={3} />
          </g>
        ))}
      </g>
      {coinT > 0 && coinT < 1 ? (
        <g transform={`translate(${kf(t, [[0, 1300], [len * 0.4, 1420]])} ${kf(t, [[0, 640], [len * 0.2, 560], [len * 0.4, 690]])})`} opacity={coinT < 0.9 ? 1 : 0}>
          <Coin64 x={0} y={0} r={26} t={t} />
        </g>
      ) : coinT >= 1 ? <Coin64 x={1440} y={676} r={24} t={t} /> : null}
      <Hero look={CALEB} pose={calebWatch(t, { look: 0.75, expr: 'shock' })} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <K.CounterProps t={t} />
    </g>
  );
};

export const p3c1Shots: ShotMap = { P3S1, P3S2, P3S3, P3S4, P3S5, P3S6 };
