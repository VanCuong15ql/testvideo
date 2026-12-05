import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p1c3 — Leo's taillight. P1S17–P1S23 (~28 s).
// Set: Classroom (day). LEO sits at his desk; TaillightProp orbits his left temple.
// Mr. Chen writes a formula on the board (P1S20–21) — each chalk stroke = taillight blip-blip.
// P1S23: Leo sweeps hair over it → the red glow brightens through his bangs.

const {
  LEO, ME, Classroom, TaillightProp, Floaty, FloatLabel, Tag, Hero, Glow, Dust,
  camT, kf, clamp, lerp, easeOut, easeInOut, backOut, poseAt, faceAt, idle, walkPose,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle, headTop,
} = K;

const L = { x: 1080, y: 830, s: 0.95 }; // Leo's desk, right-of-centre

/** Chalk formula scribble for the board (board area x 426–1054, y 196–524 per crush notes). */
const FormulaBoard: React.FC<{ t: number }> = ({ t }) => {
  const strokes = [
    { d: 'M 480 300 q 40 -30 80 0 t 80 0', w: 5 },
    { d: 'M 480 340 q 30 -20 60 0 t 60 0 t 60 0', w: 4 },
    { d: 'M 560 380 l 60 0 l -20 40 l 50 0', w: 5 },
    { d: 'M 480 430 q 50 20 100 0 t 90 -10', w: 4 },
  ];
  return (
    <g stroke="#F4EEE0" fill="none" strokeLinecap="round">
      {strokes.map((s, i) => {
        const k = clamp((t - i * 22 - 10) / 26);
        return <path key={i} d={s.d} strokeWidth={s.w} strokeDasharray={600} strokeDashoffset={600 * (1 - k)} opacity={0.9} />;
      })}
      {/* chalk dust puffs at the writing tip */}
      <circle cx={lerp(480, 1050, clamp(t / 120))} cy={300 + Math.sin(t * 0.2) * 40} r={5} fill="#FFF6D8" opacity={0.7} />
    </g>
  );
};

const leo = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(L.x, L.y, L.s, { look: -0.4, ...extra }),
  ...faceAt(t, expr),
});

const taillightPos = (t: number, cover: number): [number, number] => {
  // orbits the left temple; when Leo covers it with hair it presses closer & hides half
  const a = t * 0.09;
  const cx = L.x - 95 * L.s, cy = L.y - 190 * L.s;
  return [cx + Math.cos(a) * 34, cy + Math.sin(a) * 26 - cover * 14];
};

// ---------- P1S17: "My classmate Leo has a tiny," (39–100 f) ----------
// Pan from empty-ish classroom to Leo; taillight blip enters frame.
export const P1S17: React.FC<ShotProps> = ({ t, len }) => {
  const p = leo(t, {}, [[0, 'neutral'], [60, 'oops']]);
  const [tx, ty] = taillightPos(t, 0);
  return (
    <g transform={camT(kf(t, [[0, 800], [len, 1010]]), kf(t, [[0, 620], [len, 590]]), kf(t, [[0, 1.175], [len, 1.175]]))}>
      <Classroom t={t + 600} id="ep17" time="day" />
      <Hero look={LEO} pose={p} rimId="rimR" />
      <Floaty x={tx} y={ty} t={t} s={0.8}>
        <TaillightProp s={1} t={t} />
      </Floaty>
      <FloatLabel x={960} y={300} t={t - 30} text="MY CLASSMATE" color="#F6EFDF" size={48} />
      <Dust t={t} seed={55} x0={600} y0={480} w={760} h={400} n={12} o={0.3} />
    </g>
  );
};

// ---------- P1S18: "blinking red bicycle taillight orbiting his left temple," (4–113 f) ----------
// Close-up on Leo's head; taillight orbits, blinks on a beat.
export const P1S18: React.FC<ShotProps> = ({ t, len }) => {
  const p = leo(t, { look: -0.55, headTilt: -4 }, [[0, 'worried'], [70, 'oops']]);
  const [tx, ty] = taillightPos(t, 0);
  const blink = Math.sin(t * 0.55) > 0.2 ? 1 : 0.25;
  const [sx, sy] = [960 + (1080 - 960) * 1.6, 540 + (830 - 590) * 1.6];
  return (
    <g transform={camT(kf(t, [[0, 1020], [len, 1000]]), kf(t, [[0, 570], [len, 550]]), kf(t, [[0, 2.35], [len, 2.35]]))}>
      <Classroom t={t + 700} id="ep18" time="day" />
      <Hero look={LEO} pose={p} rimId="rimR" />
      {/* orbit path dotted */}
      <ellipse cx={1080 - 95 * L.s} cy={830 - 190 * L.s} rx={34} ry={26} fill="none" stroke="#FF6A5A" strokeWidth={2.5} strokeDasharray="6 8" opacity={0.5} />
      <Floaty x={tx} y={ty} t={t} s={0.95}>
        <g opacity={blink}>
          <Glow x={0} y={0} r={46} o={0.55 * blink} kind="red" />
          <TaillightProp s={1.1} t={t} />
        </g>
      </Floaty>
      <FloatLabel x={sx} y={sy - 260} t={t - 40} text="BLINKING" color="#FF8A7A" size={44} />
      <ClickTicks x={tx + 60} y={ty} t={t} n={2} />
    </g>
  );
};

// ---------- P1S19: "because he has been hiding the fact that he accidentally dropped the science lab's glass beaker…" (3–206 f) ----------
// Flashback insert: beaker slips from Leo's hand into recycling bin; back to worried Leo.
export const P1S19: React.FC<ShotProps> = ({ t, len }) => {
  const p = leo(t, { look: -0.3, headTilt: 8, armL: { a: -20, b: -30 } }, [[0, 'worried'], [100, 'oops'], [160, 'worried']]);
  const [tx, ty] = taillightPos(t, 0);
  const slip = easeInOut(clamp((t - 80) / 40));
  return (
    <g transform={camT(kf(t, [[0, 900], [len * 0.55, 700], [len, 1000]]), kf(t, [[0, 600], [len * 0.55, 620], [len, 560]]), kf(t, [[0, 1.2], [len * 0.55, 1.35], [len, 1.8]]))}>
      <Classroom t={t + 800} id="ep19" time="day" />
      <Hero look={LEO} pose={p} rimId="rimR" />
      <Floaty x={tx} y={ty} t={t} s={0.9}>
        <TaillightProp s={1} t={t} />
      </Floaty>
      {/* flashback inset: beaker + bin */}
      {t > 60 && t < 190 ? (
        <g opacity={clamp((t - 60) / 15) * clamp((190 - t) / 15)}>
          <rect x={300} y={300} width={380} height={240} rx={14} fill="#F6EFDF" stroke={INK} strokeWidth={5} />
          <text x={490} y={345} textAnchor="middle" fontSize={26} fill={INK} fontFamily="'Segoe Print',cursive" fontWeight={700}>TUESDAY</text>
          {/* beaker tipping */}
          <g transform={`translate(430 ${430 + slip * 40}) rotate(${slip * 60})`}>
            <path d="M -22 -30 L 22 -30 L 14 20 L -14 20 Z" fill="#BFE6FF" opacity={0.75} stroke={INK} strokeWidth={4} />
            <path d="M -14 20 L 14 20 L 10 30 L -10 30 Z" fill="#8FD3FF" opacity={0.6} stroke={INK} strokeWidth={3} />
          </g>
          {/* recycling bin */}
          <g transform="translate(560 430)">
            <rect x={-34} y={-40} width={68} height={80} rx={8} fill="#3E7A4A" stroke={INK} strokeWidth={4} />
            <rect x={-26} y={-32} width={52} height={10} rx={4} fill="#2A5A36" />
            <path d="M -20 -20 l 8 -8 M 0 -24 l 0 10 M 20 -20 l -8 -8" stroke="#F4EEE0" strokeWidth={3} />
          </g>
          {/* drop arc */}
          {slip > 0.3 ? <circle cx={480} cy={470 + slip * 30} r={6} fill="#BFE6FF" opacity={0.8} /> : null}
        </g>
      ) : null}
      <FloatLabel x={1080 - 200} y={360} t={t - 160} text="THE BEAKER INCIDENT" color="#F6EFDF" size={40} />
    </g>
  );
};

// ---------- P1S20: "Every time Mr. Chen writes a formula on the whiteboard," (32–118 f) ----------
// Teacher figure at board left; chalk strokes appear stroke-by-stroke.
export const P1S20: React.FC<ShotProps> = ({ t, len }) => {
  const p = idle(520, 880, 1.0, { look: 0.5, armR: { a: 20, b: -30 } });
  const pt = { ...p, ...faceAt(t, [[0, 'neutral'], [60, 'happy']]) };
  const l = leo(t, { look: -0.5 }, [[0, 'worried']]);
  const [tx, ty] = taillightPos(t, 0);
  const writeK = clamp(t / 80);
  return (
    <g transform={camT(kf(t, [[0, 700], [len, 760]]), kf(t, [[0, 610], [len, 585]]), kf(t, [[0, 1.175], [len, 1.175]]))}>
      <Classroom t={t + 900} id="ep20" time="day" board={<FormulaBoard t={t} />} />
      {/* Mr. Chen — teacher at the board */}
      <Hero look={K.COACH} pose={pt} rimId="rimR" />
      <Hero look={LEO} pose={l} rimId="rimL" />
      <Floaty x={tx} y={ty} t={t} s={0.9}>
        <TaillightProp s={1} t={t} />
      </Floaty>
      <FloatLabel x={960} y={280} t={t - 20} text="MR. CHEN" color="#F6EFDF" size={42} />
      {/* chalk stick in teacher's hand */}
      <g transform={`translate(${620 + writeK * 120} ${560 + Math.sin(t * 0.4) * 8}) rotate(30)`} opacity={clamp((t - 20) / 10)}>
        <rect x={-4} y={-30} width={8} height={60} rx={3} fill="#F4EEE0" />
      </g>
      <Twinkle x={620 + writeK * 120} y={560} t={t} s={0.6} />
    </g>
  );
};

// ---------- P1S21: "Leo's taillight blinks twice, blip-blip," (7–84 f) ----------
// Insert close-up: taillight double-blinks in rhythm with the chalk.
export const P1S21: React.FC<ShotProps> = ({ t, len }) => {
  const blips = [20, 34, 56, 70];
  const lit = blips.some((b) => t >= b && t < b + 9);
  const p = leo(t, { look: -0.55 }, [[0, 'worried']]);
  const [tx, ty] = taillightPos(t, 0);
  return (
    <g transform={camT(kf(t, [[0, 940], [len, 960]]), kf(t, [[0, 500], [len, 520]]), kf(t, [[0, 3.1], [len, 3.1]]))}>
      <Classroom t={t + 1000} id="ep21" time="day" />
      {/* just Leo's head edge + taillight */}
      <Hero look={LEO} pose={{ ...p, x: 1080 - 160, y: 830 + 140, scale: 1.5 }} rimId="rimR" />
      <g opacity={lit ? 1 : 0.2}>
        <Glow x={tx} y={ty} r={60} o={lit ? 0.8 : 0.15} kind="red" />
        <Floaty x={tx} y={ty} t={t} s={1.2}>
          <TaillightProp s={1.2} t={t} />
        </Floaty>
      </g>
      {/* blink rings */}
      {blips.map((b, i) => (t >= b && t < b + 20 ? <ClickRing key={i} x={tx} y={ty} t={t - b} ph={i * 0.5} color="#FF6A5A" /> : null))}
      <Tag x={tx - 140} y={ty - 110} t={t - 30} text="BLIP-BLIP" w={150} />
    </g>
  );
};

// ---------- P1S22: "like a tiny warning sign." (17–65 f) ----------
// Taillight gets a little warning-sign flag; Leo glances at it nervously.
export const P1S22: React.FC<ShotProps> = ({ t, len }) => {
  const p = leo(t, { look: -0.6, headTilt: 6 }, [[0, 'worried'], [40, 'shock']]);
  const [tx, ty] = taillightPos(t, 0);
  return (
    <g transform={camT(kf(t, [[0, 980], [len, 1020]]), kf(t, [[0, 530], [len, 560]]), kf(t, [[0, 2.55], [len, 2.55]]))}>
      <Classroom t={t + 1100} id="ep22" time="day" />
      <Hero look={LEO} pose={p} rimId="rimR" />
      <Floaty x={tx} y={ty} t={t} s={1.0}>
        <TaillightProp s={1.1} t={t} />
        {/* warning pennant */}
        <g transform="translate(26 -34)">
          <line x1={0} y1={0} x2={0} y2={-18} stroke={INK} strokeWidth={3} />
          <path d="M 0 -18 L 34 -12 L 0 -6 Z" fill="#F2B95C" stroke={INK} strokeWidth={3} />
          <text x={12} y={-9} fontSize={12} fill={INK} fontWeight={700} textAnchor="middle">!</text>
        </g>
      </Floaty>
      <FloatLabel x={1080 - 160} y={830 - 420} t={t - 20} text="WARNING SIGN" color="#F2B95C" size={44} />
    </g>
  );
};

// ---------- P1S23: "Leo tries to cover it with his hair, which only makes it look good. It makes the red light glow brighter through his bangs." (22–170 f) ----------
// Leo's hand rises to hair; taillight dims then flares through bangs (red rim on hair).
export const P1S23: React.FC<ShotProps> = ({ t, len }) => {
  const coverK = easeInOut(clamp((t - 22) / 60));
  const flare = easeOut(clamp((t - 120) / 40));
  const p = poseAt(t, [
    { f: 0, p: leo(0, { look: -0.4 }, [[0, 'worried']]) },
    { f: 40, p: { look: -0.55, headTilt: -5, armR: { a: -40, b: -60 } } },
    { f: 90, p: { look: -0.5, headTilt: -8, armR: { a: -55, b: -70 } } },
    { f: len, p: { look: -0.45, headTilt: -6, armR: { a: -50, b: -65 } } },
  ]);
  const pp = { ...p, ...faceAt(t, [[0, 'worried'], [80, 'oops'], [140, 'worried']]) };
  const [tx, ty] = taillightPos(t, coverK);
  return (
    <g transform={camT(kf(t, [[0, 990], [len, 1010]]), kf(t, [[0, 520], [len, 540]]), kf(t, [[0, 2.45], [len, 2.45]]))}>
      <Classroom t={t + 1200} id="ep23" time="day" />
      <Hero look={LEO} pose={pp} rimId="rimR" />
      <Floaty x={tx} y={ty} t={t} s={0.85}>
        <g opacity={1 - coverK * 0.55}>
          <Glow x={0} y={0} r={40 + flare * 40} o={0.4 + flare * 0.5} kind="red" />
          <TaillightProp s={1} t={t} />
        </g>
      </Floaty>
      {/* red glow bleeding through the hair at his temple */}
      {flare > 0 ? <Glow x={1080 - 100 * L.s} y={830 - 195 * L.s} r={50 + flare * 30} o={flare * 0.6} kind="red" /> : null}
      <FloatLabel x={1080 - 200} y={830 - 430} t={t - 140} text="THROUGH THE BANGS" color="#FF8A7A" size={42} />
    </g>
  );
};

export const p1c3Shots: ShotMap = {
  P1S17, P1S18, P1S19, P1S20, P1S21, P1S22, P1S23,
};
