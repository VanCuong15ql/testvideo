import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p4c3 — the trap springs shut (P4S25–P4S39, 480.4–535.2 s).
// Design: interior dread beats → exterior neon death → door-lock checks → final
// corner hide. Keyframe budget: sweat bead, clock sweep to 02:00, breaker lever,
// neon fade, lock-turn clicks, breathing fog, countdown tag.

const {CounterFace, 
  GasLot, GasStore, StockHall, LotThroughGlass, NeonOpen, BlackTruck, Notebook,
  Glow, Dust, Snow,
  CALEB, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, walkPose, joints, toWorld, Hero, Tag, Sparkle, DreadPulse, Say,
} = K;

const caleb = (t: number, expr: Pose['expr'], look = 0.5, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1350, 730, 0.98, { yaw: -0.45, look, expr, armL: { a: 12, b: -8 }, armR: { a: 16, b: -10 }, ...extra }),
  ...faceAt(t, [[0, expr]]),
});

const darkStore = (t: number, id: string, spill = 0.22, tubes = 0.1) => (
  <GasStore t={t + 770} id={id} dark={0.88} tubes={tubes}
    out={
      <g>
        <rect x={480} y={310} width={840} height={350} fill="#060810" />
        <rect x={480} y={520} width={840} height={140} fill="#2A3350" opacity={spill} />
        <rect x={480} y={600} width={840} height={60} fill="#12162A" />
      </g>
    } />
);

const WallClock = ({ x, y, r, hh, mm }: { x: number; y: number; r: number; hh: number; mm: number }) => {
  const ma = (mm / 60) * Math.PI * 2 - Math.PI / 2;
  const ha = (((hh % 12) + mm / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#F4EEE0" stroke={K.INK} strokeWidth={5} />
      <line x1={0} y1={r * 0.1} x2={Math.cos(ha) * r * 0.45} y2={Math.sin(ha) * r * 0.45 + r * 0.1} stroke={K.INK} strokeWidth={6} strokeLinecap="round" />
      <line x1={0} y1={r * 0.1} x2={Math.cos(ma) * r * 0.65} y2={Math.sin(ma) * r * 0.65 + r * 0.1} stroke="#B4543F" strokeWidth={4} strokeLinecap="round" />
      <circle cy={r * 0.1} r={4} fill={K.INK} />
    </g>
  );
};

// ---------- P4S25: cold sweat — close ----------
export const P4S25: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'shock', 0.6, { headTilt: 6 }) },
    { f: len * 0.5, p: { expr: 'worried', look: 0.75, headTilt: 8 } },
    { f: len, p: { look: 0.7 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1450], [len, 1390]]), kf(t, [[0, 580], [len, 560]]), kf(t, [[0, 2.6], [len, 3.0]]))}>
      {darkStore(t, 'gs425', 0.15)}
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      {/* sweat bead sliding */}
      <circle cx={1470} cy={kf(t, [[0, 560], [len, 640]])} r={5} fill="#BFD4F0" opacity={0.8} />
      <DreadPulse t={t} o={0.5} />
    </g>
  );
};

// ---------- P4S26–S27: predecessor or Arthur rewrote it ----------
export const P4S26: React.FC<ShotProps> = ({ t, len }) => {
  // notebook + a shadowy second figure silhouette behind
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1100]]), kf(t, [[0, 660], [len, 640]]), kf(t, [[0, 1.6], [len, 1.9]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#1E1A24" />
      <polygon points="500,560 1700,530 2100,1060 -100,1080" fill="#3E3448" />
      <Notebook x={1150} y={730} w={600} rot={-3} gloss={[0, 3]} t={t} />
      {/* shadow figure looming */}
      <g transform="translate(1500 420)" opacity={0.55}>
        <ellipse cx={0} cy={-140} rx={60} ry={70} fill="#0A0812" />
        <path d="M -70 -80 Q -80 80 -60 180 L 60 180 Q 80 80 70 -80 Z" fill="#0A0812" />
        <BlankEyesLocal x={0} y={-140} />
      </g>
      <DreadPulse t={t} o={0.4} />
    </g>
  );
};
const BlankEyesLocal: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={-20} cy={0} rx={9} ry={12} fill="#E8ECF4" opacity={0.85} />
    <ellipse cx={20} cy={0} rx={9} ry={12} fill="#E8ECF4" opacity={0.85} />
  </g>
);

export const P4S27: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1150], [len, 1120]]), kf(t, [[0, 715], [len, 695]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#241D16" />
    <polygon points="500,560 1700,530 2100,1060 -100,1080" fill="#4E4030" />
    <Notebook x={1150} y={740} w={640} rot={-3} gloss={[0, 3]} t={t} />
    {/* rewrite sheen on rules 1 & 4 */}
    <g transform="translate(1150 740)" opacity={0.5}>
      {[0, 3].map((i) => {
        const ly = -198 + 66 + i * 67;
        return <rect key={i} x={-295} y={ly - 24} width={590} height={52} rx={12} fill="#8FB8FF" opacity={0.15} />;
      })}
    </g>
    <Tag x={960} y={170} t={t} text="DELIBERATE" w={240} />
  </g>
);

// ---------- P4S28–S32: the lure, spelled out ----------
export const P4S28: React.FC<ShotProps> = ({ t, len }) => {
  // split: notebook "fake" line vs original "real" line
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 680], [len, 660]]), kf(t, [[0, 1.7], [len, 2.0]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#241D16" />
      <polygon points="500,560 1700,530 2100,1060 -100,1080" fill="#4E4030" />
      <g transform="translate(700 730) rotate(-4)">
        <Notebook x={0} y={0} w={380} rot={0} gloss={[0, 3]} t={t} />
      </g>
      <Tag x={700} y={480} t={t} text="FAKE LINE" w={200} />
      <g transform="translate(1250 740) rotate(4)">
        <path d="M -160 -120 L 150 -110 L 160 20 L 145 110 L -155 120 L -165 10 Z" fill={K.PAPER} stroke={K.INK} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={-125} y1={-90 + i * 55} x2={i === 3 ? 40 : 125} y2={-88 + i * 55} stroke="#8A7E68" strokeWidth={3} opacity={0.7} />
        ))}
      </g>
      <Tag x={1250} y={480} t={t} text="REAL RULE" w={200} />
      <DreadPulse t={t} o={0.3} />
    </g>
  );
};

export const P4S29: React.FC<ShotProps> = ({ t, len }) => {
  // imagined: back door ajar, cold air, silhouette beyond
  const ajar = kf(t, [[0, 0], [len * 0.6, 16], [len, 14]]);
  return (
    <g transform={camT(kf(t, [[0, 1450], [len, 1400]]), kf(t, [[0, 600], [len, 580]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
      <GasStore t={t + 780} id="gs429" dark={0.8} tubes={0.15} out={<LotThroughGlass t={t} neon={0.3} dark={0.6} />} />
      <g transform="translate(1650 520)">
        <rect x={-85} y={-190} width={170} height={380} fill="#3A3F4A" stroke={K.INK} strokeWidth={6} />
        <g transform={`rotate(${-ajar} -85 0)`}>
          <rect x={-85} y={-190} width={170} height={380} fill="#232833" stroke="#14181F" strokeWidth={4} />
          <rect x={-70} y={-172} width={140} height={344} fill="#05070C" />
        </g>
        {/* pale shape beyond the gap */}
        <ellipse cx={-20} cy={30} rx={26} ry={60} fill="#0A0C14" opacity={0.9} />
        <BlankEyesLocal x={-20} y={-20} />
      </g>
      <Glow x={1600} y={540} r={140} o={0.12} />
      <DreadPulse t={t} o={0.45} />
    </g>
  );
};

export const P4S30: React.FC<ShotProps> = ({ t, len }) => {
  // boundary shatter metaphor: the lot's edge cracks
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.2], [len, 1.5]]))}>
      <GasLot t={t + 790} id="lot430" neon={0.5} dark={0.3} />
      <Snow t={t} n={100} o={0.9} wind={44} />
      {/* glowing boundary line across the lot */}
      <line x1={200} y1={820} x2={1720} y2={820} stroke="#8FD3FF" strokeWidth={4} opacity={0.5 + 0.2 * Math.sin(t * 0.2)} strokeDasharray="30 14" />
      {/* crack spreading from center */}
      <path d={`M 960 820 l ${-40 - t * 0.4} ${30 + Math.sin(t * 0.3) * 8} l ${30} ${50} l ${-20} ${40} l ${50} ${60}`}
        fill="none" stroke="#0A0C14" strokeWidth={6} opacity={clamp(t / 40) * 0.8} />
      <Tag x={960} y={160} t={t} text="BOUNDARY" w={260} />
    </g>
  );
};

export const P4S31: React.FC<ShotProps> = ({ t, len }) => {
  // notebook + clock — "the editor doesn't sleep"
  return (
    <g transform={camT(kf(t, [[0, 1100], [len, 1060]]), kf(t, [[0, 680], [len, 660]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#1E1A24" />
      <polygon points="500,560 1700,530 2100,1060 -100,1080" fill="#3E3448" />
      <Notebook x={1050} y={730} w={560} rot={-4} gloss={[0, 3]} t={t} />
      <WallClock x={1550} y={420} r={56} hh={1} mm={58} />
      <Tag x={960} y={180} t={t} text="HE DOESN'T SLEEP" w={320} />
      <DreadPulse t={t} o={0.35} />
    </g>
  );
};

export const P4S32: React.FC<ShotProps> = ({ t, len }) => {
  // Caleb realizes — he's the lure
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'shock', 0.5, { armL: { a: 20, b: -12 }, armR: { a: 24, b: -14 } }) },
    { f: len * 0.5, p: { expr: 'worried', look: -0.6, headTilt: -8 } },
    { f: len, p: { look: -0.5 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1380], [len, 1330]]), kf(t, [[0, 580], [len, 560]]), kf(t, [[0, 2.4], [len, 2.8]]))}>
      {darkStore(t, 'gs432', 0.15)}
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      {/* his gaze toward the back door */}
      <rect x={1600} y={430} width={22} height={320} fill="#05070C" opacity={0.8} />
      <DreadPulse t={t} o={0.55} />
    </g>
  );
};

// ---------- P4S33: clock hits 2:00 ----------
export const P4S33: React.FC<ShotProps> = ({ t, len }) => {
  const chime = Math.max(0, Math.sin(t * 1.2)) * clamp(1 - t / 50);
  return (
    <g transform={camT(kf(t, [[0, 1500], [len, 1450]]), kf(t, [[0, 560], [len, 540]]), kf(t, [[0, 2.0], [len, 2.4]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#1A1420" />
      <polygon points="1100,520 2000,480 2200,900 900,940" fill="#3E3040" />
      <Glow x={1500} y={620} r={300} o={0.2} />
      <WallClock x={1500} y={600} r={110} hh={2} mm={0} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={1500} cy={600} r={130 + i * 50 + t} fill="none" stroke="#FFE9B0" strokeWidth={4} opacity={chime * (0.5 - i * 0.12)} />
      ))}
      <Tag x={960} y={160} t={t} text="02:00" w={280} />
      <DreadPulse t={t} o={0.5} />
    </g>
  );
};

// ---------- P4S34–S35: he kills the neon ----------
export const P4S34: React.FC<ShotProps> = ({ t, len }) => {
  const run = kf(t, [[0, 500], [len * 0.6, 950], [len, 980]]);
  const pose = walkPose(run, t * 0.6, 800, 0.95, { yaw: 0.6, look: 0.5, expr: 'worried', handR: 'open' }, 1);
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 1050]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 1.3], [len, 1.6]]))}>
      {darkStore(t, 'gs434', 0.15)}
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      {/* control panel on the wall */}
      <g transform="translate(1650 560)">
        <rect x={-60} y={-120} width={120} height={240} fill="#2A2E38" stroke={K.INK} strokeWidth={5} />
        <rect x={-40} y={-100} width={80} height={200} fill="#1A1E28" />
        <circle cx={0} cy={-40} r={16} fill="#B4543F" stroke={K.INK} strokeWidth={3} />
        <rect x={-20} y={10} width={40} height={120} rx={8} fill="#3A4254" stroke={K.INK} strokeWidth={3} />
      </g>
    </g>
  );
};

export const P4S35: React.FC<ShotProps> = ({ t, len }) => {
  // breaker flips — neon dies
  const flip = kf(t, [[0, 0], [len * 0.4, 0], [len * 0.5, 1], [len, 1]]);
  const pose = caleb(t, 'shock', 0.7, { armL: { a: 60, b: -30 }, handL: 'open', x: 1500 });
  return (
    <g transform={camT(kf(t, [[0, 1400], [len, 1350]]), kf(t, [[0, 600], [len, 580]]), kf(t, [[0, 1.6], [len, 1.9]]))}>
      {darkStore(t, 'gs435', 0.1, 0.05)}
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      {/* breaker lever */}
      <g transform="translate(1650 560)">
        <rect x={-60} y={-120} width={120} height={240} fill="#2A2E38" stroke={K.INK} strokeWidth={5} />
        <rect x={-40} y={-100} width={80} height={200} fill="#1A1E28" />
        <g transform={`rotate(${lerp(30, -30, flip)} 0 60)`}>
          <rect x={-8} y={40} width={16} height={90} rx={6} fill="#C9CEDA" stroke={K.INK} strokeWidth={3} />
          <circle cy={36} r={14} fill="#B4543F" stroke={K.INK} strokeWidth={3} />
        </g>
        {/* spark */}
        {flip > 0 && flip < 0.4 && <circle cx={0} cy={20} r={20 + t * 2} fill="#FFE9B0" opacity={(0.4 - flip) * 1.5} />}
      </g>
      <DreadPulse t={t} o={0.4} />
    </g>
  );
};

// ---------- P4S36: exterior — station sinks into dim lamp light ----------
export const P4S36: React.FC<ShotProps> = ({ t, len }) => {
  const neonOff = kf(t, [[0, 1], [len * 0.4, 1], [len * 0.6, 0], [len, 0]]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 0.95], [len, 1.2]]))}>
      <GasLot t={t + 800} id="lot436" neon={neonOff} dark={0.45} />
      <Snow t={t * 1.1} n={120} o={0.9} wind={40} />
      {/* small work lamp still on */}
      <Glow x={960} y={800} r={200} o={0.35} />
      <ellipse cx={960} cy={810} rx={180} ry={30} fill="#FFE9B0" opacity={0.12} />
      <Tag x={960} y={150} t={t} text="SIGN OFF" w={240} />
    </g>
  );
};

// ---------- P4S37–S38: checks locks, retreats to the corner ----------
export const P4S37: React.FC<ShotProps> = ({ t, len }) => {
  // front door check
  return (
    <g transform={camT(kf(t, [[0, 1300], [len, 1250]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 1.4], [len, 1.7]]))}>
      {darkStore(t, 'gs437', 0.12)}
      {/* front door with deadbolt */}
      <g transform="translate(640 560)">
        <rect x={-90} y={-200} width={180} height={400} fill="#4A4038" stroke={K.INK} strokeWidth={6} />
        <rect x={-70} y={-180} width={140} height={360} fill="#5A5048" stroke="#3A322C" strokeWidth={4} />
        <rect x={30} y={-20} width={26} height={60} rx={6} fill="#8A93AE" stroke={K.INK} strokeWidth={3} />
        {/* lock click flash */}
        <circle cx={43} cy={10} r={18} fill="#8FD3FF" opacity={Math.max(0, Math.sin(t * 1.5)) * clamp(1 - t / 40) * 0.5} />
      </g>
      <Hero look={CALEB} pose={caleb(t, 'worried', -0.7, { armL: { a: 50, b: -28 }, handL: 'open' })} rimId="rimR" shadow={0} />
    </g>
  );
};

export const P4S38: React.FC<ShotProps> = ({ t, len }) => {
  // back door check then corner hide
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'worried', 0.6, { armL: { a: 40, b: -22 }, handL: 'open' }) },
    { f: len * 0.5, p: { x: 1050, armL: { a: 20, b: -12 }, armR: { a: 30, b: -16 }, expr: 'tired' } },
    { f: len, p: { x: 1000, armL: { a: 14, b: -8 }, armR: { a: 18, b: -10 }, look: 0.6 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1250], [len, 1150]]), kf(t, [[0, 620], [len, 590]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
      {darkStore(t, 'gs438', 0.1)}
      {/* back door far right, now locked */}
      <g transform="translate(1700 540)">
        <rect x={-80} y={-180} width={160} height={360} fill="#3A3F4A" stroke={K.INK} strokeWidth={6} />
        <rect x={-62} y={-160} width={124} height={320} fill="#4A505E" stroke="#2A2E38" strokeWidth={4} />
        <rect x={30} y={-10} width={22} height={50} rx={5} fill="#8A93AE" stroke={K.INK} strokeWidth={3} />
      </g>
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <CounterFace />
      <DreadPulse t={t} o={0.4} />
    </g>
  );
};

// ---------- P4S39: "17 minutes. 2:17." — corner wide ----------
export const P4S39: React.FC<ShotProps> = ({ t, len }) => {
  const pose = caleb(t, 'tired', 0.6, { armL: { a: 10, b: -8 }, armR: { a: 14, b: -10 }, headTilt: 8 });
  return (
    <g transform={camT(kf(t, [[0, 1200], [len, 1150]]), kf(t, [[0, 590], [len, 565]]), kf(t, [[0, 1.1], [len, 1.4]]))}>
      {darkStore(t, 'gs439', 0.08, 0.05)}
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <CounterFace />
      {/* breathing fog */}
      {[0, 1].map((i) => {
        const ph = (t + i * 45) % 90;
        return ph < 30 ? <ellipse key={i} cx={1250 + ph} cy={720 - ph * 0.4} rx={7 + ph * 0.3} ry={4 + ph * 0.2} fill="#C9D4E8" opacity={(1 - ph / 30) * 0.12} /> : null;
      })}
      <Tag x={960} y={150} t={t} text="17 MIN → 02:17" w={300} />
      <DreadPulse t={t} o={0.5} />
    </g>
  );
};

export const p4c3Shots: ShotMap = {
  P4S25, P4S26, P4S27, P4S28, P4S29, P4S30, P4S31, P4S32, P4S33, P4S34,
  P4S35, P4S36, P4S37, P4S38, P4S39,
};
