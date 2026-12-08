import React from 'react';
import { ShotMap, ShotProps, Pose, PaperBall } from '../../../engine';
import * as K from './common';

// Scene p2c4 — Chi is about to faint: Minh spins around to a death-white classmate, sweat beads,
// Chi whispers she can't possibly slump onto her desk — the no-dozing rule keeps yanking her
// upright. The class erupts; cô giáo chủ nhiệm runs down from the podium to catch her — but the
// moment her hand touches Chi's shoulder the invisible rule rips them gently apart and her phone
// auto-shuts ("Không sử dụng điện thoại trong giờ học"). P2S26–P2S33.
//
// SET INVENTORY: Cls (Classroom, morning) — back wall chalkboard/pinboard/clock/cubbies, window
// light left, four seated bg kids built in. Local props: KidDesk fronts for M/T/C, sweat drops,
// a vertical RuleWall shimmer (the literal physics) between Chi and cô giáo, PaperBalls, speed
// lines, a Phone (engine) that dies with a spark + "TÍT!" FloatLabel.
// DEPTH LAYERS: Cls bg → RuleWall shimmer + desks → Chi/Tùng/Minh/cô giáo heroes (bg→chars) →
// fg (ClsForeground silhouettes) → screen-space Say bubbles as siblings AFTER the camT group.
// BLOCKING: MINH (640,838) front-left, TUNG (880,818), CHI (1120,790) front-centre slumped
// behind her desk; cô giáo starts on the podium (1330,700) and runs to Chi's right side
// (~1208,845), reaching left toward Chi's shoulder.
// KEYFRAME BUDGET: every shot ≥3 movers — pose keys (turns, reaches, slump↔jerk cycles),
// camera moves motivated by the beat (push toward Chi's face, track the run, tighten on the
// touch), prop motion (sweat drops, papers, phone screen, shimmer), particles (spark, shake).

const {
  MINH, TUNG, CHI, COGIAO, Cls, Classroom, ClsForeground, Hero, Kid, KIDS, Say, Phone, FloatLabel,
  camT, kf, clamp, lerp, easeOut, easeInOut, backOut, settle, shake, rnd,
  poseAt, faceAt, idle, walkPose, handWorld, INK,
} = K;

const M = K.CLS_MINH;
const T = K.CLS_TUNG;
const C = K.CLS_CHI;
const POD = K.CLS_PODIUM;

/** World → screen through a camT(cx,cy,s) camera (Say tails / screen-space labels). */
const scr = (cx: number, cy: number, s: number, wx: number, wy: number): [number, number] => [
  960 + s * (wx - cx),
  540 + s * (wy - cy),
];
/** Top of the head in world space (approx: hip origin + HEAD offset, scaled). */
const headTop = (pose: Pose): [number, number] => [pose.x + pose.look * 10 * pose.scale, pose.y - 232 * pose.scale];

/** Desk front for a hero seated/standing behind it (same recipe as p1c2/p1c3). */
const KidDesk: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-95} y={-14} width={190} height={16} rx={4} fill="#8A6452" stroke={INK} strokeWidth={4} />
    <rect x={-85} y={2} width={14} height={70} fill="#6E4C30" stroke={INK} strokeWidth={3} />
    <rect x={71} y={2} width={14} height={70} fill="#6E4C30" stroke={INK} strokeWidth={3} />
  </g>
);

/** Chi's "about to faint" slump: head down, torso pitched, arms limp on the desk. amt 0..1. */
const slump = (amt: number): Partial<Pose> => ({
  headTilt: 26 * amt,
  tilt: 8 * amt,
  look: 0.1,
  armL: { a: 24 + 26 * amt, b: -8 - 6 * amt },
  armR: { a: 24 + 26 * amt, b: -8 - 6 * amt },
});

/** Chi's pose with slump amount + micro-tremor (she is fighting to stay upright). */
const chiPose = (t: number, amt: number, exprKeys: [number, Pose['expr']][], extra: Partial<Pose> = {}): Pose => ({
  ...idle(C.x + Math.sin(t * 1.9) * 1.6 * amt, C.y, C.s, {
    ...slump(amt),
    ...faceAt(t, exprKeys),
    ...extra,
  }),
  headTilt: (26 * amt + (extra.headTilt ?? 0)) + Math.sin(t * 2.1) * 2 * amt,
  tilt: 8 * amt + (extra.tilt ?? 0),
});

/** One sweat bead arcing off Chi's forehead; i staggers the loop. */
const Sweat: React.FC<{ x: number; y: number; s: number; t: number; i: number; dir: number }> = ({ x, y, s, t, i, dir }) => {
  const ph = (t * 0.5 + i * 13) % 38;
  if (ph > 26) return null;
  const u = ph / 26;
  const dx = dir * (14 + u * 52) * s;
  const dy = (-6 - u * 26 + u * u * 74) * s;
  const o = 1 - u * u;
  return (
    <g transform={`translate(${x + dx} ${y + dy}) scale(${s * (0.7 + 0.5 * u)})`} opacity={o}>
      <path d="M 0 -14 Q 7 -2 7 4 A 7 7 0 1 1 -7 4 Q -7 -2 0 -14 Z" fill="#BFE8FF" stroke="#FFFFFF" strokeWidth={1.6} />
    </g>
  );
};

/** The invisible rule made visible: a vertical shimmer wall between two points. */
const VRule: React.FC<{ x: number; y0: number; y1: number; o: number; t: number }> = ({ x, y0, y1, o, t }) => (
  <g opacity={o}>
    <line x1={x} y1={y0} x2={x} y2={y1} stroke="#8FD3FF" strokeWidth={10} strokeLinecap="round" strokeDasharray="26 18" opacity={0.5} />
    <line x1={x + 14} y1={y0 + 8} x2={x + 14} y2={y1 - 8} stroke="#BFE8FF" strokeWidth={4} strokeLinecap="round" strokeDasharray="14 22" opacity={0.4} />
    <circle cx={x - 16} cy={y0 + ((t * 1.7) % (y1 - y0))} r={5} fill="#DFF4FF" opacity={0.7} />
    <circle cx={x + 18} cy={y1 - ((t * 1.3 + 40) % (y1 - y0))} r={4} fill="#DFF4FF" opacity={0.6} />
  </g>
);

// ---------- P2S26 (177f): "Chi! Cậu sao thế?" — Minh turns, sees a death-white face ----------
export const P2S26: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 1005], [len, 1080]]);
  const cy = kf(t, [[0, 620], [len, 600]]);
  const cs = kf(t, [[0, 1.3], [len, 1.5]]);
  // motivated push-in: the camera follows Minh's gaze onto Chi's pale face
  const trem = t > 95 ? Math.sin(t * 1.8) * 1.8 : 0;
  const chi = chiPose(t, 0.85, [[0, 'tired'], [len, 'tired']], { x: C.x + trem });
  const minh = poseAt(t, [
    {
      f: 0,
      p: idle(M.x, M.y, M.s, {
        yaw: 0.1, look: 0.15, headTilt: 4, armL: { a: 14, b: -10 }, armR: { a: 14, b: -10 },
        ...faceAt(t, [[0, 'neutral'], [55, 'worried'], [105, 'shock'], [len, 'shock']]),
      }),
    },
    { f: 80, p: { yaw: 0.4, look: 0.55, headTilt: 3, armL: { a: 30, b: -16 } } },
    { f: 110, p: { yaw: 0.62, look: 0.85, headTilt: 8, armL: { a: 48, b: -24 }, armR: { a: 22, b: -12 } } },
    { f: len, p: {} },
  ]);
  const tung = poseAt(t, [
    { f: 0, p: idle(T.x, T.y, T.s, { yaw: -0.2, look: -0.3, ...faceAt(t, [[0, 'neutral'], [60, 'worried'], [len, 'worried']]) }) },
    { f: 100, p: { yaw: 0.35, look: 0.6, headTilt: 4 } },
    { f: len, p: {} },
  ]);
  // Say tail on Minh's head at the `at` frame
  const at = 37;
  const cxA = kf(at, [[0, 1005], [len, 1080]]);
  const cyA = kf(at, [[0, 620], [len, 600]]);
  const csA = kf(at, [[0, 1.3], [len, 1.5]]);
  const mp = poseAt(at, [
    { f: 0, p: idle(M.x, M.y, M.s, {}) },
    { f: len, p: {} },
  ]);
  const [hx, hy] = headTop(mp);
  const [tx, ty] = scr(cxA, cyA, csA, hx, hy);
  return (
    <>
      <g transform={camT(cx, cy, cs)}>
        <Cls t={t} />
        <KidDesk x={M.x} y={M.y + 52} s={M.s} />
        <KidDesk x={T.x} y={T.y + 52} s={T.s} />
        <KidDesk x={C.x} y={C.y + 52} s={C.s} />
        <Hero look={CHI} pose={chi} rimId="rimR" shadow={0.35} />
        <Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.4} />
        <Hero look={MINH} pose={minh} rimId="rimL" shadow={0.4} />
        {/* Minh's double-take "!" when he sees the white face */}
        {t > 108 && t < 150 ? (
          <g transform={`translate(${M.x + 70} ${M.y - 300}) scale(${backOut(clamp((t - 108) / 9))})`} opacity={clamp((t - 106) / 6)}>
            <path d="M 0 -22 L 5 -6 L 20 -8 L 9 3 L 14 18 L 0 8 L -14 18 L -9 3 L -20 -8 L -5 -6 Z" fill="#FFE9B0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </g>
        ) : null}
      </g>
      <Say x={640} y={290} tx={tx} ty={ty} text="Chi! Cậu sao thế?" at={at} until={82} t={t} maxW={560} fs={44} />
    </>
  );
};

// ---------- P2S27 (45f): sweat beads on Chi's forehead — tight insert ----------
export const P2S27: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 1132], [len, 1122]]);
  const cy = kf(t, [[0, 594], [len, 588]]);
  const cs = kf(t, [[0, 2.0], [len, 2.12]]);
  const chi = chiPose(t, 0.95, [[0, 'dizzy'], [len, 'dizzy']], { headTilt: 10 });
  // forehead anchor in world space (head centre ≈ y-176*s, forehead ≈ +30*s below top)
  const fx = C.x + chi.look * 10 * C.s;
  const fy = C.y - 176 * C.s + 34 * C.s;
  return (
    <g transform={camT(cx, cy, cs)}>
      <Cls t={t} fg={false} />
      <KidDesk x={C.x} y={C.y + 52} s={C.s} />
      <Hero look={CHI} pose={chi} rimId="rimR" shadow={0.3} />
      {/* sweat beads arcing off the forehead */}
      {[0, 1, 2, 3, 4].map((i) => (
        <Sweat key={i} x={fx} y={fy} s={C.s} t={t + i * 7} i={i} dir={i % 2 === 0 ? 1 : -1} />
      ))}
      {/* heat/shock ticks around the head */}
      {[0, 1, 2].map((i) => {
        const a = t * 0.12 + (i * Math.PI * 2) / 3;
        return <circle key={i} cx={fx + Math.cos(a) * 120} cy={fy - 40 + Math.sin(a) * 46} r={5} fill="#FFB0A0" opacity={0.5} />;
      })}
    </g>
  );
};

// ---------- P2S28 (210f): "Tớ... chóng mặt quá..." — Chi whispers, trembling ----------
export const P2S28: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 985], [len, 1035]]);
  const cy = kf(t, [[0, 608], [len, 596]]);
  const cs = kf(t, [[0, 1.32], [len, 1.5]]);
  // Chi sways between fighting upright and nearly folding; deeper dip late in the shot
  const amt = clamp(0.55 + 0.35 * Math.sin(t * 0.085 + 0.8) + easeInOut(clamp((t - 150) / 50)) * 0.25, 0.2, 1);
  const chi = chiPose(t, amt, [[0, 'tired'], [130, 'worried'], [165, 'dizzy'], [len, 'dizzy']]);
  const minh = poseAt(t, [
    {
      f: 0,
      p: idle(M.x + 14, M.y, M.s, {
        yaw: 0.55, look: 0.8, headTilt: 6, armR: { a: 40, b: -26 }, armL: { a: 20, b: -12 },
        ...faceAt(t, [[0, 'worried'], [len, 'worried']]),
      }),
    },
    { f: 90, p: { x: M.x + 30, yaw: 0.7, look: 0.95, armR: { a: 62, b: -38 }, headTilt: 9 } }, // leans in: "Trông mặt quá"
    { f: len, p: {} },
  ]);
  const tung = poseAt(t, [
    { f: 0, p: idle(T.x, T.y, T.s, { yaw: 0.3, look: 0.5, ...faceAt(t, [[0, 'shock'], [80, 'worried'], [len, 'worried']]) }) },
    { f: 120, p: { headTilt: 8 } },
    { f: len, p: {} },
  ]);
  // Say tail on Chi's head at `at`
  const at = 140;
  const cxA = kf(at, [[0, 985], [len, 1035]]);
  const cyA = kf(at, [[0, 608], [len, 596]]);
  const csA = kf(at, [[0, 1.32], [len, 1.5]]);
  const cp = chiPose(at, amt, [[0, 'dizzy']]);
  const [hx, hy] = headTop(cp);
  const [tx, ty] = scr(cxA, cyA, csA, hx, hy);
  return (
    <>
      <g transform={camT(cx, cy, cs)}>
        <Cls t={t} />
        <KidDesk x={M.x} y={M.y + 52} s={M.s} />
        <KidDesk x={T.x} y={T.y + 52} s={T.s} />
        <KidDesk x={C.x} y={C.y + 52} s={C.s} />
        <Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.4} />
        <Hero look={CHI} pose={chi} rimId="rimR" shadow={0.35} />
        <Hero look={MINH} pose={minh} rimId="rimL" shadow={0.4} />
        {/* Minh's reaching hand motion ticks toward Chi */}
        <g opacity={0.5} stroke="#FFE9B0" strokeWidth={4} strokeLinecap="round">
          <line x1={M.x + 150} y1={M.y - 120} x2={M.x + 190} y2={M.y - 140} />
          <line x1={M.x + 160} y1={M.y - 90} x2={M.x + 205} y2={M.y - 105} />
        </g>
      </g>
      <Say x={980} y={300} tx={tx} ty={ty} text="Tớ... chóng mặt quá..." at={at} until={192} t={t} maxW={480} fs={30} />
    </>
  );
};

// ---------- P2S29 (90f): she tries to slump — the rule yanks her upright ----------
export const P2S29: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 1105], [len, 1140]]);
  const cy = kf(t, [[0, 615], [len, 605]]);
  const cs = kf(t, [[0, 1.5], [len, 1.68]]);
  // slump ramps over ~24f then gets snapped back by the invisible rule (jerks at f27 and f74)
  const amtOf = (tt: number) => {
    let amt = 0.25;
    for (const j of [27, 74]) {
      const u = tt - j;
      if (u > 0) amt = Math.min(1, 0.18 + u * 0.032);
    }
    return amt;
  };
  const amt = amtOf(t);
  const jerks = [27, 74];
  const wob = jerks.reduce((a, j) => a + settle(t - j, 5, 1.6, 6), 0);
  const chi = chiPose(t, amt, [[0, 'tired'], [len, 'dizzy']], { tilt: wob * 0.8, headTilt: wob });
  const minh = poseAt(t, [
    { f: 0, p: idle(M.x + 20, M.y, M.s, { yaw: 0.6, look: 0.85, ...faceAt(t, [[0, 'worried'], [len, 'shock']]) }) },
    { f: len, p: {} },
  ]);
  // Say tail on Chi
  const at = 29;
  const cp = chiPose(at, amtOf(at), [[0, 'dizzy']]);
  const [hx, hy] = headTop(cp);
  const [tx, ty] = scr(kf(at, [[0, 1105], [len, 1140]]), kf(at, [[0, 615], [len, 605]]), kf(at, [[0, 1.5], [len, 1.68]]), hx, hy);
  return (
    <>
      <g transform={camT(cx, cy, cs)}>
        <Cls t={t} />
        <KidDesk x={C.x} y={C.y + 52} s={C.s} />
        <Hero look={CHI} pose={chi} rimId="rimR" shadow={0.35} />
        <Hero look={MINH} pose={minh} rimId="rimL" shadow={0.4} />
        {/* the literal rule: shimmer wall behind Chi flares on each yank */}
        <VRule x={C.x - 150} y0={C.y - 320} y1={C.y - 40} o={0.25 + 0.45 * clamp(Math.max(...jerks.map((j) => 1 - Math.abs(t - j - 4) / 14)), 0, 1)} t={t} />
        {/* yank ticks */}
        {jerks.map((j) => (t > j && t < j + 10 ? (
          <g key={j} stroke="#BFE8FF" strokeWidth={5} strokeLinecap="round" opacity={1 - (t - j) / 10}>
            <line x1={C.x - 130} y1={C.y - 300} x2={C.x - 150} y2={C.y - 270} />
            <line x1={C.x + 130} y1={C.y - 300} x2={C.x + 150} y2={C.y - 270} />
          </g>
        ) : null))}
      </g>
      <Say x={980} y={290} tx={tx} ty={ty} text="Mà không tài nào gục xuống nghỉ được..." at={at} until={len - 2} t={t} maxW={620} fs={32} />
    </>
  );
};

// ---------- P2S30 (69f): "Cả lớp nhốn nháo hẳn lên" — the whole room erupts ----------
export const P2S30: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 985], [len, 960]]);
  const cy = kf(t, [[0, 610], [len, 600]]);
  const cs = kf(t, [[0, 1.15], [len, 0.95]]); // motivated pull-back: show the whole class boil
  const sh = shake(t, 6, 46, 5);
  // flying paper balls, looping parabolas seeded per ball
  const papers = Array.from({ length: 7 }, (_, i) => {
    const seed = 11 + i * 7;
    const px = 380 + rnd(seed, 1) * 1160;
    const span = 500 + rnd(seed, 2) * 300;
    const ph = ((t * (0.55 + rnd(seed, 3) * 0.4) + rnd(seed, 4) * span) % span) / span;
    const dir = rnd(seed, 5) > 0.5 ? 1 : -1;
    const x = px + dir * ph * (500 + rnd(seed, 6) * 400);
    const y = 560 + rnd(seed, 7) * 160 - Math.sin(ph * Math.PI) * (120 + rnd(seed, 8) * 140);
    return { x, y, rot: ph * 720 * dir, o: ph < 0.85 ? 1 : 1 - (ph - 0.85) / 0.15, i };
  });
  // kids who jumped up, seen from behind, turning to stare
  const standers = [
    { x: 560, y: 706, s: 0.72, look: KIDS[2] },
    { x: 1330, y: 716, s: 0.66, look: KIDS[0] },
    { x: 1470, y: 730, s: 0.6, look: KIDS[4] },
  ];
  return (
    <g transform={camT(cx + sh.x * 0.5, cy + sh.y * 0.5, cs)}>
      <g transform={`translate(${sh.x * 0.5} ${sh.y * 0.5})`}>
        {/* Cls has no `laugh` passthrough — render the Classroom directly so the bg kids bounce */}
        <Classroom t={t + 400} id="rlc30" laugh={1} time="morning" />
        {/* kids standing on desks, turned around to stare */}
        {standers.map((k, i) => (
          <Kid key={i} x={k.x + Math.sin(t * 0.4 + i * 2) * 3} y={k.y} s={k.s} look={k.look} turn={1} laugh={1} t={t} />
        ))}
        <KidDesk x={M.x} y={M.y + 52} s={M.s} />
        <KidDesk x={T.x} y={T.y + 52} s={T.s} />
        <KidDesk x={C.x} y={C.y + 52} s={C.s} />
        {/* paper balls whipping through the air */}
        {papers.map((p) => (
          <g key={p.i} opacity={p.o}>
            <PaperBall x={p.x} y={p.y} r={20 + (p.i % 3) * 6} rot={p.rot} />
          </g>
        ))}
        {/* "!" marks popping over desks */}
        {[0, 1, 2].map((i) => {
          const at = 8 + i * 14;
          if (t < at || t > at + 34) return null;
          const lt = t - at;
          const [sx2, sy2] = [700 + i * 330 + rnd(i, 3) * 120, 560 - (i % 2) * 60];
          return (
            <g key={i} transform={`translate(${sx2} ${sy2 - lt * 0.7}) scale(${backOut(clamp(lt / 8))})`} opacity={clamp((at + 34 - t) / 10)}>
              <path d="M 0 -24 L 6 -8 L 22 -10 L 11 3 L 17 18 L 0 8 L -17 18 L -11 3 L -22 -10 L -6 -8 Z" fill="#FFE9B0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            </g>
          );
        })}
        {/* motion streaks */}
        {[0, 1, 2].map((i) => (
          <line key={`m${i}`} x1={500 + i * 420} y1={820 + i * 30} x2={620 + i * 420} y2={800 + i * 30} stroke="#FFE9B0" strokeWidth={4} strokeLinecap="round" opacity={0.4 + 0.2 * Math.sin(t * 0.5 + i)} />
        ))}
        {/* the three leads caught mid-chaos */}
        <Hero look={CHI} pose={chiPose(t, 0.9, [[0, 'dizzy'], [len, 'shock']], { x: C.x + Math.sin(t * 2.4) * 3 })} rimId="rimR" shadow={0.35} />
        <Hero look={MINH} pose={poseAt(t, [
          { f: 0, p: idle(M.x + 16, M.y, M.s, { yaw: 0.6, look: 0.85, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) }) },
          { f: len, p: {} },
        ])} rimId="rimL" shadow={0.4} />
        <Hero look={TUNG} pose={poseAt(t, [
          { f: 0, p: idle(T.x, T.y, T.s, { yaw: 0.3, look: 0.55, headTilt: 8, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) }) },
          { f: len, p: {} },
        ])} rimId="rimL" shadow={0.4} />
        <ClsForeground t={t} />
      </g>
    </g>
  );
};

// ---------- P2S31 (84f): cô giáo chủ nhiệm runs from the podium to catch Chi ----------
export const P2S31: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 1260], [len, 1175]]);
  const cy = kf(t, [[0, 645], [len, 625]]);
  const cs = kf(t, [[0, 1.32], [len, 1.5]]);
  const CG_END = { x: 1208, y: 845, s: 0.95 };
  const runK = easeInOut(clamp((t - 4) / 58)); // podium → Chi's side
  const gx = lerp(POD.x, CG_END.x, runK);
  const ground = lerp(819, 978, runK); // podium platform → classroom floor
  const sc = lerp(POD.s, CG_END.s, runK);
  const moving = t > 4 && t < 66;
  const arrive = easeOut(clamp((t - 62) / 10));
  const cg = moving
    ? walkPose(gx, (Math.abs(gx - POD.x) / 115) * Math.PI, ground, sc, {
        yaw: -0.85, look: -0.55, headTilt: 5,
        ...faceAt(t, [[0, 'neutral'], [46, 'worried'], [len, 'shock']]),
      }, -1)
    : {
        ...idle(CG_END.x, CG_END.y, CG_END.s, {
          yaw: lerp(-0.85, -0.6, arrive), look: lerp(-0.55, -0.8, arrive), headTilt: 4 + arrive * 4,
          armR: { a: lerp(24, 62, arrive), b: lerp(-14, -40, arrive) },
          armL: { a: 18, b: -10 },
          ...faceAt(t, [[0, 'neutral'], [46, 'worried'], [len, 'shock']]),
        }),
        y: CG_END.y - settle(t - 64, 7, 1.7, 8),
        x: CG_END.x + settle(t - 64, 4, 1.9, 8),
      };
  const chi = chiPose(t, 0.95, [[0, 'dizzy'], [len, 'dizzy']], { x: C.x + Math.sin(t * 2.6) * 2 });
  const speed = moving ? clamp(Math.sin(t * 0.9) * 0.5 + 0.5) : 0;
  return (
    <g transform={camT(cx, cy, cs)}>
      <Cls t={t} />
      <KidDesk x={C.x} y={C.y + 52} s={C.s} />
      <Hero look={CHI} pose={chi} rimId="rimR" shadow={0.35} />
      <Hero look={MINH} pose={poseAt(t, [
        { f: 0, p: idle(M.x + 14, M.y, M.s, { yaw: 0.65, look: 0.9, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) }) },
        { f: len, p: {} },
      ])} rimId="rimL" shadow={0.4} />
      <Hero look={COGIAO} pose={cg} rimId="rimL" shadow={0.45} />
      {/* speed lines trailing her run */}
      {speed > 0.3 ? [0, 1, 2].map((i) => (
        <line key={i} x1={gx + 90 + i * 26} y1={cg.y - 190 - i * 34} x2={gx + 150 + i * 26} y2={cg.y - 196 - i * 34} stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={0.55 * speed} />
      )) : null}
      {/* dust puff at her feet as she lands */}
      {t > 62 && t < 86 ? [0, 1, 2].map((i) => {
        const u = (t - 62 - i * 3) / 22;
        if (u < 0 || u > 1) return null;
        return <circle key={i} cx={CG_END.x - 40 + i * 44} cy={CG_END.y + 118 - u * 26} r={14 + u * 26} fill="#C9BFA8" opacity={0.4 * (1 - u)} />;
      }) : null}
    </g>
  );
};

// ---------- P2S32 (77f): "Nhưng tay cô vừa chạm vào vai Chi" — contact, then the rip ----------
export const P2S32: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 1160], [len, 1172]]);
  const cy = kf(t, [[0, 645], [len, 632]]);
  const cs = kf(t, [[0, 1.55], [len, 1.72]]);
  const CONTACT = 33;
  const rip = easeOut(clamp((t - CONTACT - 4) / 12));
  // cô giáo leans in to steady Chi; at CONTACT her hand meets the shoulder, then recoils
  const cg = poseAt(t, [
    {
      f: 0,
      p: idle(1208, 845, 0.95, {
        yaw: -0.75, look: -0.9, headTilt: 4, tilt: -3,
        armL: { a: lerp(20, 74, easeOut(clamp(t / CONTACT))), b: lerp(-12, -34, easeOut(clamp(t / CONTACT))) },
        armR: { a: 26, b: -16 },
        ...faceAt(t, [[0, 'worried'], [CONTACT - 8, 'shock'], [len, 'shock']]),
      }),
    },
    { f: CONTACT + 6, p: { armL: { a: 30, b: -14 }, tilt: 4, x: 1214 } }, // recoil: the rule pushes back
    { f: len, p: { armL: { a: 48, b: -30 }, armR: { a: 60, b: -42 }, headTilt: 10 } }, // flailing panic
  ]);
  const chi = chiPose(t, 0.9, [[0, 'dizzy'], [CONTACT - 4, 'shock'], [len, 'shock']], {
    tilt: -rip * 6,
    headTilt: rip * -8,
  });
  const chiStill = chi; // alias for tail math
  // spark at the touch point (between her fingers and Chi's shoulder)
  const touchX = 1162, touchY = 706;
  const spark = t > CONTACT && t < CONTACT + 16 ? 1 - (t - CONTACT) / 16 : 0;
  return (
    <g transform={camT(cx, cy, cs)}>
      <Cls t={t} />
      <KidDesk x={C.x} y={C.y + 52} s={C.s} />
      <Hero look={CHI} pose={chiStill} rimId="rimR" shadow={0.35} />
      <Hero look={MINH} pose={poseAt(t, [
        { f: 0, p: idle(M.x + 18, M.y, M.s, { yaw: 0.7, look: 0.95, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) }) },
        { f: len, p: {} },
      ])} rimId="rimL" shadow={0.4} />
      <Hero look={COGIAO} pose={cg} rimId="rimL" shadow={0.45} />
      {/* the shimmer wall flares between them at the moment of touch */}
      <VRule x={1162} y0={560} y1={800} o={t < CONTACT ? 0.18 : 0.55 * (1 - clamp((t - CONTACT - 4) / 46))} t={t} />
      {/* contact spark */}
      {spark > 0 ? (
        <g transform={`translate(${touchX} ${touchY}) scale(${backOut(clamp(spark * 3)) * (1 - spark * 0.4)})`} opacity={spark}>
          <path d="M 0 -26 L 6 -7 L 24 -9 L 10 4 L 17 22 L 0 10 L -17 22 L -10 4 L -24 -9 L -6 -7 Z" fill="#FFF6C8" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        </g>
      ) : null}
      {/* "BUT..." freeze frame accent */}
      {t > 18 && t < 30 ? (
        <g transform={`translate(${960} ${300}) scale(${backOut(clamp((t - 18) / 8))})`} opacity={clamp((30 - t) / 6)}>
          <text x={0} y={0} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={52} fontWeight={700} fill="#FF8A7A" stroke={INK} strokeWidth={7} paintOrder="stroke">NHƯNG...</text>
        </g>
      ) : null}
    </g>
  );
};

// ---------- P2S33 (216f): separated by the rule; Chi keeps getting yanked upright; the phone dies ----------
export const P2S33: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 1165], [len, 1095]]);
  const cy = kf(t, [[0, 638], [len, 612]]);
  const cs = kf(t, [[0, 1.62], [len, 1.4]]); // motivated pull-back: chaos + phone + class
  const JERKS = [14, 74, 134];
  // Chi: wants to slump (rate ~0.022/f), snapped upright at each jerk + damped overshoot
  const chiAmtOf = (tt: number) => {
    let amt = 0.2;
    for (const j of JERKS) {
      const u = tt - j;
      if (u > 0) amt = Math.min(1, 0.18 + u * 0.022);
    }
    return amt;
  };
  const chiAmt = chiAmtOf(t);
  const chiWob = JERKS.reduce((a, j) => a + settle(t - j, 6, 1.7, 7), 0);
  const chi = chiPose(t, chiAmt, [[0, 'dizzy'], [len, 'dizzy']], { tilt: chiWob * 0.7, headTilt: chiWob * 0.8, y: C.y - Math.max(0, chiWob) * 2 });
  // cô giáo: recoils, panics, yanks out her phone
  const phoneIn = clamp((t - 82) / 8);
  const phoneOn = t < 146 ? clamp((t - 86) / 8) : clamp(1 - (t - 146) / 6);
  const cgKeys = [
    {
      f: 0,
      p: idle(1214, 845, 0.95, {
        yaw: -0.7, look: -0.85, headTilt: 8, tilt: 4,
        armL: { a: 40, b: -26 }, armR: { a: 55, b: -36 },
        ...faceAt(t, [[0, 'shock'], [60, 'worried'], [len, 'worried']]),
      }),
    },
    { f: 90, p: { x: 1200, yaw: -0.55, look: -0.6, armR: { a: 70, b: -30 }, headTilt: 12 } }, // pulls phone up
    { f: len, p: { armR: { a: 55, b: -48 }, headTilt: 14 } }, // holds it frozen as it dies
  ];
  const cg = poseAt(t, cgKeys);
  // phone world pos ≈ her raised right hand
  const hw = handWorld(cg, 'R');
  const px = hw.x, py = hw.y - 30;
  // Say tail on cô giáo head at `at`
  const at = 96;
  const cgAt = poseAt(at, cgKeys);
  const [hx, hy] = headTop(cgAt);
  const [tx, ty] = scr(kf(at, [[0, 1165], [len, 1095]]), kf(at, [[0, 638], [len, 612]]), kf(at, [[0, 1.62], [len, 1.4]]), hx, hy);
  return (
    <>
      <g transform={camT(cx, cy, cs)}>
        {/* Cls has no `laugh` passthrough — render the Classroom directly for a hint of murmur */}
        <Classroom t={t + 400} id="rlc33" laugh={0.4} time="morning" />
        <KidDesk x={C.x} y={C.y + 52} s={C.s} />
        <Hero look={CHI} pose={chi} rimId="rimR" shadow={0.35} />
        <Hero look={MINH} pose={poseAt(t, [
          { f: 0, p: idle(M.x + 16, M.y, M.s, { yaw: 0.65, look: 0.9, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) }) },
          { f: len, p: {} },
        ])} rimId="rimL" shadow={0.4} />
        <Hero look={COGIAO} pose={cg} rimId="rimL" shadow={0.45} />
        {/* the rule wall persists between them while the phone dies */}
        <VRule x={1168} y0={560} y1={800} o={0.3 + 0.25 * Math.sin(t * 0.2)} t={t} />
        {/* her phone, raised at f~90, glowing screen → dead at f146 */}
        {phoneIn > 0 ? (
          <g transform={`translate(${px} ${py}) rotate(-14)`} opacity={phoneIn}>
            <Phone x={0} y={0} w={64} on={phoneOn} caller="Y TẾ" buzz={phoneOn > 0.5 ? 1 : 0} f={t} />
            {/* death spark */}
            {t > 144 && t < 160 ? (
              <g transform={`translate(${10} ${-40}) scale(${backOut(clamp((t - 144) / 8))})`} opacity={clamp(1 - (t - 144) / 14)}>
                <path d="M 0 -22 L 5 -6 L 20 -8 L 9 3 L 14 17 L 0 7 L -14 17 L -9 3 L -20 -8 L -5 -6 Z" fill="#FFE9B0" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
                <line x1={-34} y1={-46} x2={34} y2={30} stroke="#BFE8FF" strokeWidth={5} strokeLinecap="round" />
                <line x1={34} y1={-46} x2={-34} y2={30} stroke="#BFE8FF" strokeWidth={5} strokeLinecap="round" />
              </g>
            ) : null}
          </g>
        ) : null}
        <FloatLabel x={px + 40} y={py - 70} t={t - 146} text="TÍT!" color="#FFE9B0" size={54} />
        {/* class murmur: a couple of turned heads + motion ticks */}
        {[0, 1].map((i) => (
          <g key={i} opacity={0.5 + 0.2 * Math.sin(t * 0.4 + i * 2)}>
            <circle cx={760 + i * 420} cy={700 - i * 20} r={4} fill="#FFE9B0" />
            <circle cx={782 + i * 420} cy={694 - i * 20} r={4} fill="#FFE9B0" />
          </g>
        ))}
        <ClsForeground t={t} />
      </g>
      <Say x={1120} y={270} tx={tx} ty={ty} text="Em phải xuống phòng y tế ngay!" at={at} until={172} t={t} maxW={640} fs={36} />
    </>
  );
};

export const p2c4Shots: ShotMap = {
  P2S26, P2S27, P2S28, P2S29, P2S30, P2S31, P2S32, P2S33,
};
