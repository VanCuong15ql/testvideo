import React from 'react';
import { ShotMap, ShotProps, Pose, joints } from '../../../engine';
import * as K from './common';

// Scene p1c1 — cold open: "At this school, whatever emotion you keep bottled up leaks out
// as a tiny visible prop beside your ear." P1S1–P1S9 (~27 s).
//
// Sets: Hallway (dusk). The rule made literal: ME stands mid-hall; each shot isolates one
// emotion prop — dandelion (joy), kettle (anger), marble (fear) — floating at his ear.
// Depth: Hallway paints bg; ME mid; props float between camera and him (glow sells it).
// Blocking: ME centre x≈960, feet y≈1010; props orbit ear ≈ (x+look*12*s, y-190*s).
// Keyframe budget: prop bob/spin (Floaty), click-ripple rings + shake on "clicks",
// camera push per prop, marble tremble + clink sparks, Dust motes, lamp flicker.

const {
  Hallway, HallForeground, WatchProp, DandelionProp, KettleProp, MarbleProp, Floaty,
  TitleCard, Tag, FloatLabel, Hero, ME, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring,
  poseAt, faceAt, idle, walkPose, Dust, Glow, LEG_LEN, INK, PAPER, Say, scr, headTop,
  easeInOut, Sparkle,
} = K;

const ME_POS = { x: 960, y: 1012, s: 1.0 };
/** Ear anchor in world space for a standing pose (head centre-ish, side the face looks). */
const earAt = (p: Pose): [number, number] => [p.x + p.look * 14 * p.scale, p.y - 196 * p.scale];

/** Ring ripple for a "click" — expands and fades. */
const ClickRing: React.FC<{ x: number; y: number; t: number; ph?: number; color?: string }> = ({ x, y, t, ph = 0, color = '#FFE9B0' }) => {
  const k = (t * 0.8 + ph) % 1;
  return (
    <circle cx={x} cy={y} r={10 + k * 70} fill="none" stroke={color} strokeWidth={5 * (1 - k)} opacity={(1 - k) * 0.8} />
  );
};

/** Sound-wave ticks beside a clicking prop. */
const ClickTicks: React.FC<{ x: number; y: number; t: number; n?: number }> = ({ x, y, t, n = 3 }) => (
  <g stroke="#FFE9B0" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.85}>
    {Array.from({ length: n }, (_, i) => {
      const ph = (t * 0.9 + i * 0.33) % 1;
      const r = 26 + ph * 44;
      return <path key={i} d={`M ${x + r} ${y - 12} q 10 12 0 24 M ${x + r + 14} ${y - 8} q 8 8 0 16`} opacity={1 - ph} />;
    })}
  </g>
);

const meIdle = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(ME_POS.x, ME_POS.y, ME_POS.s, { look: 0.15, ...extra }),
  ...faceAt(t, expr),
});

// ---------- P1S1: "At this school," (0–18 f) ----------
// Hallway wide, dusk; tiny ME far down the corridor; title card.
export const P1S1: React.FC<ShotProps> = ({ t, len }) => {
  const pose = meIdle(t, {}, [[0, 'neutral']]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 960], [len, 940]]), kf(t, [[0, 640], [len, 600]]), kf(t, [[0, 0.9], [len, 0.9]]))}>
        <Hallway t={t + 11} id="ep1" clock={false} />
        <HallForeground t={t} />
        <Hero look={ME} pose={pose} rimId="rimR" />
        <Dust t={t} seed={3} x0={500} y0={500} w={900} h={450} n={18} o={0.4} />
      </g>
      <TitleCard t={t} lines={['WHAT IF EVERY', 'FEELING GOT A PROP?']} y={140} size={84} accent="PROP" accentT={20} />
    </>
  );
};

// ---------- P1S2: "whatever emotion you keep bottled up leaks out as a tiny," (5–148 f) ----------
// Push toward ME; a generic amber "feeling" blob seeps out of his chest and floats to his ear.
export const P1S2: React.FC<ShotProps> = ({ t, len }) => {
  const leak = easeOut(clamp((t - 30) / 50));
  const pose = meIdle(t, { expr: undefined } as Partial<Pose>, [[0, 'neutral'], [90, 'worried']]);
  const [ex, ey] = earAt(pose);
  const bx = lerp(pose.x, ex, leak);
  const by = lerp(pose.y - 120, ey - 10, leak) + Math.sin(t * 0.1) * 6;
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 930]]), kf(t, [[0, 660], [len, 610]]), kf(t, [[0, 1.125], [len, 1.125]]))}>
      <Hallway t={t + 60} id="ep2" clock={false} />
      <Hero look={ME} pose={pose} rimId="rimR" />
      {/* the bottled feeling seeping out */}
      <g opacity={clamp((t - 20) / 20)}>
        <Glow x={bx} y={by} r={60} o={0.5} kind="warm" />
        <path d={`M ${bx - 16} ${by - 10} Q ${bx} ${by - 26} ${bx + 16} ${by - 10} Q ${bx + 20} ${by + 14} ${bx} ${by + 18} Q ${bx - 20} ${by + 14} ${bx - 16} ${by - 10} Z`} fill="#E8B96A" stroke={INK} strokeWidth={3.5} />
        <circle cx={bx - 5} cy={by - 2} r={3} fill="#FFF6D8" />
      </g>
      {/* faint trail from chest to ear */}
      {leak > 0.2 && leak < 0.95 ? (
        <path d={`M ${pose.x} ${pose.y - 110} Q ${(pose.x + bx) / 2} ${(pose.y - 110 + by) / 2 - 30} ${bx} ${by}`} fill="none" stroke="#E8B96A" strokeWidth={5} strokeDasharray="10 12" opacity={0.5 * (1 - leak)} />
      ) : null}
      <FloatLabel x={ME_POS.x + 260} y={430} t={t - 90} text="KEPT INSIDE" color="#E8B96A" size={44} />
      <Dust t={t} seed={8} x0={600} y0={480} w={700} h={420} n={14} o={0.35} />
    </g>
  );
};

// ---------- P1S3: "visible prop that floats beside your ear." (4–96 f) ----------
// Close-up: the blob has become a little glowing orb pinned beside his ear, bobbing.
export const P1S3: React.FC<ShotProps> = ({ t, len }) => {
  const pose = meIdle(t, { look: 0.3 }, [[0, 'neutral'], [60, 'worried']]);
  const [ex, ey] = earAt(pose);
  const bob = Math.sin(t * 0.14) * 7;
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 920]]), kf(t, [[0, 640], [len, 590]]), kf(t, [[0, 1.7], [len, 1.7]]))}>
      <Hallway t={t + 120} id="ep3" clock={false} glow={0.8} />
      <Hero look={ME} pose={pose} rimId="rimR" />
      <Floaty x={ex + 34} y={ey + bob} t={t} s={0.9}>
        <Glow x={0} y={0} r={54} o={0.6} kind="warm" />
        <path d="M -15 -9 Q 0 -24 15 -9 Q 19 12 0 17 Q -19 12 -15 -9 Z" fill="#E8B96A" stroke={INK} strokeWidth={3} />
        <circle cx={-4} cy={-1} r={3} fill="#FFF6D8" />
      </Floaty>
      {/* dashed link ear→prop */}
      <path d={`M ${ex + 10} ${ey + 14} q 18 8 30 ${bob * 0.5}`} fill="none" stroke="#E8B96A" strokeWidth={3} strokeDasharray="6 8" opacity={0.6} />
      <FloatLabel x={880} y={380} t={t - 40} text="YOUR EAR" color="#BFE6FF" size={40} />
    </g>
  );
};

// ---------- P1S4: "And the heavier the feeling," (19–63 f) ----------
// The orb darkens/grows; ME's shoulders rise; dimmer light on him.
export const P1S4: React.FC<ShotProps> = ({ t, len }) => {
  const heavy = easeInOut(clamp(t / len));
  const pose = meIdle(t, { armL: { a: -8 * heavy, b: -12 }, armR: { a: -8 * heavy, b: -12 }, headTilt: 8 * heavy } as Partial<Pose>, [[0, 'neutral'], [30, 'worried'], [70, 'tired']]);
  const [ex, ey] = earAt(pose);
  const s = 0.9 + heavy * 0.7;
  return (
    <g transform={camT(kf(t, [[0, 940], [len, 900]]), kf(t, [[0, 630], [len, 585]]), kf(t, [[0, 1.7], [len, 1.7]]))}>
      <Hallway t={t + 200} id="ep4" clock={false} glow={0.7} />
      <Hero look={ME} pose={pose} rimId="rimR" />
      <Floaty x={ex + 40} y={ey - heavy * 6} t={t} s={s}>
        <Glow x={0} y={0} r={60 + heavy * 30} o={0.5} kind="warm" />
        <path d={`M ${-15 - heavy * 5} -9 Q 0 ${-26 - heavy * 6} ${15 + heavy * 5} -9 Q ${19 + heavy * 4} ${12 + heavy * 4} 0 ${17 + heavy * 5} Q ${-19 - heavy * 4} ${12 + heavy * 4} ${-15 - heavy * 5} -9 Z`} fill={heavy > 0.6 ? '#C98A4A' : '#E8B96A'} stroke={INK} strokeWidth={3.5} />
        <ellipse cx={-4} cy={-2} rx={5} ry={7} fill="#5A3A1A" opacity={heavy * 0.8} />
      </Floaty>
      {/* weight lines pressing down on the prop */}
      {Array.from({ length: 3 }, (_, i) => (
        <line key={i} x1={ex + 10 + i * 18} y1={ey - 60 - heavy * 20} x2={ex + 10 + i * 18} y2={ey - 24} stroke="#8A6A3A" strokeWidth={4} strokeLinecap="round" opacity={heavy * 0.8} />
      ))}
      <FloatLabel x={ME_POS.x - 300} y={400} t={t - 10} text="HEAVIER" color="#C98A4A" size={48} />
    </g>
  );
};

// ---------- P1S5: "the louder the prop clicks." (5–54 f) ----------
// Extreme close-up on the prop; each "click" = ring + tick + micro shake on ME.
export const P1S5: React.FC<ShotProps> = ({ t, len }) => {
  const clicks = [8, 30, 52];
  const lastClick = clicks.filter((c) => t >= c).pop() ?? -99;
  const jolt = t - lastClick < 8 ? Math.sin((t - lastClick) * 2) * 5 * (1 - (t - lastClick) / 8) : 0;
  const pose = meIdle(t, { x: ME_POS.x + jolt, headTilt: jolt * 0.4 } as Partial<Pose>, [[0, 'worried']]);
  const [ex, ey] = earAt(pose);
  return (
    <g transform={camT(kf(t, [[0, 1020], [len, 1000]]), kf(t, [[0, 796], [len, 786]]), kf(t, [[0, 3.4], [len, 3.4]]))}>
      <Hallway t={t + 300} id="ep5" clock={false} glow={0.6} />
      {/* ME cropped — just shoulder and jaw edge at frame left */}
      <Hero look={ME} pose={{ ...pose, x: ME_POS.x - 260, y: ME_POS.y + 60, scale: 1.5 }} rimId="rimR" />
      <Floaty x={1000 - (ME_POS.x - 260) * 0 + 0} y={ey + Math.sin(t * 0.14) * 7} t={t} s={1.4}>
        <Glow x={0} y={0} r={70} o={0.6} kind="warm" />
        <path d="M -18 -11 Q 0 -30 18 -11 Q 23 15 0 21 Q -23 15 -18 -11 Z" fill="#D8904A" stroke={INK} strokeWidth={4} />
        <ellipse cx={-5} cy={-2} rx={6} ry={8} fill="#4A2E12" opacity={0.85} />
      </Floaty>
      {clicks.map((c, i) => (t >= c && t < c + 26 ? <ClickRing key={i} x={1000} y={ey} t={t - c} ph={i * 0.3} /> : null))}
      <ClickTicks x={ex + 96} y={ey - 8} t={t} />
      <Tag x={1000} y={ey - 120} t={t - 60} text="CLICK" w={130} />
    </g>
  );
};

// ---------- P1S6: "Joy looks like a glowing dandelion seed," (32–112 f) ----------
// Bright shift: warm light up, ME relaxes happy; dandelion seed orbits his ear.
export const P1S6: React.FC<ShotProps> = ({ t, len }) => {
  const pose = meIdle(t, { look: 0.1 }, [[0, 'neutral'], [50, 'happy']]);
  const [ex, ey] = earAt(pose);
  const orbit = t * 0.06;
  const ox = ex + 40 + Math.cos(orbit) * 26;
  const oy = ey - 6 + Math.sin(orbit) * 18;
  return (
    <g transform={camT(kf(t, [[0, 940], [len, 900]]), kf(t, [[0, 620], [len, 575]]), kf(t, [[0, 1.625], [len, 1.625]]))}>
      <Hallway t={t + 400} id="ep6" glow={1.3} />
      <Hero look={ME} pose={pose} rimId="rimR" />
      <Floaty x={ox} y={oy} t={t} s={1.1} ph={2}>
        <DandelionProp s={0.9} t={t} />
      </Floaty>
      <FloatLabel x={ME_POS.x + 240} y={400} t={t - 60} text="JOY" color="#FFE9A0" size={52} />
      {/* happy sparkles around him */}
      {[0, 1, 2].map((i) => (
        <Sparkle key={i} x={ME_POS.x - 80 + i * 80} y={600 + ((i * 53) % 120)} t={t - i * 12} s={0.5} />
      ))}
      <Dust t={t} seed={12} x0={600} y0={480} w={700} h={420} n={16} o={0.4} />
    </g>
  );
};

// ---------- P1S7: "anger like a miniature kettle whistling under its breath," (8–113 f) ----------
// Kettle prop steams + rattles at his ear; ME's jaw tightens.
export const P1S7: React.FC<ShotProps> = ({ t, len }) => {
  const pose = meIdle(t, { headTilt: -6, look: 0.25 }, [[0, 'neutral'], [60, 'worried']]);
  const [ex, ey] = earAt(pose);
  const rattle = Math.sin(t * 1.3) * 4;
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 915]]), kf(t, [[0, 630], [len, 580]]), kf(t, [[0, 1.7], [len, 1.7]]))}>
      <Hallway t={t + 500} id="ep7" glow={0.85} />
      <Hero look={ME} pose={pose} rimId="rimR" />
      <Floaty x={ex + 44 + rattle} y={ey - 4} t={t} s={1.15} ph={4}>
        <KettleProp s={0.85} t={t} />
      </Floaty>
      {/* whistle breath puffs */}
      {Array.from({ length: 3 }, (_, i) => {
        const ph = (t * 0.7 + i * 0.4) % 1;
        return <circle key={i} cx={ex + 110 + ph * 60} cy={ey - 30 - ph * 20} r={4 + ph * 7} fill="#C9BFA8" opacity={(1 - ph) * 0.6} />;
      })}
      <FloatLabel x={ME_POS.x - 280} y={390} t={t - 50} text="ANGER" color="#FF9E7A" size={50} />
      <ClickTicks x={ex + 120} y={ey - 10} t={t} n={2} />
    </g>
  );
};

// ---------- P1S8: "and fear looks like a tiny," (21–79 f) ----------
// Palette cools; ME hunches; marble appears small and shy at his ear.
export const P1S8: React.FC<ShotProps> = ({ t, len }) => {
  const pose = meIdle(t, { headTilt: 10, look: 0.2, armL: { a: -14, b: -20 }, armR: { a: -14, b: -20 } }, [[0, 'worried']]);
  const [ex, ey] = earAt(pose);
  const peek = easeOut(clamp((t - 30) / 30));
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 925]]), kf(t, [[0, 640], [len, 595]]), kf(t, [[0, 1.575], [len, 1.575]]))}>
      <Hallway t={t + 600} id="ep8" glow={0.7} />
      <Hero look={ME} pose={pose} rimId="rimR" />
      <g opacity={peek} transform={`translate(${ex + 36} ${ey - 4}) scale(${0.5 + peek * 0.6})`}>
        <MarbleProp s={1} t={t} />
      </g>
      {/* cold vignette pulse on fear */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#3A5A8A" opacity={0.05 + 0.04 * Math.sin(t * 0.1)} pointerEvents="none" />
      <FloatLabel x={ME_POS.x + 270} y={420} t={t - 45} text="FEAR" color="#BFE6FF" size={50} />
    </g>
  );
};

// ---------- P1S9: "trembling glass marble that clinks every time you turn your head." (5–125 f) ----------
// ME turns his head; each turn = marble clink + spark + flinch.
export const P1S9: React.FC<ShotProps> = ({ t, len }) => {
  const turns = [30, 78];
  const clinks = turns.map((c) => clamp((t - c) / 20));
  const pose = poseAt(t, [
    { f: 0, p: idle(ME_POS.x, ME_POS.y, ME_POS.s, { look: 0.2 }) },
    { f: 30, p: { look: -0.5, headTilt: -8 } },
    { f: 55, p: { look: 0.4, headTilt: 6 } },
    { f: 78, p: { look: -0.4, headTilt: -8 } },
    { f: len, p: { look: 0.3, headTilt: 4 } },
  ]);
  const p = { ...pose, ...faceAt(t, [[0, 'worried'], [55, 'neutral'], [90, 'worried']]) };
  const [ex, ey] = earAt(p);
  const clinkNow = clinks.some((c) => c > 0 && c < 1) ? Math.max(...clinks.map((c) => (c > 0 && c < 1 ? c : 0))) : 0;
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 915]]), kf(t, [[0, 630], [len, 585]]), kf(t, [[0, 1.625], [len, 1.625]]))}>
      <Hallway t={t + 700} id="ep9" glow={0.75} />
      <Hero look={ME} pose={p} rimId="rimR" />
      <Floaty x={ex + 38} y={ey - 2} t={t} s={1.2} ph={6}>
        <MarbleProp s={1} t={t} clink={clinkNow} />
      </Floaty>
      {turns.map((c, i) => (t >= c && t < c + 22 ? <ClickRing key={i} x={ex + 38} y={ey} t={t - c} ph={i * 0.4} color="#BFE6FF" /> : null))}
      <ClickTicks x={ex + 90} y={ey - 6} t={t} n={2} />
      <FloatLabel x={ME_POS.x - 260} y={410} t={t - 70} text="CLINK" color="#BFE6FF" size={44} />
    </g>
  );
};

export const p1c1Shots: ShotMap = {
  P1S1, P1S2, P1S3, P1S4, P1S5, P1S6, P1S7, P1S8, P1S9,
};
