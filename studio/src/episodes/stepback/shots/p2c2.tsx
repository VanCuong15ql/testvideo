import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p2c2 — the lucky streak: spaghetti hit → snap → ninja sidestep → "untouchable" →
// gym stage at 1:15 PM with one goal: make Maya smile. P2S7–P2S13.
// Sets: Hall (bump + redo), Street (noon power walk), Gym (stage speech + Maya close-up).

const {
  Hero, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut,
  poseAt, faceAt, walkPose, walkPhase, idle, Tag, FloatLabel, SnapFlash, Sparkle,
  Hall, Street, Gym, MicStand,
  LEO, MAYA, SENIOR, LOOKS, INK, CREAM,
} = K;

// ---------- spaghetti splat (red-orange sauce blobs + drips + droplets) ----------
const Splat: React.FC<{ x: number; y: number; s?: number; t: number; at: number }> = ({ x, y, s = 1, t, at }) => {
  const p = clamp((t - at) / 9);
  if (p <= 0) return null;
  const sc = Math.max(0.01, backOut(p));
  const wob = Math.sin(t * 0.35) * 0.06;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc * s}) rotate(${wob * 20})`}>
      {/* sauce mass on the chest/shoulder */}
      <ellipse cx={0} cy={0} rx={86} ry={58} fill="#D9534F" stroke={INK} strokeWidth={5} />
      <ellipse cx={-26} cy={-14} rx={40} ry={26} fill="#E8734F" opacity={0.9} />
      <ellipse cx={30} cy={16} rx={34} ry={22} fill="#B03A2E" opacity={0.9} />
      <circle cx={-52} cy={22} r={16} fill="#D9534F" stroke={INK} strokeWidth={4} />
      <circle cx={58} cy={-18} r={13} fill="#E8734F" stroke={INK} strokeWidth={4} />
      {/* drips running down */}
      {[[-30, 46, 10, 44], [8, 52, 8, 60], [44, 40, 9, 34]].map(([dx, dy, w, h], i) => (
        <rect key={i} x={dx - w / 2} y={dy} width={w} height={h} rx={w / 2} fill="#C2453C" stroke={INK} strokeWidth={3} />
      ))}
      {/* flying droplets at impact */}
      {p < 0.7 ? [0, 1, 2, 3].map((i) => {
        const a = -0.6 + i * 0.55;
        const d = (t - at) * 3.2;
        return <circle key={i} cx={Math.cos(a) * d * 9} cy={Math.sin(a) * d * 9 - d * 1.5} r={7 - i} fill="#E8734F" stroke={INK} strokeWidth={2.5} opacity={1 - p} />;
      }) : null}
    </g>
  );
};

// ---------- crowd silhouettes for the gym floor ----------
const Head: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = '#2C2738' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.92}>
    <ellipse cx={0} cy={30} rx={70} ry={12} fill="#0E0A1C" opacity={0.45} />
    <path d="M -58 10 Q -60 -70 0 -78 Q 60 -70 58 10 L 58 60 L -58 60 Z" fill={c} />
    <circle cx={0} cy={-108} r={40} fill={c} />
  </g>
);

// ================= P2S7 — "At 11.30 a.m., a senior bumped my elbow and dumped spaghetti down my white hoodie." =================
// Hall. Senior shoulder-checks Leo; sauce splats his jacket. t 0..92.
export const P2S7: React.FC<ShotProps> = ({ t, len }) => {
  const bump = clamp((t - 18) / 8);          // senior's lunge
  const hit = t > 26;
  const leoPose = poseAt(t, [
    { f: 0, p: idle(760, 890, 1.0, { ...faceAt(t, [[0, 'neutral'], [30, 'oops'], [len, 'worried']]), yaw: 0.5, look: 0.5 }) },
    { f: 26, p: { x: 730, tilt: -9, yaw: -0.3, look: -0.4, armR: { a: -46, b: -30 }, headTilt: -8 }, ease: easeOut },
    { f: 46, p: { x: 735, tilt: -4, armR: { a: -30, b: -22 }, headTilt: -4 } },
    { f: len, p: { tilt: -2, armR: { a: -20, b: -16 } } },
  ]);
  const senPose = poseAt(t, [
    { f: 0, p: idle(1240, 895, 1.02, { facing: -1, yaw: -0.4, look: -0.4, armR: { a: 14, b: -10 } }) },
    { f: 20, p: { x: 1060, yaw: -0.7, look: -0.6, armR: { a: 78, b: -8 }, tilt: 6, legL: { a: -22, b: 0 }, legR: { a: 18, b: 0 } }, ease: easeIn },
    { f: 34, p: { x: 1090, yaw: -0.5, armR: { a: 30, b: -20 }, tilt: 2, ...faceAt(t, [[30, 'smug'], [len, 'neutral']]) } },
    { f: len, p: { x: 1100 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 950], [len * 0.6, 930], [len, 940]]), kf(t, [[0, 565], [len, 560]]), kf(t, [[0, 1.18], [len * 0.5, 1.3], [len, 1.26]]))}>
      <Hall t={t} />
      <Hero look={SENIOR} pose={senPose} rimId="rimR" shadow={0.5} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.5} />
      {/* the dump: sauce lands on Leo's chest right at the bump */}
      <Splat x={780} y={742} t={t} at={26} />
      {/* "11:30 AM" clock card */}
      <Tag x={960} y={180} t={t + 4} text="11:30 AM" />
      {/* impact stars on the senior's smug face */}
      {hit && t < 50 ? <Sparkle x={1040} y={700} t={t - 26} s={0.9} /> : null}
    </g>
  );
};

// ================= P2S8 — "One step back. Snap! This time," =================
// Leo plants one foot back; the world flashes. t 0..114.
export const P2S8: React.FC<ShotProps> = ({ t, len }) => {
  const stepP = clamp(t / 22);                 // the step itself
  const snapP = clamp((t - 50) / 16);          // SnapFlash progress
  const leoPose = poseAt(t, [
    { f: 0, p: idle(880, 890, 1.0, { ...faceAt(t, [[0, 'worried'], [55, 'neutral'], [len, 'smug']]), yaw: 0.4, look: 0.4 }) },
    { f: 14, p: { x: 850, legR: { a: -34, b: 0 }, legL: { a: 20, b: 0 }, armL: { a: 26, b: -14 }, tilt: 3 }, ease: easeOut },
    { f: 40, p: { x: 830, legR: { a: -30, b: 0 }, legL: { a: 16, b: 0 }, tilt: 4, armL: { a: 20, b: -12 }, expr: 'neutral' } },
    { f: len, p: { x: 860, legR: { a: 4, b: 0 }, legL: { a: -6, b: 0 }, tilt: 0, expr: 'smug' } },
  ]);
  const senPose = poseAt(t, [
    { f: 0, p: idle(1170, 895, 1.0, { facing: -1, yaw: -0.5, look: -0.5 }) },
    { f: 18, p: { x: 1140, yaw: -0.8, look: -0.7, armR: { a: 20, b: -30 }, tilt: -6 }, ease: easeOut },
    { f: len, p: { x: 1130, tilt: -3, yaw: -0.6 } },
  ]);
  // ground step-mark arrow showing the backward plant
  const arrowO = clamp(1 - Math.abs(stepP - 0.5) * 1.6);
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 945]]), kf(t, [[0, 565], [len, 560]]), kf(t, [[0, 1.2], [len, 1.3]]))}>
      <Hall t={t} />
      {/* step-back guide arrow on the floor */}
      <g opacity={arrowO * 0.8}>
        <path d="M 900 1010 L 800 1010 M 838 984 L 800 1010 L 838 1036" fill="none" stroke="#FFE9B0" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <text x={850} y={960} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={40} fontWeight={700} fill="#FFE9B0" stroke={INK} strokeWidth={5} paintOrder="stroke">ONE STEP BACK</text>
      </g>
      <Hero look={SENIOR} pose={senPose} rimId="rimR" shadow={0.5} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.5} />
      <SnapFlash p={snapP} label="11:30 AM" />
      <Tag x={960} y={180} t={t + 8} text="AGAIN!" />
    </g>
  );
};

// ================= P2S9 — "I wore a dark jacket and sidestepped him like a ninja." =================
// Dark-jacket Leo (LOOKS.pipInk) weaves past the senior with a lean + arm wipe. t 0..83.
export const P2S9: React.FC<ShotProps> = ({ t, len }) => {
  const weave = clamp((t - 8) / 40);
  const x = lerp(680, 1010, easeInOut(weave));
  const leoPose: Pose = {
    ...idle(x, 890, 1.0, {
      ...faceAt(t, [[0, 'cool'], [len, 'smug']]),
      yaw: 0.55, look: 0.6, tilt: lerp(4, 13, Math.sin(Math.PI * clamp(weave * 1.15))) * (weave > 0 && weave < 1 ? 1 : 0.4),
      headTilt: -6,
      armR: { a: lerp(14, 96, clamp(weave * 1.6)), b: -18 },   // the wipe arm sweeps across
      armL: { a: -30, b: -40 },                              // counterbalance, up like a ninja
      legL: { a: lerp(-8, -26, weave), b: 0 },
      legR: { a: lerp(10, 30, weave), b: 0 },
      sway: Math.sin(t * 0.4) * 6,
    }),
  };
  const senPose = poseAt(t, [
    { f: 0, p: idle(1230, 895, 1.0, { facing: -1, yaw: -0.4 }) },
    { f: 30, p: { x: 1090, yaw: -0.9, look: -0.8, armR: { a: 40, b: -40 }, tilt: -8, ...faceAt(t, [[28, 'shock'], [len, 'oops']]) }, ease: easeOut },
    { f: len, p: { x: 1060, tilt: -4 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 1030]]), kf(t, [[0, 570], [len, 565]]), kf(t, [[0, 1.16], [len, 1.28]]))}>
      <Hall t={t} />
      {/* ninja motion lines trailing behind Leo */}
      {weave > 0.15 ? [0, 1, 2].map((i) => (
        <line key={i} x1={x - 130 - i * 40} y1={700 + i * 46} x2={x - 230 - i * 55} y2={700 + i * 46}
          stroke="#BFE3FF" strokeWidth={7} strokeLinecap="round" opacity={clamp(weave * 1.4 - i * 0.2) * 0.75} />
      )) : null}
      <Hero look={SENIOR} pose={senPose} rimId="rimR" shadow={0.5} />
      <Hero look={LOOKS.pipInk} pose={leoPose} rimId="rimR" shadow={0.5} />
      <Tag x={960} y={180} t={t + 16} text="DARK JACKET MODE" />
      {/* after-image ghosts of the sidestep */}
      {weave > 0.35 && weave < 0.9 ? (
        <g opacity={(1 - Math.abs(weave - 0.6) * 2) * 0.3}>
          <ellipse cx={x - 160} cy={830} rx={60} ry={90} fill={LOOKS.pipInk.jacket} stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
    </g>
  );
};

// ================= P2S10 — "By noon, I felt untouchable." =================
// Street at noon: smug power-walk, UNTOUCHABLE label, sparkles. t 0..94.
export const P2S10: React.FC<ShotProps> = ({ t, len }) => {
  const x = kf(t, [[0, 420], [len, 1520]]);
  const walk = walkPose(x, walkPhase(x, 420, 1.0), 890, 1.0, {
    ...faceAt(t, [[0, 'smug'], [len, 'cool']]),
    armR: { a: 46, b: -26 }, armL: { a: -18, b: -30 },
    yaw: 0.15, look: 0.3,
  });
  const pose: Pose = { ...walk, y: walk.y + Math.sin(t * 0.6) * 3 };
  return (
    <g transform={camT(kf(t, [[0, 780], [len, 1250]]), kf(t, [[0, 640], [len, 620]]), kf(t, [[0, 1.02], [len, 1.1]]))}>
      <Street t={t} />
      {/* high-noon sun rays already in set; add drifting sparkle aura */}
      {t > 20 ? [0, 1, 2, 3].map((i) => (
        <Sparkle key={i} x={x - 60 + i * 55} y={pose.y - 260 - (i % 2) * 60} t={(t - 20 - i * 9) % 30} s={0.8} />
      )) : null}
      {/* a kid scurries past the other way, giving way */}
      <Head x={kf(t, [[0, 1700], [len, 2050]])} y={740} s={0.8} c="#4E5A78" />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      <Tag x={960} y={170} t={t + 8} text="BY NOON" />
      <FloatLabel x={x + 40} y={pose.y - 300} t={t - 44} text="UNTOUCHABLE!" color="#FFE27A" size={64} />
    </g>
  );
};

// ================= P2S11 — "So when I stepped onto the gym stage at 1.15 p.m. for my student council speech," =================
// Gym wide: Leo crosses the floor, hops onto the stage, mic + Maya in the front row. t 0..150.
export const P2S11: React.FC<ShotProps> = ({ t, len }) => {
  const floorP = clamp(t / 55);
  const hopP = clamp((t - 62) / 42);
  const x = lerp(lerp(200, 620, easeOut(floorP)), 905, easeInOut(hopP));
  const groundFeet = lerp(lerp(1010, 960, floorP), 560, easeInOut(hopP));
  const lift = Math.sin(Math.PI * clamp(hopP)) * 70;
  const phase = ((x - 200) / 115) * Math.PI * (1 - Math.min(0.7, lift / 100));
  const pose = walkPose(x, phase, groundFeet + lift, 1.0, {
    ...faceAt(t, [[0, 'smug'], [len * 0.7, 'happy']]),
    armR: { a: hopP > 0.9 ? 20 : 30, b: -14 },
    yaw: 0.1, look: 0.35,
  });
  return (
    <g transform={camT(kf(t, [[0, 960], [len * 0.7, 950], [len, 965]]), kf(t, [[0, 590], [len, 552]]), kf(t, [[0, 1.0], [len, 1.06]]))}>
      <Gym t={t} />
      {/* audience: Maya front-row centre-left + classmates */}
      <Hero look={MAYA} pose={{ ...idle(700, 905, 0.9, { back: 1, look: 0, expr: 'neutral' }) }} rimId="rimR" shadow={0.4} />
      <Head x={420} y={940} s={0.85} />
      <Head x={940} y={960} s={0.9} />
      <Head x={1180} y={935} s={0.8} c="#3A3444" />
      <Head x={1500} y={970} s={0.95} />
      {/* stage props */}
      <MicStand x={1085} y={560} s={0.9} on={t > 60 ? 1 : 0.4} />
      {/* speech notes on the mic */}
      <g transform="translate(1020 520) rotate(-6)" opacity={hopP > 0.8 ? 1 : 0.4}>
        <rect x={-34} y={-44} width={68} height={56} rx={5} fill={CREAM} stroke={INK} strokeWidth={3.5} />
        {[0, 1].map((l) => <line key={l} x1={-22} y1={-28 + l * 16} x2={22} y2={-28 + l * 16} stroke="#8A7A64" strokeWidth={4} strokeLinecap="round" opacity={0.7} />)}
      </g>
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      <Tag x={960} y={180} t={t + 14} text="1:15 PM" />
      <Tag x={960} y={260} t={t + 108} text="STUDENT COUNCIL SPEECH" />
    </g>
  );
};

// ================= P2S12 — "I had one goal." =================
// Tight on stage: targeting reticle locks onto Maya in the crowd. t 0..43.
export const P2S12: React.FC<ShotProps> = ({ t, len }) => {
  const lock = easeOut(clamp(t / 12));
  const pulse = 1 + Math.sin(t * 0.35) * 0.05;
  const pose = poseAt(t, [
    { f: 0, p: idle(905, 420, 1.0, { ...faceAt(t, [[0, 'smug'], [len, 'smug']]), yaw: -0.55, look: -0.5, armR: { a: 30, b: -20 } }) },
    { f: len, p: { yaw: -0.5, look: -0.45, headTilt: -3 } },
  ]);
  // reticle centre on Maya's head in the crowd (world coords)
  const mx = 700, my = 905 - 190;
  const r = lerp(220, 92, lock) * pulse;
  return (
    <g transform={camT(905, 555, kf(t, [[0, 1.12], [len, 1.22]]))}>
      <Gym t={t} />
      <Hero look={MAYA} pose={{ ...idle(700, 905, 0.9, { back: 1 }) }} rimId="rimR" shadow={0.4} />
      <Head x={420} y={940} s={0.85} />
      <Head x={940} y={960} s={0.9} />
      <Head x={1180} y={935} s={0.8} c="#3A3444" />
      <Head x={1500} y={970} s={0.95} />
      <MicStand x={1085} y={560} s={0.9} on={1} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      {/* dim the house except the target */}
      <rect x={-400} y={-400} width={2720} height={1900} fill={INK} opacity={0.16 + 0.08 * lock} />
      {/* targeting reticle */}
      {lock > 0.05 ? (
        <g transform={`translate(${mx} ${my}) scale(${pulse})`} opacity={lock}>
          <circle cx={0} cy={0} r={r} fill="none" stroke="#FF5A5A" strokeWidth={6} strokeDasharray="18 12" />
          <circle cx={0} cy={0} r={6} fill="#FF5A5A" />
          {[0, 90, 180, 270].map((a) => (
            <line key={a} x1={Math.cos((a * Math.PI) / 180) * (r + 8)} y1={Math.sin((a * Math.PI) / 180) * (r + 8)}
              x2={Math.cos((a * Math.PI) / 180) * (r + 42)} y2={Math.sin((a * Math.PI) / 180) * (r + 42)}
              stroke="#FF5A5A" strokeWidth={8} strokeLinecap="round" />
          ))}
          {/* scan line sweeping down */}
          <line x1={-r} y1={-r + ((t * 9) % (r * 2))} x2={r} y2={-r + ((t * 9) % (r * 2))} stroke="#FF5A5A" strokeWidth={3} opacity={0.5} />
        </g>
      ) : null}
      <Tag x={960} y={170} t={t + 6} text="ONE GOAL" mark="check" markT={16} />
    </g>
  );
};

// ================= P2S13 — "Make Maya smile." =================
// Insert close-up: Maya in the front row, hopeful → the smile he wants. t 0..60.
export const P2S13: React.FC<ShotProps> = ({ t, len }) => {
  const smile = clamp((t - 26) / 18);
  const pose: Pose = {
    ...idle(960, 800, 1.5, {
      ...faceAt(t, [[0, 'worried'], [30, 'happy']]),
      look: -0.45, headTilt: lerp(4, -3, smile),
      armL: { a: 18, b: -24 }, armR: { a: -14, b: -28 },
      sway: Math.sin(t * 0.3) * 3,
    }),
    expr: smile > 0.5 ? 'happy' : 'worried',
  };
  return (
    <g transform={camT(960, 620, kf(t, [[0, 1.9], [len, 2.15]]))}>
      <Gym t={t} />
      {/* house lights dim; Maya pops */}
      <rect x={-400} y={-400} width={2720} height={1900} fill={INK} opacity={0.38} />
      {/* warm spotlight pool on her */}
      <ellipse cx={960} cy={760} rx={360} ry={300} fill="#FFE9B0" opacity={0.14} />
      <Hero look={MAYA} pose={pose} rimId="rimR" shadow={0.5} />
      {/* hopeful heart that blooms when she smiles */}
      {smile > 0.4 ? (
        <path transform={`translate(1150 480) scale(${backOut(clamp((smile - 0.4) / 0.4)) * 1.4})`}
          d="M 0 30 C -40 -6 -70 8 -70 -22 C -70 -44 -44 -52 -22 -36 C -8 -26 0 -16 0 -8 C 0 -16 8 -26 22 -36 C 44 -52 70 -44 70 -22 C 70 8 40 -6 0 30 Z"
          fill="#FF6B8A" stroke={INK} strokeWidth={5} />
      ) : null}
      {t > 20 ? [0, 1].map((i) => <Sparkle key={i} x={820 + i * 300} y={560 + (i % 2) * 120} t={(t - 20 - i * 12) % 26} s={0.9} />) : null}
      <Tag x={960} y={160} t={t + 12} text="MAKE MAYA SMILE" />
    </g>
  );
};

export const p2c2Shots: ShotMap = {
  P2S7, P2S8, P2S9, P2S10, P2S11, P2S12, P2S13,
};
