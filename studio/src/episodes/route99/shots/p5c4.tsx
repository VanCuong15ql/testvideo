import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p5c4 — "just one press" (P5S28–P5S34, 632.6–653.5 s).
// Design: interior. Caleb's denial → tears → trembling finger toward the blue
// auto-door button by the front door. Ends mid-sentence on a hard beat — page 6
// picks up the interruption. Keyframe budget: whisper bubble, tear tracks,
// finger tremble, button pulse, push-in.

const {
  GasStore, LotThroughGlass, BlackTruck, Snow, Glow, Dust,
  CALEB, MAYA, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, walkPose, joints, toWorld, Hero, Tag, Sparkle, DreadPulse, Say,
} = K;

const mayaGlass = (t: number, s = 0.85, expr: Pose['expr'] = 'worried'): Pose => ({
  ...idle(980, 600, s, { yaw: 0.45, look: -0.45, expr, armL: { a: 35, b: -22 }, armR: { a: 60, b: -30 }, handL: 'open', handR: 'open', headTilt: 8 }),
  ...faceAt(t, [[0, expr]]),
});

const storeOut = (t: number, id: string) => (
  <g>
    <rect x={480} y={310} width={840} height={350} fill="#080B16" />
    <rect x={480} y={520} width={840} height={140} fill="#3A4568" opacity={0.3} />
    <rect x={480} y={600} width={840} height={60} fill="#181E36" />
    <Hero look={MAYA} pose={mayaGlass(t + 1100)} rimId="rimM" shadow={0} />
    <g transform="translate(860 420) scale(0.4)" opacity={0.8}>
      <BlackTruck x={0} y={0} s={1} lights={0.75} id={`${id}tk`} />
    </g>
  </g>
);

const caleb = (t: number, expr: Pose['expr'], look = 0.85, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1380, 730, 0.98, { yaw: -0.55, look, expr, armL: { a: 15, b: -10 }, armR: { a: 20, b: -12 }, ...extra }),
  ...faceAt(t, [[0, expr]]),
});

/** Blue auto-door button on the wall by the front door. */
const DoorButton = ({ x, y, press }: { x: number; y: number; press: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-46} y={-60} width={92} height={120} rx={14} fill="#E8ECF4" stroke={K.INK} strokeWidth={5} />
    <circle cy={-18} r={22} fill={press > 0.5 ? '#3A7BD5' : '#5B8FD9'} stroke={K.INK} strokeWidth={4} />
    <rect x={-26} y={16} width={52} height={10} rx={5} fill="#8A93AE" />
    <rect x={-26} y={34} width={52} height={10} rx={5} fill="#8A93AE" />
    {press > 0 && <circle cy={-18} r={30 + press * 20} fill="#8FB8FF" opacity={press * 0.4} />}
  </g>
);

// ---------- P5S28: "Impossible." — he whispers ----------
export const P5S28: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'shock', 0.8, { headTilt: 6 }) },
    { f: len * 0.4, p: { expr: 'worried', look: 0.9, headTilt: 9 } },
    { f: len, p: { look: 0.85 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1400], [len, 1340]]), kf(t, [[0, 580], [len, 555]]), kf(t, [[0, 2.6], [len, 3.0]]))}>
        <GasStore t={t + 1100} id="gs528" dark={0.75} tubes={0.2} out={storeOut(t, 'gs528')} />
        <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
        <DreadPulse t={t} o={0.5} />
      </g>
      <Say x={1050} y={300} tx={1360} ty={620} text="Không thể nào." at={2} until={len - 2} t={t} maxW={340} fs={44} />
    </>
  );
};

// ---------- P5S29: the whisper hangs ----------
export const P5S29: React.FC<ShotProps> = ({ t, len }) => {
  const pose = caleb(t, 'worried', 0.85, { headTilt: 10 });
  return (
    <g transform={camT(kf(t, [[0, 1450], [len, 1390]]), kf(t, [[0, 575], [len, 555]]), kf(t, [[0, 3.0], [len, 3.4]]))}>
      <GasStore t={t + 1110} id="gs529" dark={0.8} tubes={0.15} out={storeOut(t, 'gs529')} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <DreadPulse t={t} o={0.6} />
    </g>
  );
};

// ---------- P5S30: tears spill ----------
export const P5S30: React.FC<ShotProps> = ({ t, len }) => {
  const pose = caleb(t, 'shock', 0.9, { headTilt: 8 });
  const tear = kf(t, [[0, 0], [len * 0.4, 1], [len, 1]]);
  return (
    <g transform={camT(kf(t, [[0, 1420], [len, 1360]]), kf(t, [[0, 580], [len, 560]]), kf(t, [[0, 2.8], [len, 3.2]]))}>
      <GasStore t={t + 1120} id="gs530" dark={0.8} tubes={0.15} out={storeOut(t, 'gs530')} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      {/* tear tracks */}
      <path d="M 1390 590 q -4 40 2 70" fill="none" stroke="#BFD4F0" strokeWidth={4} opacity={tear * 0.8} />
      <path d="M 1410 592 q -4 34 2 60" fill="none" stroke="#BFD4F0" strokeWidth={3} opacity={tear * 0.6} />
      <DreadPulse t={t} o={0.55} />
    </g>
  );
};

// ---------- P5S31: trembling finger toward the blue button ----------
export const P5S31: React.FC<ShotProps> = ({ t, len }) => {
  const reach = kf(t, [[0, 0], [len * 0.6, 1], [len, 1]]);
  const tremble = Math.sin(t * 1.3) * 6 * (1 - reach * 0.5);
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'worried', -0.7, { armL: { a: 20, b: -12 }, armR: { a: 20, b: -12 } }) },
    { f: len * 0.6, p: { armL: { a: 55, b: -30 }, handL: 'open', look: -0.85, expr: 'shock' } },
    { f: len, p: { look: -0.8 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1300], [len, 1240]]), kf(t, [[0, 600], [len, 575]]), kf(t, [[0, 1.5], [len, 1.9]]))}>
      <GasStore t={t + 1130} id="gs531" dark={0.8} tubes={0.15} out={storeOut(t, 'gs531')} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      {/* blue button by the door, far left */}
      <DoorButton x={560} y={520} press={0} />
      {/* his reaching hand (world space, near button) */}
      <g transform={`translate(${560 + tremble} ${470 + reach * -60})`} opacity={reach}>
        <ellipse cx={0} cy={0} rx={18} ry={22} fill="#EAC9A6" stroke={K.INK} strokeWidth={3.5} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={-15 + i * 8} y={-38} width={6} height={22} rx={3} fill="#EAC9A6" stroke={K.INK} strokeWidth={2} />
        ))}
      </g>
      <K.CounterFace />
    </g>
  );
};

// ---------- P5S32: "Just one light press." ----------
export const P5S32: React.FC<ShotProps> = ({ t, len }) => {
  const press = kf(t, [[0, 0], [len * 0.55, 0], [len * 0.7, 0.6], [len, 0.85]]);
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'shock', -0.8, { armL: { a: 60, b: -32 }, handL: 'open' }) },
    { f: len * 0.6, p: { armL: { a: 65, b: -30 }, look: -0.85 } },
    { f: len, p: { look: -0.8, expr: 'worried' } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1150], [len, 1080]]), kf(t, [[0, 560], [len, 540]]), kf(t, [[0, 1.7], [len, 2.1]]))}>
        <GasStore t={t + 1140} id="gs532" dark={0.85} tubes={0.1} out={storeOut(t, 'gs532')} />
        <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
        <DoorButton x={620} y={540} press={press} />
        {/* finger on button */}
        <ellipse cx={620} cy={500} rx={16} ry={20} fill="#EAC9A6" stroke={K.INK} strokeWidth={3.5} opacity={press > 0 ? 1 : 0.6} />
        <K.CounterFace />
      </g>
      <Say x={1100} y={300} tx={640} ty={500} text="Chỉ một cú nhấn nhẹ thôi." at={2} until={len - 2} t={t} maxW={420} fs={42} />
    </>
  );
};

// ---------- P5S33–S34: the biggest mistake — but just before his finger… ----------
export const P5S33: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'worried', -0.6, { armL: { a: 55, b: -30 }, handL: 'open' }) },
    { f: len * 0.5, p: { expr: 'shock', look: -0.8, headTilt: -6 } },
    { f: len, p: { look: -0.75 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1250], [len, 1180]]), kf(t, [[0, 580], [len, 555]]), kf(t, [[0, 2.0], [len, 2.5]]))}>
        <GasStore t={t + 1150} id="gs533" dark={0.85} tubes={0.1} out={storeOut(t, 'gs533')} />
        <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
        <DoorButton x={600} y={530} press={0} />
        <K.CounterFace />
      </g>
      <Say x={1050} y={300} tx={640} ty={510} text="Cậu có thể chuộc lại lỗi lầm lớn nhất." at={2} until={len - 2} t={t} maxW={520} fs={40} />
    </>
  );
};

export const P5S34: React.FC<ShotProps> = ({ t, len }) => {
  // finger hovers — then something interrupts (hard beat at end)
  const hover = kf(t, [[0, 0], [len * 0.6, 0], [len * 0.75, 0.3], [len, 0.3]]);
  const jolt = len * 0.78;
  const shakeK = t > jolt ? Math.sin((t - jolt) * 0.9) * clamp(1 - (t - jolt) / 20) * 8 : 0;
  const pose = poseAt(t, [
    { f: 0, p: caleb(t, 'worried', -0.7, { armL: { a: 58, b: -30 }, handL: 'open' }) },
    { f: jolt, p: { expr: 'shock', look: -0.9, headTilt: -10, y: 730 - 14 }, ease: easeOut },
    { f: len, p: { look: -0.85, y: 730 - 6 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1180 + shakeK], [len, 1120 - shakeK]]), kf(t, [[0, 570 + shakeK * 0.5], [len, 545 - shakeK * 0.5]]), kf(t, [[0, 1.8], [len, 2.3]]))}>
        <GasStore t={t + 1160} id="gs534" dark={0.85} tubes={0.1} out={storeOut(t, 'gs534')} />
        <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
        <DoorButton x={610} y={535} press={hover} />
        <ellipse cx={610} cy={495} rx={15} ry={19} fill="#EAC9A6" stroke={K.INK} strokeWidth={3.5} opacity={0.9} />
        <K.CounterFace />
        {/* interruption flash at the end */}
        {t > jolt && <rect x={-400} y={-400} width={2800} height={1900} fill="#FFF" opacity={clamp((t - jolt) / 14) * 0.25} />}
      </g>
      <Say x={1000} y={280} tx={640} ty={500} text="Nhưng ngay trước khi đầu ngón tay chạm vào…" at={2} until={len - 2} t={t} maxW={560} fs={40} />
      <DreadPulse t={t} o={0.6} />
    </>
  );
};

export const p5c4Shots: ShotMap = { P5S28, P5S29, P5S30, P5S31, P5S32, P5S33, P5S34 };
