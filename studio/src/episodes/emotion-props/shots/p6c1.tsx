import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p6c1 — dinner + bathroom mirror. P6S1–P6S8 (~75 s).
// "That evening at dinner," — Sam eats spaghetti LEFT-HANDED, dramatic clumsy
// sweeps send marinara flying. Mom and Dad hover with ice packs + lecturing.
// Sam accepts with grudging grace. Later, bathroom: side-by-side at the sink,
// mirror. "You really embarrassed me in front of eighth grade," he muttered.

const {
  ME, SAM, MOM, DAD, Dining, DinnerTable, Bathroom, PastaBowl, IcePack, Floaty, FloatLabel, Tag,
  Hero, Glow, Dust, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt, idle, walkPose,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle,
} = K;

// dinner positions: table center ~960,1000; kids left, parents behind
const ME_D = { x: 700, y: 960, s: 0.9 };
const SAM_D = { x: 860, y: 970, s: 0.9 };
const MOM_D = { x: 1120, y: 800, s: 0.95 };
const DAD_D = { x: 1300, y: 800, s: 1.0 };
// bathroom: two kids at sink ~980,760 facing mirror (camera)
const ME_B = { x: 860, y: 800, s: 0.85 };
const SAM_B = { x: 1100, y: 800, s: 0.85 };

const P = (x: number, y: number, s: number, look: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]) => ({
  ...idle(x, y, s, { look, ...extra }),
  ...faceAt(0, expr),
});

const DinnerShot: React.FC<{ t: number; len: number; me: Pose; sam: Pose; mom?: Pose; dad?: Pose; id: string; camS?: number; camDX?: number; camDY?: number }> = ({ t, len, me, sam, mom, dad, id, camS = 1.0, camDX = 0, camDY = 0 }) => {
  const cam = { cx: kf(t, [[0, 1050 + camDX], [len, 1030 + camDX]]), cy: kf(t, [[0, 700 + camDY], [len, 660 + camDY]]), s: kf(t, [[0, camS], [len, camS * 1.03]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Dining t={t + 300} id={id} />
      <DinnerTable x={960} y={980} s={1.1} />
      {mom ? <Hero look={MOM} pose={mom} rimId="rimL" /> : null}
      {dad ? <Hero look={DAD} pose={dad} rimId="rimL" /> : null}
      <Hero look={ME} pose={me} rimId="rimR" />
      <Hero look={SAM} pose={sam} rimId="rimL" />
    </g>
  );
};

const BathShot: React.FC<{ t: number; len: number; me: Pose; sam: Pose; id: string; camS?: number; camDX?: number; camDY?: number }> = ({ t, len, me, sam, id, camS = 1.0, camDX = 0, camDY = 0 }) => {
  const cam = { cx: kf(t, [[0, 980 + camDX], [len, 970 + camDX]]), cy: kf(t, [[0, 640 + camDY], [len, 610 + camDY]]), s: kf(t, [[0, camS], [len, camS * 1.04]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Bathroom t={t + 400} id={id} />
      {/* sink basin */}
      <ellipse cx={980} cy={680} rx={160} ry={34} fill="#6A7488" stroke={INK} strokeWidth={4} />
      <ellipse cx={980} cy={676} rx={140} ry={26} fill="#4A5266" />
      <Hero look={ME} pose={me} rimId="rimR" />
      <Hero look={SAM} pose={sam} rimId="rimL" />
      {/* mirror sheen over them */}
      <polygon points="600,140 720,140 620,320" fill="#FFFFFF" opacity={0.06} />
    </g>
  );
};

// ---------- P6S1: "That evening at dinner," (17–45 f) ----------
// Establish: dining room, warm lamp; family at table; title-card feel.
export const P6S1: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = { ...idle(ME_D.x, ME_D.y, ME_D.s, { look: 0.4 }), ...faceAt(t, [[0, 'neutral'], [30, 'neutral']]) };
  const p2 = { ...idle(SAM_D.x, SAM_D.y, SAM_D.s, { look: -0.4 }), ...faceAt(t, [[0, 'neutral']]) };
  const p3 = { ...idle(MOM_D.x, MOM_D.y, MOM_D.s, { look: -0.3 }), ...faceAt(t, [[0, 'neutral'], [30, 'happy']]) };
  const p4 = { ...idle(DAD_D.x, DAD_D.y, DAD_D.s, { look: -0.6 }), ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: kf(t, [[0, 1100], [len, 1060]]), cy: kf(t, [[0, 720], [len, 680]]), s: kf(t, [[0, 0.9], [len, 0.95]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Dining t={t + 500} id="ep601" />
      <DinnerTable x={960} y={980} s={1.1} />
      <Hero look={MOM} pose={p3} rimId="rimL" />
      <Hero look={DAD} pose={p4} rimId="rimL" />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      <FloatLabel x={960} y={240} t={t - 20} text="THAT EVENING AT DINNER" color="#F6EFDF" size={56} />
    </g>
  );
};

// ---------- P6S2: "Sam ate his spaghetti left-handed with dramatic," (5–106 f) ----------
// Sam's left arm flails with PastaBowl; slurp strands fly.
export const P6S2: React.FC<ShotProps> = ({ t, len }) => {
  const flail = Math.sin(t * 0.22) * 30;
  const p2 = poseAt(t, [
    { f: 0, p: { ...idle(SAM_D.x, SAM_D.y, SAM_D.s, { look: -0.4, armL: { a: -50 + flail * 0.4, b: -60 }, headTilt: 6 }), ...faceAt(t, [[0, 'neutral'], [60, 'worried']]) } },
    { f: 60, p: { armL: { a: -90 + flail, b: -40 }, headTilt: -8 } },
    { f: len, p: { armL: { a: -60 + flail * 0.6, b: -70 }, headTilt: 4 } },
  ]);
  const p1 = { ...idle(ME_D.x, ME_D.y, ME_D.s, { look: 0.4 }), ...faceAt(t, [[0, 'shock'], [80, 'worried']]) };
  const p3 = { ...idle(MOM_D.x, MOM_D.y, MOM_D.s, { look: -0.3 }), ...faceAt(t, [[0, 'neutral'], [50, 'worried']]) };
  const p4 = { ...idle(DAD_D.x, DAD_D.y, DAD_D.s, { look: -0.6 }), ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: kf(t, [[0, 960], [len, 940]]), cy: kf(t, [[0, 700], [len, 660]]), s: kf(t, [[0, 1.2], [len, 1.325]]) };
  const [bx, by] = scr(cam.cx, cam.cy, cam.s, SAM_D.x - 60, SAM_D.y - 160);
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Dining t={t + 560} id="ep602" />
      <DinnerTable x={960} y={980} s={1.1} />
      <Hero look={MOM} pose={p3} rimId="rimL" />
      <Hero look={DAD} pose={p4} rimId="rimL" />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* pasta bowl flying with his left hand */}
      <Floaty x={SAM_D.x - 90 + flail * 0.4} y={SAM_D.y - 180 + Math.sin(t * 0.3) * 8} t={t} s={0.55} ph={2}>
        <PastaBowl s={1} slurp={clamp(Math.sin(t * 0.4) * 0.5 + 0.5)} rot={flail * 0.4} />
      </Floaty>
      {/* marinara splatters */}
      {[0, 1, 2].map((i) => {
        const pt = (t * 0.3 + i * 40) % 90;
        return pt < 50 ? (
          <circle key={i} cx={bx + Math.cos(t + i * 2) * pt * 1.6} cy={by + 30 + Math.sin(t + i) * pt * 0.8} r={7 - pt * 0.08} fill="#C96F4A" opacity={(1 - pt / 50) * 0.85} />
        ) : null;
      })}
      <FloatLabel x={960} y={250} t={t - 60} text="LEFT-HANDED" color="#E8C86A" size={52} />
      <FloatLabel x={960} y={320} t={t - 20} text="DRAMATIC SWEEPS" color="#F6EFDF" size={40} />
    </g>
  );
};

// ---------- P6S3: "clumsy sweeps that sent marinara flying onto his napkin." (9–130 f) ----------
// Marinara arcs onto napkin; napkin turns red.
export const P6S3: React.FC<ShotProps> = ({ t, len }) => {
  const splatK = clamp((t - 9) / 60);
  const p2 = poseAt(t, [
    { f: 0, p: { ...idle(SAM_D.x, SAM_D.y, SAM_D.s, { look: -0.4, armL: { a: -70, b: -50 }, headTilt: 8 }), ...faceAt(t, [[0, 'worried'], [70, 'oops']]) } },
    { f: 70, p: { armL: { a: -100, b: -30 }, headTilt: -6 } },
    { f: len, p: { armL: { a: -60, b: -60 }, headTilt: 10 } },
  ]);
  const p1 = { ...idle(ME_D.x, ME_D.y, ME_D.s, { look: 0.4 }), ...faceAt(t, [[0, 'shock'], [90, 'worried']]) };
  const p3 = { ...idle(MOM_D.x, MOM_D.y, MOM_D.s, { look: -0.3 }), ...faceAt(t, [[0, 'worried']]) };
  const p4 = { ...idle(DAD_D.x, DAD_D.y, DAD_D.s, { look: -0.6 }), ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: kf(t, [[0, 900], [len, 920]]), cy: kf(t, [[0, 680], [len, 650]]), s: kf(t, [[0, 1.5], [len, 1.65]]) };
  const [nx, ny] = scr(cam.cx, cam.cy, cam.s, SAM_D.x - 30, SAM_D.y + 60);
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Dining t={t + 620} id="ep603" />
      <DinnerTable x={960} y={980} s={1.1} />
      <Hero look={MOM} pose={p3} rimId="rimL" />
      <Hero look={DAD} pose={p4} rimId="rimL" />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* marinara arc onto napkin */}
      {splatK > 0 && splatK < 1 ? (
        <g>
          <path d={`M ${SAM_D.x - 100} ${SAM_D.y - 200} Q ${SAM_D.x - 60} ${SAM_D.y - 60} ${SAM_D.x - 30} ${SAM_D.y + 50}`} fill="none" stroke="#C96F4A" strokeWidth={8} strokeLinecap="round" opacity={0.9} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={SAM_D.x - 100 + splatK * 70 + i * 14} cy={SAM_D.y - 200 + splatK * splatK * 250} r={8} fill="#C96F4A" opacity={0.85} />
          ))}
        </g>
      ) : null}
      {/* napkin turning red */}
      <g transform={`translate(${SAM_D.x - 30} ${SAM_D.y + 55})`}>
        <rect x={-36} y={-16} width={72} height={32} rx={6} fill={splatK > 0.5 ? '#C96F4A' : '#F4EEE0'} stroke={INK} strokeWidth={3} />
        {splatK > 0.3 ? [0, 1, 2].map((i) => (
          <circle key={i} cx={-18 + i * 18} cy={-4 + (i % 2) * 10} r={6 * splatK} fill="#8A3A2A" opacity={0.8} />
        )) : null}
      </g>
      <FloatLabel x={960} y={250} t={t - 80} text="MARINARA FLYING" color="#C96F4A" size={50} />
      <ClickRing x={SAM_D.x - 30} y={SAM_D.y + 55} t={t > 60 ? (t - 60) * 0.8 : -99} color="#C96F4A" />
    </g>
  );
};

// ---------- P6S4: "Mom and Dad hovered over him with ice packs and lecturing tones," (13–132 f) ----------
// Mom + Dad lean in; IcePacks hover at Sam; speech-tick bubbles.
export const P6S4: React.FC<ShotProps> = ({ t, len }) => {
  const leanK = easeInOut(clamp((t - 13) / 50));
  const p2 = poseAt(t, [
    { f: 0, p: { ...idle(SAM_D.x, SAM_D.y, SAM_D.s, { look: -0.5, headTilt: 10 }), ...faceAt(t, [[0, 'worried'], [70, 'oops']]) } },
    { f: 70, p: { headTilt: -6 } },
    { f: len, p: { headTilt: 8 } },
  ]);
  const p3 = { ...idle(MOM_D.x - leanK * 40, MOM_D.y + leanK * 20, MOM_D.s, { look: -0.5, armR: { a: -50, b: -60 } }), ...faceAt(t, [[0, 'neutral'], [60, 'happy']]) };
  const p4 = { ...idle(DAD_D.x - leanK * 50, DAD_D.y + leanK * 25, DAD_D.s, { look: -0.7, armL: { a: -50, b: -60 } }), ...faceAt(t, [[0, 'neutral'], [60, 'neutral']]) };
  const p1 = { ...idle(ME_D.x, ME_D.y, ME_D.s, { look: 0.3 }), ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: kf(t, [[0, 1080], [len, 1050]]), cy: kf(t, [[0, 700], [len, 660]]), s: kf(t, [[0, 1.1], [len, 1.25]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Dining t={t + 700} id="ep604" />
      <DinnerTable x={960} y={980} s={1.1} />
      <Hero look={MOM} pose={p3} rimId="rimL" />
      <Hero look={DAD} pose={p4} rimId="rimL" />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* ice packs hovering at Sam's wrist/shoulder */}
      <Floaty x={SAM_D.x + 60} y={SAM_D.y - 120} t={t} s={0.7} ph={1}>
        <IcePack s={1.1} t={t} rot={-15} />
      </Floaty>
      <Floaty x={SAM_D.x + 90} y={SAM_D.y - 60} t={t} s={0.55} ph={3}>
        <IcePack s={1.1} t={t + 30} rot={20} />
      </Floaty>
      {/* lecturing ticks from both parents */}
      {[0, 1].map((i) => (
        <g key={i} opacity={0.7}>
          {[0, 1, 2].map((j) => {
            const pt = (t * 0.25 + j * 30 + i * 15) % 60;
            return pt < 35 ? (
              <line key={j} x1={1100 + i * 200 - pt * 2} y1={620 - j * 26 - i * 20} x2={1140 + i * 200 - pt * 2} y2={620 - j * 26 - i * 20} stroke={i ? '#8FD3FF' : '#E86A92'} strokeWidth={5} strokeLinecap="round" opacity={(1 - pt / 35)} />
            ) : null;
          })}
        </g>
      ))}
      <FloatLabel x={960} y={250} t={t - 80} text="ICE PACKS" color="#8FD3FF" size={50} />
      <FloatLabel x={960} y={320} t={t - 30} text="LECTURING TONES" color="#E86A92" size={40} />
        </g>
  );
};

// ---------- P6S5: "while Sam accepted the sympathy with grudging grace." (7–102 f) ----------
// Sam shrugs it off — half-smile, "grudging grace" tag.
export const P6S5: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = poseAt(t, [
    { f: 0, p: { ...idle(SAM_D.x, SAM_D.y, SAM_D.s, { look: -0.4, headTilt: 8, armR: { a: -25, b: -40 } }), ...faceAt(t, [[0, 'worried'], [60, 'neutral']]) } },
    { f: 60, p: { headTilt: 3 } },
    { f: len, p: { headTilt: 0 } },
  ]);
  const p1 = { ...idle(ME_D.x, ME_D.y, ME_D.s, { look: 0.4 }), ...faceAt(t, [[0, 'neutral'], [70, 'smug']]) };
  const p3 = { ...idle(MOM_D.x, MOM_D.y, MOM_D.s, { look: -0.3 }), ...faceAt(t, [[0, 'happy']]) };
  const p4 = { ...idle(DAD_D.x, DAD_D.y, DAD_D.s, { look: -0.6 }), ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: kf(t, [[0, 950], [len, 930]]), cy: kf(t, [[0, 700], [len, 670]]), s: kf(t, [[0, 1.35], [len, 1.475]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Dining t={t + 760} id="ep605" />
      <DinnerTable x={960} y={980} s={1.1} />
      <Hero look={MOM} pose={p3} rimId="rimL" />
      <Hero look={DAD} pose={p4} rimId="rimL" />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      <Floaty x={SAM_D.x + 80} y={SAM_D.y - 140} t={t} s={0.6} ph={1}>
        <IcePack s={1} t={t} rot={-10} o={0.8} />
      </Floaty>
      <FloatLabel x={960} y={230} t={t - 40} text="GRUDGING GRACE" color="#F2B95C" size={44} />
    </g>
  );
};

// ---------- P6S6: "Later, when we were brushing our teeth side-by-side in the bathroom," (33–131 f) ----------
// Scene change: Bathroom. Two kids at sink; toothbrushes; minty foam.
export const P6S6: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = { ...idle(ME_B.x, ME_B.y, ME_B.s, { look: 0.5, armR: { a: -80, b: -40 } }), ...faceAt(t, [[0, 'neutral'], [60, 'happy']]) };
  const p2 = { ...idle(SAM_B.x, SAM_B.y, SAM_B.s, { look: -0.5, armL: { a: -80, b: -40 } }), ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: kf(t, [[0, 1080], [len, 1000]]), cy: kf(t, [[0, 660], [len, 620]]), s: kf(t, [[0, 1], [len, 1.15]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Bathroom t={t + 800} id="ep606" />
      <ellipse cx={980} cy={680} rx={160} ry={34} fill="#6A7488" stroke={INK} strokeWidth={4} />
      <ellipse cx={980} cy={676} rx={140} ry={26} fill="#4A5266" />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* toothbrushes + foam */}
      <g transform={`translate(${ME_B.x + 60} ${ME_B.y - 140}) rotate(30)`}>
        <rect x={-6} y={-50} width={12} height={70} rx={6} fill="#8FD3FF" stroke={INK} strokeWidth={3} />
        <rect x={-10} y={-60} width={20} height={22} rx={6} fill="#F4EEE0" stroke={INK} strokeWidth={3} />
      </g>
      <g transform={`translate(${SAM_B.x - 60} ${SAM_B.y - 140}) rotate(-30)`}>
        <rect x={-6} y={-50} width={12} height={70} rx={6} fill="#E86A92" stroke={INK} strokeWidth={3} />
        <rect x={-10} y={-60} width={20} height={22} rx={6} fill="#F4EEE0" stroke={INK} strokeWidth={3} />
      </g>
      {/* mint foam bubbles */}
      {[0, 1, 2].map((i) => {
        const pt = (t * 0.2 + i * 30) % 80;
        return pt < 40 ? <circle key={i} cx={960 + Math.cos(t + i) * 30 + pt * 0.4} cy={640 - pt * 0.7} r={8 + i * 3} fill="#BFE6FF" opacity={(1 - pt / 40) * 0.7} /> : null;
      })}
      <FloatLabel x={960} y={240} t={t - 60} text="BRUSHING TEETH" color="#8FD3FF" size={52} />
      <FloatLabel x={960} y={310} t={t - 20} text="SIDE BY SIDE" color="#F6EFDF" size={42} />
    </g>
  );
};

// ---------- P6S7: "Sam leaned against the sink and looked at me in the mirror." (8–106 f) ----------
// Sam leans; mirror "eye contact" — look up into mirror zone.
export const P6S7: React.FC<ShotProps> = ({ t, len }) => {
  const leanK = easeInOut(clamp((t - 8) / 50));
  const p2 = { ...idle(SAM_B.x + leanK * 20, SAM_B.y + leanK * 10, SAM_B.s, { look: -0.7, headTilt: -10, armL: { a: -90, b: -30 } }), ...faceAt(t, [[0, 'neutral'], [60, 'tired']]) };
  const p1 = { ...idle(ME_B.x, ME_B.y, ME_B.s, { look: 0.6 }), ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: kf(t, [[0, 1000], [len, 1020]]), cy: kf(t, [[0, 640], [len, 620]]), s: kf(t, [[0, 1.3], [len, 1.45]]) };
  const [mx, my] = scr(cam.cx, cam.cy, cam.s, SAM_B.x - 40, SAM_B.y - 300);
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Bathroom t={t + 880} id="ep607" />
      <ellipse cx={980} cy={680} rx={160} ry={34} fill="#6A7488" stroke={INK} strokeWidth={4} />
      <ellipse cx={980} cy={676} rx={140} ry={26} fill="#4A5266" />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* mirror reflection of Sam — small echo */}
      <g transform={`translate(${SAM_B.x - 80} ${SAM_B.y - 560}) scale(0.5)`} opacity={0.5}>
        <ellipse cx={0} cy={0} rx={60} ry={90} fill="#C98E68" opacity={0.4} />
        <circle cx={0} cy={-80} r={30} fill="#C98E68" />
      </g>
      {/* eye-line to mirror */}
      <path d={`M ${SAM_B.x - 30} ${SAM_B.y - 220} Q ${(SAM_B.x + mx) / 2} ${SAM_B.y - 320} ${mx} ${my}`} fill="none" stroke="#8FD3FF" strokeWidth={3} strokeDasharray="8 8" opacity={0.6} />
      <FloatLabel x={960} y={250} t={t - 70} text="LOOKED AT ME" color="#8FD3FF" size={50} />
      <FloatLabel x={960} y={320} t={t - 30} text="IN THE MIRROR" color="#F6EFDF" size={42} />
    </g>
  );
};

// ---------- P6S8: "You really embarrassed me in front of eighth grade," (20–95 f) ----------
// Sam's line — muttered; Say bubble.
export const P6S8: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = { ...idle(SAM_B.x, SAM_B.y, SAM_B.s, { look: -0.6, headTilt: -8 }), ...faceAt(t, [[0, 'worried'], [50, 'tired']]) };
  const p1 = { ...idle(ME_B.x, ME_B.y, ME_B.s, { look: 0.6 }), ...faceAt(t, [[0, 'neutral'], [60, 'worried']]) };
  const camS = 1.45;
  const cam = { cx: 1000, cy: 640, s: camS };
  const [sx, sy] = scr(cam.cx, cam.cy, cam.s, SAM_B.x, SAM_B.y - 260);
  return (
    <>
      <g transform={camT(cam.cx, cam.cy, cam.s)}>
        <Bathroom t={t + 950} id="ep608" />
        <ellipse cx={980} cy={680} rx={160} ry={34} fill="#6A7488" stroke={INK} strokeWidth={4} />
        <ellipse cx={980} cy={676} rx={140} ry={26} fill="#4A5266" />
        <Hero look={ME} pose={p1} rimId="rimR" />
        <Hero look={SAM} pose={p2} rimId="rimL" />
      </g>
      <Say x={sx - 140} y={sy - 60} tx={sx} ty={sy + 10} text="YOU REALLY EMBARRASSED ME IN FRONT OF EIGHTH GRADE." at={22} until={len - 4} t={t} fs={34} maxW={640} />
      {/* "eighth grade" tag */}
      <FloatLabel x={960} y={250} t={t - 50} text="8TH GRADE" color="#8A93AE" size={40} />
    </>
  );
};

export const p6c1Shots: ShotMap = {
  P6S1, P6S2, P6S3, P6S4, P6S5, P6S6, P6S7, P6S8,
};
