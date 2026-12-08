import React from 'react';
import { ShotProps, ShotMap, Pose, FONT } from '../../../engine';
import * as K from './common';

// Scene p2c1 — the cheat-code montage beat: Leo calls the rewind rule a cheat code, gets wrecked by a
// 9 a.m. pop quiz, takes ONE crisp step backward behind his desk, SNAP back to 7 a.m., then aces it.
// Sets: Hall (cheat-code brag) then Classroom x3 (quiz fail -> snap -> 100%). P2S1–P2S6.

const {
  LEO, TEACHER, SnapFlash, idle, Cls, Hall, SchoolDesk,
  Tag, FloatLabel, Sparkle, camT, kf, clamp, lerp, easeInOut, easeOut,
  shake, poseAt, faceAt, walkPose, walkPhase, travel, Hero, Paper, DrawOn, Glow,
  IconTag, IC, handWorld,
} = K;

// ---------- shared classroom blocking ----------
const DESK = 1230;          // Leo's desk centre (SchoolDesk spans x ±180)
const SEAT = { x: 1245, y: 812, s: 1.0 };

const sit = (x: number, y: number, s: number, extra: Partial<Pose> = {}): Pose =>
  idle(x, y, s, { yaw: 0.3, legL: { a: 76, b: -74 }, legR: { a: 70, b: -66 }, armL: { a: 18, b: -26 }, armR: { a: 18, b: -26 }, ...extra });

const stand = (x: number, y: number, s: number, extra: Partial<Pose> = {}): Pose =>
  idle(x, y, s, { armL: { a: 10, b: -8 }, armR: { a: 10, b: -8 }, legL: { a: 0, b: 0 }, legR: { a: 0, b: 0 }, ...extra });

// Chalkboard content for the pop-quiz beat (board write area ~x426-1054, y196-524).
const PopQuizBoard: React.FC<{ t: number; ace?: boolean }> = ({ t, ace = false }) => (
  <g>
    <text x={740} y={300} textAnchor="middle" fontFamily={FONT.hand} fontSize={ace ? 92 : 104} fill="#EDEFE6">
      POP QUIZ!
    </text>
    <DrawOn d="M 560 322 Q 740 344 920 320" t={2} dur={16} color="#EDEFE6" width={6} />
    {ace ? (
      <g>
        <text x={740} y={452} textAnchor="middle" fontFamily={FONT.hand} fontSize={120} fill="#9BEFB0" opacity={clamp((t - 44) / 10)}>
          100%
        </text>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${560 + i * 150} 492 l 15 15 l 26 -30`} stroke="#9BEFB0" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={clamp((t - 38 - i * 6) / 8)} />
        ))}
      </g>
    ) : (
      <g>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <text x={500} y={400 + i * 46} fontFamily={FONT.hand} fontSize={38} fill="#EDEFE6" opacity={0.85}>{`Q${i + 1}.`}</text>
            <line x1={590} y1={392 + i * 46} x2={1000 - i * 50} y2={392 + i * 46} stroke="#EDEFE6" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
          </g>
        ))}
        <text x={740} y={508} textAnchor="middle" fontFamily={FONT.hand} fontSize={34} fill="#E9C46A" opacity={0.85}>no notes · good luck</text>
      </g>
    )}
  </g>
);

// ---------- P2S1: "It's basically a built-in cheat code." — Leo smug, power-walking the hall ----------
export const P2S1: React.FC<ShotProps> = ({ t, len }) => {
  const x = kf(t, [[0, 330], [len, 1640]]);
  const pose = {
    ...walkPose(x, walkPhase(x, 330, 1.0), 960, 1.0, { expr: 'smug', handR: 'point' }),
    ...faceAt(t, [[0, 'smug'], [len, 'smug']]),
  };
  return (
    <g transform={camT(kf(t, [[0, 840], [len, 1090]]), 540, 1.2)}>
      <Hall t={t} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      {/* the "cheat code" callout tracks the middle of his walk */}
      <Tag x={1050} y={205} t={t - 14} text="CHEAT CODE" w={240} />
      <Sparkle x={1230} y={250} t={t - 24} s={1.2} />
      <FloatLabel x={1050} y={450} t={t - 30} text="REWIND = FREE RETRY" size={46} color="#9BEFB0" />
      {/* speed lines trailing him */}
      {[-46, -18, 12, 40].map((o, i) => (
        <line key={i} x1={x - 130 - i * 30} y1={640 + o * 5} x2={x - 230 - i * 44} y2={640 + o * 5} stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={0.4} />
      ))}
    </g>
  );
};

// ---------- P2S2: "At 9 a.m., Mr. Davis surprised us with a pop quiz." — teacher reveals it ----------
export const P2S2: React.FC<ShotProps> = ({ t, len }) => {
  const teacher = poseAt(t, [
    { f: 0, p: { x: 880, y: 852, scale: 1, facing: -1, yaw: -0.55, look: -0.5, armR: { a: 118, b: -28 }, armL: { a: 14, b: -10 }, headTilt: -5, expr: 'neutral' } },
    { f: 40, p: { armR: { a: 132, b: -24 }, headTilt: -8 } },
    { f: 56, p: { facing: 1, yaw: 0.2, look: 0.5, armR: { a: 122, b: -20 }, armL: { a: 26, b: -14 }, headTilt: 0, expr: 'happy' }, ease: easeOut },
    { f: len, p: { armR: { a: 118, b: -22 }, expr: 'happy' } },
  ], idle(880, 852, 1, { facing: -1, yaw: -0.55, armR: { a: 118, b: -28 }, look: -0.5 }));
  const leo = {
    ...poseAt(t, [
      { f: 0, p: { x: SEAT.x, y: SEAT.y, scale: SEAT.s, expr: 'neutral', headTilt: 4, armR: { a: 40, b: -32 }, armL: { a: 30, b: -26 }, look: 0 } },
      { f: 50, p: { headTilt: 14, armR: { a: 48, b: -38 }, expr: 'worried' } },
      { f: len, p: { headTilt: 10, expr: 'worried' } },
    ], sit(SEAT.x, SEAT.y, SEAT.s, { expr: 'neutral' })),
    ...faceAt(t, [[0, 'neutral'], [52, 'shock'], [len, 'worried']]),
  };
  const sh = shake(t, 54, 6, 3);
  return (
    <g transform={camT(kf(t, [[0, 980], [len, 1030]]) + sh.x, kf(t, [[0, 560], [len, 548]]) + sh.y, kf(t, [[0, 1.1], [len, 1.16]]))}>
      <Cls t={t} board={<PopQuizBoard t={t} />} />
      <Hero look={TEACHER} pose={teacher} rimId="rimR" shadow={0.5} />
      <Hero look={LEO} pose={leo} rimId="rimL" shadow={0.5} />
      <SchoolDesk x={DESK} />
      {/* clock callout over the wall clock (1420,250) */}
      <Tag x={1420} y={140} t={t - 20} text="9:00 AM" w={170} />
      <Sparkle x={740} y={270} t={t - 52} s={1.1} />
    </g>
  );
};

// ---------- P2S3: "I bombed question four," — slumped at the desk, F stamped on the quiz ----------
export const P2S3: React.FC<ShotProps> = ({ t, len }) => {
  const fill = clamp((t - 8) / 34);              // the quiz "writes itself" then gets graded
  const stamped = t > 44;
  const leo = {
    ...poseAt(t, [
      { f: 0, p: { expr: 'worried', headTilt: 10, yaw: -0.25, look: -0.5, armR: { a: 52, b: -40 }, armL: { a: 30, b: -24 } } },
      { f: len * 0.5, p: { headTilt: 18, yaw: -0.3, armR: { a: 44, b: -34 }, expr: 'tired' } },
      { f: len, p: { headTilt: 16 } },
    ], sit(SEAT.x, SEAT.y, SEAT.s, { expr: 'worried' })),
    ...faceAt(t, [[0, 'worried'], [46, 'tired'], [len, 'tired']]),
  };
  const sh = shake(t, 46, 8, 5);
  return (
    <g transform={camT(kf(t, [[0, 1230], [len, 1245]]) + sh.x, kf(t, [[0, 628], [len, 612]]) + sh.y, kf(t, [[0, 1.75], [len, 1.95]]))}>
      <Cls t={t} board={<PopQuizBoard t={t} />} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <SchoolDesk x={DESK} />
      {/* the graded quiz on the desktop */}
      <Paper x={1180} y={762} w={170} rot={-6} done grade="F" fill={fill} />
      {stamped ? <Glow x={1180} y={762} r={120} kind="red" o={0.3 * clamp((t - 46) / 10)} /> : null}
      <Tag x={1180} y={598} t={t - 44} text="Q4" mark="x" markT={4} w={120} />
      <FloatLabel x={1340} y={560} t={t - 40} text="F" size={64} color="#FF7A6A" />
    </g>
  );
};

// ---------- P2S4: "walked behind my desk, and took one crisp step backward." — the forbidden move ----------
export const P2S4: React.FC<ShotProps> = ({ t, len }) => {
  const endWalk = walkPose(1260, 54 * 0.32, 985, 1.0, { expr: 'worried' }, -1);
  const pose =
    t < 54
      ? {
          ...travel(t, 1500, 1260, { f0: 0, f1: 54, ground: 985, scale: 1.0, facing: -1, extra: { expr: 'worried' } }),
          ...faceAt(t, [[0, 'worried'], [66, 'shock'], [96, 'worried']]),
        }
      : {
          ...poseAt(
            t,
            [
              { f: 54, p: { facing: 1, yaw: 0, tilt: 0, sway: 0, headTilt: 0, look: 0, armL: { a: 12, b: -10 }, armR: { a: 12, b: -10 }, legL: { a: 0, b: 0 }, legR: { a: 0, b: 0 } } },
              { f: 70, p: { expr: 'shock', headTilt: 5, armL: { a: 26, b: -16 }, armR: { a: 26, b: -16 } } },
              { f: 84, p: { y: 844, scale: 0.99, tilt: -3, legR: { a: -36, b: 26 }, legL: { a: 8, b: 0 }, expr: 'shock', headTilt: 7 } },
              { f: 93, p: { y: 800, scale: 0.93, tilt: -5, legR: { a: -30, b: 22 }, legL: { a: 4, b: 0 }, expr: 'shock', headTilt: 9 }, ease: easeOut },
              { f: len, p: { y: 803, scale: 0.93, tilt: -4, legR: { a: -26, b: 18 }, expr: 'worried', headTilt: 5 } },
            ],
            endWalk,
          ),
          ...faceAt(t, [[0, 'worried'], [66, 'shock'], [96, 'worried']]),
        };
  const impact = t >= 93 && t < 101 ? shake(t, 93, 8, 6) : { x: 0, y: 0 };
  const feetY = pose.y + 142 * pose.scale;
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1160]]) + impact.x, kf(t, [[0, 650], [len, 640]]) + impact.y, kf(t, [[0, 1.3], [len, 1.55]]))}>
      <Cls t={t} wrong />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      {/* his desk: he is behind it the whole shot, so it draws over his legs */}
      <SchoolDesk x={1120} />
      {/* the forbidden move, marked in red: dashed arrow + landing chalk-line + warning badge */}
      {t > 90 ? (
        <g opacity={clamp((t - 90) / 6)}>
          <DrawOn d="M 1290 952 L 1290 812" t={t - 92} dur={9} color="#FF5A5A" width={8} />
          <path d="M 1290 786 L 1268 818 L 1312 818 Z" fill="#FF5A5A" opacity={clamp((t - 100) / 4)} />
          <ellipse cx={1260} cy={feetY - 4} rx={62} ry={11} fill="none" stroke="#FF5A5A" strokeWidth={4} strokeDasharray="13 9" opacity={0.85} />
        </g>
      ) : null}
      <IconTag x={1352} y={872} t={t - 96} icon={IC.warn} color="#FF6A5A" r={40} />
      {/* tension push-in on the step */}
      <FloatLabel x={960} y={345} t={t - 100} text="DON'T." size={60} color="#FF7A6A" />
    </g>
  );
};

// ---------- P2S5: "Snap! 7 a.m." — the rewind flash wipes the fail, Leo wakes at his desk ----------
export const P2S5: React.FC<ShotProps> = ({ t, len }) => {
  const flash = clamp((t - 22) / 18);
  const leo = {
    ...poseAt(
      t,
      [
        { f: 0, p: { x: SEAT.x, y: SEAT.y, scale: SEAT.s, expr: 'worried', headTilt: 14, yaw: -0.15, armR: { a: 46, b: -36 }, armL: { a: 26, b: -22 }, look: -0.3, sway: 6 } },
        { f: 34, p: { headTilt: 10, armR: { a: 50, b: -38 } } },
        { f: 58, p: { y: 846, legL: { a: 0, b: 0 }, legR: { a: 0, b: 0 }, armL: { a: 12, b: -10 }, armR: { a: 12, b: -10 }, headTilt: 0, yaw: 0, look: 0, expr: 'neutral', sway: 3 }, ease: easeOut },
        { f: len, p: { expr: 'smug', headTilt: -4, armR: { a: 34, b: -22 }, look: 0.35 } },
      ],
      sit(SEAT.x, SEAT.y, SEAT.s, { expr: 'worried' }),
    ),
    ...faceAt(t, [[0, 'worried'], [56, 'neutral'], [72, 'smug'], [len, 'smug']]),
  };
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.0], [len, 1.22]]))}>
      <Cls t={t} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <SchoolDesk x={DESK} />
      <SnapFlash p={flash} label="7:00 AM" />
      <Tag x={1420} y={140} t={t - 50} text="7:00 AM" w={170} />
      <Sparkle x={SEAT.x} y={620} t={t - 64} s={1.2} />
    </g>
  );
};

// ---------- P2S6: "By 9.05 a.m., I turned in 100%." — paper fills with A+, he holds it up smug ----------
export const P2S6: React.FC<ShotProps> = ({ t, len }) => {
  const deskPaper = { x: 1195, y: 740, w: 185, rot: -5 };
  const writeFill = clamp((t - 6) / 38);          // quiz fills in, then gets the A+
  const done = t > 46;
  const handK = easeInOut(clamp((t - 104) / 16)); // paper leaps from desk to his raised hand

  const pose = {
    ...poseAt(
      t,
      [
        { f: 0, p: { expr: 'neutral', headTilt: 6, yaw: 0.2, look: -0.4, armR: { a: 56, b: -42 }, armL: { a: 30, b: -26 } } },
        { f: 40, p: { armR: { a: 62, b: -46 }, headTilt: 8 } },
        { f: 52, p: { armR: { a: 54, b: -40 }, headTilt: 10, expr: 'happy' } },
        { f: 74, p: { y: 838, legL: { a: 30, b: -14 }, legR: { a: -18, b: 10 }, armL: { a: 14, b: -10 }, armR: { a: 20, b: -14 }, headTilt: 4, expr: 'happy' } },
        { f: 96, p: { x: 1150, y: 846, legL: { a: -16, b: 8 }, legR: { a: 24, b: -12 }, headTilt: 2, armR: { a: 18, b: -12 } } },
        { f: 116, p: { x: 1060, y: 846, legL: { a: 20, b: -10 }, legR: { a: -20, b: 12 }, armR: { a: 16, b: -12 } } },
        { f: 134, p: { x: 1060, y: 846, armR: { a: 104, b: -18 }, armL: { a: 16, b: -12 }, headTilt: -3, look: 0.3, expr: 'smug' }, ease: easeOut },
        { f: len, p: { armR: { a: 100, b: -20 }, expr: 'smug' } },
      ],
      sit(SEAT.x, SEAT.y, SEAT.s, { expr: 'neutral' }),
    ),
    ...faceAt(t, [[0, 'neutral'], [50, 'happy'], [100, 'happy'], [120, 'smug'], [len, 'smug']]),
  };
  // scribble while writing
  if (t < 52) pose.armR = { a: pose.armR.a + Math.sin(t * 0.85) * 5, b: pose.armR.b };

  // paper: on the desk until the grab, then pinned to his raised hand
  const hw = handWorld(pose, 'R');
  const px = lerp(deskPaper.x, hw.x + 26, handK);
  const py = lerp(deskPaper.y, hw.y - 40, handK);
  const prot = lerp(deskPaper.rot, -78, handK);
  const pw = lerp(deskPaper.w, 150, handK);

  const sh = shake(t, 48, 8, 5);
  const cx = kf(t, [[0, 1030], [len, 985]]);
  const cy = kf(t, [[0, 578], [len, 572]]);
  const zoom = kf(t, [[0, 1.12], [len, 1.25]]);
  return (
    <g transform={camT(cx + sh.x, cy + sh.y, zoom)}>
      <Cls t={t} board={<PopQuizBoard t={t} ace />} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      <SchoolDesk x={DESK} />
      {/* teacher at the front, hand out for the paper */}
      <Hero
        look={TEACHER}
        pose={poseAt(t, [
          { f: 0, p: { x: 700, y: 856, scale: 0.98, facing: 1, yaw: 0.15, armR: { a: 20, b: -14 }, armL: { a: 10, b: -8 }, expr: 'neutral' } },
          { f: 90, p: { armR: { a: 70, b: -30 }, look: 0.4, expr: 'happy' } },
          { f: len, p: { armR: { a: 66, b: -32 }, expr: 'happy' } },
        ], stand(700, 856, 0.98, { facing: 1, expr: 'neutral' }))}
        rimId="rimL"
        shadow={0.5}
      />
      {/* grade="" : Paper's badge is hardcoded red — the green board 100% + FloatLabel carry the win */}
      <Paper x={px} y={py} w={pw} rot={prot} done grade="" fill={Math.max(writeFill, done ? 1 : 0)} />
      {done ? <Glow x={px} y={py} r={110} kind="warm" o={0.25 * clamp((t - 50) / 12)} /> : null}
      <Sparkle x={px} y={py - 60} t={t - 50} s={1.1} />
      <Sparkle x={hw.x + 40} y={hw.y - 80} t={t - 120} s={0.9} />
      <Tag x={1420} y={140} t={t - 34} text="9:05 AM" w={170} />
      <FloatLabel x={980} y={330} t={t - 122} text="100%!" size={76} color="#9BEFB0" />
    </g>
  );
};

export const p2c1Shots: ShotMap = { P2S1, P2S2, P2S3, P2S4, P2S5, P2S6 };
