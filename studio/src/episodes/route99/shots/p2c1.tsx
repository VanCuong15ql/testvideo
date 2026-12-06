import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p2c1 — Caleb alone: the 911 past and the Maya call (P2S1–P2S10, 126.5–173.7 s).
// Design: GasStore at night. Caleb slumps in the stool behind the counter; insert shots of
// the landline phone and a dark memory-flash silhouette. Depth: glass lot → Caleb mid →
// counter occluder → foreground shelf edge. Keyframe budget: slouch settle, head drops,
// phone glow flicker, dust, neon.

const {GasLot, Snow, 
  GasStore, LotThroughGlass, Glow, Dust, Foreground,
  CALEB, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, joints, toWorld, Hero, Say, Tag, Sparkle, Notebook,
} = K;

const calebSit = (t: number, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1400, 726, 1.0, {
    yaw: -0.35, look: 0.4, expr: 'tired',
    armL: { a: 8, b: -8 }, armR: { a: 12, b: -10 },
    ...extra,
  }),
  ...faceAt(t, [[0, 'tired']]),
});

// ---------- P2S1: sigh, plop into the swivel chair (126.5–131.2 s) ----------
export const P2S1: React.FC<ShotProps> = ({ t, len }) => {
  const drop = kf(t, [[0, 700], [len * 0.4, 726], [len, 726]]);
  const pose = poseAt(t, [
    { f: 0, p: idle(1400, 700, 1.0, { yaw: -0.35, look: 0.4, expr: 'tired', armL: { a: 8, b: -8 }, armR: { a: 12, b: -10 } }) },
    { f: len * 0.4, p: { y: 726, squash: -0.04 }, ease: backOut },
    { f: len, p: { armR: { a: 18, b: -12 }, sway: 4 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1300], [len, 1270]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 1.4], [len, 1.6]]))}>
      <GasStore t={t + 310} id="gs201" dark={0.25} tubes={1} out={<LotThroughGlass t={t} neon={0.85} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <K.CounterProps t={t} />
      <Dust t={t} seed={41} x0={500} y0={340} w={1500} h={380} n={28} o={0.4} />
    </g>
  );
};

// ---------- P2S2–S3: 28, worn face (131.2–138.1 s) — closer ----------
export const P2S2: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(1380, 600, 1.9)}>
      <GasStore t={t + 320} id="gs202" dark={0.3} tubes={1} out={<LotThroughGlass t={t} neon={0.8} />} />
      <Hero look={CALEB} pose={calebSit(t, { look: 0.5, headTilt: 5 })} rimId="rimR" shadow={0} />
      <K.CounterFace />
    </g>
  );
};

export const P2S3: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebSit(t, { look: 0.5, headTilt: 4, expr: 'neutral' }) },
    { f: len * 0.5, p: { look: -0.3, headTilt: 8, expr: 'tired' } },
    { f: len, p: { look: 0.3 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1400], [len, 1360]]), kf(t, [[0, 580], [len, 565]]), kf(t, [[0, 2.4], [len, 2.7]]))}>
      <GasStore t={t + 325} id="gs203" dark={0.35} tubes={1} out={<LotThroughGlass t={t} neon={0.75} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* tired eye bags accent */}
      <Glow x={1330} y={540} r={140} o={0.12} />
    </g>
  );
};

// ---------- P2S4–S5: three years at the 911 desk (138.1–150.2 s) ----------
// Insert: a dark dispatch-room memory — headset, radio static, the phone.
export const P2S4: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 560, 1.5)}>
      {/* memory flash: near-black room, one desk lamp, a phone silhouette */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0E0C1E" />
      <polygon points="300,1080 800,700 1500,700 2000,1080" fill="#1A1626" />
      <rect x={700} y={640} width={560} height={24} fill="#2E2850" />
      {/* headset on a stand */}
      <g transform="translate(960 600)">
        <path d="M -60 20 Q -60 -50 0 -50 Q 60 -50 60 20" fill="none" stroke="#3A3448" strokeWidth={10} />
        <rect x={-74} y={10} width={30} height={50} rx={10} fill="#3A3448" />
        <rect x={44} y={10} width={30} height={50} rx={10} fill="#3A3448" />
        <line x1={0} y1={-50} x2={0} y2={-90} stroke="#3A3448" strokeWidth={8} />
        <circle cx={0} cy={-96} r={12} fill="#3A3448" />
      </g>
      {/* the phone, cord */}
      <g transform="translate(1200 640)">
        <rect x={-50} y={-36} width={100} height={40} rx={10} fill="#14121C" stroke="#2A2438" strokeWidth={3} />
        <rect x={-34} y={-24} width={68} height={14} rx={4} fill="#241F36" />
        <path d="M -50 -20 q -80 20 -60 60" fill="none" stroke="#14121C" strokeWidth={6} />
      </g>
      {/* signal waves — fading */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${1080 + i * 30} ${560 - i * 10} q 20 -20 0 -40`} stroke="#8FD3FF" strokeWidth={4} fill="none" opacity={0.3 - i * 0.08 + 0.08 * Math.sin(t * 0.2 + i)} />
      ))}
      <Glow x={960} y={620} r={300} o={0.25} />
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0E0C1E" opacity={0.25} />
    </g>
  );
};

export const P2S5: React.FC<ShotProps> = ({ t, len }) => {
  const pose = calebSit(t, { look: -0.6, expr: 'tired', headTilt: 9 });
  return (
    <g transform={camT(kf(t, [[0, 1420], [len, 1380]]), kf(t, [[0, 590], [len, 570]]), kf(t, [[0, 2.2], [len, 2.5]]))}>
      <GasStore t={t + 330} id="gs205" dark={0.4} tubes={0.9} out={<LotThroughGlass t={t} neon={0.7} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* the landline glows faintly on the counter */}
      <rect x={1690} y={610} width={140} height={60} fill="#8FD3FF" opacity={0.06 + 0.03 * Math.sin(t * 0.15)} />
    </g>
  );
};

// ---------- P2S6–S10: quit two weeks ago — the Maya call (150.2–173.7 s) ----------
export const P2S6: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebSit(t, { expr: 'neutral', look: 0.2 }) },
    { f: len * 0.5, p: { expr: 'worried', look: -0.4, headTilt: 6 } },
    { f: len, p: { expr: 'tired' } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1360], [len, 1330]]), kf(t, [[0, 600], [len, 585]]), kf(t, [[0, 1.8], [len, 2.1]]))}>
      <GasStore t={t + 340} id="gs206" dark={0.4} tubes={0.9} out={<LotThroughGlass t={t} neon={0.7} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <K.CounterProps t={t} />
    </g>
  );
};

export const P2S7: React.FC<ShotProps> = ({ t, len }) => {
  // memory insert: a girl's silhouette at a dark window, phone glow
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 560], [len, 540]]), kf(t, [[0, 1.3], [len, 1.5]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0C0A16" />
      {/* apartment window, night city bokeh */}
      <rect x={560} y={260} width={800} height={480} fill="#141A30" stroke="#1A1626" strokeWidth={10} />
      <rect x={600} y={300} width={720} height={400} fill="#1A2440" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={700 + i * 200} cy={380 + (i % 2) * 120} r={6 + (i % 3) * 4} fill="#F2B95C" opacity={0.5 + 0.2 * Math.sin(t * 0.1 + i)} />
      ))}
      {/* Maya silhouette holding a phone */}
      <g transform="translate(960 700)">
        <ellipse cx={0} cy={0} rx={90} ry={16} fill="#000" opacity={0.5} />
        <path d="M -46 0 Q -52 -140 -20 -160 Q 0 -168 22 -160 Q 54 -140 48 0 Z" fill="#1A1420" />
        <circle cx={0} cy={-180} r={34} fill="#1A1420" />
        <rect x={-14} y={-150} width={30} height={52} rx={8} fill="#0E0C16" stroke="#3A3448" strokeWidth={3} />
        <rect x={-8} y={-144} width={18} height={26} rx={3} fill="#8FD3FF" opacity={0.5 + 0.2 * Math.sin(t * 0.3)} />
      </g>
      {/* phone-glow rim on her face */}
      <Glow x={960} y={540} r={200} o={0.3} />
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0C0A16" opacity={0.3} />
    </g>
  );
};

export const P2S8: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 900]]), kf(t, [[0, 620], [len, 590]]), kf(t, [[0, 1.1], [len, 1.35]]))}>
      {/* the call cutting: screen goes dark, wave forms collapse */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0C0A16" />
      <g transform="translate(960 620)">
        <rect x={-160} y={-60} width={320} height={120} rx={18} fill="#14121C" stroke="#2A2438" strokeWidth={5} />
        <rect x={-120} y={-30} width={240} height={60} rx={8} fill={t > len * 0.6 ? '#14121C' : '#8FD3FF'} opacity={0.5} />
        <text x={0} y={16} textAnchor="middle" fontFamily="monospace" fontSize={26} fill={t > len * 0.6 ? '#5A2430' : '#8FD3FF'}>
          {t > len * 0.6 ? 'CUT' : '00:00:00'}
        </text>
        <line x1={0} y1={-60} x2={0} y2={-120} stroke="#2A2438" strokeWidth={6} />
        <circle cx={0} cy={-126} r={10} fill="#2A2438" />
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${800 + i * 160} ${500 - i * 14} q 24 -24 0 -48`} stroke="#8FD3FF" strokeWidth={4} fill="none" opacity={clamp(0.5 - t / len * 0.5 - i * 0.12) * (0.7 + 0.3 * Math.sin(t * 0.2 + i))} />
      ))}
    </g>
  );
};

export const P2S9: React.FC<ShotProps> = ({ t, len }) => {
  const pose = calebSit(t, { expr: 'worried', look: -0.5, headTilt: 10, blink: 0.4 });
  return (
    <g transform={camT(kf(t, [[0, 1380], [len, 1340]]), kf(t, [[0, 585], [len, 570]]), kf(t, [[0, 2.3], [len, 2.6]]))}>
      <GasStore t={t + 360} id="gs209" dark={0.5} tubes={0.8} out={<LotThroughGlass t={t} neon={0.6} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <DreadPulseK t={t} />
    </g>
  );
};

const DreadPulseK: React.FC<{ t: number }> = ({ t }) => (
  <rect x={0} y={0} width={1920} height={1080} fill="#5A0E1E" opacity={0.1 + 0.06 * Math.sin(t * 0.09)} style={{ mixBlendMode: 'multiply' }} />
);

export const P2S10: React.FC<ShotProps> = ({ t, len }) => {
  // back to GasLot: desert quiet — he came here for silence
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 600], [len, 580]]), kf(t, [[0, 0.95], [len, 1.1]]))}>
      <GasLot t={t + 370} id="lot210" neon={0.8} />
      <Snow t={t} n={110} o={0.85} wind={36} />
      <rect x={-400} y={-400} width={2800} height={1900} fill="#2A1B45" opacity={0.08} />
    </g>
  );
};

export const p2c1Shots: ShotMap = { P2S1, P2S2, P2S3, P2S4, P2S5, P2S6, P2S7, P2S8, P2S9, P2S10 };
