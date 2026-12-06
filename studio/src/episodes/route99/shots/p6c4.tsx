import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p6c4 — the voice in the walls (P6S28–P6S32, 744.5–766.0 s).
// Design: interior pitch black; the entity's distorted silhouette at the glass;
// Caleb curled in the corner, eyes shut, counting heartbeats. Keyframe budget:
// voice waveform distortion, silhouette flicker, heartbeat counter, clock creep.

const {
  GasStore, LotThroughGlass, Snow, Glow, Dust, BlackTruck,
  CALEB, MAYA, ENTITY, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, Hero, Tag, Sparkle, DreadPulse, Say,
} = K;

const storeOutEntity = (t: number, id: string) => (
  <g>
    <rect x={480} y={310} width={840} height={350} fill="#03050A" />
    <rect x={480} y={520} width={840} height={140} fill="#16203A" opacity={0.12} />
    <rect x={480} y={600} width={840} height={60} fill="#080C18" />
    {/* entity silhouette — wrong proportions */}
    <g transform="translate(980 590)" opacity={0.9}>
      <ellipse cx={0} cy={-80} rx={55} ry={70} fill="#0A0C14" />
      <path d="M -70 -30 Q -85 60 -65 160 L 65 160 Q 85 60 70 -30 Q 40 -60 0 -62 Q -40 -60 -70 -30 Z" fill="#0A0C14" />
      <K.BlankEyes x={0} y={-80} s={1.2} t={t} />
      {/* too-wide grin */}
      <path d="M -50 -30 Q 0 10 50 -30" fill="none" stroke="#5A1E1E" strokeWidth={6} strokeLinecap="round" opacity={0.9} />
    </g>
  </g>
);

const calebHidden = (t: number): Pose => ({
  ...idle(1150, 790, 0.9, { yaw: 0.4, look: -0.5, expr: 'tired', armL: { a: 60, b: -35 }, armR: { a: 65, b: -38 }, handL: 'open', handR: 'open', headTilt: 12 }),
  ...faceAt(t, [[0, 'tired']]),
});

/** Distorted voice waveform — slow, wrong. */
const VoiceWave = ({ x, y, w, t }: { x: number; y: number; w: number; t: number }) => {
  const pts: string[] = [];
  const n = 50;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const ph = t * 0.08 + u * 6;
    const yy = y - Math.abs(Math.sin(ph)) * 30 * (0.5 + 0.5 * Math.sin(u * Math.PI));
    pts.push(`${x + u * w},${yy}`);
  }
  return <polyline points={pts.join(' ')} fill="none" stroke="#B4543F" strokeWidth={4} opacity={0.8} />;
};

// ---------- P6S28: a deep voice rasps through the concrete ----------
export const P6S28: React.FC<ShotProps> = ({ t, len }) => {
  // interior dark + entity at glass + voice wave
  return (
    <g transform={camT(kf(t, [[0, 1050], [len, 1000]]), kf(t, [[0, 600], [len, 580]]), kf(t, [[0, 1.0], [len, 1.3]]))}>
      <GasStore t={t + 1420} id="gs628" dark={0.98} tubes={0} out={storeOutEntity(t, 'gs628')} />
      <Hero look={CALEB} pose={calebHidden(t)} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* voice emanating — wave lines from glass to corner */}
      <VoiceWave x={700} y={500} w={400} t={t} />
      <path d="M 700 540 Q 900 620 1150 700" fill="none" stroke="#B4543F" strokeWidth={3} opacity={0.4 + 0.2 * Math.sin(t * 0.1)} strokeDasharray="10 14" />
      <DreadPulse t={t} o={0.95} />
    </g>
  );
};

// ---------- P6S29–S30: "Next time, you won't have the notebook, Caleb." ----------
export const P6S29: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 1000], [len, 950]]), kf(t, [[0, 610], [len, 585]]), kf(t, [[0, 1.3], [len, 1.7]]))}>
      <GasStore t={t + 1430} id="gs629" dark={0.98} tubes={0} out={storeOutEntity(t, 'gs629')} />
      <Hero look={CALEB} pose={calebHidden(t)} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <VoiceWave x={720} y={480} w={380} t={t} />
    </g>
    <Say x={1100} y={300} tx={980} ty={560} text="Lần sau…" at={2} until={len - 2} t={t} maxW={300} fs={44} />
  </>
);

export const P6S30: React.FC<ShotProps> = ({ t, len }) => {
  // notebook on the counter — the thing he'll lose
  return (
    <>
      <g transform={camT(kf(t, [[0, 1150], [len, 1080]]), kf(t, [[0, 650], [len, 625]]), kf(t, [[0, 1.6], [len, 2.0]]))}>
        <GasStore t={t + 1440} id="gs630" dark={0.98} tubes={0} out={storeOutEntity(t, 'gs630')} />
        <Hero look={CALEB} pose={calebHidden(t)} rimId="rimR" shadow={0} />
        <K.CounterFace />
        {/* notebook small on counter */}
        <g transform="translate(1400 720) rotate(-4)">
          <K.Notebook x={0} y={0} w={200} rot={0} gloss={[0, 3]} t={t} />
        </g>
        <VoiceWave x={700} y={500} w={380} t={t} />
      </g>
      <Say x={900} y={280} tx={1400} ty={700} text="Mày sẽ không còn sổ tay đâu, Caleb." at={2} until={len - 2} t={t} maxW={560} fs={40} />
    </>
  );
};

// ---------- P6S31: 12 minutes — an eternity ----------
export const P6S31: React.FC<ShotProps> = ({ t, len }) => {
  // time-lapse: clock spins, Caleb's silhouette barely moves
  const spin = (t / len) * 720;
  return (
    <g transform={camT(kf(t, [[0, 1050], [len, 1000]]), kf(t, [[0, 600], [len, 580]]), kf(t, [[0, 0.9], [len, 1.1]]))}>
      <GasStore t={t + 1450} id="gs631" dark={0.98} tubes={0} out={storeOutEntity(t, 'gs631')} />
      <Hero look={CALEB} pose={calebHidden(t)} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* clock hands spinning fast */}
      <g transform="translate(1600 380)">
        <circle r={60} fill="#F4EEE0" stroke={K.INK} strokeWidth={5} opacity={0.9} />
        <g transform={`rotate(${spin} 0 0)`}>
          <line x1={0} y1={10} x2={0} y2={-42} stroke={K.INK} strokeWidth={6} strokeLinecap="round" />
        </g>
        <g transform={`rotate(${spin * 12} 0 0)`}>
          <line x1={0} y1={10} x2={0} y2={-34} stroke="#B4543F" strokeWidth={4} strokeLinecap="round" />
        </g>
      </g>
      <Tag x={960} y={160} t={t} text="12 MINUTES" w={280} />
      <DreadPulse t={t} o={0.9} />
    </g>
  );
};

// ---------- P6S32: eyes shut, counting his own heartbeat ----------
export const P6S32: React.FC<ShotProps> = ({ t, len }) => {
  // heartbeat counter + his shut eyes
  const beats = Math.floor(t / 30);
  const pulse = Math.max(0, Math.sin(t * 0.35)) * clamp(1 - (t % 30) / 30);
  const pose = poseAt(t, [
    { f: 0, p: calebHidden(t) },
    { f: len * 0.5, p: { look: -0.3, headTilt: 14, expr: 'tired' } },
    { f: len, p: { look: -0.35 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1080]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.2], [len, 1.5]]))}>
      <GasStore t={t + 1460} id="gs632" dark={0.98} tubes={0} out={storeOutEntity(t, 'gs632')} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* heartbeat counter */}
      <g transform="translate(1600 800)">
        <rect x={-120} y={-50} width={240} height={100} rx={14} fill="#10141E" stroke={K.INK} strokeWidth={4} opacity={0.9} />
        <text x={0} y={16} textAnchor="middle" fontFamily="monospace" fontWeight="bold" fontSize={44} fill="#E0453A">{beats}</text>
        <text x={0} y={44} textAnchor="middle" fontFamily="Arial" fontSize={18} fill="#8A93AE">HEARTBEATS</text>
      </g>
      {/* pulse ring */}
      <circle cx={1360} cy={650} r={20 + pulse * 30} fill="none" stroke="#E0453A" strokeWidth={4} opacity={pulse * 0.7} />
      <DreadPulse t={t} o={0.95} />
    </g>
  );
};

export const p6c4Shots: ShotMap = { P6S28, P6S29, P6S30, P6S31, P6S32 };
