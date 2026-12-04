import React from 'react';
import { ShotMap, ShotProps, Pose, joints } from '../../../engine';
import * as K from './common';

// Scene p1c1 — cold open: "Nếu mọi nội quy trường học đều thành luật vật lý thì sao?"
// Minh floats half a meter over the schoolyard because he stepped on the "CẤM GIẪM LÊN CỎ"
// grass; Tùng is glued to the hallway floor like 502. P1S1–P1S9 (~33 s).
//
// Sets: Yard (P1S1–P1S5, dusk sky) → Hallway (P1S6–P1S9). RuleWall shimmer = rules made visible.
// Depth: Yard/Hallway paint their own bg; characters mid-ground; GlueSplat/measurement tags foreground.
// Blocking: Minh floats centre-left of the walkway (x≈880–1050, feet ≈0.5 m over the pavers);
// Tùng stands on the walkway below (P1S2/P1S5) then glued mid-hallway (P1S6–P1S9, feet ≈y1010).
// Keyframe budget per shot: pose keys (paddle cycle / statue strain / run-stop), motivated camera
// (push toward the sign, track the run, punch-in on the shoes), prop motion (RuleWall wobble,
// flag, glue pop, speed lines, dust), particles (Dust, breath/sweat puffs).

const {
  Yard, Hallway, RuleWall, GlueSplat, Tag, TitleCard, Say, FloatLabel,
  Hero, MINH, TUNG, camT, kf, clamp, lerp, easeOut, easeIn, backOut, settle, spring, shake,
  poseAt, faceAt, idle, walkPose, Dust, LEG_LEN, INK, PAPER,
} = K;

// ---------- blocking ----------
const GRASS_Y = 690;           // walkway surface (Yard polygon top edge)
const MINH_X = 900;
const MINH_FEET = 612;         // ~0.5 m above the pavers
const TUNG_YARD = { x: 640, y: GRASS_Y - 133, s: 0.95 }; // feet on walkway
const TUNG_HALL = { x: 960, y: 872, s: 1.0 };            // feet ~y1012 on hallway floor

/** World → screen through a camT(cx,cy,s) camera (for Say tails / screen-space labels). */
const scr = (cx: number, cy: number, s: number, wx: number, wy: number): [number, number] => [
  960 + s * (wx - cx),
  540 + s * (wy - cy),
];

/** Top of the head in world space (approx: hip origin + HEAD offset, scaled). */
const headTop = (pose: Pose): [number, number] => [pose.x + pose.look * 10 * pose.scale, pose.y - 232 * pose.scale];

/** Minh floating: legs paddle air in alternating kicks, arms windmill, gentle bob. Pure function of t. */
const floatPose = (t: number, x: number, feetY: number, s: number, ph = 0, extra: Partial<Pose> = {}): Pose => {
  const kick = Math.sin(t * 0.55 + ph);
  const kick2 = Math.sin(t * 0.55 + ph + Math.PI);
  const bob = Math.sin(t * 0.33 + ph * 2) * 7;
  return {
    ...idle(x, feetY - LEG_LEN * s + bob, s, {
      tilt: 4 * Math.sin(t * 0.3 + ph),
      sway: 6 * Math.sin(t * 0.27 + ph),
      headTilt: 4 * Math.sin(t * 0.5 + ph),
      armL: { a: 16 * Math.sin(t * 0.42 + ph + 1), b: -22 },
      armR: { a: 20 * Math.sin(t * 0.46 + ph + 2.4), b: -26 },
      legL: { a: 26 * kick2, b: -34 * Math.max(0, kick2 + 0.35) },
      legR: { a: 26 * kick, b: -34 * Math.max(0, kick + 0.35) },
      look: -0.35,
      ...extra,
    }),
    ...faceAt(t, [[0, 'worried']]),
  };
};

/** A grass tuft that sways — placed on the Yard's grass (outside the walkway silhouette). */
const Tuft: React.FC<{ x: number; y: number; t: number; s?: number; seed?: number }> = ({ x, y, t, s = 1, seed = 0 }) => {
  const sw = Math.sin(t * 0.09 + seed * 2.1) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M 0 0 q ${sw} -14 ${sw * 1.6} -26 M 8 0 q ${8 + sw} -12 ${10 + sw * 1.4} -22 M -8 0 q ${-6 + sw} -10 ${-8 + sw} -20`} stroke="#3A5A38" strokeWidth={4.5} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** Small ground shadow that stays on the pavers while Minh floats (Hero's own shadow hugs his feet). */
const GroundShadow: React.FC<{ x: number; y: number; h: number; s?: number }> = ({ x, y, h, s = 1 }) => {
  const o = clamp(0.3 - h / 500, 0.06, 0.3);
  return <ellipse cx={x} cy={y} rx={64 * s} ry={11 * s} fill="#000" opacity={o} />;
};

/** Dashed "you can't reach this" line + drifting puffs where a foot keeps missing the ground. */
const MissLine: React.FC<{ x: number; y0: number; y1: number; t: number }> = ({ x, y0, y1, t }) => (
  <g>
    <line x1={x} y1={y0} x2={x} y2={y1} stroke="#8FD3FF" strokeWidth={4} strokeDasharray="12 14" opacity={0.55} />
    {[0, 1, 2].map((i) => {
      const ph = (t * 0.9 + i * 30) % 90;
      return <circle key={i} cx={x + Math.sin(ph * 0.2 + i) * 14} cy={lerp(y1, y0, ph / 90)} r={5 + (i % 2) * 2} fill="#BFE6FF" opacity={clamp(1 - ph / 90) * 0.5} />;
    })}
  </g>
);

// ---------- P1S1: the question (0.0–2.87 s, ~86 f) ----------
// Yard dusk wide; question title card; RuleWall shimmer over the grass; tiny floating Minh foreshadow.
export const P1S1: React.FC<ShotProps> = ({ t, len }) => {
  const mini = floatPose(t, 1050, MINH_FEET - 40, 0.42, 1.3);
  return (
    <>
      <g transform={camT(kf(t, [[0, 960], [len, 935]]), kf(t, [[0, 560], [len, 545]]), kf(t, [[0, 1.0], [len, 1.1]]))}>
        <Yard t={t + 40} sky="dusk" />
        {/* the rule made visible: shimmer arc over the grass by the CẤM GIẪM sign */}
        <RuleWall x0={1140} y0={690} x1={1470} y1={730} o={0.4 + 0.12 * Math.sin(t * 0.12)} t={t} />
        <RuleWall x0={560} y0={720} x1={820} y1={750} o={0.25 + 0.08 * Math.sin(t * 0.1 + 2)} t={t + 30} />
        <GroundShadow x={1050} y={GRASS_Y + 6} h={40} s={0.42} />
        <Hero look={MINH} pose={mini} shadow={0} rimId="rimR" />
        <Dust t={t} seed={7} x0={300} y0={500} w={1300} h={400} n={22} o={0.4} />
      </g>
      <TitleCard t={t} lines={['NẾU MỌI NỘI QUY', 'TRƯỜNG HỌC THÀNH LUẬT VẬT LÝ?']} y={150} size={88} accent="VẬT LÝ" accentT={30} />
    </>
  );
};

// ---------- P1S2: floating half a meter up (2.87–7.73 s, ~146 f) ----------
// Medium-wide Yard; Minh paddles centre, Tùng small on the walkway below, measurement + miss-line.
export const P1S2: React.FC<ShotProps> = ({ t, len }) => {
  const pose = floatPose(t, MINH_X, MINH_FEET, 1.0);
  const tung = poseAt(t, [
    { f: 0, p: idle(TUNG_YARD.x, TUNG_YARD.y, TUNG_YARD.s, { look: -0.5, headTilt: -6 }) },
    { f: len * 0.5, p: { armL: { a: 30, b: -18 }, armR: { a: 26, b: -16 }, headTilt: -10 } },
    { f: len, p: { armL: { a: 24, b: -14 }, look: -0.6 } },
  ]);
  const feet = joints(pose);
  const footY = pose.y + Math.max(feet.legL.end.y, feet.legR.end.y) * pose.scale;
  return (
    <g transform={camT(kf(t, [[0, 860], [len, 845]]), kf(t, [[0, 575], [len, 558]]), kf(t, [[0, 0.98], [len, 1.08]]))}>
      <Yard t={t + 90} sky="dusk" />
      {/* Tùng on the ground, looking up */}
      <Hero look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'neutral'], [len * 0.4, 'worried']]) }} rimId="rimR" shadow={0.7} />
      {/* Minh overhead, paddling */}
      <GroundShadow x={MINH_X} y={GRASS_Y + 6} h={MINH_FEET - footY} s={1} />
      <Hero look={MINH} pose={pose} shadow={0} rimId="rimR" />
      {/* the half-metre gap made literal */}
      <MissLine x={MINH_X + 110} y0={footY + 8} y1={GRASS_Y - 4} t={t} />
      <g transform={`translate(${MINH_X + 150} ${(footY + GRASS_Y) / 2})`} opacity={clamp((t - 8) / 10)}>
        <rect x={-52} y={-24} width={104} height={48} rx={24} fill={PAPER} stroke={INK} strokeWidth={4} opacity={0.92} />
        <text y={11} textAnchor="middle" fontFamily="monospace" fontSize={26} fontWeight={700} fill={INK}>≈ 0,5 m</text>
      </g>
      <RuleWall x0={420} y0={730} x1={700} y1={760} o={0.22 + 0.07 * Math.sin(t * 0.11)} t={t + 60} />
    </g>
  );
};

// ---------- P1S3: legs paddling air (7.73–11.83 s, ~123 f) ----------
// Punch-in on Minh's lower body; fast kick cycle, air puffs at each stroke, ground line he never reaches.
export const P1S3: React.FC<ShotProps> = ({ t, len }) => {
  const pose = floatPose(t * 1.35, MINH_X, MINH_FEET, 1.35, 0.8);
  const j = joints(pose);
  const feet = [j.legL.end, j.legR.end].map((e) => ({ x: pose.x + e.x * pose.scale, y: pose.y + e.y * pose.scale }));
  // air puff each time a foot reaches the bottom of its stroke
  const puffs = feet.map((f, i) => {
    const ph = t * 0.74 + i * Math.PI;
    const k = Math.max(0, Math.sin(ph));
    return { x: f.x, y: f.y + 26, o: k * k, r: 10 + 14 * k };
  });
  return (
    <g transform={camT(kf(t, [[0, MINH_X], [len, MINH_X + 14]]), kf(t, [[0, 585], [len, 575]]), kf(t, [[0, 1.75], [len, 1.95]]))}>
      <Yard t={t + 160} sky="dusk" />
      {/* the pavers far below — unreachable */}
      <line x1={MINH_X - 260} y1={GRASS_Y + 16} x2={MINH_X + 340} y2={GRASS_Y + 16} stroke="#575270" strokeWidth={5} strokeDasharray="18 12" opacity={0.7} />
      <GroundShadow x={MINH_X} y={GRASS_Y + 8} h={78} s={1.1} />
      <Hero look={MINH} pose={pose} shadow={0} rimId="rimR" />
      {puffs.map((p, i) => (
        <g key={i} opacity={p.o * 0.7}>
          <path d={`M ${p.x - p.r} ${p.y} q ${p.r * 0.5} -10 ${p.r} 0 M ${p.x - p.r * 0.4} ${p.y + 10} q ${p.r * 0.4} -8 ${p.r * 0.8} 0`} stroke="#BFE6FF" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* grass blades far below sway, unreachable */}
      <Tuft x={MINH_X - 320} y={GRASS_Y + 60} t={t} s={1.4} seed={2} />
      <Tuft x={MINH_X + 300} y={GRASS_Y + 90} t={t} s={1.6} seed={5} />
    </g>
  );
};

// ---------- P1S4: the CẤM GIẪM sign (11.83–16.2 s, ~131 f) ----------
// Camera pushes to the grass sign; RuleWall rises off the grass; Minh floats above, still paddling.
export const P1S4: React.FC<ShotProps> = ({ t, len }) => {
  const pose = floatPose(t, 1010, MINH_FEET - 30, 0.95, 0.4, { look: -0.5 });
  const rise = easeOut(clamp((t - 20) / 30));
  return (
    <g transform={camT(kf(t, [[0, 1010], [len, 1160]]), kf(t, [[0, 580], [len, 615]]), kf(t, [[0, 1.05], [len, 1.5]]))}>
      <Yard t={t + 220} sky="dusk" />
      {/* grass tufts around the sign quiver as the rule bites */}
      <Tuft x={1180} y={760} t={t} s={1.5} seed={3} />
      <Tuft x={1420} y={780} t={t} s={1.3} seed={7} />
      <Tuft x={1090} y={800} t={t} s={1.1} seed={9} />
      {/* invisible wall shimmering out of the grass */}
      <RuleWall x0={1120} y0={720} x1={1430} y1={750} o={(0.3 + 0.15 * Math.sin(t * 0.13)) * rise} t={t} />
      {/* ghost outline of the shoe that touched the grass */}
      <g transform="translate(1245 735) rotate(-8)" opacity={0.3 * rise}>
        <ellipse cx={0} cy={0} rx={46} ry={16} fill="none" stroke={INK} strokeWidth={5} />
        <ellipse cx={40} cy={-4} rx={18} ry={12} fill="none" stroke={INK} strokeWidth={4} />
      </g>
      <GroundShadow x={1010} y={GRASS_Y + 6} h={MINH_FEET - 30 - 470} s={0.95} />
      <Hero look={MINH} pose={pose} shadow={0} rimId="rimR" />
      <MissLine x={1160} y0={600} y1={GRASS_Y - 6} t={t} />
      <Sparkle x={1290} y={560} t={t} />
      <Dust t={t} seed={13} x0={1050} y0={560} w={500} h={260} n={16} o={0.35} />
    </g>
  );
};

const Sparkle: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const tw = 0.5 + 0.5 * Math.sin(t * 0.3);
  return (
    <g transform={`translate(${x} ${y}) scale(${0.8 + 0.3 * tw})`} opacity={0.5 + 0.4 * tw}>
      <path d="M 0 -18 L 4 -4 L 18 0 L 4 4 L 0 18 L -4 4 L -18 0 L -4 -4 Z" fill="#FFE9B0" />
    </g>
  );
};

// ---------- P1S5: "Tùng ơi! Kéo tao xuống!" (16.2–18.63 s, ~73 f) ----------
// Two-shot Yard: Minh leans down reaching, Tùng below on the walkway; Say bubble on Minh.
export const P1S5: React.FC<ShotProps> = ({ t, len }) => {
  const reach = easeOut(clamp((t - 10) / 22));
  const minhKeys = [
    { f: 0, p: floatPose(0, MINH_X - 60, MINH_FEET, 0.95, 0.9) },
    { f: len * 0.4, p: { ...floatPose(len * 0.4, MINH_X - 60, MINH_FEET, 0.95, 0.9), x: MINH_X - 40 } },
    { f: len, p: { armR: { a: 62, b: -30 }, armL: { a: 30, b: -18 }, headTilt: 14, look: 0.5, tilt: 10 } },
  ];
  const pose = poseAt(t, minhKeys);
  const tung = poseAt(t, [
    { f: 0, p: idle(TUNG_YARD.x, TUNG_YARD.y, TUNG_YARD.s, { look: -0.7, headTilt: -8 }) },
    { f: len * 0.5, p: { armL: { a: 55, b: -20 }, armR: { a: 55, b: -20 }, headTilt: -12, look: -0.8 } },
    { f: len, p: { armL: { a: 48, b: -16 }, armR: { a: 48, b: -16 } } },
  ]);
  // Say tail: Minh's head → screen space at the `at` frame
  const at = 31;
  const cx = kf(at, [[0, 880], [len, 868]]);
  const cy = kf(at, [[0, 585], [len, 570]]);
  const cs = kf(at, [[0, 1.1], [len, 1.22]]);
  const hp = poseAt(at, minhKeys);
  const [hx, hy] = headTop(hp);
  const [tx, ty] = scr(cx, cy, cs, hx, hy);
  return (
    <>
      <g transform={camT(kf(t, [[0, 880], [len, 868]]), kf(t, [[0, 585], [len, 570]]), kf(t, [[0, 1.1], [len, 1.22]]))}>
        <Yard t={t + 300} sky="dusk" />
        <GroundShadow x={MINH_X - 40} y={GRASS_Y + 6} h={70} s={0.95} />
        <Hero look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'neutral'], [len * 0.4, 'worried']]) }} rimId="rimR" shadow={0.7} />
        <Hero look={MINH} pose={pose} shadow={0} rimId="rimR" />
        {/* reaching arm motion lines */}
        <g opacity={reach * 0.6} stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round">
          <line x1={MINH_X + 40} y1={430} x2={MINH_X + 110} y2={520} />
          <line x1={MINH_X + 10} y1={470} x2={MINH_X + 60} y2={560} />
        </g>
      </g>
      <Say x={620} y={290} tx={tx} ty={ty} text="Tùng ơi! Kéo tao xuống!" at={at} until={len - 2} t={t} maxW={560} fs={46} />
    </>
  );
};

// ---------- P1S6: "Tao cũng muốn lắm, nhưng mà..." (18.63–21.47 s, ~85 f) ----------
// Hallway: Tùng statue-stiff, feet already planted, arms half-raised in a helpless shrug.
export const P1S6: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(TUNG_HALL.x, TUNG_HALL.y, TUNG_HALL.s, { look: -0.2, headTilt: 6 }) },
    { f: len * 0.4, p: { armL: { a: 40, b: -24 }, armR: { a: 44, b: -26 }, headTilt: 12, tilt: 4 } },
    { f: len, p: { armL: { a: 36, b: -20 }, armR: { a: 40, b: -22 }, headTilt: 9 } },
  ]);
  const j = joints(pose);
  const feet = [j.legL.end, j.legR.end].map((e) => ({ x: pose.x + e.x * pose.scale, y: pose.y + e.y * pose.scale }));
  const cx = kf(31, [[0, 960], [len, 952]]);
  const cy = kf(31, [[0, 720], [len, 712]]);
  const cs = kf(31, [[0, 1.02], [len, 1.1]]);
  const [hx, hy] = headTop(pose);
  const [tx, ty] = scr(cx, cy, cs, hx, hy);
  return (
    <>
      <g transform={camT(kf(t, [[0, 960], [len, 952]]), kf(t, [[0, 720], [len, 712]]), kf(t, [[0, 1.02], [len, 1.1]]))}>
        <Hallway t={t + 500} id="hw6" clock={false} />
        {/* early hint of the glue: yellow seeping around both soles */}
        {feet.map((f, i) => (
          <GlueSplat key={i} x={f.x} y={f.y + 6} s={0.55 * spring(t - 4 - i * 3, { damping: 14, stiffness: 160 })} rot={i ? 20 : -15} o={0.85} />
        ))}
        <Hero look={TUNG} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [len * 0.35, 'worried'], [len * 0.7, 'tired']]) }} rimId="rimR" shadow={0.8} />
      </g>
      <Say x={1150} y={230} tx={tx} ty={ty} text="Tao cũng muốn lắm, nhưng mà..." at={31} until={len - 2} t={t} maxW={560} fs={44} />
    </>
  );
};

// ---------- P1S7: "đứng chôn chân như tượng" (21.47–25.57 s, ~123 f) ----------
// Hallway statue gag: Tùng strains and reaches up, body sways, feet planted; glue creeps, dust puffs.
export const P1S7: React.FC<ShotProps> = ({ t, len }) => {
  const strain = Math.sin(t * 0.5);
  const reachUp = easeOut(clamp(t / 40));
  const pose = poseAt(t, [
    { f: 0, p: idle(TUNG_HALL.x, TUNG_HALL.y, TUNG_HALL.s, { look: 0.2, headTilt: 10 }) },
    { f: len * 0.35, p: { armR: { a: 120, b: -10 }, armL: { a: 60, b: -14 }, headTilt: 16, tilt: -4 } },
    { f: len * 0.7, p: { armR: { a: 132, b: -8 }, armL: { a: 70, b: -12 }, tilt: 5, headTilt: 18 } },
    { f: len, p: { armR: { a: 126, b: -10 }, tilt: 2, headTilt: 15 } },
  ]);
  // statue tremble: tiny y jitter that never translates into lift
  pose.y += Math.sin(t * 1.7) * 1.6 * clamp(t / 20);
  const j = joints(pose);
  const feet = [j.legL.end, j.legR.end].map((e) => ({ x: pose.x + e.x * pose.scale, y: pose.y + e.y * pose.scale }));
  const glue = clamp((t - 20) / 30);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 950]]), kf(t, [[0, 740], [len, 726]]), kf(t, [[0, 1.05], [len, 1.16]]))}>
      <Hallway t={t + 640} id="hw7" clock={false} />
      {feet.map((f, i) => (
        <GlueSplat key={i} x={f.x} y={f.y + 6} s={0.8 * spring(t - 18 - i * 4, { damping: 13, stiffness: 150 }) * (0.8 + 0.2 * glue)} rot={i ? 24 : -18} o={clamp(0.4 + glue * 0.6)} />
      ))}
      {/* effort lines at the planted shoes — they don't move */}
      <g opacity={0.5 + 0.3 * strain} stroke="#FFE9B0" strokeWidth={4} strokeLinecap="round">
        <line x1={feet[0].x - 30} y1={feet[0].y + 18} x2={feet[0].x - 52} y2={feet[0].y + 30} />
        <line x1={feet[1].x + 30} y1={feet[1].y + 18} x2={feet[1].x + 52} y2={feet[1].y + 30} />
      </g>
      {/* sweat drop */}
      {t > 45 && t < 100 ? <ellipse cx={pose.x + 60} cy={pose.y - 250} rx={7} ry={10} fill="#8FD3FF" opacity={clamp(1 - (t - 45) / 55)} /> : null}
      <Hero look={TUNG} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [len * 0.5, 'tired'], [len * 0.8, 'worried']]) }} rimId="rimR" shadow={0.8} />
      <FloatLabel x={960} y={300} t={t - 55} text="NHƯ TƯỢNG" color="#BFE6FF" size={52} />
    </g>
  );
};

// ---------- P1S8: "hai chiếc giày dính chặt... như keo 502" (25.57–28.77 s, ~96 f) ----------
// Punch-in on the shoes: GlueSplat pops under both soles, 502 tag, shoe wiggle that gets nowhere.
export const P1S8: React.FC<ShotProps> = ({ t, len }) => {
  const wig = Math.sin(t * 0.8) * 3 * clamp(1 - t / 60);
  const pose = {
    ...idle(TUNG_HALL.x, TUNG_HALL.y + wig * 0.4, TUNG_HALL.s, {
      legL: { a: -10 + wig * 0.4, b: 0 },
      legR: { a: 10 - wig * 0.4, b: 0 },
      tilt: wig * 0.15,
      headTilt: 10,
      look: -0.3,
    }),
    ...faceAt(t, [[0, 'tired'], [len * 0.6, 'worried']]),
  };
  const j = joints(pose);
  const feet = [j.legL.end, j.legR.end].map((e) => ({ x: pose.x + e.x * pose.scale, y: pose.y + e.y * pose.scale }));
  const midX = (feet[0].x + feet[1].x) / 2;
  const midY = Math.max(feet[0].y, feet[1].y);
  return (
    <g transform={camT(kf(t, [[0, midX], [len, midX + 6]]), kf(t, [[0, midY - 30], [len, midY - 44]]), kf(t, [[0, 2.1], [len, 2.35]]))}>
      <Hallway t={t + 760} id="hw8" glow={0.8} clock={false} />
      {/* Tùng's legs cropped at top — only shoes and splat matter */}
      <Hero look={TUNG} pose={pose} shadow={0} rimId="rimR" />
      {feet.map((f, i) => (
        <g key={i}>
          <GlueSplat x={f.x} y={f.y + 8} s={1.15 * spring(t - 6 - i * 5, { damping: 12, stiffness: 170 })} rot={i ? 18 : -14} />
          {/* drips running down the floorboards */}
          <path d={`M ${f.x + (i ? 18 : -14)} ${f.y + 20} q 4 26 -2 44`} stroke="#E8B45A" strokeWidth={6} fill="none" strokeLinecap="round" opacity={clamp((t - 16) / 10)} />
        </g>
      ))}
      {/* the 502 reveal */}
      <g transform={`translate(${midX} ${midY - 190}) scale(${backOut(clamp((t - 18) / 12))})`} opacity={clamp((t - 14) / 8)}>
        <rect x={-120} y={-58} width={240} height={116} rx={18} fill={PAPER} stroke={INK} strokeWidth={6} />
        <text x={0} y={22} textAnchor="middle" fontFamily="monospace" fontSize={64} fontWeight={700} fill="#B4543F">502</text>
      </g>
      <Tag x={midX} y={midY - 300} t={t - 30} text="DÍNH SÀN" w={200} />
    </g>
  );
};

// ---------- P1S9: "5 giây trước, nó lỡ chạy hơi nhanh" (28.77–33.33 s, ~137 f) ----------
// Flashback: dimmed hallway, Tùng sprints, plants his feet, glue splats, statue wobble.
export const P1S9: React.FC<ShotProps> = ({ t, len }) => {
  const RUN_END = 62;
  const stopped = t > RUN_END;
  const runX = t < RUN_END ? lerp(430, 1180, easeIn(clamp(t / RUN_END))) : 1180;
  const phase = t < RUN_END ? t * 0.6 : RUN_END * 0.6 + (t - RUN_END) * 0.06;
  const pose = walkPose(runX, phase, 1012, 1.0, {
    expr: 'shock',
    tilt: stopped ? lerp(14, 4, clamp((t - RUN_END) / 24)) : 8,
    headTilt: stopped ? -8 : 4,
    look: 0.4,
  }, 1);
  if (stopped) {
    // planted: legs lock, body settles forward onto glued shoes
    pose.legL = { a: -16, b: 4 };
    pose.legR = { a: 14, b: 4 };
    pose.armL = { a: 30 + settle(t - RUN_END, 20, 1.2, 9), b: -14 };
    pose.armR = { a: 34 - settle(t - RUN_END, 18, 1.3, 10), b: -16 };
    pose.squash = settle(t - RUN_END, 0.12, 1.6, 8);
    pose.y += settle(t - RUN_END, -6, 1.4, 9);
  }
  const j = joints(pose);
  const feet = [j.legL.end, j.legR.end].map((e) => ({ x: pose.x + e.x * pose.scale, y: pose.y + e.y * pose.scale }));
  const splat = spring(t - RUN_END - 4, { damping: 12, stiffness: 170 });
  const camX = kf(t, [[0, 760], [RUN_END, 1080], [len, 1100]]);
  const sh = shake(t, RUN_END + 2, 8, 8);
  return (
    <>
      <g transform={camT(camX, kf(t, [[0, 760], [RUN_END, 780], [len, 770]]), kf(t, [[0, 1.0], [RUN_END, 1.12], [len, 1.18]]))}>
        <Hallway t={t + 900} id="hw9" clock={false} />
        {/* speed lines while he runs */}
        {!stopped ? (
          <g stroke="#FFE9B0" strokeWidth={6} strokeLinecap="round" opacity={0.65}>
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={runX - 140 - i * 60} y1={880 + i * 36} x2={runX - 260 - i * 80} y2={880 + i * 36} opacity={0.8 - i * 0.15} />
            ))}
          </g>
        ) : null}
        {/* dust kicked up at the plant */}
        {stopped ? (
          <g opacity={clamp(1 - (t - RUN_END) / 30)}>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const a = (i / 6) * Math.PI * 2;
              const d = 30 + (t - RUN_END) * 4;
              return <circle key={i} cx={1180 + Math.cos(a) * d * 0.4} cy={1000 + Math.sin(a) * d * 0.25 - (t - RUN_END) * 0.8} r={8 - (t - RUN_END) * 0.12} fill="#C9BFA8" opacity={0.7} />;
            })}
          </g>
        ) : null}
        {feet.map((f, i) => (
          <GlueSplat key={i} x={f.x} y={f.y + 8} s={0.9 * splat} rot={i ? 22 : -16} o={clamp(splat)} />
        ))}
        <Hero look={TUNG} pose={{ ...pose, x: pose.x + sh.x, y: pose.y + sh.y }} shadow={0.8} rimId="rimR" />
      </g>
      {/* flashback grade: dim + rewind tag (screen space) */}
      <rect x={0} y={0} width={1920} height={1080} fill="#0E0C1E" opacity={0.3} />
      <g opacity={0.9}>
        <rect x={60} y={60} width={330} height={72} rx={36} fill="#1A0E0E" stroke="#FF8A7A" strokeWidth={4} opacity={0.85} />
        <path d="M 120 96 L 88 74 L 88 118 Z M 152 96 L 120 74 L 120 118 Z" fill="#FF8A7A" transform="translate(10 0)" />
        <text x={220} y={107} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={36} fontWeight={700} fill="#FFB0A0">5 GIÂY TRƯỚC</text>
      </g>
    </>
  );
};

export const p1c1Shots: ShotMap = {
  P1S1, P1S2, P1S3, P1S4, P1S5, P1S6, P1S7, P1S8, P1S9,
};
