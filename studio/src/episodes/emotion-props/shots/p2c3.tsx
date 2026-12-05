import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p2c3 — the confession. P2S25–P2S38 (~47 s).
// Same backyard night. ME presses; Sam deflates — captain mask drops (P2S27 flashback:
// kid on Sam's shoes reaching the pantry shelf). Ends on "If I let them down, I'm nothing."
// The watch beside ME's ear pulses once — the first time it reacts to Sam's feeling.

const {
  ME, SAM, Backyard, WatchProp, Floaty, FloatLabel, Tag, Hero, Glow, Dust,
  camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt, idle, walkPose,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle, Stars, Moon,
} = K;

const ME_P = { x: 880, y: 980, s: 0.95 };
const SAM_P = { x: 1180, y: 960, s: 1.1 };

const meP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(ME_P.x, ME_P.y, ME_P.s, { look: 0.3, ...extra }),
  ...faceAt(t, expr),
});
const samP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(SAM_P.x, SAM_P.y, SAM_P.s, { look: -0.4, ...extra }),
  ...faceAt(t, expr),
});

const Steps: React.FC = () => (
  <g>
    {[0, 1, 2].map((i) => (
      <rect key={i} x={560} y={-i * 46} width={900} height={26} rx={6} fill="#4A4480" stroke={INK} strokeWidth={4} />
    ))}
    <rect x={540} y={-140} width={20} height={180} fill="#3A3468" />
    <rect x={1460} y={-140} width={20} height={180} fill="#3A3468" />
  </g>
);

const TwoShot: React.FC<{ t: number; len: number; me: Pose; sam: Pose; id: string }> = ({ t, len, me, sam, id }) => {
  const cam = { cx: kf(t, [[0, 1020], [len, 1030]]), cy: kf(t, [[0, 645], [len, 615]]), s: kf(t, [[0, 1.2], [len, 1.2]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Backyard t={t + 550} id={id} />
      <Steps />
      <Hero look={ME} pose={me} rimId="rimL" />
      <Hero look={SAM} pose={sam} rimId="rimR" />
      {/* the watch pulsing beside ME's ear — reacts to Sam's hidden weight */}
      <Floaty x={ME_P.x + 40} y={ME_P.y - 210 + Math.sin(t * 0.14) * 6} t={t} s={0.62} ph={1}>
        <WatchProp kind="walnut" s={1} t={t} needle={t * 0.02} />
      </Floaty>
    </g>
  );
};

const sayScr = (t: number, wx: number, wy: number, dx = 0): [number, number] => scr(1030, 630, 1.2, wx + dx, wy);

// ---------- P2S25: "And you haven't eaten with your right hand since then. It's Tuesday." (42–124 f) ----------
// ME lists evidence; fork/spoon icons crossed on right side; calendar "TUE".
export const P2S25: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.55 }, [[0, 'worried'], [70, 'neutral']]);
  const p2 = samP(t, {}, [[0, 'tired']]);
  const pp2 = { ...p2, ...faceAt(t, [[0, 'neutral'], [len, 'worried']]) };
  const cam = { cx: kf(t, [[0, 1020], [len, 1030]]), cy: kf(t, [[0, 645], [len, 615]]), s: kf(t, [[0, 1.225], [len, 1.225]]) };
  const [mx, my] = sayScr(t, ME_P.x, ME_P.y - 250);
  return (
    <>
      <g transform={camT(cam.cx, cam.cy, cam.s)}>
        <Backyard t={t + 560} id="ep225" />
        <Steps />
        <Hero look={ME} pose={p1} rimId="rimL" />
        <Hero look={SAM} pose={pp2} rimId="rimR" />
        <Floaty x={ME_P.x + 40} y={ME_P.y - 210} t={t} s={0.62} ph={1}>
          <WatchProp kind="walnut" s={1} t={t} />
        </Floaty>
        {/* crossed fork+spoon over right hand side */}
        <g transform={`translate(${SAM_P.x - 60} ${SAM_P.y - 220})`} opacity={clamp((t - 60) / 20)}>
          <line x1={-30} y1={-30} x2={30} y2={30} stroke="#B4543F" strokeWidth={8} strokeLinecap="round" />
          {/* fork */}
          <g transform="translate(-24 -26) rotate(-20)">
            <line x1={0} y1={0} x2={0} y2={44} stroke="#C8CCD8" strokeWidth={6} strokeLinecap="round" />
            {[0, 1, 2].map((i) => <line key={i} x1={-8 + i * 8} y1={-12} x2={-8 + i * 8} y2={4} stroke="#C8CCD8" strokeWidth={4} strokeLinecap="round" />)}
          </g>
        </g>
      </g>
      <Say x={mx - 100} y={my - 80} tx={mx} ty={my + 10} text="YOU HAVEN'T EATEN WITH YOUR RIGHT HAND SINCE TUESDAY." at={45} until={len - 8} t={t} fs={36} maxW={640} />
      <Tag x={960} y={310} t={t - 20} text="IT'S TUESDAY" w={200} />
    </>
  );
};

// ---------- P2S26: "Sam looked down at his sneakers." (48–97 f) ----------
// Close: Sam's head dips; sneakers scuffed; crickets.
export const P2S26: React.FC<ShotProps> = ({ t, len }) => {
  const dip = easeInOut(clamp((t - 48) / 40));
  const p2 = samP(t, { look: 0.2, headTilt: 18 * dip, y: SAM_P.y - dip * 14 }, [[0, 'neutral'], [len, 'tired']]);
  const p1 = meP(t, {}, [[0, 'worried']]);
  const cam = { cx: kf(t, [[0, SAM_P.x - 80], [len, SAM_P.x - 60]]), cy: kf(t, [[0, SAM_P.y - 120], [len, SAM_P.y - 140]]), s: kf(t, [[0, 2.15], [len, 2.15]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Backyard t={t + 620} id="ep226" />
      <Hero look={SAM} pose={{ ...p2, ...faceAt(t, [[0, 'neutral'], [len, 'tired']]) }} rimId="rimR" />
      {/* sneakers — one taped */}
      <g transform={`translate(${SAM_P.x - 60} ${SAM_P.y + 60}) scale(1.6)`}>
        <ellipse cx={-40} cy={10} rx={52} ry={18} fill="#F4EEE0" stroke={INK} strokeWidth={5} />
        <ellipse cx={40} cy={10} rx={52} ry={18} fill="#F4EEE0" stroke={INK} strokeWidth={5} />
        {/* tape on right shoe */}
        <rect x={20} y={-14} width={44} height={16} rx={4} fill="#C9BFA8" stroke={INK} strokeWidth={3} transform="rotate(-8 42 -6)" />
        <path d="M -60 10 q 20 10 40 0 M 20 10 q 20 10 40 0" stroke="#8A93AE" strokeWidth={3} fill="none" />
      </g>
      {/* crickets */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${400 + i * 500 + Math.sin(t * 0.4 + i * 2) * 8} ${300 + i * 40} q 10 -14 20 0`} fill="none" stroke="#8FD3FF" strokeWidth={3} opacity={0.5} />
      ))}
      <FloatLabel x={960} y={240} t={t - 50} text="AT HIS SNEAKERS" color="#F6EFDF" size={44} />
    </g>
  );
};

// ---------- P2S27: "For a second, the tough 8th grade captain disappeared," (24–125 f) ----------
// The captain "C" armband + whistle prop dissolve; Sam's shoulders drop.
export const P2S27: React.FC<ShotProps> = ({ t, len }) => {
  const fade = easeInOut(clamp((t - 24) / 60));
  const p2 = samP(t, { headTilt: 10 * fade, armL: { a: -14 * fade, b: -20 }, armR: { a: 14 * fade, b: 20 }, y: SAM_P.y + fade * 16 }, [[0, 'neutral'], [len, 'tired']]);
  const p1 = meP(t, {}, [[0, 'worried']]);
  const cam = { cx: kf(t, [[0, 1030], [len, 1010]]), cy: kf(t, [[0, 640], [len, 620]]), s: kf(t, [[0, 1.325], [len, 1.325]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Backyard t={t + 680} id="ep227" />
      <Steps />
      <Hero look={ME} pose={p1} rimId="rimL" />
      <Hero look={SAM} pose={{ ...p2, ...faceAt(t, [[0, 'neutral'], [60, 'tired']]) }} rimId="rimR" />
      {/* captain badge dissolving */}
      <g transform={`translate(${SAM_P.x - 50} ${SAM_P.y - 150})`} opacity={1 - fade}>
        <rect x={-26} y={-12} width={70} height={30} rx={10} fill="#F2B95C" stroke={INK} strokeWidth={4} />
        <text x={9} y={10} textAnchor="middle" fontSize={22} fill={INK} fontWeight={700}>C</text>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={-30 + i * 40} cy={-30 - i * 14} r={4} fill="#F2B95C" opacity={0.8 - i * 0.2} />
        ))}
      </g>
      <FloatLabel x={960} y={290} t={t - 60} text="THE CAPTAIN DISAPPEARED" color="#F2B95C" size={42} />
    </g>
  );
};

// ---------- P2S28: "leaving just my brother," (23–71 f) ----------
// Sam small in frame; warm rim light isolates him.
export const P2S28: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = samP(t, { look: -0.2, headTilt: 8 }, [[0, 'tired'], [len, 'worried']]);
  const p1 = meP(t, { look: 0.5 }, [[0, 'worried']]);
  const cam = { cx: kf(t, [[0, SAM_P.x - 60], [len, SAM_P.x - 100]]), cy: kf(t, [[0, SAM_P.y - 140], [len, SAM_P.y - 120]]), s: kf(t, [[0, 1.8], [len, 1.8]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Backyard t={t + 740} id="ep228" />
      <Hero look={SAM} pose={{ ...p2, ...faceAt(t, [[0, 'tired'], [60, 'worried']]) }} rimId="rimR" />
      {/* warm rim */}
      <Glow x={SAM_P.x + 100} y={SAM_P.y - 200} r={160} o={0.3} kind="warm" />
      {/* ME watching from edge */}
      <Hero look={ME} pose={{ ...p1, x: ME_P.x - 160, y: ME_P.y + 40, scale: 0.8 }} rimId="rimL" />
      <FloatLabel x={960} y={250} t={t - 30} text="JUST MY BROTHER" color="#F6EFDF" size={50} />
    </g>
  );
};

// ---------- P2S29: "the guy who used to let me stand on his shoes so I could reach the top shelf of the pantry." (21–162 f) ----------
// Flashback inset: kitchen pantry; kid-ME on Sam's shoes reaching shelf.
export const P2S29: React.FC<ShotProps> = ({ t, len }) => {
  const reachK = easeInOut(clamp((t - 60) / 60));
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 980]]), kf(t, [[0, 620], [len, 590]]), kf(t, [[0, 1.075], [len, 1.075]]))}>
      <K.Kitchen t={t + 800} id="ep229" />
      {/* pantry shelves */}
      <g transform="translate(1250 420)">
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={-140} y={i * 110} width={280} height={14} fill="#8A6A3A" stroke={INK} strokeWidth={3} />
            {[0, 1, 2].map((j) => (
              <rect key={j} x={-120 + j * 90} y={i * 110 - 60} width={60} height={60} rx={6} fill={['#C96F4A', '#E8C86A', '#7A9A5A'][j]} stroke={INK} strokeWidth={3} opacity={0.9} />
            ))}
          </g>
        ))}
      </g>
      {/* Sam standing on floor */}
      <Hero look={SAM} pose={idle(1050, 980, 1.1, { look: -0.3 })} rimId="rimR" />
      {/* kid ME on his shoes reaching */}
      <Hero look={ME} pose={poseAt(t, [
        { f: 0, p: idle(1050, 900, 0.7, { look: 0.5, armR: { a: -80, b: -40 } }) },
        { f: len, p: { armR: { a: -110 + reachK * 20, b: -30 } } },
      ])} rimId="rimL" />
      {/* reach line to top shelf */}
      <path d={`M ${1050 + 40} ${780 - reachK * 60} L 1250 ${420 + reachK * 10}`} stroke="#F2B95C" strokeWidth={4} strokeDasharray="10 8" opacity={0.7} />
      <Tag x={960} y={300} t={t - 60} text="FLASHBACK" w={200} />
      <FloatLabel x={960} y={360} t={t - 30} text="THE PANTRY SHELF" color="#F2B95C" size={42} />
    </g>
  );
};

// ---------- P2S30: "If I tell them it's broken," (26–65 f) ----------
// Sam's voice — small Say; his hand twitches toward sleeve then stops.
export const P2S30: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = samP(t, { armR: { a: -20, b: -30 } }, [[0, 'worried']]);
  const p1 = meP(t, { look: 0.6 }, [[0, 'worried']]);
  const cam = { cx: kf(t, [[0, 1030], [len, 1020]]), cy: kf(t, [[0, 640], [len, 615]]), s: kf(t, [[0, 1.325], [len, 1.325]]) };
  const [sx, sy] = sayScr(t, SAM_P.x, SAM_P.y - 270);
  const twitch = t > 50 && t < 62 ? Math.sin((t - 50) * 2) * 8 : 0;
  return (
    <>
      <g transform={camT(cam.cx, cam.cy, cam.s)}>
        <Backyard t={t + 850} id="ep230" />
        <Steps />
        <Hero look={ME} pose={p1} rimId="rimL" />
        <Hero look={SAM} pose={{ ...p2, ...faceAt(t, [[0, 'worried'], [len, 'tired']]) }} rimId="rimR" />
        {/* hand twitch toward sleeve */}
        <g transform={`translate(${SAM_P.x - 90 + twitch} ${SAM_P.y - 140}) rotate(${twitch * 3})`} opacity={clamp((t - 30) / 15)}>
          <ellipse rx={20} ry={26} fill="#E8B48A" stroke={INK} strokeWidth={4} />
        </g>
      </g>
      <Say x={sx + 110} y={sy - 90} tx={sx} ty={sy + 10} text="IF I TELL THEM IT'S BROKEN…" at={28} until={len - 2} t={t} fs={36} maxW={520} />
    </>
  );
};

// ---------- P2S31: "Sam murmured," (7–54 f) ----------
// Whisper: speech as tiny text drifting, not bubble.
export const P2S31: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = samP(t, { headTilt: 6, look: -0.5 }, [[0, 'tired']]);
  const p1 = meP(t, {}, [[0, 'neutral']]);
  const cam = { cx: kf(t, [[0, 1030], [len, 1020]]), cy: kf(t, [[0, 640], [len, 615]]), s: kf(t, [[0, 1.25], [len, 1.25]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Backyard t={t + 900} id="ep231" />
      <Steps />
      <Hero look={ME} pose={p1} rimId="rimL" />
      <Hero look={SAM} pose={p2} rimId="rimR" />
      {/* whisper wisps */}
      {['…', '…', '…'].map((d, i) => (
        <text key={i} x={SAM_P.x - 140 - i * 24} y={SAM_P.y - 300 - i * 18 + Math.sin(t * 0.3 + i) * 4} fontSize={26} fill="#8A93AE" opacity={0.5 + 0.3 * Math.sin(t * 0.2 + i)} fontFamily="'Segoe Print',cursive">{d}</text>
      ))}
      <FloatLabel x={960} y={300} t={t - 20} text="MURMURED" color="#8A93AE" size={40} />
    </g>
  );
};

// ---------- P2S32: "so low I almost didn't hear him over the crickets." (20–89 f) ----------
// Crickets loud (big), Sam's whisper tiny; sound-wave contrast.
export const P2S32: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = samP(t, { headTilt: 8, look: -0.5 }, [[0, 'tired']]);
  const p1 = meP(t, { look: 0.55 }, [[0, 'neutral']]);
  const cam = { cx: kf(t, [[0, 1020], [len, 1010]]), cy: kf(t, [[0, 640], [len, 615]]), s: kf(t, [[0, 1.175], [len, 1.175]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Backyard t={t + 950} id="ep232" />
      <Steps />
      <Hero look={ME} pose={p1} rimId="rimL" />
      <Hero look={SAM} pose={p2} rimId="rimR" />
      {/* crickets — big chirp arcs everywhere */}
      {Array.from({ length: 6 }, (_, i) => {
        const cx = 400 + i * 220, cy = 350 + (i % 3) * 60;
        const chirp = Math.sin(t * 0.8 + i * 1.7) > 0.3;
        return chirp ? <path key={i} d={`M ${cx} ${cy} q 12 -16 24 0 M ${cx + 30} ${cy - 4} q 12 -16 24 0`} stroke="#8FD3FF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} /> : null;
      })}
      {/* tiny whisper dot */}
      <circle cx={SAM_P.x - 100} cy={SAM_P.y - 280} r={5 + Math.sin(t * 0.5) * 2} fill="#C8CCD8" opacity={0.7} />
      <FloatLabel x={960} y={300} t={t - 30} text="OVER THE CRICKETS" color="#8FD3FF" size={42} />
    </g>
  );
};

// ---------- P2S33: "They'll bench me for the championship on Friday." (41–124 f) ----------
// Say bubble; a bench materializes; Sam's hand grips knee.
export const P2S33: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = samP(t, { headTilt: 10, look: -0.4 }, [[0, 'worried'], [len, 'tired']]);
  const p1 = meP(t, {}, [[0, 'neutral']]);
  const cam = { cx: kf(t, [[0, 1030], [len, 1010]]), cy: kf(t, [[0, 640], [len, 615]]), s: kf(t, [[0, 1.275], [len, 1.275]]) };
  const [sx, sy] = sayScr(t, SAM_P.x, SAM_P.y - 270);
  const benchK = easeOut(clamp((t - 50) / 30));
  return (
    <>
      <g transform={camT(cam.cx, cam.cy, cam.s)}>
        <Backyard t={t + 1000} id="ep233" />
        <Steps />
        <Hero look={ME} pose={p1} rimId="rimL" />
        <Hero look={SAM} pose={p2} rimId="rimR" />
        {/* bench ghost */}
        <g transform={`translate(${SAM_P.x - 160} ${SAM_P.y + 30})`} opacity={benchK * 0.8}>
          <rect x={0} y={0} width={200} height={26} rx={8} fill="#3A3468" stroke={INK} strokeWidth={4} />
          <rect x={10} y={26} width={16} height={60} fill="#2A2450" />
          <rect x={174} y={26} width={16} height={60} fill="#2A2450" />
        </g>
      </g>
      <Say x={sx + 120} y={sy - 90} tx={sx} ty={sy + 10} text="THEY'LL BENCH ME FOR THE CHAMPIONSHIP." at={42} until={len - 4} t={t} fs={36} maxW={560} />
      <Tag x={960} y={330} t={t - 30} text="FRIDAY" w={170} />
    </>
  );
};

// ---------- P2S34: "Okay. And if I'm on the bench," (28–92 f) ----------
// ME: "Okay." small bubble; Sam's shoulders start to curl.
export const P2S34: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.6 }, [[0, 'neutral'], [30, 'worried']]);
  const p2 = samP(t, { headTilt: 12, y: SAM_P.y + 10, look: -0.5 }, [[0, 'tired']]);
  const pp2 = { ...p2, ...faceAt(t, [[0, 'tired'], [len, 'worried']]) };
  const cam = { cx: kf(t, [[0, 1020], [len, 1000]]), cy: kf(t, [[0, 645], [len, 620]]), s: kf(t, [[0, 1.225], [len, 1.225]]) };
  const [mx, my] = sayScr(t, ME_P.x, ME_P.y - 260);
  return (
    <>
      <g transform={camT(cam.cx, cam.cy, cam.s)}>
        <TwoShot t={t} len={len} me={p1} sam={pp2} id="ep234" />
      </g>
      <Say x={mx - 60} y={my - 70} tx={mx} ty={my + 10} text="OKAY." at={30} until={60} t={t} fs={40} maxW={200} />
    </>
  );
};

// ---------- P2S35: "the whole team falls apart." (35–92 f) ----------
// Team silhouettes (from P2S2) crack/fade around Sam's absence; domino feel.
export const P2S35: React.FC<ShotProps> = ({ t, len }) => {
  const fall = easeInOut(clamp((t - 35) / 50));
  const p2 = samP(t, { headTilt: 14, look: -0.5, armL: { a: -18, b: -26 }, armR: { a: 18, b: 26 } }, [[0, 'tired']]);
  const p1 = meP(t, {}, [[0, 'worried']]);
  const cam = { cx: kf(t, [[0, 1020], [len, 1000]]), cy: kf(t, [[0, 640], [len, 615]]), s: kf(t, [[0, 1.2], [len, 1.2]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Backyard t={t + 1050} id="ep235" />
      <Steps />
      {/* team ghost silhouettes toppling */}
      {[0, 1, 2].map((i) => {
        const tilt = fall * (14 + i * 8);
        return (
          <g key={i} transform={`translate(${700 + i * 260} 700) rotate(${tilt})`} opacity={0.5 * (1 - fall * 0.5)}>
            <line x1={0} y1={0} x2={0} y2={-180} stroke={INK} strokeWidth={9} strokeLinecap="round" />
            <circle cx={0} cy={-205} r={24} fill="#8FD3FF" stroke={INK} strokeWidth={4} />
            <line x1={-14} y1={-160} x2={-44} y2={-110} stroke={INK} strokeWidth={7} strokeLinecap="round" />
            <line x1={14} y1={-160} x2={44} y2={-110} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          </g>
        );
      })}
      <Hero look={ME} pose={p1} rimId="rimL" />
      <Hero look={SAM} pose={{ ...p2, ...faceAt(t, [[0, 'tired'], [len, 'worried']]) }} rimId="rimR" />
      <Floaty x={ME_P.x + 40} y={ME_P.y - 210} t={t} s={0.62} ph={1}>
        <WatchProp kind="walnut" s={1} t={t} />
      </Floaty>
      <FloatLabel x={960} y={280} t={t - 50} text="THE WHOLE TEAM" color="#F6EFDF" size={46} />
      <FloatLabel x={960} y={340} t={t - 20} text="FALLS APART" color="#FF9E7A" size={46} />
    </g>
  );
};

// ---------- P2S36: "He didn't say the rest out loud," (59–115 f) ----------
// Sam silent; mouth closed line; unspoken words as faded text.
export const P2S36: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = samP(t, { headTilt: 14, look: -0.5 }, [[0, 'tired']]);
  const p1 = meP(t, { look: 0.55 }, [[0, 'worried']]);
  const cam = { cx: kf(t, [[0, 1020], [len, 1010]]), cy: kf(t, [[0, 640], [len, 615]]), s: kf(t, [[0, 1.225], [len, 1.225]]) };
  const fade = easeInOut(clamp((t - 59) / 40));
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Backyard t={t + 1100} id="ep236" />
      <Steps />
      <Hero look={ME} pose={p1} rimId="rimL" />
      <Hero look={SAM} pose={{ ...p2, ...faceAt(t, [[0, 'tired'], [len, 'worried']]) }} rimId="rimR" />
      <Floaty x={ME_P.x + 40} y={ME_P.y - 210} t={t} s={0.62} ph={1}>
        <WatchProp kind="walnut" s={1} t={t} />
      </Floaty>
      {/* unspoken words ghosting */}
      <text x={SAM_P.x} y={SAM_P.y - 340} textAnchor="middle" fontSize={34} fill="#8A93AE" opacity={fade * 0.6} fontFamily="'Segoe Print',cursive" fontStyle="italic">…or the season's over</text>
      <FloatLabel x={960} y={300} t={t - 50} text="DIDN'T SAY THE REST" color="#8A93AE" size={44} />
    </g>
  );
};

// ---------- P2S37: "though I could hear it in the way his shoulders slumped." (25–105 f) ----------
// Close on Sam's shoulders; they sink; watch pulses once (reaction!).
export const P2S37: React.FC<ShotProps> = ({ t, len }) => {
  const slump = easeInOut(clamp((t - 25) / 60));
  const p2 = samP(t, { headTilt: 16 * slump, look: -0.5, armL: { a: -22 * slump, b: -30 }, armR: { a: 22 * slump, b: 30 }, y: SAM_P.y + slump * 24 }, [[0, 'tired']]);
  const p1 = meP(t, { look: 0.5 }, [[0, 'worried']]);
  const cam = { cx: kf(t, [[0, SAM_P.x - 100], [len, SAM_P.x - 140]]), cy: kf(t, [[0, SAM_P.y - 180], [len, SAM_P.y - 160]]), s: kf(t, [[0, 2.35], [len, 2.35]]) };
  const pulse = t > 90 ? clamp((t - 90) / 20) * (1 - clamp((t - 120) / 20)) : 0;
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Backyard t={t + 1150} id="ep237" />
      <Hero look={SAM} pose={{ ...p2, ...faceAt(t, [[0, 'tired'], [len, 'worried']]) }} rimId="rimR" />
      {/* shoulder slump lines */}
      <g stroke="#8A93AE" strokeWidth={4} fill="none" opacity={slump * 0.7}>
        <path d={`M ${SAM_P.x - 90} ${SAM_P.y - 210} q -20 30 -10 60`} />
        <path d={`M ${SAM_P.x + 90} ${SAM_P.y - 210} q 20 30 10 60`} />
      </g>
      {/* watch reacts — first emotional pulse */}
      <Floaty x={ME_P.x + 40} y={ME_P.y - 210} t={t} s={0.8} ph={1}>
        <Glow x={0} y={0} r={40 + pulse * 40} o={0.3 + pulse * 0.5} kind="cool" />
        <WatchProp kind="walnut" s={1} t={t} tick={pulse > 0.4 ? 1 : 0} />
      </Floaty>
      {pulse > 0.3 ? <ClickRing x={ME_P.x + 40} y={ME_P.y - 210} t={(t - 90) * 0.8} color="#C8CCD8" /> : null}
      <FloatLabel x={960} y={240} t={t - 60} text="SHOULDERS SLUMPED" color="#F6EFDF" size={46} />
    </g>
  );
};

// ---------- P2S38: "If I let them down, I'm nothing." (23–108 f) ----------
// Climax: Sam's silhouette shrinks/dims; "I'M NOTHING" hangs; final beat holds.
export const P2S38: React.FC<ShotProps> = ({ t, len }) => {
  const shrink = easeInOut(clamp((t - 40) / 60));
  const p2 = samP(t, { headTilt: 18, look: -0.6, y: SAM_P.y + shrink * 20, scale: SAM_P.s * (1 - shrink * 0.15) }, [[0, 'tired']]);
  const p1 = meP(t, { look: 0.55, headTilt: 6 }, [[0, 'worried'], [len, 'shock']]);
  const cam = { cx: kf(t, [[0, 1010], [len, 1000]]), cy: kf(t, [[0, 645], [len, 620]]), s: kf(t, [[0, 1.225], [len, 1.225]]) };
  const [sx, sy] = sayScr(t, SAM_P.x, SAM_P.y - 280);
  return (
    <>
      <g transform={camT(cam.cx, cam.cy, cam.s)}>
        <Backyard t={t + 1200} id="ep238" />
        <Steps />
        <Hero look={ME} pose={p1} rimId="rimL" />
        <Hero look={SAM} pose={{ ...p2, ...faceAt(t, [[0, 'tired'], [len, 'worried']]) }} rimId="rimR" />
        {/* dimming vignette on Sam */}
        <ellipse cx={SAM_P.x} cy={SAM_P.y - 160} rx={200} ry={240} fill="#171327" opacity={shrink * 0.4} />
        {/* watch dims too */}
        <Floaty x={ME_P.x + 40} y={ME_P.y - 210} t={t} s={0.62} ph={1} o={1 - shrink * 0.4}>
          <WatchProp kind="walnut" s={1} t={t} />
        </Floaty>
      </g>
      <Say x={sx + 130} y={sy - 100} tx={sx} ty={sy + 10} text="IF I LET THEM DOWN, I'M NOTHING." at={25} until={len - 4} t={t} fs={38} maxW={600} />
      {/* hold the last frame dark */}
      <rect x={0} y={0} width={1920} height={1080} fill="#171327" opacity={clamp((t - len + 20) / 20) * 0.35} />
    </>
  );
};

export const p2c3Shots: ShotMap = {
  P2S25, P2S26, P2S27, P2S28, P2S29, P2S30, P2S31, P2S32, P2S33, P2S34, P2S35, P2S36, P2S37, P2S38,
};
