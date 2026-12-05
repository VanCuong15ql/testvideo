import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p3c2 — lunch in the cafeteria. P3S8–P3S16 (~28 s).
// Set: Cafeteria + CafTable. SAM at the far end of the senior table, right sleeve
// down, milk carton unopened; COACH watching; ME + MAYA at a nearby table, Maya's
// dandelion seed bobbing happily over her tray.

const {
  ME, SAM, MAYA, COACH, Cafeteria, CafTable, DandelionProp, WatchProp, Floaty, FloatLabel, Tag,
  Hero, Glow, Dust, camT, kf, clamp, lerp, easeOut, easeInOut, backOut, poseAt, faceAt, idle, walkPose,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle,
} = K;

const M_P = { x: 700, y: 950, s: 0.95 };
const A_P = { x: 560, y: 930, s: 0.9 };
const SAM_T = { x: 1500, y: 840, s: 0.85 }; // far table, smaller
const COACH_P = { x: 1150, y: 780, s: 1.0 };

const meP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(M_P.x, M_P.y, M_P.s, { look: 0.3, ...extra }),
  ...faceAt(t, expr),
});
const mayaP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'happy']]): Pose => ({
  ...idle(A_P.x, A_P.y, A_P.s, { look: 0.5, ...extra }),
  ...faceAt(t, expr),
});

// ---------- P3S8: "At lunch, Sam sat at the far end of the senior eighth-grade table," (23–140 f) ----------
// Wide cafeteria; camera drifts from ME's table to Sam's far table.
export const P3S8: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, {}, [[0, 'neutral']]);
  const p2 = mayaP(t, {}, [[0, 'happy']]);
  const p3 = { ...idle(SAM_T.x, SAM_T.y, SAM_T.s, { look: -0.4, armR: { a: 30, b: 60 } }), ...faceAt(t, [[0, 'tired']]) };
  const cam = { cx: kf(t, [[0, 900], [len, 1300]]), cy: kf(t, [[0, 640], [len, 600]]), s: kf(t, [[0, 0.95], [len, 0.95]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t} id="ep308" glow={1.1} />
      <CafTable x={660} y={920} s={0.9} />
      <CafTable x={A_P.x} y={A_P.y + 20} s={0.85} milk={false} tray={false} />
      <CafTable x={SAM_T.x - 80} y={SAM_T.y + 30} s={0.75} milk={false} tray />
      <Hero look={ME} pose={p1} rimId="rimL" />
      <Hero look={MAYA} pose={p2} rimId="rimR" />
      {/* Sam far away, isolated */}
      <g opacity={0.9}>
        <Hero look={SAM} pose={p3} rimId="rimR" />
      </g>
      {/* senior table sign */}
      <g transform={`translate(${SAM_T.x - 140} ${SAM_T.y - 260})`}>
        <rect x={-90} y={-30} width={180} height={56} rx={10} fill="#221D3C" stroke="#4A4480" strokeWidth={4} />
        <text x={0} y={8} textAnchor="middle" fontSize={24} fill="#8B7BB8" fontWeight={700} fontFamily="monospace">SENIORS</text>
      </g>
      <FloatLabel x={960} y={270} t={t - 40} text="FAR END OF THE TABLE" color="#F6EFDF" size={42} />
      <Dust t={t} seed={111} x0={600} y0={480} w={900} h={420} n={16} o={0.3} />
    </g>
  );
};

// ---------- P3S9: "his right sleeve pulled down past his knuckles," (4–85 f) ----------
// Close on Sam's right arm: sleeve covers hand completely; knuckles hinted.
export const P3S9: React.FC<ShotProps> = ({ t, len }) => {
  const p3 = { ...idle(SAM_T.x, SAM_T.y, SAM_T.s * 1.8, { look: -0.5, armR: { a: 35, b: 65 }, x: SAM_T.x - 100, y: SAM_T.y + 100 }), ...faceAt(t, [[0, 'tired']]) };
  const cam = { cx: kf(t, [[0, SAM_T.x - 120], [len, SAM_T.x - 90]]), cy: kf(t, [[0, SAM_T.y - 140], [len, SAM_T.y - 120]]), s: kf(t, [[0, 2.55], [len, 2.55]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 30} id="ep309" glow={0.9} />
      <Hero look={SAM} pose={p3} rimId="rimR" />
      {/* sleeve covering knuckles — lump at table edge */}
      <g transform={`translate(${SAM_T.x - 40} ${SAM_T.y - 60})`}>
        <ellipse rx={60} ry={44} fill="#2A2450" stroke={INK} strokeWidth={5} />
        {/* faint knuckle bumps */}
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={-20 + i * 20} cy={-8} r={9} fill="#3A3468" stroke={INK} strokeWidth={2.5} />
        ))}
        {/* milk carton untouched beside */}
        <g transform="translate(90 20) rotate(8)">
          <rect x={-24} y={-36} width={48} height={72} rx={6} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
          <rect x={-24} y={-36} width={48} height={22} rx={6} fill="#8FD3FF" stroke={INK} strokeWidth={3} />
          <line x1={-12} y1={-8} x2={12} y2={-8} stroke="#8A93AE" strokeWidth={3} />
        </g>
      </g>
      <FloatLabel x={960} y={240} t={t - 30} text="SLEEVE DOWN" color="#F6EFDF" size={48} />
      <FloatLabel x={960} y={310} t={t - 10} text="PAST HIS KNUCKLES" color="#8A93AE" size={38} />
    </g>
  );
};

// ---------- P3S10: "refusing to open his milk carton." (5–67 f) ----------
// Milk carton; Sam's hand hovers then pulls away; carton stays shut.
export const P3S10: React.FC<ShotProps> = ({ t, len }) => {
  const reach = Math.sin(clamp((t - 20) / 40) * Math.PI);
  const p3 = { ...idle(SAM_T.x - 40, SAM_T.y + 60, SAM_T.s * 1.5, { look: -0.6, armR: { a: -20 - reach * 30, b: -50 - reach * 20 } }), ...faceAt(t, [[0, 'tired']]) };
  const cam = { cx: kf(t, [[0, SAM_T.x - 80], [len, SAM_T.x - 60]]), cy: kf(t, [[0, SAM_T.y - 60], [len, SAM_T.y - 40]]), s: kf(t, [[0, 2.75], [len, 2.75]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 60} id="ep310" glow={0.85} />
      <Hero look={SAM} pose={p3} rimId="rimR" />
      {/* milk carton on table */}
      <g transform={`translate(${SAM_T.x + 60} ${SAM_T.y - 40}) rotate(${Math.sin(t * 0.1) * 2})`}>
        <rect x={-26} y={-40} width={52} height={80} rx={6} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
        <rect x={-26} y={-40} width={52} height={24} rx={6} fill="#8FD3FF" stroke={INK} strokeWidth={3} />
        {/* sealed top — no opening */}
        <line x1={-14} y1={-30} x2={14} y2={-30} stroke="#8A93AE" strokeWidth={3} />
        <text x={0} y={30} textAnchor="middle" fontSize={16} fill="#8A93AE" fontWeight={700} fontFamily="monospace">MILK</text>
      </g>
      {/* reach-then-withdraw ghost hand */}
      {reach > 0.1 ? (
        <g transform={`translate(${SAM_T.x + 60 - reach * 60} ${SAM_T.y - 10 - reach * 30})`} opacity={reach * 0.8}>
          <ellipse rx={22} ry={28} fill="#E8B48A" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      <FloatLabel x={960} y={240} t={t - 20} text="UNOPENED" color="#8FD3FF" size={50} />
      <Tag x={960} y={310} t={t - 5} text="REFUSING" w={180} />
    </g>
  );
};

// ---------- P3S11: "Across the cafeteria," (9–45 f) ----------
// Wide; line-of-sight from ME's table across to Coach.
export const P3S11: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, {}, [[0, 'neutral']]);
  const p2 = mayaP(t, {}, [[0, 'happy']]);
  const cam = { cx: kf(t, [[0, 900], [len, 1000]]), cy: kf(t, [[0, 640], [len, 600]]), s: kf(t, [[0, 0.925], [len, 0.925]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 90} id="ep311" glow={1.0} />
      <CafTable x={660} y={920} s={0.9} />
      <Hero look={ME} pose={p1} rimId="rimL" />
      <Hero look={MAYA} pose={p2} rimId="rimR" />
      {/* sight-line dashed */}
      <path d="M 750 800 Q 1000 600 1180 780" fill="none" stroke="#8FD3FF" strokeWidth={3} strokeDasharray="12 10" opacity={0.5} markerEnd="url(#cafArr)" />
      <defs><marker id="cafArr" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="#8FD3FF" /></marker></defs>
      <FloatLabel x={960} y={270} t={t - 20} text="ACROSS THE CAFETERIA" color="#F6EFDF" size={46} />
    </g>
  );
};

// ---------- P3S12: "Coach Rivera was watching him with narrowed eyes." (11–98 f) ----------
// Coach close-up; narrowed eyes (glint); gaze locked on Sam (dashed line).
export const P3S12: React.FC<ShotProps> = ({ t, len }) => {
  const p = { ...idle(COACH_P.x, COACH_P.y, COACH_P.s * 1.4, { look: 0.5, headTilt: -3, armR: { a: -15, b: -20 } }), ...faceAt(t, [[0, 'neutral'], [60, 'shock']]) };
  const cam = { cx: kf(t, [[0, COACH_P.x], [len, COACH_P.x - 40]]), cy: kf(t, [[0, COACH_P.y - 160], [len, COACH_P.y - 140]]), s: kf(t, [[0, 2.15], [len, 2.15]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 120} id="ep312" glow={0.8} />
      <Hero look={COACH} pose={p} rimId="rimR" />
      {/* narrowed eyes — extra lid lines */}
      <g stroke={INK} strokeWidth={4} fill="none" opacity={0.8}>
        <path d={`M ${COACH_P.x - 60} ${COACH_P.y - 240} q 18 -10 36 0`} />
        <path d={`M ${COACH_P.x + 24} ${COACH_P.y - 240} q 18 -10 36 0`} />
      </g>
      {/* gaze line to Sam */}
      <path d={`M ${COACH_P.x - 80} ${COACH_P.y - 230} Q ${COACH_P.x - 300} ${COACH_P.y - 100} ${SAM_T.x - 200} ${SAM_T.y - 60}`} fill="none" stroke="#FF9E7A" strokeWidth={4} strokeDasharray="10 8" opacity={0.6} markerEnd="url(#gazeArr)" />
      <defs><marker id="gazeArr" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="#FF9E7A" /></marker></defs>
      {/* Sam tiny at end of gaze */}
      <Hero look={SAM} pose={{ ...idle(SAM_T.x, SAM_T.y, SAM_T.s, { look: 0.5 }), ...faceAt(t, [[0, 'tired']]) }} rimId="rimL" />
      <FloatLabel x={960} y={240} t={t - 40} text="COACH RIVERA" color="#F6EFDF" size={46} />
      <Tag x={960} y={310} t={t - 15} text="NARROWED EYES" w={260} />
    </g>
  );
};

// ---------- P3S13: "If he plays tomorrow, I told Maya," (25–94 f) ----------
// Back to ME+Maya; ME leans in whispering; Say bubble.
export const P3S13: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.6, headTilt: 6, armR: { a: -20, b: -40 } }, [[0, 'worried']]);
  const p2 = mayaP(t, { look: -0.5 }, [[0, 'neutral'], [60, 'worried']]);
  const cam = { cx: kf(t, [[0, 700], [len, 660]]), cy: kf(t, [[0, 620], [len, 590]]), s: kf(t, [[0, 1.325], [len, 1.325]]) };
  const [mx, my] = scr(cam.cx, cam.cy, cam.s, M_P.x, M_P.y - 250);
  return (
    <>
      <g transform={camT(cam.cx, cam.cy, cam.s)}>
        <Cafeteria t={t + 150} id="ep313" glow={0.9} />
        <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
        <Hero look={ME} pose={p1} rimId="rimR" />
        <Hero look={MAYA} pose={p2} rimId="rimL" />
        {/* Maya's dandelion over her tray */}
        <Floaty x={A_P.x + 30} y={A_P.y - 160} t={t} s={0.7} ph={2}>
          <DandelionProp s={0.9} t={t} />
        </Floaty>
      </g>
      <Say x={mx + 60} y={my - 90} tx={mx} ty={my + 10} text="IF HE PLAYS TOMORROW…" at={26} until={len - 4} t={t} fs={36} maxW={480} />
    </>
  );
};

// ---------- P3S14: "who was sitting next to me with a glowing dandelion seed bobbing happily above her lunch tray," (6–147 f) ----------
// Close on Maya + dandelion; it glows warm, seeds drift.
export const P3S14: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = mayaP(t, { look: 0.4, headTilt: -4 }, [[0, 'happy'], [80, 'happy']]);
  const p1 = meP(t, {}, [[0, 'neutral']]);
  const cam = { cx: kf(t, [[0, A_P.x + 80], [len, A_P.x + 60]]), cy: kf(t, [[0, A_P.y - 140], [len, A_P.y - 120]]), s: kf(t, [[0, 2.05], [len, 2.05]]) };
  const dx = A_P.x + 40 + Math.sin(t * 0.12) * 10;
  const dy = A_P.y - 180 + Math.cos(t * 0.15) * 8;
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 180} id="ep314" glow={1.3} />
      {/* lunch tray */}
      <g transform={`translate(${A_P.x + 80} ${A_P.y + 30})`}>
        <rect x={-80} y={-30} width={160} height={60} rx={10} fill="#8A93AE" stroke={INK} strokeWidth={4} />
        <circle cx={-40} cy={0} r={18} fill="#E8C86A" stroke={INK} strokeWidth={3} />
        <rect x={10} y={-16} width={50} height={32} rx={6} fill="#C96F4A" stroke={INK} strokeWidth={3} />
      </g>
      <Hero look={MAYA} pose={p2} rimId="rimL" />
      <Hero look={ME} pose={{ ...p1, x: M_P.x + 140, y: M_P.y + 30, scale: 0.8 }} rimId="rimR" />
      <Floaty x={dx} y={dy} t={t} s={0.9} ph={2}>
        <Glow x={0} y={0} r={60} o={0.5} kind="warm" />
        <DandelionProp s={1.1} t={t} />
      </Floaty>
      {/* drifting seeds */}
      {[0, 1, 2, 3].map((i) => {
        const ph = (t * 0.2 + i * 0.3) % 1;
        return <circle key={i} cx={dx + ph * 60 - 30} cy={dy - ph * 50 + i * 8} r={3} fill="#FFE9A0" opacity={(1 - ph) * 0.8} />;
      })}
      <FloatLabel x={960} y={250} t={t - 50} text="MAYA'S DANDELION" color="#FFE9A0" size={44} />
    </g>
  );
};

// ---------- P3S15: "he's going to shatter his wrist." (5–62 f) ----------
// ME's fear spikes: his chain-watch glows red; thought of wrist cracking.
export const P3S15: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.5, headTilt: 8 }, [[0, 'worried'], [len, 'shock']]);
  const p2 = mayaP(t, { look: -0.4 }, [[0, 'neutral']]);
  const cam = { cx: kf(t, [[0, 700], [len, 680]]), cy: kf(t, [[0, 620], [len, 590]]), s: kf(t, [[0, 1.45], [len, 1.45]]) };
  const [ex, ey] = [M_P.x + 40, M_P.y - 200];
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 210} id="ep315" glow={0.85} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={MAYA} pose={p2} rimId="rimL" />
      {/* watch = his fear now — chain + red glow */}
      <Floaty x={ex} y={ey + Math.sin(t * 0.14) * 6} t={t} s={0.8} ph={1}>
        <Glow x={0} y={0} r={55} o={0.45} kind="red" />
        <WatchProp kind="chain" s={1} t={t} needle={t * 0.05} />
      </Floaty>
      {/* crack lines on imagined wrist */}
      <g opacity={clamp((t - 20) / 20)}>
        <path d={`M ${M_P.x + 200} ${M_P.y - 120} l 30 24 l -24 20 l 30 26`} stroke="#FF6A5A" strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      <FloatLabel x={960} y={260} t={t - 30} text="SHATTER HIS WRIST" color="#FF9E7A" size={46} />
    </g>
  );
};

// ---------- P3S16: "Maya poked her dandelion seed with a fry." (20–87 f) ----------
// Fry pokes the dandelion; it wobbles, sends seeds flying happily.
export const P3S16: React.FC<ShotProps> = ({ t, len }) => {
  const poke = easeOut(clamp((t - 20) / 15));
  const p2 = mayaP(t, { look: 0.5, armR: { a: -30 - poke * 25, b: -50 } }, [[0, 'happy']]);
  const p1 = meP(t, {}, [[0, 'neutral']]);
  const cam = { cx: kf(t, [[0, A_P.x + 60], [len, A_P.x + 40]]), cy: kf(t, [[0, A_P.y - 120], [len, A_P.y - 100]]), s: kf(t, [[0, 1.95], [len, 1.95]]) };
  const dx = A_P.x + 40 + Math.sin(t * 0.12) * 10 + poke * 14;
  const dy = A_P.y - 180 + Math.cos(t * 0.15) * 8;
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 240} id="ep316" glow={1.1} />
      <Hero look={MAYA} pose={p2} rimId="rimL" />
      <Hero look={ME} pose={{ ...p1, x: M_P.x + 160, y: M_P.y + 40, scale: 0.8 }} rimId="rimR" />
      <Floaty x={dx} y={dy} t={t} s={0.85} ph={2}>
        <DandelionProp s={1} t={t} />
      </Floaty>
      {/* fry */}
      <g transform={`translate(${dx - 50 - poke * 20} ${dy + 60 + poke * 10}) rotate(${poke * 40})`} opacity={clamp((t - 15) / 10)}>
        <rect x={-8} y={-60} width={16} height={80} rx={8} fill="#E8C86A" stroke={INK} strokeWidth={3} />
      </g>
      {/* seeds burst on poke */}
      {poke > 0.8 ? [0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2, d = (t - 35) * 3;
        return <circle key={i} cx={dx + Math.cos(a) * d} cy={dy + Math.sin(a) * d * 0.6 - d * 0.4} r={3} fill="#FFE9A0" opacity={clamp(1 - d / 80)} />;
      }) : null}
      <FloatLabel x={960} y={250} t={t - 40} text="POKED WITH A FRY" color="#FFE9A0" size={42} />
    </g>
  );
};

export const p3c2Shots: ShotMap = {
  P3S8, P3S9, P3S10, P3S11, P3S12, P3S13, P3S14, P3S15, P3S16,
};
