import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p2c1 — Sam's backstory. P2S1–P2S12 (~46 s).
// Gym (practice + semifinal) → bus interior. SAM = mo look, bigger scale.
// The wrist injury builds: practice sprain → hidden → rebound → the POP → clenched jaw
// → hand buried in jacket on the bus. Basketball drawn inline; hoop at right.

const {
  SAM, COACH, Gym, Floaty, FloatLabel, Tag, Hero, Glow, Dust,
  camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt, idle, walkPose,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle, headTop,
} = K;

const S = { x: 1000, y: 960, s: 1.15 };
const sam = (t: number, x = S.x, y = S.y, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(x, y, S.s, { look: -0.2, ...extra }),
  ...faceAt(t, expr),
});

/** Basketball. */
const Ball: React.FC<{ x: number; y: number; s?: number; spin?: number }> = ({ x, y, s = 1, spin = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${spin})`}>
    <circle r={34} fill="#E07A3A" stroke={INK} strokeWidth={5} />
    <path d="M -34 0 L 34 0 M 0 -34 L 0 34" stroke={INK} strokeWidth={4} />
    <path d="M -24 -24 Q 0 -40 24 -24 M -24 24 Q 0 40 24 24" stroke={INK} strokeWidth={4} fill="none" />
  </g>
);

/** Gym hoop — pole + backboard + rim, right side. */
const Hoop: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-14} y={-420} width={28} height={420} fill="#5A6280" stroke={INK} strokeWidth={5} />
    <rect x={-20} y={-560} width={180} height={120} rx={8} fill="#E8E4D8" stroke={INK} strokeWidth={6} />
    <rect x={-8} y={-530} width={80} height={60} fill="none" stroke="#B4543F" strokeWidth={6} />
    <ellipse cx={120} cy={-440} rx={52} ry={14} fill="none" stroke="#E07A3A" strokeWidth={8} />
    <path d="M 70 -440 L 80 -400 M 170 -440 L 160 -400 M 90 -400 L 150 -400" stroke="#C9A04A" strokeWidth={4} fill="none" />
    <rect x={120} y={-470} width={14} height={34} fill="#8A93AE" stroke={INK} strokeWidth={3} />
  </g>
);

// ---------- P1S1-equiv P2S1: "My older brother, Sam," (14–54 f) ----------
// Title card: "MY OLDER BROTHER, SAM" over gym wide; Sam stretches.
export const P2S1: React.FC<ShotProps> = ({ t, len }) => {
  const p = sam(t, S.x, S.y, { look: 0.2 }, [[0, 'neutral'], [len, 'smug']]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 980]]), kf(t, [[0, 620], [len, 590]]), kf(t, [[0, 0.95], [len, 0.95]]))}>
      <Gym t={t} id="ep201" />
      <Hoop x={1600} y={980} s={0.9} />
      <Hero look={SAM} pose={p} rimId="rimR" />
      <K.TitleCard t={t} lines={['MY OLDER BROTHER,', 'SAM']} y={150} size={76} accent="SAM" accentT={20} />
      <Dust t={t} seed={91} x0={500} y0={480} w={900} h={450} n={18} o={0.4} />
    </g>
  );
};

// ---------- P2S2: "is the captain of the eighth grade basketball team." (8–86 f) ----------
// Sam raises fist; "C" armband; teammates' silhouettes.
export const P2S2: React.FC<ShotProps> = ({ t, len }) => {
  const p = sam(t, S.x, S.y, { armR: { a: -120, b: -20 }, headTilt: -4 }, [[0, 'neutral'], [40, 'happy'], [len, 'smug']]);
  return (
    <g transform={camT(kf(t, [[0, 980], [len, 950]]), kf(t, [[0, 600], [len, 570]]), kf(t, [[0, 1.225], [len, 1.225]]))}>
      <Gym t={t + 50} id="ep202" />
      <Hoop x={1620} y={980} s={0.85} />
      {/* teammate silhouettes */}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${560 + i * 120} ${980}) scale(0.8)`} opacity={0.85}>
          <line x1={0} y1={0} x2={0} y2={-220} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <circle cx={0} cy={-250} r={28} fill="#8FD3FF" stroke={INK} strokeWidth={4} />
          <line x1={-16} y1={-190} x2={-50} y2={-120} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <line x1={16} y1={-190} x2={50} y2={-120} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}
      <Hero look={SAM} pose={p} rimId="rimR" />
      {/* captain "C" armband */}
      <g transform={`translate(${S.x - 40 * S.s} ${S.y - 120 * S.s}) rotate(-20)`}>
        <rect x={-18} y={-10} width={60} height={26} rx={8} fill="#F2B95C" stroke={INK} strokeWidth={3.5} />
        <text x={12} y={9} textAnchor="middle" fontSize={18} fill={INK} fontWeight={700}>C</text>
      </g>
      <FloatLabel x={960} y={270} t={t - 30} text="TEAM CAPTAIN" color="#F2B95C" size={52} />
      <Sparkles t={t} />
    </g>
  );
};

const Sparkles: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {[0, 1, 2].map((i) => <K.Twinkle key={i} x={760 + i * 140} y={420 + (i % 2) * 90} t={t - i * 14} s={0.7} />)}
  </g>
);

// ---------- P2S3: "Two months ago, he sprained his wrist badly during a practice game," (22–147 f) ----------
// Flashback inset: Sam lands awkwardly, wrist bends wrong way; "TW0 MONTHS AGO" tag.
export const P2S3: React.FC<ShotProps> = ({ t, len }) => {
  const hurtK = easeOut(clamp((t - 90) / 30));
  const p = poseAt(t, [
    { f: 0, p: sam(0, S.x, S.y, { look: 0.3, armR: { a: -40, b: -60 } }, [[0, 'neutral']]) },
    { f: 100, p: { look: -0.2, headTilt: 12, armR: { a: -70, b: -90 }, y: S.y - 10 } },
    { f: len, p: { look: -0.3, headTilt: 14, armR: { a: -75, b: -95 } } },
  ]);
  const pp = { ...p, ...faceAt(t, [[0, 'neutral'], [95, 'shock'], [len, 'worried']]) };
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 960]]), kf(t, [[0, 590], [len, 580]]), kf(t, [[0, 1.3], [len, 1.3]]))}>
      <Gym t={t + 100} id="ep203" />
      <Hero look={SAM} pose={pp} rimId="rimR" />
      {/* impact starburst at wrist */}
      {hurtK > 0 && hurtK < 1 ? (
        <g transform={`translate(${S.x - 60 * S.s} ${S.y - 160 * S.s}) scale(${hurtK})`} opacity={1 - hurtK * 0.4}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <line key={i} x1={Math.cos(a) * 30} y1={Math.sin(a) * 30} x2={Math.cos(a) * 55} y2={Math.sin(a) * 55} stroke="#FFE9A0" strokeWidth={6} strokeLinecap="round" />;
          })}
        </g>
      ) : null}
      {/* ball bouncing away */}
      <Ball x={kf(t, [[0, 1400], [len, 1750]])} y={kf(t, [[0, 900], [60, 700], [len, 1010]])} s={0.9} spin={t * 0.4} />
      <Tag x={960} y={300} t={t - 40} text="2 MONTHS AGO" w={240} />
      <FloatLabel x={960} y={360} t={t - 90} text="SPRAINED WRIST" color="#FF9E7A" size={48} />
    </g>
  );
};

// ---------- P2S4: "right before the regional qualifiers." (5–74 f) ----------
// Calendar page flips: "REGIONALS — FRIDAY"; Sam's silhouette in jersey.
export const P2S4: React.FC<ShotProps> = ({ t, len }) => {
  const flip = easeInOut(clamp((t - 30) / 30));
  return (
    <g transform={camT(960, 580, kf(t, [[0, 1.1], [len, 1.1]]))}>
      <Gym t={t + 200} id="ep204" />
      {/* calendar card */}
      <g transform={`translate(960 ${500 + Math.sin(t * 0.08) * 5})`}>
        <rect x={-220} y={-140} width={440} height={280} rx={16} fill="#F4EEE0" stroke={INK} strokeWidth={6} />
        <rect x={-220} y={-140} width={440} height={70} rx={16} fill="#B4543F" />
        <text x={0} y={-88} textAnchor="middle" fontSize={40} fill="#F6EFDF" fontWeight={700} fontFamily="'Segoe Print',cursive">REGIONALS</text>
        <text x={0} y={90} textAnchor="middle" fontSize={60} fill={INK} fontWeight={700} fontFamily="'Segoe Print',cursive">FRIDAY</text>
        {/* tear line */}
        <line x1={0} y1={-70} x2={0} y2={140} stroke="#C9BFA8" strokeWidth={3} strokeDasharray="10 8" />
      </g>
      {/* Sam tiny in corner */}
      <Hero look={SAM} pose={sam(t, 300, 1010, { look: 0.8 }, [[0, 'worried']])} rimId="rimR" />
      <FloatLabel x={960} y={240} t={t - 20} text="RIGHT BEFORE QUALIFIERS" color="#F6EFDF" size={44} />
    </g>
  );
};

// ---------- P2S5: "He didn't tell Coach Rivera." (22–67 f) ----------
// Coach figure; Sam turns away; a speech bubble crossed out.
export const P2S5: React.FC<ShotProps> = ({ t, len }) => {
  const coach = { ...idle(1250, 950, 1.0, { look: -0.5, armR: { a: -30, b: -40 } }), ...faceAt(t, [[0, 'neutral'], [30, 'happy']]) };
  const p = sam(t, 800, 960, { look: 0.5, yaw: 0.3, headTilt: 8 }, [[0, 'worried'], [40, 'worried']]);
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 1030]]), kf(t, [[0, 610], [len, 580]]), kf(t, [[0, 1.175], [len, 1.175]]))}>
      <Gym t={t + 300} id="ep205" />
      <Hero look={COACH} pose={coach} rimId="rimR" />
      <Hero look={SAM} pose={p} rimId="rimL" />
      {/* crossed-out speech bubble */}
      <g transform="translate(1050 560)" opacity={clamp((t - 20) / 15) * 0.8}>
        <rect x={-110} y={-44} width={220} height={80} rx={24} fill="#F6EFDF" stroke={INK} strokeWidth={5} />
        <path d="M -20 36 L -34 64 L 8 38 Z" fill="#F6EFDF" stroke={INK} strokeWidth={5} />
        <text x={0} y={12} textAnchor="middle" fontSize={30} fill={INK} fontWeight={700} fontFamily="'Segoe Print',cursive">my wrist…</text>
        <line x1={-90} y1={-24} x2={90} y2={24} stroke="#B4543F" strokeWidth={8} strokeLinecap="round" />
      </g>
      <FloatLabel x={960} y={280} t={t - 40} text="DIDN'T TELL COACH" color="#FF9E7A" size={48} />
    </g>
  );
};

// ---------- P2S6: "He didn't even tell our parents," (19–60 f) ----------
// House silhouette; two parent silhouettes; Sam's figure small inside.
export const P2S6: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 600, kf(t, [[0, 1.025], [len, 1.025]]))}>
      {/* night house */}
      <rect x={560} y={420} width={800} height={420} fill="#2A2450" stroke={INK} strokeWidth={6} />
      <polygon points="520,420 960,280 1400,420" fill="#3A3468" stroke={INK} strokeWidth={6} />
      {/* lit windows */}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={640 + i * 240} y={500} width={120} height={140} fill={i === 1 ? '#F2B95C' : '#221D3C'} stroke={INK} strokeWidth={5} opacity={i === 1 ? 0.9 : 0.8} />
      ))}
      {/* parents silhouettes in window */}
      <g transform="translate(960 640)" opacity={0.9}>
        <circle cx={-30} cy={-30} r={22} fill={INK} />
        <path d="M -58 60 Q -50 0 -30 0 Q -10 0 -2 60 Z" fill={INK} />
        <circle cx={34} cy={-24} r={18} fill={INK} />
        <path d="M 16 60 Q 22 0 34 0 Q 50 0 56 60 Z" fill={INK} />
      </g>
      {/* Sam small on porch */}
      <Hero look={SAM} pose={sam(t, 960, 1060, { look: -0.4 }, [[0, 'worried']])} rimId="rimR" />
      <FloatLabel x={960} y={240} t={t - 30} text="DIDN'T TELL MOM & DAD" color="#F6EFDF" size={50} />
      <K.Stars seed={9} x0={500} y0={-300} w={1000} h={300} t={t} n={24} o={0.6} />
    </g>
  );
};

// ---------- P2S7: "because the team was already short a guard and Sam swore his wrist would heal by tip-off." (5–196 f) ----------
// Team huddle; Sam's arm in sling-ish; countdown calendar to tip-off.
export const P2S7: React.FC<ShotProps> = ({ t, len }) => {
  const p = sam(t, 1000, 980, { armR: { a: -90, b: -30 }, headTilt: 6 }, [[0, 'worried'], [120, 'worried']]);
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 1000]]), kf(t, [[0, 600], [len, 570]]), kf(t, [[0, 1.15], [len, 1.15]]))}>
      <Gym t={t + 400} id="ep207" />
      <Hoop x={1650} y={980} s={0.8} />
      {/* huddle of teammates */}
      {[0, 1, 2, 3].map((i) => {
        const a = -0.6 + i * 0.4;
        return <Hero key={i} look={K.LEO} pose={idle(1000 + Math.sin(a) * 260, 1010 - Math.abs(Math.cos(a)) * 40, 0.8, { look: -0.5 + i * 0.3 })} rimId="rimL" />;
      })}
      <Hero look={SAM} pose={p} rimId="rimR" />
      {/* swearing gesture — fist */}
      <g transform={`translate(${S.x + 50 * S.s} ${S.y - 190 * S.s})`} opacity={clamp((t - 60) / 20)}>
        <circle r={22} fill="#E8B48A" stroke={INK} strokeWidth={4} />
      </g>
      <Tag x={960} y={330} t={t - 100} text="SHORT A GUARD" w={260} />
      <FloatLabel x={960} y={390} t={t - 40} text="“HE'LL HEAL BY TIP-OFF”" color="#F2B95C" size={40} />
    </g>
  );
};

// ---------- P2S8: "It didn't. On Tuesday afternoon," (26–106 f) ----------
// Split: crossed "heal" text; scoreboard TUESDAY 4:47.
export const P2S8: React.FC<ShotProps> = ({ t, len }) => {
  const crossK = easeInOut(clamp((t - 26) / 30));
  return (
    <g transform={camT(960, 580, kf(t, [[0, 1.1], [len, 1.1]]))}>
      <Gym t={t + 500} id="ep208" />
      {/* scoreboard */}
      <g transform="translate(960 430)">
        <rect x={-260} y={-70} width={520} height={140} rx={12} fill={INK} stroke="#8A93AE" strokeWidth={5} />
        <text x={-140} y={-18} textAnchor="middle" fontSize={44} fill="#8FD3FF" fontWeight={700} fontFamily="monospace">EAGLES</text>
        <text x={140} y={-18} textAnchor="middle" fontSize={44} fill="#F2B95C" fontWeight={700} fontFamily="monospace">WILDCATS</text>
        <text x={0} y={42} textAnchor="middle" fontSize={36} fill="#F6EFDF" fontFamily="monospace">TUE · FINAL MINUTE</text>
      </g>
      {/* "heal by tip-off" gets crossed out */}
      <g transform="translate(960 640)" opacity={0.4 + crossK * 0.6}>
        <text x={0} y={0} textAnchor="middle" fontSize={56} fill="#F6EFDF" fontWeight={700} fontFamily="'Segoe Print',cursive">heal by tip-off</text>
        {crossK > 0.3 ? <line x1={-320} y1={-20} x2={320} y2={20} stroke="#B4543F" strokeWidth={9} strokeLinecap="round" opacity={clamp((crossK - 0.3) / 0.3)} /> : null}
      </g>
      {/* Sam tiny under scoreboard */}
      <Hero look={SAM} pose={sam(t, 960, 1060, { look: 0.2 }, [[0, 'tired']])} rimId="rimR" />
    </g>
  );
};

// ---------- P2S9: "during the final minute of the semifinal, Sam went up for a rebound," (7–113 f) ----------
// Sam jumps for rebound; ball arcs; defenders.
export const P2S9: React.FC<ShotProps> = ({ t, len }) => {
  const jumpK = Math.sin(clamp((t - 30) / 70) * Math.PI);
  const p = sam(t, S.x, S.y - jumpK * 160, { look: -0.4, armL: { a: -140, b: -30 }, armR: { a: -140, b: -30 } }, [[0, 'neutral'], [80, 'shock']]);
  const bx = kf(t, [[0, 1500], [60, 1200], [len, 900]]);
  const by = kf(t, [[0, 700], [60, 500], [len, 700]]);
  return (
    <g transform={camT(kf(t, [[0, 980], [len, 930]]), kf(t, [[0, 590], [len, 560]]), kf(t, [[0, 1.2], [len, 1.2]]))}>
      <Gym t={t + 600} id="ep209" />
      <Hoop x={1650} y={980} s={0.8} />
      {/* defenders */}
      {[0, 1].map((i) => (
        <Hero key={i} look={K.LEO} pose={idle(1250 + i * 140, 990, 1.0, { look: -0.6, yaw: i ? -0.3 : 0.3 })} rimId="rimL" />
      ))}
      <Hero look={SAM} pose={p} rimId="rimR" />
      <Ball x={bx} y={by} s={1} spin={t * 0.5} />
      {jumpK > 0.7 ? <Glow x={S.x} y={S.y - 200} r={70} o={0.3} kind="warm" /> : null}
      <FloatLabel x={960} y={260} t={t - 40} text="THE REBOUND" color="#F6EFDF" size={50} />
      <Tag x={960} y={330} t={t - 10} text="FINAL MINUTE" w={240} />
    </g>
  );
};

// ---------- P2S10: "came down hard on his right hand, and heard a sickening little pop." (7–160 f) ----------
// Impact frame: Sam lands, hand slaps floor, POP starburst + shake + sound lines.
export const P2S10: React.FC<ShotProps> = ({ t, len }) => {
  const landK = clamp((t - 50) / 12);
  const shakeX = t > 55 && t < 85 ? Math.sin((t - 55) * 2.2) * 9 * (1 - (t - 55) / 30) : 0;
  const p = poseAt(t, [
    { f: 0, p: sam(0, S.x, S.y, { look: -0.3, armR: { a: -150, b: -20 }, y: S.y - 120 }, [[0, 'neutral']]) },
    { f: 55, p: { y: S.y - 20, headTilt: 10, armR: { a: -170, b: -10 } } },
    { f: len, p: { y: S.y, headTilt: 14, look: -0.4, armR: { a: -160, b: -15 } } },
  ]);
  const pp = { ...p, ...faceAt(t, [[0, 'neutral'], [55, 'shock'], [90, 'worried']]) };
  return (
    <g transform={camT(kf(t, [[0, 980], [len, 960]]), kf(t, [[0, 600], [len, 575]]), kf(t, [[0, 1.375], [len, 1.375]]))}>
      <Gym t={t + 700} id="ep210" />
      <Hero look={SAM} pose={pp} rimId="rimR" />
      {/* the POP */}
      {t > 55 && t < 90 ? (
        <g transform={`translate(${S.x - 70 * S.s} ${S.y - 60 * S.s}) scale(${0.5 + clamp((t - 55) / 10)})`}>
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2 + 0.3;
            return <line key={i} x1={Math.cos(a) * 24} y1={Math.sin(a) * 24} x2={Math.cos(a) * 60} y2={Math.sin(a) * 60} stroke={i % 2 ? '#FF6A5A' : '#FFE9A0'} strokeWidth={7} strokeLinecap="round" />;
          })}
          <circle r={18} fill="#FFF6D8" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      {/* sound words */}
      {t > 60 && t < 120 ? (
        <text x={960} y={420} textAnchor="middle" fontSize={64} fill="#FF6A5A" fontWeight={700} fontFamily="'Segoe Print',cursive" opacity={clamp((t - 60) / 8) * clamp((120 - t) / 10)}>POP!</text>
      ) : null}
      <FloatLabel x={960} y={300} t={t - 80} text="SICKENING LITTLE POP" color="#FF6A5A" size={44} />
      {/* ball rolling away */}
      <Ball x={kf(t, [[0, 1100], [len, 1650]])} y={985} s={0.9} spin={t * 0.6} />
    </g>
  );
};

// ---------- P2S11: "He finished the game with his jaw clenched so tight his teeth squeaked," (31–153 f) ----------
// Close on Sam's clenched jaw; cheek bulges; "squeak" lines; he keeps playing blurred.
export const P2S11: React.FC<ShotProps> = ({ t, len }) => {
  const p = poseAt(t, [
    { f: 0, p: sam(0, 1000, 960, { look: -0.2, headTilt: 8, armR: { a: -160, b: -15 } }, [[0, 'worried']]) },
    { f: len, p: { headTilt: 10, look: -0.1 } },
  ]);
  const pp = { ...p, ...faceAt(t, [[0, 'worried'], [80, 'shock'], [len, 'tired']]) };
  return (
    <g transform={camT(kf(t, [[0, 940], [len, 960]]), kf(t, [[0, 700], [len, 720]]), kf(t, [[0, 2.75], [len, 2.75]]))}>
      <Gym t={t + 800} id="ep211" />
      <Hero look={SAM} pose={{ ...pp, scale: S.s * 1.6, x: 940, y: 960 + 80 }} rimId="rimR" />
      {/* clenched jaw lines */}
      <g stroke="#8A6A4A" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8}>
        <path d={`M ${1000 - 140} ${960 - 190} q 20 14 44 8`} />
        <path d={`M ${1000 + 60} ${960 - 185} q -16 16 -40 12`} />
      </g>
      {/* squeak lines */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${1000 + 120 + i * 20} ${700 - i * 16} q 14 -12 26 0`} fill="none" stroke="#FFE9A0" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      ))}
      <FloatLabel x={960} y={230} t={t - 60} text="TEETH SQUEAKED" color="#FFE9A0" size={44} />
      <Ball x={kf(t, [[0, 700], [len, 1300]])} y={kf(t, [[0, 900], [len, 780]])} s={0.7} spin={t * 0.4} />
    </g>
  );
};

// ---------- P2S12: "and then spent the whole bus ride home staring out the window with his right hand tucked inside his varsity jacket." (1–174 f) ----------
// Bus interior: window streaks, Sam slumped, right arm disappearing into jacket.
export const P2S12: React.FC<ShotProps> = ({ t, len }) => {
  const p = sam(t, 800, 900, { look: 0.6, headTilt: 10, yaw: 0.25, armR: { a: 30, b: 60 } }, [[0, 'tired'], [100, 'worried']]);
  return (
    <g transform={camT(kf(t, [[0, 800], [len, 860]]), kf(t, [[0, 600], [len, 570]]), kf(t, [[0, 1.1], [len, 1.1]]))}>
      {/* bus interior */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#1E1834" />
      <rect x={0} y={300} width={1920} height={60} fill="#2A2450" />
      <rect x={0} y={880} width={1920} height={200} fill="#241F42" />
      {/* windows with passing night streaks */}
      {[0, 1, 2].map((i) => {
        const wx = 150 + i * 560;
        return (
          <g key={i}>
            <rect x={wx} y={380} width={420} height={260} rx={18} fill="#0F1526" stroke={INK} strokeWidth={6} />
            {Array.from({ length: 5 }, (_, j) => {
              const sx = wx + ((t * (14 + j * 4) + j * 160) % 460);
              return <line key={j} x1={sx} y1={400} x2={sx - 60} y2={620} stroke="#3A5A8A" strokeWidth={5} opacity={0.5} />;
            })}
            {/* passing lights */}
            <circle cx={wx + ((t * 9 + i * 200) % 420)} cy={430} r={10} fill="#FFE9A0" opacity={0.8} />
          </g>
        );
      })}
      {/* seat rows */}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${300 + i * 500} ${900})`}>
          <rect x={-90} y={-60} width={260} height={50} rx={10} fill="#3A3468" stroke={INK} strokeWidth={4} />
          <rect x={-90} y={-140} width={260} height={70} rx={10} fill="#443D70" stroke={INK} strokeWidth={4} />
        </g>
      ))}
      <Hero look={SAM} pose={p} rimId="rimR" />
      {/* hand buried in jacket — dark lump at his right side */}
      <g transform={`translate(${S.x - 60 * S.s} ${S.y - 130 * S.s})`}>
        <ellipse rx={34} ry={22} fill="#2A2450" stroke={INK} strokeWidth={4} />
        <path d="M -10 -6 q 10 10 22 0" stroke="#4A4480" strokeWidth={4} fill="none" />
      </g>
      <FloatLabel x={960} y={260} t={t - 60} text="BUS RIDE HOME" color="#BFE6FF" size={50} />
      <FloatLabel x={960} y={330} t={t - 30} text="HAND IN JACKET" color="#8A93AE" size={40} />
    </g>
  );
};

export const p2c1Shots: ShotMap = {
  P2S1, P2S2, P2S3, P2S4, P2S5, P2S6, P2S7, P2S8, P2S9, P2S10, P2S11, P2S12,
};
