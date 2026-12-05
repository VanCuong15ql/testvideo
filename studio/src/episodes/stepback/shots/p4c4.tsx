import React from 'react';
import { ShotMap, ShotProps, joints } from '../../../engine';
import * as K from './common';

// Scene p4c4 — THE GOODBYE. 2:55 PM curbside send-off: Sam tosses his suitcase into the
// wagon, teases Leo gently, they share a quick hug, and the wagon pulls away while Leo
// chooses the day over the rewind. P4S26–P4S36. Street set, warm golden hour.
// Blocking: sidewalk feet line ~y885 (pose.y is hip height ~742 at s .95), wagon on the
// road at y1000, parked facing right and exits right. Say bubbles are screen-space
// siblings AFTER the camT group (engine convention), coords hand-computed per shot.

const { LEO, SAM, Street, Wagon, Suitcase, Paper, Tag, Say, Glow, Dust, camT, kf, clamp, lerp,
  easeIn, backOut, settle, poseAt, faceAt, idle, handWorld, INK } = K;

// ---------- blocking ----------
const CAR = { x: 1400, y: 1000, s: 1.05 };
const LEO_P = { x: 800, y: 742, s: 0.95 };
const SAM_P = { x: 1100, y: 745, s: 0.95 };
const FENDER = { x: 1490, y: 748 }; // Leo leans on the wagon's front-left fender

// mustard stain blob — drawn over the sleeve (after Hero) at the forearm midpoint
const Stain: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={17} ry={11} fill="#D9A441" stroke={INK} strokeWidth={3} />
    <ellipse cx={8} cy={5} rx={9} ry={6} fill="#B97F2E" />
    <circle cx={-9} cy={-5} r={4.5} fill="#B97F2E" />
    <path d="M 13 8 q 9 9 5 19" stroke="#B97F2E" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

// hand-stamped "0" — the massive quiz zero, slams in near Leo's head
const ZeroStamp: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const p = backOut(clamp((t - 44) / 10));
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(-10) scale(${p})`} opacity={clamp((t - 42) / 6)}>
      <circle r={88} fill="none" stroke="#D9534F" strokeWidth={11} />
      <circle r={73} fill="none" stroke="#D9534F" strokeWidth={3} opacity={0.5} />
      <text y={36} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={98} fontWeight={700} fill="#D9534F">0</text>
    </g>
  );
};

// exhaust/dust puff behind the wagon's tailpipe while it pulls away
const Exhaust: React.FC<{ t: number; wx: number }> = ({ t, wx }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const age = (t * 1.5 + i * 15) % 45;
      return (
        <circle key={i} cx={wx - 225 - age * 2.6 - i * 26} cy={985 - age * 1.8} r={13 + age * 0.55}
          fill="#CBB8A8" opacity={clamp(1 - age / 45) * 0.38} />
      );
    })}
  </g>
);

// P4S26: "At 2.55pm," — wide of the curb: Leo + Sam waiting, wagon parked, clock tag
export const P4S26: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1000], [len, 972]]), kf(t, [[0, 580], [len, 588]]), kf(t, [[0, 1.1], [len, 1.14]]))}>
    <Street t={t} />
    <Glow x={330} y={230} r={540} kind="warm" o={0.30 + 0.05 * Math.sin(t / 25)} />
    <Wagon x={CAR.x} y={CAR.y} s={CAR.s} open={0} blink={1} t={t} />
    <K.Hero look={LEO} pose={idle(LEO_P.x, LEO_P.y, LEO_P.s, { yaw: 0.35, look: 0.3, armL: { a: 12, b: -8 }, armR: { a: 15, b: -10 }, ...faceAt(t, [[0, 'tired'], [len, 'neutral']]) })} rimId="rimR" shadow={0.45} />
    <K.Hero look={SAM} pose={idle(SAM_P.x, SAM_P.y, SAM_P.s, { yaw: -0.4, look: -0.5, armL: { a: 16, b: -12 }, ...faceAt(t, [[0, 'neutral'], [len, 'worried']]) })} rimId="rimR" shadow={0.45} />
    <Dust t={t} seed={7} x0={500} y0={700} w={900} h={190} n={26} o={0.35} />
    <Tag x={960} y={205} t={t - 10} text="2:55 PM" />
  </g>
);

// P4S27: "I stood by the curb with Sam. No applause," — quiet two-shot, suitcase at Sam's feet
export const P4S27: React.FC<ShotProps> = ({ t, len }) => {
  const leoP = poseAt(t, [
    { f: 0, p: idle(LEO_P.x, LEO_P.y, LEO_P.s, { yaw: 0.42, look: 0.35, armL: { a: 12, b: -8 }, armR: { a: 14, b: -10 } }) },
    { f: len * 0.5, p: { headTilt: 5, look: 0.45, armR: { a: 18, b: -12 } } },
    { f: len, p: { headTilt: 2 } },
  ]);
  const samP = poseAt(t, [
    { f: 0, p: idle(SAM_P.x, SAM_P.y, SAM_P.s, { yaw: -0.45, look: -0.5, armL: { a: 16, b: -12 } }) },
    { f: len * 0.55, p: { yaw: -0.62, look: -0.68, armR: { a: 32, b: -26 }, headTilt: -4 } },
    { f: len, p: { headTilt: -1 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1005], [len, 985]]), kf(t, [[0, 595], [len, 602]]), kf(t, [[0, 1.16], [len, 1.22]]))}>
      <Street t={t} />
      <Glow x={330} y={230} r={540} kind="warm" o={0.28} />
      <Wagon x={CAR.x} y={CAR.y} s={CAR.s} open={0} blink={1} t={t} />
      <K.Hero look={LEO} pose={{ ...leoP, ...faceAt(t, [[0, 'worried'], [len * 0.4, 'tired'], [len, 'neutral']]) }} rimId="rimR" shadow={0.45} />
      <K.Hero look={SAM} pose={{ ...samP, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }} rimId="rimR" shadow={0.45} />
      {/* Sam's suitcase waiting at his feet — he lifts it next shot */}
      <Suitcase x={1170} y={892} s={0.8} rot={-4} />
      <Dust t={t} seed={11} x0={700} y0={720} w={800} h={160} n={22} o={0.3} />
    </g>
  );
};

// P4S28: "a massive zero on my history quiz, and a mustard stain on my sleeve." — tight insert
export const P4S28: React.FC<ShotProps> = ({ t, len }) => {
  const leoP = poseAt(t, [
    { f: 0, p: idle(LEO_P.x, LEO_P.y, LEO_P.s, { yaw: 0.5, look: 0.4, armR: { a: 58, b: -38 }, armL: { a: 10, b: -8 }, headTilt: -4 }) },
    { f: len * 0.6, p: { armR: { a: 63, b: -33 }, headTilt: -7, look: 0.5 } },
    { f: len, p: { armR: { a: 60, b: -36 }, headTilt: -3 } },
  ]);
  const hw = handWorld(leoP, 'R');
  const j = joints(leoP);
  const mx = leoP.x + j.armR.mid.x * leoP.scale;
  const my = leoP.y + j.armR.mid.y * leoP.scale;
  const samP = poseAt(t, [
    { f: 0, p: idle(1160, 752, 0.92, { yaw: -0.7, look: -0.8, armL: { a: 14, b: -10 } }) },
    { f: len * 0.6, p: { yaw: -0.8, look: -0.9, headTilt: 5 } },
    { f: len, p: { headTilt: 2 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 810], [len, 800]]), kf(t, [[0, 590], [len, 585]]), kf(t, [[0, 1.46], [len, 1.52]]))}>
      <Street t={t} />
      <Glow x={330} y={230} r={540} kind="warm" o={0.26} />
      <K.Hero look={SAM} pose={{ ...samP, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.45} />
      <K.Hero look={LEO} pose={{ ...leoP, ...faceAt(t, [[0, 'tired'], [len * 0.5, 'tired'], [len, 'neutral']]) }} rimId="rimR" shadow={0.45} />
      {/* quiz paper in his raised hand, stamped 0 */}
      <Paper x={hw.x + 8} y={hw.y - 26} w={180} rot={-12 + Math.sin(t / 18) * 2} grade="0" fill={1} />
      {/* mustard stain on the forearm sleeve */}
      <Stain x={mx + 10} y={my - 12} s={0.95} rot={-18} />
      <ZeroStamp t={t} x={1010} y={545} />
      <Dust t={t} seed={23} x0={600} y0={740} w={700} h={140} n={18} o={0.28} />
    </g>
  );
};

// P4S29: "Sam tossed his blue suitcase into the trunk and looked at me." — arc into the wagon
export const P4S29: React.FC<ShotProps> = ({ t, len }) => {
  const leoP = poseAt(t, [
    { f: 0, p: idle(LEO_P.x, LEO_P.y, LEO_P.s, { yaw: 0.55, look: 0.6, ...faceAt(t, [[0, 'neutral'], [len, 'happy']]) }) },
    { f: len * 0.6, p: { look: 0.45, headTilt: 3 } },
    { f: len, p: { look: 0.4 } },
  ]);
  const samP = poseAt(t, [
    { f: 0, p: idle(SAM_P.x, SAM_P.y, SAM_P.s, { yaw: 0.35, look: 0.4, armR: { a: 12, b: -8 } }) },
    { f: 16, p: { armR: { a: 18, b: -12 } } },
    { f: 30, p: { armR: { a: 88, b: -46 }, yaw: 0.5, look: 0.5, headTilt: -6 } },
    { f: 58, p: { armR: { a: 30, b: -20 }, yaw: -0.85, look: -0.75, headTilt: 2 } },
    { f: len, p: { yaw: -0.9, look: -0.8 } },
  ]);
  // suitcase: lift off Sam's hand, parabola to the open trunk, then sink inside
  const p = clamp((t - 14) / 44);
  const land = clamp((t - 58) / 18);
  const sx = lerp(1145, 1545, p);
  const sy = lerp(795, 878, p) - Math.sin(p * Math.PI) * 170;
  const sVis = p <= 0 ? 0 : 1 - land;
  const sScale = 0.82 * (1 - land * 0.35);
  return (
    <g transform={camT(kf(t, [[0, 1040], [len, 1025]]), kf(t, [[0, 592], [len, 600]]), kf(t, [[0, 1.14], [len, 1.18]]))}>
      <Street t={t} />
      <Glow x={330} y={230} r={540} kind="warm" o={0.3} />
      <Wagon x={CAR.x} y={CAR.y} s={CAR.s} open={clamp((t - 34) / 12)} blink={1} t={t} />
      <K.Hero look={LEO} pose={leoP} rimId="rimR" shadow={0.45} />
      <K.Hero look={SAM} pose={{ ...samP, ...faceAt(t, [[0, 'neutral'], [30, 'neutral'], [len, 'neutral']]) }} rimId="rimR" shadow={0.45} />
      {sVis > 0 ? (
        <g opacity={sVis}>
          <Suitcase x={sx} y={sy + land * 46} s={sScale} rot={lerp(-14, 24, p) + land * 10} />
        </g>
      ) : null}
      <Dust t={t} seed={31} x0={900} y0={740} w={800} h={150} n={20} o={0.3} />
    </g>
  );
};

// P4S30: "'He really tanked that speech, man.'" — Sam's gentle tease, Say bubble
export const P4S30: React.FC<ShotProps> = ({ t, len }) => {
  const leoP = poseAt(t, [
    { f: 0, p: idle(LEO_P.x, LEO_P.y, LEO_P.s, { yaw: 0.5, look: 0.55, armL: { a: 12, b: -8 } }) },
    { f: len, p: { look: 0.4, headTilt: 4 } },
  ]);
  const samP = poseAt(t, [
    { f: 0, p: idle(SAM_P.x, SAM_P.y, SAM_P.s, { yaw: -0.55, look: -0.6, armR: { a: 14, b: -10 } }) },
    { f: 8, p: { armR: { a: 52, b: -34 }, yaw: -0.7, look: -0.7, headTilt: -5 } },
    { f: len, p: { armR: { a: 46, b: -30 }, headTilt: -2 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1000], [len, 990]]), kf(t, [[0, 588], [len, 594]]), kf(t, [[0, 1.16], [len, 1.2]]))}>
        <Street t={t} />
        <Glow x={330} y={230} r={540} kind="warm" o={0.3} />
        <Wagon x={CAR.x} y={CAR.y} s={CAR.s} open={1} blink={1} t={t} />
        <K.Hero look={LEO} pose={{ ...leoP, ...faceAt(t, [[0, 'worried'], [len, 'tired']]) }} rimId="rimR" shadow={0.45} />
        <K.Hero look={SAM} pose={{ ...samP, ...faceAt(t, [[0, 'neutral'], [6, 'smug'], [len, 'smug']]) }} rimId="rimR" shadow={0.45} />
        <Dust t={t} seed={37} x0={800} y0={730} w={700} h={150} n={18} o={0.28} />
      </g>
      <Say x={1330} y={290} tx={1090} ty={452} text="He really tanked that speech, man." at={4} until={len - 4} t={t} fs={42} maxW={580} />
    </>
  );
};

// P4S31: "'Yeah.' I smiled," — tight on Leo: the genuine, unbothered smile
export const P4S31: React.FC<ShotProps> = ({ t, len }) => {
  const leoP = poseAt(t, [
    { f: 0, p: idle(LEO_P.x, LEO_P.y, LEO_P.s, { yaw: 0.45, look: 0.4, armL: { a: 12, b: -8 }, armR: { a: 16, b: -12 }, headTilt: -3 }) },
    { f: 14, p: { headTilt: 6, look: 0.35, armR: { a: 20, b: -14 } } },
    { f: len, p: { headTilt: 3, look: 0.3 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 830], [len, 815]]), kf(t, [[0, 596], [len, 588]]), kf(t, [[0, 1.42], [len, 1.48]]))}>
      <Street t={t} />
      <Glow x={330} y={230} r={540} kind="warm" o={0.34} />
      <K.Hero look={LEO} pose={{ ...leoP, ...faceAt(t, [[0, 'worried'], [14, 'happy'], [len, 'happy']]) }} rimId="rimR" shadow={0.45} />
      <Wagon x={CAR.x} y={CAR.y} s={CAR.s} open={1} blink={1} t={t} />
      <Dust t={t} seed={41} x0={700} y0={730} w={600} h={130} n={16} o={0.26} />
    </g>
  );
};

// P4S32: "leaning against the fender." — Leo props himself on the wagon's front fender
export const P4S32: React.FC<ShotProps> = ({ t, len }) => {
  const leoP = poseAt(t, [
    { f: 0, p: idle(FENDER.x, FENDER.y, LEO_P.s, { yaw: 0.6, look: 0.45, tilt: 4, armR: { a: 70, b: -14 }, armL: { a: 14, b: -10 } }) },
    { f: len * 0.6, p: { tilt: 8, armR: { a: 80, b: -10 }, look: 0.3 } },
    { f: len, p: { tilt: 7, armR: { a: 78, b: -12 }, look: 0.35 } },
  ]);
  leoP.y += settle(t, 5, 1.2, 10);
  leoP.tilt += settle(t, 1.5, 1.2, 10);
  return (
    <g transform={camT(kf(t, [[0, 1100], [len, 1090]]), kf(t, [[0, 600], [len, 594]]), kf(t, [[0, 1.18], [len, 1.22]]))}>
      <Street t={t} />
      <Glow x={330} y={230} r={540} kind="warm" o={0.32} />
      <Wagon x={CAR.x} y={CAR.y} s={CAR.s} open={1} blink={1} t={t} />
      <K.Hero look={LEO} pose={{ ...leoP, ...faceAt(t, [[0, 'happy'], [len, 'happy']]) }} rimId="rimR" shadow={0.45} />
      {/* contact shadow where he leans on the fender */}
      <ellipse cx={1580} cy={948} rx={60} ry={10} fill={INK} opacity={0.18} />
      <Dust t={t} seed={47} x0={1250} y0={760} w={500} h={130} n={14} o={0.26} />
    </g>
  );
};

// P4S33: "'Best day I've had all year.'" — the sincere peak, Leo still leaning on the fender
export const P4S33: React.FC<ShotProps> = ({ t, len }) => {
  const leoP = poseAt(t, [
    { f: 0, p: idle(FENDER.x, FENDER.y, LEO_P.s, { yaw: 0.55, look: 0.4, tilt: 6, armR: { a: 76, b: -12 }, armL: { a: 14, b: -10 }, headTilt: 0 }) },
    { f: len * 0.5, p: { headTilt: 5, look: 0.3, armR: { a: 82, b: -10 } } },
    { f: len, p: { headTilt: 2, look: 0.35 } },
  ]);
  leoP.y += settle(t, 4, 1.1, 12);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1150], [len, 1135]]), kf(t, [[0, 615], [len, 622]]), kf(t, [[0, 1.26], [len, 1.3]]))}>
        <Street t={t} />
        <Glow x={300} y={220} r={620} kind="warm" o={0.4 + 0.05 * Math.sin(t / 30)} />
        <Wagon x={CAR.x} y={CAR.y} s={CAR.s} open={1} blink={1} t={t} />
        <K.Hero look={LEO} pose={{ ...leoP, ...faceAt(t, [[0, 'happy'], [len, 'happy']]) }} rimId="rimR" shadow={0.45} />
        <Dust t={t} seed={53} x0={1200} y0={750} w={550} h={130} n={14} o={0.26} />
      </g>
      <Say x={1150} y={320} tx={1380} ty={410} text="Best day I've had all year." at={6} until={len - 4} t={t} fs={44} maxW={660} />
    </>
  );
};

// P4S34: "Sam laughed a real loud laugh and pulled me into a quick hug before getting into the car."
// phases: laugh 0-56 / hug 60-118 / climb into wagon 120-end (wagon drawn last so it swallows him)
export const P4S34: React.FC<ShotProps> = ({ t, len }) => {
  const leoP = poseAt(t, [
    { f: 0, p: idle(LEO_P.x, LEO_P.y, LEO_P.s, { yaw: 0.45, look: 0.5, armL: { a: 12, b: -8 } }) },
    { f: 58, p: { look: 0.35 } },
    { f: 66, p: { yaw: 0.15, look: 0.1, armR: { a: 58, b: -32 }, headTilt: 4 } },
    { f: 110, p: { yaw: 0.1, look: 0.15, armR: { a: 62, b: -30 }, headTilt: 6 } },
    { f: 124, p: { yaw: 0.4, look: 0.5, armR: { a: 20, b: -14 }, headTilt: 2 } },
    { f: len, p: { yaw: 0.5, look: 0.6 } },
  ]);
  const samP = poseAt(t, [
    { f: 0, p: idle(SAM_P.x, SAM_P.y, SAM_P.s, { yaw: -0.2, look: -0.3, armL: { a: 14, b: -10 }, armR: { a: 18, b: -12 } }) },
    { f: 55, p: { yaw: -0.3, look: -0.4 } },
    { f: 66, p: { x: 872, yaw: -0.5, look: -0.35, armL: { a: 55, b: -30 }, armR: { a: 55, b: -30 }, headTilt: 4 } },
    { f: 108, p: { x: 866, armL: { a: 62, b: -34 }, armR: { a: 62, b: -34 }, headTilt: 7, look: -0.3 } },
    { f: 120, p: { x: 870, yaw: 0.2, look: 0.2, armL: { a: 22, b: -16 }, armR: { a: 22, b: -16 }, headTilt: 0 } },
    { f: 142, p: { x: 1260, yaw: 0.55, look: 0.4, armL: { a: 26, b: -18 }, armR: { a: 26, b: -18 }, legL: { a: 26, b: -14 }, legR: { a: -22, b: -10 } } },
    { f: 158, p: { x: 1340, yaw: 0.6, look: 0.3, legL: { a: 0, b: 0 }, legR: { a: 0, b: 0 } } },
    { f: len, p: { x: 1360, yaw: 0.6 } },
  ]);
  // loud laugh: head + body bob until the hug starts
  if (t < 58) {
    const bob = Math.sin(t * 0.6);
    samP.headTilt += bob * 8;
    samP.y += Math.abs(bob) * 5;
    samP.armL = { a: 30 + bob * 10, b: -20 };
    samP.armR = { a: 30 - bob * 10, b: -20 };
  }
  // walking to the car: swing the legs between the hug and the door
  if (t > 120 && t < 156) {
    const ph = (t - 120) * 0.4;
    const s = Math.sin(ph);
    samP.legL = { a: 26 * s, b: -Math.max(0, 30 * Math.sin(ph + 1.1)) };
    samP.legR = { a: -26 * s, b: -Math.max(0, 30 * Math.sin(ph + 1.1 + Math.PI)) };
    samP.armL = { a: 24 * s, b: 10 + 10 * Math.abs(s) };
    samP.armR = { a: 24 * s, b: 10 + 10 * Math.abs(s) };
  }
  const gone = clamp((t - 158) / 24); // swallowed by the wagon (drawn after him)
  return (
    <g transform={camT(kf(t, [[0, 1040], [len, 1005]]), kf(t, [[0, 590], [len, 598]]), kf(t, [[0, 1.12], [len, 1.15]]))}>
      <Street t={t} />
      <Glow x={330} y={230} r={540} kind="warm" o={0.34} />
      <K.Hero look={LEO} pose={{ ...leoP, ...faceAt(t, [[0, 'neutral'], [6, 'happy'], [len, 'happy']]) }} rimId="rimR" shadow={0.45} />
      <g opacity={1 - gone}>
        <K.Hero look={SAM} pose={{ ...samP, ...faceAt(t, [[0, 'neutral'], [8, 'happy'], [len, 'happy']]) }} rimId="rimR" shadow={0.45} />
      </g>
      {/* wagon drawn last: Sam slides behind it as he climbs in */}
      <Wagon x={CAR.x} y={CAR.y} s={CAR.s} open={1} blink={1} t={t} />
      <Dust t={t} seed={59} x0={900} y0={740} w={800} h={150} n={20} o={0.3} />
    </g>
  );
};

// P4S35: "As the station wagon pulled away," — wheels spin, exhaust, Leo watches it go
export const P4S35: React.FC<ShotProps> = ({ t, len }) => {
  const wx = kf(t, [[0, CAR.x], [len, 2340]], easeIn);
  const leoP = poseAt(t, [
    { f: 0, p: idle(LEO_P.x, LEO_P.y, LEO_P.s, { yaw: 0.55, look: 0.7, armL: { a: 12, b: -8 }, armR: { a: 15, b: -10 } }) },
    { f: len * 0.5, p: { look: 0.8, yaw: 0.6 } },
    { f: len, p: { look: 0.85, headTilt: 3 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 1030]]), kf(t, [[0, 578], [len, 584]]), kf(t, [[0, 1.08], [len, 1.12]]))}>
      <Street t={t} />
      <Glow x={300} y={220} r={620} kind="warm" o={0.36} />
      <K.Hero look={LEO} pose={{ ...leoP, ...faceAt(t, [[0, 'neutral'], [10, 'happy'], [len, 'happy']]) }} rimId="rimR" shadow={0.45} />
      <Wagon x={wx} y={CAR.y} s={CAR.s} open={0} blink={1} t={t * 9} />
      <Exhaust t={t} wx={wx} />
      <Dust t={t} seed={61} x0={600} y0={760} w={700} h={140} n={18} o={0.3} />
    </g>
  );
};

// P4S36: "I stood at the edge of the sidewalk," — Leo alone, tiny wagon shrinking down the road
export const P4S36: React.FC<ShotProps> = ({ t, len }) => {
  const ws = kf(t, [[0, 0.55], [len, 0.4]]);
  const wx = kf(t, [[0, 1720], [len, 2080]], easeIn);
  const wy = kf(t, [[0, 968], [len, 940]]);
  const leoP = poseAt(t, [
    { f: 0, p: idle(660, LEO_P.y, LEO_P.s, { yaw: 0.6, look: 0.85, armL: { a: 12, b: -8 }, armR: { a: 16, b: -10 } }) },
    { f: len * 0.5, p: { look: 0.9, headTilt: 3 } },
    { f: len, p: { headTilt: 1, yaw: 0.55 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 970]]), kf(t, [[0, 588], [len, 582]]), kf(t, [[0, 1.12], [len, 1.16]]))}>
      <Street t={t} />
      <Glow x={280} y={210} r={640} kind="warm" o={0.38 + 0.05 * Math.sin(t / 32)} />
      {/* receding wagon: smaller, higher, hazier */}
      <g opacity={0.9}>
        <Wagon x={wx} y={wy} s={CAR.s * ws} open={0} blink={1} t={t * 7} />
      </g>
      <Exhaust t={t * 0.7} wx={wx - 60} />
      <K.Hero look={LEO} pose={{ ...leoP, ...faceAt(t, [[0, 'neutral'], [12, 'happy'], [len, 'happy']]) }} rimId="rimR" shadow={0.45} />
      <Dust t={t} seed={67} x0={450} y0={740} w={600} h={140} n={16} o={0.28} />
      <Tag x={960} y={200} t={t - 8} text="2:57 PM" />
    </g>
  );
};

export const p4c4Shots: ShotMap = {
  P4S26, P4S27, P4S28, P4S29, P4S30, P4S31, P4S32, P4S33, P4S34, P4S35, P4S36,
};
