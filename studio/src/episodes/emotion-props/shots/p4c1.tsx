import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p4c1 — the fifth-period bell. P4S1–P4S12 (~40 s).
// Cafeteria. BellProp rings over the serving line; trays rattle. SAM stands stiff,
// lopsided; his right hand brushes a bench edge → wince (P4S6). ME notices (P4S8),
// stands before his legs can stop him (P4S10), voice cracks (P4S11–12).

const {
  ME, SAM, COACH, Cafeteria, CafTable, BellProp, WatchProp, Floaty, FloatLabel, Tag,
  Hero, Glow, Dust, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt, idle, walkPose, walkPhase,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle,
} = K;

const M_P = { x: 700, y: 980, s: 0.95 };
const SAM_P = { x: 1420, y: 880, s: 0.95 };
const BENCH = { x: 1560, y: 960 };

const meP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(M_P.x, M_P.y, M_P.s, { look: 0.4, ...extra }),
  ...faceAt(t, expr),
});
const samP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(SAM_P.x, SAM_P.y, SAM_P.s, { look: -0.4, ...extra }),
  ...faceAt(t, expr),
});

/** Cafeteria bench row. */
const Bench: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-16} width={220} height={22} rx={8} fill="#8A6A3A" stroke={INK} strokeWidth={4} />
    <rect x={-90} y={6} width={18} height={70} fill="#5A4A2A" />
    <rect x={72} y={6} width={18} height={70} fill="#5A4A2A" />
  </g>
);

/** Tray clatter particles — little rectangles that jump on the bell. */
const TrayClatter: React.FC<{ t: number; x: number; y: number; n?: number }> = ({ t, x, y, n = 5 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const j = Math.abs(Math.sin(t * 0.9 + i * 1.9)) * (i % 2 ? 14 : -10);
      return <rect key={i} x={x + i * 34 - 60} y={y - 26 + j * 0.4} width={30} height={8} rx={3} fill="#C8CCD8" stroke={INK} strokeWidth={2} transform={`rotate(${j * 2} ${x + i * 34 - 45} ${y - 22})`} />;
    })}
  </g>
);

// ---------- P4S1: "The bell for fifth period rang, a sharp," (17–99 f) ----------
// BellProp above serving line; first ring pulse.
export const P4S1: React.FC<ShotProps> = ({ t, len }) => {
  const ringK = easeOut(clamp((t - 17) / 20));
  const p1 = meP(t, {}, [[0, 'neutral']]);
  const p2 = samP(t, {}, [[0, 'neutral']]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 980]]), kf(t, [[0, 600], [len, 570]]), kf(t, [[0, 0.9], [len, 0.9]]))}>
      <Cafeteria t={t} id="ep401" glow={1.2} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.9} milk={false} />
      <CafTable x={SAM_P.x - 60} y={SAM_P.y + 20} s={0.8} milk={false} />
      {/* bell on wall */}
      <Floaty x={960} y={330} t={t} s={1.4} ph={0}>
        <BellProp s={1} t={t} ring={ringK} x={960} y={330} />
      </Floaty>
      {/* ring waves */}
      {ringK > 0 && ringK < 1 ? [0, 1].map((i) => (
        <circle key={i} cx={960} cy={330} r={40 + ringK * (120 + i * 60)} fill="none" stroke="#FFE9A0" strokeWidth={6 * (1 - ringK)} opacity={(1 - ringK) * 0.8} />
      )) : null}
      <Hero look={ME} pose={p1} rimId="rimL" />
      <Hero look={SAM} pose={p2} rimId="rimR" />
      <FloatLabel x={960} y={260} t={t - 10} text="FIFTH PERIOD" color="#F6EFDF" size={50} />
      <TrayClatter t={t} x={960} y={880} n={6} />
    </g>
  );
};

// ---------- P4S2: "metallic chime that echoed off the tile walls." (1–86 f) ----------
// Echo: bell sound ripples bouncing off walls (dashed arcs left/right).
export const P4S2: React.FC<ShotProps> = ({ t, len }) => {
  const echo = (ph: number) => {
    const k = (t * 0.5 + ph) % 1;
    return k;
  };
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 580], [len, 540]]), kf(t, [[0, 1.025], [len, 1.025]]))}>
      <Cafeteria t={t + 30} id="ep402" glow={0.9} />
      <Floaty x={960} y={300} t={t} s={1.6}>
        <BellProp s={1} t={t} ring={Math.sin(t * 0.4) * 0.5 + 0.5} />
      </Floaty>
      {/* echo arcs */}
      {[0, 1, 2].map((i) => {
        const k = echo(i * 0.33);
        return (
          <g key={i} opacity={(1 - k) * 0.6}>
            <path d={`M ${960 - 100 - k * 200} ${300 + i * 20} q -30 ${-10 - i * 10} -50 ${i * 10}`} stroke="#FFE9A0" strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d={`M ${960 + 100 + k * 200} ${300 + i * 20} q 30 ${-10 - i * 10} 50 ${i * 10}`} stroke="#FFE9A0" strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
      {/* tile wall lines */}
      {[0, 1, 2].map((i) => (
        <line key={i} x1={0} y1={200 + i * 180} x2={1920} y2={200 + i * 180} stroke="#8A93AE" strokeWidth={2} opacity={0.15} />
      ))}
      <FloatLabel x={960} y={500} t={t - 40} text="CHIME · ECHO" color="#FFE9A0" size={52} />
      <TrayClatter t={t} x={960} y={900} n={8} />
    </g>
  );
};

// ---------- P4S3: "Sam stood up to dump his tray," (28–84 f) ----------
// Sam rises stiffly; tray in left hand.
export const P4S3: React.FC<ShotProps> = ({ t, len }) => {
  const standK = easeInOut(clamp((t - 28) / 40));
  const p = samP(t, { y: SAM_P.y - standK * 40, headTilt: 4, armL: { a: -30, b: -40 } }, [[0, 'neutral'], [len, 'tired']]);
  const p1 = meP(t, {}, [[0, 'neutral']]);
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 1050]]), kf(t, [[0, 620], [len, 580]]), kf(t, [[0, 1.125], [len, 1.125]]))}>
      <Cafeteria t={t + 60} id="ep403" glow={0.95} />
      <CafTable x={SAM_P.x - 60} y={SAM_P.y + 20} s={0.8} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimL" />
      <Hero look={SAM} pose={p} rimId="rimR" />
      {/* tray in his left hand */}
      <g transform={`translate(${SAM_P.x - 80} ${SAM_P.y - 160 - standK * 40}) rotate(-8)`}>
        <rect x={-50} y={-10} width={100} height={20} rx={6} fill="#8A93AE" stroke={INK} strokeWidth={4} />
        <circle cx={-25} cy={-22} r={14} fill="#E8C86A" stroke={INK} strokeWidth={3} />
        <rect x={15} y={-34} width={40} height={26} rx={5} fill="#C96F4A" stroke={INK} strokeWidth={3} />
      </g>
      {/* stiff = straight vertical posture line */}
      <line x1={SAM_P.x} y1={SAM_P.y - 60} x2={SAM_P.x} y2={SAM_P.y - 300} stroke="#8A93AE" strokeWidth={3} strokeDasharray="8 8" opacity={0.5} />
      <FloatLabel x={960} y={280} t={t - 40} text="STIFF" color="#8A93AE" size={50} />
    </g>
  );
};

// ---------- P4S4: "his movements stiff and lopsided." (6–82 f) ----------
// Sam walks; gait is uneven — one step shorter; motion lines rigid.
export const P4S4: React.FC<ShotProps> = ({ t, len }) => {
  const walkX = kf(t, [[0, SAM_P.x], [len, SAM_P.x - 380]]);
  const p = walkPose(walkX, walkPhase(walkX, SAM_P.x, SAM_P.s), SAM_P.y, SAM_P.s, { look: -0.4, headTilt: 6 }, -1);
  const pp = { ...p, ...faceAt(t, [[0, 'tired'], [len, 'worried']]) };
  const p1 = meP(t, { look: -0.5 }, [[0, 'neutral'], [len, 'worried']]);
  return (
    <g transform={camT(kf(t, [[0, 1100], [len, 1150]]), kf(t, [[0, 620], [len, 590]]), kf(t, [[0, 1.1], [len, 1.1]]))}>
      <Cafeteria t={t + 90} id="ep404" glow={0.9} />
      <Hero look={ME} pose={p1} rimId="rimL" />
      <Hero look={SAM} pose={pp} rimId="rimR" />
      {/* lopsided gait markers */}
      {[0, 1, 2].map((i) => {
        const fx = walkX - 40 - i * 90;
        return <ellipse key={i} cx={fx} cy={SAM_P.y + 4} rx={46} ry={10} fill="#171327" opacity={0.3} />;
      })}
      {/* rigid motion lines */}
      <g stroke="#8A93AE" strokeWidth={4} strokeLinecap="round" opacity={0.6}>
        <line x1={walkX - 140} y1={SAM_P.y - 280} x2={walkX - 190} y2={SAM_P.y - 280} />
        <line x1={walkX - 160} y1={SAM_P.y - 230} x2={walkX - 220} y2={SAM_P.y - 230} />
      </g>
      <FloatLabel x={960} y={270} t={t - 30} text="STIFF · LOPSIDED" color="#8A93AE" size={46} />
    </g>
  );
};

// ---------- P4S5: "As he walked past our table, his right hand brushed the edge of a bench," (28–166 f) ----------
// Tracking: Sam passes ME's table; right hand dips toward bench edge.
export const P4S5: React.FC<ShotProps> = ({ t, len }) => {
  const walkX = kf(t, [[0, SAM_P.x - 200], [len, SAM_P.x - 700]]);
  const p = walkPose(walkX, walkPhase(walkX, SAM_P.x - 200, SAM_P.s) + 2, SAM_P.y, SAM_P.s, { look: -0.5, headTilt: 8, armR: { a: -10, b: -30 } }, -1);
  const pp = { ...p, ...faceAt(t, [[0, 'tired'], [90, 'worried']]) };
  const p1 = meP(t, { look: -0.6 }, [[0, 'neutral'], [100, 'worried']]);
  const brushK = clamp((t - 90) / 40);
  return (
    <g transform={camT(kf(t, [[0, 1050], [len, 1080]]), kf(t, [[0, 620], [len, 595]]), kf(t, [[0, 1.1], [len, 1.1]]))}>
      <Cafeteria t={t + 120} id="ep405" glow={0.9} />
      <Bench x={BENCH.x} y={BENCH.y} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimL" />
      <Hero look={SAM} pose={pp} rimId="rimR" />
      {/* right hand dipping toward bench */}
      {brushK > 0 ? (
        <g transform={`translate(${walkX - 60} ${SAM_P.y - 140 + brushK * 60})`} opacity={brushK}>
          <ellipse rx={24} ry={20} fill="#E8B48A" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      {/* contact spark */}
      {brushK > 0.7 && brushK < 1 ? <ClickRing x={BENCH.x - 100} y={BENCH.y - 10} t={(brushK - 0.7) * 200} color="#FFE9A0" /> : null}
      <FloatLabel x={960} y={270} t={t - 100} text="BRUSHED THE BENCH" color="#F6EFDF" size={42} />
    </g>
  );
};

// ---------- P4S6: "and he winced." (4–36 f) ----------
// Quick insert: Sam's face flinches; eyes squeeze.
export const P4S6: React.FC<ShotProps> = ({ t, len }) => {
  const winceK = easeOut(clamp((t - 4) / 12));
  const p = { ...idle(SAM_P.x, SAM_P.y - 40, SAM_P.s * 1.5, { look: -0.5, headTilt: 10 + winceK * 8, x: SAM_P.x - 60, y: SAM_P.y + 80 }), ...faceAt(t, [[0, 'tired'], [10, 'shock'], [len, 'worried']]) };
  const cam = { cx: kf(t, [[0, SAM_P.x - 80], [len, SAM_P.x - 60]]), cy: kf(t, [[0, SAM_P.y - 160], [len, SAM_P.y - 140]]), s: kf(t, [[0, 2.75], [len, 2.75]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 150} id="ep406" glow={0.8} />
      <Hero look={SAM} pose={p} rimId="rimR" />
      {/* wince lines */}
      <g stroke="#FF6A5A" strokeWidth={4} strokeLinecap="round" opacity={winceK}>
        <path d={`M ${SAM_P.x - 120} ${SAM_P.y - 200} l -20 -14 M ${SAM_P.x - 80} ${SAM_P.y - 220} l -14 -18`} />
        <path d={`M ${SAM_P.x + 60} ${SAM_P.y - 195} l 20 -14 M ${SAM_P.x + 100} ${SAM_P.y - 215} l 14 -18`} />
      </g>
      <FloatLabel x={960} y={230} t={t - 15} text="HE WINCED" color="#FF6A5A" size={52} />
    </g>
  );
};

// ---------- P4S7: "Just a fraction of a second, quick enough that anyone else would have missed it." (29–162 f) ----------
// Frame-freeze feel: the wince moment replays tiny; "anyone else" = faded crowd.
export const P4S7: React.FC<ShotProps> = ({ t, len }) => {
  const p = samP(t, { look: -0.5, headTilt: 14 }, [[0, 'worried']]);
  const p1 = meP(t, {}, [[0, 'neutral'], [100, 'worried']]);
  const replayK = clamp((t - 29) / 60);
  return (
    <g transform={camT(kf(t, [[0, 1050], [len, 1100]]), kf(t, [[0, 620], [len, 585]]), kf(t, [[0, 1.25], [len, 1.25]]))}>
      <Cafeteria t={t + 180} id="ep407" glow={0.85} />
      <Bench x={BENCH.x} y={BENCH.y} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimL" />
      <Hero look={SAM} pose={p} rimId="rimR" />
      {/* replay inset — the wince moment */}
      {replayK > 0 ? (
        <g opacity={clamp(replayK * 2) * clamp((1 - replayK) * 1.5)}>
          <rect x={1300} y={380} width={420} height={260} rx={14} fill="#F6EFDF" stroke={INK} strokeWidth={5} />
          <text x={1510} y={425} textAnchor="middle" fontSize={24} fill={INK} fontWeight={700} fontFamily="'Segoe Print',cursive">REPLAY · 0.3s</text>
          {/* mini wince face */}
          <g transform="translate(1510 540) scale(0.55)">
            <circle r={60} fill="#E8B48A" stroke={INK} strokeWidth={6} />
            <path d="M -30 -15 q 15 -10 30 0 M 0 -15 q 15 -10 30 0" stroke={INK} strokeWidth={5} fill="none" />
            <path d="M -18 25 q 18 10 36 0" stroke={INK} strokeWidth={5} fill="none" />
            {/* squeezed eyes */}
            <path d="M -35 -18 l 20 8 M 35 -18 l -20 8" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </g>
        </g>
      ) : null}
      {/* "anyone else" faded crowd */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${400 + i * 500} 900) scale(0.6)`} opacity={0.25}>
          <circle cx={0} cy={-160} r={24} fill={INK} />
          <line x1={0} y1={-130} x2={0} y2={60} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        </g>
      ))}
      <FloatLabel x={960} y={280} t={t - 90} text="ANYONE ELSE MISSED IT" color="#8A93AE" size={44} />
    </g>
  );
};

// ---------- P4S8: "I didn't miss it." (17–53 f) ----------
// ME's eyes narrow; his watch glows; determination.
export const P4S8: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.65, headTilt: 4 }, [[0, 'neutral'], [20, 'shock'], [len, 'worried']]);
  const p2 = samP(t, { look: -0.5 }, [[0, 'tired']]);
  const camS = 1.5;
  const cam = { cx: kf(t, [[0, 780], [len, 760]]), cy: kf(t, [[0, 620], [len, 590]]), s: kf(t, [[0, camS], [len, camS]]) };
  const [ex, ey] = scr(cam.cx, cam.cy, cam.s, M_P.x + 45, M_P.y - 200);
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 210} id="ep408" glow={0.8} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      <Floaty x={ex} y={ey + Math.sin(t * 0.15) * 6} t={t} s={0.8} ph={1}>
        <Glow x={0} y={0} r={55} o={0.5} kind="cool" />
        <WatchProp kind="chain" s={1} t={t} needle={t * 0.06} />
      </Floaty>
      {/* narrowed eyes on ME */}
      <g stroke={INK} strokeWidth={4} fill="none" opacity={0.8}>
        <path d={`M ${M_P.x - 40} ${M_P.y - 240} q 16 -8 32 0`} />
        <path d={`M ${M_P.x + 10} ${M_P.y - 240} q 16 -8 32 0`} />
      </g>
      <FloatLabel x={960} y={240} t={t - 20} text="I DIDN'T MISS IT" color="#F6EFDF" size={50} />
    </g>
  );
};

// ---------- P4S9: "And the antique pocket watch beside my ear suddenly felt like it weighed ten pounds." (18–173 f) ----------
// Watch presses down — chain taut, ME's head bends; weight lines.
export const P4S9: React.FC<ShotProps> = ({ t, len }) => {
  const heavy = easeInOut(clamp((t - 18) / 80));
  const p1 = meP(t, { look: 0.5, headTilt: 12 * heavy }, [[0, 'neutral'], [100, 'worried']]);
  const p2 = samP(t, { look: -0.5 }, [[0, 'tired']]);
  const camS = 1.5;
  const cam = { cx: kf(t, [[0, 800], [len, 780]]), cy: kf(t, [[0, 610], [len, 570]]), s: kf(t, [[0, camS], [len, camS]]) };
  const [ex, ey] = scr(cam.cx, cam.cy, cam.s, M_P.x + 45, M_P.y - 200);
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 240} id="ep409" glow={0.75} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* watch heavier — bigger, chain taut, drags down */}
      <Floaty x={ex} y={ey + heavy * 50} t={t} s={0.9 + heavy * 0.3} ph={1}>
        <WatchProp kind="chain" s={1.1} t={t} needle={t * 0.08} />
      </Floaty>
      {/* taut chain */}
      <path d={`M ${ex - 40} ${ey + 40} L ${ex - 90} ${ey + 120}`} stroke="#B8BCC8" strokeWidth={5} opacity={heavy} />
      {/* weight arrows pressing down */}
      {heavy > 0.3 ? [0, 1, 2].map((i) => (
        <line key={i} x1={ex - 30 + i * 30} y1={ey - 80} x2={ex - 30 + i * 30} y2={ey - 30} stroke="#8A93AE" strokeWidth={5} strokeLinecap="round" opacity={heavy * 0.8} markerEnd="url(#wtArr)" />
      )) : null}
      <defs><marker id="wtArr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#8A93AE" /></marker></defs>
      <FloatLabel x={960} y={240} t={t - 80} text="TEN POUNDS" color="#8A93AE" size={54} />
    </g>
  );
};

// ---------- P4S10: "I stood up before my legs could talk me out of it." (15–100 f) ----------
// ME rises; legs wobble then commit; tray stays.
export const P4S10: React.FC<ShotProps> = ({ t, len }) => {
  const standK = easeInOut(clamp((t - 15) / 55));
  const wobble = t > 20 && t < 60 ? Math.sin((t - 20) * 0.8) * 6 : 0;
  const p1 = poseAt(t, [
    { f: 0, p: meP(0, { look: 0.4 }, [[0, 'neutral']]) },
    { f: 30, p: { y: M_P.y - 30 * standK, headTilt: 6, armL: { a: -20, b: -30 }, armR: { a: -20, b: -30 } } },
    { f: len, p: { y: M_P.y - 55, headTilt: 4, look: 0.55 } },
  ]);
  const pp1 = { ...p1, x: M_P.x + wobble, ...faceAt(t, [[0, 'neutral'], [50, 'worried'], [len, 'shock']]) };
  const p2 = samP(t, { look: -0.5 }, [[0, 'tired']]);
  const camS = 1.4;
  const cam = { cx: kf(t, [[0, 800], [len, 820]]), cy: kf(t, [[0, 620], [len, 580]]), s: kf(t, [[0, camS], [len, camS]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 270} id="ep410" glow={0.8} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={pp1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* stand-up motion arc */}
      <path d={`M ${M_P.x - 40} ${M_P.y + 40} Q ${M_P.x - 80} ${M_P.y - 120} ${M_P.x - 60} ${M_P.y - 260}`} fill="none" stroke="#8FD3FF" strokeWidth={4} strokeDasharray="10 8" opacity={standK * 0.7} markerEnd="url(#upArr)" />
      <defs><marker id="upArr" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="#8FD3FF" /></marker></defs>
      {/* watch still heavy */}
      <Floaty x={M_P.x + 45} y={M_P.y - 220} t={t} s={0.75} ph={1}>
        <WatchProp kind="chain" s={1} t={t} />
      </Floaty>
      <FloatLabel x={960} y={240} t={t - 60} text="STOOD UP" color="#8FD3FF" size={50} />
    </g>
  );
};

// ---------- P4S11: "My voice came out thinner than I wanted, cracking slightly on the first word," (15–142 f) ----------
// Sound-wave visual: thin wobbly line for his voice; crack zigzag at start.
export const P4S11: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.6, headTilt: 4 }, [[0, 'worried'], [60, 'shock'], [len, 'worried']]);
  const p2 = samP(t, { look: -0.5 }, [[0, 'tired']]);
  const camS = 1.5;
  const cam = { cx: kf(t, [[0, 800], [len, 800]]), cy: kf(t, [[0, 615], [len, 585]]), s: kf(t, [[0, camS], [len, camS]]) };
  const crackK = clamp((t - 15) / 20);
  // voice wave path — thin + crack at start
  const wavePts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const x = M_P.x + 60 + i * 8;
    const y = M_P.y - 260 + Math.sin(i * 0.9 + t * 0.5) * (6 + crackK * 10) + (i < 4 ? Math.sin(i * 3 + t) * crackK * 20 : 0);
    wavePts.push(`${i ? 'L' : 'M'} ${x} ${y}`);
  }
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 300} id="ep411" glow={0.8} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* voice wave — thin line with crack zigzag */}
      <path d={wavePts.join(' ')} fill="none" stroke="#8FD3FF" strokeWidth={4} opacity={0.9} />
      {/* crack marker */}
      {crackK > 0.3 && crackK < 1 ? (
        <g transform={`translate(${M_P.x + 80} ${M_P.y - 260})`}>
          <path d="M 0 -16 L 12 0 L 0 16 L -12 0 Z" fill="#FF6A5A" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      {/* "thin" indicator — compressed wave */}
      <path d={`M ${M_P.x + 60} ${M_P.y - 200} q 40 -8 80 0 q 40 8 80 0`} fill="none" stroke="#8A93AE" strokeWidth={2} strokeDasharray="6 6" opacity={0.5} />
      <FloatLabel x={960} y={240} t={t - 80} text="THIN · CRACKING" color="#8FD3FF" size={46} />
    </g>
  );
};

// ---------- P4S12: "but loud enough to cut through the clatter of trays." (15–79 f) ----------
// Voice wave punches through tray-clatter noise; noise lines break.
export const P4S12: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.65, headTilt: 2 }, [[0, 'worried'], [50, 'shock']]);
  const p2 = samP(t, { look: -0.5 }, [[0, 'tired']]);
  const camS = 1.5;
  const cam = { cx: kf(t, [[0, 800], [len, 790]]), cy: kf(t, [[0, 615], [len, 585]]), s: kf(t, [[0, camS], [len, camS]]) };
  const punchK = clamp((t - 15) / 40);
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 330} id="ep412" glow={0.8} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* clatter noise — dense random lines */}
      {Array.from({ length: 12 }, (_, i) => {
        const nx = M_P.x - 200 + ((i * 67 + t * 3) % 500);
        const ny = M_P.y - 100 + ((i * 41 + t * 5) % 200);
        return <line key={i} x1={nx} y1={ny} x2={nx + 14} y2={ny - 10} stroke="#8A93AE" strokeWidth={2.5} opacity={0.4 * (1 - punchK * 0.6)} />;
      })}
      {/* voice wave breaking through */}
      <path d={`M ${M_P.x + 60} ${M_P.y - 260} Q ${M_P.x + 140} ${M_P.y - 300} ${M_P.x + 220} ${M_P.y - 260} Q ${M_P.x + 300} ${M_P.y - 220} ${M_P.x + 380} ${M_P.y - 260}`} fill="none" stroke="#8FD3FF" strokeWidth={7} opacity={punchK} strokeLinecap="round" />
      {/* break point */}
      {punchK > 0.5 ? <ClickRing x={M_P.x + 200} y={M_P.y - 260} t={(t - 40) * 0.8} color="#8FD3FF" /> : null}
      <FloatLabel x={960} y={240} t={t - 60} text="CUTS THROUGH" color="#8FD3FF" size={48} />
    </g>
  );
};

export const p4c1Shots: ShotMap = {
  P4S1, P4S2, P4S3, P4S4, P4S5, P4S6, P4S7, P4S8, P4S9, P4S10, P4S11, P4S12,
};
