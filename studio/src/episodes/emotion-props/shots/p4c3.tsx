import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p4c3 — the silence and "No." P4S22–P4S29 (~26 s).
// Cafeteria dead quiet 3s; Coach stops mid-stride at double doors; Sam: "Shut up,
// kid. Mind your business." ME: "No. It is my business. You're my brother."
// Sam: "If you break it for real tomorrow, you won't play at all. I'm sorry."
// Ends on "Above my ear," — the watch/whistle transition tease.

const {
  ME, SAM, MAYA, COACH, Cafeteria, CafTable, WatchProp, WhistleProp, Floaty, FloatLabel, Tag,
  Hero, Glow, Dust, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt, idle, walkPose, walkPhase,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle,
} = K;

const M_P = { x: 700, y: 980, s: 0.95 };
const SAM_P = { x: 1420, y: 880, s: 0.95 };
const A_P2 = { x: 560, y: 950, s: 0.9 };
const COACH_P = { x: 1560, y: 780, s: 1.0 };

const meP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(M_P.x, M_P.y, M_P.s, { look: 0.6, ...extra }),
  ...faceAt(t, expr),
});
const samP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(SAM_P.x, SAM_P.y, SAM_P.s, { look: -0.5, ...extra }),
  ...faceAt(t, expr),
});

const TwoShot: React.FC<{ t: number; len: number; me: Pose; sam: Pose; id: string; camS?: number; camDX?: number; camDY?: number }> = ({ t, len, me, sam, id, camS = 1.0, camDX = 0, camDY = 0 }) => {
  const cam = { cx: kf(t, [[0, 1000 + camDX], [len, 990 + camDX]]), cy: kf(t, [[0, 620 + camDY], [len, 590 + camDY]]), s: kf(t, [[0, camS], [len, camS]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 500} id={id} glow={0.8} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      <Hero look={ME} pose={me} rimId="rimR" />
      <Hero look={SAM} pose={sam} rimId="rimL" />
      <Floaty x={M_P.x + 45} y={M_P.y - 220} t={t} s={0.7} ph={1}>
        <WatchProp kind="chain" s={1} t={t} needle={t * 0.1} />
      </Floaty>
    </g>
  );
};

const meScr = (camS: number, camDX = 0, camDY = 0): [number, number] => scr(995 + camDX, 605 + camDY, camS, M_P.x, M_P.y - 260);
const samScr = (camS: number, camDX = 0, camDY = 0): [number, number] => scr(995 + camDX, 605 + camDY, camS, SAM_P.x, SAM_P.y - 260);

// ---------- P4S22: "The cafeteria went dead quiet for three seconds." (29–116 f) ----------
// Silence: all motion damps; sound waves die; "3 SECONDS" count.
export const P4S22: React.FC<ShotProps> = ({ t, len }) => {
  const quietK = easeInOut(clamp((t - 29) / 30)); // ramps to dead silence
  const p1 = meP(t, { look: 0.65 }, [[0, 'shock'], [80, 'worried']]);
  const p2 = samP(t, {}, [[0, 'shock'], [60, 'tired']]);
  const p3 = { ...idle(A_P2.x, A_P2.y, A_P2.s, { look: 0.6 }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: kf(t, [[0, 1000], [len, 1000]]), cy: kf(t, [[0, 620], [len, 590]]), s: kf(t, [[0, 0.95], [len, 0.95]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 530} id="ep422" glow={0.9 - quietK * 0.4} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      {/* Maya frozen beside ME */}
      <Hero look={MAYA} pose={p3} rimId="rimL" />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* dead-quiet visual: damped vibration lines fading */}
      {Array.from({ length: 6 }, (_, i) => {
        const amp = (1 - quietK) * (10 + i * 4);
        return <path key={i} d={`M ${700 + i * 200} ${480} q ${amp} ${-amp} ${amp * 2} 0`} fill="none" stroke="#8A93AE" strokeWidth={3} opacity={(1 - quietK) * 0.6} />;
      })}
      {/* "3...2...1..." silent count */}
      <text x={960} y={330} textAnchor="middle" fontSize={64} fill="#8A93AE" fontWeight={700} fontFamily="monospace" opacity={0.9 - quietK * 0.5}>{quietK < 0.33 ? '3' : quietK < 0.66 ? '2' : '1'}</text>
      <FloatLabel x={960} y={420} t={t - 60} text="DEAD QUIET" color="#8A93AE" size={52} />
      <FloatLabel x={960} y={490} t={t - 30} text="3 SECONDS" color="#F6EFDF" size={40} />
    </g>
  );
};
// ---------- P4S23: "Coach Rivera stopped mid-stride near the double doors," (23–98 f) ----------
// Coach freeze-frames mid-walk at doors; motion lines stop.
export const P4S23: React.FC<ShotProps> = ({ t, len }) => {
  const stopK = easeOut(clamp((t - 23) / 30));
  const cx = kf(t, [[0, 1900], [30, 1620], [len, 1620]]);
  const p = { ...walkPose(cx, walkPhase(cx, 1900, 1.0), 900, 1.0, { look: -0.6, ...faceAt(t, [[0, 'neutral'], [60, 'shock']]) }, -1), ...{ x: cx } };
  const cam = { cx: kf(t, [[0, 1500], [len, 1450]]), cy: kf(t, [[0, 600], [len, 570]]), s: kf(t, [[0, 1.15], [len, 1.15]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 560} id="ep423" glow={0.8} />
      {/* double doors at right */}
      <g transform="translate(1750 500)">
        <rect x={-80} y={-200} width={160} height={400} fill="#3A3468" stroke={INK} strokeWidth={6} />
        <line x1={0} y1={-200} x2={0} y2={200} stroke={INK} strokeWidth={5} />
        <circle cx={-16} cy={0} r={8} fill="#F2B95C" />
        <circle cx={16} cy={0} r={8} fill="#F2B95C" />
        <text x={0} y={-230} textAnchor="middle" fontSize={24} fill="#8B7BB8" fontWeight={700} fontFamily="monospace">EXIT</text>
      </g>
      {/* Coach mid-stride → frozen */}
      <Hero look={COACH} pose={p} rimId="rimR" />
      {/* motion lines die */}
      {stopK < 0.9 ? [0, 1].map((i) => (
        <line key={i} x1={1620 - i * 30} y1={820 - i * 20} x2={1660 - i * 30} y2={820 - i * 20} stroke="#8A93AE" strokeWidth={4} strokeLinecap="round" opacity={(1 - stopK) * 0.7} />
      )) : null}
      {/* freeze frame corners */}
      {stopK > 0.8 ? [
        [1520, 500], [1720, 500], [1520, 900], [1720, 900],
      ].map(([fx, fy], i) => (
        <g key={i} transform={`translate(${fx} ${fy})`} opacity={stopK}>
          <line x1={i % 2 ? -16 : 0} y1={i < 2 ? 0 : -16} x2={i % 2 ? 0 : 16} y2={i < 2 ? 16 : 0} stroke="#F6EFDF" strokeWidth={5} />
        </g>
      )) : null}
      <FloatLabel x={960} y={250} t={t - 50} text="STOPPED MID-STRIDE" color="#F6EFDF" size={46} />
    </g>
  );
};

// ---------- P4S24: "looking from me to Sam's stiff back." (5–85 f) ----------
// Coach's gaze pans ME→Sam; two gaze lines.
export const P4S24: React.FC<ShotProps> = ({ t, len }) => {
  const gazeK = easeInOut(clamp((t - 5) / 50));
  const cam = { cx: kf(t, [[0, 1300], [len, 1250]]), cy: kf(t, [[0, 590], [len, 560]]), s: kf(t, [[0, 1.25], [len, 1.25]]) };
  const [gx1, gy1] = scr(cam.cx, cam.cy, cam.s, COACH_P.x - 60, COACH_P.y - 200);
  const [mx1, my1] = scr(cam.cx, cam.cy, cam.s, M_P.x, M_P.y - 240);
  const [sx1, sy1] = scr(cam.cx, cam.cy, cam.s, SAM_P.x, SAM_P.y - 200);
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 590} id="ep424" glow={0.75} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      <Hero look={ME} pose={meP(t, {}, [[0, 'worried']])} rimId="rimR" />
      <Hero look={SAM} pose={samP(t, {}, [[0, 'tired']])} rimId="rimL" />
      <Hero look={COACH} pose={{ ...idle(COACH_P.x, COACH_P.y, COACH_P.s, { look: -0.5, headTilt: 3 }), ...faceAt(t, [[0, 'neutral'], [60, 'shock']]) }} rimId="rimR" />
      {/* gaze me→sam */}
      <path d={`M ${gx1} ${gy1} Q ${(gx1 + mx1) / 2} ${gy1 - 60} ${lerp(mx1, sx1, gazeK)} ${lerp(my1, sy1, gazeK)}`} fill="none" stroke="#FF9E7A" strokeWidth={4} strokeDasharray="10 8" opacity={0.7} markerEnd="url(#coachArr)" />
      <defs><marker id="coachArr" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="#FF9E7A" /></marker></defs>
      <FloatLabel x={960} y={240} t={t - 40} text="ME → SAM'S BACK" color="#FF9E7A" size={42} />
    </g>
  );
};

// ---------- P4S25: "Shut up, kid, Sam said under his breath," (19–92 f) ----------
// Sam finally turns half; hissed line — small jagged bubble.
export const P4S25: React.FC<ShotProps> = ({ t, len }) => {
  const turnK = easeOut(clamp((t - 30) / 30));
  const p2 = samP(t, { look: 0.5 * turnK - 0.3, headTilt: -6, armR: { a: -25, b: -40 } }, [[0, 'tired'], [60, 'worried']]);
  const p1 = meP(t, {}, [[0, 'shock'], [len, 'worried']]);
  const camS = 1.2;
  const cam = { cx: 1000, cy: 615, s: camS };
  const [sx, sy] = samScr(camS);
  return (
    <>
      <TwoShot t={t} len={len} me={p1} sam={p2} id="ep425" camS={camS} />
      {/* jagged whisper bubble */}
      {t > 22 ? (
        <g opacity={clamp((t - 22) / 8)}>
          <path d={`M ${sx + 40} ${sy - 110} l 30 -14 l -8 26 l 34 4 l -30 18 l 12 24 l -36 -6 l -14 26 l -6 -30 l -36 6 l 18 -22 l -30 -12 l 30 -14 Z`} fill="#F6EFDF" stroke={INK} strokeWidth={4} opacity={0.95} />
          <text x={sx + 60} y={sy - 80} textAnchor="middle" fontSize={30} fill={INK} fontWeight={700} fontFamily="'Segoe Print',cursive">shut up, kid</text>
        </g>
      ) : null}
      <FloatLabel x={960} y={250} t={t - 60} text="UNDER HIS BREATH" color="#8A93AE" size={44} />
    </>
  );
};

// ---------- P4S26: "not turning around. Mind your business." (5–71 f) ----------
// Sam's back again; second hissed line.
export const P4S26: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = { ...idle(SAM_P.x, SAM_P.y + 20, SAM_P.s, { back: 1, look: 0, headTilt: -4 }), ...faceAt(t, [[0, 'neutral'], [40, 'worried']]) };
  const p1 = meP(t, { look: 0.6, headTilt: -4 }, [[0, 'worried'], [50, 'shock']]);
  const camS = 1.15;
  const cam = { cx: 980, cy: 620, s: camS };
  const [sx, sy] = samScr(camS, -20);
  return (
    <>
      <TwoShot t={t} len={len} me={p1} sam={p2} id="ep426" camS={camS} camDX={-20} />
      {t > 45 ? (
        <g opacity={clamp((t - 45) / 8)}>
          <path d={`M ${sx - 60} ${sy - 90} l -30 -12 l 6 24 l -34 2 l 30 16 l -10 24 l 36 -4 l 12 26 l 4 -30 l 36 -2 l -18 -20 l 30 -10 l -30 -12 Z`} fill="#F6EFDF" stroke={INK} strokeWidth={4} />
          <text x={sx - 40} y={sy - 62} textAnchor="middle" fontSize={28} fill={INK} fontWeight={700} fontFamily="'Segoe Print',cursive">mind your business</text>
        </g>
      ) : null}
      <FloatLabel x={960} y={260} t={t - 20} text="NOT TURNING AROUND" color="#8A93AE" size={44} />
    </>
  );
};

// ---------- P4S27: "No, I said, my voice steadier now." (24–101 f) ----------
// ME's "No." — steady; his wave is calm but firm.
export const P4S27: React.FC<ShotProps> = ({ t, len }) => {
  const steady = easeOut(clamp((t - 38) / 30));
  const p1 = meP(t, { look: 0.7, headTilt: 0, y: M_P.y - steady * 10 }, [[0, 'worried'], [50, 'shock'], [len, 'neutral']]);
  const p2 = samP(t, { back: 0.6, look: -0.3 }, [[0, 'tired'], [len, 'worried']]);
  const camS = 1.25;
  const cam = { cx: 1000, cy: 610, s: camS };
  const [mx, my] = meScr(camS);
  return (
    <>
      <TwoShot t={t} len={len} me={p1} sam={p2} id="ep427" camS={camS} />
      <Say x={mx - 60} y={my - 90} tx={mx} ty={my + 10} text="NO." at={26} until={62} t={t} fs={54} maxW={240} />
      {/* steady = calm wave lines */}
      <path d={`M ${M_P.x + 80} ${M_P.y - 300} q 40 -10 80 0 q 40 10 80 0`} fill="none" stroke="#8FD3FF" strokeWidth={5} opacity={steady * 0.8} />
      <FloatLabel x={960} y={250} t={t - 60} text="STEADIER NOW" color="#8FD3FF" size={44} />
    </>
  );
};

// ---------- P4S28: "It is my business. You're my brother." (19–82 f) ----------
// ME's declaration — bigger bubble, firm stance.
export const P4S28: React.FC<ShotProps> = ({ t, len }) => {
  const firm = easeOut(clamp((t - 30) / 30));
  const p1 = meP(t, { look: 0.7, headTilt: -2, armR: { a: -30 * firm, b: -50 } }, [[0, 'neutral'], [50, 'shock']]);
  const p2 = samP(t, { back: 0.4, look: -0.4 }, [[0, 'worried']]);
  const camS = 1.2;
  const cam = { cx: 1000, cy: 610, s: camS };
  const [mx, my] = meScr(camS);
  return (
    <>
      <TwoShot t={t} len={len} me={p1} sam={p2} id="ep428" camS={camS} />
      <Say x={mx + 60} y={my - 100} tx={mx} ty={my + 10} text="IT IS MY BUSINESS. YOU'RE MY BROTHER." at={20} until={len - 4} t={t} fs={36} maxW={620} />
      {/* brother link — two figures connected */}
      <path d={`M ${M_P.x + 60} ${M_P.y - 160} Q ${(M_P.x + SAM_P.x) / 2} ${M_P.y - 380} ${SAM_P.x - 60} ${SAM_P.y - 180}`} fill="none" stroke="#F2B95C" strokeWidth={4} strokeDasharray="12 8" opacity={firm * 0.8} />
      <FloatLabel x={960} y={250} t={t - 60} text="MY BROTHER" color="#F2B95C" size={50} />
    </>
  );
};

// ---------- P4S29: "If you break it for real tomorrow, you won't play at all. I'm sorry." (18–129 f) ----------
// Sam turns fully; delivers the gut-punch; "I'm sorry" small; watch pulse.
export const P4S29: React.FC<ShotProps> = ({ t, len }) => {
  const turnK = easeOut(clamp((t - 18) / 40));
  const sorryK = clamp((t - 94) / 15);
  const p2 = samP(t, { back: 1 - turnK, look: -0.2 * turnK - 0.4 * (1 - turnK), headTilt: 10, y: SAM_P.y + (1 - turnK) * 20 }, [[0, 'tired'], [60, 'worried'], [len, 'worried']]);
  const p1 = meP(t, { look: 0.6, headTilt: -4 }, [[0, 'shock'], [100, 'worried']]);
  const camS = 1.15;
  const cam = { cx: 1010, cy: 615, s: camS };
  const [sx, sy] = samScr(camS, 15);
  return (
    <>
      <TwoShot t={t} len={len} me={p1} sam={p2} id="ep429" camS={camS} camDX={15} />
      <Say x={sx + 100} y={sy - 110} tx={sx} ty={sy + 10} text="IF YOU BREAK IT FOR REAL TOMORROW, YOU WON'T PLAY AT ALL." at={20} until={92} t={t} fs={34} maxW={640} />
      {/* "I'm sorry" — small, quiet */}
      {sorryK > 0 ? (
        <g opacity={sorryK}>
          <path d={`M ${sx + 120} ${sy - 40} l 24 -10 l -6 20 l 28 2 l -24 14 l 8 22 l -32 -4 l -10 22 l -4 -26 l -32 4 l 16 -18 l -26 -8 l 26 -12 Z`} fill="#F6EFDF" stroke={INK} strokeWidth={4} />
          <text x={sx + 130} y={sy - 14} textAnchor="middle" fontSize={26} fill={INK} fontWeight={700} fontFamily="'Segoe Print',cursive">i'm sorry</text>
        </g>
      ) : null}
      {/* watch reacts — pulse */}
      <Floaty x={M_P.x + 45} y={M_P.y - 220} t={t} s={0.8} ph={1}>
        <Glow x={0} y={0} r={50 + sorryK * 30} o={0.3 + sorryK * 0.4} kind="cool" />
        <WatchProp kind="chain" s={1} t={t} tick={sorryK > 0.5 ? 1 : 0} />
      </Floaty>
      {sorryK > 0.3 ? <ClickRing x={M_P.x + 45} y={M_P.y - 220} t={(t - 100) * 0.7} color="#C8CCD8" /> : null}
      <FloatLabel x={960} y={240} t={t - 110} text="ABOVE MY EAR…" color="#C8CCD8" size={50} />
    </>
  );
};

export const p4c3Shots: ShotMap = {
  P4S22, P4S23, P4S24, P4S25, P4S26, P4S27, P4S28, P4S29,
};
