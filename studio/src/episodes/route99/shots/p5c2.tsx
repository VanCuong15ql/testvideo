import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p5c2 — Maya at the glass (P5S9–P5S17, 569.8–598.9 s).
// Design: interior shots see her through the glass (custom `out` node); exterior
// GasLot shots show her pressed to the window, truck behind, snow dead. Caleb's
// recognition beats cut between. Keyframe budget: reach-and-press on glass, breath
// fog, hand tremble, headlight flicker, Caleb recoil.

const {
  GasLot, GasStore, LotThroughGlass, BlackTruck, Snow, Glow, Dust,
  CALEB, MAYA, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, walkPose, joints, toWorld, Hero, Tag, Sparkle, DreadPulse, Say,
} = K;

/** Maya pressed at the glass — red knit, matted hair, pleading reach. */
const mayaGlass = (t: number, x = 980, y = 690, s = 0.95, expr: Pose['expr'] = 'worried', reach = 1): Pose => ({
  ...idle(x, y, s, {
    yaw: 0.5, look: -0.4, expr,
    armL: { a: 30, b: -20 }, armR: { a: 60 + reach * 20, b: -30 },
    handL: 'open', handR: 'open',
    headTilt: 6,
  }),
  ...faceAt(t, [[0, expr]]),
});

/** Exterior through-glass node: night lot + Maya at window + truck. */
const mayaOutside = (t: number, id: string, close = false) => (
  <g>
    <rect x={480} y={310} width={840} height={350} fill="#0A0E1C" />
    <rect x={480} y={520} width={840} height={140} fill="#3A4568" opacity={0.35} />
    <rect x={480} y={600} width={840} height={60} fill="#1A2038" />
    <Snow t={t * 0.3} n={40} o={0.25} wind={10} x0={480} y0={310} w={840} h={350} />
    {/* truck behind her */}
    <g transform="translate(880 420) scale(0.42)" opacity={0.85}>
      <BlackTruck x={0} y={0} s={1} lights={0.8} id={`${id}tk`} />
    </g>
    {/* Maya silhouette pressed at glass */}
    <Hero look={MAYA} pose={mayaGlass(t + 900, close ? 980 : 1000, 600, close ? 1.1 : 0.9)} rimId="rimM" shadow={0} />
  </g>
);

const calebWatch = (t: number, expr: Pose['expr'] = 'shock', look = 0.8, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1380, 730, 0.98, { yaw: -0.55, look, expr, armL: { a: 15, b: -10 }, armR: { a: 20, b: -12 }, ...extra }),
  ...faceAt(t, [[0, expr]]),
});

// ---------- P5S9: "Please, open the door for me." ----------
export const P5S9: React.FC<ShotProps> = ({ t, len }) => {
  const reach = kf(t, [[0, 0.4], [len * 0.5, 1], [len, 0.8]]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1250], [len, 1180]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.4], [len, 1.7]]))}>
        <GasStore t={t + 890} id="gs509" dark={0.55} tubes={0.4} out={mayaOutside(t, 'gs509')} />
        <Hero look={CALEB} pose={calebWatch(t, 'shock')} rimId="rimR" shadow={0} />
        <K.CounterFace />
        {/* her hand flat on the glass */}
        <ellipse cx={1000} cy={590} rx={26} ry={14} fill="#EAC9A6" opacity={0.9} />
      </g>
      <Say x={960} y={300} tx={1020} ty={560} text="Làm ơn, mở cửa cho tôi." at={2} until={len - 2} t={t} maxW={420} fs={42} />
    </>
  );
};

// ---------- P5S10: "It's chasing me. Please." ----------
export const P5S10: React.FC<ShotProps> = ({ t, len }) => {
  const tremble = Math.sin(t * 0.9) * 4;
  return (
    <>
      <g transform={camT(kf(t, [[0, 1100], [len, 1030]]), kf(t, [[0, 630], [len, 605]]), kf(t, [[0, 1.8], [len, 2.2]]))}>
        <GasStore t={t + 900} id="gs510" dark={0.55} tubes={0.4} out={mayaOutside(t, 'gs510', true)} />
        <Hero look={CALEB} pose={calebWatch(t, 'worried', 0.85)} rimId="rimR" shadow={0} />
        <K.CounterFace />
        {/* breath fog on the glass */}
        <ellipse cx={960 + tremble} cy={540} rx={70} ry={26} fill="#C9D4E8" opacity={0.18} />
      </g>
      <Say x={700} y={280} tx={950} ty={560} text="Nó đang đuổi theo tôi. Làm ơn." at={2} until={len - 2} t={t} maxW={440} fs={40} />
    </>
  );
};

// ---------- P5S11–S12: Caleb jolts — he knows that voice ----------
export const P5S11: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebWatch(t, 'neutral', 0.6) },
    { f: 6, p: { y: 730 - 26, expr: 'shock', look: 0.9, headTilt: -8 }, ease: easeOut },
    { f: len * 0.6, p: { y: 730 - 8, expr: 'shock' } },
    { f: len, p: { y: 730, expr: 'worried' } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1350], [len, 1280]]), kf(t, [[0, 590], [len, 565]]), kf(t, [[0, 1.8], [len, 2.1]]))}>
      <GasStore t={t + 910} id="gs511" dark={0.6} tubes={0.35} out={mayaOutside(t, 'gs511')} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* jolt shake lines */}
      <path d="M 1560 480 l 30 -20 M 1600 540 l 34 -14" stroke="#FFE9B0" strokeWidth={4} opacity={clamp(1 - t / 24) * 0.8} strokeLinecap="round" />
    </g>
  );
};

export const P5S12: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebWatch(t, 'shock', 0.9, { headTilt: 4 }) },
    { f: len * 0.5, p: { look: 0.95, expr: 'worried', headTilt: 6 } },
    { f: len, p: { look: 0.9 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1440], [len, 1380]]), kf(t, [[0, 590], [len, 565]]), kf(t, [[0, 2.6], [len, 3.0]]))}>
      <GasStore t={t + 920} id="gs512" dark={0.65} tubes={0.3} out={mayaOutside(t, 'gs512')} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <DreadPulse t={t} o={0.4} />
    </g>
  );
};

// ---------- P5S13: he peers through the shelf gap ----------
export const P5S13: React.FC<ShotProps> = ({ t, len }) => {
  const duck = kf(t, [[0, 720], [len * 0.5, 700], [len, 710]]);
  const pose = poseAt(t, [
    { f: 0, p: { ...idle(1250, duck, 0.95, { yaw: -0.7, look: 0.9, expr: 'worried', armL: { a: 30, b: -18 }, armR: { a: 35, b: -20 } }), ...faceAt(t, [[0, 'worried']]) } },
    { f: len * 0.5, p: { look: 0.95, headTilt: 5 } },
    { f: len, p: { look: 0.9 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1080]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.3], [len, 1.6]]))}>
      <GasStore t={t + 930} id="gs513" dark={0.55} tubes={0.4} out={mayaOutside(t, 'gs513')} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      {/* shelf slats framing the view */}
      <g opacity={0.85}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={420 + i * 0} y={300 + i * 130} width={200} height={34} fill="#3A2E1E" stroke={K.INK} strokeWidth={4} transform={`translate(${-i * 30} 0)`} />
        ))}
      </g>
      <K.CounterFace />
    </g>
  );
};

// ---------- P5S14–S15: the girl at the glass — red knit, blood & tears ----------
export const P5S14: React.FC<ShotProps> = ({ t, len }) => {
  const sway = Math.sin(t * 0.12) * 4;
  const pose = mayaGlass(t + 940, 980, 690, 1.15, 'worried');
  pose.x += sway * 0.3;
  return (
    <>
      <g transform={camT(kf(t, [[0, 1000], [len, 960]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.6], [len, 2.0]]))}>
        <GasLot t={t + 940} id="lot514" neon={0.6} dark={0.3} noTruck />
        <Snow t={t * 0.2} n={40} o={0.2} wind={8} />
        {/* Maya big at glass */}
        <Hero look={MAYA} pose={pose} rimId="rimM" shadow={0} />
        {/* glass reflection streak */}
        <rect x={760} y={380} width={440} height={10} fill="#C9D4E8" opacity={0.15} transform="rotate(-8 980 560)" />
        {/* truck behind */}
        <g transform="translate(1500 700) scale(0.8)" opacity={0.9}>
          <BlackTruck x={0} y={0} s={1} lights={0.9} id="lot514tk" />
        </g>
      </g>
      <Say x={960} y={300} tx={1000} ty={560} text="Maya…?" at={2} until={len - 2} t={t} maxW={300} fs={44} />
    </>
  );
};

export const P5S15: React.FC<ShotProps> = ({ t, len }) => {
  const pose = mayaGlass(t + 950, 980, 690, 1.3, 'worried', 1.2);
  pose.headTilt = 10;
  return (
    <g transform={camT(kf(t, [[0, 990], [len, 950]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 2.2], [len, 2.6]]))}>
      <GasLot t={t + 950} id="lot515" neon={0.55} dark={0.35} noTruck />
      <Snow t={t * 0.2} n={30} o={0.18} wind={8} />
      <Hero look={MAYA} pose={pose} rimId="rimM" shadow={0} />
      {/* blood smear on her cheek — dark streak */}
      <path d="M 985 640 q 14 22 -4 44" fill="none" stroke="#7A1E1E" strokeWidth={7} opacity={0.85} strokeLinecap="round" />
      <path d="M 1002 636 q 10 18 -2 36" fill="none" stroke="#7A1E1E" strokeWidth={4} opacity={0.6} strokeLinecap="round" />
      {/* tear tracks */}
      <path d="M 962 620 q -4 30 2 52" fill="none" stroke="#BFD4F0" strokeWidth={3} opacity={0.7} />
      <DreadPulse t={t} o={0.3} />
    </g>
  );
};

// ---------- P5S16–S17: "Maya—" / the 911 girl from two weeks ago ----------
export const P5S16: React.FC<ShotProps> = ({ t, len }) => {
  const pose = calebWatch(t, 'shock', 0.95);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1420], [len, 1360]]), kf(t, [[0, 580], [len, 555]]), kf(t, [[0, 2.8], [len, 3.2]]))}>
        <GasStore t={t + 960} id="gs516" dark={0.65} tubes={0.3} out={mayaOutside(t, 'gs516', true)} />
        <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      </g>
      <Say x={1100} y={300} tx={1380} ty={620} text="Maya—" at={2} until={len - 2} t={t} maxW={280} fs={46} />
    </>
  );
};

export const P5S17: React.FC<ShotProps> = ({ t, len }) => {
  // flashback: dark room, phone screen glow, 911 call UI
  const glowP = 0.5 + 0.2 * Math.sin(t * 0.15);
  return (
    <g transform={camT(kf(t, [[0, 1100], [len, 1050]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.2], [len, 1.5]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0C0A12" />
      {/* phone glowing in dark hand */}
      <g transform="translate(960 720) rotate(-8)">
        <rect x={-90} y={-150} width={180} height={300} rx={24} fill="#1C1A26" stroke={K.INK} strokeWidth={6} />
        <rect x={-74} y={-134} width={148} height={240} rx={12} fill="#0E1420" />
        {/* 911 call screen */}
        <text x={0} y={-60} textAnchor="middle" fontFamily="Arial" fontWeight="bold" fontSize={54} fill="#E0453A">911</text>
        <text x={0} y={-6} textAnchor="middle" fontFamily="Arial" fontSize={26} fill="#8FD3FF">CALLING…</text>
        <circle cx={0} cy={80} r={30} fill="#E0453A" opacity={0.4 + 0.3 * Math.sin(t * 0.8)} />
        <circle cx={0} cy={80} r={30} fill="none" stroke="#E0453A" strokeWidth={4} />
      </g>
      <Glow x={960} y={700} r={300} o={glowP * 0.4} />
      {/* two weeks ago tag */}
      <Tag x={960} y={180} t={t} text="2 WEEKS AGO · 911" w={320} />
      <DreadPulse t={t} o={0.35} />
    </g>
  );
};

export const p5c2Shots: ShotMap = { P5S9, P5S10, P5S11, P5S12, P5S13, P5S14, P5S15, P5S16, P5S17 };
