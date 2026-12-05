import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p5c1 — the transfer. P5S1–P5S10 (~35 s).
// The watch clicks, snaps open; a blue spark arcs across the cafeteria onto Sam's
// collar; a silver WhistleProp materializes at his left ear (silent, waiting).
// Sam reaches for it; Coach walks over arms crossed; "Let me see your right hand, Sam."

const {
  ME, SAM, COACH, Cafeteria, CafTable, WatchProp, WhistleProp, Floaty, FloatLabel, Tag,
  Hero, Glow, Dust, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt, idle, walkPose,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle,
} = K;

const M_P = { x: 700, y: 980, s: 0.95 };
const SAM_P = { x: 1420, y: 880, s: 0.95 };

const meP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(M_P.x, M_P.y, M_P.s, { look: 0.6, ...extra }),
  ...faceAt(t, expr),
});
const samP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(SAM_P.x, SAM_P.y, SAM_P.s, { look: -0.5, ...extra }),
  ...faceAt(t, expr),
});

const TwoShot: React.FC<{ t: number; len: number; me: Pose; sam: Pose; id: string; camS?: number; camDY?: number }> = ({ t, len, me, sam, id, camS = 0.95, camDY = 0 }) => {
  const cam = { cx: kf(t, [[0, 1010], [len, 1000]]), cy: kf(t, [[0, 620 + camDY], [len, 590 + camDY]]), s: kf(t, [[0, camS], [len, camS * 1.025]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 620} id={id} glow={0.8} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      <Hero look={ME} pose={me} rimId="rimR" />
      <Hero look={SAM} pose={sam} rimId="rimL" />
    </g>
  );
};

// ---------- P5S1: "the antique pocket watch gave a sudden, sharp click." (5–107 f) ----------
// Macro on watch: CLICK — lid snaps, gear glint.
export const P5S1: React.FC<ShotProps> = ({ t, len }) => {
  const clickK = easeOut(clamp((t - 5) / 18));
  const p1 = meP(t, { look: 0.5 }, [[0, 'worried'], [60, 'shock']]);
  const [ex, ey] = [M_P.x + 45, M_P.y - 210];
  const cam = { cx: kf(t, [[0, M_P.x + 80], [len, M_P.x + 60]]), cy: kf(t, [[0, M_P.y - 160], [len, M_P.y - 140]]), s: kf(t, [[0, 2.6], [len, 2.75]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 640} id="ep501" glow={0.8} />
      <Hero look={ME} pose={{ ...p1, x: M_P.x - 160, y: M_P.y + 100, scale: 1.6 }} rimId="rimR" />
      <Floaty x={ex - 120} y={ey} t={t} s={1.4} ph={1}>
        <WatchProp kind="chain" s={1} t={t} open={clickK} tick={clickK > 0.8 ? 1 : 0} needle={t * 0.1} />
      </Floaty>
      {/* click burst */}
      {t > 8 && t < 40 ? (
        <g transform={`translate(${ex - 100} ${ey}) scale(${0.5 + clamp((t - 8) / 10)})`} opacity={1 - clamp((t - 25) / 15)}>
          {Array.from({ length: 6 }, (_, i) => {
            const a = (i / 6) * Math.PI * 2;
            return <line key={i} x1={Math.cos(a) * 50} y1={Math.sin(a) * 50} x2={Math.cos(a) * 90} y2={Math.sin(a) * 90} stroke="#FFE9A0" strokeWidth={6} strokeLinecap="round" />;
          })}
        </g>
      ) : null}
      <ClickRing x={ex - 100} y={ey} t={t > 8 ? (t - 8) * 0.9 : -99} color="#FFE9A0" />
      <FloatLabel x={960} y={220} t={t - 40} text="CLICK" color="#FFE9A0" size={60} />
    </g>
  );
};

// ---------- P5S2: "Instead of shrinking, it snapped open," (13–88 f) ----------
// Watch lid flips open fully; gears visible spinning.
export const P5S2: React.FC<ShotProps> = ({ t, len }) => {
  const openK = easeOut(clamp((t - 13) / 30));
  const p1 = meP(t, { look: 0.5 }, [[0, 'worried'], [60, 'shock']]);
  const [ex, ey] = [M_P.x + 45, M_P.y - 210];
  const cam = { cx: kf(t, [[0, M_P.x + 80], [len, M_P.x + 50]]), cy: kf(t, [[0, M_P.y - 160], [len, M_P.y - 130]]), s: kf(t, [[0, 2.8], [len, 3]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 670} id="ep502" glow={0.75} />
      <Hero look={ME} pose={{ ...p1, x: M_P.x - 160, y: M_P.y + 100, scale: 1.7 }} rimId="rimR" />
      <Floaty x={ex - 120} y={ey} t={t} s={1.5} ph={1}>
        <WatchProp kind="chain" s={1} t={t} open={openK} tick={1} needle={t * 0.15} />
      </Floaty>
      {/* gears inside */}
      {openK > 0.6 ? [0, 1, 2].map((i) => {
        const a = t * 0.3 + i * 2.1;
        return (
          <g key={i} transform={`translate(${ex - 100 + Math.cos(a) * 20} ${ey - 50 + Math.sin(a) * 14}) rotate(${t * 20 + i * 60})`} opacity={openK}>
            <circle r={10} fill="none" stroke="#8A93AE" strokeWidth={3} />
            {[0, 1, 2].map((j) => <line key={j} x1={0} y1={0} x2={Math.cos((j / 3) * Math.PI * 2) * 14} y2={Math.sin((j / 3) * Math.PI * 2) * 14} stroke="#8A93AE" strokeWidth={3} />)}
          </g>
        );
      }) : null}
      <FloatLabel x={960} y={220} t={t - 50} text="SNAPPED OPEN" color="#FFE9A0" size={54} />
      {/* NOT shrinking — crossed arrow */}
      <g transform="translate(960 300)" opacity={0.8}>
        <line x1={-30} y1={30} x2={30} y2={-30} stroke="#8A93AE" strokeWidth={5} />
        <path d="M -30 30 L -10 30 M 30 -30 L 10 -30" stroke="#8A93AE" strokeWidth={5} />
      </g>
    </g>
  );
};

// ---------- P5S3: "and a tiny glowing blue spark jumped from the gears straight across the cafeteria," (3–156 f) ----------
// THE spark: blue orb arcs from ME's ear across to Sam's collar — big move, camera pans.
export const P5S3: React.FC<ShotProps> = ({ t, len }) => {
  const flyK = clamp((t - 3) / 120);
  const p1 = meP(t, { look: 0.5 }, [[0, 'shock'], [100, 'worried']]);
  const p2 = samP(t, {}, [[0, 'tired'], [100, 'shock']]);
  const cam = { cx: kf(t, [[0, 800], [60, 950], [len, 1100]]), cy: kf(t, [[0, 620], [60, 600], [len, 580]]), s: kf(t, [[0, 1.3], [60, 1.2], [len, 1.3]]) };
  const [sx0, sy0] = [M_P.x + 45, M_P.y - 210];
  const [sx1, sy1] = [SAM_P.x - 30, SAM_P.y - 150];
  // arc path
  const mx = (sx0 + sx1) / 2, my = Math.min(sy0, sy1) - 200;
  const sparkX = (1 - flyK) * (1 - flyK) * sx0 + 2 * (1 - flyK) * flyK * mx + flyK * flyK * sx1;
  const sparkY = (1 - flyK) * (1 - flyK) * sy0 + 2 * (1 - flyK) * flyK * my + flyK * flyK * sy1;
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 700} id="ep503" glow={0.85} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* spark trail */}
      {flyK > 0 && flyK < 1 ? (
        <g>
          <path d={`M ${sx0} ${sy0} Q ${mx} ${my} ${sparkX} ${sparkY}`} fill="none" stroke="#8FD3FF" strokeWidth={5} strokeDasharray="12 10" opacity={0.8} />
          <Glow x={sparkX} y={sparkY} r={50} o={0.9} kind="cool" />
          <circle cx={sparkX} cy={sparkY} r={14} fill="#EAF6FF" stroke="#8FD3FF" strokeWidth={4} />
          {/* spark particles */}
          {[0, 1, 2].map((i) => {
            const bk = clamp(flyK - i * 0.05);
            const bx = (1 - bk) * (1 - bk) * sx0 + 2 * (1 - bk) * bk * mx + bk * bk * sparkX;
            const by = (1 - bk) * (1 - bk) * sy0 + 2 * (1 - bk) * bk * my + bk * bk * sparkY;
            return <circle key={i} cx={bx + Math.sin(t * 0.5 + i) * 10} cy={by + Math.cos(t * 0.4 + i) * 8} r={5} fill="#BFE6FF" opacity={0.9 - i * 0.2} />;
          })}
        </g>
      ) : null}
      {/* watch still open at ME */}
      <Floaty x={sx0} y={sy0} t={t} s={0.85} ph={1}>
        <WatchProp kind="chain" s={1} t={t} open={1} needle={t * 0.15} />
      </Floaty>
      <FloatLabel x={960} y={240} t={t - 60} text="A BLUE SPARK" color="#8FD3FF" size={52} />
      <FloatLabel x={960} y={310} t={t - 30} text="ACROSS THE CAFETERIA" color="#F6EFDF" size={40} />
    </g>
  );
};

// ---------- P5S4: "landing right on Sam's collar." (11–68 f) ----------
// Spark lands on Sam's collar — poof; his collar glows.
export const P5S4: React.FC<ShotProps> = ({ t, len }) => {
  const landK = easeOut(clamp((t - 11) / 30));
  const poof = clamp((t - 40) / 20);
  const p2 = samP(t, { look: -0.3, headTilt: -6 }, [[0, 'shock'], [60, 'worried']]);
  const p1 = meP(t, {}, [[0, 'shock']]);
  const cam = { cx: kf(t, [[0, SAM_P.x - 200], [len, SAM_P.x - 150]]), cy: kf(t, [[0, SAM_P.y - 160], [len, SAM_P.y - 140]]), s: kf(t, [[0, 1.8], [len, 1.95]]) };
  const collar: [number, number] = [SAM_P.x - 20, SAM_P.y - 170];
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 760} id="ep504" glow={0.8} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      <Hero look={SAM} pose={p2} rimId="rimR" />
      <Hero look={ME} pose={{ ...p1, x: M_P.x - 200, y: M_P.y + 60, scale: 0.9 }} rimId="rimL" />
      {/* spark landing */}
      {landK > 0 && landK < 1 ? (
        <g transform={`translate(${collar[0]} ${collar[1]}) scale(${landK})`}>
          <Glow x={0} y={0} r={60} o={0.9} kind="cool" />
          <circle r={16} fill="#EAF6FF" stroke="#8FD3FF" strokeWidth={5} />
        </g>
      ) : null}
      {/* poof */}
      {poof > 0 && poof < 1 ? [0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + t * 0.1;
        return <circle key={i} cx={collar[0] + Math.cos(a) * poof * 60} cy={collar[1] + Math.sin(a) * poof * 40} r={8 * (1 - poof)} fill="#BFE6FF" opacity={(1 - poof) * 0.8} />;
      }) : null}
      {/* collar glow lingering */}
      {landK >= 1 ? <Glow x={collar[0]} y={collar[1]} r={45} o={0.4} kind="cool" /> : null}
      <ClickRing x={collar[0]} y={collar[1]} t={t > 40 ? (t - 40) * 0.8 : -99} color="#8FD3FF" />
      <FloatLabel x={960} y={230} t={t - 40} text="ON HIS COLLAR" color="#8FD3FF" size={52} />
    </g>
  );
};

// ---------- P5S5: "A miniature silver whistle materialized beside Sam's left ear." (22–152 f) ----------
// WhistleProp fades in at Sam's left ear; he doesn't notice yet.
export const P5S5: React.FC<ShotProps> = ({ t, len }) => {
  const mat = easeOut(clamp((t - 22) / 50));
  const p2 = samP(t, { look: -0.3 }, [[0, 'tired'], [100, 'shock']]);
  const p1 = meP(t, {}, [[0, 'shock'], [80, 'worried']]);
  const cam = { cx: kf(t, [[0, 1050], [len, 1020]]), cy: kf(t, [[0, 620], [len, 585]]), s: kf(t, [[0, 1.2], [len, 1.35]]) };
  const [wx, wy] = [SAM_P.x - 50, SAM_P.y - 230];
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 800} id="ep505" glow={0.85} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* whistle materializing */}
      <g opacity={mat}>
        <Floaty x={wx + Math.sin(t * 0.14) * 5} y={wy + Math.cos(t * 0.12) * 5} t={t} s={0.75} ph={2}>
          <Glow x={0} y={0} r={50} o={0.4 * mat} kind="cool" />
          <WhistleProp s={1} t={t} spin={Math.sin(t * 0.2) * 8} />
        </Floaty>
      </g>
      {/* materialize sparkles */}
      {mat > 0 && mat < 1 ? [0, 1, 2].map((i) => (
        <K.Twinkle key={i} x={wx + Math.cos(t + i) * 30} y={wy + Math.sin(t + i) * 24} t={t - i * 8} s={0.7} color="#C8CCD8" />
      )) : null}
      <FloatLabel x={960} y={260} t={t - 80} text="SILVER WHISTLE" color="#C8CCD8" size={52} />
      <FloatLabel x={960} y={330} t={t - 40} text="BESIDE HIS EAR" color="#F6EFDF" size={40} />
    </g>
  );
};

// ---------- P5S6: "It didn't make a sound, just hovered there, waiting." (14–109 f) ----------
// Whistle hangs motionless-ish; "no sound" = crossed speaker icon.
export const P5S6: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = samP(t, { look: -0.4 }, [[0, 'tired'], [80, 'worried']]);
  const p1 = meP(t, {}, [[0, 'worried']]);
  const cam = { cx: kf(t, [[0, SAM_P.x - 150], [len, SAM_P.x - 120]]), cy: kf(t, [[0, SAM_P.y - 140], [len, SAM_P.y - 120]]), s: kf(t, [[0, 1.9], [len, 2.05]]) };
  const [wx, wy] = [SAM_P.x - 50, SAM_P.y - 230];
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 850} id="ep506" glow={0.8} />
      <Hero look={SAM} pose={{ ...p2, x: SAM_P.x - 100, y: SAM_P.y + 80, scale: 1.4 }} rimId="rimL" />
      <Hero look={ME} pose={{ ...p1, x: M_P.x - 300, y: M_P.y + 80, scale: 1.0 }} rimId="rimR" />
      <Floaty x={wx - 100} y={wy - 80} t={t} s={1.1} ph={2}>
        <WhistleProp s={1.1} t={t} spin={Math.sin(t * 0.15) * 5} />
      </Floaty>
      {/* silence symbol */}
      <g transform={`translate(${wx - 160} ${wy - 140})`} opacity={0.8}>
        <rect x={-40} y={-30} width={80} height={60} rx={10} fill="#F6EFDF" stroke={INK} strokeWidth={4} />
        <path d="M -20 -10 L 0 -10 L 16 6 L 16 -20 L 26 -20 L 26 14 L -20 14 Z" fill={INK} transform="translate(0 -2)" />
        <line x1={-26} y1={-36} x2={26} y2={36} stroke="#B4543F" strokeWidth={6} strokeLinecap="round" />
      </g>
      {/* waiting dots */}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={wx - 80 + i * 24} cy={wy + 60 + Math.sin(t * 0.3 + i) * 4} r={5} fill="#C8CCD8" opacity={0.4 + 0.3 * Math.sin(t * 0.4 + i)} />
      ))}
      <FloatLabel x={960} y={230} t={t - 60} text="NO SOUND" color="#8A93AE" size={50} />
      <FloatLabel x={960} y={300} t={t - 30} text="WAITING" color="#C8CCD8" size={44} />
    </g>
  );
};

// ---------- P5S7: "Sam reached up instinctively, his fingers brushing the empty air where the whistle floated." (13–151 f) ----------
// Sam's hand rises, fingers close on air; whistle unaffected, keeps hovering.
export const P5S7: React.FC<ShotProps> = ({ t, len }) => {
  const reachK = easeInOut(clamp((t - 13) / 60));
  const grabK = clamp((t - 80) / 30);
  const p2 = poseAt(t, [
    { f: 0, p: samP(0, { look: -0.4 }, [[0, 'tired']]) },
    { f: 60, p: { look: -0.2, armR: { a: -90, b: -50 }, headTilt: -6 } },
    { f: len, p: { armR: { a: -70, b: -60 }, headTilt: -8 } },
  ]);
  const pp2 = { ...p2, ...faceAt(t, [[0, 'tired'], [70, 'shock'], [len, 'worried']]) };
  const cam = { cx: kf(t, [[0, SAM_P.x - 120], [len, SAM_P.x - 140]]), cy: kf(t, [[0, SAM_P.y - 150], [len, SAM_P.y - 130]]), s: kf(t, [[0, 1.7], [len, 1.85]]) };
  const [wx, wy] = [SAM_P.x - 50, SAM_P.y - 230];
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 900} id="ep507" glow={0.8} />
      <Hero look={SAM} pose={pp2} rimId="rimL" />
      <Hero look={ME} pose={{ ...meP(t, {}, [[0, 'worried']]), x: M_P.x - 320, y: M_P.y + 60, scale: 0.95 }} rimId="rimR" />
      {/* hand reaching — big at frame */}
      {reachK > 0 ? (
        <g transform={`translate(${SAM_P.x - 120 - reachK * 60} ${SAM_P.y - 200 - reachK * 80}) rotate(${-30 + grabK * 20})`} opacity={reachK}>
          <ellipse rx={26} ry={32} fill="#E8B48A" stroke={INK} strokeWidth={5} />
          {/* fingers */}
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={-16 + i * 11} y1={-24} x2={-18 + i * 12} y2={-52 - grabK * 8} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          ))}
          {/* closing on air — no whistle */}
        </g>
      ) : null}
      {/* whistle keeps hovering — unaffected */}
      <Floaty x={wx} y={wy + Math.sin(t * 0.13) * 5} t={t} s={0.9} ph={2}>
        <WhistleProp s={1} t={t} spin={Math.sin(t * 0.18) * 6} />
      </Floaty>
      {/* "empty air" dashed circle where he grabbed */}
      <ellipse cx={wx} cy={wy} rx={50} ry={40} fill="none" stroke="#8A93AE" strokeWidth={3} strokeDasharray="8 8" opacity={grabK * 0.7} />
      <FloatLabel x={960} y={230} t={t - 90} text="EMPTY AIR" color="#8A93AE" size={50} />
      <ClickRing x={wx} y={wy} t={t > 80 ? (t - 80) * 0.8 : -99} color="#C8CCD8" />
    </g>
  );
};

// ---------- P5S8: "He looked at Coach Rivera, who had walked over, arms crossed," (0–100 f) ----------
// Coach arrives frame right, arms crossed; Sam turns to him.
export const P5S8: React.FC<ShotProps> = ({ t, len }) => {
  const arriveK = easeOut(clamp((t - 20) / 50));
  const p2 = samP(t, { look: 0.4 * arriveK - 0.2, headTilt: 4 }, [[0, 'tired'], [60, 'worried']]);
  const COACH_P = { x: 1560, y: 800, s: 1.05 };
  const p3 = { ...idle(COACH_P.x, COACH_P.y, COACH_P.s, { look: -0.5, armL: { a: -55, b: -70 }, armR: { a: 55, b: 70 } }), ...faceAt(t, [[0, 'neutral'], [60, 'neutral']]) };
  const cam = { cx: kf(t, [[0, 1150], [len, 1180]]), cy: kf(t, [[0, 610], [len, 580]]), s: kf(t, [[0, 1.15], [len, 1.3]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 950} id="ep508" glow={0.75} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      <Hero look={COACH} pose={p3} rimId="rimR" />
      {/* whistle still there */}
      <Floaty x={SAM_P.x - 50} y={SAM_P.y - 230} t={t} s={0.7} ph={2}>
        <WhistleProp s={1} t={t} />
      </Floaty>
      {/* arms crossed indicator */}
      <path d={`M ${COACH_P.x - 70} ${COACH_P.y - 160} Q ${COACH_P.x} ${COACH_P.y - 130} ${COACH_P.x + 70} ${COACH_P.y - 160}`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" opacity={0.85} />
      <FloatLabel x={960} y={250} t={t - 70} text="COACH RIVERA" color="#F6EFDF" size={48} />
      <FloatLabel x={960} y={320} t={t - 30} text="ARMS CROSSED" color="#8A93AE" size={40} />
    </g>
  );
};

// ---------- P5S9: "his expression unreadable." (9–46 f) ----------
// Close on Coach's face: neutral, no read; question mark icon.
export const P5S9: React.FC<ShotProps> = ({ t, len }) => {
  const COACH_P = { x: 1500, y: 780, s: 1.3 };
  const p3 = { ...idle(COACH_P.x, COACH_P.y, COACH_P.s, { look: -0.3 }), ...faceAt(t, [[0, 'neutral'], [30, 'neutral']]) };
  const cam = { cx: kf(t, [[0, COACH_P.x], [len, COACH_P.x - 20]]), cy: kf(t, [[0, COACH_P.y - 140], [len, COACH_P.y - 120]]), s: kf(t, [[0, 2.4], [len, 2.55]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 980} id="ep509" glow={0.7} />
      <Hero look={COACH} pose={p3} rimId="rimR" />
      {/* unreadable = flat line mouth + no brows */}
      <line x1={COACH_P.x - 30} y1={COACH_P.y - 190} x2={COACH_P.x + 30} y2={COACH_P.y - 190} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      {/* question mark */}
      <text x={COACH_P.x + 120} y={COACH_P.y - 280} fontSize={80} fill="#8A93AE" fontWeight={700} fontFamily="'Segoe Print',cursive" opacity={0.8}>?</text>
      <FloatLabel x={960} y={240} t={t - 30} text="UNREADABLE" color="#8A93AE" size={52} />
    </g>
  );
};

// ---------- P5S10: "Let me see your right hand, Sam," (16–70 f) ----------
// Coach's line — gentle but firm; Say bubble.
export const P5S10: React.FC<ShotProps> = ({ t, len }) => {
  const COACH_P = { x: 1560, y: 800, s: 1.05 };
  const p3 = { ...idle(COACH_P.x, COACH_P.y, COACH_P.s, { look: -0.5, armL: { a: -55, b: -70 }, armR: { a: 55, b: 70 } }), ...faceAt(t, [[0, 'neutral'], [40, 'happy']]) };
  const p2 = samP(t, { look: 0.3 }, [[0, 'worried']]);
  const cam = { cx: kf(t, [[0, 1200], [len, 1180]]), cy: kf(t, [[0, 600], [len, 570]]), s: kf(t, [[0, 1.2], [len, 1.35]]) };
  const [cx2, cy2] = scr(cam.cx, cam.cy, cam.s, COACH_P.x, COACH_P.y - 260);
  return (
    <>
      <g transform={camT(cam.cx, cam.cy, cam.s)}>
        <Cafeteria t={t + 1010} id="ep510" glow={0.75} />
        <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
        <Hero look={SAM} pose={p2} rimId="rimL" />
        <Hero look={COACH} pose={p3} rimId="rimR" />
        <Floaty x={SAM_P.x - 50} y={SAM_P.y - 230} t={t} s={0.7} ph={2}>
          <WhistleProp s={1} t={t} />
        </Floaty>
      </g>
      <Say x={cx2 + 80} y={cy2 - 90} tx={cx2} ty={cy2 + 10} text="LET ME SEE YOUR RIGHT HAND, SAM." at={18} until={len - 4} t={t} fs={38} maxW={560} />
      {/* gesture: coach's hand extends toward Sam's right side */}
      <g transform={`translate(${cx2 + 180} ${cy2 + 80}) rotate(20)`} opacity={clamp((t - 40) / 15)}>
        <path d="M 0 0 L 60 -10 L 55 30 L 10 25 Z" fill="#E8B48A" stroke={INK} strokeWidth={4} />
      </g>
    </>
  );
};

export const p5c1Shots: ShotMap = {
  P5S1, P5S2, P5S3, P5S4, P5S5, P5S6, P5S7, P5S8, P5S9, P5S10,
};
