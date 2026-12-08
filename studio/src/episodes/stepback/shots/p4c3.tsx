import React from 'react';
import { ShotMap, ShotProps, Pose, joints } from '../../../engine';
import * as K from './common';

// Scene p4c3 — the speech, deliberately bad. Leo bombs his student-council speech on purpose:
// blanking half his lines, tripping the mic cord, ten seconds of deadpan silence, the heel
// twitch he refuses to obey, a full idiot-bow, then he just walks off the stage. P4S18–P4S25.
// Set: Gym throughout — stage top y=560, mic stand at x1085 (same blocking as p2c2).
// Crowd stays frozen/deadpan from S20 on; slow blinks and one creeping hand sell the silence.

const {
  Gym, MicStand, Hero, Tag, IconTag, IC, Dust, Glow,
  camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, settle, shake,
  poseAt, faceAt, walkPose, walkPhase, idle,
  LEO, MAYA, INK, CREAM,
} = K;

// ---------- shared staging ----------
const STAGE = 560;                          // platform top = feet line
const MIC = { x: 1085, y: 560 };            // mic stand floor point (p2c2 continuity)
const AT_MIC = { x: 905, y: 420, s: 1.0 };  // hip pos beside the mic (feet on stage)
/** Mic cable snaking from the stand base across the stage front to Leo's right foot. */
const CORD_D = 'M 1085 578 C 1050 606 1005 622 958 618 C 930 615 912 600 922 588 C 928 582 936 584 940 590';

const Cord: React.FC<{ flash?: number }> = ({ flash = 0 }) => (
  <g>
    <path d={CORD_D} fill="none" stroke="#191423" strokeWidth={9} strokeLinecap="round" />
    <path d={CORD_D} fill="none" stroke="#3A3444" strokeWidth={3} strokeLinecap="round" opacity={0.5} />
    {/* plug at the mic end */}
    <rect x={1076} y={566} width={18} height={14} rx={4} fill="#191423" stroke={INK} strokeWidth={2.5} />
    {flash > 0.02 ? (
      <path d={CORD_D} fill="none" stroke="#FF6A5A" strokeWidth={6} strokeLinecap="round" opacity={flash} />
    ) : null}
  </g>
);

// ---------- crowd: Maya front row + head silhouettes (p2c2 layout) ----------
const Head: React.FC<{ x: number; y: number; s?: number; c?: string; raise?: number }> = ({ x, y, s = 1, c = '#2C2738', raise = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.92}>
    <ellipse cx={0} cy={30} rx={70} ry={12} fill="#0E0A1C" opacity={0.45} />
    <path d="M -58 10 Q -60 -70 0 -78 Q 60 -70 58 10 L 58 60 L -58 60 Z" fill={c} />
    <circle cx={0} cy={-108} r={40} fill={c} />
    {/* a hand creeping up — frozen mid-raise is peak awkwardness */}
    {raise > 0.02 ? (
      <g transform={`translate(-54 -30) rotate(${-raise * 80})`} opacity={clamp(raise * 1.6)}>
        <rect x={-9} y={-8} width={18} height={54} rx={9} fill={c} />
        <circle cx={0} cy={-14} r={11} fill={c} />
      </g>
    ) : null}
  </g>
);

const Crowd: React.FC<{ t: number; frozen?: boolean; raise?: number; kick?: number }> = ({ t, frozen = false, raise = 0, kick = 0 }) => {
  const spots: [number, number, number, string?][] = [[420, 940, 0.85], [940, 960, 0.9], [1180, 935, 0.8, '#3A3444'], [1500, 970, 0.95]];
  const bob = (i: number) => (frozen ? 0 : Math.sin(t * 0.7 + i * 1.9) * 2.5) + kick;
  return (
    <g>
      <Hero look={MAYA} pose={{ ...idle(700, 905 + bob(0) * 0.8, 0.9, { back: 1, expr: 'neutral', headTilt: frozen ? 5 : Math.sin(t * 0.4) * 2.5 }) }} rimId="rimR" shadow={0.4} />
      {spots.map(([x, y, s, c], i) => (
        <Head key={i} x={x} y={y + bob(i + 1)} s={s} c={c} raise={i === 3 ? raise : 0} />
      ))}
    </g>
  );
};

/** Field-wise blend between two poses (for walk -> stand transitions). */
const ml = (a: { a: number; b: number }, b: { a: number; b: number }, u: number) => ({ a: lerp(a.a, b.a, u), b: lerp(a.b, b.b, u) });
const blendPose = (a: Pose, b: Pose, u: number): Pose => ({
  ...b,
  x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), scale: lerp(a.scale, b.scale, u),
  tilt: lerp(a.tilt, b.tilt, u), spin: lerp(a.spin, b.spin, u), headTilt: lerp(a.headTilt, b.headTilt, u),
  yaw: lerp(a.yaw, b.yaw, u), look: lerp(a.look, b.look, u), sway: lerp(a.sway, b.sway, u),
  squash: lerp(a.squash, b.squash, u), back: lerp(a.back ?? 0, b.back ?? 0, u),
  shoeShift: lerp(a.shoeShift ?? 0, b.shoeShift ?? 0, u), blink: lerp(a.blink, b.blink, u),
  armL: ml(a.armL, b.armL, u), armR: ml(a.armR, b.armR, u),
  legL: ml(a.legL, b.legL, u), legR: ml(a.legR, b.legR, u),
  facing: u < 0.5 ? a.facing : b.facing, expr: u < 0.5 ? a.expr : b.expr,
});

/** World pos of a foot's ankle (for heel close-ups / floor marks). */
const footWorld = (pose: Pose, side: 'L' | 'R') => {
  const j = joints(pose);
  const e = (side === 'L' ? j.legL : j.legR).end;
  return { x: pose.x + e.x * pose.scale, y: pose.y + e.y * pose.scale };
};

// ================= P4S18 — "When 1.15pm rolled around, I walked onto that stage," =================
// Gym wide, clock pops, Leo strolls on stage to the mic — calm on purpose. t 0..132.
export const P4S18: React.FC<ShotProps> = ({ t, len }) => {
  // crosses the gym floor, then hops up onto the stage (same blocking trick as p2c2 P2S11)
  const floorP = clamp(t / 50);
  const hopP = clamp((t - 55) / 45);
  const x = lerp(lerp(280, 660, easeOut(floorP)), AT_MIC.x, easeInOut(hopP));
  const ground = lerp(lerp(985, 950, floorP), STAGE, easeInOut(hopP));
  const lift = Math.sin(Math.PI * clamp(hopP)) * 80;
  const walk = walkPose(x, ((x - 280) / 115) * Math.PI * (1 - Math.min(0.7, lift / 110)), ground + lift, 1.0, {
    ...faceAt(t, [[0, 'tired'], [56, 'neutral']]),
    yaw: 0.12, look: 0.4,
  });
  const stand = idle(AT_MIC.x, AT_MIC.y, AT_MIC.s, {
    ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]),
    yaw: 0.1, look: 0.35, headTilt: 3,
    armL: { a: 12, b: -10 }, armR: { a: 16, b: -12 },
  });
  const u = easeInOut(clamp((t - 100) / 14));
  const pose = u <= 0 ? walk : blendPose(walk, stand, u);
  return (
    <g transform={camT(kf(t, [[0, 940], [len, 962]]), kf(t, [[0, 540], [len, 552]]), kf(t, [[0, 1.06], [len, 1.14]]))}>
      <Gym t={t} />
      <Crowd t={t} />
      <MicStand x={MIC.x} y={MIC.y} s={0.9} on={0.55 + 0.35 * Math.sin(t * 0.3)} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      <Tag x={960} y={165} t={t - 22} text="1:15 PM" />
      <Dust t={t} seed={11} x0={640} y0={320} w={820} h={330} n={24} o={0.3} />
    </g>
  );
};

// ================= P4S19 — "forgot half my lines," =================
// Tight on stage: he shrugs — and the ghost of his note cards dissolves off the mic. t 0..55.
export const P4S19: React.FC<ShotProps> = ({ t, len }) => {
  const ghost = clamp(1 - t / 30);           // abandoned note cards fade + drift up
  const pose = poseAt(t, [
    { f: 0, p: idle(AT_MIC.x, AT_MIC.y, AT_MIC.s, { ...faceAt(t, [[0, 'neutral'], [16, 'oops'], [46, 'neutral']]), yaw: 0.12, look: 0.35, armL: { a: 10, b: -8 }, armR: { a: 12, b: -10 } }) },
    { f: 12, p: { armL: { a: 80, b: -40 }, armR: { a: 86, b: -44 }, headTilt: -8, yaw: 0.22 }, ease: easeOut },
    { f: len, p: { armL: { a: 66, b: -32 }, armR: { a: 72, b: -36 }, headTilt: -5 } },
  ]);
  return (
    <g transform={camT(930, 505, kf(t, [[0, 1.55], [len, 1.68]]))}>
      <Gym t={t} />
      <Crowd t={t} />
      <MicStand x={MIC.x} y={MIC.y} s={0.9} on={1} />
      {/* the note cards he "forgot" — a translucent ghost dissolving off the mic */}
      <g opacity={ghost * 0.6} transform={`translate(0 ${-ghost * 34}) rotate(${-ghost * 16})`}>
        <K.NoteCards x={1002} y={558} s={0.72} n={3} t={t} />
      </g>
      {ghost > 0.05 ? [0, 1, 2].map((i) => (
        <circle key={i} cx={962 + i * 40} cy={512 - ghost * 26 - i * 8} r={7 + i * 2} fill={CREAM} stroke={INK} strokeWidth={2.5} opacity={ghost * 0.7} />
      )) : null}
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      <IconTag x={1060} y={300} t={t - 17} icon={IC.ask} r={46} />
    </g>
  );
};

// ================= P4S20 — "tripped over the microphone cord," =================
// Same stage: he catches the cable, pitches toward the mic, catches himself. t 0..60.
export const P4S20: React.FC<ShotProps> = ({ t, len }) => {
  const wob = settle(t - 33, 6, 1.3, 10);   // mic stand wobble after the trip
  const kick = t > 30 && t < 54 ? Math.sin((t - 30) * 1.15) * 7 * Math.exp(-(t - 30) / 13) : 0;
  const pose = poseAt(t, [
    { f: 0, p: idle(AT_MIC.x, AT_MIC.y, AT_MIC.s, { ...faceAt(t, [[0, 'neutral'], [18, 'worried'], [28, 'oops'], [46, 'tired']]), yaw: 0.08, look: 0.3, armL: { a: 12, b: -10 }, armR: { a: 14, b: -12 }, legL: { a: -8, b: 0 }, legR: { a: 8, b: 0 } }) },
    { f: 15, p: { legR: { a: 36, b: -26 }, armR: { a: -24, b: 24 }, y: 424, headTilt: 4 } },
    { f: 27, p: { tilt: 26, y: 442, squash: 0.13, legL: { a: -46, b: -30 }, legR: { a: 64, b: 34 }, armL: { a: 130, b: -55 }, armR: { a: -72, b: 62 }, headTilt: 24, look: -0.3 }, ease: easeIn },
    { f: 39, p: { tilt: 12, y: 431, squash: 0.05, legL: { a: -20, b: -10 }, legR: { a: 30, b: -8 }, armL: { a: 72, b: -46 }, armR: { a: 62, b: -42 }, headTilt: 12 }, ease: backOut },
    { f: len, p: { tilt: 6, y: 425, armL: { a: 30, b: -24 }, armR: { a: 36, b: -28 }, headTilt: 9 } },
  ]);
  const imp = shake(t, 30, 9, 7);
  const flash = t > 30 && t < 50 ? 0.75 * Math.exp(-(t - 30) / 9) : 0;
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 962]]), kf(t, [[0, 542], [len, 550]]), kf(t, [[0, 1.06], [len, 1.14]]))}>
      <Gym t={t} />
      <Crowd t={t} kick={kick} />
      <Cord flash={0} />
      <g transform={`rotate(${wob} ${MIC.x} 605)`}>
        <MicStand x={MIC.x} y={MIC.y} s={0.9} on={t > 30 && t < 42 ? 0.15 : 0.9} />
      </g>
      <g transform={`translate(${imp.x} ${imp.y})`}>
        <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      </g>
      {/* cord flash where the foot lands + motion ticks */}
      {flash > 0.02 ? <path d={CORD_D} fill="none" stroke="#FF6A5A" strokeWidth={6} strokeLinecap="round" opacity={flash} /> : null}
      {[0, 1, 2].map((i) => (
        <line key={i} x1={920 - i * 16} y1={640 + i * 6} x2={892 - i * 16} y2={636 + i * 6}
          stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={t > 24 && t < 38 ? 0.7 * (1 - Math.abs(t - 31 - i * 2) / 9) : 0} />
      ))}
      {/* dust puff at the trip */}
      {t > 29 && t < 48 ? [0, 1, 2, 3].map((i) => {
        const p = (t - 29) / 19;
        return <circle key={i} cx={930 + Math.cos(i * 1.7) * 26 * p} cy={600 - p * 26 - i * 4} r={9 * (1 - p) + 3} fill={CREAM} stroke={INK} strokeWidth={2.5} opacity={(1 - p) * 0.8} />;
      }) : null}
      <IconTag x={965} y={330} t={t - 31} icon={IC.warn} color="#FF8A6A" r={48} />
    </g>
  );
};

// ================= P4S21 — "and ended with a solid 10 seconds of awkward silence." =================
// Wide, everything frozen deadpan; a big counter ticks 10 down while one hand creeps up. t 0..126.
export const P4S21: React.FC<ShotProps> = ({ t, len }) => {
  const raise = easeOut(clamp((t - 56) / 30));          // one audience hand rises, then freezes
  const after = settle(t, 5, 1.3, 18);                   // dying wobble from the trip
  const blink = t > len - 15 && t < len - 13 ? 1 : 0;    // the only thing that moves: one slow blink
  const pose = {
    ...idle(AT_MIC.x, AT_MIC.y + after * 0.4, AT_MIC.s, {
      ...faceAt(t, [[0, 'dizzy'], [64, 'tired']]),
      yaw: 0.12, look: 0.15, headTilt: 12 + after,
      armL: { a: 44, b: -32 }, armR: { a: 52, b: -36 },
      tilt: after * 0.5,
    }),
    blink,
  };
  // countdown: 10 -> 5 across the middle of the shot
  const c0 = 8, c1 = len - 26;
  const p = clamp((t - c0) / (c1 - c0));
  const idx = Math.min(5, Math.floor(p * 6));
  const n = 10 - idx;
  const ft = (p * 6 - idx) * (c1 - c0) / 6;             // frames since this number landed
  const sc = Math.max(0.01, backOut(clamp(ft / 7)));
  const o = clamp(ft / 6);
  return (
    <g transform={camT(kf(t, [[0, 955], [len, 950]]), kf(t, [[0, 542], [len, 556]]), kf(t, [[0, 1.02], [len, 1.12]]))}>
      <Gym t={t} />
      <Crowd t={t} frozen raise={raise} />
      <MicStand x={MIC.x} y={MIC.y} s={0.9} on={0.35} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      {/* the countdown — plain numerals, SnapFlash style */}
      <g transform={`translate(960 168) scale(${sc})`} opacity={o}>
        <text y={40} textAnchor="middle" fontFamily="'Segoe Print','Comic Sans MS',cursive" fontSize={120} fontWeight={700}
          fill={CREAM} stroke={INK} strokeWidth={11} paintOrder="stroke">{n}</text>
        <text y={132} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={38} fontWeight={700}
          fill="#FFB0A0" stroke={INK} strokeWidth={7} paintOrder="stroke" opacity={0.95}>SECONDS OF PAIN</text>
      </g>
      <Dust t={t} seed={23} x0={700} y0={340} w={700} h={300} n={18} o={0.22} />
    </g>
  );
};

// ================= P4S22 — "My heel twitched." =================
// Tight on the feet: one heel trembles — the temptation, in close-up. t 0..57.
export const P4S22: React.FC<ShotProps> = ({ t, len }) => {
  const tw = t > 15 ? Math.sin((t - 15) * 2.3) * 9 * Math.exp(-(t - 15) / 24) : 0;
  const base = idle(AT_MIC.x, AT_MIC.y, AT_MIC.s, {
    ...faceAt(t, [[0, 'neutral'], [32, 'worried']]),
    yaw: 0.06, look: 0.3,
    legL: { a: -9, b: 2 }, legR: { a: 9, b: -2 },
    armL: { a: 12, b: -10 }, armR: { a: 14, b: -12 },
  });
  const pose = { ...base, legL: { a: -9 + tw * 0.8, b: 2 + tw * 0.55 }, shoeShift: tw * 0.4 };
  const f = footWorld(pose, 'L');
  const hx = f.x + 6, hy = f.y + 16;               // heel sits just below the ankle joint
  const pop = backOut(clamp((t - 9) / 10));
  const ringO = clamp((t - 9) / 8);
  return (
    <g transform={camT(kf(t, [[0, 918], [len, 924]]), kf(t, [[0, 598], [len, 606]]), kf(t, [[0, 2.9], [len, 3.3]]))}>
      <Gym t={t} />
      <Cord flash={0} />
      {/* right edge of the mic stand, cropped */}
      <MicStand x={MIC.x} y={MIC.y} s={0.9} on={1} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.4} />
      {/* focus ring on the heel */}
      <circle cx={hx} cy={hy} r={lerp(72, 56, pop)} fill="none" stroke="#FFE9B0" strokeWidth={6}
        strokeDasharray="14 10" opacity={ringO * (0.75 + 0.25 * Math.sin(t * 0.4))} />
      {/* twitch ticks */}
      {[0, 1, 2].map((i) => (
        <line key={i} x1={hx - 30 - i * 9} y1={hy - 26 - i * 7} x2={hx - 44 - i * 9} y2={hy - 30 - i * 7}
          stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={clamp(Math.abs(tw) / 8) * 0.85} />
      ))}
    </g>
  );
};

// ================= P4S23 — "One step back would fix it all." =================
// Same tight frame: a rewind arrow curls behind the heel toward backstage, a "7:00" clock tempts. t 0..67.
export const P4S23: React.FC<ShotProps> = ({ t, len }) => {
  const tw = Math.sin(t * 2) * 4.5 * Math.exp(-t / 34);   // smaller, sustained tremble
  const base = idle(AT_MIC.x, AT_MIC.y, AT_MIC.s, {
    ...faceAt(t, [[0, 'worried'], [len, 'worried']]),
    yaw: 0.08, look: 0.1, headTilt: 9,
    legL: { a: -10, b: 2 }, legR: { a: 11, b: -3 },
    armL: { a: 34, b: -26 }, armR: { a: 38, b: -30 },
  });
  const pose = { ...base, legL: { a: -10 + tw * 0.7, b: 2 + tw * 0.5 }, shoeShift: tw * 0.35 };
  const f = footWorld(pose, 'L');
  const hx = f.x + 6, hy = f.y + 16;
  // the temptation arc: from the heel, curling up-left toward the curtain ("back" on stage)
  const draw = easeOut(clamp((t - 8) / 22));
  const ARW = 'M ' + (hx + 4) + ' ' + (hy - 10) + ' C ' + (hx - 62) + ' ' + (hy - 80) + ' ' + (hx - 142) + ' ' + (hy - 104) + ' ' + (hx - 178) + ' ' + (hy - 172);
  const L = 340;
  const ex = hx - 178, ey = hy - 172;
  const ang = Math.atan2(ey - (hy - 130), ex - (hx - 140)) * 180 / Math.PI;
  const pulse = 0.65 + 0.35 * Math.sin(t * 0.35);
  // "planted firmly" pressure ticks under both shoes
  const fl = footWorld(pose, 'L'), fr = footWorld(pose, 'R');
  const pressO = clamp((t - 18) / 10);
  return (
    <g transform={camT(kf(t, [[0, 915], [len, 928]]), kf(t, [[0, 592], [len, 600]]), kf(t, [[0, 2.55], [len, 2.78]]))}>
      <Gym t={t} />
      <Cord flash={0} />
      <MicStand x={MIC.x} y={MIC.y} s={0.9} on={1} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.4} />
      {/* pressure marks — feet planted */}
      {[fl, fr].map((ft, i) => (
        <g key={i} opacity={pressO * 0.8} stroke={INK} strokeWidth={5} strokeLinecap="round">
          <line x1={ft.x - 16} y1={ft.y + 20} x2={ft.x - 22} y2={ft.y + 30} />
          <line x1={ft.x} y1={ft.y + 22} x2={ft.x} y2={ft.y + 33} />
          <line x1={ft.x + 16} y1={ft.y + 20} x2={ft.x + 22} y2={ft.y + 30} />
        </g>
      ))}
      {/* the rewind temptation */}
      <Glow x={hx - 90} y={hy - 100} r={130} kind="cool" o={0.3 * draw * pulse} />
      <path d={ARW} fill="none" stroke="#9FD8FF" strokeWidth={9} strokeLinecap="round"
        strokeDasharray={L} strokeDashoffset={L * (1 - draw)} opacity={pulse} />
      {draw > 0.85 ? (
        <g transform={`translate(${ex} ${ey}) rotate(${ang})`} opacity={pulse}>
          <path d="M 0 0 L -26 -9 L -18 8 Z" fill="#9FD8FF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      ) : null}
      {/* the prize: a little 7:00 clock hovering at the arrow's tail */}
      <g transform={`translate(${hx + 58} ${hy - 64}) scale(${backOut(clamp((t - 34) / 10))})`} opacity={clamp((t - 32) / 8) * (0.7 + 0.3 * Math.sin(t * 0.3))}>
        <circle r={30} fill={CREAM} stroke={INK} strokeWidth={5} />
        <line x1={0} y1={0} x2={0} y2={-16} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <line x1={0} y1={0} x2={-9} y2={9} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <text y={52} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={30} fontWeight={700} fill={CREAM} stroke={INK} strokeWidth={6} paintOrder="stroke">7:00</text>
      </g>
    </g>
  );
};

// ================= P4S24 — "I planted both feet firmly into the floorboards, bowed like an idiot," =================
// Beat 1: low on the shoes — two stomps with dust + floorboard cracks. Beat 2: pull wide, deep bow. t 0..133.
export const P4S24: React.FC<ShotProps> = ({ t, len }) => {
  const stomp = (s: number) => (t > s && t < s + 13 ? Math.sin(((t - s) / 13) * Math.PI) : 0);
  const p1 = stomp(16), p2 = stomp(44);
  const press = Math.max(p1, p2);
  const shX = shake(t, 16, 7, 4).x + shake(t, 44, 7, 4).x;
  const shY = shake(t, 16, 7, 4).y + shake(t, 44, 7, 4).y;
  const pose = poseAt(t, [
    { f: 0, p: idle(AT_MIC.x, AT_MIC.y, AT_MIC.s, { ...faceAt(t, [[0, 'neutral'], [84, 'oops'], [116, 'neutral']]), yaw: 0.06, look: 0.35, legL: { a: -15, b: 3 }, legR: { a: 15, b: -3 }, armL: { a: 10, b: -8 }, armR: { a: 12, b: -10 }, headTilt: 3 }) },
    { f: 62, p: { headTilt: 6 } },
    { f: 90, p: { tilt: 56, headTilt: 18, yaw: 0.32, look: 0.55, armL: { a: 16, b: -12 }, armR: { a: 18, b: -14 } }, ease: easeInOut },
    { f: 126, p: { tilt: 63, headTilt: 22 } },
    { f: len, p: { tilt: 60, headTilt: 20 } },
  ]);
  const fl = footWorld(pose, 'L');
  const fr = footWorld(pose, 'R');
  const crack = (ft: { x: number; y: number }, s: number) => {
    if (t <= s || t > s + 30) return null;
    const o = clamp(1 - (t - s) / 26);
    return (
      <g stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={o * 0.85}>
        <line x1={ft.x - 4} y1={ft.y + 22} x2={ft.x - 26} y2={ft.y + 34} />
        <line x1={ft.x + 2} y1={ft.y + 24} x2={ft.x + 4} y2={ft.y + 42} />
        <line x1={ft.x + 8} y1={ft.y + 22} x2={ft.x + 30} y2={ft.y + 32} />
      </g>
    );
  };
  return (
    <g transform={camT(
      kf(t, [[0, 920], [56, 918], [86, 958], [102, 962], [len, 958]]),
      kf(t, [[0, 566], [56, 570], [86, 598], [102, 560], [len, 556]]),
      kf(t, [[0, 3.0], [56, 3.15], [86, 1.9], [102, 1.15], [len, 1.1]]),
    )}>
      <Gym t={t} />
      <Crowd t={t} frozen raise={clamp((t - 96) / 30) * 0.4} />
      <MicStand x={MIC.x} y={MIC.y} s={0.9} on={t > 100 ? 0.5 : 0.9} />
      <Cord flash={0} />
      {/* floorboard cracks + dust at each stomp */}
      {crack(fl, 16)}
      {crack(fr, 44)}
      {[16, 44].map((s, si) => {
        const p = (t - s) / 16;
        if (p <= 0 || p >= 1) return null;
        const ft = si === 0 ? fl : fr;
        return [0, 1, 2, 3].map((i) => (
          <circle key={`${si}-${i}`} cx={ft.x + Math.cos(i * 1.6 + s) * 30 * p} cy={ft.y + 24 - p * 20} r={8 * (1 - p) + 3}
            fill={CREAM} stroke={INK} strokeWidth={2.5} opacity={(1 - p) * 0.75} />
        ));
      })}
      <g transform={`translate(${shX} ${shY})`}>
        <Hero look={LEO} pose={{ ...pose, squash: pose.squash + press * 0.07 }} rimId="rimR" shadow={0.5} />
      </g>
    </g>
  );
};

// ================= P4S25 — "and walked straight off the stage." =================
// Wide: he recovers, strolls off the stage edge, down to the floor, and out — anticlimax. t 0..59.
export const P4S25: React.FC<ShotProps> = ({ t, len }) => {
  const x = kf(t, [[0, AT_MIC.x], [18, 1150], [42, 1420], [len, 1960]]);
  const desc = easeInOut(clamp((x - 1290) / 150));       // step down off the stage front
  const g = lerp(STAGE, 960, desc);
  const hop = Math.sin(Math.PI * desc) * 46;             // little hop on the way down
  const pose = walkPose(x, walkPhase(x, AT_MIC.x, 1.0), g - hop, 1.0, {
    ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]),
    yaw: 0.1, look: 0.3, headTilt: 2,
  });
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 975]]), kf(t, [[0, 548], [len, 545]]), kf(t, [[0, 1.1], [len, 1.04]]))}>
      <Gym t={t} />
      <Crowd t={t} frozen raise={clamp((t - 10) / 26) * 0.55} />
      <MicStand x={MIC.x} y={MIC.y} s={0.9} on={0.4} />
      <Cord flash={0} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      {/* anticlimax button: a quiet "..." over the frozen crowd */}
      <text x={960} y={840} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={64} fontWeight={700}
        fill={CREAM} stroke={INK} strokeWidth={9} paintOrder="stroke" opacity={clamp((t - 34) / 10) * 0.85}>…</text>
    </g>
  );
};

export const p4c3Shots: ShotMap = {
  P4S18, P4S19, P4S20, P4S21, P4S22, P4S23, P4S24, P4S25,
};
