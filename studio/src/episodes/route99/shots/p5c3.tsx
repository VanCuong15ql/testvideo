import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p5c3 — the plea, and the guilt it digs up (P5S18–P5S27, 598.9–630.9 s).
// Design: Maya at glass (exterior) alternating with Caleb's interior reactions.
// Her details — red knit, forehead scar, trembling — get insert shots. Keyframe
// budget: reach pulses, breath fog, Caleb's recoil keys, scar glint, snow settle.

const {
  GasLot, GasStore, LotThroughGlass, BlackTruck, Snow, Glow, Dust,
  CALEB, MAYA, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, walkPose, joints, toWorld, Hero, Tag, Sparkle, DreadPulse, Say,
} = K;

const mayaAtGlass = (t: number, s = 1.1, expr: Pose['expr'] = 'worried', reach = 1): Pose => ({
  ...idle(980, 690, s, {
    yaw: 0.45, look: -0.45, expr,
    armL: { a: 35, b: -22 }, armR: { a: 55 + reach * 25, b: -30 },
    handL: 'open', handR: 'open', headTilt: 8,
  }),
  ...faceAt(t, [[0, expr]]),
});

const calebReact = (t: number, expr: Pose['expr'], look = 0.85, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1380, 730, 0.98, { yaw: -0.55, look, expr, armL: { a: 15, b: -10 }, armR: { a: 20, b: -12 }, ...extra }),
  ...faceAt(t, [[0, expr]]),
});

// ---------- P5S18: "Caleb, I know you're in there." ----------
export const P5S18: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 1000], [len, 960]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.6], [len, 2.0]]))}>
      <GasLot t={t + 970} id="lot518" neon={0.55} dark={0.35} noTruck />
      <Snow t={t * 0.2} n={35} o={0.18} wind={8} />
      <Hero look={MAYA} pose={mayaAtGlass(t, 1.15)} rimId="rimM" shadow={0} />
      <g transform="translate(1520 720) scale(0.75)" opacity={0.85}>
        <BlackTruck x={0} y={0} s={1} lights={0.8} id="lot518tk" />
      </g>
    </g>
    <Say x={960} y={300} tx={1000} ty={560} text="Caleb, em biết anh ở trong đó." at={2} until={len - 2} t={t} maxW={460} fs={40} />
  </>
);

// ---------- P5S19: "Don't leave me again." ----------
export const P5S19: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 990], [len, 950]]), kf(t, [[0, 630], [len, 605]]), kf(t, [[0, 1.9], [len, 2.3]]))}>
      <GasLot t={t + 980} id="lot519" neon={0.5} dark={0.4} noTruck />
      <Snow t={t * 0.2} n={30} o={0.16} wind={8} />
      <Hero look={MAYA} pose={mayaAtGlass(t, 1.25, 'worried', 1.3)} rimId="rimM" shadow={0} />
      <g transform="translate(1520 720) scale(0.75)" opacity={0.8}>
        <BlackTruck x={0} y={0} s={1} lights={0.7} id="lot519tk" />
      </g>
    </g>
    <Say x={700} y={280} tx={960} ty={570} text="Đừng bỏ mặt em lần nữa." at={2} until={len - 2} t={t} maxW={420} fs={42} />
  </>
);

// ---------- P5S20: "You promised to stay on until the cops came." ----------
export const P5S20: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 1000], [len, 960]]), kf(t, [[0, 615], [len, 590]]), kf(t, [[0, 1.7], [len, 2.1]]))}>
      <GasLot t={t + 990} id="lot520" neon={0.5} dark={0.4} noTruck />
      <Snow t={t * 0.2} n={30} o={0.16} wind={8} />
      <Hero look={MAYA} pose={mayaAtGlass(t, 1.2)} rimId="rimM" shadow={0} />
      <g transform="translate(1520 720) scale(0.75)" opacity={0.8}>
        <BlackTruck x={0} y={0} s={1} lights={0.7} id="lot520tk" />
      </g>
    </g>
    <Say x={1100} y={290} tx={990} ty={560} text="Anh đã hứa giữ máy đến khi cảnh sát tới mà." at={2} until={len - 2} t={t} maxW={500} fs={38} />
  </>
);

// ---------- P5S21: "Please open the door, it's freezing out here." ----------
export const P5S21: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 990], [len, 950]]), kf(t, [[0, 625], [len, 600]]), kf(t, [[0, 1.8], [len, 2.2]]))}>
      <GasLot t={t + 1000} id="lot521" neon={0.5} dark={0.4} noTruck />
      <Snow t={t * 0.2} n={30} o={0.16} wind={8} />
      <Hero look={MAYA} pose={mayaAtGlass(t, 1.15, 'worried', 1.4)} rimId="rimM" shadow={0} />
      <g transform="translate(1520 720) scale(0.75)" opacity={0.8}>
        <BlackTruck x={0} y={0} s={1} lights={0.7} id="lot521tk" />
      </g>
      {/* her breath fog bigger */}
      <ellipse cx={960} cy={560} rx={80} ry={30} fill="#C9D4E8" opacity={0.2} />
    </g>
    <Say x={800} y={290} tx={980} ty={560} text="Làm ơn mở cửa đi, ngoài này lạnh quá." at={2} until={len - 2} t={t} maxW={480} fs={38} />
  </>
);

// ---------- P5S22–S23: his heart skips — the guilt resurfaces ----------
export const P5S22: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebReact(t, 'neutral', 0.7) },
    { f: 5, p: { y: 730 - 18, expr: 'shock', look: 0.9 }, ease: easeOut },
    { f: len * 0.5, p: { y: 730 - 6, expr: 'worried' } },
    { f: len, p: { y: 730 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1420], [len, 1360]]), kf(t, [[0, 585], [len, 560]]), kf(t, [[0, 2.8], [len, 3.2]]))}>
      <GasStore t={t + 1010} id="gs522" dark={0.7} tubes={0.25} out={
        <g>
          <rect x={480} y={310} width={840} height={350} fill="#080B16" />
          <rect x={480} y={520} width={840} height={140} fill="#3A4568" opacity={0.3} />
          <rect x={480} y={600} width={840} height={60} fill="#181E36" />
          <Hero look={MAYA} pose={mayaAtGlass(t + 1020, 0.85)} rimId="rimM" shadow={0} />
        </g>
      } />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      {/* heartbeat pulse ring */}
      <circle cx={1440} cy={600} r={30 + (t % 50) * 2} fill="none" stroke="#E0453A" strokeWidth={4} opacity={clamp(1 - (t % 50) / 50) * 0.6} />
      <DreadPulse t={t} o={0.45} />
    </g>
  );
};

export const P5S23: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebReact(t, 'worried', 0.8) },
    { f: len * 0.5, p: { expr: 'shock', look: 0.9, headTilt: 6 } },
    { f: len, p: { look: 0.85 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1400], [len, 1340]]), kf(t, [[0, 580], [len, 555]]), kf(t, [[0, 2.4], [len, 2.8]]))}>
      <GasStore t={t + 1020} id="gs523" dark={0.75} tubes={0.2} out={
        <g>
          <rect x={480} y={310} width={840} height={350} fill="#080B16" />
          <rect x={480} y={520} width={840} height={140} fill="#3A4568" opacity={0.3} />
          <rect x={480} y={600} width={840} height={60} fill="#181E36" />
          <Hero look={MAYA} pose={mayaAtGlass(t + 1030, 0.85)} rimId="rimM" shadow={0} />
        </g>
      } />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <DreadPulse t={t} o={0.55} />
    </g>
  );
};

// ---------- P5S24: every detail lines up — red sweater, scar, voice, promise ----------
export const P5S24: React.FC<ShotProps> = ({ t, len }) => {
  // Maya close-up: red knit collar, forehead scar
  const pose = mayaAtGlass(t + 1040, 1.5, 'worried', 0.8);
  pose.headTilt = 12;
  return (
    <g transform={camT(kf(t, [[0, 980], [len, 940]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 2.0], [len, 2.5]]))}>
      <GasLot t={t + 1040} id="lot524" neon={0.45} dark={0.45} noTruck />
      <Snow t={t * 0.15} n={25} o={0.14} wind={6} />
      <Hero look={MAYA} pose={pose} rimId="rimM" shadow={0} />
      {/* red knit collar */}
      <path d="M 930 760 q 50 30 100 0 l -10 40 q -40 18 -80 0 Z" fill="#8E2E3A" stroke={K.INK} strokeWidth={4} opacity={0.9} />
      {/* forehead scar */}
      <path d="M 968 596 l 22 -8" stroke="#A85A50" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      <DreadPulse t={t} o={0.4} />
    </g>
  );
};

// ---------- P5S25–S27: inserts — scar glint, trembling, the promise ----------
export const P5S25: React.FC<ShotProps> = ({ t, len }) => {
  // scar close-up
  return (
    <g transform={camT(kf(t, [[0, 990], [len, 960]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 3.4], [len, 4.0]]))}>
      <GasLot t={t + 1050} id="lot525" neon={0.4} dark={0.5} noTruck />
      <Snow t={t * 0.15} n={20} o={0.12} wind={6} />
      <Hero look={MAYA} pose={mayaAtGlass(t + 1050, 1.8, 'worried', 0.6)} rimId="rimM" shadow={0} />
      <circle cx={980} cy={600} r={10} fill="#C45A4A" opacity={0.5 + 0.3 * Math.sin(t * 0.2)} />
    </g>
  );
};

export const P5S26: React.FC<ShotProps> = ({ t, len }) => {
  // her hand trembling on the glass
  const tremble = Math.sin(t * 1.1) * 5;
  const pose = mayaAtGlass(t + 1060, 1.3, 'worried', 1.5);
  return (
    <g transform={camT(kf(t, [[0, 1050], [len, 1000]]), kf(t, [[0, 660], [len, 635]]), kf(t, [[0, 2.2], [len, 2.7]]))}>
      <GasLot t={t + 1060} id="lot526" neon={0.45} dark={0.45} noTruck />
      <Snow t={t * 0.15} n={25} o={0.14} wind={6} />
      <Hero look={MAYA} pose={pose} rimId="rimM" shadow={0} />
      {/* trembling fingertips on glass */}
      <g transform={`translate(${985 + tremble} 580)`}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={-14 + i * 9} y={-26} width={7} height={26} rx={3} fill="#EAC9A6" stroke={K.INK} strokeWidth={2} opacity={0.95} />
        ))}
        <ellipse cx={0} cy={-28} rx={20} ry={14} fill="#EAC9A6" stroke={K.INK} strokeWidth={3} />
      </g>
      {/* motion ticks */}
      <path d={`M ${1000 + tremble} 540 l 8 -14 M ${1010 + tremble} 548 l 10 -10`} stroke="#C9D4E8" strokeWidth={3} opacity={0.6} strokeLinecap="round" />
    </g>
  );
};

export const P5S27: React.FC<ShotProps> = ({ t, len }) => {
  // the promise — two silhouettes: past phone call vs now glass
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 920]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.4], [len, 1.8]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#14101E" />
      {/* left: memory — phone between two silhouettes */}
      <g opacity={0.55}>
        <ellipse cx={700} cy={700} rx={90} ry={130} fill="#2A2438" />
        <ellipse cx={1100} cy={700} rx={90} ry={130} fill="#2A2438" />
        <rect x={930} y={640} width={140} height={220} rx={20} fill="#1C1A26" stroke={K.INK} strokeWidth={4} transform="rotate(90 1000 750)" />
      </g>
      {/* right: now — Maya at glass */}
      <g transform="translate(400 0)">
        <Hero look={MAYA} pose={mayaAtGlass(t + 1070, 0.9)} rimId="rimM" shadow={0} />
      </g>
      <Tag x={960} y={170} t={t} text="THE PROMISE" w={280} />
      <DreadPulse t={t} o={0.4} />
    </g>
  );
};

export const p5c3Shots: ShotMap = { P5S18, P5S19, P5S20, P5S21, P5S22, P5S23, P5S24, P5S25, P5S26, P5S27 };
