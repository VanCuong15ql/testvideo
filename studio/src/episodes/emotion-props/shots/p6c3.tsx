import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p6c3 — the closer. P6S16–P6S19 (~51 s).
// Narration over a quiet pull-back: "whatever emotion you keep bottled up for too
// long, leaks out as a tiny visible prop that floats beside your ear." Then the
// thesis: "the hardest part isn't admitting what you feel — it's letting someone
// else share the weight before it pulls you under." Final image: two figures, one
// weight, both props floating gently. End card.

const {
  ME, SAM, Bathroom, Floaty, FloatLabel, Tag,
  Hero, Glow, Dust, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt, idle,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle, WhistleProp, WatchProp,
} = K;

// ---------- P6S16: "whatever emotion you keep... bottled up for too long," (5–132 f) ----------
// Wide bathroom; ME and SAM small; a bottled emotion visual: corked jar with glow inside.
export const P6S16: React.FC<ShotProps> = ({ t, len }) => {
  const bottleK = easeOut(clamp((t - 5) / 70));
  const p1 = { ...idle(860, 800, 0.85, { look: 0.4 }), ...faceAt(t, [[0, 'neutral'], [90, 'happy']]) };
  const p2 = { ...idle(1100, 800, 0.85, { look: -0.4, headTilt: 3 }), ...faceAt(t, [[0, 'neutral'], [90, 'smug']]) };
  const cam = { cx: kf(t, [[0, 1100], [len, 1000]]), cy: kf(t, [[0, 700], [len, 620]]), s: kf(t, [[0, 1], [len, 1.175]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Bathroom t={t + 1000} id="ep616" />
      <ellipse cx={980} cy={680} rx={160} ry={34} fill="#6A7488" stroke={INK} strokeWidth={4} />
      <ellipse cx={980} cy={676} rx={140} ry={26} fill="#4A5266" />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* bottled emotion — corked jar, glowing inside, floating above them */}
      <Floaty x={980} y={380 + Math.sin(t * 0.12) * 8} t={t} s={0.9 * bottleK} ph={1}>
        <g>
          <Glow x={0} y={0} r={90} o={0.5 * bottleK} kind="warm" />
          {/* jar */}
          <path d="M -40 -70 L -46 -20 Q -50 20 -30 34 L 30 34 Q 50 20 46 -20 L 40 -70 Z" fill="#DFF4FF" opacity={0.55} stroke={INK} strokeWidth={5} />
          {/* liquid inside — the bottled feeling */}
          <path d="M -42 -10 Q -44 18 -28 30 L 28 30 Q 44 18 42 -10 Z" fill="#E86A92" opacity={0.85} />
          <circle cx={-8} cy={8} r={8} fill="#F28C6A" opacity={0.8} />
          <circle cx={14} cy={2} r={6} fill="#F2B95C" opacity={0.8} />
          {/* cork */}
          <rect x={-18} y={-92} width={36} height={26} rx={6} fill="#8A6A3A" stroke={INK} strokeWidth={4} />
          {/* pressure cracks */}
          {bottleK > 0.4 ? [0, 1].map((i) => (
            <path key={i} d={`M ${-10 + i * 24} -92 l 6 -14 l -4 -10`} fill="none" stroke="#FFE9A0" strokeWidth={3} opacity={0.7} />
          )) : null}
        </g>
      </Floaty>
      <FloatLabel x={960} y={230} t={t - 60} text="BOTTLED UP" color="#E86A92" size={54} />
      <FloatLabel x={960} y={300} t={t - 20} text="FOR TOO LONG" color="#F6EFDF" size={44} />
    </g>
  );
};

// ---------- P6S17: "leaks out as a tiny, visible prop that floats beside your ear." (3–80 f) ----------
// THE RULE, visualized: cork pops, tiny whistle + watch drift out and hover by ears.
export const P6S17: React.FC<ShotProps> = ({ t, len }) => {
  const leakK = easeOut(clamp((t - 3) / 50));
  const p1 = { ...idle(860, 800, 0.85, { look: 0.4 }), ...faceAt(t, [[0, 'neutral'], [60, 'shock']]) };
  const p2 = { ...idle(1100, 800, 0.85, { look: -0.4 }), ...faceAt(t, [[0, 'neutral'], [60, 'worried']]) };
  const cam = { cx: kf(t, [[0, 1100], [len, 980]]), cy: kf(t, [[0, 660], [len, 620]]), s: kf(t, [[0, 1.1], [len, 1.3]]) };
  const [wx1, wy1] = scr(cam.cx, cam.cy, cam.s, 900, 560);
  const [wx2, wy2] = scr(cam.cx, cam.cy, cam.s, 1140, 560);
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Bathroom t={t + 1100} id="ep617" />
      <ellipse cx={980} cy={680} rx={160} ry={34} fill="#6A7488" stroke={INK} strokeWidth={4} />
      <ellipse cx={980} cy={676} rx={140} ry={26} fill="#4A5266" />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* cork pop */}
      {leakK > 0 && leakK < 1 ? (
        <g transform={`translate(${wx1} ${wy1 - 60})`}>
          <rect x={-14} y={-10} width={28} height={20} rx={5} fill="#8A6A3A" stroke={INK} strokeWidth={3} transform={`translate(${leakK * 40} ${-leakK * 60}) rotate(${leakK * 90})`} />
        </g>
      ) : null}
      {/* tiny props float to ears */}
      <Floaty x={900} y={560 + Math.sin(t * 0.15) * 5} t={t} s={0.45 * leakK} ph={1}>
        <WatchProp kind="dime" s={1} t={t} />
      </Floaty>
      <Floaty x={1140} y={560 + Math.cos(t * 0.13) * 5} t={t} s={0.45 * leakK} ph={2}>
        <WhistleProp s={1} t={t} />
      </Floaty>
      {/* leak stream from jar to ears */}
      {leakK > 0.3 ? [0, 1].map((i) => (
        <path key={i} d={`M ${wx1 + 40} ${wy1 - 40} Q ${(wx1 + wx2) / 2} ${wy1 - 120} ${wx2 - 40} ${wy2 - 30}`} fill="none" stroke={i ? '#C8CCD8' : '#FFE9A0'} strokeWidth={3} strokeDasharray="6 8" opacity={(leakK - 0.3) * 0.7} />
      )) : null}
      <FloatLabel x={960} y={240} t={t - 50} text="LEAKS OUT" color="#FFE9A0" size={54} />
      <FloatLabel x={960} y={310} t={t - 15} text="A TINY PROP BY YOUR EAR" color="#F6EFDF" size={38} />
    </g>
  );
};

// ---------- P6S18: "And sometimes the hardest part isn't admitting what you feel." (11–106 f) ----------
// Close two-shot; "admitting" = heart icon half-hidden behind hand.
export const P6S18: React.FC<ShotProps> = ({ t, len }) => {
  const hideK = easeInOut(clamp((t - 11) / 60));
  const p1 = { ...idle(860, 800, 0.85, { look: 0.4, headTilt: -4 }), ...faceAt(t, [[0, 'neutral'], [80, 'worried']]) };
  const p2 = { ...idle(1100, 800, 0.85, { look: -0.4, headTilt: 5 }), ...faceAt(t, [[0, 'neutral'], [80, 'tired']]) };
  const cam = { cx: kf(t, [[0, 1040], [len, 1000]]), cy: kf(t, [[0, 660], [len, 630]]), s: kf(t, [[0, 1.5], [len, 1.65]]) };
  const [hx, hy] = scr(cam.cx, cam.cy, cam.s, 980, 560);
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Bathroom t={t + 1200} id="ep618" />
      <ellipse cx={980} cy={680} rx={160} ry={34} fill="#6A7488" stroke={INK} strokeWidth={4} />
      <ellipse cx={980} cy={676} rx={140} ry={26} fill="#4A5266" />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* half-hidden heart between them */}
      <g transform={`translate(${hx} ${hy}) scale(${0.8})`} opacity={0.9}>
        <path d="M 0 20 C -30 -10 -50 -30 -50 -55 C -50 -80 -30 -95 -10 -95 C 0 -95 5 -90 10 -85 C 15 -90 20 -95 30 -95 C 50 -95 70 -80 70 -55 C 70 -30 50 -10 20 20 Z" fill="#E86A92" stroke={INK} strokeWidth={5} transform="scale(0.8)" />
        {/* hand covering half */}
        <ellipse cx={-15} cy={-30} rx={34} ry={40} fill="#E8B48A" stroke={INK} strokeWidth={4} transform={`rotate(${-20 + hideK * 30})`} opacity={hideK} />
      </g>
      <FloatLabel x={960} y={230} t={t - 80} text="NOT ADMITTING" color="#E86A92" size={50} />
      <FloatLabel x={960} y={300} t={t - 30} text="WHAT YOU FEEL" color="#F6EFDF" size={44} />
    </g>
  );
};

// ---------- P6S19: "It's letting someone else share the weight before it pulls you under." (15–120 f) ----------
// THE thesis: two figures, one shared weight between them; it doesn't pull either under.
// Props float gently beside both ears. End card fades in.
export const P6S19: React.FC<ShotProps> = ({ t, len }) => {
  const shareK = easeInOut(clamp((t - 15) / 70));
  const endK = clamp((t - 90) / 30);
  const p1 = { ...idle(760, 800, 0.9, { look: 0.3, armR: { a: -35, b: -55 } }), ...faceAt(t, [[0, 'neutral'], [60, 'happy'], [len, 'happy']]) };
  const p2 = { ...idle(1180, 800, 0.9, { look: -0.3, armL: { a: -35, b: -55 }, headTilt: 3 }), ...faceAt(t, [[0, 'neutral'], [60, 'smug'], [len, 'smug']]) };
  const cam = { cx: kf(t, [[0, 1080], [60, 980], [len, 960]]), cy: kf(t, [[0, 680], [60, 620], [len, 590]]), s: kf(t, [[0, 1.1], [60, 1.3], [len, 1.35]]) };
  const [wx, wy] = scr(cam.cx, cam.cy, cam.s, 970, 640);
  return (
    <>
      <g transform={camT(cam.cx, cam.cy, cam.s)}>
        <Bathroom t={t + 1300} id="ep619" />
        <ellipse cx={980} cy={680} rx={160} ry={34} fill="#6A7488" stroke={INK} strokeWidth={4} />
        <ellipse cx={980} cy={676} rx={140} ry={26} fill="#4A5266" />
        {/* shared weight — sits BETWEEN them, held by both */}
        <g transform={`translate(${wx} ${wy + 30}) scale(${0.9})`} opacity={shareK}>
          <Glow x={0} y={0} r={80} o={0.4} kind="warm" />
          {/* kettlebell-ish weight */}
          <path d="M -34 -40 Q -44 -10 -44 10 Q -44 40 -20 40 L 20 40 Q 44 40 44 10 Q 44 -10 34 -40 Z" fill="#5A6478" stroke={INK} strokeWidth={5} />
          <rect x={-16} y={-62} width={32} height={24} rx={8} fill="none" stroke={INK} strokeWidth={6} />
          {/* two hands steadying it */}
          <ellipse cx={-50} cy={-6} rx={22} ry={28} fill="#E8B48A" stroke={INK} strokeWidth={4} transform="rotate(15)" />
          <ellipse cx={50} cy={-6} rx={22} ry={28} fill="#C98E68" stroke={INK} strokeWidth={4} transform="rotate(-15)" />
        </g>
        {/* "pulls you under" ghost — water line that does NOT reach them */}
        <path d={`M ${cam.cx - 500} ${cam.cy + 300} Q ${cam.cx} ${cam.cy + 340} ${cam.cx + 500} ${cam.cy + 300}`} fill="none" stroke="#8FD3FF" strokeWidth={6} opacity={0.4 * (1 - shareK * 0.5)} />
        <Hero look={ME} pose={p1} rimId="rimR" />
        <Hero look={SAM} pose={p2} rimId="rimL" />
        {/* gentle props beside both ears — calm now */}
        <Floaty x={860} y={560 + Math.sin(t * 0.12) * 4} t={t} s={0.4} ph={1}>
          <WatchProp kind="dime" s={1} t={t} />
        </Floaty>
        <Floaty x={1100} y={560 + Math.cos(t * 0.11) * 4} t={t} s={0.4} ph={2}>
          <WhistleProp s={1} t={t} />
        </Floaty>
      </g>
      {/* end card */}
      {endK > 0 ? (
        <g opacity={endK}>
          <rect x={0} y={0} width={1920} height={1080} fill="#14101E" opacity={endK * 0.85} />
          <text x={960} y={430} textAnchor="middle" fontSize={72} fill="#F6EFDF" fontWeight={700} fontFamily="'Segoe Print',cursive" opacity={endK}>What if feelings had weight?</text>
          <text x={960} y={540} textAnchor="middle" fontSize={40} fill="#8A93AE" fontFamily="monospace" opacity={endK}>— emotion-props —</text>
        </g>
      ) : null}
      <FloatLabel x={960} y={240} t={t - 60} text="SHARE THE WEIGHT" color="#8FD3FF" size={56} />
      <FloatLabel x={960} y={310} t={t - 20} text="BEFORE IT PULLS YOU UNDER" color="#F6EFDF" size={42} />
    </>
  );
};

export const p6c3Shots: ShotMap = {
  P6S16, P6S17, P6S18, P6S19,
};
