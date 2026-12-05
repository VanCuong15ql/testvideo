import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p2c3 — the gym speech flops: deadpan crowd, polite coughing, the hovering heel,
// Sam's frantic watch signal from the bleachers, the panicked "Sorry, buddy." step back,
// and the Snap! rewind. P2S14–P2S19. Set: Gym only (stage + crowd floor + bleacher tier).
// Blocking: Leo on the stage platform (y≈558) centre-left, mic stand to his right; audience
// Kids seen from behind on the court floor; Sam up on a bleacher tier right, facing the stage.
// P2S16 punches into floor level for the heel/rewind insert; P2S19 is the SnapFlash trigger —
// screen-space flash, white-out rides the camera group like p1c1.

const {
  Gym, Hero, Kid, KIDS, MicStand, Watch, SnapFlash, Say, IconTag, IC, Tag, DrawOn, Dust, Glow,
  camT, kf, clamp, lerp, easeOut, easeIn, backOut, shake,
  poseAt, faceAt, idle, handWorld, LEO, SAM, INK, CREAM,
} = K;

// ---------- shared blocking ----------
const STAGE_Y = 558;                 // Leo's feet on the stage platform top (~y560 in Gym)
const LEO_X = 960;
const MIC = { x: 1140, y: STAGE_Y };
const CROWD: { x: number; y: number; s: number; look: number; cough: number }[] = [
  { x: 430, y: 800, s: 0.74, look: 0, cough: 0 },
  { x: 640, y: 812, s: 0.7, look: 1, cough: 11 },
  { x: 1300, y: 806, s: 0.7, look: 2, cough: 22 },
  { x: 1520, y: 796, s: 0.66, look: 3, cough: 6 },
];
// Sam on the bleacher tier (right side), facing screen-left toward the stage
const SAM_POS = { x: 1420, y: 615, s: 0.72 };

/** Sam mid-wave: both arms flailing, weight shifting — pure function of t. */
const samPose = (t: number, len: number, x = SAM_POS.x, y = SAM_POS.y): Pose => ({
  ...idle(x, y, SAM_POS.s, {
    facing: -1, yaw: -0.25, look: -0.5, headTilt: 7 * Math.sin(t * 0.21),
    sway: 8 * Math.sin(t * 0.3),
    armL: { a: 125 + 42 * Math.sin(t * 0.34), b: -38 },
    armR: { a: 95 + 55 * Math.sin(t * 0.34 + 1.9), b: -55 },
  }),
  ...faceAt(t, [[0, 'worried'], [Math.floor(len * 0.55), 'shock'], [len, 'worried']]),
});

// P2S14: "I delivered the first line. No laugh." — wide on stage, Leo mid-speech,
// audience frozen; a slow push and one frown badge sell the deadpan.
export const P2S14: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(LEO_X, STAGE_Y, 1.05, { yaw: 0.3, look: 0.5, armR: { a: 55, b: -30 }, armL: { a: 20, b: -12 } }) },
    { f: len * 0.5, p: { armR: { a: 70, b: -38 }, headTilt: -5, yaw: 0.15 } },
    { f: len * 0.8, p: { armR: { a: 62, b: -34 }, headTilt: 4, look: 0.2 } },
    { f: len, p: { armR: { a: 66, b: -36 } } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 968], [len, 1010]]), kf(t, [[0, 570], [len, 560]]), kf(t, [[0, 1.06], [len, 1.16]]))}>
      <Gym t={t} />
      {/* bleacher tier + Sam's silhouette far right for depth (full Sam lands in S17) */}
      <rect x={1180} y={618} width={520} height={24} fill="#4A5A78" stroke={INK} strokeWidth={4} />
      <rect x={1220} y={642} width={18} height={60} fill="#3A445E" />
      <rect x={1640} y={642} width={18} height={60} fill="#3A445E" />
      <Hero look={SAM} pose={{ ...idle(1420, 618, 0.72, { facing: -1, yaw: -0.3, armL: { a: 110, b: -50 }, armR: { a: 90, b: -60 } }), ...faceAt(t, [[0, 'worried']]) }} shadow={0.4} />
      {/* Leo at the mic, mid-line */}
      <Hero look={LEO} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [len * 0.7, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <MicStand x={MIC.x} y={MIC.y} s={0.9} on={0.55 + 0.45 * Math.sin(t * 0.22)} />
      {/* frozen audience, backs to camera */}
      {CROWD.map((c, i) => (
        <Kid key={i} x={c.x} y={c.y} s={c.s} look={KIDS[c.look]} turn={0} laugh={0} t={t} />
      ))}
      {/* deadpan badge over the crowd */}
      <IconTag x={960} y={648} t={t - 62} icon={IC.frown} color="#8A7A9A" r={52} />
      <Dust t={t} seed={71} x0={500} y0={380} w={1100} h={380} n={20} o={0.3} />
      <Glow x={960} y={360} r={420} kind="warm" o={0.1} />
    </g>
  );
};

// P2S15: "Just polite coughing." — punch in on the audience; staggered cough bounces + puffs.
export const P2S15: React.FC<ShotProps> = ({ t, len }) => {
  const coughPose = poseAt(t, [
    { f: 0, p: idle(LEO_X, STAGE_Y, 1.0, { yaw: 0.35, look: 0.4, armR: { a: 50, b: -30 } }) },
    { f: len, p: { armR: { a: 58, b: -34 }, headTilt: -4 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 905], [len, 985]]), kf(t, [[0, 606], [len, 592]]), kf(t, [[0, 1.14], [len, 1.3]]))}>
      <Gym t={t} />
      <rect x={1180} y={618} width={520} height={24} fill="#4A5A78" stroke={INK} strokeWidth={4} />
      <Hero look={LEO} pose={{ ...coughPose, ...faceAt(t, [[0, 'neutral'], [len * 0.6, 'worried']]) }} shadow={0.4} />
      <MicStand x={MIC.x} y={MIC.y} s={0.85} on={0.5 + 0.5 * Math.sin(t * 0.25)} />
      {/* coughing crowd: each kid bounces on their own phase, mouth open, puff drifts off */}
      {CROWD.map((c, i) => {
        const ph = (t + c.cough) % 30;
        const cough = ph < 13 ? 1 - ph / 13 : 0;
        const bob = Math.sin(clamp((ph - 2) / 9) * Math.PI) * 7 * cough;
        const my = c.y - 130 * c.s;              // mouth height approx
        return (
          <g key={i}>
            <Kid x={c.x} y={c.y - bob} s={c.s} look={KIDS[c.look]} turn={0.85} laugh={cough * 0.9} t={t + i * 7} />
            {cough > 0.05 ? (
              <g opacity={cough}>
                <circle cx={c.x + 10 * c.s} cy={my - cough * 26} r={7 + cough * 9} fill="#F6EFDF" stroke={INK} strokeWidth={2.5} />
                <circle cx={c.x + 24 * c.s} cy={my - cough * 44} r={5 + cough * 7} fill="#F6EFDF" stroke={INK} strokeWidth={2} opacity={0.8} />
              </g>
            ) : null}
          </g>
        );
      })}
      <IconTag x={640} y={620} t={t - 8} icon={IC.warn} color="#E8A93E" r={48} />
      <Dust t={t} seed={83} x0={300} y0={560} w={1400} h={420} n={18} o={0.26} />
    </g>
  );
};

// P2S16: "My foot hovered an inch behind me, ready to reset," — floor-level insert:
// Leo's legs fill the frame, a sneaker hovers off the floor line with a rewind arc.
export const P2S16: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(LEO_X, STAGE_Y, 1.05, { yaw: 0.15, look: 0.1, legL: { a: -16, b: 10 }, legR: { a: 12, b: 0 }, armL: { a: 30, b: -16 }, armR: { a: 26, b: -14 } }) },
    { f: len * 0.6, p: { legL: { a: -20, b: 12 }, headTilt: 6 } },
    { f: len, p: { legL: { a: -18, b: 11 }, headTilt: 3 } },
  ]);
  const hover = Math.sin(t * 0.18) * 5;         // the hovering foot's bob
  const tremble = Math.sin(t * 1.7) * 1.6;       // tension jitter
  const arcT = clamp((t - 14) / 30);
  return (
    <g transform={camT(kf(t, [[0, 1008], [len, 1022]]), kf(t, [[0, 612], [len, 606]]), kf(t, [[0, 1.62], [len, 1.75]]))}>
      <Gym t={t} />
      {/* stage edge highlight under the feet */}
      <rect x={640} y={560} width={680} height={7} fill="#6E4C30" opacity={0.9} />
      <Hero look={LEO} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [len, 'shock']]) }} rimId="rimR" shadow={0.4} />
      {/* the hovering sneaker + reset arc */}
      <g transform={`translate(${1068 + tremble} ${548 + hover}) rotate(${-8 + tremble * 2}) scale(1.5)`}>
        <path d="M -30 -8 Q -36 6 -22 11 L 24 11 Q 35 9 33 -3 Q 30 -15 8 -17 L -14 -17 Q -26 -15 -30 -8 Z"
          fill={LEO.shoe} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M -20 2 L 24 2" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
        <path d="M -8 -13 L -2 -6 M 3 -14 L 9 -7" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" opacity={0.6} />
      </g>
      {/* dashed rewind path + arrowhead, drawn on */}
      <DrawOn t={t - 16} dur={34} d="M 1052 536 Q 960 508 872 534" color="#FF6A5A" width={7} />
      {arcT > 0.85 ? (
        <path d="M 872 534 L 896 512 L 902 540 Z" fill="#FF6A5A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      ) : null}
      {/* tension ticks above the hovering shoe */}
      {[-26, 0, 26].map((o, i) => (
        <line key={i} x1={1068 + o} y1={500 + hover * 0.5 - Math.abs(Math.sin(t * 0.18 + i)) * 8}
          x2={1068 + o} y2={486 + hover * 0.5 - Math.abs(Math.sin(t * 0.18 + i)) * 8}
          stroke="#FFE27A" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      ))}
      <Tag x={1140} y={470} t={t - 60} text="READY TO RESET" w={260} />
      <Dust t={t} seed={97} x0={700} y0={520} w={800} h={260} n={14} o={0.32} />
    </g>
  );
};

// P2S17: "when I caught Sam waving frantically from the bleachers. He was pointing at
// his watch," — pan right onto Sam on the bleacher tier; watch glints on his raised wrist.
export const P2S17: React.FC<ShotProps> = ({ t, len }) => {
  const pose = samPose(t, len);
  const wrist = handWorld(pose, 'R');
  return (
    <g transform={camT(kf(t, [[0, 1010], [len, 1160]]), kf(t, [[0, 588], [len, 572]]), kf(t, [[0, 1.12], [len, 1.3]]))}>
      <Gym t={t} />
      {/* bleacher tier Sam stands on */}
      <rect x={1180} y={622} width={520} height={24} fill="#4A5A78" stroke={INK} strokeWidth={4} />
      <rect x={1220} y={646} width={18} height={60} fill="#3A445E" />
      <rect x={1640} y={646} width={18} height={60} fill="#3A445E" />
      {/* stage + Leo, small, still mid-speech on the left */}
      <Hero look={LEO} pose={{ ...idle(LEO_X, STAGE_Y, 0.95, { yaw: 0.45, look: 0.8, armR: { a: 55, b: -30 }, headTilt: -6 }), ...faceAt(t, [[0, 'neutral'], [len * 0.7, 'shock']]) }} shadow={0.4} />
      <MicStand x={MIC.x} y={MIC.y} s={0.8} on={0.5 + 0.5 * Math.sin(t * 0.22)} />
      {/* foreground crowd backs for depth */}
      <Kid x={680} y={868} s={0.72} look={KIDS[4]} turn={0} t={t} />
      <Kid x={1260} y={880} s={0.68} look={KIDS[1]} turn={0} t={t + 5} />
      {/* Sam, frantic */}
      <Hero look={SAM} pose={pose} rimId="rimR" shadow={0.5} />
      {/* his watch on the raised wrist */}
      <Watch x={wrist.x} y={wrist.y + 6} s={0.5} />
      {t > 40 && t < 70 ? <Glow x={wrist.x} y={wrist.y} r={60} kind="warm" o={0.5} /> : null}
      {/* flail motion lines */}
      {[-1, 1].map((s, i) => (
        <path key={i} d={`M ${SAM_POS.x + s * 90} ${SAM_POS.y - 130 - i * 30} q ${s * 26} ${-14 - i * 8} ${s * 52} ${-6 - i * 10}`}
          stroke="#FFE9B0" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.65} />
      ))}
      <IconTag x={SAM_POS.x} y={SAM_POS.y - 210} t={t - 24} icon={IC.warn} color="#FF5A5A" r={54} />
      <Dust t={t} seed={113} x0={900} y0={300} w={900} h={420} n={16} o={0.28} />
    </g>
  );
};

// P2S18: "mouthing something I couldn't hear. 'Sorry, buddy.' I muttered and stepped
// backward." — Sam's unintelligible mouth-flap (dot bubble, no text), Leo's panicked
// whisper bubble, then the backward step that triggers the snap.
export const P2S18: React.FC<ShotProps> = ({ t, len }) => {
  const pose = samPose(t, len);
  const wrist = handWorld(pose, 'R');
  // Leo: caught mid-line -> whips toward Sam -> mutters -> steps back off the mic
  const leo = poseAt(t, [
    { f: 0, p: idle(LEO_X, STAGE_Y, 0.95, { yaw: 0.4, look: 0.7, armR: { a: 55, b: -30 }, headTilt: -4 }) },
    { f: 55, p: { look: 0.9, headTilt: 8, armL: { a: 40, b: -20 }, yaw: 0.5 } },
    { f: 100, p: { x: LEO_X - 26, look: 0.6, headTilt: 12, armL: { a: 55, b: -30 }, armR: { a: 40, b: -25 } } },
    { f: len, p: { x: LEO_X - 62, tilt: -9, headTilt: 14, legL: { a: -18, b: 8 }, legR: { a: 16, b: 6 }, armL: { a: 70, b: -35 }, armR: { a: 30, b: -20 } } },
  ]);
  const sh = t > 120 ? shake(t - 120, 120, 10, 4 * clamp((t - 120) / 30)) : { x: 0, y: 0 };
  return (
    <>
      <g transform={camT(kf(t, [[0, 1165], [len, 1175]]), kf(t, [[0, 575], [len, 563]]), kf(t, [[0, 1.3], [len, 1.34]]))}>
        <Gym t={t} />
        <rect x={1180} y={622} width={520} height={24} fill="#4A5A78" stroke={INK} strokeWidth={4} />
        <rect x={1220} y={646} width={18} height={60} fill="#3A445E" />
        <rect x={1640} y={646} width={18} height={60} fill="#3A445E" />
        <Hero look={LEO} pose={{ ...leo, x: leo.x + sh.x, ...faceAt(t, [[0, 'neutral'], [50, 'shock'], [len, 'oops']]) }} shadow={0.4} />
        <MicStand x={MIC.x} y={MIC.y} s={0.8} on={0.4 + 0.4 * Math.sin(t * 0.3)} />
        <Kid x={680} y={868} s={0.72} look={KIDS[4]} turn={0} t={t} />
        <Kid x={1260} y={880} s={0.68} look={KIDS[1]} turn={0} t={t + 5} />
        <Hero look={SAM} pose={pose} rimId="rimR" shadow={0.5} />
        <Watch x={wrist.x} y={wrist.y + 6} s={0.5} />
        {/* Sam's mouth-flap: a "…" bubble with cycling dots — deliberately unreadable */}
        <g transform={`translate(${SAM_POS.x + 10} ${SAM_POS.y - 235})`}>
          <ellipse rx={86} ry={52} fill={CREAM} stroke={INK} strokeWidth={4.5} />
          {[-30, 0, 30].map((dx, i) => {
            const on = (t + i * 7) % 21 < 8;
            return <circle key={i} cx={dx} cy={0} r={on ? 9 : 4} fill={on ? INK : '#B8AC9A'} opacity={on ? 1 : 0.6} />;
          })}
        </g>
        <IconTag x={LEO_X - 40} y={STAGE_Y - 250} t={t - 96} icon={IC.frown} color="#E8A93E" r={46} />
        <Dust t={t} seed={131} x0={950} y0={330} w={700} h={400} n={14} o={0.3} />
      </g>
      {/* Leo's whispered apology — screen space, tail on his head */}
      <Say x={620} y={215} tx={672} ty={300} text="Sorry, buddy." at={70} until={128} t={t} fs={40} maxW={430} />
    </>
  );
};

// P2S19: "Snap! 7 a.m." — the step back lands: flail pose, white-blue flash + SNAP card,
// white-out rides into the loop (same pattern as P1S8).
export const P2S19: React.FC<ShotProps> = ({ t, len }) => {
  const p = clamp((t - 4) / 22);
  const white = kf(t, [[0, 0], [len * 0.5, 0], [len - 2, 0.85]]);
  const pose = poseAt(t, [
    { f: 0, p: idle(LEO_X - 30, STAGE_Y, 1.0, { yaw: 0.3, tilt: -10, headTilt: -14, legL: { a: -20, b: 10 }, armL: { a: 65, b: -35 }, armR: { a: 80, b: -40 } }) },
    { f: len, p: { tilt: -13, headTilt: -17, x: LEO_X - 55 } },
  ]);
  return (
    <>
      <g transform={camT(968, kf(t, [[0, 560], [len, 548]]), kf(t, [[0, 1.14], [len, 1.05]]))}>
        <Gym t={t} />
        <Hero look={LEO} pose={{ ...pose, ...faceAt(t, [[0, 'shock']]) }} rimId="rimR" shadow={0.5} />
        <MicStand x={MIC.x} y={MIC.y} s={0.85} on={0.5 + 0.5 * Math.sin(t * 0.3)} />
        <Kid x={640} y={812} s={0.7} look={KIDS[1]} turn={0} t={t} />
        <Kid x={1300} y={806} s={0.7} look={KIDS[2]} turn={0} t={t + 5} />
        <Kid x={1520} y={796} s={0.66} look={KIDS[3]} turn={0} t={t + 9} />
        {/* white-out riding the flash */}
        <rect x={-400} y={-400} width={2720} height={1900} fill="#DFF1FF" opacity={white} />
      </g>
      {/* screen-space rewind flash + SNAP card — must not inherit the camera */}
      <SnapFlash p={p} label="7:00 AM" />
      <rect x={0} y={0} width={1920} height={1080} fill="#DFF1FF" opacity={white * 0.9} />
    </>
  );
};

export const p2c3Shots: ShotMap = { P2S14, P2S15, P2S16, P2S17, P2S18, P2S19 };
