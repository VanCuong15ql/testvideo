import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p1c2 — "unspoken all day → badge on collar → hallway sounds like a jewelry store
// in an earthquake → headphones rule → iron anchor prop." P1S10–P1S16 (~33 s).
// Set: Hallway (dusk→afternoon clock drift). ME centre; BadgeProp docks on his collar,
// AnchorProp replaces the marble at his ear. Inserts: collar close-up, crowd of kids with
// props in hallway (montage of clinks), headphones kid.

const {
  Hallway, HallForeground, HallClock, ME, MAYA, COACH, BadgeProp, AnchorProp, HeadphonesProp,
  Floaty, FloatLabel, Tag, Hero, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, spring,
  poseAt, faceAt, idle, walkPose, Dust, Glow, INK, PAPER, Say, scr, headTop, ClickRing, ClickTicks, Twinkle,
} = K;

const POS = { x: 960, y: 1012, s: 1.0 };
const earAt = (p: Pose): [number, number] => [p.x + p.look * 14 * p.scale, p.y - 196 * p.scale];

/** Crowd kid silhouette carrying a small prop — hallway montage. */
const CrowdKid: React.FC<{ x: number; y: number; s?: number; tint: string; prop: 'kettle' | 'marble' | 'dandelion' | 'watch'; t: number; ph?: number }> = ({ x, y, s = 0.9, tint, prop, t, ph = 0 }) => {
  const bob = Math.sin(t * 0.12 + ph) * 4;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      <line x1={-10} y1={0} x2={-14} y2={58} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <line x1={10} y1={0} x2={14} y2={58} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <line x1={0} y1={-6} x2={0} y2={-120} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <circle cx={0} cy={-140} r={26} fill={tint} stroke={INK} strokeWidth={4} />
      <circle cx={-9} cy={-144} r={3} fill={INK} />
      <circle cx={9} cy={-144} r={3} fill={INK} />
      <Floaty x={34} y={-150} t={t + ph} s={0.55}>
        {prop === 'kettle' ? <K.KettleProp s={0.7} t={t} /> : null}
        {prop === 'marble' ? <K.MarbleProp s={0.8} t={t} /> : null}
        {prop === 'dandelion' ? <K.DandelionProp s={0.6} t={t} /> : null}
        {prop === 'watch' ? <K.WatchProp kind="walnut" s={0.7} t={t} /> : null}
      </Floaty>
    </g>
  );
};

// ---------- P1S10: "If you leave a feeling unspoken for a whole school day," (0–118 f) ----------
// Time-lapse feel: clock hands spin fast; ME walks in place, prop grows at his ear.
export const P1S10: React.FC<ShotProps> = ({ t, len }) => {
  const spin = t * 0.35;
  const pose = poseAt(t, [
    { f: 0, p: idle(POS.x, POS.y, POS.s, { look: 0.2 }) },
    { f: len / 2, p: { look: -0.2, headTilt: 4 } },
    { f: len, p: { look: 0.3, headTilt: -3 } },
  ]);
  const p = { ...pose, ...faceAt(t, [[0, 'neutral'], [60, 'tired']]) };
  const [ex, ey] = earAt(p);
  const grow = easeOut(clamp((t - 30) / 60));
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 940]]), kf(t, [[0, 620], [len, 580]]), kf(t, [[0, 1.325], [len, 1.325]]))}>
      <Hallway t={t} id="ep10" clock={false} />
      {/* fast clock insert top-right */}
      <g transform="translate(1620 300) scale(1.6)">
        <HallClock x={0} y={0} r={40} id="ep10clk" hh={8 + Math.floor(spin / 60) % 12} mm={(spin * 6) % 60} />
      </g>
      <Hero look={ME} pose={p} rimId="rimR" />
      <Floaty x={ex + 36} y={ey} t={t} s={0.8 + grow * 0.5}>
        <Glow x={0} y={0} r={50} o={0.45} kind="warm" />
        <path d="M -15 -9 Q 0 -24 15 -9 Q 19 12 0 17 Q -19 12 -15 -9 Z" fill="#C98A4A" stroke={INK} strokeWidth={3.5} />
      </Floaty>
      {/* day arc arrows */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${POS.x - 200 + i * 60} ${POS.y - 320 - i * 10} q 30 -18 60 0`} fill="none" stroke="#8FD3FF" strokeWidth={4} strokeLinecap="round" opacity={0.5} markerEnd="url(#arr)" />
      ))}
      <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#8FD3FF" /></marker></defs>
      <Dust t={t} seed={21} x0={600} y0={480} w={760} h={430} n={16} o={0.35} />
    </g>
  );
};

// ---------- P1S11: "the prop locks onto your uniform collar like a brass badge" (6–304 f) ----------
// Long shot: badge flies from ear → collar, clicks shut; ME tugs at collar.
export const P1S11: React.FC<ShotProps> = ({ t, len }) => {
  const dock = easeInOut(clamp((t - 120) / 60));
  const tug = t > 220 ? Math.sin((t - 220) * 0.5) * 4 : 0;
  const pose = poseAt(t, [
    { f: 0, p: idle(POS.x, POS.y, POS.s, { look: 0.25 }) },
    { f: 140, p: { look: -0.3, headTilt: 6 } },
    { f: 200, p: { look: 0.2, headTilt: 10, armR: { a: -30, b: -50 } } },
    { f: len, p: { look: 0.1, headTilt: 12, armR: { a: -35, b: -55 } } },
  ]);
  const p = { ...pose, ...faceAt(t, [[0, 'neutral'], [140, 'worried'], [230, 'worried']]) };
  const [ex, ey] = earAt(p);
  const collar: [number, number] = [p.x + p.look * 8 * p.scale + tug, p.y - 150 * p.scale];
  const bx = lerp(ex + 40, collar[0], dock);
  const by = lerp(ey - 10, collar[1], dock) - Math.sin(dock * Math.PI) * 60;
  return (
    <g transform={camT(kf(t, [[0, 940], [len, 900]]), kf(t, [[0, 610], [len, 570]]), kf(t, [[0, 1.475], [len, 1.475]]))}>
      <Hallway t={t + 40} id="ep11" clock={false} glow={0.9} />
      <Hero look={ME} pose={p} rimId="rimR" />
      {/* badge flying / docked */}
      <Floaty x={bx} y={by} t={t} s={dock > 0.95 ? 0.55 : 0.8} ph={dock > 0.95 ? 0 : 1}>
        <BadgeProp s={1} t={t} rot={dock * 360} o={1} />
      </Floaty>
      {dock > 0.9 && dock < 1 ? <ClickRing x={collar[0]} y={collar[1]} t={(dock - 0.9) * 400} color="#F2B95C" /> : null}
      {dock >= 1 ? <ClickTicks x={collar[0] + 50} y={collar[1] - 10} t={t - 180} n={2} /> : null}
      <FloatLabel x={POS.x + 250} y={430} t={t - 200} text="BADGE" color="#F2B95C" size={46} />
      <FloatLabel x={POS.x - 320} y={380} t={t - 60} text="UNTIL YOU TALK" color="#F6EFDF" size={38} />
      <Dust t={t} seed={33} x0={620} y0={490} w={720} h={410} n={14} o={0.3} />
    </g>
  );
};

// ---------- P1S12: "By third period," (15–49 f) ----------
// Whip to Classroom; clock on wall reads ~10:??; kids settle.
export const P1S12: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 960], [len, 955]]), kf(t, [[0, 600], [len, 595]]), kf(t, [[0, 0.975], [len, 0.975]]))}>
    <K.Classroom t={t} time="day" />
    <K.Hero look={ME} pose={idle(820, 900, 0.9, { look: 0.3 })} rimId="rimR" />
    <K.Hero look={K.LEO} pose={idle(1150, 905, 0.9, { look: -0.4 })} rimId="rimB" />
    <FloatLabel x={960} y={240} t={t - 5} text="THIRD PERIOD" color="#F6EFDF" size={56} />
  </g>
);

// ---------- P1S13: "the hallway outside the cafeteria sounds like a jewelry store in an earthquake." (6–126 f) ----------
// Montage: three kids crossing frame, each with a different prop clinking; shake.
export const P1S13: React.FC<ShotProps> = ({ t, len }) => {
  const shx = Math.sin(t * 2.3) * 5;
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 950]]), kf(t, [[0, 640], [len, 620]]), kf(t, [[0, 1.05], [len, 1.05]]))}>
      <Hallway t={t + 80} id="ep13" clock={false} door="cafeteria" glow={1.1} />
      <CrowdKid x={kf(t, [[0, 700], [len, 760]])} y={1000} s={1.0} tint="#8FD3FF" prop="marble" t={t} ph={0} />
      <CrowdKid x={kf(t, [[0, 1150], [len, 1080]])} y={990} s={0.95} tint="#F2B95C" prop="kettle" t={t} ph={2} />
      <CrowdKid x={kf(t, [[0, 1500], [len, 1420]])} y={1005} s={1.05} tint="#E86A92" prop="dandelion" t={t} ph={4} />
      {/* clink rings popping along the hall */}
      {[0, 1, 2, 3].map((i) => {
        const ct = (t * 0.7 + i * 22) % 90;
        return ct < 30 ? <ClickRing key={i} x={640 + i * 260} y={700 + (i % 2) * 60} t={ct} ph={i * 0.25} color="#FFE9B0" /> : null;
      })}
      <FloatLabel x={960} y={330} t={t - 40} text="CLINK CLINK CLINK" color="#FFE9B0" size={52} />
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P1S14: "Nobody is allowed to wear noise-canceling headphones during class," (28–132 f) ----------
// Kid with headphones prop; a hand (teacher offscreen) reaches in and taps them.
export const P1S14: React.FC<ShotProps> = ({ t, len }) => {
  const pose = idle(960, 1000, 1.0, { look: 0.1 });
  const p = { ...pose, ...faceAt(t, [[0, 'worried'], [80, 'neutral']]) };
  const tap = easeOut(clamp((t - 70) / 20));
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 930]]), kf(t, [[0, 620], [len, 585]]), kf(t, [[0, 1.425], [len, 1.425]]))}>
      <Hallway t={t + 120} id="ep14" clock={false} glow={0.85} />
      <Hero look={MAYA} pose={p} rimId="rimR" />
      {/* headphones prop floating at ear */}
      <Floaty x={1000} y={800} t={t} s={0.9} ph={1}>
        <HeadphonesProp s={1} t={t} />
      </Floaty>
      {/* teacher hand taps the prop away */}
      {tap > 0 ? (
        <g transform={`translate(${1020 - tap * 60} ${860 - tap * 30}) rotate(${-20 + tap * 20})`} opacity={tap}>
          <path d="M -14 0 Q -20 40 0 60 Q 22 44 16 8 Q 8 -6 -14 0 Z" fill="#E8B48A" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      {/* sound waves being cancelled — waves die mid-air */}
      {[0, 1].map((i) => (
        <path key={i} d={`M ${880 + i * 30} ${760 + i * 20} q -18 12 -30 0`} fill="none" stroke="#FF9E7A" strokeWidth={4} strokeLinecap="round" opacity={0.7 * (1 - tap)} />
      ))}
      <FloatLabel x={960} y={360} t={t - 30} text="NO HEADPHONES" color="#FF9E7A" size={50} />
    </g>
  );
};

// ---------- P1S15: "mostly because Principal Vance says pretending you can't hear your own feelings" (7–170 f) ----------
// Principal Vance = suited figure (COACH look) at end of hall, finger raised; his own huge prop.
export const P1S15: React.FC<ShotProps> = ({ t, len }) => {
  const pose = idle(1420, 990, 1.15, { look: -0.5 });
  const p = { ...pose, ...faceAt(t, [[0, 'neutral'], [90, 'happy']]) };
  const cam = { cx: kf(t, [[0, 1180], [len, 1150]]), cy: kf(t, [[0, 600], [len, 570]]), s: kf(t, [[0, 1.275], [len, 1.275]]) };
  const [hx, hy] = scr(cam.cx, cam.cy, cam.s, 1420, 800);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1180], [len, 1150]]), kf(t, [[0, 600], [len, 570]]), kf(t, [[0, 1.275], [len, 1.275]]))}>
        <Hallway t={t + 200} id="ep15" clock={false} glow={0.8} />
        <Hero look={COACH} pose={p} rimId="rimR" />
        {/* Vance's own massive prop — a wobbling badge */}
        <Floaty x={1480} y={780} t={t} s={1.3} ph={2}>
          <g transform={`rotate(${Math.sin(t * 0.1) * 8})`}>
            <BadgeProp s={1.2} t={t} />
          </g>
        </Floaty>
        <FloatLabel x={960} y={320} t={t - 20} text="PRINCIPAL VANCE" color="#F6EFDF" size={44} />
      </g>
      <Say x={hx - 320} y={hy - 140} tx={hx - 60} ty={hy - 40} text="PRETENDING YOU CAN'T HEAR YOUR FEELINGS ENDS WITH A BAD DAY." at={30} until={len - 2} t={t} fs={40} maxW={620} />
    </>
  );
};

// ---------- P1S16: "It's like a three-inch iron anchor floating next to your ear at recess." (1–101 f) ----------
// Back on ME; AnchorProp (heavy, dark) replaces marble; it drags his head down slightly.
export const P1S16: React.FC<ShotProps> = ({ t, len }) => {
  const heavy = easeInOut(clamp((t - 20) / 50));
  const pose = poseAt(t, [
    { f: 0, p: idle(POS.x, POS.y, POS.s, { look: 0.2 }) },
    { f: 40, p: { look: 0.1, headTilt: 8 * heavy } },
    { f: len, p: { look: 0.15, headTilt: 10 } },
  ]);
  const p = { ...pose, ...faceAt(t, [[0, 'neutral'], [45, 'tired'], [80, 'worried']]) };
  const [ex, ey] = earAt(p);
  return (
    <g transform={camT(kf(t, [[0, 940], [len, 900]]), kf(t, [[0, 625], [len, 580]]), kf(t, [[0, 1.525], [len, 1.525]]))}>
      <Hallway t={t + 300} id="ep16" clock={false} glow={0.7} />
      <Hero look={ME} pose={p} rimId="rimR" />
      <Floaty x={ex + 44} y={ey + 6 * heavy} t={t} s={1.0} ph={3}>
        <AnchorProp s={1.1} t={t} />
      </Floaty>
      {/* anchor chain links to his ear */}
      <path d={`M ${ex + 8} ${ey + 4} q 20 10 34 ${6 + 6 * heavy}`} fill="none" stroke="#8A93AE" strokeWidth={4} strokeDasharray="8 6" opacity={0.9} />
      <FloatLabel x={POS.x + 270} y={410} t={t - 30} text="ANCHOR" color="#8A93AE" size={50} />
      <FloatLabel x={POS.x - 300} y={370} t={t - 10} text="AT RECESS" color="#F6EFDF" size={36} />
      <Dust t={t} seed={44} x0={600} y0={480} w={720} h={420} n={14} o={0.3} />
    </g>
  );
};

export const p1c2Shots: ShotMap = {
  P1S10, P1S11, P1S12, P1S13, P1S14, P1S15, P1S16,
};
