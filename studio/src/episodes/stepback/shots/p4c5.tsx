import React from 'react';
import { ShotMap, ShotProps, textW } from '../../../engine';
import * as K from './common';

// Scene p4c5 — the finale on the street: the wagon turns the corner, Leo never steps back,
// "some days aren't meant to be fixed — they're just meant to be lived", then he turns to camera
// and asks the viewer the rewind question. Two choice cards + an end card. P4S37–P4S44.
// Set: Street (sidewalk edge, curb, road) with a corner building at right for the turn.
// Warm golden-hour grade: big warm Glow + drifting Dust in every shot.

const { Street, Wagon, Hero, Pencil, Tag, IconTag, IC, Glow, Dust, Sparkle, camT, kf, clamp, lerp, easeInOut, easeOut, backOut, poseAt, faceAt, idle, LEO, INK, CREAM } = K;

// ---------- shared staging ----------
const LEO_WATCH = { x: 640, y: 882, s: 0.92 };   // edge of the sidewalk, back to camera
const LEO_FRONT = { x: 900, y: 885, s: 1.02 };   // facing the viewer
const LEO_LOW = { x: 960, y: 900, s: 0.82 };     // small under the end card

/** Corner building the wagon disappears behind (drawn AFTER the wagon). */
const Corner: React.FC = () => (
  <g>
    <rect x={1810} y={300} width={640} height={1200} fill="#4E4258" />
    <rect x={1810} y={300} width={640} height={26} fill="#3E3448" />
    {/* warm lit windows on the corner face */}
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x={1870 + i * 150} y={420 + (i % 2) * 190} width={80} height={110} fill="#F7DFC0" opacity={0.55} stroke={INK} strokeWidth={3} />
        <rect x={1870 + i * 150} y={420 + (i % 2) * 190} width={80} height={14} fill="#3E3448" opacity={0.6} />
      </g>
    ))}
    {/* corner edge highlight */}
    <rect x={1798} y={300} width={14} height={1200} fill="#6E5E78" opacity={0.8} />
    <rect x={1798} y={300} width={4} height={1200} fill="#FFE9B0" opacity={0.35} />
  </g>
);

/** Golden-hour wash shared by all eight shots. */
const Golden: React.FC<{ t: number; strong?: number }> = ({ t, strong = 1 }) => (
  <g>
    <Glow x={350} y={260} r={620} kind="warm" o={0.34 * strong} />
    <Glow x={1700} y={980} r={900} kind="warm" o={0.26 * strong} />
    <Glow x={960} y={700} r={700} kind="warm" o={0.1 + 0.05 * Math.sin(t / 22)} />
    <Dust t={t} seed={77} x0={100} y0={300} w={1700} h={650} n={36} o={0.5} />
  </g>
);

/** Slow golden clouds drifting across the sky. */
const Clouds: React.FC<{ t: number }> = ({ t }) => (
  <g fill="#F6EFDF" opacity={0.5}>
    {[0, 1].map((i) => {
      const cx = ((t * (0.35 + i * 0.2) + i * 1100) % 2800) - 500;
      return (
        <g key={i} transform={`translate(${cx} ${150 + i * 110})`}>
          <ellipse cx={0} cy={0} rx={120} ry={26} />
          <ellipse cx={70} cy={-14} rx={70} ry={20} />
          <ellipse cx={-70} cy={-8} rx={56} ry={16} />
        </g>
      );
    })}
  </g>
);

/** Faint "step back" ghost: a leftward arrow with a strike, the thing he refused to do. */
const NoStepGhost: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 0.35 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <path d="M 60 0 L -60 0 M -60 0 L -34 -18 M -60 0 L -34 18" stroke="#FF8A7A" strokeWidth={10} strokeLinecap="round" fill="none" />
    <line x1={-80} y1={-46} x2={80} y2={46} stroke="#FF8A7A" strokeWidth={10} strokeLinecap="round" />
  </g>
);

/** Golden rewind emblem: circle + rotating arc arrow + "7:00 AM" chip. */
const RewindMark: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const rot = t * 1.6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={0} r={105} fill="#0D0A14" opacity={0.35} />
      <circle cx={0} cy={0} r={105} fill="none" stroke="#FFE9B0" strokeWidth={7} opacity={0.9} />
      <g transform={`rotate(${rot})`}>
        <path d="M 0 -86 A 86 86 0 1 1 -61 -60" fill="none" stroke="#FFE9B0" strokeWidth={9} strokeLinecap="round" />
        <path d="M -84 -30 L -52 -66 L -38 -26 Z" fill="#FFE9B0" />
      </g>
      <g transform="translate(0 165)">
        <rect x={-105} y={-32} width={210} height={64} rx={32} fill="#F6EFDF" stroke={INK} strokeWidth={4} />
        <text x={0} y={11} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={30} fontWeight={700} fill={INK}>7:00 AM</text>
      </g>
    </g>
  );
};

// ---------- P4S37: "watching it turn the corner." (54f) ----------
// Wide: wagon drives in from the left, shrinks and slips behind the corner building; Leo
// stands at the curb edge, back three-quarters to us, watching it go. Golden light.
export const P4S37: React.FC<ShotProps> = ({ t, len }) => {
  const p = clamp(t / len);
  const wx = kf(t, [[0, 360], [len * 0.72, 1790], [len, 2080]]);
  const wy = lerp(1012, 972, p);
  const ws = lerp(1.0, 0.6, p);
  const wrot = lerp(0, -18, easeInOut(p));
  const leo = poseAt(t, [
    { f: 0, p: idle(LEO_WATCH.x, LEO_WATCH.y, LEO_WATCH.s, { back: 0.6, yaw: 0.5, look: 0.35, headTilt: 5, armL: { a: 10, b: -12 }, armR: { a: 16, b: -14 } }) },
    { f: len * 0.65, p: { look: 0.5, headTilt: 2 } },
    { f: len, p: { headTilt: 0, look: 0.4 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 1002]]), 545, 1.06)}>
      <Street t={t} />
      <Clouds t={t} />
      <Golden t={t} />
      {/* the wagon: pulls away, turns the corner */}
      <Wagon x={wx} y={wy} s={ws} rot={wrot} t={t} />
      {/* tiny tail-lights as it goes deeper */}
      {p > 0.55 ? <circle cx={wx - ws * 195} cy={wy - ws * 70} r={6 * ws} fill="#FF5A4A" opacity={0.9} /> : null}
      <Corner />
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'neutral'], [len * 0.8, 'happy']]) }} rimId="rimR" shadow={0.5} />
      {/* his shadow stretches long in the low sun */}
      <ellipse cx={LEO_WATCH.x} cy={LEO_WATCH.y + 4} rx={70} ry={12} fill="#0D0A14" opacity={0.25} />
    </g>
  );
};

// ---------- P4S38: "I didn't take a single step back." (78f) ----------
// Medium: feet planted wide, weight settled, a check mark lands. The refused step-back
// shows as a faint crossed-out arrow behind him.
export const P4S38: React.FC<ShotProps> = ({ t, len }) => {
  const settleB = Math.sin(clamp(t / 30) * Math.PI) * 3;
  const leo = poseAt(t, [
    { f: 0, p: idle(700, LEO_WATCH.y + settleB, 1.0, { yaw: 0.15, look: 0.2, legL: { a: -18, b: 0 }, legR: { a: 18, b: 0 }, armL: { a: 20, b: -16 }, armR: { a: 20, b: -16 } }) },
    { f: len * 0.5, p: { armL: { a: 26, b: -20 }, armR: { a: 26, b: -20 }, headTilt: 2 } },
    { f: len, p: { headTilt: 0 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 950]]), 630, kf(t, [[0, 1.4], [len, 1.52]]))}>
      <Street t={t} />
      <Golden t={t} strong={0.9} />
      {/* corner of the world, far right — the wagon is gone */}
      <rect x={1810} y={300} width={640} height={1200} fill="#4E4258" opacity={0.9} />
      <rect x={1798} y={300} width={14} height={1200} fill="#6E5E78" opacity={0.8} />
      <NoStepGhost x={430} y={940} o={0.3} />
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'neutral'], [len * 0.55, 'happy']]) }} rimId="rimR" shadow={0.55} />
      <Tag x={960} y={240} t={t - 16} text="NO STEP BACK" mark="check" markT={26} />
    </g>
  );
};

// ---------- P4S39: "Because some days aren't meant to be fixed." (99f) ----------
// Wide, slow push-in: Leo small on the curb, gazing up the empty street. Soft narration beat.
export const P4S39: React.FC<ShotProps> = ({ t, len }) => {
  const leo = poseAt(t, [
    { f: 0, p: idle(680, 880, 0.85, { back: 0.35, yaw: 0.45, look: 0.4, headTilt: -9, armL: { a: 8, b: -10 }, armR: { a: 12, b: -12 } }) },
    { f: len * 0.6, p: { headTilt: -5, look: 0.3 } },
    { f: len, p: { headTilt: -3 } },
  ]);
  return (
    <g transform={camT(960, kf(t, [[0, 540], [len, 548]]), kf(t, [[0, 1.0], [len, 1.1]]))}>
      <Street t={t} />
      <Clouds t={t} />
      <Golden t={t} strong={1.15} />
      {/* two small birds crossing the empty sky */}
      {[0, 1].map((i) => {
        const bx = 300 + ((t * 1.6 + i * 500) % 1600);
        const by = 260 + i * 90 + Math.sin(t / 14 + i) * 12;
        return <path key={i} d={`M ${bx} ${by} q 10 -10 20 0 q 10 -10 20 0`} stroke="#3E3448" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />;
      })}
      <rect x={1810} y={300} width={640} height={1200} fill="#4E4258" opacity={0.9} />
      <rect x={1798} y={300} width={14} height={1200} fill="#6E5E78" opacity={0.8} />
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'neutral'], [len * 0.7, 'happy']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// ---------- P4S40: "They're just meant to be lived." (63f) ----------
// Medium close: Leo smiles softly, settles into the moment. Warm pulse + a heart icon.
export const P4S40: React.FC<ShotProps> = ({ t, len }) => {
  const bob = Math.sin(t / 26) * 3;
  const leo = poseAt(t, [
    { f: 0, p: idle(LEO_FRONT.x - 60, LEO_FRONT.y + bob, 1.0, { yaw: 0.15, look: 0.1, headTilt: -6, armL: { a: 22, b: -16 }, armR: { a: 14, b: -12 } }) },
    { f: len * 0.5, p: { yaw: 0, look: 0, headTilt: -4, armL: { a: 26, b: -18 } } },
    { f: len, p: { armL: { a: 24, b: -17 } } },
  ]);
  return (
    <g transform={camT(940, 600, kf(t, [[0, 1.24], [len, 1.36]]))}>
      <Street t={t} />
      <Golden t={t} strong={1.25} />
      <rect x={1810} y={300} width={640} height={1200} fill="#4E4258" opacity={0.9} />
      <rect x={1798} y={300} width={14} height={1200} fill="#6E5E78" opacity={0.8} />
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'neutral'], [len * 0.3, 'happy']]) }} rimId="rimR" shadow={0.55} />
      <Sparkle x={640} y={430} t={t - 18} s={1.1} />
      <Sparkle x={1180} y={360} t={t - 38} s={0.9} />
      <IconTag x={1080} y={470} t={t - len * 0.55} icon={IC.heart} color="#FF8A7A" r={52} />
    </g>
  );
};

// ---------- P4S41: "Now, tell me." (51f) ----------
// Leo whips around to face the camera — the whole episode has been his back; now he talks to you.
export const P4S41: React.FC<ShotProps> = ({ t, len }) => {
  const turn = easeInOut(clamp((t - 4) / 16));
  const leo = poseAt(t, [
    { f: 0, p: idle(LEO_FRONT.x, LEO_FRONT.y, LEO_FRONT.s, { back: 0.55, yaw: 0.45, look: 0.45, armR: { a: 34, b: -22 }, armL: { a: 12, b: -10 } }) },
    { f: 20, p: { back: 0, yaw: 0, look: 0, armR: { a: 26, b: -18 }, armL: { a: 18, b: -14 }, headTilt: 2 } },
    { f: len, p: { headTilt: 1 } },
  ]);
  // explicit turn: back/yaw snap via `turn` so the face lands exactly front
  leo.back = lerp(0.55, 0, turn);
  leo.yaw = lerp(0.45, 0, turn);
  leo.look = lerp(0.45, 0, turn);
  return (
    <g transform={camT(960, 565, kf(t, [[0, 1.28], [len, 1.44]]))}>
      <Street t={t} />
      <Golden t={t} strong={1.3} />
      <rect x={1810} y={300} width={640} height={1200} fill="#4E4258" opacity={0.9} />
      <rect x={1798} y={300} width={14} height={1200} fill="#6E5E78" opacity={0.8} />
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'neutral'], [14, 'smug'], [30, 'happy']]) }} rimId="rimR" shadow={0.55} />
      <IconTag x={1230} y={460} t={t - 24} icon={IC.ask} color="#FFE9B0" r={54} />
    </g>
  );
};

// ---------- P4S42: "If you had one rewind at your school," (73f) ----------
// Rewind emblem spins up beside him; two ghost afterimages trail — the loop made visible.
export const P4S42: React.FC<ShotProps> = ({ t, len }) => {
  const pop = backOut(clamp((t - 6) / 14));
  const leo = poseAt(t, [
    { f: 0, p: idle(980, LEO_FRONT.y, 1.0, { yaw: 0.1, look: 0.15, armL: { a: 44, b: -30 }, armR: { a: 44, b: -30 } }) },
    { f: len * 0.6, p: { armL: { a: 48, b: -32 }, armR: { a: 48, b: -32 }, headTilt: 3 } },
    { f: len, p: { headTilt: 1 } },
  ]);
  return (
    <g transform={camT(980, 555, 1.24)}>
      <Street t={t} />
      <Golden t={t} strong={1.2} />
      <rect x={1810} y={300} width={640} height={1200} fill="#4E4258" opacity={0.9} />
      <rect x={1798} y={300} width={14} height={1200} fill="#6E5E78" opacity={0.8} />
      {/* loop ghosts: faded copies of him, the day repeating */}
      {[1, 2].map((i) => (
        <g key={i} opacity={0.1 - i * 0.03} transform={`translate(${-i * 90} ${i * 10})`}>
          <Hero look={LEO} pose={{ ...leo, x: leo.x - i * 90, y: leo.y + i * 10 }} shadow={0} />
        </g>
      ))}
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'neutral'], [len * 0.5, 'smug']]) }} rimId="rimR" shadow={0.55} />
      <g transform={`translate(620 470) scale(${Math.max(0.01, pop)})`} opacity={clamp(pop * 1.4)}>
        <RewindMark x={0} y={0} t={t} s={0.9} />
      </g>
      <Tag x={1350} y={300} t={t - 26} text="ONE REWIND" />
    </g>
  );
};

/** Auto-sized paper choice card. */
const ChoiceCard: React.FC<{ x: number; y: number; text: string; sub?: string; pop: number; icon?: 'pencil' | 'heart' }> = ({ x, y, text, sub, pop, icon }) => {
  if (pop <= 0) return null;
  const fs = 58;
  const w = Math.max(textW(text, fs) + 150, sub ? textW(sub, 32) + 90 : 0);
  const h = sub ? 168 : 128;
  return (
    <g transform={`translate(${x} ${y}) scale(${backOut(pop)})`} opacity={clamp(pop * 1.6)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill={CREAM} stroke={INK} strokeWidth={6} />
      <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height={h - 12} rx={17} fill="none" stroke={INK} strokeWidth={2} opacity={0.25} />
      {icon === 'pencil' ? <Pencil x={-w / 2 + 62} y={0} s={0.5} rot={-32} /> : null}
      {icon === 'heart' ? (
        <g transform={`translate(${-w / 2 + 62} 0) scale(1.7)`}>
          <path d="M 0 20 C -26 2 -26 -20 0 -20 C 26 -20 26 2 0 20 Z" fill="#FF8A7A" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      <text x={icon ? 26 : 0} y={sub ? -6 : 20} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={fs} fontWeight={700} fill={INK}>{text}</text>
      {sub ? <text x={0} y={44} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={32} fill="#7A6A55">{sub}</text> : null}
    </g>
  );
};

// ---------- P4S43: "would you use it to ace a test," (57f) ----------
// Choice card 1 pops left; Leo glances toward it, thinking.
export const P4S43: React.FC<ShotProps> = ({ t, len }) => {
  const card = clamp((t - 4) / 12);
  const leo = poseAt(t, [
    { f: 0, p: idle(1180, LEO_FRONT.y, 0.95, { yaw: -0.4, look: -0.55, headTilt: 4, armL: { a: 14, b: -12 }, armR: { a: 30, b: -22 } }) },
    { f: len * 0.5, p: { yaw: -0.25, look: -0.35, headTilt: 0 } },
    { f: len, p: { headTilt: -2 } },
  ]);
  return (
    <g transform={camT(960, 575, 1.14)}>
      <Street t={t} />
      <Golden t={t} strong={1.2} />
      <rect x={1810} y={300} width={640} height={1200} fill="#4E4258" opacity={0.9} />
      <rect x={1798} y={300} width={14} height={1200} fill="#6E5E78" opacity={0.8} />
      <ChoiceCard x={440} y={400} text="ACE A TEST" sub="the easy win" pop={card} icon="pencil" />
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'neutral'], [len * 0.6, 'smug']]) }} rimId="rimL" shadow={0.5} />
    </g>
  );
};

// ---------- P4S44: "or to fix a moment you didn't realize mattered?" (89f) — END ----------
// Card 2 pops right; then the end card rises: episode title + "what would YOU do?".
// Leo stays small at the bottom, smiling — the episode's last image.
export const P4S44: React.FC<ShotProps> = ({ t, len }) => {
  const card2 = clamp((t - 6) / 12);
  const end = clamp((t - 48) / 14);
  const leo = poseAt(t, [
    { f: 0, p: idle(LEO_LOW.x, LEO_LOW.y, LEO_LOW.s, { yaw: 0.35, look: 0.4, headTilt: 3, armL: { a: 10, b: -10 }, armR: { a: 16, b: -14 } }) },
    { f: 46, p: { yaw: 0.1, look: 0.1, headTilt: 0 } },
    { f: len, p: { headTilt: 2 } },
  ]);
  // end card sizing — auto-fit from textW, never hand-sized
  const kick = 'NEVER TAKE A STEP BACKWARD';
  const main = 'WHAT WOULD YOU DO?';
  const sub = 'one rewind · your call';
  const cardW = Math.max(textW(kick, 34), textW(main, 76) * 0.98, textW(sub, 34)) + 170;
  return (
    <g transform={camT(960, 560, kf(t, [[0, 1.1], [len, 1.16]]))}>
      <Street t={t} />
      <Golden t={t} strong={1.35} />
      <rect x={1810} y={300} width={640} height={1200} fill="#4E4258" opacity={0.9} />
      <rect x={1798} y={300} width={14} height={1200} fill="#6E5E78" opacity={0.8} />
      {/* choice card 2 — the real question */}
      <g transform={`translate(${lerp(1720, 1330, easeOut(card2))} 400)`} opacity={clamp(card2 * 1.6) * clamp(1 - (t - 50) / 12)}>
        <ChoiceCard x={0} y={0} text="FIX A MOMENT" sub="the one that mattered" pop={1} icon="heart" />
      </g>
      <Hero look={LEO} pose={{ ...leo, ...faceAt(t, [[0, 'smug'], [40, 'happy'], [len, 'happy']]) }} rimId="rimR" shadow={0.5} />
      {/* end card */}
      {end > 0 ? (
        <g transform={`translate(960 350) scale(${backOut(end)})`} opacity={clamp(end * 1.5)}>
          <rect x={-cardW / 2} y={-165} width={cardW} height={330} rx={26} fill={CREAM} stroke={INK} strokeWidth={7} />
          <rect x={-cardW / 2 + 8} y={-157} width={cardW - 16} height={314} rx={20} fill="none" stroke={INK} strokeWidth={2} opacity={0.25} />
          <text x={0} y={-88} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={34} fontWeight={700} letterSpacing={3} fill="#7A6A55">{kick}</text>
          <text x={0} y={22} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={76} fontWeight={700} fill={INK}>{main}</text>
          <text x={0} y={92} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={34} fill="#7A6A55">{sub}</text>
          {/* tiny rewind glyph on the card */}
          <g transform="translate(0 132) scale(0.5)">
            <circle cx={0} cy={0} r={60} fill="none" stroke="#D9A441" strokeWidth={8} />
            <path d="M 0 -46 A 46 46 0 1 1 -33 -33" fill="none" stroke="#D9A441" strokeWidth={7} strokeLinecap="round" />
            <path d="M -46 -18 L -28 -42 L -18 -16 Z" fill="#D9A441" />
          </g>
        </g>
      ) : null}
    </g>
  );
};

export const p4c5Shots: ShotMap = {
  P4S37, P4S38, P4S39, P4S40, P4S41, P4S42, P4S43, P4S44,
};
