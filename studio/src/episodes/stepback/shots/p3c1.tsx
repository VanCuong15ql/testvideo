import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p3c1 — TRIUMPH then THE TURN. P3S1–P3S8.
// P3S1–P3S2: the gym speech lands (stage + front-row crowd, Maya's two thumbs).
// P3S3–P3S8: out the double doors onto the Street curb — Leo struts like king,
// spots Sam small at the curb, realizes he's not at the lockers, and watches him
// load the blue suitcase into the wagon's open trunk. Stomach drops on Leo.
// Blocking (shared S4–S7): Wagon bottom-centre (1560,968) s .88 on the road;
// Sam at (1330,918) s .78 by the rear bumper; suitcase ground (1240,972) s .72.
// The wagon's `open` lid draws at local (+150,-128) — the suitcase arcs to that spot.

const {
  Gym, Street, Hall, Wagon, Suitcase, Hero, Tag, FloatLabel, IconTag, IC,
  Sparkle, Glow, Dust, Pencil,
  camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut,
  poseAt, faceAt, walkPose, walkPhase, idle, handWorld,
  LEO, SAM, MAYA, INK,
} = K;

// ---------- crowd looks (recolored LEO variants) ----------
const CROWD_LOOKS = [
  { ...LEO, jacket: '#5A7290', pants: '#39415A', hair: '#2A1C18' },
  { ...LEO, jacket: '#7A5A6E', pants: '#3A3446', hair: '#1E1418' },
  { ...LEO, jacket: '#4E6E5A', pants: '#2E3A5C', hair: '#3A2A1C' },
  { ...LEO, jacket: '#8A6A4A', pants: '#3A3446', hair: '#5A3A28' },
  { ...LEO, jacket: '#6A5A8A', pants: '#33303C', hair: '#241C22' },
  { ...LEO, jacket: '#9A6A5A', pants: '#222B47', hair: '#C9925A' },
];
const CROWD_POS: [number, number, number][] = [
  [300, 905, 0.8], [520, 882, 0.9], [700, 918, 0.74],
  [1160, 922, 0.76], [1360, 888, 0.88], [1580, 912, 0.8],
];
const CONFETTI = ['#F2C94C', '#E88A8A', '#8FD3FF', '#9BE08A', '#F6EFDF', '#C9A0F0'];

// shared street blocking
const WAGON = { x: 1560, y: 968, s: 0.88 };
const SAM_POS = { x: 1330, y: 918, s: 0.78 };
const CASE_GROUND = { x: 1240, y: 972, s: 0.72 };

// ---------- P3S1: "At 1.15 p.m., I finally nailed it. The gym roared." ----------
export const P3S1: React.FC<ShotProps> = ({ t, len }) => {
  const roar = easeOut(clamp((t - 106) / 14));
  const lx = kf(t, [[0, 950], [len * 0.6, 968], [len, 940]]);
  const pose = poseAt(t, [
    { f: 0, p: idle(lx, 566, 1.12, { yaw: 0.25, look: 0.3, headTilt: -3, armL: { a: 24, b: -14 }, armR: { a: 18, b: -12 } }) },
    { f: len * 0.45, p: { armR: { a: 62, b: -30 }, look: 0.5, headTilt: 2, yaw: 0.1 } },
    { f: len * 0.68, p: { armR: { a: 72, b: -36 }, armL: { a: 34, b: -20 }, headTilt: -1 } },
    { f: len, p: { armR: { a: 56, b: -26 }, headTilt: -3, sway: 6 } },
  ]);
  const cards = handWorld(pose, 'L');
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 935]]), kf(t, [[0, 555], [len, 548]]), kf(t, [[0, 1.06], [len, 1.15]]))}>
      <Gym t={t} />
      {/* Leo mid-speech on the stage, note cards in his left hand */}
      <Hero look={LEO} pose={{ ...pose, ...faceAt(t, [[0, 'smug'], [60, 'smug'], [108, 'cool'], [len, 'happy']]) }} rimId="rimR" shadow={0.5} />
      <g transform={`translate(${cards.x} ${cards.y}) rotate(${cards.a * 0.4}) scale(0.55)`}>
        <K.NoteCards x={0} y={0} s={1} n={4} t={t} />
      </g>
      {/* front-row crowd erupts */}
      {CROWD_POS.map(([cx, cy, cs], i) => {
        const jump = roar * (Math.abs(Math.sin(t * 0.3 + i * 1.7)) * 34 + Math.sin(t * 0.9 + i * 2.3) * 3);
        const clap = roar * (14 * Math.sin(t * 0.55 + i * 2.1));
        const p = idle(cx, cy - jump, cs, {
          yaw: i % 2 ? 0.22 : -0.22, look: cx < 960 ? 0.3 : -0.3, expr: 'happy',
          armL: { a: -95 + clap, b: -38 }, armR: { a: 95 - clap, b: -38 },
          headTilt: -4 * Math.sin(t * 0.4 + i),
          legL: { a: 26, b: -30 }, legR: { a: -14, b: -24 },
        });
        return <Hero key={i} look={CROWD_LOOKS[i]} pose={p} rimId="rimR" shadow={0.4} />;
      })}
      {/* confetti rain once the roar hits */}
      {CONFETTI.map((c, i) => {
        const fall = (t * 2.4 + i * 53) % 360;
        const x = 480 + ((i * 167) % 1050) + Math.sin(t * 0.12 + i * 1.3) * 34;
        return (
          <rect key={i} x={x} y={240 + fall} width={10} height={14} rx={2} fill={c}
            transform={`rotate(${t * 5 + i * 40} ${x} ${240 + fall})`} opacity={roar * clamp(1 - fall / 360) * 0.9} />
        );
      })}
      {[112, 118, 124, 130, 136, 142].map((at, i) => (
        <Sparkle key={i} x={[640, 1120, 480, 1380, 900, 1240][i]} y={[680, 660, 740, 700, 620, 760][i]} t={t - at} s={0.9} />
      ))}
      <Tag x={300} y={215} t={t - 4} text="1:15 PM" />
      <FloatLabel x={1340} y={230} t={t - 40} text="NAILED IT!" color="#FFE27A" size={64} />
      <Glow x={960} y={640} r={460} kind="warm" o={0.16 + roar * 0.14} />
      <Dust t={t} seed={11} x0={300} y0={300} w={1300} h={500} n={16} o={0.25} />
    </g>
  );
};

// ---------- P3S2: "Maya gave me a genuine two-thumbs-up grin from the front row." ----------
export const P3S2: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(960, 880, 1.35, { yaw: 0.12, look: 0.15, headTilt: 4, armL: { a: -60, b: -30 }, armR: { a: 60, b: -30 } }) },
    { f: len * 0.5, p: { armL: { a: -108, b: -48 }, armR: { a: 108, b: -48 }, headTilt: -5, yaw: -0.08, look: -0.1 } },
    { f: len, p: { armL: { a: -102, b: -44 }, armR: { a: 102, b: -44 }, headTilt: -3 } },
  ]);
  const p = { ...pose, ...faceAt(t, [[0, 'happy'], [len * 0.4, 'happy'], [len, 'happy']]) };
  const hl = handWorld(p, 'L');
  const hr = handWorld(p, 'R');
  return (
    <g transform={camT(960, kf(t, [[0, 660], [len, 648]]), kf(t, [[0, 1.55], [len, 1.68]]))}>
      <Gym t={t} />
      <Glow x={960} y={620} r={420} kind="warm" o={0.3 + 0.08 * Math.sin(t / 18)} />
      {/* Maya, front row, both arms up */}
      <Hero look={MAYA} pose={{ ...p, y: p.y - Math.abs(Math.sin(t / 16)) * 4 }} rimId="rimR" shadow={0.5} />
      {/* the two thumbs, popping in beside her hands */}
      <IconTag x={hl.x - 46} y={hl.y - 66} t={t - 8} icon={IC.thumb} color="#E8A93E" r={42} />
      <IconTag x={hr.x + 46} y={hr.y - 66} t={t - 30} icon={IC.thumb} color="#E8A93E" r={42} />
      <Sparkle x={1080} y={520} t={t - 52} s={1.1} />
      <Sparkle x={850} y={560} t={t - 66} s={0.8} />
      <Dust t={t} seed={23} x0={500} y0={400} w={900} h={400} n={12} o={0.22} />
    </g>
  );
};

// ---------- P3S3: "I walked out of those double doors at 2.50 p.m., feeling like the king of Northbridge High." ----------
export const P3S3: React.FC<ShotProps> = ({ t, len }) => {
  const x = kf(t, [[0, 900], [len * 0.78, 1340], [len, 1380]]);
  const pose = walkPose(x, walkPhase(x, 900, 1.02), 872, 1.02, {
    ...faceAt(t, [[0, 'smug'], [len * 0.5, 'cool'], [len, 'smug']]),
    tilt: -6, headTilt: -8, yaw: 0.15, look: 0.3,
    armR: { a: 34, b: -22 }, armL: { a: 22, b: -16 },
    sway: 8,
  }, 1);
  const crown = backOut(clamp((t - 56) / 12));
  const crownO = clamp((t - 52) / 8);
  return (
    <g transform={camT(kf(t, [[0, 980], [len, 1120]]), kf(t, [[0, 590], [len, 575]]), kf(t, [[0, 1.12], [len, 1.24]]))}>
      <Street t={t} />
      {/* the double doors he just walked out of, on the school wall */}
      <g>
        <rect x={788} y={596} width={196} height={186} fill="#4A4450" stroke={INK} strokeWidth={5} />
        <rect x={800} y={608} width={80} height={162} fill="#5E5470" stroke={INK} strokeWidth={4} />
        <rect x={884} y={608} width={88} height={162} fill="#5E5470" stroke={INK} strokeWidth={4} />
        <rect x={812} y={622} width={52} height={60} fill="#F7DFC0" opacity={0.4} />
        <rect x={898} y={622} width={60} height={60} fill="#F7DFC0" opacity={0.4} />
        <rect x={806} y={700} width={166} height={10} rx={5} fill="#3A3444" />
        <rect x={806} y={736} width={166} height={10} rx={5} fill="#3A3444" />
      </g>
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      {/* paper crown */}
      {crownO > 0 ? (
        <g transform={`translate(${x} ${470}) scale(${crown})`} opacity={crownO}>
          <path d="M -46 16 L -46 -10 L -27 -30 L -11 -8 L 0 -38 L 11 -8 L 27 -30 L 46 -10 L 46 16 Z" fill="#FFD24A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={-46} cy={-16} r={7} fill="#FFD24A" stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={-44} r={7} fill="#FFD24A" stroke={INK} strokeWidth={3} />
          <circle cx={46} cy={-16} r={7} fill="#FFD24A" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      <Tag x={300} y={225} t={t - 6} text="2:50 PM" />
      <Tag x={1420} y={235} t={t - 78} text="KING OF NORTHBRIDGE?" />
      <Glow x={1150} y={700} r={520} kind="warm" o={0.16} />
      <Dust t={t} seed={31} x0={400} y0={400} w={1200} h={420} n={16} o={0.26} />
    </g>
  );
};

// ---------- P3S4: "And that's when I saw Sam." ----------
export const P3S4: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(760, 872, 1.0, { yaw: 0.3, look: 0.2, headTilt: 2, armL: { a: 14, b: -10 }, armR: { a: 16, b: -10 } }) },
    { f: len * 0.55, p: { yaw: 0.45, look: 0.75, headTilt: 4, armR: { a: 26, b: -16 } } },
    { f: len, p: { yaw: 0.5, look: 0.85, headTilt: 8, tilt: -3, armL: { a: 22, b: -14 }, armR: { a: 30, b: -18 } } },
  ]);
  const samPose = { ...idle(SAM_POS.x, SAM_POS.y, SAM_POS.s, {
    yaw: -0.3, look: -0.2, headTilt: 6, expr: 'tired',
    armL: { a: 12, b: -10 }, armR: { a: 16, b: -12 },
  }), y: SAM_POS.y - Math.abs(Math.sin(t / 22)) * 2 };
  return (
    <g transform={camT(kf(t, [[0, 1030], [len, 1100]]), kf(t, [[0, 592], [len, 582]]), kf(t, [[0, 1.12], [len, 1.2]]))}>
      <Street t={t} />
      {/* the wagon already parked at the curb */}
      <Wagon x={WAGON.x} y={WAGON.y} s={WAGON.s} t={t} />
      <Hero look={SAM} pose={samPose} rimId="rimR" shadow={0.4} />
      <Hero look={LEO} pose={{ ...pose, ...faceAt(t, [[0, 'smug'], [52, 'shock'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Tag x={1450} y={640} t={t - 58} text="SAM?" />
      <Glow x={1500} y={760} r={380} kind="warm" o={0.14} />
      <Dust t={t} seed={41} x0={500} y0={420} w={1100} h={400} n={14} o={0.24} />
    </g>
  );
};

// ---------- P3S5: "He wasn't by the lockers." ----------
export const P3S5: React.FC<ShotProps> = ({ t, len }) => {
  // one locker door ajar on the left bank (bank: x0=-400, 9 doors, lw~139)
  const ajar = 15 + 3 * Math.sin(t / 26);
  return (
    <g transform={camT(kf(t, [[0, 985], [len, 1015]]), kf(t, [[0, 555], [len, 545]]), kf(t, [[0, 1.07], [len, 1.13]]))}>
      <Hall t={t} />
      {/* dark gap inside the open locker */}
      <rect x={162} y={120} width={128} height={532} fill="#241F30" opacity={0.85} />
      {/* the ajar door, hinged at its left edge */}
      <g transform={`translate(164 124) rotate(${ajar})`}>
        <rect x={0} y={0} width={124} height={524} fill="#4E6E8E" stroke={INK} strokeWidth={4} />
        <rect x={18} y={30} width={56} height={230} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
        {[0.4, 0.55, 0.7].map((f, j) => (
          <rect key={j} x={18} y={524 * f} width={56} height={5} fill={INK} opacity={0.45} />
        ))}
        <circle cx={106} cy={250} r={6} fill={INK} opacity={0.6} />
      </g>
      {/* a pencil still rolling where he last was */}
      <g transform={`translate(${640 + ((t * 1.4) % 60)} 962) rotate(${t * 5}) scale(0.8)`}>
        <Pencil x={0} y={0} s={1} rot={0} />
      </g>
      <FloatLabel x={960} y={310} t={t - 26} text="NOT HERE" color="#FFD9A0" size={58} />
      <IconTag x={1330} y={330} t={t - 44} icon={IC.frown} color="#C9A0F0" r={44} />
      <Dust t={t} seed={53} x0={400} y0={300} w={1100} h={500} n={18} o={0.28} />
    </g>
  );
};

// ---------- P3S6: "He was out by the curb," ----------
export const P3S6: React.FC<ShotProps> = ({ t, len }) => {
  const samPose = poseAt(t, [
    { f: 0, p: idle(SAM_POS.x, SAM_POS.y, SAM_POS.s, { yaw: 0.4, look: 0.3, headTilt: 8, expr: 'worried', armL: { a: 16, b: -10 }, armR: { a: 20, b: -12 } }) },
    { f: len * 0.6, p: { armR: { a: 58, b: -28 }, headTilt: 12, armL: { a: 34, b: -18 } } },
    { f: len, p: { armR: { a: 50, b: -24 }, headTilt: 10 } },
  ]);
  const leoPose = { ...idle(880, 872, 0.72, { yaw: 0.35, look: 0.6, expr: 'worried', headTilt: 6 }), y: 872 - Math.abs(Math.sin(t / 20)) * 2 };
  return (
    <g transform={camT(kf(t, [[0, 1050], [len, 1270]]), kf(t, [[0, 600], [len, 655]]), kf(t, [[0, 1.15], [len, 1.5]]))}>
      <Street t={t} />
      <Wagon x={WAGON.x} y={WAGON.y} s={WAGON.s} t={t} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.4} />
      <Hero look={SAM} pose={{ ...samPose, ...faceAt(t, [[0, 'worried'], [len * 0.7, 'neutral']]) }} rimId="rimR" shadow={0.4} />
      {/* the suitcase waiting on the asphalt */}
      <Suitcase x={CASE_GROUND.x} y={CASE_GROUND.y} s={CASE_GROUND.s} rot={-12 + Math.sin(t / 30) * 2} />
      <Glow x={1400} y={780} r={420} kind="warm" o={0.15} />
      <Dust t={t} seed={61} x0={700} y0={450} w={1000} h={420} n={14} o={0.24} />
    </g>
  );
};

// ---------- P3S7: "loading a beat-up blue suitcase into the trunk of his mom's station wagon." ----------
export const P3S7: React.FC<ShotProps> = ({ t, len }) => {
  // suitcase: ground -> arc over the rear -> into the open lid -> shrink/fade inside
  const lift = easeInOut(clamp((t - 16) / 34));       // 16..50 ground->above trunk
  const sink = easeIn(clamp((t - 50) / 20));          // 50..70 into the trunk
  const sx = lerp(CASE_GROUND.x, 1690, lift);
  const sy = lerp(CASE_GROUND.y, 852, lift) - Math.sin(lift * Math.PI) * 120 + lerp(0, 26, sink);
  const sRot = lerp(-12, -64, lift) + sink * -10;
  const sScale = lerp(CASE_GROUND.s, 0.5, sink);
  const sOp = clamp(1 - clamp((t - 62) / 9));
  const open = kf(t, [[0, 0], [8, 1], [72, 1], [92, 0.12]]);
  const pose = poseAt(t, [
    { f: 0, p: idle(SAM_POS.x, SAM_POS.y, 0.92, { yaw: 0.42, look: 0.35, headTilt: 6, expr: 'worried', armL: { a: 18, b: -12 }, armR: { a: 22, b: -14 } }) },
    { f: 18, p: { headTilt: 12, armR: { a: 46, b: -24 }, armL: { a: 36, b: -20 } } },
    { f: 52, p: { headTilt: 15, armR: { a: 78, b: -34 }, armL: { a: 40, b: -22 }, yaw: 0.5 } },
    { f: 74, p: { headTilt: 8, armR: { a: 30, b: -18 }, armL: { a: 20, b: -12 }, yaw: 0.35 } },
    { f: len, p: { headTilt: 5, expr: 'neutral' } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1230], [len, 1290]]), kf(t, [[0, 655], [len, 665]]), kf(t, [[0, 1.4], [len, 1.6]]))}>
      <Street t={t} />
      <Wagon x={WAGON.x} y={WAGON.y} s={WAGON.s} open={open} t={t} />
      <Hero look={SAM} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [len * 0.7, 'neutral']]) }} rimId="rimR" shadow={0.4} />
      {/* suitcase arcs up and into the trunk */}
      <g opacity={sOp}>
        <Suitcase x={sx} y={sy} s={sScale} rot={sRot} />
      </g>
      {lift > 0.15 && lift < 0.9 ? (
        <path d={`M ${sx - 60} ${sy + 40} q -30 30 -10 60`} fill="none" stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={0.4} />
      ) : null}
      <Glow x={1500} y={780} r={460} kind="warm" o={0.18} />
      <Dust t={t} seed={71} x0={900} y0={450} w={900} h={420} n={14} o={0.24} />
    </g>
  );
};

// ---------- P3S8: "My stomach dropped." ----------
export const P3S8: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(960, 885, 1.4, { yaw: 0.1, look: 0.2, headTilt: -4, armL: { a: 16, b: -12 }, armR: { a: 20, b: -14 } }) },
    { f: 16, p: { headTilt: -4 } },
    { f: 24, p: { tilt: -7, headTilt: 16, yaw: -0.15, look: -0.2, armL: { a: 4, b: -6 }, armR: { a: 6, b: -6 }, squash: -0.09 } },
    { f: len, p: { tilt: -4, headTilt: 12, squash: -0.03 } },
  ]);
  const jolt = t > 16 ? Math.exp(-(t - 16) / 8) : 0;
  const cx = 960 + Math.sin((t - 16) * 2.2) * 8 * jolt;
  const cy = kf(t, [[0, 612], [18, 628], [len, 622]]) + jolt * 5;
  // the stomach itself: a blue drop sliding down out of frame
  const dy = (t - 18) * 7;
  const dOp = clamp(1 - (t - 18) / 42);
  return (
    <g transform={camT(cx, cy, kf(t, [[0, 1.8], [len, 1.95]]))}>
      <Street t={t} />
      <rect x={-400} y={-400} width={2720} height={1900} fill="#0E0C1E" opacity={0.26 * clamp((t - 20) / 22)} />
      <Hero look={LEO} pose={{ ...pose, ...faceAt(t, [[0, 'smug'], [16, 'shock'], [36, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      {/* stomach-drop visual: droplet sliding down his chest */}
      {t > 18 ? (
        <g transform={`translate(1018 ${795 + dy}) scale(${1 + dy * 0.01})`} opacity={dOp * 0.95}>
          <path d="M 0 -16 C 9 -3 11 6 0 13 C -11 6 -9 -3 0 -16 Z" fill="#8FD3FF" stroke={INK} strokeWidth={4} />
          <circle cx={-3} cy={0} r={2.6} fill="#FFFFFF" opacity={0.8} />
        </g>
      ) : null}
      <FloatLabel x={960} y={400} t={t - 17} text="!" color="#FF9A8A" size={96} />
      <IconTag x={1130} y={470} t={t - 24} icon={IC.drop} color="#8FD3FF" r={40} />
      <Glow x={960} y={640} r={380} kind="cool" o={0.14} />
    </g>
  );
};

export const p3c1Shots: ShotMap = { P3S1, P3S2, P3S3, P3S4, P3S5, P3S6, P3S7, P3S8 };
