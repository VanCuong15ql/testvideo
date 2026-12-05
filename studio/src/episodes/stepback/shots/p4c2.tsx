import React from 'react';
import { ShotMap, ShotProps, PaperStack } from '../../../engine';
import * as K from './common';

// Scene p4c2 — the relaxed rerun, part 1: locker pep talk (arm over shoulders, joke about bombing
// the speech), the deliberate failed-quiz hand-in, then lunch on the bleachers with fries and Sam's
// new-city worry. P4S10–P4S17. Sets: Hall -> Cls (quiz flashback) -> Bleachers.

const {
  LEO, SAM, TEACHER, Hall, Cls, Bleachers,
  Fries, NoteCards, Paper, Tag, Say, IconTag, IC, Hero,
  idle, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt,
} = K;

// ---------- hall blocking (locker pep talk) ----------
const LEO_H = { x: 740, y: 878, s: 1.0 };
const SAM_H = { x: 990, y: 870, s: 0.95 };
// close grapple pair for S11/S12
const LEO_G = { x: 780, y: 882, s: 1.0 };
const SAM_G = { x: 965, y: 874, s: 0.95 };

// ---------- bleacher blocking (seated on the front tier, feet dangling over the field) ----------
const BLE = { y: 872 };
const LEO_B = { x: 650, y: BLE.y, s: 0.98 };
const SAM_B = { x: 1015, y: BLE.y, s: 0.95 };
const FRIES = { x: 835, y: 968 };

const SEAT_LEGS = { a: 78, b: -80 };
const SEAT_LEGS2 = { a: 86, b: -84 };

// P4S10: "'What about Maya?' Forget the quiz," — Sam protests at the locker, Leo waves it off
export const P4S10: React.FC<ShotProps> = ({ t, len }) => {
  const sam = poseAt(t, [
    { f: 0, p: idle(SAM_H.x, SAM_H.y, SAM_H.s, { facing: -1, yaw: -0.45, look: -0.5, ...faceAt(t, [[0, 'worried'], [len * 0.6, 'neutral']]), armL: { a: 46, b: -30 }, armR: { a: 14, b: -10 }, headTilt: 6 }) },
    { f: len * 0.55, p: { armL: { a: 20, b: -16 }, headTilt: 2, yaw: -0.3 } },
    { f: len, p: { yaw: -0.25 } },
  ]);
  const leo = poseAt(t, [
    { f: 0, p: idle(LEO_H.x, LEO_H.y, LEO_H.s, { facing: 1, yaw: 0.4, look: 0.5, ...faceAt(t, [[0, 'smug'], [len * 0.68, 'happy']]), armR: { a: 16, b: -12 }, headTilt: -4 }) },
    { f: len * 0.6, p: { armR: { a: 34, b: -24 }, headTilt: 0 } }, // dismissive wave
    { f: len, p: { armR: { a: 26, b: -18 }, headTilt: -3 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 965]]), kf(t, [[0, 552], [len, 560]]), kf(t, [[0, 1.08], [len, 1.12]]))}>
      <Hall t={t} />
      <K.Hero look={SAM} pose={sam} rimId="rimR" shadow={0.5} />
      <K.Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      {/* bubbles live in shot space here (zoom ~1.1 keeps them near screen size) */}
      <Say x={1060} y={545} tx={985} ty={648} text="What about Maya?" at={8} until={46} t={t} />
      <Say x={680} y={540} tx={742} ty={642} text="Forget the quiz." at={54} until={80} t={t} />
    </g>
  );
};

// P4S11: "I said, slinging an arm over his shoulders." — Leo hooks an arm around Sam, friendly grapple
export const P4S11: React.FC<ShotProps> = ({ t, len }) => {
  const grapple = easeOut(clamp((t - 8) / 18));
  const leo = poseAt(t, [
    { f: 0, p: idle(LEO_G.x, LEO_G.y, LEO_G.s, { facing: 1, yaw: 0.3, look: 0.6, ...faceAt(t, [[0, 'neutral'], [12, 'happy']]), armR: { a: 12, b: -10 }, headTilt: -4 }) },
    { f: 30, p: { armR: { a: lerp(12, 132, grapple), b: lerp(-10, -38, grapple) }, yaw: 0.45, headTilt: -8 } },
    { f: len, p: { armR: { a: 128, b: -34 }, headTilt: -6, yaw: 0.4 } },
  ]);
  const sam = poseAt(t, [
    { f: 0, p: idle(SAM_G.x, SAM_G.y, SAM_G.s, { facing: -1, yaw: -0.5, look: -0.6, ...faceAt(t, [[0, 'neutral'], [16, 'happy']]), armL: { a: 14, b: -10 }, headTilt: 4 }) },
    { f: 26, p: { yaw: -0.62, headTilt: 8, y: SAM_G.y - 7 } },
    { f: len, p: { y: SAM_G.y - 3, headTilt: 5 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 885], [len, 870]]), kf(t, [[0, 568], [len, 575]]), kf(t, [[0, 1.14], [len, 1.18]]))}>
      <Hall t={t} />
      <K.Hero look={SAM} pose={sam} rimId="rimR" shadow={0.5} />
      <K.Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      {/* friendly-grapple sparkle once the arm lands */}
      <IconTag x={880} y={600} t={t - 34} icon={IC.spark} color="#FFD98A" r={44} />
    </g>
  );
};

// P4S12: "'And I can bomb a speech in front of Maya anytime.'" — Leo jokes, Sam loses it laughing
export const P4S12: React.FC<ShotProps> = ({ t, len }) => {
  const wave = Math.sin(clamp((t - 26) / 40) * Math.PI);
  const leo = poseAt(t, [
    { f: 0, p: idle(LEO_G.x, LEO_G.y - 4, LEO_G.s, { facing: 1, yaw: 0.35, look: 0.6, ...faceAt(t, [[0, 'smug'], [len * 0.7, 'happy']]), armR: { a: 40, b: -30 }, armL: { a: 20, b: -14 }, headTilt: -6 }) },
    { f: len * 0.5, p: { armR: { a: 55 + 18 * wave, b: -45 }, headTilt: -10 } },
    { f: len, p: { armR: { a: 48, b: -36 }, headTilt: -7 } },
  ]);
  const laugh = clamp((t - 20) / 12);
  const sam = poseAt(t, [
    { f: 0, p: idle(SAM_G.x, SAM_G.y, SAM_G.s, { facing: -1, yaw: -0.55, look: -0.6, ...faceAt(t, [[0, 'happy'], [len * 0.4, 'happy']]), armL: { a: 30, b: -20 }, headTilt: 6 }) },
    { f: len * 0.5, p: { headTilt: -12 - 6 * laugh, y: SAM_G.y - 10 * laugh, armL: { a: 60, b: -40 } } },
    { f: len, p: { headTilt: -8, y: SAM_G.y - 5 } },
  ]);
  // Sam's laugh bounce after the punchline lands
  const bounce = t > 55 ? Math.abs(Math.sin((t - 55) * 0.5)) * 5 : 0;
  return (
    <g transform={camT(kf(t, [[0, 880], [len, 895]]), kf(t, [[0, 565], [len, 555]]), kf(t, [[0, 1.14], [len, 1.2]]))}>
      <Hall t={t} />
      <K.Hero look={SAM} pose={{ ...sam, y: sam.y - bounce }} rimId="rimR" shadow={0.5} />
      <K.Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <Say x={770} y={505} tx={788} ty={640} text="I can bomb a speech in front of Maya anytime." at={16} until={79} t={t} fs={40} maxW={560} />
      <IconTag x={1090} y={560} t={t - 60} icon={IC.spark} color="#FFD98A" r={40} />
    </g>
  );
};

// ---------- quiz flashback blocking (Cls) ----------
const LEO_C = { x: 660, y: 866, s: 1.0 };
const TEACH_C = { x: 1300, y: 878, s: 1.05 };
const QUIZ_FROM = { x: 730, y: 770 };
const QUIZ_TO = { x: 1230, y: 792 };

// P4S13: "Come on. I failed Mr. Davis's quiz," — Leo palms his quiz sheet onto the teacher's pile
export const P4S13: React.FC<ShotProps> = ({ t, len }) => {
  const hand = easeInOut(clamp((t - 26) / 32)); // paper leaves Leo's hand ~t26, lands ~t58
  const px = lerp(QUIZ_FROM.x, QUIZ_TO.x, hand);
  const py = lerp(QUIZ_FROM.y, QUIZ_TO.y, hand) - Math.sin(hand * Math.PI) * 60;
  const prot = lerp(-14, 4, hand);
  const leo = poseAt(t, [
    { f: 0, p: idle(LEO_C.x, LEO_C.y, LEO_C.s, { facing: 1, yaw: 0.35, look: 0.7, ...faceAt(t, [[0, 'smug'], [30, 'neutral']]), armR: { a: 55, b: -35 }, armL: { a: 30, b: -20 }, headTilt: -5 }) },
    { f: 60, p: { armR: { a: 20, b: -14 }, yaw: 0.55, headTilt: -8 } }, // shoves it off, starts to go
    { f: len, p: { yaw: 0.8, headTilt: -10 } },
  ]);
  const teach = poseAt(t, [
    { f: 0, p: idle(TEACH_C.x, TEACH_C.y, TEACH_C.s, { facing: -1, yaw: -0.3, look: -0.5, ...faceAt(t, [[0, 'neutral']]), armL: { a: 12, b: -10 }, armR: { a: 20, b: -14 } }) },
    { f: 50, p: { armL: { a: 55, b: -30 } } }, // reaches out to take it
    { f: 70, p: { armL: { a: 14, b: -10 }, expr: 'neutral' } },
    { f: len, p: {} },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 975]]), kf(t, [[0, 560], [len, 552]]), kf(t, [[0, 1.1], [len, 1.15]]))}>
      <Cls t={t} />
      <K.Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <K.Hero look={TEACHER} pose={teach} rimId="rimR" shadow={0.5} />
      {/* the quiz sheet: blank while it's Leo's, fills with the red F as it lands */}
      <g transform={`translate(${px} ${py})`}>
        <Paper x={0} y={0} w={170} rot={prot} done fill={clamp((t - 56) / 22)} grade="F" />
      </g>
      <PaperStack x={1295} y={880} n={4} w={150} />
      <Say x={640} y={520} tx={700} ty={648} text="Come on." at={14} until={36} t={t} fs={42} />
    </g>
  );
};

// P4S14: "on purpose, just to hand it in fast." — the F lands on the pile, Leo is already gone
export const P4S14: React.FC<ShotProps> = ({ t, len }) => {
  const gone = easeIn(clamp((t - 4) / 52)); // Leo bolts right
  const leoX = lerp(780, 1520, gone);
  const bob = Math.abs(Math.sin(t * 0.45)) * 6 * (1 - gone * 0.3);
  const leo = {
    ...idle(leoX, LEO_C.y - bob, LEO_C.s, {
      facing: 1, yaw: 0.5, look: -0.4, ...faceAt(t, [[0, 'happy'], [len * 0.6, 'smug']]),
      armL: { a: 38, b: -26 }, armR: { a: 30, b: -20 }, headTilt: -6,
    }),
    legL: { a: -30, b: 10 }, legR: { a: 34, b: -8 }, // mid-stride
  };
  const teach = poseAt(t, [
    { f: 0, p: idle(TEACH_C.x, TEACH_C.y, TEACH_C.s, { facing: -1, yaw: -0.3, look: -0.5, ...faceAt(t, [[0, 'neutral'], [30, 'tired']]), armL: { a: 50, b: -26 }, armR: { a: 16, b: -10 } }) },
    { f: 30, p: { armL: { a: 12, b: -8 }, headTilt: 8 } }, // drops it on the pile, doesn't look up
    { f: len, p: { armR: { a: 26, b: -18 }, headTilt: 10 } }, // back to grading
  ]);
  const drop = clamp((t - 8) / 10);
  return (
    <g transform={camT(kf(t, [[0, 965], [len, 1000]]), kf(t, [[0, 555], [len, 548]]), kf(t, [[0, 1.12], [len, 1.18]]))}>
      <Cls t={t} />
      <K.Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <K.Hero look={TEACHER} pose={teach} rimId="rimR" shadow={0.5} />
      {/* the graded quiz flutters down onto the stack */}
      <g transform={`translate(${lerp(1200, 1280, drop)} ${lerp(770, 850, easeIn(drop))}) rotate(${lerp(10, -4, drop)})`} opacity={clamp(1 - Math.max(0, t - 40) / 30)}>
        <Paper x={0} y={0} w={160} rot={0} done fill={1} grade="F" />
      </g>
      <PaperStack x={1295} y={880} n={5} w={150} />
      <Tag x={1400} y={330} t={t - 30} text="ON PURPOSE." mark="check" markT={6} />
    </g>
  );
};

// ---------- bleachers ----------
// seated: hips on the front tier, thighs forward, shins dropped — profile, facing the field (left)
const leoSeat = (extra: Partial<K.Pose> = {}): K.Pose => idle(LEO_B.x, LEO_B.y, LEO_B.s, {
  facing: -1, yaw: -0.25, look: -0.3, ...extra,
});
const samSeat = (extra: Partial<K.Pose> = {}): K.Pose => idle(SAM_B.x, SAM_B.y, SAM_B.s, {
  facing: -1, yaw: -0.2, look: -0.4, ...extra,
});

// P4S15: "At lunch, I didn't touch a single note card." — Leo alone, cards in pocket, big X
export const P4S15: React.FC<ShotProps> = ({ t, len }) => {
  const relax = easeOut(clamp(t / 20));
  const leo = poseAt(t, [
    { f: 0, p: leoSeat({ ...faceAt(t, [[0, 'happy'], [len * 0.5, 'smug']]), armL: { a: SEAT_LEGS.a, b: SEAT_LEGS.b }, armR: { a: 24, b: -18 }, legL: SEAT_LEGS, legR: SEAT_LEGS2, headTilt: -4 }) },
    { f: len * 0.5, p: { armR: { a: 34, b: -24 }, headTilt: 2, look: -0.5 } }, // glances at the untouched cards
    { f: len, p: { armR: { a: 28, b: -20 }, headTilt: -3 } },
  ]);
  const sway = Math.sin(t / 26) * 3 * relax;
  return (
    <g transform={camT(kf(t, [[0, 860], [len, 850]]), kf(t, [[0, 585], [len, 578]]), kf(t, [[0, 1.06], [len, 1.1]]))}>
      <Bleachers t={t} />
      <K.Hero look={LEO} pose={{ ...leo, y: leo.y + sway }} rimId="rimR" shadow={0.5} />
      {/* the note cards sit in his pocket, completely untouched */}
      <g transform={`translate(${LEO_B.x - 95} ${LEO_B.y - 30}) rotate(-12) scale(0.5)`}>
        <NoteCards x={0} y={0} n={4} t={t} />
      </g>
      <Tag x={430} y={640} t={t - 30} text="0 note cards" mark="x" markT={8} />
      {/* fries already waiting between them */}
      <Fries x={FRIES.x} y={FRIES.y} s={0.85} rot={Math.sin(t / 18) * 3} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={FRIES.x - 20 + i * 18 + Math.sin(t / 14 + i * 2) * 6} y={FRIES.y - 130 - i * 8 - ((t * 1.4 + i * 22) % 40)} width={7} height={20} rx={3}
          fill="#F2C94C" stroke={K.INK} strokeWidth={2} opacity={0.8} transform={`rotate(${(i - 1) * 12} ${FRIES.x - 20 + i * 18} ${FRIES.y - 140})`} />
      ))}
    </g>
  );
};

// P4S16: "Sam and I sat on the bleachers," — Sam drops in beside Leo, fries get split
export const P4S16: React.FC<ShotProps> = ({ t, len }) => {
  const slide = easeOut(clamp((t - 8) / 18));
  const samX = lerp(1200, SAM_B.x, slide);
  const samY = lerp(830, SAM_B.y, slide);
  const settle = t > 26 ? Math.sin((t - 26) * 0.6) * Math.exp(-(t - 26) / 14) * 8 : 0;
  const leo = leoSeat({
    ...faceAt(t, [[0, 'happy']]),
    armL: SEAT_LEGS, armR: { a: 30 + slide * 14, b: -20 }, legL: SEAT_LEGS, legR: SEAT_LEGS2,
    look: -0.2 - slide * 0.4, headTilt: -4 + slide * 5,
  });
  const sam = samSeat({
    ...faceAt(t, [[0, 'neutral'], [30, 'happy']]),
    armL: { a: 70, b: -60 }, armR: { a: SEAT_LEGS2.a, b: SEAT_LEGS2.b }, // one hand on the step as he sits
    legL: { a: 40, b: -30 }, legR: { a: 55, b: -50 },
    x: samX, y: samY - settle, headTilt: 6,
  });
  const fryPop = backOut(clamp((t - 22) / 12));
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 905]]), kf(t, [[0, 580], [len, 572]]), kf(t, [[0, 1.04], [len, 1.08]]))}>
      <Bleachers t={t} />
      <K.Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <K.Hero look={SAM} pose={sam} rimId="rimR" shadow={0.5} />
      <g transform={`translate(${FRIES.x} ${FRIES.y}) scale(${0.4 + 0.6 * fryPop})`}>
        <Fries x={0} y={0} s={0.85} rot={Math.sin(t / 16) * 3} />
      </g>
      <IconTag x={985} y={600} t={t - 30} icon={IC.spark} color="#FFD98A" r={38} />
    </g>
  );
};

// P4S17: "splitting greasy fries while he told me how terrified he was about starting over
// in a new city." — Sam talks, vulnerable; Leo listens, warm, hand on his shoulder at the end
export const P4S17: React.FC<ShotProps> = ({ t, len }) => {
  const talk = Math.sin(t / 9) * 4;
  const leo = poseAt(t, [
    { f: 0, p: leoSeat({ ...faceAt(t, [[0, 'happy'], [len * 0.6, 'neutral'], [len * 0.8, 'happy']]), armL: SEAT_LEGS, armR: { a: 26, b: -18 }, legL: SEAT_LEGS, legR: SEAT_LEGS2, look: -0.55, headTilt: 3 }) },
    { f: len * 0.55, p: { armR: { a: 20, b: -14 }, headTilt: -2 } }, // softens as Sam opens up
    { f: len * 0.8, p: { armR: { a: 46, b: -28 }, headTilt: -6, look: -0.4 } }, // hand lands on Sam's shoulder
    { f: len, p: { armR: { a: 44, b: -26 }, headTilt: -5 } },
  ]);
  const sam = poseAt(t, [
    { f: 0, p: samSeat({ ...faceAt(t, [[0, 'worried'], [len * 0.85, 'tired']]), armL: { a: 55 + talk * 0.4, b: -40 }, armR: { a: SEAT_LEGS2.a, b: SEAT_LEGS2.b }, legL: SEAT_LEGS, legR: SEAT_LEGS2, look: 0.2, headTilt: 8 }) },
    { f: len * 0.5, p: { armL: { a: 65 - talk * 0.4, b: -45 }, headTilt: 12, y: SAM_B.y - 4 } }, // earnest, fries up
    { f: len * 0.85, p: { armL: { a: 40, b: -30 }, headTilt: 6, y: SAM_B.y - 2 } },
    { f: len, p: { headTilt: 7 } },
  ]);
  // Leo's listening sway + a couple of drifting fry bits
  const sway = Math.sin(t / 30) * 2;
  const heartT = t - 128;
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 915]]), kf(t, [[0, 575], [len, 565]]), kf(t, [[0, 1.08], [len, 1.12]]))}>
      <Bleachers t={t} />
      <K.Hero look={LEO} pose={{ ...leo, y: leo.y + sway }} rimId="rimR" shadow={0.5} />
      <K.Hero look={SAM} pose={sam} rimId="rimR" shadow={0.5} />
      <Fries x={FRIES.x} y={FRIES.y} s={0.85} rot={Math.sin(t / 15) * 4} />
      {/* fry bits drifting up out of the carton */}
      {[0, 1, 2, 3].map((i) => {
        const ft = (t * 0.9 + i * 18) % 72;
        return <rect key={i} x={FRIES.x - 14 + i * 10 + Math.sin(t / 10 + i) * 5} y={FRIES.y - 120 - ft * 1.6} width={7} height={18} rx={3}
          fill="#F2C94C" stroke={K.INK} strokeWidth={2} opacity={clamp(1 - ft / 72) * 0.85} transform={`rotate(${i * 30 + t * 2} ${FRIES.x} ${FRIES.y - 120})`} />;
      })}
      <Say x={1090} y={505} tx={1010} ty={640} text="I don't know anyone in the new city..." at={22} until={140} t={t} fs={38} maxW={600} />
      {/* warm beat: Leo's hand lands, heart pops */}
      <IconTag x={880} y={575} t={heartT} icon={IC.heart} color="#E86A92" r={46} />
    </g>
  );
};

export const p4c2Shots: ShotMap = {
  P4S10, P4S11, P4S12, P4S13, P4S14, P4S15, P4S16, P4S17,
};
