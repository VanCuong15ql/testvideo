import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p4c1 — THE FINAL LOOP, redemption pass: Snap back to 7:00 AM at the front
// gate, lukewarm coffee in hand, Leo chooses people over perfection. Sam catches
// him at his locker, Leo tosses the coffee and offers pancakes instead of a
// perfect speech. P4S1–P4S9. Sets: Gate (morning) then Hall (lockers).
// Tone: light, warm, hopeful — the loop finally used for joy, not control.

const {
  Gate, Hall, SnapFlash, LEO, SAM, INK,
  idle, camT, kf, clamp, lerp, easeOut, easeIn, spring, settle,
  poseAt, faceAt, walkPose, walkPhase, Hero, Tag, Say, Mug, handWorld,
} = K;

// ---------- shared blocking ----------
// Gate: sidewalk/road band sits y 860-1500; characters' feet ~940-990.
// Hall: locker banks end y=660, open floor below; feet ~985.
const GROUND_GATE = 950;
const LEO_GATE = { x: 1000, y: 810, s: 1.0 }; // hip height; feet = y + 140*s ~ 950
const HALL_LEO = { x: 620, y: 845, s: 1.0 };  // feet ~ 985
const HALL_SAM = { x: 985, y: 848, s: 0.98 }; // feet ~ 985

/** Coffee mug glued to Leo's right hand — handWorld keeps it touching the wrist. */
const LeoMug: React.FC<{ pose: Pose; f: number; steam?: number; s?: number; rot?: number }> = ({ pose, f, steam = 0.4, s = 1, rot }) => {
  const h = handWorld(pose, 'R');
  return <g transform={`translate(${h.x} ${h.y}) scale(${s})`}><g transform={`rotate(${rot ?? -h.a * 0.35 - 6})`}><Mug x={0} y={-6} rot={0} steam={steam} f={f} /></g></g>;
};

/** Simple hallway trash bin. x,y = floor contact centre. */
const Bin: React.FC<{ x: number; y: number; s?: number; wob?: number }> = ({ x, y, s = 1, wob = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${wob})`}>
    <ellipse cx={0} cy={0} rx={48} ry={11} fill="#241F30" stroke={INK} strokeWidth={4} />
    <path d="M -42 -8 L -35 -118 L 35 -118 L 42 -8 Z" fill="#5E6E8E" stroke={INK} strokeWidth={4} />
    <rect x={-46} y={-128} width={92} height={15} rx={7} fill="#4A5A78" stroke={INK} strokeWidth={4} />
    <rect x={-30} y={-78} width={60} height={9} rx={4} fill={INK} opacity={0.3} />
    <rect x={-30} y={-48} width={60} height={9} rx={4} fill={INK} opacity={0.3} />
    <rect x={-8} y={-96} width={16} height={10} rx={3} fill="#F6EFDF" opacity={0.7} />
  </g>
);

/** Pancake stack on a plate, side view. x,y = plate base centre. */
const Pancakes: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={86} ry={16} fill="#E8DFCC" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-4} rx={70} ry={12} fill="#F6EFDF" stroke={INK} strokeWidth={3} />
    {[-46, -24, -4].map((py, i) => (
      <g key={i}>
        <ellipse cx={0} cy={py} rx={56 - i * 6} ry={13} fill={i % 2 ? '#E8A94E' : '#F2B96E'} stroke={INK} strokeWidth={3.5} />
        <ellipse cx={-14} cy={py - 4} rx={16} ry={5} fill="#F6D9A0" opacity={0.8} />
      </g>
    ))}
    {/* syrup drizzle + butter pat */}
    <path d="M -30 -52 q 12 10 24 0 q 12 -10 24 2" stroke="#8A4E2E" strokeWidth={6} fill="none" strokeLinecap="round" />
    <rect x={-12} y={-62} width={24} height={14} rx={4} fill="#FFE9B0" stroke={INK} strokeWidth={3} transform="rotate(-6)" />
  </g>
);

// ---------- P4S1 · "Snap. 7am, front gate." ----------
// Flash resolves into the Gate at morning; Leo walks in through the open gate,
// clock pops "7:00 AM". len = 99.
export const P4S1: React.FC<ShotProps> = ({ t, len }) => {
  const open = easeOut(clamp((t - 14) / 34)) * 0.9;
  const x = kf(t, [[0, 1750], [78, 1080], [len, 1020]]);
  const pose = {
    ...walkPose(x, walkPhase(x, 1750, 1.0), GROUND_GATE, 1.0, { armR: { a: 42, b: -26 } }, -1),
    ...faceAt(t, [[0, 'neutral'], [58, 'happy'], [len, 'happy']]),
  };
  return (
    <g>
      <g transform={camT(kf(t, [[0, 1030], [len, 975]]), 555, 1.08)}>
        <Gate t={t} open={open} />
        <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
        <LeoMug pose={pose} f={t} steam={0.45} />
        {/* two small birds crossing the morning sky */}
        {[0, 1].map((i) => {
          const bx = 300 + ((t * 1.6 + i * 420) % 1600);
          const by = 180 + i * 60 + Math.sin(t / 22 + i * 2) * 12;
          return (
            <g key={i} transform={`translate(${bx} ${by})`} opacity={0.8}>
              <path d="M -14 0 Q -7 -9 0 0 Q 7 -9 14 0" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
        <Tag x={1180} y={310} t={t - 34} text="7:00 AM" w={230} />
      </g>
      {/* the rewind flash, screen-space, fading to reveal the gate */}
      <SnapFlash p={clamp(t / 46)} label="7:00 AM" />
    </g>
  );
};

// ---------- P4S2 · "Lukewarm coffee." ----------
// Medium on Leo at the gate, mug in hand, unbothered — one slow sip, faint steam.
// len = 43.
export const P4S2: React.FC<ShotProps> = ({ t, len }) => {
  const base = poseAt(t, [
    { f: 0, p: idle(860, LEO_GATE.y, LEO_GATE.s, { yaw: 0.35, look: 0.3, armR: { a: 50, b: -30 }, armL: { a: 10, b: -8 }, headTilt: 3, sway: 4 }) },
    { f: 15, p: { armR: { a: 76, b: -44 }, headTilt: -7 }, ease: easeOut },
    { f: 24, p: { armR: { a: 50, b: -30 }, headTilt: 3 } },
    { f: len, p: { headTilt: 1 } },
  ]);
  const pose = { ...base, ...faceAt(t, [[0, 'neutral'], [len - 8, 'happy'], [len, 'happy']]) };
  return (
    <g transform={camT(kf(t, [[0, 955], [len, 965]]), 552, kf(t, [[0, 1.12], [len, 1.18]]))}>
      <Gate t={t + 40} open={0.9} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      <LeoMug pose={pose} f={t} steam={0.3} />
      <Tag x={1230} y={300} t={t - 16} text="LUKEWARM COFFEE" w={330} />
    </g>
  );
};

// ---------- P4S3 · "My legs burned and my head pounded, but I didn't care." ----------
// Tired walk across the gate approach — slumped head, effort ticks — then the
// smile lands right at "didn't care". len = 123.
export const P4S3: React.FC<ShotProps> = ({ t, len }) => {
  const x = kf(t, [[0, 560], [len, 1420]]);
  const phase = t * 0.2;
  const tiredK = 1 - easeOut(clamp(t / (len - 12))); // 1 early → 0 at the smile
  const walk = walkPose(x, phase, GROUND_GATE, 1.0, { armR: { a: 44, b: -28 } }, 1);
  const pose: Pose = {
    ...walk,
    headTilt: walk.headTilt + tiredK * 9,
    ...faceAt(t, [[0, 'tired'], [len - 22, 'tired'], [len - 20, 'happy'], [len, 'happy']]),
  };
  const headX = x + 10;
  const headY = pose.y - 235;
  return (
    <g transform={camT(960, 548, kf(t, [[0, 1.02], [len, 1.1]]))}>
      <Gate t={t + 80} open={0.9} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      <LeoMug pose={pose} f={t} steam={0.4} />
      {/* effort ticks around the head — they burn away as the smile lands */}
      {[0, 1, 2, 3].map((i) => {
        const a = -0.7 + i * 0.45;
        const o = tiredK * (0.45 + 0.4 * Math.sin(t * 0.5 + i * 1.7));
        return (
          <line key={i}
            x1={headX + Math.cos(a) * 66} y1={headY + Math.sin(a) * 52}
            x2={headX + Math.cos(a) * (84 + 8 * Math.sin(t * 0.5 + i))} y2={headY + Math.sin(a) * (68 + 8 * Math.cos(t * 0.4 + i))}
            stroke="#F6EFDF" strokeWidth={6} strokeLinecap="round" opacity={clamp(o)} />
        );
      })}
      {/* small hop of determination right at the turn */}
      {t > len - 24 ? (
        <g opacity={clamp((t - (len - 24)) / 8)} transform={`translate(${x} ${pose.y - 300 - (t - (len - 24)) * 2})`}>
          <path d="M -26 0 L 26 0 M 0 -22 L 0 22" stroke="#FFE9B0" strokeWidth={7} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

// ---------- P4S4 · "When Sam walked up to my locker at 7.15am," ----------
// Hall. Sam hurries in from the right and stops at Leo's locker; Leo stays loose,
// coffee in hand, doesn't mention the speech. len = 99.
export const P4S4: React.FC<ShotProps> = ({ t, len }) => {
  const sx = kf(t, [[0, 1980], [46, HALL_SAM.x], [len, HALL_SAM.x]]);
  const walking = t < 48;
  const land = t > 48 ? settle(t - 48, 6, 1.5, 6) : 0;
  const leoBase = poseAt(t, [
    { f: 0, p: idle(HALL_LEO.x, HALL_LEO.y, HALL_LEO.s, { yaw: 0.4, look: 0.35, armR: { a: 48, b: -30 }, armL: { a: 12, b: -8 }, headTilt: 2 }) },
    { f: len * 0.5, p: { armR: { a: 56, b: -34 } } },
    { f: len, p: { yaw: 0.5, look: 0.45 } },
  ]);
  const leoPose = { ...leoBase, ...faceAt(t, [[0, 'neutral'], [len * 0.6, 'happy'], [len, 'happy']]) };
  const samPose: Pose = walking
    ? { ...walkPose(sx, walkPhase(sx, 1980, HALL_SAM.s), 990, HALL_SAM.s, { armL: { a: 18, b: -12 }, armR: { a: 14, b: -10 } }, -1), ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }
    : { ...idle(HALL_SAM.x, HALL_SAM.y + land, HALL_SAM.s, { yaw: -0.45, look: -0.4, armL: { a: 14, b: -10 }, armR: { a: 14, b: -10 }, headTilt: 4 }), ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) };
  return (
    <g transform={camT(960, 552, 1.12)}>
      <Hall t={t} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.5} />
      <LeoMug pose={leoPose} f={t} steam={0.35} />
      <Hero look={SAM} pose={samPose} rimId="rimR" shadow={0.5} />
      <Tag x={960} y={300} t={t - 22} text="7:15 AM" w={230} />
      {/* Sam's footsteps dust as he arrives */}
      {t > 40 && t < 60 ? (
        <g opacity={clamp(1 - (t - 40) / 20)}>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={HALL_SAM.x - 30 - i * 26} cy={985 - i * 4} r={7 + i * 3} fill="#8A7A90" opacity={0.5} />
          ))}
        </g>
      ) : null}
    </g>
  );
};

// ---------- P4S5 · "looking at his shoes," ----------
// Tight on Sam: head bowed, shoulders slack, a slow double-blink. len = 35.
export const P4S5: React.FC<ShotProps> = ({ t, len }) => {
  const dip = easeOut(clamp(t / 10)) * (1 - easeOut(clamp((t - len * 0.6) / (len * 0.4))));
  const blinkPulse = (c: number) => (t > c && t < c + 4 ? Math.sin(((t - c) / 4) * Math.PI) : 0);
  const samPose: Pose = {
    ...idle(HALL_SAM.x, HALL_SAM.y + dip * 6, HALL_SAM.s, {
      yaw: -0.5, look: -0.35,
      headTilt: 15 + dip * 4,
      armL: { a: 10 + dip * 8, b: -16 }, armR: { a: 10 + dip * 8, b: -16 },
    }),
    ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]),
    blink: Math.max(blinkPulse(7), blinkPulse(19)) * 0.9,
  };
  const leoPose: Pose = {
    ...idle(HALL_LEO.x, HALL_LEO.y, HALL_LEO.s, { yaw: 0.45, look: 0.4, armR: { a: 52, b: -32 }, headTilt: 3 }),
    ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]),
  };
  return (
    <g transform={camT(965, 600, 1.4)}>
      <Hall t={t + 120} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.45} />
      <LeoMug pose={leoPose} f={t} steam={0.3} s={0.9} />
      <Hero look={SAM} pose={samPose} rimId="rimR" shadow={0.5} />
      {/* soft spotlight on Sam's shoes — the "looking at his shoes" beat */}
      <ellipse cx={HALL_SAM.x} cy={988} rx={120} ry={16} fill="#FFE9B0" opacity={0.14 + 0.06 * Math.sin(t / 9)} />
    </g>
  );
};

// ---------- P4S6 · "I didn't talk about my speech." ----------
// Leo deliberately casual: a loose shoulder shrug and a dismissive little wave,
// gaze drifting off then back — pointedly NOT the speech. len = 62.
export const P4S6: React.FC<ShotProps> = ({ t, len }) => {
  const shrug = Math.sin(clamp(t / len) * Math.PI); // one up-and-down shrug
  const leoBase = poseAt(t, [
    { f: 0, p: idle(HALL_LEO.x, HALL_LEO.y, HALL_LEO.s, { yaw: 0.4, look: 0.3, armR: { a: 46, b: -30 }, armL: { a: 14 + shrug * 18, b: -12 - shrug * 10 }, headTilt: 6 * shrug }) },
    { f: len * 0.5, p: { armL: { a: 14, b: -12 }, yaw: -0.15, look: -0.3 } },
    { f: len, p: { yaw: 0.4, look: 0.35, headTilt: 2 } },
  ]);
  const leoPose = { ...leoBase, ...faceAt(t, [[0, 'happy'], [len, 'happy']]) };
  const samPose: Pose = {
    ...idle(HALL_SAM.x, HALL_SAM.y, HALL_SAM.s, {
      yaw: -0.45, look: -0.3,
      headTilt: 14 - easeOut(clamp((t - 10) / 20)) * 6, // starts lifting a little
      armL: { a: 12, b: -12 }, armR: { a: 12, b: -12 },
    }),
    ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]),
  };
  return (
    <g transform={camT(960, 552, 1.12)}>
      <Hall t={t + 200} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.5} />
      <LeoMug pose={leoPose} f={t} steam={0.35} />
      <Hero look={SAM} pose={samPose} rimId="rimR" shadow={0.5} />
      {/* a tiny "whatever" swirl over Leo's head as he changes the subject */}
      <g transform={`translate(${HALL_LEO.x + 90} ${HALL_LEO.y - 300}) scale(${0.6 + shrug * 0.25})`} opacity={0.5 + shrug * 0.4}>
        <path d="M -30 0 Q -15 -18 0 -6 Q 15 6 30 -8" stroke="#FFE9B0" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

// ---------- P4S7 · "'Hey,' I said, tossing my coffee in the trash." ----------
// Comic beat: Leo says hey, then lobs the mug in an arc into the hallway bin —
// lid wobbles, droplets fly. len = 116.
export const P4S7: React.FC<ShotProps> = ({ t, len }) => {
  const BIN = { x: 1560, y: 985 };
  // toss window: wind-up ~62, release ~72, lands ~102
  const rel = clamp((t - 70) / 30);
  const thrown = t >= 72;
  const arm = thrown
    ? { a: lerp(70, 20, easeOut(clamp((t - 72) / 14))), b: -30 }
    : { a: 52 + easeOut(clamp((t - 56) / 14)) * 26, b: -34 };
  const leoBase = poseAt(t, [
    { f: 0, p: idle(HALL_LEO.x, HALL_LEO.y, HALL_LEO.s, { yaw: 0.45, look: 0.35, armR: { a: arm.a, b: arm.b }, armL: { a: 12, b: -8 }, headTilt: 4 }) },
    { f: len, p: { yaw: 0.35, look: 0.4 } },
  ]);
  const leoPose: Pose = { ...leoBase, ...faceAt(t, [[0, 'happy'], [len, 'happy']]) };
  const samPose: Pose = {
    ...idle(HALL_SAM.x, HALL_SAM.y, HALL_SAM.s, { yaw: -0.5, look: -0.3, headTilt: 12 - easeOut(clamp(t / 30)) * 8, armL: { a: 12, b: -12 }, armR: { a: 12, b: -12 } }),
    ...faceAt(t, [[0, 'neutral'], [88, 'shock'], [len, 'shock']]),
  };
  // mug flight: last hand position → bin, parabola
  const hand = handWorld(leoPose, 'R');
  const sx0 = hand.x;
  const sy0 = hand.y - 10;
  const mx = lerp(sx0, BIN.x, easeIn(rel));
  const my = lerp(sy0, BIN.y - 130, rel) - Math.sin(Math.PI * clamp(rel)) * 190;
  const mugRot = thrown ? rel * 620 : -12;
  const wob = t > 100 ? settle(t - 100, 10, 1.8, 7) : 0;
  const splash = t > 100 ? clamp(1 - (t - 100) / 16) : 0;
  return (
    <g>
      <g transform={camT(1000, 552, 1.1)}>
        <Hall t={t + 260} />
        {/* bin sits by the right lockers, in front of the wall */}
        <Bin x={BIN.x} y={BIN.y} s={1.05} wob={wob * 0.4} />
        <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.5} />
        {!thrown ? <LeoMug pose={leoPose} f={t} steam={0.3} /> : null}
        {thrown && t < 108 ? (
          <g transform={`translate(${mx} ${my}) rotate(${mugRot}) scale(0.9)`}>
            <Mug x={0} y={0} rot={0} steam={0} f={t} />
          </g>
        ) : null}
        {/* splash droplets */}
        {splash > 0 ? [0, 1, 2, 3].map((i) => {
          const a = -Math.PI / 2 + (i - 1.5) * 0.5;
          const d = (1 - splash) * 90;
          return <circle key={i} cx={BIN.x + Math.cos(a) * d * 0.6} cy={BIN.y - 130 + Math.sin(a) * d + (1 - splash) * 40} r={6 * splash + 2} fill="#8A6A48" opacity={splash} />;
        }) : null}
        <Hero look={SAM} pose={samPose} rimId="rimR" shadow={0.5} />
        {/* "!" over Sam when the mug lands */}
        {t > 102 ? (
          <g transform={`translate(${HALL_SAM.x + 60} ${HALL_SAM.y - 320 - (t - 102) * 1.4})`} opacity={clamp(1 - (t - 102) / 14)}>
            <text textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={72} fontWeight={700} fill="#FFE9B0" stroke={INK} strokeWidth={8} paintOrder="stroke">!</text>
          </g>
        ) : null}
      </g>
      <Say x={760} y={330} tx={640} ty={560} text="Hey," at={42} until={62} t={t} fs={46} />
    </g>
  );
};

// ---------- P4S8 · "'Want to skip first period and get pancakes?'" ----------
// Leo grinning, pancake stack popping up in his free hand — the offer, not the
// apology. Sam's eyes go wide. len = 73.
export const P4S8: React.FC<ShotProps> = ({ t, len }) => {
  const pop = spring(t - 22, { damping: 11, stiffness: 160 });
  const leoBase = poseAt(t, [
    { f: 0, p: idle(HALL_LEO.x, HALL_LEO.y, HALL_LEO.s, { yaw: 0.45, look: 0.4, armR: { a: 20, b: -10 }, armL: { a: 30, b: -18 }, headTilt: -4 }) },
    { f: len * 0.5, p: { armL: { a: 62, b: -40 }, headTilt: -8, yaw: 0.5 } },
    { f: len, p: { armL: { a: 58, b: -38 }, headTilt: -6 } },
  ]);
  const leoPose: Pose = { ...leoBase, ...faceAt(t, [[0, 'happy'], [len, 'happy']]) };
  const samBase = poseAt(t, [
    { f: 0, p: idle(HALL_SAM.x, HALL_SAM.y, HALL_SAM.s, { yaw: -0.5, look: -0.35, headTilt: 8, armL: { a: 12, b: -12 }, armR: { a: 12, b: -12 } }) },
    { f: len * 0.55, p: { headTilt: 2, look: -0.45 } },
    { f: len, p: { expr: 'shock' as const } },
  ]);
  const samPose: Pose = { ...samBase, ...faceAt(t, [[0, 'neutral'], [len * 0.6, 'neutral'], [len * 0.62, 'shock'], [len, 'shock']]) };
  const lh = handWorld(leoPose, 'L');
  const stackS = Math.max(0.01, pop) * 0.62;
  return (
    <g transform={camT(960, 552, 1.12)}>
      <Hall t={t + 320} />
      {/* pancakes materialise in Leo's raised left hand */}
      <g transform={`translate(${lh.x + 6} ${lh.y - 26}) scale(${stackS}) rotate(${-8 * pop})`} opacity={clamp(pop * 1.6)}>
        <Pancakes x={0} y={0} s={1} />
      </g>
      {/* steam wisps off the stack */}
      {pop > 0.7 ? [0, 1].map((i) => (
        <path key={i} d={`M ${lh.x - 14 + i * 26} ${lh.y - 90} q ${-6 + Math.sin(t / 7 + i) * 4} -12 0 -24 q ${6} -12 0 -24`}
          stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5 * (0.5 + 0.5 * Math.sin(t / 6 + i * 2))} />
      )) : null}
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.5} />
      <Hero look={SAM} pose={samPose} rimId="rimR" shadow={0.5} />
      {/* sparkle on the offer */}
      {t > 40 ? (
        <g transform={`translate(${HALL_LEO.x + 130} ${HALL_LEO.y - 330}) scale(${0.5 + 0.1 * Math.sin(t / 8)})`} opacity={clamp((t - 40) / 10)}>
          <path d="M 0 -34 Q 5 -5 34 0 Q 5 5 0 34 Q -5 5 -34 0 Q -5 -5 0 -34 Z" fill="#FFE9B0" />
        </g>
      ) : null}
    </g>
  );
};

// ---------- P4S9 · "Sam blinked. 'Wait, what about the pop quiz?'" ----------
// Sam's head snaps up, eyes wide, the protest bubble pops — Leo just smiles.
// len = 123.
export const P4S9: React.FC<ShotProps> = ({ t, len }) => {
  const snap = easeOut(clamp(t / 8)); // head snaps up at the blink
  const blinkPulse = (c: number) => (t > c && t < c + 4 ? Math.sin(((t - c) / 4) * Math.PI) : 0);
  const samBase = poseAt(t, [
    { f: 0, p: idle(HALL_SAM.x, HALL_SAM.y, HALL_SAM.s, { yaw: -0.5, look: -0.4, headTilt: 14 - snap * 13, armL: { a: 16, b: -12 }, armR: { a: 22, b: -16 } }) },
    { f: len * 0.5, p: { armR: { a: 34, b: -22 }, headTilt: 1 } },
    { f: len, p: { yaw: -0.55, look: -0.5, armR: { a: 30, b: -20 } } },
  ]);
  const samPose: Pose = {
    ...samBase,
    ...faceAt(t, [[0, 'neutral'], [30, 'neutral'], [34, 'shock'], [len, 'shock']]),
    blink: Math.max(blinkPulse(30), blinkPulse(40)) * 0.95,
  };
  const leoBase = poseAt(t, [
    { f: 0, p: idle(HALL_LEO.x, HALL_LEO.y, HALL_LEO.s, { yaw: 0.45, look: 0.4, armR: { a: 24, b: -12 }, armL: { a: 14, b: -8 }, headTilt: -4 }) },
    { f: len, p: { yaw: 0.5, look: 0.45, headTilt: -6 } },
  ]);
  const leoPose: Pose = { ...leoBase, ...faceAt(t, [[0, 'happy'], [len, 'happy']]) };
  // screen-space bubble: cam is static 960,552 @1.12; Sam's head lands ~screen (990, 560)
  const sayX = 790;
  const sayY = 315;
  const tipX = 975;
  const tipY = 548;
  return (
    <g>
      <g transform={camT(960, 552, 1.12)}>
        <Hall t={t + 380} />
        <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.5} />
        <Hero look={SAM} pose={samPose} rimId="rimR" shadow={0.5} />
      </g>
      <Say x={sayX} y={sayY} tx={tipX} ty={tipY} text="Wait — what about the pop quiz?" at={74} until={len - 4} t={t} fs={42} maxW={620} />
    </g>
  );
};

export const p4c1Shots: ShotMap = {
  P4S1, P4S2, P4S3, P4S4, P4S5, P4S6, P4S7, P4S8, P4S9,
};
