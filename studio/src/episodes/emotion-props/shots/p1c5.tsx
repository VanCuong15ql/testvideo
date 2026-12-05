import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p1c5 — the narrator's own small props. P1S32–P1S38 (~22 s).
// Sets: Study (evening) for the intro, Classroom flash for the pop quiz, Kitchen-ish
// hallway beat for the sister's mustache. ME = 12yo; props stay tiny — marble, kettle.
// Visual rule: everything small and polite — props tap, mutter, never shout.

const {
  ME, SIS, Study, Desk, Bedroom, MarbleProp, KettleProp, Floaty, FloatLabel, Tag,
  Hero, camT, kf, clamp, lerp, easeOut, easeInOut, backOut, poseAt, faceAt, idle, walkPose,
  INK, Say, scr, ClickRing, ClickTicks, Dust, Glow, Sparkle, Twinkle,
} = K;

const POS = { x: 960, y: 990, s: 1.0 };
const earAt = (p: Pose): [number, number] => [p.x + p.look * 14 * p.scale, p.y - 196 * p.scale];

const me = (t: number, x = POS.x, y = POS.y, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(x, y, POS.s, { look: 0.1, ...extra }),
  ...faceAt(t, expr),
});

// ---------- P1S32: "I am 12, in seventh grade," (22–88 f) ----------
// Bedroom/study wide; ME at desk; ID-tag style label.
export const P1S32: React.FC<ShotProps> = ({ t, len }) => {
  const p = me(t, 900, 960, {}, [[0, 'neutral'], [50, 'happy']]);
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 960]]), kf(t, [[0, 620], [len, 580]]), kf(t, [[0, 1.025], [len, 1.025]]))}>
      <Study t={t + 100} id="ep32" />
      <Desk x0={800} x1={1000} y={880} />
      <Hero look={ME} pose={p} rimId="rimR" />
      {/* backpack on chair */}
      <g transform="translate(760 900)">
        <rect x={-40} y={-60} width={80} height={90} rx={16} fill="#B4543F" stroke={INK} strokeWidth={5} />
        <rect x={-24} y={-44} width={48} height={30} rx={8} fill="#8A3A2E" />
      </g>
      <FloatLabel x={960} y={240} t={t - 20} text="AGE 12 · GRADE 7" color="#F6EFDF" size={54} />
      <Twinkle x={1100} y={400} t={t} s={0.8} />
      <Dust t={t} seed={77} x0={600} y0={460} w={760} h={440} n={14} o={0.3} />
    </g>
  );
};

// ---------- P1S33: "and usually pretty good at keeping my floating props small." (5–102 f) ----------
// ME gestures at his ear; three mini props orbit politely, small.
export const P1S33: React.FC<ShotProps> = ({ t, len }) => {
  const p = me(t, 960, 990, { armR: { a: -20, b: -40 } }, [[0, 'neutral'], [60, 'smug']]);
  const [ex, ey] = earAt(p);
  const minis: [number, number, number][] = [[ex + 40, ey - 10, 0], [ex + 90, ey + 20, 2], [ex + 10, ey + 40, 4]];
  return (
    <g transform={camT(kf(t, [[0, 940], [len, 900]]), kf(t, [[0, 610], [len, 570]]), kf(t, [[0, 1.425], [len, 1.425]]))}>
      <Study t={t + 200} id="ep33" />
      <Desk x0={860} x1={1060} y={920} />
      <Hero look={ME} pose={p} rimId="rimR" />
      {minis.map(([mx, my, ph], i) => (
        <Floaty key={i} x={mx + Math.sin(t * 0.1 + ph) * 8} y={my + Math.cos(t * 0.12 + ph) * 6} t={t} s={0.5} ph={i}>
          {i === 0 ? <MarbleProp s={0.8} t={t} /> : i === 1 ? <K.KettleProp s={0.55} t={t} /> : <K.DandelionProp s={0.5} t={t} />}
        </Floaty>
      ))}
      <FloatLabel x={960} y={320} t={t - 40} text="SMALL PROPS" color="#8FD3FF" size={48} />
      {/* polite dotted leash lines */}
      {minis.map(([mx, my], i) => (
        <path key={i} d={`M ${ex + 6} ${ey + 10} q ${(mx - ex) / 2} ${(my - ey) / 2 - 20} ${mx - ex - 4} ${my - ey}`} fill="none" stroke="#8FD3FF" strokeWidth={2.5} strokeDasharray="5 7" opacity={0.5} />
      ))}
    </g>
  );
};

// ---------- P1S34: "If I'm nervous about a pop quiz," (13–66 f) ----------
// Cut to Classroom; ME at desk, paper quiz; marble appears timidly.
export const P1S34: React.FC<ShotProps> = ({ t, len }) => {
  const p = me(t, 880, 880, { look: 0.3, headTilt: 6 }, [[0, 'worried'], [40, 'worried']]);
  const [ex, ey] = earAt(p);
  const peek = easeOut(clamp((t - 30) / 25));
  return (
    <g transform={camT(kf(t, [[0, 860], [len, 900]]), kf(t, [[0, 600], [len, 570]]), kf(t, [[0, 1.275], [len, 1.275]]))}>
      <K.Classroom t={t + 300} id="ep34" time="day" />
      <Desk x0={800} x1={960} y={830} />
      {/* quiz paper on desk */}
      <g transform="translate(900 830) rotate(-6)">
        <rect x={-50} y={-70} width={100} height={80} rx={4} fill="#F4EEE0" stroke={INK} strokeWidth={3} />
        {[0, 1, 2].map((i) => <line key={i} x1={-38} y1={-50 + i * 20} x2={38} y2={-50 + i * 20} stroke="#8A93AE" strokeWidth={4} />)}
      </g>
      <Hero look={ME} pose={p} rimId="rimR" />
      <g opacity={peek} transform={`translate(${ex + 34} ${ey - 6}) scale(${0.4 + peek * 0.5})`}>
        <MarbleProp s={1} t={t} />
      </g>
      <FloatLabel x={960} y={280} t={t - 20} text="POP QUIZ" color="#F6EFDF" size={48} />
    </g>
  );
};

// ---------- P1S35: "a marble no bigger than a pea taps softly against my cheek." (6–114 f) ----------
// Extreme close-up: marble taps cheek — tiny tap rings, ME's cheek dents slightly.
export const P1S35: React.FC<ShotProps> = ({ t, len }) => {
  const taps = [30, 62, 94];
  const lastTap = taps.filter((c) => t >= c).pop() ?? -99;
  const dent = t - lastTap < 10 ? Math.sin((t - lastTap) * 1.2) * 3 * (1 - (t - lastTap) / 10) : 0;
  const p = me(t, 960, 1000, { look: 0.4, headTilt: -4 }, [[0, 'worried'], [60, 'oops']]);
  const [ex, ey] = earAt(p);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 930]]), kf(t, [[0, 640], [len, 590]]), kf(t, [[0, 2.65], [len, 2.65]]))}>
      <K.Classroom t={t + 400} id="ep35" time="day" />
      <Hero look={ME} pose={{ ...p, x: 960 + dent }} rimId="rimR" />
      <Floaty x={ex + 52} y={ey + 26} t={t} s={0.75} ph={2}>
        <MarbleProp s={1.1} t={t} clink={t - lastTap < 12 ? clamp((t - lastTap) / 12) : 0} />
      </Floaty>
      {taps.map((c, i) => (t >= c && t < c + 18 ? <ClickRing key={i} x={ex + 52} y={ey + 26} t={t - c} ph={i * 0.4} color="#BFE6FF" /> : null))}
      <FloatLabel x={960} y={240} t={t - 60} text="SOFT TAP" color="#BFE6FF" size={44} />
      <ClickTicks x={ex + 110} y={ey + 20} t={t} n={2} />
    </g>
  );
};

// ---------- P1S36: "If I'm annoyed that my little sister drew a mustache on my history notes," (16–126 f) ----------
// Cut back home; SIS giggles nearby; ME's notes have a mustache doodle; kettle mutters.
export const P1S36: React.FC<ShotProps> = ({ t, len }) => {
  const p = me(t, 900, 980, { look: -0.4, headTilt: 8 }, [[0, 'worried'], [70, 'worried']]);
  const sis = { ...idle(1250, 960, 0.8, { look: -0.6, headTilt: -6 }), ...faceAt(t, [[0, 'happy'], [len, 'happy']]) };
  const [ex, ey] = earAt(p);
  return (
    <g transform={camT(kf(t, [[0, 980], [len, 1020]]), kf(t, [[0, 610], [len, 580]]), kf(t, [[0, 1.2], [len, 1.2]]))}>
      <Bedroom t={t + 500} id="ep36" />
      {/* history notes with mustache */}
      <g transform="translate(880 900) rotate(-4)">
        <rect x={-70} y={-50} width={140} height={100} rx={6} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
        <line x1={-50} y1={-20} x2={50} y2={-24} stroke="#8A93AE" strokeWidth={4} />
        <line x1={-50} y1={0} x2={50} y2={-2} stroke="#8A93AE" strokeWidth={4} />
        <line x1={-50} y1={20} x2={30} y2={22} stroke="#8A93AE" strokeWidth={4} />
        {/* the mustache */}
        <path d="M -20 2 Q 0 -12 22 0 Q 12 10 0 8 Q -12 10 -20 2 Z" fill={INK} />
      </g>
      <Hero look={ME} pose={p} rimId="rimR" />
      <Hero look={SIS} pose={sis} rimId="rimL" />
      <Floaty x={ex + 38} y={ey - 4} t={t} s={0.7} ph={1}>
        <KettleProp s={0.8} t={t} />
      </Floaty>
      {/* sister's giggle lines */}
      {[0, 1].map((i) => (
        <path key={i} d={`M ${1290 + i * 18} ${860 - i * 14} q 8 -10 16 0`} fill="none" stroke="#E86A92" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      ))}
      <FloatLabel x={960} y={280} t={t - 40} text="THE MUSTACHE INCIDENT" color="#F6EFDF" size={42} />
    </g>
  );
};

// ---------- P1S37: "a tiny kettle mutters like a sleepy teabag." (6–105 f) ----------
// Close on kettle; steam curls spell "shh"; ME deadpan.
export const P1S37: React.FC<ShotProps> = ({ t, len }) => {
  const p = me(t, 960, 1000, { look: 0.35 }, [[0, 'neutral'], [60, 'tired']]);
  const [ex, ey] = earAt(p);
  return (
    <g transform={camT(kf(t, [[0, 930], [len, 900]]), kf(t, [[0, 630], [len, 585]]), kf(t, [[0, 1.75], [len, 1.75]]))}>
      <Bedroom t={t + 600} id="ep37" />
      <Hero look={ME} pose={p} rimId="rimR" />
      <Floaty x={ex + 42} y={ey - 2} t={t} s={1.0} ph={2}>
        <KettleProp s={1.0} t={t} />
      </Floaty>
      {/* sleepy "shh" steam */}
      {['S', 'h', 'h'].map((ch, i) => {
        const ph = (t * 0.4 + i * 0.33) % 1;
        return (
          <text key={i} x={ex + 90 + i * 34} y={ey - 50 - ph * 60} fontSize={30} fill="#C9BFA8" opacity={(1 - ph) * 0.8} fontFamily="'Segoe Print',cursive" fontWeight={700}>{ch}</text>
        );
      })}
      <FloatLabel x={960} y={280} t={t - 50} text="MUTTERS" color="#C9A06A" size={46} />
    </g>
  );
};

// ---------- P1S38: "Easy in, easy out." (12–68 f) ----------
// Button line: marble in → taps once → drifts off; kettle same. Split beat.
export const P1S38: React.FC<ShotProps> = ({ t, len }) => {
  const p = me(t, 960, 990, {}, [[0, 'neutral'], [len, 'smug']]);
  const [ex, ey] = earAt(p);
  const outK = easeOut(clamp((t - 40) / 24));
  const marbleO = 1 - outK * 0.8;
  const kettleO = clamp((t - 34) / 12) * (1 - clamp((t - 58) / 10) * 0.7);
  return (
    <g transform={camT(kf(t, [[0, 940], [len, 920]]), kf(t, [[0, 620], [len, 590]]), kf(t, [[0, 1.425], [len, 1.425]]))}>
      <Bedroom t={t + 700} id="ep38" />
      <Hero look={ME} pose={p} rimId="rimR" />
      <Floaty x={ex + 40} y={ey - 4 + outK * 30} t={t} s={0.55 * marbleO + 0.05} ph={0} o={marbleO}>
        <MarbleProp s={1} t={t} />
      </Floaty>
      <Floaty x={ex + 110} y={ey + 16 - outK * 20} t={t} s={0.45 * kettleO + 0.03} ph={3} o={kettleO}>
        <KettleProp s={0.7} t={t} />
      </Floaty>
      {t > 42 && t < 66 ? <ClickRing x={ex + 40} y={ey} t={t - 42} color="#BFE6FF" /> : null}
      <FloatLabel x={960} y={300} t={t - 30} text="EASY IN · EASY OUT" color="#8FD3FF" size={48} />
      <ArrowL x={960} y={360} t={t} dir={outK > 0.5 ? 1 : -1} />
    </g>
  );
};

const ArrowL: React.FC<{ x: number; y: number; t: number; dir: number }> = ({ x, y, t, dir }) => (
  <g transform={`translate(${x} ${y}) scale(${dir} 1)`} opacity={0.8}>
    <line x1={-60} y1={0} x2={60} y2={0} stroke="#8FD3FF" strokeWidth={6} strokeLinecap="round" />
    <path d="M 60 0 L 40 -12 L 40 12 Z" fill="#8FD3FF" />
    <path d="M -60 0 L -40 -12 L -40 12 Z" fill="#8FD3FF" opacity={0.5} />
  </g>
);

export const p1c5Shots: ShotMap = {
  P1S32, P1S33, P1S34, P1S35, P1S36, P1S37, P1S38,
};
