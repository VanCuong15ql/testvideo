import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p6c3 — he chooses the rules (P6S19–P6S27, 714.2–744.5 s).
// Design: Caleb yanks his hand back, kills every light, folds into the corner behind
// the counter. Through the glass Maya's face warps — eyes roll white, grin to ears,
// palm flat on the pane. Keyframe budget: hand recoil, breaker throw, darkness fall,
// face morph (eye roll, grin stretch), glass-rattle.

const {GasLot, 
  GasStore, LotThroughGlass, Snow, Glow, Dust, BlackTruck,
  CALEB, MAYA, ENTITY, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, walkPose, joints, toWorld, Hero, Tag, Sparkle, DreadPulse, Say,
} = K;

const mayaGlass = (t: number, s = 0.9, expr: Pose['expr'] = 'worried', reach = 1): Pose => ({
  ...idle(980, 600, s, { yaw: 0.45, look: -0.45, expr, armL: { a: 35, b: -22 }, armR: { a: 50 + reach * 20, b: -30 }, handL: 'open', handR: 'open', headTilt: 8 }),
  ...faceAt(t, [[0, expr]]),
});

const caleb = (t: number, expr: Pose['expr'], look = 0.85, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1380, 730, 0.98, { yaw: -0.55, look, expr, armL: { a: 15, b: -10 }, armR: { a: 20, b: -12 }, ...extra }),
  ...faceAt(t, [[0, expr]]),
});

// ---------- P6S19: he pulls his hand back ----------
export const P6S19: React.FC<ShotProps> = ({ t, len }) => {
  const yank = kf(t, [[0, 0], [len * 0.4, 0], [len * 0.55, 1], [len, 1]]);
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'shock', -0.8, { armL: { a: 60, b: -32 }, handL: 'open', headTilt: -6 }) },
    { f: len * 0.5, p: { armL: { a: 30, b: -18 }, handL: 'open', expr: 'worried', look: -0.7 } },
    { f: len, p: { armL: { a: 20, b: -12 }, look: -0.6 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1250], [len, 1180]]), kf(t, [[0, 590], [len, 565]]), kf(t, [[0, 1.8], [len, 2.2]]))}>
      <GasStore t={t + 1330} id="gs619" dark={0.85} tubes={0.1} out={
        <g>
          <rect x={480} y={310} width={840} height={350} fill="#080B16" />
          <rect x={480} y={520} width={840} height={140} fill="#3A4568" opacity={0.3} />
          <rect x={480} y={600} width={840} height={60} fill="#181E36" />
          <Hero look={MAYA} pose={mayaGlass(t + 1330, 0.9, 'worried', 0)} rimId="rimM" shadow={0} />
        </g>
      } />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      {/* hand recoil motion lines */}
      {yank > 0 && <path d="M 700 480 q -60 -20 -90 -50 M 720 520 q -70 0 -100 -30" stroke="#FFE9B0" strokeWidth={4} opacity={yank * 0.7} fill="none" strokeLinecap="round" />}
      <K.CounterFace />
      <DreadPulse t={t} o={0.5} />
    </g>
  );
};

// ---------- P6S20: decisively kills every light ----------
export const P6S20: React.FC<ShotProps> = ({ t, len }) => {
  const flip = kf(t, [[0, 0], [len * 0.4, 0], [len * 0.5, 1], [len, 1]]);
  const pose = caleb(t, 'shock', 0.6, { armL: { a: 60, b: -30 }, handL: 'open', x: 1500 });
  return (
    <g transform={camT(kf(t, [[0, 1400], [len, 1340]]), kf(t, [[0, 600], [len, 580]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
      <GasStore t={t + 1340} id="gs620" dark={0.9} tubes={0.05 * (1 - flip)} out={
        <g>
          <rect x={480} y={310} width={840} height={350} fill="#05070E" />
          <rect x={480} y={520} width={840} height={140} fill="#2A3350" opacity={0.2 * (1 - flip)} />
          <rect x={480} y={600} width={840} height={60} fill="#10142A" />
        </g>
      } />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      {/* breaker */}
      <g transform="translate(1650 560)">
        <rect x={-60} y={-120} width={120} height={240} fill="#2A2E38" stroke={K.INK} strokeWidth={5} />
        <g transform={`rotate(${lerp(30, -30, flip)} 0 60)`}>
          <rect x={-8} y={40} width={16} height={90} rx={6} fill="#C9CEDA" stroke={K.INK} strokeWidth={3} />
          <circle cy={36} r={14} fill="#B4543F" stroke={K.INK} strokeWidth={3} />
        </g>
      </g>
      <DreadPulse t={t} o={0.6} />
    </g>
  );
};

// ---------- P6S21–S23: total darkness, he folds into the corner ----------
export const P6S21: React.FC<ShotProps> = ({ t, len }) => {
  // wide shot going dark — last light dies
  const dark = kf(t, [[0, 0.2], [len * 0.5, 0.2], [len, 0.95]]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 0.8], [len, 1.0]]))}>
      <GasStore t={t + 1350} id="gs621" dark={dark} tubes={0.02} out={
        <g>
          <rect x={480} y={310} width={840} height={350} fill="#04060C" />
          <rect x={480} y={520} width={840} height={140} fill="#1E2740" opacity={0.15} />
          <rect x={480} y={600} width={840} height={60} fill="#0C1020" />
          <Hero look={MAYA} pose={mayaGlass(t + 1350, 0.85)} rimId="rimM" shadow={0} />
        </g>
      } />
      <Hero look={CALEB} pose={caleb(t, 'shock', 0.7)} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* last light dying */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0E0C1E" opacity={dark * 0.5} />
    </g>
  );
};

export const P6S22: React.FC<ShotProps> = ({ t, len }) => {
  // he sits down, clamps mouth and nose
  const sit = kf(t, [[0, 0], [len * 0.6, 1], [len, 1]]);
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'shock', 0.5, { armL: { a: 30, b: -16 }, armR: { a: 35, b: -18 } }) },
    { f: len * 0.6, p: { y: 730 + sit * 60, armL: { a: 60, b: -35 }, armR: { a: 65, b: -38 }, handL: 'open', handR: 'open', look: 0.4, expr: 'tired' } },
    { f: len, p: { y: 730 + sit * 70 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1250], [len, 1150]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.4], [len, 1.8]]))}>
      <GasStore t={t + 1360} id="gs622" dark={0.95} tubes={0} out={
        <g>
          <rect x={480} y={310} width={840} height={350} fill="#04060C" />
          <rect x={480} y={520} width={840} height={140} fill="#1E2740" opacity={0.12} />
          <rect x={480} y={600} width={840} height={60} fill="#0C1020" />
        </g>
      } />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* hands clamped to face */}
      <g opacity={sit}>
        <ellipse cx={1370} cy={560} rx={30} ry={24} fill="#EAC9A6" stroke={K.INK} strokeWidth={3.5} />
        <ellipse cx={1400} cy={575} rx={26} ry={20} fill="#EAC9A6" stroke={K.INK} strokeWidth={3.5} />
      </g>
      <DreadPulse t={t} o={0.7} />
    </g>
  );
};

export const P6S23: React.FC<ShotProps> = ({ t, len }) => {
  // wedged into the dark corner behind the counter — wide, mostly black
  const pose = caleb(t, 'tired', 0.3, { armL: { a: 60, b: -35 }, armR: { a: 65, b: -38 }, handL: 'open', handR: 'open', headTilt: 10 });
  return (
    <g transform={camT(kf(t, [[0, 1100], [len, 1050]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 0.9], [len, 1.2]]))}>
      <GasStore t={t + 1370} id="gs623" dark={0.97} tubes={0} out={
        <g>
          <rect x={480} y={310} width={840} height={350} fill="#03050A" />
          <rect x={480} y={520} width={840} height={140} fill="#16203A" opacity={0.1} />
          <rect x={480} y={600} width={840} height={60} fill="#080C18" />
        </g>
      } />
      {/* tiny figure in the corner */}
      <Hero look={CALEB} pose={{ ...pose, x: 1150, y: 780 }} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* corner vignette */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0E0C1E" opacity={0.4} />
    </g>
  );
};

// ---------- P6S24–S27: outside the glass — crying stops, face warps ----------
export const P6S24: React.FC<ShotProps> = ({ t, len }) => {
  // her crying suddenly stops — through the glass, she's still
  const pose = mayaGlass(t + 1380, 1.0, 'neutral', 0);
  pose.armR = { a: 20, b: -14 };
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 960]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.6], [len, 2.0]]))}>
      <GasLot t={t + 1380} id="lot624" neon={0.2} dark={0.7} noTruck />
      <Snow t={t * 0.1} n={15} o={0.1} wind={4} />
      <Hero look={MAYA} pose={pose} rimId="rimM" shadow={0} />
      {/* silence indicator */}
      <Tag x={960} y={160} t={t} text="SILENCE" w={220} />
      <DreadPulse t={t} o={0.7} />
    </g>
  );
};

export const P6S25: React.FC<ShotProps> = ({ t, len }) => {
  // face begins to warp — stretch + tilt
  const warp = kf(t, [[0, 0], [len * 0.6, 0], [len, 1], [len + 10, 1]]);
  const pose = mayaGlass(t + 1390, 1.5, 'shock');
  pose.headTilt = warp * 18;
  pose.y -= warp * 8;
  return (
    <g transform={camT(kf(t, [[0, 990], [len, 950]]), kf(t, [[0, 630], [len, 605]]), kf(t, [[0, 2.4], [len, 2.9]]))}>
      <GasLot t={t + 1390} id="lot625" neon={0.15} dark={0.75} noTruck />
      <Snow t={t * 0.1} n={15} o={0.08} wind={4} />
      <Hero look={MAYA} pose={pose} rimId="rimM" shadow={0} />
      {/* warp smear lines */}
      <path d="M 900 560 q -30 40 -10 90 M 1060 560 q 30 40 10 90" stroke="#8FD3FF" strokeWidth={3} fill="none" opacity={warp * 0.5} />
      <DreadPulse t={t} o={0.8} />
    </g>
  );
};

export const P6S26: React.FC<ShotProps> = ({ t, len }) => {
  // eyes roll white + grin stretches ear to ear — ENTITY take-over
  const pose = mayaGlass(t + 1400, 1.7, 'shock');
  pose.headTilt = 20;
  return (
    <g transform={camT(kf(t, [[0, 980], [len, 940]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 2.8], [len, 3.4]]))}>
      <GasLot t={t + 1400} id="lot626" neon={0.1} dark={0.8} noTruck />
      <Snow t={t * 0.1} n={10} o={0.06} wind={4} />
      <Hero look={MAYA} pose={pose} rimId="rimM" shadow={0} />
      {/* white eyes */}
      <K.BlankEyes x={975} y={585} s={1.4} t={t} />
      {/* stretched grin */}
      <path d="M 930 660 Q 980 700 1030 660" fill="none" stroke={K.INK} strokeWidth={8} strokeLinecap="round" opacity={0.9} />
      <path d="M 930 660 Q 980 700 1030 660" fill="none" stroke="#5A1E1E" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      <DreadPulse t={t} o={0.9} />
    </g>
  );
};

export const P6S27: React.FC<ShotProps> = ({ t, len }) => {
  // the smile presses flat against the cold glass — palm too
  const pose = mayaGlass(t + 1410, 1.6, 'shock', 1.5);
  pose.headTilt = 22;
  const press = Math.sin(t * 0.15) * 0.5 + 0.5;
  return (
    <g transform={camT(kf(t, [[0, 990], [len, 950]]), kf(t, [[0, 630], [len, 605]]), kf(t, [[0, 2.6], [len, 3.2]]))}>
      <GasLot t={t + 1410} id="lot627" neon={0.08} dark={0.85} noTruck />
      <Snow t={t * 0.1} n={10} o={0.05} wind={4} />
      <Hero look={MAYA} pose={pose} rimId="rimM" shadow={0} />
      <K.BlankEyes x={975} y={585} s={1.4} t={t} />
      <path d="M 930 660 Q 980 705 1030 660" fill="none" stroke={K.INK} strokeWidth={9} strokeLinecap="round" opacity={0.95} />
      {/* palm flat on glass */}
      <ellipse cx={1090} cy={560} rx={34} ry={44} fill="#EAC9A6" stroke={K.INK} strokeWidth={4} opacity={0.95} />
      {/* glass rattle rings */}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={1090} cy={560} r={50 + i * 40 + (t % 30)} fill="none" stroke="#8FD3FF" strokeWidth={3} opacity={press * (0.4 - i * 0.1)} />
      ))}
      <DreadPulse t={t} o={0.95} />
    </g>
  );
};

export const p6c3Shots: ShotMap = { P6S19, P6S20, P6S21, P6S22, P6S23, P6S24, P6S25, P6S26, P6S27 };
