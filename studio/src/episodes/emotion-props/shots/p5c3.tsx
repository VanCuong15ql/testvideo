import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p5c3 — the fade + compass. P5S23–P5S30 (~39 s).
// "Sam didn't smile. Not quite." / "the tight knot in his jaw loosened a fraction."
// Sam walks toward the nurse's office; Sam's whistle spins once and fades.
// MY watch doesn't vanish at once — shrinks to a dime, spins lazily, settles into
// a tiny brass compass pointing at the gym doors.

const {
  ME, SAM, COACH, Cafeteria, CafTable, WatchProp, WhistleProp, Floaty, FloatLabel, Tag,
  Hero, Glow, Dust, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt, idle, walkPose, walkPhase,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle,
} = K;

const M_P = { x: 700, y: 980, s: 0.95 };
const SAM_P = { x: 1420, y: 880, s: 0.95 };
const COACH_P = { x: 1560, y: 800, s: 1.05 };

const meP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(M_P.x, M_P.y, M_P.s, { look: 0.6, ...extra }),
  ...faceAt(t, expr),
});
const samP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(SAM_P.x, SAM_P.y, SAM_P.s, { look: -0.4, ...extra }),
  ...faceAt(t, expr),
});
const coachP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(COACH_P.x, COACH_P.y, COACH_P.s, { look: -0.5, ...extra }),
  ...faceAt(t, expr),
});

const Shot3: React.FC<{ t: number; len: number; me?: Pose; sam: Pose; coach?: Pose; id: string; camS?: number; camDX?: number; camDY?: number }> = ({ t, len, me, sam, coach, id, camS = 1.05, camDX = 0, camDY = 0 }) => {
  const cam = { cx: kf(t, [[0, 1120 + camDX], [len, 1100 + camDX]]), cy: kf(t, [[0, 610 + camDY], [len, 580 + camDY]]), s: kf(t, [[0, camS], [len, camS]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 700} id={id} glow={0.7} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      {me ? <Hero look={ME} pose={me} rimId="rimR" /> : null}
      <Hero look={SAM} pose={sam} rimId="rimL" />
      {coach ? <Hero look={COACH} pose={coach} rimId="rimL" /> : null}
    </g>
  );
};

// ---------- P5S23: "Sam didn't smile. Not quite." (32–98 f) ----------
// Close on Sam: almost-smile fails; "not quite" = tiny lip twitch.
export const P5S23: React.FC<ShotProps> = ({ t, len }) => {
  const twitchK = Math.sin(clamp((t - 32) / 20) * Math.PI);
  const p2 = samP(t, { look: -0.3, headTilt: 5 }, [[0, 'neutral'], [60, 'worried']]);
  const cam = { cx: kf(t, [[0, SAM_P.x - 60], [len, SAM_P.x - 40]]), cy: kf(t, [[0, SAM_P.y - 140], [len, SAM_P.y - 110]]), s: kf(t, [[0, 2.35], [len, 2.35]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 900} id="ep523" glow={0.7} />
      <Hero look={SAM} pose={{ ...p2, x: SAM_P.x - 140, y: SAM_P.y + 80, scale: 1.7 }} rimId="rimL" />
      {/* almost-smile fails — flat line with tiny twitch */}
      <path d={`M ${SAM_P.x - 60 - 140} ${SAM_P.y - 210 + 80} q 30 ${4 + twitchK * 8} 60 0`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      {/* "NOT QUITE" stamp */}
      <g transform={`translate(${SAM_P.x + 60} ${SAM_P.y - 280}) rotate(-8)`} opacity={0.85}>
        <rect x={-90} y={-30} width={180} height={60} rx={10} fill="none" stroke="#8A93AE" strokeWidth={5} />
        <text x={0} y={10} textAnchor="middle" fontSize={30} fill="#8A93AE" fontWeight={700} fontFamily="monospace">NOT QUITE</text>
      </g>
      <FloatLabel x={960} y={250} t={t - 60} text="DIDN'T SMILE" color="#F6EFDF" size={50} />
    </g>
  );
};

// ---------- P5S24: "But the tight knot in his jaw loosened a fraction." (15–107 f) ----------
// Jaw knot graphic: clench → loosens; exhale puff.
export const P5S24: React.FC<ShotProps> = ({ t, len }) => {
  const loosenK = easeInOut(clamp((t - 15) / 60));
  const p2 = samP(t, { look: -0.3, headTilt: 4, squash: 1 - loosenK * 0.02 }, [[0, 'neutral'], [len, 'worried']]);
  const camS = 2.0;
  const cam = { cx: SAM_P.x - 100, cy: SAM_P.y - 120, s: camS };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 950} id="ep524" glow={0.65} />
      <Hero look={SAM} pose={{ ...p2, x: SAM_P.x - 180, y: SAM_P.y + 60, scale: 1.9 }} rimId="rimL" />
      {/* jaw knot diagram */}
      <g transform={`translate(${SAM_P.x - 60} ${SAM_P.y - 230})`}>
        <circle r={34 + loosenK * 8} fill="none" stroke={loosenK > 0.5 ? '#8FD3FF' : '#B4543F'} strokeWidth={5} opacity={0.8} />
        {/* knot tangle → unravels */}
        {loosenK < 0.8 ? [0, 1, 2].map((i) => (
          <path key={i} d={`M ${-20 + i * 20} ${-10 + i * 8} q 15 ${10 + loosenK * 20} 30 ${-5}`} fill="none" stroke="#B4543F" strokeWidth={4} opacity={(1 - loosenK) * 0.9} />
        )) : null}
        {/* exhale */}
        {loosenK > 0.6 ? [0, 1, 2].map((i) => (
          <circle key={i} cx={40 + loosenK * 60 + i * 20} cy={-10 + i * 12} r={8 + loosenK * 6} fill="#C8CCD8" opacity={(1 - loosenK) * 0.6} />
        )) : null}
        <text x={0} y={80} textAnchor="middle" fontSize={24} fill={INK} fontFamily="monospace" opacity={0.8}>{loosenK > 0.5 ? 'LOOSENED' : 'TIGHT'}</text>
      </g>
      <FloatLabel x={960} y={250} t={t - 60} text="JAW KNOT LOOSENED" color="#8FD3FF" size={48} />
    </g>
  );
};

// ---------- P5S25: "As he walked toward the nurse's office," (20–75 f) ----------
// Sam + Coach walk frame-right toward nurse door; whistle spins beside his ear.
export const P5S25: React.FC<ShotProps> = ({ t, len }) => {
  const wk = clamp((t - 20) / 55);
  const samX = lerp(SAM_P.x, 1680, wk);
  const coachX = lerp(COACH_P.x, 1780, wk);
  const p2 = { ...walkPose(samX, walkPhase(samX, SAM_P.x, SAM_P.s * 0.95), 1010, SAM_P.s * 0.95, { ...faceAt(t, [[0, 'worried'], [60, 'neutral']]) }, 1), ...faceAt(t, [[0, 'worried'], [60, 'neutral']]) };
  const p3 = { ...walkPose(coachX, walkPhase(coachX, COACH_P.x, COACH_P.s), 1010, COACH_P.s, { ...faceAt(t, [[0, 'neutral']]) }, 1), ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: kf(t, [[0, 1200], [len, 1450]]), cy: kf(t, [[0, 620], [len, 600]]), s: kf(t, [[0, 1.2], [len, 1.2]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 1000} id="ep525" glow={0.65} />
      {/* nurse door */}
      <g transform="translate(1850 500)">
        <rect x={-70} y={-160} width={140} height={320} rx={10} fill="#E8E0CC" stroke={INK} strokeWidth={5} />
        <rect x={-20} y={-140} width={40} height={280} rx={6} fill="#B4543F" />
        <rect x={-8} y={-128} width={16} height={64} fill="#F6EFDF" />
        <rect x={-32} y={-96} width={64} height={16} fill="#F6EFDF" />
        <rect x={-8} y={-72} width={16} height={64} fill="#F6EFDF" transform="rotate(90 0 -40)" />
        <text x={0} y={190} textAnchor="middle" fontSize={26} fill={INK} fontWeight={700} fontFamily="monospace">NURSE</text>
      </g>
      {/* Sam's whistle — spinning once as he walks */}
      <Floaty x={samX - 50} y={SAM_P.y - 230 + Math.sin(t * 0.1) * 4} t={t} s={0.8} ph={2}>
        <WhistleProp s={1} t={t} spin={wk * 360} />
      </Floaty>
      <Hero look={SAM} pose={p2} rimId="rimL" />
      <Hero look={COACH} pose={p3} rimId="rimL" />
      {/* walking dust */}
      {wk > 0.1 ? [0, 1].map((i) => (
        <ellipse key={i} cx={samX - 80 - i * 60} cy={SAM_P.y + 20} rx={20 + i * 8} ry={8} fill="#C9BFA8" opacity={0.4 * (1 - wk * 0.5)} />
      )) : null}
      <FloatLabel x={960} y={250} t={t - 40} text="NURSE'S OFFICE" color="#B4543F" size={48} />
    </g>
  );
};

// ---------- P5S26: "the little silver whistle beside his ear spun once and faded into thin air." (6–154 f) ----------
// THE whistle: spins 360°, dissolves into particles.
export const P5S26: React.FC<ShotProps> = ({ t, len }) => {
  const spinK = clamp((t - 6) / 60);
  const fadeK = clamp((t - 80) / 74);
  const p2 = samP(t, { look: -0.4 }, [[0, 'neutral'], [100, 'worried']]);
  const p3 = coachP(t, {}, [[0, 'neutral']]);
  const cam = { cx: kf(t, [[0, 1250], [len, 1200]]), cy: kf(t, [[0, 600], [len, 570]]), s: kf(t, [[0, 1.55], [len, 1.55]]) };
  const [wx, wy] = [1680 - 50, SAM_P.y - 230];
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 1050} id="ep526" glow={0.65} />
      <Hero look={SAM} pose={{ ...p2, x: 1680 - 140, y: SAM_P.y + 80, scale: 1.5 }} rimId="rimL" />
      <Hero look={COACH} pose={{ ...p3, x: 1780 - 100, y: COACH_P.y + 60, scale: 1.4 }} rimId="rimL" />
      {/* whistle spinning + fading */}
      <g opacity={1 - fadeK} transform={`translate(${wx} ${wy})`}>
        <g transform={`rotate(${spinK * 360}) scale(${1 - fadeK * 0.4})`}>
          <WhistleProp s={1.1} t={t} />
        </g>
      </g>
      {/* dissolve particles */}
      {fadeK > 0 ? [0, 1, 2, 3, 4].map((i) => {
        const pk = clamp(fadeK * 1.4 - i * 0.15);
        return pk > 0 ? (
          <circle key={i} cx={wx + Math.cos(t + i * 1.3) * pk * 60} cy={wy + Math.sin(t + i * 1.3) * pk * 45} r={6 * (1 - pk * 0.5)} fill="#C8CCD8" opacity={(1 - pk) * 0.8} />
        ) : null;
      }) : null}
      <FloatLabel x={960} y={240} t={t - 60} text="SPUN ONCE" color="#C8CCD8" size={50} />
      <FloatLabel x={960} y={310} t={t - 20} text="FADED" color="#8A93AE" size={46} />
    </g>
  );
};

// ---------- P5S27: "Beside my own ear, the heavy antique pocket watch didn't vanish all at once." (38–175 f) ----------
// MY watch at my ear: lingers, doesn't vanish — emphasis on "didn't vanish at once".
export const P5S27: React.FC<ShotProps> = ({ t, len }) => {
  const lingerK = clamp((t - 38) / 60);
  const p1 = meP(t, { look: 0.5 }, [[0, 'worried'], [100, 'shock']]);
  const cam = { cx: kf(t, [[0, M_P.x + 60], [len, M_P.x + 40]]), cy: kf(t, [[0, M_P.y - 140], [len, M_P.y - 110]]), s: kf(t, [[0, 2.4], [len, 2.4]]) };
  const [wx, wy] = [M_P.x + 45, M_P.y - 210];
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 1100} id="ep527" glow={0.8} />
      <Hero look={ME} pose={{ ...p1, x: M_P.x - 160, y: M_P.y + 100, scale: 1.7 }} rimId="rimR" />
      {/* heavy watch — still there, glowing warm */}
      <Floaty x={wx} y={wy + Math.sin(t * 0.1) * 4} t={t} s={1.4} ph={1}>
        <Glow x={0} y={0} r={60} o={0.3 + lingerK * 0.2} kind="warm" />
        <WatchProp kind="chain" s={1} t={t} open={1} needle={t * 0.1} />
      </Floaty>
      {/* "didn't vanish" — ghost of where it could have gone */}
      <ellipse cx={wx + 80} cy={wy - 30} rx={50} ry={35} fill="none" stroke="#8A93AE" strokeWidth={3} strokeDasharray="6 8" opacity={0.4 * lingerK} />
      <FloatLabel x={960} y={240} t={t - 100} text="DIDN'T VANISH" color="#FFE9A0" size={52} />
      <FloatLabel x={960} y={310} t={t - 50} text="ALL AT ONCE" color="#F6EFDF" size={42} />
    </g>
  );
};

// ---------- P5S28: "It shrank down to the size of a dime," (21–87 f) ----------
// Watch shrinks: chain watch → dime-size. Size comparison arrow.
export const P5S28: React.FC<ShotProps> = ({ t, len }) => {
  const shrinkK = easeInOut(clamp((t - 21) / 60));
  const p1 = meP(t, { look: 0.5 }, [[0, 'shock'], [80, 'worried']]);
  const cam = { cx: kf(t, [[0, M_P.x + 60], [len, M_P.x + 50]]), cy: kf(t, [[0, M_P.y - 140], [len, M_P.y - 120]]), s: kf(t, [[0, 2.6], [len, 2.6]]) };
  const [wx, wy] = [M_P.x + 45, M_P.y - 210];
  const sc = lerp(1.3, 0.28, shrinkK);
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 1150} id="ep528" glow={0.75} />
      <Hero look={ME} pose={{ ...p1, x: M_P.x - 160, y: M_P.y + 100, scale: 1.7 }} rimId="rimR" />
      {/* shrinking watch */}
      <Floaty x={wx} y={wy} t={t} s={sc * 1.4} ph={1}>
        <WatchProp kind="chain" s={1} t={t} open={1} needle={t * 0.1} />
      </Floaty>
      {/* size arrow */}
      <g transform={`translate(${wx + 120} ${wy})`} opacity={shrinkK}>
        <line x1={0} y1={-30} x2={0} y2={30} stroke="#FFE9A0" strokeWidth={4} markerStart="url(#szA)" markerEnd="url(#szA)" />
        <text x={30} y={6} fontSize={22} fill="#FFE9A0" fontFamily="monospace" fontWeight={700}>DIME</text>
        <defs><marker id="szA" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="#FFE9A0" /></marker></defs>
      </g>
      {/* original-size ghost */}
      <ellipse cx={wx} cy={wy} rx={60 * (1 - shrinkK * 0.5)} ry={45 * (1 - shrinkK * 0.5)} fill="none" stroke="#8A93AE" strokeWidth={2} strokeDasharray="5 7" opacity={(1 - shrinkK) * 0.5} />
      <FloatLabel x={960} y={250} t={t - 60} text="SIZE OF A DIME" color="#FFE9A0" size={50} />
    </g>
  );
};

// ---------- P5S29: "spun lazily and settled into a tiny," (15–101 f) ----------
// The dime spins lazily (slow rotation), begins settling — morph to compass.
export const P5S29: React.FC<ShotProps> = ({ t, len }) => {
  const spinK = clamp((t - 15) / 50);
  const settleK = clamp((t - 60) / 41);
  const p1 = meP(t, { look: 0.5 }, [[0, 'worried'], [80, 'shock']]);
  const cam = { cx: kf(t, [[0, M_P.x + 60], [len, M_P.x + 45]]), cy: kf(t, [[0, M_P.y - 140], [len, M_P.y - 120]]), s: kf(t, [[0, 2.8], [len, 2.8]]) };
  const [wx, wy] = [M_P.x + 45, M_P.y - 210];
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 1200} id="ep529" glow={0.8} />
      <Hero look={ME} pose={{ ...p1, x: M_P.x - 160, y: M_P.y + 100, scale: 1.7 }} rimId="rimR" />
      {/* spinning dime → compass morph */}
      <Floaty x={wx + Math.sin(t * 0.1) * 3} y={wy} t={t} s={0.3} ph={1}>
        <g transform={`rotate(${spinK * 180})`}>
          <WatchProp kind="dime" s={1} t={t} open={0} needle={t * 0.05} />
        </g>
      </Floaty>
      {/* settling glow */}
      {settleK > 0 ? <Glow x={wx} y={wy} r={50 * settleK} o={0.5 * settleK} kind="warm" /> : null}
      <FloatLabel x={960} y={250} t={t - 60} text="SPUN LAZILY" color="#FFE9A0" size={50} />
      <FloatLabel x={960} y={320} t={t - 20} text="SETTLING…" color="#F6EFDF" size={42} />
    </g>
  );
};

// ---------- P5S30: "warm brass compass that pointed straight toward the gym doors." (5–117 f) ----------
// THE compass: brass dial, needle points right → gym doors. Warm glow.
export const P5S30: React.FC<ShotProps> = ({ t, len }) => {
  const settleK = easeOut(clamp((t - 5) / 50));
  const p1 = meP(t, { look: 0.5 }, [[0, 'shock'], [len, 'worried']]);
  const cam = { cx: kf(t, [[0, M_P.x + 60], [60, 1000], [len, 1020]]), cy: kf(t, [[0, M_P.y - 140], [60, 580], [len, 560]]), s: kf(t, [[0, 3], [60, 2.15], [len, 2.25]]) };
  const [wx, wy] = [M_P.x + 45, M_P.y - 210];
  // gym doors world pos
  const [gx, gy] = scr(cam.cx, cam.cy, cam.s, 1700, 480);
  // needle angle toward doors
  const ang = Math.atan2(gy - wy, gx - wx) * 180 / Math.PI + 90;
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 1250} id="ep530" glow={0.85} />
      <Hero look={ME} pose={{ ...p1, x: M_P.x - 160, y: M_P.y + 100, scale: 1.5 }} rimId="rimR" />
      {/* compass */}
      <Floaty x={wx} y={wy} t={t} s={0.35} ph={1}>
        <Glow x={0} y={0} r={60} o={0.5 * settleK} kind="warm" />
        <WatchProp kind="compass" s={1} t={t} needle={t * 0.03} spin={0} />
      </Floaty>
      {/* needle points to gym doors */}
      <g transform={`translate(${wx} ${wy}) rotate(${ang})`} opacity={settleK}>
        <path d="M 0 -50 L 12 0 L 0 14 L -12 0 Z" fill="#B4543F" stroke={INK} strokeWidth={3} />
        <circle r={6} fill="#F2B95C" stroke={INK} strokeWidth={2} />
      </g>
      {/* pointer line to doors */}
      {settleK > 0.5 ? (
        <path d={`M ${wx} ${wy} L ${gx} ${gy}`} stroke="#F2B95C" strokeWidth={4} strokeDasharray="10 8" opacity={0.7} markerEnd="url(#compArr)" />
      ) : null}
      <defs><marker id="compArr" markerWidth="12" markerHeight="12" refX="10" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 Z" fill="#F2B95C" /></marker></defs>
      <FloatLabel x={960} y={250} t={t - 60} text="WARM BRASS COMPASS" color="#F2B95C" size={52} />
      <FloatLabel x={960} y={320} t={t - 20} text="POINTING TO THE GYM" color="#F6EFDF" size={44} />
    </g>
  );
};

export const p5c3Shots: ShotMap = {
  P5S23, P5S24, P5S25, P5S26, P5S27, P5S28, P5S29, P5S30,
};
