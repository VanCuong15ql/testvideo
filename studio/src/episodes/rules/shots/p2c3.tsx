import React from 'react';
import {
  ShotMap, ShotProps, Pose,
  camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, settle, spring, rnd,
  poseAt, faceAt, Hero, Glow, Tag, idle,
} from './common';
import {
  MINH, TUNG, CHI, INK, PAPER,
  Cls, CLS_CHI, CLS_TUNG, CLS_MINH,
  RestTimer,
} from './common';

// Scene p2c3 — page 2 tail: the 5-minute bathroom rule (red countdown over the door, nobody
// dares enter), then the worst rule of all lands on Chi: every time her eyelids droop,
// "no dozing in class" jerks her upright like a roly-poly. P2S18–P2S25.
//
// DESIGN NOTE
// Sets: P2S18–20 = custom "BathHall" corridor (dusk wall + floor, WC door, RestTimer HUD,
//       queue of BgKid stick figures). P2S21–25 = Cls classroom, tight on Chi's desk.
// Depth: props/set → heroes → desk foreground → particles (zzz, sweat, zap) → ClsForeground.
// Blocking: Chi at CLS_CHI (front-centre); her desk drawn AFTER her so it occludes lap/legs —
//           slump reads as face-down on the desktop. Tùng/Minh at their CLS spots for cutaways.
// Chi slump model: `d` 0=upright..1=face-down drives pose.y sink (+46), tilt (+38), headTilt,
//           arms reaching onto the desk; `snapT` = frames since last rule-jolt → settle() wobble
//           + squash pop + sweat burst + zap flicker from the rule board.
// Keyframe budget: every shot ≥3 movers — Chi droop/snap cycle, timer digits, BgKid fidgets,
//           camera drift, zzz/sweat/zap particles, rule-board pulse.

// ---------- shared bits ----------

const CHI_POS = CLS_CHI;

/** Chi's pose for a given slump amount d (0..1) plus post-snap wobble. */
const chiPose = (t: number, d: number, snapT: number, expr: 'tired' | 'worried' | 'dizzy' | 'neutral' | 'shock' = 'tired'): Pose => {
  const wob = snapT >= 0 ? settle(snapT, 9, 2.4, 9) : 0;      // roly-poly rock after the jolt
  const wobH = snapT >= 0 ? settle(snapT, 6, 3.0, 8) : 0;
  const sq = snapT >= 0 && snapT < 5 ? 0.13 * (1 - snapT / 5) : 0;
  const breathe = Math.sin(t * 0.11) * 1.4 * d;               // exhausted breathing
  const p = idle(
    CHI_POS.x - d * 52,                                       // drifts toward the desk centre
    CHI_POS.y + d * 46 + breathe * 0.4,
    CHI_POS.s,
    {
      tilt: d * 38 + wob,
      headTilt: d * 15 + wobH,
      yaw: 0.12,
      look: -0.42,
      armL: { a: lerp(10, 94, d), b: lerp(-8, -16, d) },      // arms flop forward onto the desk
      armR: { a: lerp(10, 100, d), b: lerp(-8, -20, d) },
      legL: { a: lerp(-6, -26, d), b: lerp(3, 30, d) },
      legR: { a: lerp(6, 24, d), b: lerp(-3, -32, d) },
      squash: sq,
      blink: t % 160 < 3 ? 1 : 0,
    },
  );
  return { ...p, expr };
};

/** Approx head anchor (world) for particles — matches the slump math above. */
const chiHead = (d: number, t: number, snapT: number) => {
  const wob = snapT >= 0 ? settle(snapT, 9, 2.4, 9) : 0;
  const tilt = (d * 38 + wob) * (Math.PI / 180);
  const x = CHI_POS.x - d * 52 + Math.sin(tilt) * 176 * CHI_POS.s;
  const y = CHI_POS.y + d * 46 + Math.sin(t * 0.11) * 0.6 * d - Math.cos(tilt) * 176 * CHI_POS.s;
  return { x, y };
};

/** Chi's desk, drawn after her so it occludes the lap — top surface ~y748. */
const ChiDesk: React.FC = () => (
  <g>
    {/* top slab */}
    <rect x={948} y={740} width={272} height={16} rx={5} fill="#8A6452" stroke={INK} strokeWidth={4} />
    <rect x={948} y={740} width={272} height={4} rx={2} fill="#A87E5E" />
    {/* front face */}
    <rect x={956} y={756} width={256} height={92} fill="#4A3430" stroke={INK} strokeWidth={4} />
    <rect x={956} y={756} width={256} height={10} fill="#5B4038" />
    {/* legs */}
    <rect x={972} y={848} width={16} height={92} fill="#3A2826" stroke={INK} strokeWidth={3} />
    <rect x={1192} y={848} width={16} height={92} fill="#3A2826" stroke={INK} strokeWidth={3} />
    {/* a notebook + pencil on the desktop */}
    <rect x={1000} y={726} width={72} height={14} rx={3} fill="#3E5A8C" stroke={INK} strokeWidth={3} transform="rotate(-4 1036 733)" />
    <rect x={1150} y={728} width={56} height={12} rx={3} fill="#F4EEE0" stroke={INK} strokeWidth={3} transform="rotate(3 1178 734)" />
  </g>
);

/** Floating z's while she's out cold. */
const Zzz: React.FC<{ x: number; y: number; t: number; o?: number }> = ({ x, y, t, o = 1 }) =>
  [0, 1, 2].map((i) => {
    const p = ((t * 0.45 + i * 24) % 72) / 72;
    return (
      <text key={i} x={x + i * 22 - p * 14} y={y - p * 90} fontFamily="monospace" fontWeight={700}
        fontSize={26 + i * 10 + p * 12} fill="#CFC4E8" opacity={o * Math.sin(p * Math.PI) * 0.85}>
        z
      </text>
    );
  });

/** Sweat drops flung off her face at a snap. snapT = frames since snap (-1 = none). */
const Sweat: React.FC<{ t: number; snapT: number; d: number }> = ({ t, snapT, d }) => {
  if (snapT < 0 || snapT > 40) return null;
  const h = chiHead(d, t, snapT);
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const age = snapT - i * 3;
        if (age < 0 || age > 34) return null;
        const x = h.x - 30 + i * 20 + age * 1.1;
        const y = h.y + 10 - age * 2.4 + age * age * 0.05;
        return <circle key={i} cx={x} cy={y} r={Math.max(2, 5.5 - age * 0.1)} fill="#BFE6FF" stroke={INK} strokeWidth={2.5} opacity={clamp(1 - age / 34)} />;
      })}
    </g>
  );
};

/** Jagged rule-zap arc from the chalk rule down to Chi's head. */
const Zap: React.FC<{ t: number; snapT: number; x0: number; y0: number; x1: number; y1: number; o?: number }> = ({ t, snapT, x0, y0, x1, y1, o = 1 }) => {
  if (snapT < 0 || snapT > 16) return null;
  const flick = snapT < 10 ? (Math.sin(t * 2.1 + snapT) > -0.35 ? 0.9 : 0.25) : clamp(1 - (snapT - 10) / 6);
  const mx = (x0 + x1) / 2 + (rnd(7, Math.floor(t / 2)) - 0.5) * 90;
  const my = (y0 + y1) / 2 + (rnd(13, Math.floor(t / 2)) - 0.5) * 70;
  return (
    <g opacity={flick * o}>
      <path d={`M ${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}`} fill="none" stroke="#8FD3FF" strokeWidth={7} strokeLinecap="round" />
      <path d={`M ${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}`} fill="none" stroke="#EAF6FF" strokeWidth={2.5} strokeLinecap="round" />
      <Glow x={x1} y={y1} r={120} kind="cool" o={0.3 * flick} />
    </g>
  );
};

/** The rule made literal on the board: "KHÔNG NGỦ GẬT / TRONG GIỜ HỌC" in warning red. */
const NoSleepRule: React.FC<{ on: number; t: number; pulse?: number }> = ({ on, t, pulse = 1 }) => {
  if (on <= 0) return null;
  const s = backOut(clamp(on));
  const glow = 0.5 + 0.5 * Math.sin(t * 0.3) * pulse;
  return (
    <g transform={`translate(740 372) scale(${s})`} opacity={clamp(on * 1.6)}>
      <rect x={-296} y={-128} width={592} height={216} rx={10} fill="#2A1420" opacity={0.55 + glow * 0.3} />
      <text x={0} y={-34} textAnchor="middle" fontFamily="'Segoe Print','Comic Sans MS',cursive" fontSize={58} fontWeight={700} fill="#FF8A7A" stroke={INK} strokeWidth={3} paintOrder="stroke">
        KHÔNG NGỦ GẬT
      </text>
      <text x={0} y={52} textAnchor="middle" fontFamily="'Segoe Print','Comic Sans MS',cursive" fontSize={58} fontWeight={700} fill="#FF8A7A" stroke={INK} strokeWidth={3} paintOrder="stroke">
        TRONG GIỜ HỌC
      </text>
      <Glow x={0} y={0} r={330} kind="red" o={0.16 + glow * 0.14 * pulse} />
    </g>
  );
};

// ---------- bathroom corridor (P2S18–20) ----------

const BATH = {
  doorX: 1230,
  doorY: 330,
  kid1: { x: 1080, y: 812, s: 0.95 },
  kid2: { x: 930, y: 826, s: 0.9 },
  kid3: { x: 800, y: 838, s: 0.85 },
};

/** Dusk-lit corridor wall + floor shared by the three bathroom shots. */
const BathHall: React.FC<{ t: number }> = ({ t }) => {
  const flick = 1 + Math.sin(t * 0.13) * 0.03;
  return (
    <g>
      {/* wall + floor */}
      <rect x={0} y={0} width={1920} height={780} fill="#2C2450" />
      <WallBands />
      <rect x={0} y={780} width={1920} height={300} fill="#221C3C" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={0} y1={860 + i * 62} x2={1920} y2={860 + i * 62} stroke="#171327" strokeWidth={3} opacity={0.55} />
      ))}
      {/* ceiling light */}
      <line x1={700} y1={0} x2={700} y2={60} stroke="#171327" strokeWidth={5} />
      <ellipse cx={700} cy={76} rx={90} ry={20} fill="#FFE9B0" opacity={0.75 * flick} />
      <Glow x={700} y={130} r={380} o={0.16 * flick} />
      {/* corridor sign */}
      <g transform="translate(560 210)">
        <rect x={-190} y={-34} width={380} height={68} rx={10} fill="#1E1834" stroke="#4A4480" strokeWidth={4} />
        <text x={0} y={12} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={38} fontWeight={700} fill="#8FD3FF">NHÀ VỆ SINH →</text>
      </g>
      {/* the WC door */}
      <g>
        <rect x={1150} y={290} width={170} height={500} fill="#141126" stroke={INK} strokeWidth={6} />
        <rect x={1170} y={330} width={130} height={440} rx={6} fill="#4A4290" stroke={INK} strokeWidth={5} />
        {/* frosted glass */}
        <rect x={1196} y={360} width={78} height={120} rx={6} fill="#8FD3FF" opacity={0.4} stroke={INK} strokeWidth={4} />
        <line x1={1196} y1={420} x2={1274} y2={420} stroke={INK} strokeWidth={3} opacity={0.5} />
        {/* WC plate */}
        <rect x={1198} y={520} width={74} height={44} rx={8} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
        <text x={1235} y={552} textAnchor="middle" fontFamily="monospace" fontSize={26} fontWeight={700} fill={INK}>WC</text>
        {/* handle */}
        <rect x={1158} y={600} width={14} height={60} rx={6} fill="#8A93AE" stroke={INK} strokeWidth={3} />
        {/* wet-floor style warning strip */}
        <rect x={1170} y={796} width={130} height={16} fill="#F2B95C" opacity={0.85} />
      </g>
      {/* queue rope stanchions */}
      <g>
        {[960, 1080, 1200].map((x, i) => (
          <g key={i}>
            <ellipse cx={x} cy={812} rx={16} ry={6} fill="#171327" opacity={0.4} />
            <rect x={x - 5} y={700} width={10} height={112} fill="#8A93AE" stroke={INK} strokeWidth={3} />
            <circle cx={x} cy={694} r={13} fill="#D9534F" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        {[0, 1].map((i) => {
          const x0 = 960 + i * 120;
          const sag = Math.sin(t * 0.1 + i) * 4;
          return <path key={i} d={`M ${x0} 700 Q ${(x0 + 120) / 2} ${740 + sag} ${x0 + 120} 700`} fill="none" stroke="#B0463A" strokeWidth={7} strokeLinecap="round" />;
        })}
      </g>
    </g>
  );
};

const WallBands: React.FC = () => (
  <g opacity={0.5}>
    <rect x={0} y={300} width={1920} height={10} fill="#221C3C" />
    <rect x={0} y={560} width={1920} height={8} fill="#221C3C" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={140 + i * 320} y={140} width={180} height={110} rx={8} fill="#241F42" stroke="#1A1626" strokeWidth={4} opacity={0.7} />
    ))}
  </g>
);

/** Simple dusk stick-figure kid for the bathroom queue — feet at (x,y). */
const BgKid: React.FC<{ x: number; y: number; s: number; seed: number; t: number; worry?: number; step?: number }> = ({ x, y, s, seed, t, worry = 0, step = 0 }) => {
  const hairC = ['#2A1C18', '#3A2420', '#1E1418', '#5A3A28', '#C9925A'][seed % 5];
  const topC = ['#6A8A9A', '#9A6A5A', '#7A7A4A', '#6A5A8A', '#4A6A5A'][seed % 5];
  const bob = Math.sin(t * 0.16 + seed * 2) * 2.5;
  const stepSwing = Math.sin(t * 0.22 + seed) * 6 * step;
  const sway = Math.sin(t * 0.1 + seed) * 2 * worry;
  return (
    <g transform={`translate(${x + sway} ${y + bob}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={34} ry={8} fill="#0D0A14" opacity={0.4} />
      {/* legs */}
      <line x1={-9} y1={-74} x2={-13 + stepSwing} y2={0} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <line x1={9} y1={-74} x2={13 - stepSwing} y2={0} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      {/* torso */}
      <line x1={0} y1={-74} x2={0} y2={-142} stroke={topC} strokeWidth={17} strokeLinecap="round" />
      {/* arms */}
      <line x1={-8} y1={-132} x2={-22 - worry * 8} y2={-96 + worry * 14} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <line x1={8} y1={-132} x2={24 + worry * 6} y2={-100} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      {/* head */}
      <circle cx={0} cy={-168} r={25} fill="#EAC9A6" stroke={INK} strokeWidth={4} />
      <path d={`M -25 -176 Q -24 -196 0 -196 Q 24 -196 25 -176 Q 12 -186 0 -184 Q -12 -186 -25 -176 Z`} fill={hairC} />
      {/* worried brows */}
      <line x1={-11} y1={-166} x2={-4} y2={-162} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
      <line x1={11} y1={-166} x2={4} y2={-162} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
};

// P2S18 — "Còn quy tắc không đi vệ sinh quá 5 phút," — the red timer looms over the WC door;
// first kid already hovering, foot tapping, nobody going in.
export const P2S18: React.FC<ShotProps> = ({ t, len }) => {
  const secs = 300 - t * 1.4;
  const tap = Math.sin(t * 0.9) > 0.4 ? 1 : 0;
  return (
    <g transform={camT(kf(t, [[0, 1090], [len, 1060]]), kf(t, [[0, 610], [len, 585]]), kf(t, [[0, 1.18], [len, 1.32]]))}>
      <BathHall t={t} />
      {/* timer HUD above the door */}
      <RestTimer x={BATH.doorX} y={205} s={0.92} secs={secs} />
      <Glow x={BATH.doorX} y={205} r={150} kind="red" o={0.14 + 0.06 * Math.sin(t * 0.4)} />
      {/* the queue: kid1 at the rope, kid2 behind, kid3 far back */}
      <BgKid x={BATH.kid1.x} y={BATH.kid1.y} s={BATH.kid1.s} seed={0} t={t} worry={0.7} step={tap} />
      <BgKid x={BATH.kid2.x} y={BATH.kid2.y} s={BATH.kid2.s} seed={2} t={t} worry={0.4} />
      <BgKid x={BATH.kid3.x} y={BATH.kid3.y} s={BATH.kid3.s} seed={4} t={t} worry={0.2} />
      {/* nervous sweat on kid1 */}
      {[0, 1].map((i) => (
        <circle key={i} cx={BATH.kid1.x - 18 + i * 34} cy={BATH.kid1.y - 196 - ((t * 0.7 + i * 20) % 30)} r={4} fill="#BFE6FF" opacity={clamp(1 - ((t * 0.7 + i * 20) % 30) / 30)} />
      ))}
    </g>
  );
};

// P2S19 — "khiến một chiếc đồng hồ đếm ngược đỏ rực hiện lên ngay trên cửa phòng," —
// the timer materialises over the door in a red pulse; kid1's hand rises to knock, freezes.
export const P2S19: React.FC<ShotProps> = ({ t, len }) => {
  const pop = spring(clamp((t - 6) / 30), { damping: 11, stiffness: 160 });
  const secs = 292 - t * 2.6;
  const knock = easeOut(clamp((t - 34) / 14));          // hand rises to knock
  const recoil = easeIn(clamp((t - 74) / 10));          // then yanks back when it flashes
  const alarm = t > 70 ? 0.5 + 0.5 * Math.sin(t * 0.8) : 0;
  return (
    <g transform={camT(kf(t, [[0, 1180], [len * 0.5, 1210], [len, 1190]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 1.45], [len, 1.7]]))}>
      <BathHall t={t} />
      {/* timer slams into existence over the door */}
      <g transform={`translate(${BATH.doorX} 205) scale(${Math.max(0.01, pop)})`} opacity={clamp(pop * 2)}>
        <RestTimer x={0} y={0} s={0.92} secs={secs} />
      </g>
      <Glow x={BATH.doorX} y={205} r={170 + alarm * 60} kind="red" o={0.2 + alarm * 0.3} />
      {/* kid1 at the rope, arm half-raised then recoiling */}
      <g transform={`translate(${BATH.kid1.x} ${BATH.kid1.y}) scale(${BATH.kid1.s})`}>
        <ellipse cx={0} cy={2} rx={34} ry={8} fill="#0D0A14" opacity={0.4} />
        <line x1={-9} y1={-74} x2={-13} y2={0} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <line x1={9} y1={-74} x2={13} y2={0} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <line x1={0} y1={-74} x2={0} y2={-142} stroke="#6A8A9A" strokeWidth={17} strokeLinecap="round" />
        <line x1={-8} y1={-132} x2={-22} y2={-96} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <line x1={8} y1={-132} x2={lerp(24, -10, recoil)} y2={lerp(-100, -140, recoil)} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        {/* knocking fist */}
        <circle cx={lerp(30, -16, recoil)} cy={lerp(-140, -196, recoil)} r={9} fill="#EAC9A6" stroke={INK} strokeWidth={3} opacity={knock} />
        <circle cx={0} cy={-168} r={25} fill="#EAC9A6" stroke={INK} strokeWidth={4} />
        <path d="M -25 -176 Q -24 -196 0 -196 Q 24 -196 25 -176 Q 12 -186 0 -184 Q -12 -186 -25 -176 Z" fill="#2A1C18" />
      </g>
      <BgKid x={BATH.kid2.x} y={BATH.kid2.y} s={BATH.kid2.s} seed={2} t={t} worry={0.5} />
      {/* "!" over the frozen kid when the timer flashes */}
      {alarm > 0.55 ? (
        <text x={BATH.kid1.x + 40} y={BATH.kid1.y - 230 - Math.sin(t * 0.8) * 4} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={52} fill="#FF8A7A" opacity={alarm}>!</text>
      ) : null}
    </g>
  );
};

// P2S20 — "báo hại cả lớp không ai dám bước vào." — wider corridor: three kids, one shuffles
// toward the door then hops back as the timer blinks red; nobody crosses the rope line.
export const P2S20: React.FC<ShotProps> = ({ t, len }) => {
  const secs = 286 - t * 2.4;
  const approach = easeInOut(clamp((t - 12) / 26));      // kid1 drifts toward the rope
  const retreat = easeIn(clamp((t - 52) / 12));          // then startles back
  const k1x = lerp(BATH.kid1.x, BATH.kid1.x + 120, approach) - retreat * 190;
  const blink = t > 55 ? (Math.sin(t * 1.4) > 0 ? 1 : 0.2) : 0.75;
  return (
    <g transform={camT(kf(t, [[0, 1060], [len, 1030]]), kf(t, [[0, 630], [len, 615]]), kf(t, [[0, 1.02], [len, 1.12]]))}>
      <BathHall t={t} />
      <RestTimer x={BATH.doorX} y={205} s={0.92} secs={secs} />
      <Glow x={BATH.doorX} y={205} r={170} kind="red" o={0.15 + blink * 0.25} />
      {/* the rope line nobody crosses — shimmer it when the timer flashes */}
      <line x1={940} y1={700} x2={1300} y2={700} stroke={blink > 0.5 ? '#8FD3FF' : '#B0463A'} strokeWidth={7} strokeDasharray="26 18" opacity={0.85} />
      <BgKid x={k1x} y={BATH.kid1.y} s={BATH.kid1.s} seed={0} t={t} worry={retreat > 0.2 ? 1 : 0.7} step={Math.sin(t * 1.2) > 0.3 ? 1 : 0} />
      <BgKid x={BATH.kid2.x - retreat * 60} y={BATH.kid2.y} s={BATH.kid2.s} seed={2} t={t} worry={0.5} />
      <BgKid x={BATH.kid3.x} y={BATH.kid3.y} s={BATH.kid3.s} seed={4} t={t} worry={0.3} />
      {/* impact ticks when kid1 startles back */}
      {retreat > 0.1 && retreat < 1 ? [0, 1, 2].map((i) => (
        <line key={i} x1={k1x - 60 - i * 18} y1={BATH.kid1.y - 160 - i * 22} x2={k1x - 84 - i * 18} y2={BATH.kid1.y - 160 - i * 22} stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={1 - retreat} />
      )) : null}
    </g>
  );
};

// ---------- classroom: Chi's slump ----------

const chiFace = (snapT: number, base: 'tired' | 'worried' | 'dizzy' = 'tired'): 'tired' | 'worried' | 'dizzy' =>
  snapT >= 0 && snapT < 12 ? 'dizzy' : snapT >= 0 && snapT < 26 ? 'worried' : base;

// P2S21 — "Nhưng tệ nhất là với Chi." — hard cut to class; Chi already face-down, breathing;
// camera pushes in on her. Tùng glances over, uneasy.
export const P2S21: React.FC<ShotProps> = ({ t, len }) => {
  const chi = chiPose(t, 1, -1, 'tired');
  const tung = poseAt(t, [
    { f: 0, p: idle(CLS_TUNG.x, CLS_TUNG.y, CLS_TUNG.s, { yaw: -0.4, look: -0.6 }) },
    { f: len * 0.6, p: { yaw: -0.7, look: -0.8 } },
    { f: len, p: { yaw: -0.7, look: -0.8 } },
  ]);
  const tungFace = { ...faceAt(t, [[0, 'neutral'], [len * 0.5, 'worried'], [len, 'worried']]) };
  return (
    <g transform={camT(kf(t, [[0, 1080], [len, 1040]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 1.5], [len, 1.68]]))}>
      <Cls t={t} />
      <Hero look={TUNG} pose={{ ...tung, ...tungFace }} rimId="rimL" shadow={0.4} />
      <Hero look={CHI} pose={chi} rimId="rimR" shadow={0.45} />
      <ChiDesk />
      <Zzz x={CHI_POS.x - 60} y={CHI_POS.y - 300} t={t} o={0.9} />
      <Tag x={1310} y={430} t={t + 2} text="CHI" w={130} />
    </g>
  );
};

// P2S22 — "Từ đầu buổi lớp trưởng đã gục xuống bàn vì thiếu ngủ." — she slides the last
// centimetres down onto the desk; a sweat bead wells up; Zzz thickens.
export const P2S22: React.FC<ShotProps> = ({ t, len }) => {
  const sink = easeIn(clamp(t / 55));                    // final slump completes early, then holds
  const d = 0.55 + 0.45 * sink;
  const chi = chiPose(t, d, -1, 'tired');
  const h = chiHead(d, t, -1);
  return (
    <g transform={camT(kf(t, [[0, 1090], [len, 1080]]), kf(t, [[0, 640], [len, 620]]), kf(t, [[0, 1.62], [len, 1.78]]))}>
      <Cls t={t} />
      <Hero look={CHI} pose={chi} rimId="rimR" shadow={0.45} />
      <ChiDesk />
      {/* books edge closer to her as she slides down */}
      <g transform={`translate(${1052} ${726 + sink * 4}) rotate(${-4 - sink * 3})`} opacity={0.95}>
        <rect x={-36} y={-8} width={72} height={15} rx={3} fill="#3E5A8C" stroke={INK} strokeWidth={3} />
      </g>
      {/* sweat bead collecting on her temple */}
      <circle cx={h.x - 46} cy={h.y + 26 + Math.sin(t * 0.2) * 2} r={6} fill="#BFE6FF" stroke={INK} strokeWidth={2.5} opacity={clamp(sink * 2)} />
      <Zzz x={CHI_POS.x - 70} y={CHI_POS.y - 320} t={t} o={0.65 + sink * 0.35} />
    </g>
  );
};

// P2S23 — "Bình thường cô bạn chỉ cần chập mắt 10 phút là ổn." — memory card: the normal
// world, a peaceful 10-minute nap with a little countdown and drifting z's.
export const P2S23: React.FC<ShotProps> = ({ t, len }) => {
  const inK = easeOut(clamp(t / 14));
  const w = lerp(0, 1000, inK);
  const secs = 600 - t * 2.2;
  const mm = Math.floor(secs / 60);
  const ss = Math.floor(secs % 60);
  const bob = Math.sin(t * 0.12) * 3;
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1], [len, 1.05]]))}>
      <Cls t={t} />
      <rect x={0} y={0} width={1920} height={1080} fill="#0E0A1C" opacity={0.45 * inK} />
      {/* the "normal day" card */}
      <g transform="translate(960 540)" opacity={inK}>
        <rect x={-w / 2} y={-300} width={w} height={600} rx={20} fill={PAPER} stroke={INK} strokeWidth={6} />
        <rect x={-w / 2 + 16} y={-284} width={w - 32} height={568} rx={14} fill="none" stroke="#C9BFA8" strokeWidth={3} />
        {w > 420 ? (
          <g>
            {/* soft morning tint inside the card */}
            <rect x={-w / 2 + 30} y={-260} width={w - 60} height={520} rx={10} fill="#F0E2C4" />
            {/* mini desk */}
            <rect x={-160} y={120} width={320} height={18} rx={5} fill="#8A6452" stroke={INK} strokeWidth={4} />
            <rect x={-146} y={138} width={292} height={70} fill="#4A3430" />
            {/* Chi napping peacefully — gentle slump, slow breathing bob (baked into pose.y) */}
      <Hero
        look={CHI}
        pose={{
          ...idle(0, 60 + bob * 0.4, 0.72, {
            tilt: 16, headTilt: 12, yaw: 0.15, look: -0.3,
            armL: { a: 55, b: -14 }, armR: { a: 62, b: -18 },
            legL: { a: -18, b: 22 }, legR: { a: 18, b: -24 },
          }),
          ...faceAt(t, [[0, 'tired'], [len, 'tired']]),
        }}
        rimId="rimL" shadow={0.4}
      />
            {/* peaceful z's + a small 10:00 timer */}
            <Zzz x={60} y={-140} t={t} o={0.8} />
            {w > 640 ? (
              <g transform="translate(250 -170)">
                <rect x={-86} y={-40} width={172} height={80} rx={12} fill="#1A0E0E" stroke="#7FB8D8" strokeWidth={4} />
                <text x={0} y={20} textAnchor="middle" fontFamily="monospace" fontSize={44} fontWeight={700} fill="#9FD8FF">
                  {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
                </text>
                <text x={0} y={-14} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={16} fill="#9FD8FF">CHẬP MẮT</text>
              </g>
            ) : null}
            {w > 760 ? (
              <text x={0} y={268} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={38} fontWeight={700} fill={INK}>BÌNH THƯỜNG: 10 PHÚT LÀ ỔN</text>
            ) : null}
          </g>
        ) : null}
      </g>
    </g>
  );
};

// P2S24 — "Nhưng hôm nay, mỗi lần mấy mắt Chi vừa sụp xuống. Quy tắc không ngủ gật trong giờ học,"
// — reality: Chi slides deeper; the no-doze rule ignites on the board; a zap gathers.
export const P2S24: React.FC<ShotProps> = ({ t, len }) => {
  const d = 0.6 + 0.4 * easeInOut(clamp((t - 18) / 100));   // sinks to full slump ~f118
  const ruleOn = clamp((t - 102) / 16);                    // rule text lands ~f102-118
  const chi = chiPose(t, d, -1, 'tired');
  const h = chiHead(d, t, -1);
  const gather = t > 140 ? clamp((t - 140) / 20) : 0;      // zap pre-flash at the tail
  return (
    <g transform={camT(kf(t, [[0, 1100], [len, 1050]]), kf(t, [[0, 615], [len, 590]]), kf(t, [[0, 1.48], [len, 1.72]]))}>
      <Cls t={t} board={<NoSleepRule on={ruleOn} t={t} pulse={1 + gather * 1.6} />} />
      <Hero look={CHI} pose={chi} rimId="rimR" shadow={0.45} />
      <ChiDesk />
      {/* anticipation flicker: energy crawling down from the board to her */}
      {gather > 0 ? (
        <g opacity={gather * (0.4 + 0.4 * Math.sin(t * 1.3))}>
          <path d={`M 800 520 Q 900 600 1000 660`} fill="none" stroke="#8FD3FF" strokeWidth={5} strokeLinecap="round" strokeDasharray="14 12" />
          <Glow x={h.x} y={h.y} r={140} kind="cool" o={0.25 * gather} />
        </g>
      ) : null}
      <Zzz x={CHI_POS.x - 80} y={CHI_POS.y - 330} t={t} o={clamp(d * 1.2 - 0.2)} />
      {/* a couple of sweat beads as she struggles to stay under */}
      <circle cx={h.x - 40} cy={h.y + 30} r={5} fill="#BFE6FF" stroke={INK} strokeWidth={2.5} opacity={clamp(d * 1.5 - 0.6)} />
    </g>
  );
};

// P2S25 — "lại giật nhẹ một cái, ép lưng cô bật thẳng dậy như con lật đật." — TWO jolt cycles:
// snap at f≈8 (settle rock + sweat + zap), re-droop f≈46-86, second snap at f≈92, then she
// wobbles upright as Minh starts turning (his line lands next scene — visual only).
export const P2S25: React.FC<ShotProps> = ({ t, len }) => {
  // state machine: down → snap1 → upright → droop2 → snap2 → upright wobble
  let d = 1;
  let snapT = -1;
  if (t >= 8 && t < 15) { d = 1 - easeOut((t - 8) / 7); snapT = t - 8; }
  else if (t >= 15 && t < 46) { d = 0; snapT = t - 8; }                    // settle tail of snap 1
  else if (t >= 46 && t < 86) { d = 0.95 * easeInOut((t - 46) / 40); snapT = -1; }
  else if (t >= 86 && t < 93) { d = 0.95; snapT = -1; }
  else if (t >= 93 && t < 100) { d = 0.95 * (1 - easeOut((t - 93) / 7)); snapT = t - 93; }
  else if (t >= 100) { d = 0; snapT = t - 93; }
  const chi = chiPose(t, d, snapT, chiFace(snapT));
  const h = chiHead(d, t, snapT);
  // Minh turns toward her — alarmed but silent (his line is P2S26)
  const minhTurn = easeOut(clamp(t / 30));
  const minh = poseAt(t, [
    { f: 0, p: idle(CLS_MINH.x, CLS_MINH.y, CLS_MINH.s, { yaw: 0.35, look: 0.5 }) },
    { f: len, p: { yaw: lerp(0.35, 0.85, minhTurn), look: lerp(0.5, 0.85, minhTurn), headTilt: -4 } },
  ]);
  const minhFace = { ...faceAt(t, [[0, 'neutral'], [len * 0.2, 'worried'], [len * 0.6, 'shock'], [len, 'shock']]) };
  return (
    <g transform={camT(kf(t, [[0, 990], [len, 965]]), kf(t, [[0, 615], [len, 595]]), kf(t, [[0, 1.32], [len, 1.45]]))}>
      <Cls t={t} board={<NoSleepRule on={1} t={t} pulse={1.4} />} />
      <Hero look={MINH} pose={{ ...minh, ...minhFace }} rimId="rimR" shadow={0.5} />
      <Hero look={CHI} pose={chi} rimId="rimR" shadow={0.45} />
      <ChiDesk />
      {/* rule zaps at each snap: from board bottom to her head */}
      <Zap t={t} snapT={t < 15 ? t - 8 : t >= 93 ? t - 93 : -1} x0={790} y0={520} x1={h.x - 10} y1={h.y - 20} o={1} />
      <Sweat t={t} snapT={t < 15 ? t - 8 : t >= 93 ? t - 93 : -1} d={d} />
      {/* zzz only while she's actually under */}
      {d > 0.4 ? <Zzz x={CHI_POS.x - 80} y={CHI_POS.y - 330} t={t} o={clamp(d)} /> : null}
      {/* speed ticks on the snap frames */}
      {(t >= 8 && t < 13) || (t >= 93 && t < 98) ? [0, 1, 2].map((i) => (
        <line key={i} x1={h.x - 120 - i * 24} y1={h.y - 60 - i * 20} x2={h.x - 150 - i * 24} y2={h.y - 60 - i * 20} stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      )) : null}
    </g>
  );
};

export const p2c3Shots: ShotMap = {
  P2S18, P2S19, P2S20, P2S21, P2S22, P2S23, P2S24, P2S25,
};
