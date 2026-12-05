import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p3c3 — THE EMOTIONAL TURN: Sam leaves. "I didn't even get to say goodbye" ->
// forced small smile, climb into the wagon, "ran out of loops", door clicks, engine
// hums, Leo frozen on the sidewalk while the whole day stops mattering — SPEECH /
// THUMBS-UP / POP QUIZ / SPOTLESS JACKET all crossed out. P3S19–P3S28. Street set,
// late-afternoon curb; wagon parked at the curb facing right (+x = front).
//
// Blocking (assumption — keep in sync with p3c1/p3c2/p3c4):
//   wagon   x=1180 y=908 s=1  -> body x 990..1376, roof ~y772, wheels on road ~y908
//   door    passenger door local x -58..28 -> world ~1122..1208, pivot bottom-front
//   SAM out x=1100 y=885 s=0.9 facing -1 (toward Leo); inside the car = not drawn
//   LEO     x=560  y=885 s=0.98 facing 1 (toward Sam / the wagon)
//   Sam "enters" via a crossfade: a front-pass Hero fades out while a back-pass Hero
//   (drawn before the Wagon so the body occludes him) fades in, then fades out inside.

const { Street, Wagon, LEO, SAM, Tag, Say, Glow, Dust, camT, kf, clamp, lerp, easeInOut, easeOut, easeIn, settle, shake, poseAt, faceAt, idle, Hero, INK } = K;

const WX = 1180;
const WY = 908;

/** Passenger door panel, drawn inside the wagon's local space (pivot at bottom-front
 *  corner local 28,-12). o = 0 closed .. 1 open; swings toward -x (toward Sam). */
const DoorPanel: React.FC<{ o: number }> = ({ o }) => (
  <g transform="translate(28 -12)">
    <g transform={`rotate(${-58 * o})`}>
      <rect x={-86} y={-112} width={86} height={112} rx={4} fill="#54719E" stroke={INK} strokeWidth={4} />
      <rect x={-78} y={-104} width={62} height={30} rx={6} fill="#9EC4E8" stroke={INK} strokeWidth={3} opacity={0.9} />
      <rect x={-14} y={-92} width={15} height={8} rx={4} fill={INK} opacity={0.7} />
    </g>
  </g>
);

/** Wagon + door + exhaust puffs + idle bob, all in world space. */
const ParkedWagon: React.FC<{ t: number; door: number; bob?: number; puffs?: boolean; blink?: number }> = ({ t, door, bob = 0, puffs = false, blink = 0 }) => (
  <g>
    {puffs
      ? [0, 1, 2].map((i) => {
          const c = (t * 0.55 + i * 17) % 51;
          return (
            <circle key={i} cx={985 - c * 0.7} cy={868 - c * 1.5} r={7 + c * 0.28} fill="#CFC4BC" opacity={clamp(1 - c / 51) * 0.4} />
          );
        })
      : null}
    <g transform={`translate(${WX} ${WY + bob})`}>
      <Wagon x={0} y={0} s={1} t={t} blink={blink} />
      <DoorPanel o={door} />
    </g>
  </g>
);

const lateGlow = (x = 420, y = 330, r = 620, o = 0.3) => <Glow x={x} y={y} r={r} kind="warm" o={o} />;

// ---------- P3S19 "I didn't even get to say goodbye." ----------
// Leo lunges a half-step toward Sam, arm out; Sam already gone sad by the wagon.
export const P3S19: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 950], [len, 1000]]);
  const cy = kf(t, [[0, 580], [len, 562]]);
  const z = kf(t, [[0, 1.15], [len, 1.3]]);
  const leo = poseAt(t, [
    { f: 0, p: idle(560, 885, 0.98, { facing: 1, yaw: 0.3, look: 0.7, armR: { a: 18, b: -12 }, armL: { a: 14, b: -10 } }) },
    { f: len * 0.55, p: { x: 596, armR: { a: 58, b: -34 }, armL: { a: 32, b: -20 }, yaw: 0.45, look: 0.85, headTilt: 5 }, ease: easeOut },
    { f: len, p: { armR: { a: 62, b: -36 }, headTilt: 7 } },
  ]);
  const sam = poseAt(t, [
    { f: 0, p: idle(1100, 885, 0.9, { facing: -1, yaw: -0.2, look: -0.4, armL: { a: 12, b: -10 }, armR: { a: 12, b: -10 } }) },
    { f: len * 0.6, p: { headTilt: 5, look: -0.55, armR: { a: 20, b: -14 } }, ease: easeInOut },
    { f: len, p: { headTilt: 7 } },
  ]);
  return (
    <g transform={camT(cx, cy, z)}>
      <Street t={t} />
      {lateGlow()}
      <ParkedWagon t={t} door={0} />
      <Hero look={SAM} pose={{ ...sam, ...faceAt(t, [[0, 'worried'], [len * 0.5, 'tired']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'worried'], [len * 0.55, 'shock']]) }} rimId="rimR" shadow={0.5} />
      <Dust t={t} seed={31} x0={100} y0={500} w={1700} h={380} n={26} o={0.4} />
    </g>
  );
};

// ---------- P3S20 "Yeah, well, Sam forced a small smile" ----------
// Tight on Sam at the passenger door, reaching for the handle; small bubble.
export const P3S20: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 1130], [len, 1160]]);
  const cy = kf(t, [[0, 600], [len, 592]]);
  const z = kf(t, [[0, 1.45], [len, 1.62]]);
  const reach = easeOut(clamp((t - 20) / 26));
  const sam = poseAt(t, [
    { f: 0, p: idle(1100, 885, 0.9, { facing: 1, yaw: 0.25, look: 0.6, armL: { a: 10, b: -8 }, armR: { a: 14, b: -10 } }) },
    { f: len * 0.45, p: { yaw: 0.4, look: 0.75, armR: { a: lerp(14, 66, reach), b: lerp(-10, -48, reach) }, headTilt: 4 }, ease: easeInOut },
    { f: len, p: { armR: { a: 70, b: -52 }, headTilt: 6 } },
  ]);
  const leo = idle(560, 885, 0.98, { facing: 1, yaw: 0.4, look: 0.9, armR: { a: 40, b: -26 }, armL: { a: 20, b: -14 } });
  return (
    <>
      <g transform={camT(cx, cy, z)}>
        <Street t={t} />
        {lateGlow(380, 320, 560, 0.26)}
        <ParkedWagon t={t} door={0} />
        <Hero look={SAM} pose={{ ...sam, ...faceAt(t, [[0, 'worried'], [len * 0.3, 'tired']]) }} rimId="rimR" shadow={0.5} />
        <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'shock']]) }} rimId="rimR" shadow={0.5} />
      </g>
      <Say x={800} y={430} tx={800} ty={645} text="Yeah, well…" at={18} until={len - 20} t={t} maxW={300} fs={40} />
    </>
  );
};

// ---------- P3S21 "climbing into the passenger seat." ----------
// Door swings open; Sam turns his back and slides right into the car footprint —
// front-pass Hero crossfades to a back-pass Hero that the wagon body then covers.
export const P3S21: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 1140], [len, 1170]]);
  const cy = kf(t, [[0, 600], [len, 592]]);
  const z = kf(t, [[0, 1.5], [len, 1.6]]);
  const door = easeOut(clamp((t - 6) / 18));
  const mv = easeInOut(clamp((t - 12) / 30));
  const swap = clamp((t - 26) / 10);
  const insideFade = clamp((t - 38) / 10);
  const samX = lerp(1100, 1290, mv);
  const samY = lerp(885, 905, mv);
  const sam = poseAt(t, [
    { f: 0, p: idle(samX, samY, 0.9, { facing: -1, yaw: -0.2, look: -0.4, back: 0, armR: { a: 66, b: -50 }, armL: { a: 12, b: -10 } }) },
    { f: len * 0.6, p: { facing: 1, yaw: 0.3, look: 0.4, back: mv, legL: { a: -18, b: 0 }, legR: { a: 18, b: 0 }, headTilt: 8 }, ease: easeInOut },
    { f: len, p: { back: 1, headTilt: 10 } },
  ]);
  const leo = idle(560, 885, 0.98, { facing: 1, yaw: 0.45, look: 0.9, armR: { a: 55, b: -32 }, armL: { a: 25, b: -16 }, headTilt: 6 });
  const samPose = { ...sam, ...faceAt(t, [[0, 'tired'], [len * 0.5, 'worried']]) };
  return (
    <g transform={camT(cx, cy, z)}>
      <Street t={t} />
      {lateGlow(380, 320, 560, 0.26)}
      {/* back-pass Sam: behind the wagon once he steps into its footprint */}
      <g opacity={swap * (1 - insideFade)}>
        <Hero look={SAM} pose={samPose} rimId="rimR" shadow={0} />
      </g>
      <ParkedWagon t={t} door={door} />
      {/* front-pass Sam: visible at the door, fades as the back-pass takes over */}
      <g opacity={1 - swap}>
        <Hero look={SAM} pose={samPose} rimId="rimR" shadow={0.5} />
      </g>
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'shock'], [len * 0.5, 'worried']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// ---------- P3S22 "I guess you ran out of loops." ----------
// Sam's parting shot from inside the car; Leo frozen mid-reach, bubble on the door.
export const P3S22: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 950], [len, 985]]);
  const cy = kf(t, [[0, 590], [len, 585]]);
  const z = kf(t, [[0, 1.3], [len, 1.38]]);
  const leo = poseAt(t, [
    { f: 0, p: idle(585, 885, 0.98, { facing: 1, yaw: 0.45, look: 0.9, armR: { a: 50, b: -30 }, armL: { a: 20, b: -14 }, headTilt: 6 }) },
    { f: len * 0.5, p: { armR: { a: 30, b: -20 }, armL: { a: 12, b: -9 }, headTilt: 9, yaw: 0.5 }, ease: easeInOut },
    { f: len, p: { armR: { a: 24, b: -16 }, headTilt: 11 } },
  ]);
  return (
    <>
      <g transform={camT(cx, cy, z)}>
        <Street t={t} />
        {lateGlow(700, 300, 640, 0.3)}
        <ParkedWagon t={t} door={1} />
        <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'shock'], [len * 0.4, 'worried']]) }} rimId="rimR" shadow={0.5} />
      </g>
      <Say x={1230} y={600} tx={1230} ty={852} text="I guess you ran out of loops." at={4} until={len - 6} t={t} maxW={560} fs={42} />
    </>
  );
};

// ---------- P3S23 "The car door clicked shut." ----------
// Door swings closed with a click: small camera jolt, handle spark, Leo flinch.
export const P3S23: React.FC<ShotProps> = ({ t, len }) => {
  const doorShut = easeIn(clamp((t - 8) / 14));
  const bounce = t > 22 ? settle(t - 22, 1, 16, 8) : 0;
  const door = Math.max(-0.08, (1 - doorShut) - 0.05 * bounce);
  const click = t > 22 ? Math.exp(-(t - 22) / 9) : 0;
  const sh = shake(t, 22, 10, 5 * click);
  const cx = kf(t, [[0, 1120], [len, 1160]]) + sh.x * 0.4;
  const cy = kf(t, [[0, 600], [len, 596]]) + sh.y * 0.4;
  const z = kf(t, [[0, 1.5], [len, 1.68]]);
  const leo = poseAt(t, [
    { f: 0, p: idle(585, 885, 0.98, { facing: 1, yaw: 0.45, look: 0.9, armR: { a: 30, b: -20 }, armL: { a: 14, b: -10 }, headTilt: 8, squash: -0.02 }) },
    { f: 24, p: { squash: 0.05 * click, armR: { a: 44, b: -28 }, headTilt: 5 }, ease: easeOut },
    { f: len, p: { squash: 0, armR: { a: 36, b: -24 }, headTilt: 8 } },
  ]);
  return (
    <g transform={camT(cx, cy, z)}>
      <Street t={t} />
      {lateGlow(500, 310, 600, 0.3)}
      <ParkedWagon t={t} door={door} blink={click > 0.4 ? 1 : 0} />
      {click > 0.15 ? (
        <g transform="translate(1192 812)" opacity={click}>
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2 + 0.5;
            return <line key={i} x1={Math.cos(a) * 14} y1={Math.sin(a) * 14} x2={Math.cos(a) * (30 + 26 * click)} y2={Math.sin(a) * (30 + 26 * click)} stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" />;
          })}
        </g>
      ) : null}
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// ---------- P3S24 "The engine hummed." ----------
// Wagon idles: body bob, exhaust puffs, wheels turn slow; Leo watches it go.
export const P3S24: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 1040], [len, 1085]]);
  const cy = kf(t, [[0, 598], [len, 592]]);
  const z = kf(t, [[0, 1.35], [len, 1.45]]);
  const bob = Math.sin(t / 5.5) * 1.4;
  const leo = poseAt(t, [
    { f: 0, p: idle(585, 885, 0.98, { facing: 1, yaw: 0.5, look: 0.95, armL: { a: 10 + 2 * Math.sin(t / 9), b: -8 }, armR: { a: 26, b: -18 }, headTilt: 7 }) },
    { f: len, p: { yaw: 0.55, look: 1, headTilt: 9 } },
  ]);
  return (
    <g transform={camT(cx, cy, z)}>
      <Street t={t} />
      {lateGlow(600, 300, 620, 0.32)}
      <ParkedWagon t={t} door={0} bob={bob} puffs blink={0} />
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// ---------- P3S25 "I stood frozen on the sidewalk." ----------
// Leo statue-still; only breath, a slow blink, drifting dust and the camera push.
export const P3S25: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 620], [len, 655]]);
  const cy = kf(t, [[0, 620], [len, 628]]);
  const z = kf(t, [[0, 1.7], [len, 1.85]]);
  const blink = t % 78 > 73 ? (t % 78 - 73) / 5 : 0;
  const leo = poseAt(t, [
    { f: 0, p: idle(560, 885, 0.98, { facing: 1, yaw: 0.35, look: 0.7, armL: { a: 8 + 1.6 * Math.sin(t / 11), b: -7 }, armR: { a: 14, b: -10 }, headTilt: 5 }) },
    { f: len, p: { headTilt: 8, yaw: 0.4 } },
  ]);
  return (
    <g transform={camT(cx, cy, z)}>
      <Street t={t} />
      {lateGlow(380, 300, 520, 0.34)}
      <ParkedWagon t={t} door={0} />
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'worried'], [len * 0.6, 'tired']]), blink }} rimId="rimR" shadow={0.5} />
      <Dust t={t} seed={47} x0={150} y0={430} w={1200} h={420} n={30} o={0.45} />
    </g>
  );
};

// ---------- P3S26 "For the first time all day," ----------
// The quiet beat: head keeps sinking, the world narrows to Leo and the curb.
export const P3S26: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 655], [len, 695]]);
  const cy = kf(t, [[0, 625], [len, 642]]);
  const z = kf(t, [[0, 1.85], [len, 1.98]]);
  const blink = t % 84 > 79 ? (t % 84 - 79) / 5 : 0;
  const leo = poseAt(t, [
    { f: 0, p: idle(560, 885, 0.98, { facing: 1, yaw: 0.3, look: 0.5, armL: { a: 8 + 1.4 * Math.sin(t / 12), b: -7 }, armR: { a: 12, b: -9 }, headTilt: 8 }) },
    { f: len, p: { headTilt: 15, yaw: 0.15, look: 0.2, armR: { a: 9, b: -7 } } },
  ]);
  return (
    <g transform={camT(cx, cy, z)}>
      <Street t={t} />
      {lateGlow(360, 290, 500, 0.36)}
      <ParkedWagon t={t} door={0} />
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'tired']]), blink }} rimId="rimR" shadow={0.5} />
      <Dust t={t} seed={58} x0={140} y0={420} w={1100} h={430} n={24} o={0.4} />
    </g>
  );
};

// ---------- P3S27 "I didn't care about the speech." ----------
// The crossed-out list begins: SPEECH with a red X over Leo's head.
export const P3S27: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 720], [len, 760]]);
  const cy = kf(t, [[0, 600], [len, 610]]);
  const z = kf(t, [[0, 1.7], [len, 1.76]]);
  const blink = t % 80 > 75 ? (t % 80 - 75) / 5 : 0;
  const leo = poseAt(t, [
    { f: 0, p: idle(560, 885, 0.98, { facing: 1, yaw: 0.25, look: 0.4, armL: { a: 8 + 1.4 * Math.sin(t / 12), b: -7 }, armR: { a: 10, b: -8 }, headTilt: 10 }) },
    { f: len, p: { headTilt: 13 } },
  ]);
  return (
    <g transform={camT(cx, cy, z)}>
      <Street t={t} />
      {lateGlow(360, 290, 500, 0.34)}
      <ParkedWagon t={t} door={0} />
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'tired']]), blink }} rimId="rimR" shadow={0.5} />
      <Tag x={620} y={420} t={t - 8} text="SPEECH" mark="x" markT={18} />
    </g>
  );
};

// ---------- P3S28 "I didn't care about Maya's thumbs-up, or the pop quiz, or the
// spotless jacket." ----------
// Wider frame: three crossed-out tags land on the narration beats; Leo finally
// looks back toward the wagon.
export const P3S28: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 950], [len, 985]]);
  const cy = kf(t, [[0, 560], [len, 552]]);
  const z = kf(t, [[0, 1.35], [len, 1.42]]);
  const blink = t % 82 > 77 ? (t % 82 - 77) / 5 : 0;
  const lookBack = easeInOut(clamp((t - len * 0.62) / (len * 0.3)));
  const leo = poseAt(t, [
    { f: 0, p: idle(560, 885, 0.98, { facing: 1, yaw: 0.2, look: 0.3, armL: { a: 8 + 1.4 * Math.sin(t / 12), b: -7 }, armR: { a: 10, b: -8 }, headTilt: 12 }) },
    { f: len, p: { yaw: lerp(0.2, 0.45, lookBack), look: lerp(0.3, 0.9, lookBack), headTilt: 14 } },
  ]);
  return (
    <g transform={camT(cx, cy, z)}>
      <Street t={t} />
      {lateGlow(500, 300, 640, 0.32)}
      <ParkedWagon t={t} door={0} />
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'tired'], [len * 0.7, 'worried']]), blink }} rimId="rimR" shadow={0.5} />
      {/* crossed-out list, timed to the narration beats (~f17 / ~f82 / ~f114) */}
      <Tag x={580} y={370} t={t - 14} text="THUMBS-UP" mark="x" markT={20} />
      <Tag x={950} y={470} t={t - 78} text="POP QUIZ" mark="x" markT={20} />
      <Tag x={1330} y={375} t={t - 108} text="SPOTLESS JACKET" mark="x" markT={20} />
    </g>
  );
};

export const p3c3Shots: ShotMap = {
  P3S19, P3S20, P3S21, P3S22, P3S23, P3S24, P3S25, P3S26, P3S27, P3S28,
};
