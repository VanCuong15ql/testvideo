import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p1c6 — the silver watch. P1S39–P1S45 (~25 s).
// Sets: Bedroom night (can't get out of bed) → Gym bleachers dusk.
// WatchProp kind 'grape' hovers at ME's right ear: no tick, soft shh-shh, spins 3×
// at the gym bleachers and drops an inch closer to his collar.

const {
  ME, Bedroom, Gym, WatchProp, Floaty, FloatLabel, Tag, Hero, Glow, Dust,
  camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt, idle, walkPose, walkPhase,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle, Stars, Moon, NightSky, headTop,
} = K;

const POS = { x: 960, y: 990, s: 1.0 };
const earR = (p: Pose): [number, number] => [p.x - p.look * 14 * p.scale, p.y - 196 * p.scale]; // right ear = look side... use +look for right? keep consistent: right ear is screen-left when facing viewer? Use +x side.
const earAtR = (p: Pose): [number, number] => [p.x + p.look * 14 * p.scale + 30, p.y - 196 * p.scale];

const me = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(POS.x, POS.y, POS.s, { look: 0.15, ...extra }),
  ...faceAt(t, expr),
});

// ---------- P1S39: "Except for the last three weeks, there's no way I'm going to be able to get out of bed." (24–107 f) ----------
// Bedroom night; ME sits up slowly, blanket pooled; alarm clock shows 7:00 blinking.
export const P1S39: React.FC<ShotProps> = ({ t, len }) => {
  const sit = easeInOut(clamp((t - 20) / 60));
  const p = poseAt(t, [
    { f: 0, p: idle(POS.x, POS.y, POS.s, { look: 0.1, headTilt: 14, expr: 'tired' }) },
    { f: len * 0.6, p: { headTilt: 10, y: POS.y - 20 * sit, armL: { a: -10, b: -20 } } },
    { f: len, p: { headTilt: 8, y: POS.y - 30 * sit, look: -0.2 } },
  ]);
  const pp = { ...p, ...faceAt(t, [[0, 'tired'], [70, 'worried']]) };
  return (
    <g transform={camT(kf(t, [[0, 940], [len, 900]]), kf(t, [[0, 610], [len, 580]]), kf(t, [[0, 1.075], [len, 1.075]]))}>
      <Bedroom t={t} id="ep39" clock="07:00" lamp={0.7} />
      {/* blanket pooled at his feet */}
      <ellipse cx={POS.x} cy={POS.y + 60} rx={160} ry={36} fill="#4A5A8A" stroke={INK} strokeWidth={4} opacity={0.95} />
      <Hero look={ME} pose={pp} rimId="rimR" />
      {/* alarm clock blinking 7:00 */}
      <g transform={`translate(${POS.x + 200} ${POS.y - 240})`}>
        <rect x={-36} y={-28} width={72} height={56} rx={10} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
        <text x={0} y={12} textAnchor="middle" fontSize={22} fill={t % 30 < 15 ? '#B4543F' : '#8A93AE'} fontFamily="monospace" fontWeight={700}>7:00</text>
        {[0, 1].map((i) => <path key={i} d={`M ${-14 + i * 28} -34 l 6 -10`} stroke={INK} strokeWidth={3} />)}
      </g>
      <FloatLabel x={960} y={260} t={t - 50} text="3 WEEKS LATER" color="#F6EFDF" size={50} />
      <Stars seed={5} x0={400} y0={-300} w={1200} h={400} t={t} n={30} o={0.7} />
    </g>
  );
};

// ---------- P1S40: "There has been a tiny silver pocket watch hovering right beside my right ear." (0–129 f) ----------
// Push in; watch fades in beside ear, glowing faint silver.
export const P1S40: React.FC<ShotProps> = ({ t, len }) => {
  const p = me(t, {}, [[0, 'tired'], [80, 'worried']]);
  const [ex, ey] = earAtR(p);
  const appear = easeOut(clamp((t - 15) / 40));
  return (
    <g transform={camT(kf(t, [[0, 930], [len, 895]]), kf(t, [[0, 620], [len, 575]]), kf(t, [[0, 1.65], [len, 1.65]]))}>
      <Bedroom t={t + 50} id="ep40" lamp={0.6} />
      <Hero look={ME} pose={p} rimId="rimR" />
      <g opacity={appear}>
        <Glow x={ex} y={ey} r={55} o={0.35 * appear} kind="cool" />
        <Floaty x={ex} y={ey + Math.sin(t * 0.12) * 6} t={t} s={0.85} ph={1}>
          <WatchProp kind="grape" s={1} t={t} tick={0} />
        </Floaty>
      </g>
      <FloatLabel x={POS.x + 260} y={400} t={t - 60} text="SILVER WATCH" color="#C8CCD8" size={46} />
      <FloatLabel x={POS.x - 300} y={370} t={t - 20} text="RIGHT EAR" color="#BFE6FF" size={38} />
    </g>
  );
};

// ---------- P1S41: "It doesn't tick loudly." (20–69 f) ----------
// Macro on watch face; second hand creeps, almost silent; "no tick" visual = muted rings.
export const P1S41: React.FC<ShotProps> = ({ t, len }) => {
  const p = me(t, {}, [[0, 'neutral']]);
  const [ex, ey] = earAtR(p);
  const creep = easeInOut(clamp((t - 10) / 50));
  return (
    <g transform={camT(kf(t, [[0, ex - 40], [len, ex - 30]]), kf(t, [[0, ey - 20], [len, ey - 30]]), kf(t, [[0, 4.2], [len, 4.2]]))}>
      <Bedroom t={t + 100} id="ep41" lamp={0.4} />
      <g transform={`translate(${ex - (960 - POS.x) * 0} ${ey})`}>
        {/* watch face macro */}
        <Floaty x={40} y={0} t={t} s={2.2} ph={0}>
          <WatchProp kind="grape" s={1} t={t} needle={creep * 2} tick={0} />
        </Floaty>
        {/* ghost tick marks that DON'T ring */}
        {[0, 1].map((i) => (
          <circle key={i} cx={110 + i * 30} cy={-10 + i * 20} r={8} fill="none" stroke="#8A93AE" strokeWidth={2.5} strokeDasharray="4 4" opacity={0.5} />
        ))}
      </g>
      <FloatLabel x={960} y={220} t={t - 30} text="NO TICK" color="#8A93AE" size={52} />
      {/* crossed-out tick icon */}
      <g transform="translate(960 320)">
        <circle r={34} fill="none" stroke="#FF6A5A" strokeWidth={6} />
        <line x1={-20} y1={-20} x2={20} y2={20} stroke="#FF6A5A" strokeWidth={6} strokeLinecap="round" />
      </g>
    </g>
  );
};

// ---------- P1S42: "It makes a soft, rhythmic shh-shh sound," (6–126 f) ----------
// Watch pulses with a slow breath rhythm; "shh" puffs drift off like wind.
export const P1S42: React.FC<ShotProps> = ({ t, len }) => {
  const p = me(t, {}, [[0, 'neutral'], [90, 'tired']]);
  const [ex, ey] = earAtR(p);
  const breath = 0.5 + 0.5 * Math.sin(t * 0.18);
  return (
    <g transform={camT(kf(t, [[0, 930], [len, 900]]), kf(t, [[0, 620], [len, 580]]), kf(t, [[0, 1.65], [len, 1.65]]))}>
      <Bedroom t={t + 150} id="ep42" lamp={0.6} />
      <Hero look={ME} pose={p} rimId="rimR" />
      <Floaty x={ex} y={ey + Math.sin(t * 0.12) * 6} t={t} s={0.9} ph={1}>
        <Glow x={0} y={0} r={44 + breath * 18} o={0.3 + breath * 0.25} kind="cool" />
        <WatchProp kind="grape" s={1} t={t} tick={breath > 0.8 ? 1 : 0} needle={t * 0.01} />
      </Floaty>
      {/* shh puffs */}
      {Array.from({ length: 4 }, (_, i) => {
        const ph = (t * 0.3 + i * 0.25) % 1;
        return (
          <g key={i} opacity={(1 - ph) * 0.7}>
            <text x={ex + 70 + ph * 90} y={ey - 40 - ph * 70} fontSize={26} fill="#BFE6FF" fontFamily="'Segoe Print',cursive" fontWeight={700}>shh</text>
          </g>
        );
      })}
      {/* rhythm rings — slow, soft */}
      {[0, 1, 2].map((i) => {
        const rt = (t * 0.25 + i * 30) % 90;
        return rt < 40 ? <circle key={i} cx={ex} cy={ey} r={20 + rt * 1.6} fill="none" stroke="#BFE6FF" strokeWidth={3} opacity={(1 - rt / 40) * 0.4} /> : null;
      })}
      <FloatLabel x={POS.x + 250} y={390} t={t - 70} text="SHH-SHH" color="#BFE6FF" size={46} />
    </g>
  );
};

// ---------- P1S43: "like wind brushing through dry grass." (6–77 f) ----------
// Grass blades sway at frame bottom; watch's glow ripples like wind lines.
export const P1S43: React.FC<ShotProps> = ({ t, len }) => {
  const p = me(t, {}, [[0, 'tired'], [50, 'neutral']]);
  const [ex, ey] = earAtR(p);
  return (
    <g transform={camT(kf(t, [[0, 920], [len, 880]]), kf(t, [[0, 640], [len, 600]]), kf(t, [[0, 1.45], [len, 1.45]]))}>
      <Bedroom t={t + 200} id="ep43" lamp={0.5} />
      {/* dry grass strip along the bottom (out-of-place on purpose: "grass" metaphor) */}
      <g>
        {Array.from({ length: 16 }, (_, i) => {
          const gx = 300 + i * 90, sway = Math.sin(t * 0.15 + i * 0.7) * 14;
          return <path key={i} d={`M ${gx} 1080 q ${sway * 0.4} -60 ${sway} -110`} stroke={i % 3 ? '#C9A04A' : '#A87E32'} strokeWidth={5} fill="none" strokeLinecap="round" />;
        })}
      </g>
      <Hero look={ME} pose={p} rimId="rimR" />
      <Floaty x={ex} y={ey} t={t} s={0.9} ph={1}>
        <WatchProp kind="grape" s={1} t={t} needle={t * 0.015} />
      </Floaty>
      {/* wind streaks */}
      {[0, 1, 2].map((i) => {
        const wx = 400 + ((t * 6 + i * 300) % 1200);
        return <path key={i} d={`M ${wx} ${700 + i * 60} q 40 -8 80 0`} stroke="#BFE6FF" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.35} />;
      })}
      <FloatLabel x={960} y={280} t={t - 40} text="WIND IN GRASS" color="#D8C98A" size={46} />
    </g>
  );
};

// ---------- P1S44: "Every time I walk past the gym bleachers," (27–97 f) ----------
// Gym set; ME walks past bleachers (walkPose); watch glows brighter.
export const P1S44: React.FC<ShotProps> = ({ t, len }) => {
  const wx = kf(t, [[0, 500], [len, 1450]]);
  const p = walkPose(wx, walkPhase(wx, 500, 1.0), 1000, 1.0, { look: 0.8, ...faceAt(t, [[0, 'neutral'], [60, 'worried']]) }, 1);
  const pp = p;
  const [ex, ey] = earAtR(pp);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 980]]), kf(t, [[0, 640], [len, 610]]), kf(t, [[0, 1.1], [len, 1.1]]))}>
      <Gym t={t + 250} id="ep44" />
      {/* bleachers silhouette left */}
      <g transform="translate(300 700)">
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${i * 60} ${-i * 40})`}>
            <rect x={0} y={0} width={300} height={16} fill="#3A3468" />
            <rect x={0} y={-26} width={300} height={10} fill="#443D70" />
          </g>
        ))}
      </g>
      <Hero look={ME} pose={pp} rimId="rimR" />
      <Floaty x={ex} y={ey + Math.sin(t * 0.14) * 7} t={t} s={1.0} ph={1}>
        <Glow x={0} y={0} r={50} o={0.4 + 0.2 * Math.sin(t * 0.2)} kind="cool" />
        <WatchProp kind="grape" s={1.1} t={t} needle={t * 0.03} tick={Math.sin(t * 0.3) > 0.7 ? 1 : 0} />
      </Floaty>
      <FloatLabel x={960} y={280} t={t - 30} text="GYM BLEACHERS" color="#F6EFDF" size={48} />
      <Dust t={t} seed={88} x0={500} y0={500} w={900} h={450} n={18} o={0.4} />
    </g>
  );
};

// ---------- P1S45: "the little silver watch spins three times in midair and drops an inch closer to my collar." (3–170 f) ----------
// Climax of page 1: watch spins 3× fast, drops, ME flinches; badge glint.
export const P1S45: React.FC<ShotProps> = ({ t, len }) => {
  const spinPh = clamp((t - 10) / 60); // 0..1 over spin
  const spins = spinPh * 3; // three full rotations
  const dropK = easeIn(clamp((t - 75) / 25));
  const flinch = t > 78 && t < 100 ? Math.sin((t - 78) * 1.4) * 6 * (1 - (t - 78) / 22) : 0;
  const p = poseAt(t, [
    { f: 0, p: idle(POS.x, POS.y, POS.s, { look: 0.3 }) },
    { f: 78, p: { look: 0.5, headTilt: -8 } },
    { f: 95, p: { look: 0.4, headTilt: -5 } },
    { f: len, p: { look: 0.3, headTilt: -4 } },
  ]);
  const pp = { ...p, ...faceAt(t, [[0, 'worried'], [80, 'shock'], [110, 'worried']]) };
  const [ex, ey] = earAtR(pp);
  const wx = ex - dropK * 60;
  const wy = ey + 30 + dropK * 90; // drops an inch closer to collar (down toward chest)
  return (
    <g transform={camT(kf(t, [[0, 930], [len, 890]]), kf(t, [[0, 620], [len, 570]]), kf(t, [[0, 1.75], [len, 1.75]]))}>
      <Gym t={t + 300} id="ep45" />
      <Hero look={ME} pose={{ ...pp, x: POS.x + flinch }} rimId="rimR" />
      <Floaty x={wx} y={wy} t={t} s={1.05} ph={1}>
        <g transform={`rotate(${spins * 360})`}>
          <Glow x={0} y={0} r={55} o={0.5} kind="cool" />
          <WatchProp kind="grape" s={1.15} t={t} needle={t * 0.05} />
        </g>
      </Floaty>
      {/* spin speed lines */}
      {spinPh > 0 && spinPh < 1 ? [0, 1, 2].map((i) => {
        const a = spins * Math.PI * 2 + i * 2.1;
        return <line key={i} x1={wx + Math.cos(a) * 60} y1={wy + Math.sin(a) * 60} x2={wx + Math.cos(a) * 85} y2={wy + Math.sin(a) * 85} stroke="#C8CCD8" strokeWidth={4} strokeLinecap="round" opacity={0.6} />;
      }) : null}
      {t > 78 ? <ClickRing x={wx} y={wy} t={t - 78} color="#C8CCD8" /> : null}
      <ClickTicks x={wx + 70} y={wy - 10} t={t - 70} n={3} />
      <FloatLabel x={POS.x + 250} y={380} t={t - 100} text="SPINS 3×" color="#C8CCD8" size={48} />
      <Tag x={960} y={330} t={t - 10} text="CLOSER" w={170} />
    </g>
  );
};

export const p1c6Shots: ShotMap = {
  P1S39, P1S40, P1S41, P1S42, P1S43, P1S44, P1S45,
};
