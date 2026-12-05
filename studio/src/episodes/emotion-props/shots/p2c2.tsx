import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p2c2 — backyard night, back steps. P2S13–P2S24 (~38 s).
// Set: Backyard (night). ME and SAM sit on the steps; porch light buzzes above.
// Dialogue via Say bubbles: ME asks, Sam deflects ("Nah." / "Just jammed it." /
// "Coach says ice and rest."). WatchProp walnut grows beside ME's ear (P2S14 insert).

const {
  ME, SAM, Backyard, WatchProp, IcePack, Floaty, FloatLabel, Tag, Hero, Glow, Dust,
  camT, kf, clamp, lerp, easeOut, easeInOut, backOut, poseAt, faceAt, idle, walkPose,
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
      <g key={i} transform={`translate(0 ${-i * 46})`}>
        <rect x={560} y={0} width={900} height={26} rx={6} fill="#4A4480" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <rect x={540} y={-140} width={20} height={180} fill="#3A3468" />
    <rect x={1460} y={-140} width={20} height={180} fill="#3A3468" />
  </g>
);

const sayAt = (t: number, cam: { cx: number; cy: number; s: number }, wx: number, wy: number): [number, number] => scr(cam.cx, cam.cy, cam.s, wx, wy);

// ---------- P2S13: "When we got home that evening," (34–80 f) ----------
// Wide backyard dusk→night; house silhouette, ME + SAM small on steps.
export const P2S13: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, {}, [[0, 'neutral']]);
  const p2 = samP(t, {}, [[0, 'tired']]);
  const cam = { cx: kf(t, [[0, 960], [len, 980]]), cy: kf(t, [[0, 640], [len, 610]]), s: kf(t, [[0, 0.9], [len, 0.9]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Backyard t={t} id="ep213" />
      <Steps />
      <Hero look={ME} pose={p1} rimId="rimL" />
      <Hero look={SAM} pose={p2} rimId="rimR" />
      <FloatLabel x={960} y={270} t={t - 30} text="THAT EVENING" color="#F6EFDF" size={52} />
      <Stars seed={13} x0={400} y0={-300} w={1200} h={350} t={t} n={30} o={0.7} />
      <Moon x={1500} y={220} r={60} bloom={0.8} />
    </g>
  );
};

// ---------- P2S14: "I noticed the silver watch next to my ear had grown from the size of a grape to the size of a walnut." (3–206 f) ----------
// Insert on ME's ear: watch morphs grape→walnut, glow pulses.
export const P2S14: React.FC<ShotProps> = ({ t, len }) => {
  const grow = easeInOut(clamp((t - 40) / 120));
  const kind = grow < 0.5 ? 'grape' : 'walnut';
  const p = meP(t, {}, [[0, 'neutral'], [120, 'worried']]);
  const [ex, ey] = [ME_P.x + 20, ME_P.y - 200];
  const cam = { cx: kf(t, [[0, ME_P.x], [len, ME_P.x + 40]]), cy: kf(t, [[0, ME_P.y - 160], [len, ME_P.y - 190]]), s: kf(t, [[0, 2.8], [len, 2.8]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Backyard t={t + 30} id="ep214" />
      {/* ME's head edge */}
      <Hero look={ME} pose={{ ...p, x: ME_P.x - 160, y: ME_P.y + 120, scale: 1.8 }} rimId="rimR" />
      <Floaty x={ex - 140 + grow * 30} y={ey} t={t} s={0.9 + grow * 0.7} ph={1}>
        <Glow x={0} y={0} r={50 + grow * 30} o={0.3 + grow * 0.2} kind="cool" />
        <WatchProp kind={kind} s={1} t={t} needle={t * 0.02} />
      </Floaty>
      {/* growth arrow */}
      <g transform={`translate(${ex - 40} ${ey + 90})`} opacity={clamp((t - 60) / 20)}>
        <line x1={-50} y1={0} x2={50} y2={0} stroke="#C8CCD8" strokeWidth={5} strokeLinecap="round" markerEnd="url(#growArr)" />
        <defs><marker id="growArr" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="#C8CCD8" /></marker></defs>
      </g>
      <FloatLabel x={960} y={240} t={t - 80} text="GRAPE → WALNUT" color="#C8CCD8" size={44} />
    </g>
  );
};

// ---------- P2S15: "Sam? I asked, while we sat on the back steps." (40–134 f) ----------
// Two-shot on steps; ME turns; Say bubble "Sam?"
export const P2S15: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.55 }, [[0, 'neutral'], [60, 'worried']]);
  const p2 = samP(t, { look: -0.5 }, [[0, 'tired']]);
  const cam = { cx: kf(t, [[0, 1020], [len, 1040]]), cy: kf(t, [[0, 640], [len, 615]]), s: kf(t, [[0, 1.1], [len, 1.1]]) };
  const [sx, sy] = sayAt(t, cam, SAM_P.x, SAM_P.y - 260);
  return (
    <>
      <g transform={camT(cam.cx, cam.cy, cam.s)}>
        <Backyard t={t + 60} id="ep215" />
        <Steps />
        <Hero look={ME} pose={p1} rimId="rimL" />
        <Hero look={SAM} pose={p2} rimId="rimR" />
      </g>
      <Say x={sx + 40} y={sy - 60} tx={sx} ty={sy + 10} text="SAM?" at={45} until={len - 6} t={t} fs={44} maxW={240} />
    </>
  );
};

// ---------- P2S16: "The backyard was dark," (18–63 f) ----------
// Wide dark yard; only porch light cone; fireflies.
export const P2S16: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 980]]), kf(t, [[0, 620], [len, 590]]), kf(t, [[0, 0.85], [len, 0.85]]))}>
      <Backyard t={t + 100} id="ep216" />
      {/* porch light cone */}
      <polygon points="1300,180 1500,180 1900,1080 900,1080" fill="#F2B95C" opacity={0.10 + Math.sin(t * 0.2) * 0.02} />
      {/* fireflies */}
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={400 + ((i * 173 + t * (6 + (i % 3) * 3)) % 1200)} cy={600 + ((i * 97 + t * 4) % 400)} r={3} fill="#FFE9A0" opacity={0.4 + 0.4 * Math.sin(t * 0.3 + i)} />
      ))}
      <Hero look={ME} pose={meP(t)} rimId="rimL" />
      <Hero look={SAM} pose={samP(t, {}, [[0, 'tired']])} rimId="rimR" />
      <FloatLabel x={960} y={260} t={t - 30} text="THE BACKYARD WAS DARK" color="#8A93AE" size={46} />
    </g>
  );
};

// ---------- P2S17: "except for the porch light buzzing above us." (5–71 f) ----------
// Tilt up to porch light; buzz vibration lines; moth orbiting.
export const P2S17: React.FC<ShotProps> = ({ t, len }) => {
  const buzz = Math.sin(t * 1.1) * 2;
  return (
    <g transform={camT(kf(t, [[0, 1400], [len, 1380]]), kf(t, [[0, 500], [len, 460]]), kf(t, [[0, 1.45], [len, 1.45]]))}>
      <Backyard t={t + 150} id="ep217" />
      {/* porch fixture */}
      <g transform={`translate(1400 ${220 + buzz})`}>
        <rect x={-50} y={-26} width={100} height={52} rx={10} fill="#3A3468" stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={6} rx={36} ry={16} fill="#FFE9A0" opacity={0.9} />
        <Glow x={0} y={20} r={120} o={0.4} kind="warm" />
        {/* buzz lines */}
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${-70 - i * 16} ${-30 - i * 8} q 8 -10 16 0 M ${70 + i * 16} ${-30 - i * 8} q -8 -10 -16 0`} stroke="#FFE9A0" strokeWidth={3} fill="none" opacity={0.6} />
        ))}
      </g>
      {/* moth orbit */}
      <circle cx={1400 + Math.cos(t * 0.15) * 90} cy={280 + Math.sin(t * 0.22) * 40} r={7} fill="#F6EFDF" opacity={0.9} />
      {/* kids tiny below */}
      <Hero look={ME} pose={meP(t, { y: ME_P.y + 200 }, [[0, 'neutral']])} rimId="rimL" />
      <Hero look={SAM} pose={samP(t, { y: SAM_P.y + 200 }, [[0, 'tired']])} rimId="rimR" />
      <FloatLabel x={960} y={300} t={t - 30} text="PORCH LIGHT · BUZZING" color="#FFE9A0" size={44} />
    </g>
  );
};

// ---------- P2S18: "Does it hurt?" (20–46 f) ----------
// ME leans in; Say bubble.
export const P2S18: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.7, headTilt: 8 }, [[0, 'worried']]);
  const p2 = samP(t, {}, [[0, 'neutral']]);
  const cam = { cx: kf(t, [[0, 1020], [len, 1040]]), cy: kf(t, [[0, 650], [len, 620]]), s: kf(t, [[0, 1.3], [len, 1.3]]) };
  const [mx, my] = sayAt(t, cam, ME_P.x, ME_P.y - 240);
  return (
    <>
      <g transform={camT(cam.cx, cam.cy, cam.s)}>
        <Backyard t={t + 200} id="ep218" />
        <Steps />
        <Hero look={ME} pose={p1} rimId="rimL" />
        <Hero look={SAM} pose={p2} rimId="rimR" />
      </g>
      <Say x={mx - 60} y={my - 70} tx={mx} ty={my + 10} text="DOES IT HURT?" at={22} until={len - 2} t={t} fs={42} maxW={400} />
    </>
  );
};

// ---------- P2S19: "Nah, Sam said automatically," (52–104 f) ----------
// Sam half-smiles, waves it off; bubble "Nah."
export const P2S19: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = samP(t, { look: -0.2, armR: { a: -30, b: -50 } }, [[0, 'neutral'], [55, 'happy']]);
  const p1 = meP(t, {}, [[0, 'worried']]);
  const cam = { cx: kf(t, [[0, 1040], [len, 1060]]), cy: kf(t, [[0, 640], [len, 615]]), s: kf(t, [[0, 1.275], [len, 1.275]]) };
  const [sx, sy] = sayAt(t, cam, SAM_P.x, SAM_P.y - 270);
  return (
    <>
      <g transform={camT(cam.cx, cam.cy, cam.s)}>
        <Backyard t={t + 250} id="ep219" />
        <Steps />
        <Hero look={ME} pose={p1} rimId="rimL" />
        <Hero look={SAM} pose={p2} rimId="rimR" />
      </g>
      <Say x={sx + 80} y={sy - 80} tx={sx} ty={sy + 10} text="NAH." at={55} until={len - 2} t={t} fs={46} maxW={220} />
    </>
  );
};

// ---------- P2S20: "flexing his left fingers." (13–60 f) ----------
// Close on Sam's left hand; fingers flex open/close.
export const P2S20: React.FC<ShotProps> = ({ t, len }) => {
  const flex = Math.sin(t * 0.35) * 0.5 + 0.5;
  const cam = { cx: kf(t, [[0, SAM_P.x - 120], [len, SAM_P.x - 100]]), cy: kf(t, [[0, SAM_P.y - 160], [len, SAM_P.y - 140]]), s: kf(t, [[0, 2.55], [len, 2.55]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Backyard t={t + 300} id="ep220" />
      {/* Sam torso edge + left hand big */}
      <Hero look={SAM} pose={samP(t, { x: SAM_P.x - 140, y: SAM_P.y + 60, scale: 1.6, armL: { a: -50 - flex * 20, b: -30 } }, [[0, 'neutral']])} rimId="rimR" />
      {/* finger lines */}
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={SAM_P.x - 220 + i * 18} y1={SAM_P.y - 160} x2={SAM_P.x - 214 + i * 18 + flex * 8} y2={SAM_P.y - 190 - flex * 14} stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={0.85} />
      ))}
      <FloatLabel x={960} y={240} t={t - 30} text="LEFT HAND · FLEXING" color="#F6EFDF" size={42} />
      {/* right side stays dark — hidden */}
      <rect x={SAM_P.x - 40} y={SAM_P.y - 260} width={200} height={300} fill="#171327" opacity={0.35} />
    </g>
  );
};

// ---------- P2S21: "His right hand stayed hidden inside his sleeve." (12–92 f) ----------
// Zoom on right sleeve: lump, no fingers; zipper pull glint.
export const P2S21: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: kf(t, [[0, SAM_P.x + 140], [len, SAM_P.x + 120]]), cy: kf(t, [[0, SAM_P.y - 150], [len, SAM_P.y - 130]]), s: kf(t, [[0, 2.95], [len, 2.95]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Backyard t={t + 350} id="ep221" />
      <Hero look={SAM} pose={samP(t, { x: SAM_P.x + 140, y: SAM_P.y + 60, scale: 1.7, armR: { a: 40, b: 70 } }, [[0, 'neutral']])} rimId="rimL" />
      {/* sleeve lump */}
      <g transform={`translate(${SAM_P.x + 60} ${SAM_P.y - 120})`}>
        <ellipse rx={46} ry={60} fill="#2A2450" stroke={INK} strokeWidth={5} />
        <path d="M -20 -30 q 20 14 40 0 M -24 10 q 24 16 48 0" stroke="#4A4480" strokeWidth={4} fill="none" />
        {/* zipper glint */}
        <line x1={0} y1={-70} x2={0} y2={50} stroke="#8A93AE" strokeWidth={4} />
        <rect x={-6} y={20} width={12} height={18} rx={3} fill="#C8CCD8" stroke={INK} strokeWidth={2.5} />
      </g>
      <FloatLabel x={960} y={240} t={t - 40} text="RIGHT HAND · HIDDEN" color="#8A93AE" size={44} />
      {/* X-ray hint: bone glow inside sleeve */}
      <g opacity={0.35 + 0.15 * Math.sin(t * 0.2)}>
        <path d={`M ${SAM_P.x + 40} ${SAM_P.y - 180} q 30 20 10 60 q -16 30 8 60`} stroke="#FF9E7A" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

// ---------- P2S22: "Just jammed it." (57–93 f) ----------
// Sam shrugs; bubble.
export const P2S22: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = samP(t, { look: -0.3, headTilt: 5, armL: { a: -20, b: -30 } }, [[0, 'neutral'], [60, 'smug']]);
  const p1 = meP(t, {}, [[0, 'worried']]);
  const cam = { cx: kf(t, [[0, 1040], [len, 1050]]), cy: kf(t, [[0, 645], [len, 620]]), s: kf(t, [[0, 1.325], [len, 1.325]]) };
  const [sx, sy] = sayAt(t, cam, SAM_P.x, SAM_P.y - 260);
  return (
    <>
      <g transform={camT(cam.cx, cam.cy, cam.s)}>
        <Backyard t={t + 400} id="ep222" />
        <Steps />
        <Hero look={ME} pose={p1} rimId="rimL" />
        <Hero look={SAM} pose={p2} rimId="rimR" />
      </g>
      <Say x={sx + 90} y={sy - 70} tx={sx} ty={sy + 10} text="JUST JAMMED IT." at={60} until={len - 2} t={t} fs={40} maxW={420} />
    </>
  );
};

// ---------- P2S23: "Coach says ice and rest." (10–63 f) ----------
// Sam mimes ice pack on wrist (hidden); IcePack prop hovers near right sleeve.
export const P2S23: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = samP(t, { armR: { a: -40, b: -60 }, headTilt: 6 }, [[0, 'neutral'], [40, 'smug']]);
  const p1 = meP(t, {}, [[0, 'neutral']]);
  const [ix, iy] = [SAM_P.x + 40, SAM_P.y - 140];
  return (
    <g transform={camT(kf(t, [[0, 1020], [len, 1040]]), kf(t, [[0, 630], [len, 600]]), kf(t, [[0, 1.4], [len, 1.4]]))}>
      <Backyard t={t + 450} id="ep223" />
      <Steps />
      <Hero look={ME} pose={p1} rimId="rimL" />
      <Hero look={SAM} pose={p2} rimId="rimR" />
      {/* imaginary ice pack hologram on hidden wrist */}
      <Floaty x={ix} y={iy + Math.sin(t * 0.15) * 6} t={t} s={0.7} ph={2} o={0.85}>
        <IcePack s={1} t={t} rot={-15} />
      </Floaty>
      <FloatLabel x={960} y={280} t={t - 30} text="“ICE AND REST”" color="#BFE6FF" size={44} />
      {/* cold puffs */}
      {[0, 1].map((i) => (
        <circle key={i} cx={ix + 50 + i * 30 + Math.sin(t * 0.2 + i) * 10} cy={iy - 30 - i * 20} r={8} fill="#BFE6FF" opacity={0.5} />
      ))}
    </g>
  );
};

// ---------- P2S24: "Coach didn't see you land, I say quietly." (47–134 f) ----------
// ME's quiet line — Say bubble, small; Sam's eyes flick to ME then away.
export const P2S24: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.6, headTilt: 4 }, [[0, 'neutral'], [60, 'worried']]);
  const p2 = poseAt(t, [
    { f: 0, p: samP(0, { look: -0.4 }, [[0, 'neutral']]) },
    { f: 60, p: { look: 0.4 } }, // flicks toward ME
    { f: 90, p: { look: -0.6 } }, // then away
    { f: len, p: { look: -0.5 } },
  ]);
  const pp2 = { ...p2, ...faceAt(t, [[0, 'neutral'], [70, 'worried'], [len, 'tired']]) };
  const cam = { cx: kf(t, [[0, 1010], [len, 1000]]), cy: kf(t, [[0, 640], [len, 610]]), s: kf(t, [[0, 1.225], [len, 1.225]]) };
  const [mx, my] = sayAt(t, cam, ME_P.x, ME_P.y - 250);
  return (
    <>
      <g transform={camT(cam.cx, cam.cy, cam.s)}>
        <Backyard t={t + 500} id="ep224" />
        <Steps />
        <Hero look={ME} pose={p1} rimId="rimL" />
        <Hero look={SAM} pose={pp2} rimId="rimR" />
      </g>
      <Say x={mx - 80} y={my - 80} tx={mx} ty={my + 10} text="COACH DIDN'T SEE YOU LAND." at={50} until={len - 4} t={t} fs={38} maxW={560} />
      {/* quiet = small bubble already; add "…" trails */}
      <FloatLabel x={960} y={300} t={t - 110} text="QUIETLY" color="#8A93AE" size={36} />
    </>
  );
};

export const p2c2Shots: ShotMap = {
  P2S13, P2S14, P2S15, P2S16, P2S17, P2S18, P2S19, P2S20, P2S21, P2S22, P2S23, P2S24,
};
