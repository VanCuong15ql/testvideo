import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p2c3 — the five rules read aloud (P2S18–P2S32, 198.2–253.3 s).
// Design: tabletop notebook inserts (one highlight per rule) alternating with Caleb
// reactions and two illustrative cutaways (truck at pump 4, the dead landline).
// Keyframe budget: highlight sweep per line, camera push per shot, page-edge shadow,
// steam/dust; Caleb's expression drifts neutral→smug→worried across the list.

const {
  Notebook, GasLot, GasStore, LotThroughGlass, BlackTruck, Glow, Dust,
  CALEB, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, Hero, Tag, Sparkle,
} = K;

/** Highlight band over rule line i of the open notebook at (NX,NY,W). */
const NB = { x: 1150, y: 800, w: 700 };
const ruleHi = (i: number, t: number, o = 1) => {
  const h = NB.w * 0.62;
  const ly = -h / 2 + 66 + i * (h * 0.17);
  const on = clamp((t - 4) / 10) * o;
  return on > 0 ? (
    <g transform={`translate(${NB.x} ${NB.y}) rotate(-3)`} opacity={on * 0.5}>
      <rect x={-NB.w * 0.46} y={ly - 16} width={NB.w * 0.92} height={44} rx={10} fill="#FFE9B0" />
      <rect x={-NB.w * 0.46} y={ly - 16} width={NB.w * 0.92} height={44} rx={10} fill="none" stroke="#F2B95C" strokeWidth={3} opacity={0.8} />
    </g>
  ) : null;
};

const desk = (t: number) => (
  <g>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#33281E" />
    <polygon points="420,540 1780,520 2140,1080 -140,1080" fill="#5A4630" />
    <polygon points="420,540 1780,520 2140,1080 -140,1080" fill="#000" opacity={0.22} />
    <Glow x={1200} y={720} r={420} o={0.32} />
  </g>
);

const nbShot = (t: number, len: number, cx: number, zoom: number, i: number, drift = 0) => (
  <g transform={camT(kf(t, [[0, cx], [len, cx - drift]]), kf(t, [[0, 790], [len, 795]]), kf(t, [[0, zoom], [len, zoom * 1.06]]))}>
    {desk(t)}
    <Notebook x={NB.x} y={NB.y} w={NB.w} rot={-3} gloss={[0, 3]} t={t} />
    {ruleHi(i, t)}
  </g>
);

const calebReact = (t: number, len: number, expr: Pose['expr'], cx = 1330, zoom = 1.9) => {
  const pose = poseAt(t, [
    { f: 0, p: { ...idle(1400, 726, 1.0, { yaw: -0.4, look: 0.5, expr, armL: { a: 10, b: -8 }, armR: { a: 14, b: -12 } }), ...faceAt(t, [[0, expr]]) } },
    { f: len * 0.5, p: { look: 0.6, headTilt: expr === 'smug' ? -4 : 5 } },
    { f: len, p: { look: 0.55 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, cx], [len, cx - 30]]), kf(t, [[0, 600], [len, 585]]), kf(t, [[0, zoom], [len, zoom * 1.08]]))}>
      <GasStore t={t + 410} id={`gsr${cx}`} dark={0.3} tubes={1} out={<LotThroughGlass t={t} neon={0.8} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <Notebook x={1150} y={740} w={380} rot={-6} gloss={[0, 3]} t={t} />
    </g>
  );
};

// ---------- P2S18: "Quy tắc số 1." ----------
export const P2S18: React.FC<ShotProps> = ({ t, len }) => <>{nbShot(t, len, 1150, 1.5, 0)}</>;
// ---------- P2S19: rule 1 — keep the OPEN sign lit till 2 AM ----------
export const P2S19: React.FC<ShotProps> = ({ t, len }) => <>{nbShot(t, len, 1150, 1.7, 0, 40)}</>;
// ---------- P2S20: Caleb — "không tắt sớm hơn, không tắt muộn hơn" ----------
export const P2S20: React.FC<ShotProps> = ({ t, len }) => <>{calebReact(t, len, 'neutral')}</>;
// ---------- P2S21: "Quy tắc số 2." ----------
export const P2S21: React.FC<ShotProps> = ({ t, len }) => <>{nbShot(t, len, 1180, 1.6, 1)}</>;
// ---------- P2S22: three bottles + old coins ----------
export const P2S22: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1120]]), kf(t, [[0, 790], [len, 800]]), kf(t, [[0, 1.8], [len, 2.1]]))}>
      {desk(t)}
      <Notebook x={NB.x} y={NB.y} w={NB.w} rot={-3} gloss={[0, 3]} t={t} />
      {ruleHi(1, t)}
      {/* three water bottles fanned on the counter edge */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${860 + i * 46} ${660 - i * 8}) rotate(${-10 + i * 10})`}>
          <rect x={-13} y={-70} width={26} height={80} rx={8} fill="#BFE3F0" opacity={0.75} stroke={K.INK} strokeWidth={3.5} />
          <rect x={-8} y={-88} width={16} height={20} rx={4} fill="#7AB8CC" stroke={K.INK} strokeWidth={3} />
          <rect x={-9} y={-48} width={18} height={30} rx={3} fill="#FFFFFF" opacity={0.8} />
        </g>
      ))}
      {/* old coin */}
      <K.Coin64 x={760} y={720} r={46} t={t} />
    </g>
  );
};
// ---------- P2S23: "mỉm cười lịch sự… không nhìn vào mắt" — Caleb's reaction ----------
export const P2S23: React.FC<ShotProps> = ({ t, len }) => <>{calebReact(t, len, 'smug')}</>;
// ---------- P2S24: "Quy tắc số 3." ----------
export const P2S24: React.FC<ShotProps> = ({ t, len }) => <>{nbShot(t, len, 1140, 1.55, 2)}</>;
// ---------- P2S25: knock → knock back two beats ----------
export const P2S25: React.FC<ShotProps> = ({ t, len }) => {
  const knock = (ph: number) => (Math.sin((t - ph) * 0.9) > 0.2 && t > ph ? 1 : 0);
  return (
    <g transform={camT(kf(t, [[0, 1140], [len, 1110]]), kf(t, [[0, 795], [len, 805]]), kf(t, [[0, 1.75], [len, 2.0]]))}>
      {desk(t)}
      <Notebook x={NB.x} y={NB.y} w={NB.w} rot={-3} gloss={[0, 3]} t={t} />
      {ruleHi(2, t)}
      {/* the stockroom door at frame right, knocking pulses */}
      <g transform="translate(1780 640)">
        <rect x={-70} y={-160} width={140} height={320} fill="#3A3F4A" stroke={K.INK} strokeWidth={6} />
        <rect x={-56} y={-142} width={112} height={284} fill="#4A505E" stroke="#2A2E38" strokeWidth={4} />
        <circle cx={40} cy={0} r={8} fill="#8A93AE" />
        {/* knock vibration rings */}
        {[0, 1, 2].map((i) => {
          const ph = i * 34;
          const k = clamp(1 - ((t - ph) % 60) / 26);
          return t > ph ? <circle key={i} cx={-56} cy={-20 + i * 60} r={10 + (1 - k) * 26} fill="none" stroke="#8FD3FF" strokeWidth={3} opacity={k * 0.5} /> : null;
        })}
      </g>
    </g>
  );
};
// ---------- P2S26: "tắt đèn hành lang và quay lại quầy" ----------
export const P2S26: React.FC<ShotProps> = ({ t, len }) => <>{nbShot(t, len, 1150, 1.9, 2, 30)}</>;
// ---------- P2S27: "Quy tắc số 4." ----------
export const P2S27: React.FC<ShotProps> = ({ t, len }) => <>{nbShot(t, len, 1160, 1.6, 3)}</>;
// ---------- P2S28: 2:17 AM, black truck at pump 4 ----------
export const P2S28: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1050], [len, 1000]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.2], [len, 1.45]]))}>
      <GasLot t={t + 420} id="lot228" neon={0.5} dark={0.4} />
      <g transform="translate(1030 720) scale(0.8)">
        <BlackTruck x={0} y={0} s={1} lights={1} id="lot228tk" />
      </g>
      <Tag x={960} y={140} t={t} text="02:17" w={240} />
      {/* notebook corner intrudes bottom-left as the "rule" being read */}
      <g transform="translate(420 980) rotate(-8)">
        <Notebook x={0} y={0} w={360} rot={0} gloss={[0, 3]} t={t} />
      </g>
    </g>
  );
};
// ---------- P2S29–S30: "bóng người cầu cứu… mở hé cửa sau" — Caleb uneasy ----------
export const P2S29: React.FC<ShotProps> = ({ t, len }) => <>{calebReact(t, len, 'worried', 1360, 2.0)}</>;
export const P2S30: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { ...idle(1400, 726, 1.0, { yaw: -0.4, look: 0.5, expr: 'worried', armL: { a: 10, b: -8 }, armR: { a: 14, b: -12 } }), ...faceAt(t, [[0, 'worried']]) } },
    { f: len * 0.5, p: { look: -0.4, headTilt: 8, expr: 'shock' } },
    { f: len, p: { look: -0.3 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1380], [len, 1340]]), kf(t, [[0, 585], [len, 570]]), kf(t, [[0, 2.1], [len, 2.4]]))}>
      <GasStore t={t + 430} id="gs230" dark={0.45} tubes={0.9} out={<LotThroughGlass t={t} neon={0.6} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* the back door ajar — dark slit */}
      <rect x={1640} y={430} width={20} height={330} fill="#05070C" opacity={0.8} />
    </g>
  );
};
// ---------- P2S31: "Quy tắc số 5." ----------
export const P2S31: React.FC<ShotProps> = ({ t, len }) => <>{nbShot(t, len, 1170, 1.6, 4)}</>;
// ---------- P2S32: never answer the landline after 1 AM — phone insert ----------
export const P2S32: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1800], [len, 1740]]), kf(t, [[0, 660], [len, 650]]), kf(t, [[0, 1.6], [len, 1.9]]))}>
      {/* counter-top close-up: the black landline */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#3A2E22" />
      <polygon points="900,560 2200,520 2400,900 700,940" fill="#5A4630" />
      <Glow x={1700} y={640} r={300} o={0.3} />
      {/* phone body + coiled cord */}
      <g transform="translate(1780 660)">
        <rect x={-90} y={-46} width={180} height={52} rx={14} fill="#1C1A22" stroke="#000" strokeWidth={4} />
        <rect x={-60} y={-32} width={120} height={22} rx={6} fill="#2A2836" />
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={-66 + i * 10} cy={-6} r={4} fill="#3A3848" />
        ))}
        <path d="M -90 -24 q -90 30 -50 80 q 30 40 10 90" fill="none" stroke="#14121C" strokeWidth={8} strokeLinecap="round" />
      </g>
      {/* clock above: past 1 AM */}
      <g transform="translate(1780 480)">
        <circle r={40} fill="#F4EEE0" stroke={K.INK} strokeWidth={5} />
        <line x1={0} y1={6} x2={10} y2={-20} stroke={K.INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={0} y1={6} x2={-14} y2={-12} stroke="#B4543F" strokeWidth={5} strokeLinecap="round" />
      </g>
      <Tag x={960} y={180} t={t} text="01:00 AM" w={240} />
      {/* notebook edge bottom-left */}
      <g transform="translate(560 940) rotate(-9)">
        <Notebook x={0} y={0} w={380} rot={0} gloss={[0, 3]} t={t} />
      </g>
    </g>
  );
};

export const p2c3Shots: ShotMap = {
  P2S18, P2S19, P2S20, P2S21, P2S22, P2S23, P2S24, P2S25, P2S26, P2S27,
  P2S28, P2S29, P2S30, P2S31, P2S32,
};
