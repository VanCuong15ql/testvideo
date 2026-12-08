import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p3c2 — the curbside goodbye: Leo sprints in on "Sam?", Sam gently shuts the
// wagon trunk with red eyes, quietly explains the transfer + missed lunch/speech,
// Leo panics and then deflates. P3S9–P3S18. Street set; slower camera, warm Glow,
// minimal speed lines — this is the emotional peak, not a chase.

const { Street, Wagon, Suitcase, NoteCards, Gym, MicStand, Hero, Say, Tag, Glow, Dust, camT, kf, clamp, lerp, easeInOut, easeOut, backOut, poseAt, faceAt, walkPose, walkPhase, idle, LEO, SAM: SAM_LOOK, INK, CREAM } = K;

// ---------- curb blocking ----------
// Wagon is mirrored (scale(-1,1)) so its trunk lid sits on the LEFT/rear side next to Sam.
const WAGON = { x: 1520, y: 906 };
const SAM = { x: 1300, y: 892, s: 0.98 };
const LEO_END = { x: 1140, y: 878 }; // where Leo plants after the sprint

/** Wagon + mirrored wrapper. open: 1 = trunk lid up, 0 = shut. */
const WagonAt: React.FC<{ t: number; open: number; blink?: number }> = ({ t, open, blink = 0 }) => (
  <g transform={`translate(${WAGON.x} ${WAGON.y}) scale(-1 1)`}>
    <Wagon x={0} y={0} s={1} open={open} blink={blink} t={t} />
  </g>
);

const SamHero: React.FC<{ t: number; pose: K.Pose; redEyes?: boolean }> = ({ t, pose, redEyes }) => (
  <g>
    <Hero look={SAM_LOOK} pose={pose} rimId="rimL" shadow={0.5} />
    {redEyes ? (
      // tired red eyes: two soft crimson smudges under the eyes + lower lids
      <g opacity={0.75 + 0.2 * Math.sin(t * 0.12)}>
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${pose.x + sd * 21 * pose.scale} ${pose.y - 184 * pose.scale})`}>
            <ellipse cx={0} cy={6} rx={13 * pose.scale} ry={8 * pose.scale} fill="#D9534F" opacity={0.5} />
            <ellipse cx={0} cy={0} rx={9 * pose.scale} ry={5.5 * pose.scale} fill="#E86A5A" opacity={0.55} />
          </g>
        ))}
      </g>
    ) : null}
  </g>
);

// P3S9: "'Sam?' I yelled, sprinting across the lawn." — Leo sprints in from off-frame left
export const P3S9: React.FC<ShotProps> = ({ t, len }) => {
  const x = kf(t, [[0, -180], [len * 0.72, 1020], [len, LEO_END.x]]);
  const leo = walkPose(x, walkPhase(x, -180, 1.0), LEO_END.y, 1.0, {
    ...faceAt(t, [[0, 'shock'], [len * 0.45, 'worried'], [len, 'worried']]),
  });
  const sam = poseAt(t, [
    { f: 0, p: idle(SAM.x, SAM.y, SAM.s, { yaw: -0.25, look: -0.6, armR: { a: 18, b: -14 }, ...faceAt(t, [[0, 'neutral'], [len * 0.3, 'worried'], [len, 'worried']]) }) },
    { f: len * 0.5, p: { yaw: -0.45, look: -0.85, headTilt: 5, armR: { a: 30, b: -22 } } },
    { f: len, p: { armR: { a: 34, b: -26 } } },
  ]);
  const camx = kf(t, [[0, 860], [len * 0.7, 1100], [len, 1180]]);
  return (
    <g transform={camT(camx, kf(t, [[0, 590], [len, 610]]), kf(t, [[0, 1.15], [len, 1.3]]))}>
      <Street t={t} />
      <Glow x={300} y={300} r={420} kind="warm" o={0.32} />
      <WagonAt t={t} open={1} blink={0} />
      <Suitcase x={1760} y={900} s={0.8} rot={-4} />
      {/* Sam by the wagon, turning toward the shout */}
      <SamHero t={t} pose={sam} />
      {/* Leo sprinting the lawn, motion lines behind him */}
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={x - 130 - i * 34} y1={690 + i * 36} x2={x - 230 - i * 46} y2={690 + i * 36}
          stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round"
          opacity={clamp(1 - Math.abs(x - 1000) / 700) * (0.4 - i * 0.1)} />
      ))}
      <Dust t={t} seed={7} x0={-100} y0={840} w={1400} h={60} n={14} o={0.25} />
      <Say x={x - 30} y={540} tx={x} ty={leo.y - 190} text="'Sam?'" at={36} until={58} t={t} fs={46} />
    </g>
  );
};

// P3S10: "'What are you doing?'" — Leo plants his feet, urgent; two-shot wide
export const P3S10: React.FC<ShotProps> = ({ t, len }) => {
  const leo = poseAt(t, [
    { f: 0, p: { ...walkPose(LEO_END.x, t * 0.1, LEO_END.y, 1.0, { ...faceAt(t, [[0, 'shock'], [len * 0.5, 'worried'], [len, 'worried']]) }), yaw: 0.35, look: 0.8 } },
    { f: len * 0.4, p: { x: LEO_END.x + 40, yaw: 0.5, look: 0.9, armL: { a: 55, b: -30 }, armR: { a: 60, b: -38 }, tilt: 6 } },
    { f: len, p: { armL: { a: 50, b: -28 }, armR: { a: 55, b: -34 } } },
  ]);
  const sam = poseAt(t, [
    { f: 0, p: idle(SAM.x, SAM.y, SAM.s, { yaw: -0.4, look: -0.8, ...faceAt(t, [[0, 'neutral'], [len * 0.4, 'worried'], [len, 'worried']]) }) },
    { f: len * 0.5, p: { yaw: -0.55, look: -0.9, headTilt: 6 } },
    { f: len, p: {} },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1200]]), kf(t, [[0, 585], [len, 605]]), kf(t, [[0, 1.32], [len, 1.4]]))}>
      <Street t={t} />
      <Glow x={300} y={320} r={460} kind="warm" o={0.3} />
      <WagonAt t={t} open={1} />
      <Suitcase x={1760} y={900} s={0.8} rot={-4} />
      <SamHero t={t} pose={sam} redEyes />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <Say x={leo.x - 60} y={500} tx={leo.x} ty={leo.y - 190} text="'What are you doing?'" at={3} until={len - 4} t={t} fs={40} maxW={560} />
    </g>
  );
};

// P3S11: "Sam closed the trunk gently." — closer on Sam + wagon; lid swings shut slowly
export const P3S11: React.FC<ShotProps> = ({ t, len }) => {
  const open = 1 - easeInOut(clamp((t - 8) / 46)); // gentle close, not a slam
  const thud = t > 52 ? Math.exp(-(t - 52) / 9) : 0;
  const sam = poseAt(t, [
    { f: 0, p: idle(SAM.x, SAM.y, SAM.s, { yaw: -0.2, look: -0.7, armL: { a: 40, b: -46 }, armR: { a: 46, b: -50 }, headTilt: 6, ...faceAt(t, [[0, 'tired'], [len, 'tired']]) }) },
    { f: len * 0.5, p: { armL: { a: 26, b: -30 }, armR: { a: 30, b: -34 }, headTilt: 9 } },
    { f: len, p: { armL: { a: 14, b: -18 }, armR: { a: 16, b: -20 }, headTilt: 7, look: -0.8 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1080], [len, 1120]]), kf(t, [[0, 585], [len, 570]]), kf(t, [[0, 1.22], [len, 1.3]]))}>
      <Street t={t} />
      <Glow x={1350} y={360} r={380} kind="warm" o={0.3} />
      <WagonAt t={t} open={open} blink={0} />
      {/* soft dust puff where the lid lands */}
      {thud > 0.1 ? (
        <g transform={`translate(1360 880)`} opacity={thud * 0.6}>
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={-30 + i * 22} cy={-8 - (i % 2) * 10} r={14 + i * 4} fill="#C9C0B4" opacity={0.5} />
          ))}
        </g>
      ) : null}
      <SamHero t={t} pose={sam} redEyes />
      <Suitcase x={1760} y={900} s={0.8} rot={-4} />
      {/* Leo's shoulder/back at frame left — he hasn't spoken yet */}
      <Hero look={LEO} pose={idle(940, 884, 0.9, { yaw: 0.6, look: 0.9, back: 0.35, armR: { a: 20, b: -14 }, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) })} rimId="rimR" shadow={0.45} />
    </g>
  );
};

// P3S12: "His eyes were red." — tight close-up on Sam's face, red eyes pulsing softly
export const P3S12: React.FC<ShotProps> = ({ t, len }) => {
  const sam = poseAt(t, [
    { f: 0, p: idle(SAM.x, SAM.y, SAM.s, { yaw: -0.15, look: -0.5, headTilt: 8, armL: { a: 12, b: -14 }, armR: { a: 14, b: -16 }, ...faceAt(t, [[0, 'tired'], [len, 'tired']]) }) },
    { f: len * 0.6, p: { headTilt: 11, look: -0.6 } },
    { f: len, p: { headTilt: 9 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1230], [len, 1260]]), kf(t, [[0, 620], [len, 610]]), kf(t, [[0, 1.7], [len, 1.85]]))}>
      <Street t={t} />
      <Glow x={1300} y={380} r={300} kind="warm" o={0.34} />
      <WagonAt t={t} open={0} />
      <SamHero t={t} pose={sam} redEyes />
      {/* faint warm vignette so the close-up feels held, not cut */}
      <rect x={-400} y={-400} width={2720} height={1900} fill="none" stroke="#3A2A22" strokeWidth={60} opacity={0.25} />
    </g>
  );
};

// P3S13: "'My dad's transfer went through yesterday,' he said softly." — Sam, vulnerable
export const P3S13: React.FC<ShotProps> = ({ t, len }) => {
  const sam = poseAt(t, [
    { f: 0, p: idle(SAM.x, SAM.y, SAM.s, { yaw: -0.3, look: -0.75, headTilt: 7, armL: { a: 12, b: -14 }, armR: { a: 14, b: -16 }, ...faceAt(t, [[0, 'tired'], [len, 'tired']]) }) },
    { f: len * 0.5, p: { headTilt: 10, yaw: -0.4, look: -0.85 } },
    { f: len, p: { headTilt: 8 } },
  ]);
  const leo = poseAt(t, [
    { f: 0, p: idle(LEO_END.x - 30, LEO_END.y, 0.92, { yaw: 0.55, look: 0.9, ...faceAt(t, [[0, 'shock'], [len * 0.4, 'worried'], [len, 'worried']]) }) },
    { f: len * 0.6, p: { yaw: 0.65, look: 0.95, headTilt: 4 } },
    { f: len, p: {} },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1120], [len, 1160]]), kf(t, [[0, 590], [len, 575]]), kf(t, [[0, 1.3], [len, 1.38]]))}>
      <Street t={t} />
      <Glow x={320} y={330} r={440} kind="warm" o={0.3} />
      <WagonAt t={t} open={0} />
      <Suitcase x={1760} y={900} s={0.8} rot={-4} />
      <SamHero t={t} pose={sam} redEyes />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.45} />
      <Say x={SAM.x - 40} y={480} tx={sam.x - 6} ty={sam.y - 190} text="'My dad's transfer went through yesterday,'" at={10} until={len - 12} t={t} fs={36} maxW={620} />
      <Dust t={t} seed={11} x0={900} y0={850} w={700} h={50} n={10} o={0.2} />
    </g>
  );
};

// P3S14: "'Our flight's at five.'" — same quiet two-shot, suitcase visible by the wagon
export const P3S14: React.FC<ShotProps> = ({ t, len }) => {
  const sam = poseAt(t, [
    { f: 0, p: idle(SAM.x, SAM.y, SAM.s, { yaw: -0.35, look: -0.8, headTilt: 8, armL: { a: 30, b: -26 }, armR: { a: 34, b: -30 }, ...faceAt(t, [[0, 'tired'], [len, 'tired']]) }) },
    { f: len * 0.5, p: { armL: { a: 22, b: -20 }, armR: { a: 26, b: -24 }, headTilt: 10 } },
    { f: len, p: { headTilt: 9 } },
  ]);
  const leo = poseAt(t, [
    { f: 0, p: idle(LEO_END.x - 30, LEO_END.y, 0.92, { yaw: 0.6, look: 0.95, headTilt: 5, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }) },
    { f: len, p: { headTilt: 7 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1130], [len, 1180]]), kf(t, [[0, 585], [len, 570]]), kf(t, [[0, 1.32], [len, 1.4]]))}>
      <Street t={t} />
      <Glow x={320} y={330} r={440} kind="warm" o={0.3} />
      <WagonAt t={t} open={0} />
      {/* suitcase now clearly staged beside the open passenger door */}
      <Suitcase x={1760} y={900} s={0.8} rot={-4} />
      <SamHero t={t} pose={sam} redEyes />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.45} />
      <Say x={SAM.x - 30} y={470} tx={sam.x - 4} ty={sam.y - 190} text="'Our flight's at five.'" at={4} until={len - 4} t={t} fs={40} />
      <Dust t={t} seed={13} x0={1000} y0={855} w={600} h={45} n={8} o={0.18} />
    </g>
  );
};

/** Memory card: lunch attempt — Leo buried in note cards while Sam tries to talk. */
const LunchCard: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const pin = easeOut(clamp((t - at) / 14));
  if (pin <= 0) return null;
  const sc = backOut(clamp(pin));
  return (
    <g transform={`translate(700 500) scale(${Math.max(0.01, sc)})`} opacity={clamp(pin * 1.6)}>
      <rect x={-330} y={-210} width={660} height={420} rx={22} fill={CREAM} stroke={INK} strokeWidth={6} />
      <rect x={-330} y={-210} width={660} height={56} rx={22} fill="#4E6E8E" />
      <rect x={-330} y={-172} width={660} height={18} fill="#4E6E8E" />
      <text x={0} y={-172} textAnchor="middle" dominantBaseline="middle" fontFamily="'Segoe Print',cursive" fontSize={30} fontWeight={700} fill={CREAM}>BUỔI TRƯA</text>
      {/* mini classroom hint */}
      <rect x={-300} y={-130} width={600} height={240} rx={10} fill="#8FC7E8" />
      <rect x={-300} y={80} width={600} height={40} fill="#9A938C" />
      {/* tiny Leo hunched over note cards (pose carries the transform — never wrap Hero) */}
      <Hero look={LEO} pose={idle(70, 118, 0.6, { yaw: 0.4, look: 0.7, headTilt: 14, armR: { a: 60, b: -30 }, ...faceAt(t, [[0, 'neutral'], [30, 'worried']]) })} rimId="rimR" shadow={0.3} />
      <NoteCards x={235} y={122} s={0.8} rot={8} n={4} t={t} />
      {/* tiny Sam at the card's right edge, half-turned away */}
      <Hero look={SAM_LOOK} pose={idle(440, 112, 0.55, { yaw: -0.6, look: -0.8, headTilt: 8, armL: { a: 40, b: -30 }, ...faceAt(t, [[0, 'worried'], [30, 'tired']]) })} rimId="rimL" shadow={0.3} />
    </g>
  );
};

// P3S15: "I tried to tell you at lunch, Leo, but you were memorizing note cards." — Sam + memory card
export const P3S15: React.FC<ShotProps> = ({ t, len }) => {
  const sam = poseAt(t, [
    { f: 0, p: idle(SAM.x, SAM.y, SAM.s, { yaw: -0.35, look: -0.8, headTilt: 9, armL: { a: 24, b: -20 }, armR: { a: 28, b: -24 }, ...faceAt(t, [[0, 'tired'], [len, 'tired']]) }) },
    { f: len * 0.5, p: { headTilt: 12, yaw: -0.45 } },
    { f: len, p: { headTilt: 10 } },
  ]);
  const leo = poseAt(t, [
    { f: 0, p: idle(LEO_END.x - 30, LEO_END.y, 0.92, { yaw: 0.6, look: 0.95, headTilt: 6, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }) },
    { f: len, p: {} },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1120], [len, 1150]]), kf(t, [[0, 580], [len, 565]]), kf(t, [[0, 1.3], [len, 1.36]]))}>
      <Street t={t} />
      <Glow x={320} y={330} r={440} kind="warm" o={0.28} />
      <WagonAt t={t} open={0} />
      <Suitcase x={1760} y={900} s={0.8} rot={-4} />
      {/* dim everything but Sam a touch while the memory card is up */}
      <rect x={-400} y={-400} width={2720} height={1900} fill="#0E0A1C" opacity={0.14 * clamp((t - 34) / 16)} />
      <SamHero t={t} pose={sam} redEyes />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.45} />
      <LunchCard t={t} at={36} />
      <Say x={SAM.x - 60} y={440} tx={sam.x - 10} ty={sam.y - 195} text="'I tried to tell you at lunch, Leo, but you were memorizing note cards.'" at={6} until={len - 6} t={t} fs={32} maxW={640} />
    </g>
  );
};

// P3S16: "And then during your speech, I tried to wave you down." — flashback: gym, Sam waving
export const P3S16: React.FC<ShotProps> = ({ t, len }) => {
  // Sam on the bleacher-side bench, waving frantically at the stage
  const wave = 165 + Math.sin(t * 0.28) * 14;
  const sam = poseAt(t, [
    { f: 0, p: idle(1720, 900, 0.85, { yaw: -0.5, look: -0.9, headTilt: 6, armL: { a: 30, b: -24 }, armR: { a: wave, b: 30 }, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }) },
    { f: len, p: { armR: { a: 165 + Math.sin((t + 6) * 0.28) * 14, b: 30 } } },
  ]);
  // Leo tiny on stage, mid-speech, not noticing
  const leo = idle(960, 622, 0.72, { yaw: 0.2, look: 0.5, armR: { a: 50, b: -30 }, ...faceAt(t, [[0, 'happy'], [len * 0.7, 'happy'], [len, 'neutral']]) });
  const fade = easeInOut(clamp(t / 10)) * (1 - easeInOut(clamp((t - len + 10) / 10)));
  return (
    <g transform={camT(kf(t, [[0, 1240], [len, 1180]]), kf(t, [[0, 560], [len, 585]]), kf(t, [[0, 1.4], [len, 1.5]]))}>
      <Gym t={t} />
      {/* warm memory grade + soft vignette */}
      <rect x={-400} y={-400} width={2720} height={1900} fill="#F2C98A" opacity={0.16 * fade} />
      <rect x={-400} y={-400} width={2720} height={1900} fill="none" stroke="#3A2A22" strokeWidth={80} opacity={0.2 * fade} />
      {/* Leo on stage with the mic, oblivious */}
      <MicStand x={880} y={622} s={0.55} on={0.6} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.4} />
      <NoteCards x={1060} y={640} s={0.6} rot={-6} n={3} t={t} />
      {/* Sam in the stands, waving */}
      <Hero look={SAM_LOOK} pose={sam} rimId="rimL" shadow={0.4} />
      <Tag x={960} y={180} t={t + 8} text="LÚC LEO ĐỌC BÀI" w={300} />
    </g>
  );
};

// P3S17: "'Wait, you're leaving right now?' I took a step toward him, panicked." — Leo lunges a step
export const P3S17: React.FC<ShotProps> = ({ t, len }) => {
  const step = easeInOut(clamp((t - 88) / 55)); // "I took a step" lands mid-shot
  const x = lerp(LEO_END.x - 40, LEO_END.x + 95, step);
  const leo = poseAt(t, [
    { f: 0, p: idle(LEO_END.x - 40, LEO_END.y, 0.94, { yaw: 0.55, look: 0.9, headTilt: 6, ...faceAt(t, [[0, 'shock'], [30, 'worried'], [len, 'worried']]) }) },
    { f: 60, p: { yaw: 0.7, look: 1, headTilt: 10, armL: { a: 70, b: -36 }, armR: { a: 65, b: -34 }, tilt: 8 } },
    { f: len, p: { x, yaw: 0.65, look: 0.95, headTilt: 8, armL: { a: 60, b: -32 }, armR: { a: 58, b: -30 } } },
  ]);
  const sam = poseAt(t, [
    { f: 0, p: idle(SAM.x, SAM.y, SAM.s, { yaw: -0.4, look: -0.85, headTilt: 9, ...faceAt(t, [[0, 'tired'], [len, 'tired']]) }) },
    { f: len * 0.6, p: { yaw: -0.5, headTilt: 12 } },
    { f: len, p: {} },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1210]]), kf(t, [[0, 585], [len, 575]]), kf(t, [[0, 1.3], [len, 1.42]]))}>
      <Street t={t} />
      <Glow x={320} y={330} r={440} kind="warm" o={0.3} />
      <WagonAt t={t} open={0} />
      <Suitcase x={1760} y={900} s={0.8} rot={-4} />
      <SamHero t={t} pose={sam} redEyes />
      <Hero look={LEO} pose={{ ...leo, x }} rimId="rimR" shadow={0.5} />
      <Say x={leo.x - 40} y={450} tx={leo.x} ty={leo.y - 195} text="'Wait—you're leaving right now?'" at={18} until={80} t={t} fs={36} maxW={600} />
      {/* panic ticks around Leo as he steps */}
      {step > 0.05 && step < 0.98 ? [0, 1, 2].map((i) => (
        <line key={i} x1={x + 60 + i * 22} y1={leo.y - 260 - i * 30} x2={x + 60 + i * 22} y2={leo.y - 230 - i * 30}
          stroke="#FFE9B0" strokeWidth={4} strokeLinecap="round" opacity={0.5 * Math.sin(step * Math.PI)} />
      )) : null}
    </g>
  );
};

// P3S18: "We didn't even hang out." — Leo deflates; quiet held beat, dust motes, low warm light
export const P3S18: React.FC<ShotProps> = ({ t, len }) => {
  const slump = easeInOut(clamp(t / (len * 0.6))); // shoulders sink through the line
  const leo = poseAt(t, [
    { f: 0, p: idle(LEO_END.x + 55, LEO_END.y, 0.94, { yaw: 0.6, look: 0.7, headTilt: 8, armL: { a: 30, b: -20 }, armR: { a: 34, b: -24 }, ...faceAt(t, [[0, 'worried'], [len * 0.5, 'tired'], [len, 'tired']]) }) },
    { f: len, p: { y: LEO_END.y + 10 * slump, headTilt: 16, yaw: 0.5, look: 0.5, tilt: 3, armL: { a: 18, b: -12 }, armR: { a: 20, b: -14 } } },
  ]);
  const sam = poseAt(t, [
    { f: 0, p: idle(SAM.x, SAM.y, SAM.s, { yaw: -0.45, look: -0.85, headTilt: 11, ...faceAt(t, [[0, 'tired'], [len, 'tired']]) }) },
    { f: len * 0.5, p: { yaw: -0.55, headTilt: 14 } },
    { f: len, p: {} },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1160], [len, 1140]]), kf(t, [[0, 590], [len, 600]]), kf(t, [[0, 1.3], [len, 1.24]]))}>
      <Street t={t} />
      {/* light dims a notch — the warmth stays but thins */}
      <Glow x={320} y={340} r={460} kind="warm" o={kf(t, [[0, 0.3], [len, 0.2]])} />
      <rect x={-400} y={-400} width={2720} height={1900} fill="#0E0A1C" opacity={0.1 * slump} />
      <WagonAt t={t} open={0} blink={t > len * 0.7 ? 1 : 0} />
      <Suitcase x={1760} y={900} s={0.8} rot={-4} />
      <SamHero t={t} pose={sam} redEyes />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      {/* slow dust drifting through the held silence */}
      <Dust t={t} seed={21} x0={800} y0={700} w={800} h={200} n={16} o={0.22} />
    </g>
  );
};

export const p3c2Shots: ShotMap = { P3S9, P3S10, P3S11, P3S12, P3S13, P3S14, P3S15, P3S16, P3S17, P3S18 };
