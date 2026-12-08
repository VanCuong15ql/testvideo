import React from 'react';
import { ShotMap, ShotProps, Pose, basePose, LEG_LEN } from '../../../engine';
import * as K from './common';

// Scene p4c2 — the alarm overrides everything: glue under shoes dissolves, classroom doors burst
// open, the emergency rule stamps over every other rule; Minh hoists Chi onto his back and the
// three of them fly down the stairwell to the infirmary in under a minute; that afternoon the
// principal pulls the PA plug and wipes the rule text off the school board — normal returns.
// P4S11–P4S19.
//
// DESIGN NOTE
// Sets: Hallway (S11–S13, same dressing as p3c3 — FireAlarm call-point smashed+pulled at
// (990,512), red alarm Glow), Stairwell (S14–S15, SW stairs x420→1470 descending right,
// Banister as foreground rail), Infirmary (S16, custom open door on the left wall + stopwatch),
// Yard dusk (S17 title card), Gate (S18 principal + PA plug + bulletin board, S19 calm resolve).
// Depth layers: bg = set walls/sky; mid = characters + wall props; fg = Banister / HallForeground /
// speed lines / breath puffs.
// Blocking: hallway trio keeps p3c3's feet line (y≈985, Minh x≈880, Tùng x≈1150); Chi sits against
// Tùng until the hoist. Stairwell: Minh centre carrying Chi (piggyback spin≈68°, same rig trick as
// p3c3), Tùng half a step ahead. Infirmary: door left, bed centre-right — trio stops left of bed.
// Gate: principal right of centre at the flagpole PA, bulletin board on the perimeter wall.
// Keyframe budget: every shot ≥3 independent movers — splat pops + student steps + alarm pulse
// (S11); staggered door swings + dust (S12); RuleWall fade + stamp slam + tag strikes (S13);
// hoist blend + run x/phase + camera track + speed lines + Say (S14); bound bounce + BÍP pop +
// RuleWall dissolve + tighter track (S15); decel entry + breath puffs + camera pull-back (S16);
// flag wave + card pops + pollen drift (S17); plug yank + spark + LED die + walk + board wipe
// (S18); walkers + flag + tag (S19).

const {
  Hallway, HallClock, HallForeground, FireAlarm, GlueSplat, RuleWall, Infirmary, Gate, Yard,
  Stairwell, Banister, hipGround,
  Say, Tag, Glow, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, spring,
  shake, rnd, poseAt, faceAt, walkPose, walkPhase, idle, TitleCard,
  MINH, TUNG, CHI, OLD1, INK, LOOKS,
} = K;

const FEET = 985;
const MX = { x: 880, y: FEET - 145, s: 1.0 };
const TX = { x: 1150, y: FEET - 160, s: 0.94 };

// ---------- shared bits ----------

// Piggyback Chi — copied from p3c3: spin ≈68° lays her along Minh's back, head over his front
// shoulder, legs trailing. droop = exhaustion, slump/sway = run wobble.
const chiRide = (p: Pose, droop: number, slump: number, sway = 0): Pose => ({
  ...basePose,
  x: p.x + 16 * p.scale,
  y: p.y - 125 * p.scale,
  scale: 0.8 * p.scale,
  facing: 1,
  spin: 68 + slump + sway,
  headTilt: droop,
  armL: { a: 8, b: -10 },
  armR: { a: 8, b: -10 },
  legL: { a: -18, b: 8 },
  legR: { a: 18, b: 8 },
  expr: 'tired',
  look: 0.15,
  yaw: 0.15,
  back: 0.55,
  sway: sway * 0.4,
});

// Minh's "carrying" arms — hooked up behind Chi's knees (same as p3c3).
const CARRY_ARMS = { armL: { a: -72, b: -42 }, armR: { a: -66, b: -38 } } as const;

// Chi seated on the floor, leaning against Tùng (pre-hoist state in the hallway).
const chiSit = (t: number, x = 1215, y = 908, s = 0.82): Pose => ({
  ...basePose,
  x, y, scale: s,
  facing: 1,
  yaw: 0.25,
  legL: { a: 82, b: -80 },
  legR: { a: 76, b: -86 },
  armL: { a: 52, b: -38 },
  armR: { a: 58, b: -32 },
  headTilt: 10,
  look: 0.25,
  sway: Math.sin(t * 0.1) * 3,
  ...faceAt(t, [[0, 'tired'], [70, 'tired']]),
});

// Field-wise pose blend for the stand→run / walk→idle transitions.
const blendPose = (a: Pose, b: Pose, k: number): Pose => ({
  ...b,
  x: lerp(a.x, b.x, k),
  y: lerp(a.y, b.y, k),
  scale: lerp(a.scale, b.scale, k),
  tilt: lerp(a.tilt, b.tilt, k),
  spin: lerp(a.spin, b.spin, k),
  headTilt: lerp(a.headTilt, b.headTilt, k),
  armL: { a: lerp(a.armL.a, b.armL.a, k), b: lerp(a.armL.b, b.armL.b, k) },
  armR: { a: lerp(a.armR.a, b.armR.a, k), b: lerp(a.armR.b, b.armR.b, k) },
  legL: { a: lerp(a.legL.a, b.legL.a, k), b: lerp(a.legL.b, b.legL.b, k) },
  legR: { a: lerp(a.legR.a, b.legR.a, k), b: lerp(a.legR.b, b.legR.b, k) },
  look: lerp(a.look, b.look, k),
  yaw: lerp(a.yaw, b.yaw, k),
  sway: lerp(a.sway, b.sway, k),
  back: lerp(a.back ?? 0, b.back ?? 0, k),
  shoeShift: lerp(a.shoeShift ?? 0, b.shoeShift ?? 0, k),
  squash: lerp(a.squash, b.squash, k),
  blink: lerp(a.blink, b.blink, k),
  facing: k < 0.5 ? a.facing : b.facing,
  expr: k < 0.5 ? a.expr : b.expr,
  handL: k < 0.5 ? a.handL : b.handL,
  handR: k < 0.5 ? a.handR : b.handR,
});

// Horizontal speed streaks sliding left past a runner.
const SpeedLines: React.FC<{ x: number; y: number; t: number; n?: number; o?: number }> = ({ x, y, t, n = 7, o = 0.5 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const yy = y - 150 + ((i * 53) % 190);
      const sp = 18 + (i % 3) * 9;
      const sx = x - 40 - ((t * sp + i * 67) % 300);
      const len = 60 + (i % 4) * 30;
      return <line key={i} x1={sx} y1={yy} x2={sx + len} y2={yy} stroke="#FFE9B0" strokeWidth={4 + (i % 2) * 2} strokeLinecap="round" opacity={o * (0.5 + 0.5 * Math.sin(t * 0.4 + i * 2))} />;
    })}
  </g>
);

// ---------- P4S11 (91f): "Lập tức, lực dính dưới đế giày biến mất." ----------
// Hallway wide: three students frozen mid-run with 502-glue splats under their shoes; the splats
// pop one by one and the kids stumble free. Trio reacts stage-left, alarm still pulsing red.
const STUCK = [
  { x: 1380, look: LOOKS.sis, s: 0.95, feet: 905, pop: 26, seed: 3 },
  { x: 1540, look: LOOKS.pipHood, s: 0.9, feet: 935, pop: 44, seed: 7 },
  { x: 1690, look: LOOKS.suit, s: 0.92, feet: 885, pop: 60, seed: 11 },
];

export const P4S11: React.FC<ShotProps> = ({ t, len }) => {
  const alarmO = 0.3 + Math.sin(t * 0.9) * 0.12;
  return (
    <g transform={camT(kf(t, [[0, 1120], [len, 1180]]), kf(t, [[0, 650], [len, 635]]), kf(t, [[0, 1.0], [len, 1.1]]))}>
      <Hallway t={t + 300} glow={0.85} clock={false} door="shut" />
      <HallClock x={960} y={352} r={36} hh={8} mm={47} />
      <FireAlarm x={990} y={512} s={1.05} smashed={1} pulled={1} t={t} />
      <Glow x={990} y={512} r={260} kind="red" o={alarmO} />
      {/* glue splats under the runners' shoes — floor decals, drawn before the kids */}
      {STUCK.map((s, i) => {
        const prog = clamp((t - s.pop) / 14);
        const alive = t >= s.pop - 2;
        return (
          <g key={i} opacity={alive ? 1 - prog : 1}>
            {alive ? (
              <g transform={`translate(${s.x} ${s.feet + 4}) scale(${1 - prog * 0.85})`}>
                <GlueSplat x={0} y={0} s={1.15} />
                {/* droplets flung outward as it pops */}
                {[0, 1, 2, 3, 4].map((j) => {
                  const dx = (rnd(s.seed, j) - 0.5) * 200;
                  const dy = -rnd(s.seed, j + 9) * 110;
                  return <circle key={j} cx={dx * prog} cy={dy * prog - Math.sin(prog * Math.PI) * 60} r={6 * (1 - prog) + 1} fill={j % 2 ? '#F2B95C' : '#D4922A'} opacity={1 - prog} />;
                })}
              </g>
            ) : (
              <GlueSplat x={s.x} y={s.feet + 4} s={1.15} />
            )}
          </g>
        );
      })}
      {/* the stuck students: frozen stride → stumble-step once free */}
      {STUCK.map((s, i) => {
        const jit = t < s.pop ? Math.sin(t * 0.8 + i * 1.7) * 1.6 : 0;
        const step = easeOut(clamp((t - s.pop - 4) / 22)) * 46;
        const ph = 2.1 + walkPhase(s.x + step, s.x, s.s);
        const p = walkPose(s.x + step + jit, ph, s.feet, s.s, { tilt: 12, headTilt: 4, ...faceAt(t, [[0, 'shock'], [s.pop + 10, 'worried'], [s.pop + 40, 'neutral']]) }, 1);
        return <K.Actor key={i} look={s.look} pose={p} shadow={0.4} />;
      })}
      {/* trio stage-left: Chi slumped against Tùng, Minh staring at the popping glue */}
      <K.Actor look={CHI} pose={chiSit(t)} shadow={0.35} />
      <K.Actor look={TUNG} pose={poseAt(t, [
        { f: 0, p: idle(TX.x, TX.y, TX.s, { yaw: -0.5, look: -0.6, headTilt: 6, ...faceAt(t, [[0, 'shock'], [len * 0.6, 'worried'], [len, 'neutral']]) }) },
        { f: len * 0.55, p: { armR: { a: -40, b: -30 }, look: -0.2 } },
        { f: len, p: {} },
      ])} shadow={0.4} />
      <K.Actor look={MINH} pose={poseAt(t, [
        { f: 0, p: idle(MX.x, MX.y, MX.s, { yaw: 0.4, look: 0.7, headTilt: 3, ...faceAt(t, [[0, 'shock'], [len * 0.5, 'worried'], [len, 'neutral']]) }) },
        { f: 40, p: { look: 0.9, headTilt: 6 } },
        { f: len, p: { look: 0.75 } },
      ])} shadow={0.5} />
      <Tag x={1420} y={300} t={t - 20} text="HẾT DÍNH!" w={260} />
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P4S12 (69f): "Cánh cửa các lớp học đồng loạt bật tung." ----------
// Three extra classroom doors along the back wall burst open in stagger (the built-in door prop
// is already 'open'); warm light spills into the hall, kids' silhouettes appear in the gaps.
const ClsDoor: React.FC<{ x: number; w?: number; open: number; t?: number }> = ({ x, w = 120, open, t = 0 }) => {
  const y = 452, h = 262;
  const k = clamp(open);
  const sx = Math.max(0.05, lerp(1, 0.14, backOut(k)));
  const puff = t > 2 && t < 16 ? Math.sin(((t - 2) / 14) * Math.PI) : 0;
  return (
    <g>
      {/* dark classroom interior, revealed as the panel swings */}
      <rect x={x} y={y} width={w} height={h} fill="#141126" />
      {k > 0.05 ? (
        <g opacity={k}>
          <polygon points={`${x},${y + h} ${x + w},${y + h} ${x + w + 90},${y + h + 130} ${x - 40},${y + h + 130}`} fill="#F2B95C" opacity={0.2} />
          <rect x={x + w * 0.3} y={y + 30} width={w * 0.4} height={h * 0.45} fill="#F6C87A" opacity={0.45} />
        </g>
      ) : null}
      {/* swinging panel, hinged on the left jamb */}
      <g transform={`translate(${x} ${y}) scale(${sx} 1)`}>
        <rect x={0} y={0} width={w} height={h} fill="#4A4290" stroke="#221D3C" strokeWidth={4} />
        <rect x={10} y={14} width={w - 20} height={h - 28} fill="none" stroke="#2C2650" strokeWidth={3} />
        <circle cx={w - 16} cy={h * 0.52} r={6} fill="#8A93AE" stroke={INK} strokeWidth={3} />
      </g>
      {/* frame */}
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} fill="none" stroke="#221D3C" strokeWidth={5} />
      {/* dust puff at the threshold */}
      {puff > 0 ? <ellipse cx={x + w / 2} cy={y + h + 6} rx={30 + puff * 60} ry={10 + puff * 14} fill="#C9BFA8" opacity={puff * 0.4} /> : null}
    </g>
  );
};

const HW_DOORS = [
  { x: 642, w: 82, at: 4 },
  { x: 908, w: 132, at: 12 },
  { x: 1216, w: 64, at: 20 },
];

export const P4S12: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 1010]]), kf(t, [[0, 600], [len, 590]]), kf(t, [[0, 1.05], [len, 1.18]]))}>
      <Hallway t={t + 340} glow={0.9} clock={false} door="open" />
      <HallClock x={960} y={352} r={36} hh={8} mm={47} />
      <FireAlarm x={990} y={512} s={1.05} smashed={1} pulled={1} t={t} />
      <Glow x={990} y={512} r={240} kind="red" o={0.26 + Math.sin(t * 0.9) * 0.1} />
      {HW_DOORS.map((d, i) => (
        <ClsDoor key={i} x={d.x} w={d.w} open={clamp((t - d.at) / 14)} t={t - d.at} />
      ))}
      {/* a couple of classmates' heads popping into the doorways */}
      {[0, 1].map((i) => {
        const dk = easeOut(clamp((t - HW_DOORS[i * 2].at - 10) / 10));
        const dx = HW_DOORS[i * 2].x + HW_DOORS[i * 2].w / 2;
        return (
          <g key={i} transform={`translate(${dx} ${452 + 60 - dk * 46})`} opacity={dk}>
            <circle r={30} fill={i ? '#3A2420' : '#5A3A28'} />
            <circle cx={-10} cy={4} r={4.5} fill="#F6EFE3" />
            <circle cx={10} cy={4} r={4.5} fill="#F6EFE3" />
          </g>
        );
      })}
      {/* trio watches the doors fly open */}
      <K.Actor look={CHI} pose={{ ...chiSit(t, 1215, 908, 0.82), look: -0.3, headTilt: 4 }} shadow={0.35} />
      <K.Actor look={TUNG} pose={poseAt(t, [
        { f: 0, p: idle(TX.x, TX.y, TX.s, { yaw: -0.6, look: -0.8, headTilt: 8, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) }) },
        { f: len * 0.6, p: { look: -0.3, headTilt: 4 } },
      ])} shadow={0.4} />
      <K.Actor look={MINH} pose={poseAt(t, [
        { f: 0, p: idle(MX.x, MX.y, MX.s, { yaw: 0.5, look: 0.8, headTilt: 6, ...faceAt(t, [[0, 'shock'], [len, 'worried']]) }) },
        { f: len * 0.55, p: { look: 0.4 } },
      ])} shadow={0.5} />
      <Tag x={960} y={240} t={t - 8} text="CỬA LỚP BẬT TUNG!" w={420} />
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P4S13 (94f): "Quy tắc khẩn cấp đã ghi đè lên mọi lệnh cấm khác." ----------
// The blue rule-shimmer walls dissolve; a red "QUY TẮC KHẨN CẤP" stamp slams down over the
// old classroom rule tags, which get struck through and fade.
const RuleTagOld: React.FC<{ x: number; y: number; rot: number; text: string; dead: number; o: number }> = ({ x, y, rot, text, dead, o }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <rect x={-110} y={-30} width={220} height={60} rx={10} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
    <text x={0} y={9} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={30} fontWeight={700} fill="#3E5A8C">{text}</text>
    <line x1={-88 * dead} y1={0} x2={88 * dead} y2={0} stroke="#D9534F" strokeWidth={7} strokeLinecap="round" />
  </g>
);

export const P4S13: React.FC<ShotProps> = ({ t, len }) => {
  const stampK = spring(clamp((t - 32) / 14), { damping: 12, stiffness: 100 });
  const stampO = clamp((t - 28) / 6);
  const sh = shake(t, 44, 9, 9);
  const dead = easeInOut(clamp((t - 48) / 26));
  return (
    <g transform={camT(kf(t, [[0, 980], [42, 960], [len, 945]]), kf(t, [[0, 610], [42, 520], [len, 545]]), kf(t, [[0, 1.0], [44, 1.32], [len, 1.18]]))}>
      <Hallway t={t + 380} glow={0.85} clock={false} door="open" />
      <FireAlarm x={990} y={512} s={1.05} smashed={1} pulled={1} t={t} />
      <Glow x={990} y={512} r={280} kind="red" o={0.3 + Math.sin(t * 0.9) * 0.12} />
      {/* the old invisible rule-walls shimmer then dissolve under the override */}
      <RuleWall x0={560} y0={720} x1={1420} y1={660} o={0.55 * (1 - easeIn(clamp((t - 6) / 24)))} t={t} />
      <RuleWall x0={640} y0={850} x1={1330} y1={800} o={0.45 * (1 - easeIn(clamp((t - 14) / 24)))} t={t} />
      <RuleWall x0={760} y0={580} x1={1200} y1={545} o={0.4 * (1 - easeIn(clamp((t - 20) / 22)))} t={t} />
      {/* the old rules get stamped over */}
      <RuleTagOld x={700} y={640} rot={-5} text="CẤM CHẠY" dead={dead} o={1 - dead * 0.55} />
      <RuleTagOld x={1260} y={600} rot={4} text="CẤM ĂN VẶT" dead={dead} o={1 - dead * 0.55} />
      <RuleTagOld x={960} y={790} rot={-3} text="CẤM NÓI CHUYỆN" dead={dead} o={1 - dead * 0.55} />
      {/* the emergency override stamp */}
      <g transform={`translate(${sh.x} ${sh.y})`}>
        <g transform={`translate(960 345) rotate(-7) scale(${Math.max(0.01, stampK)})`} opacity={stampO}>
          <rect x={-290} y={-86} width={580} height={172} rx={18} fill="#F4EEE0" stroke="#B4543F" strokeWidth={9} />
          <rect x={-272} y={-68} width={544} height={136} rx={12} fill="none" stroke="#B4543F" strokeWidth={3} strokeDasharray="12 8" />
          <text x={0} y={-12} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={62} fontWeight={800} fill="#B4543F">QUY TẮC KHẨN CẤP</text>
          <text x={0} y={46} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={30} fill={INK}>đã ghi đè mọi lệnh cấm khác</text>
        </g>
      </g>
      {/* trio reacts: Tùng points at the stamp, Minh reads it, Chi peeks */}
      <K.Actor look={CHI} pose={{ ...chiSit(t, 1215, 908, 0.82), look: -0.5, headTilt: 0, yaw: -0.1 }} shadow={0.35} />
      <K.Actor look={TUNG} pose={poseAt(t, [
        { f: 0, p: idle(TX.x, TX.y, TX.s, { yaw: -0.5, look: -0.6, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) }) },
        { f: 40, p: { armR: { a: -60, b: -35 }, look: -0.4 }, ease: easeOut },
        { f: len, p: { armR: { a: -45, b: -30 } } },
      ])} shadow={0.4} />
      <K.Actor look={MINH} pose={poseAt(t, [
        { f: 0, p: idle(MX.x, MX.y, MX.s, { yaw: 0.4, look: 0.6, headTilt: 8, ...faceAt(t, [[0, 'shock'], [50, 'worried'], [len, 'neutral']]) }) },
        { f: 55, p: { look: 0.2, headTilt: 2 } },
      ])} shadow={0.5} />
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P4S14 (167f): "Đi thôi! / Mình cõng Chi lên lưng, / cùng Tùng lao như bay xuống cầu thang." ----------
// Stairwell: hoist beat (Chi rises onto Minh's back) then the launch — camera tracks the descent.
export const P4S14: React.FC<ShotProps> = ({ t, len }) => {
  const RUN = 26;
  const mx = kf(t, [[0, 350], [RUN, 430], [62, 730], [108, 1130], [140, 1420], [len, 1560]]);
  const tx = mx + 135;
  const ph = mx * 0.085;
  const running = t >= RUN;
  const blend = easeInOut(clamp((t - RUN) / 9));

  // Minh: stand → carry → run
  const g = hipGround(mx);
  const minhPre = poseAt(t, [
    { f: 0, p: { x: mx, y: g - LEG_LEN * 0.95, scale: 0.95, facing: 1, yaw: 0.15, look: 0.3, legL: { a: -6, b: 0 }, legR: { a: 6, b: 0 }, expr: 'neutral', headTilt: 0, tilt: 2, sway: Math.sin(t * 0.12) * 2, armL: { a: 10, b: -8 }, armR: { a: 10, b: -8 } } },
    { f: 12, p: { armL: { a: -72, b: -42 }, armR: { a: -66, b: -38 }, headTilt: 4 }, ease: easeOut },
    { f: 30, p: { expr: 'worried', look: 0.6 } },
    { f: len, p: {} },
  ], basePose);
  const wpM = walkPose(mx, ph, hipGround, 0.95, { tilt: 13, headTilt: 6 }, 1);
  const minhRun: Pose = {
    ...wpM,
    armL: { a: -72 + Math.sin(ph) * 5, b: -42 },
    armR: { a: -66 - Math.sin(ph) * 5, b: -38 },
    ...faceAt(t, [[0, 'worried'], [70, 'neutral']]),
  };
  const minh = running ? blendPose(minhPre, minhRun, blend) : minhPre;

  // Tùng: stand → run, half a step ahead
  const txPre = lerp(495, 565, easeInOut(clamp(t / RUN)));
  const tungPre = { ...poseAt(t, [
    { f: 0, p: { x: txPre, y: hipGround(txPre) - LEG_LEN * 0.9, scale: 0.9, facing: 1, yaw: -0.15, look: 0.55, legL: { a: -6, b: 0 }, legR: { a: 6, b: 0 }, expr: 'happy', headTilt: -4, tilt: 2, sway: Math.sin(t * 0.14 + 1) * 2, armL: { a: 14, b: -10 }, armR: { a: 18, b: -12 } } },
    { f: 20, p: { armL: { a: 40, b: -20 }, armR: { a: -46, b: -18 }, headTilt: 8 }, ease: easeOut },
    { f: len, p: {} },
  ], basePose) };
  const wpT = walkPose(tx, ph + 0.9, hipGround, 0.9, { tilt: 11, headTilt: 5 }, 1);
  const tungRun: Pose = {
    ...wpT,
    armL: { a: 42 * Math.sin(ph + 0.9), b: 14 },
    armR: { a: -42 * Math.sin(ph + 0.9), b: 14 },
    ...faceAt(t, [[0, 'happy'], [len, 'happy']]),
  };
  const tung = running ? blendPose(tungPre, tungRun, blend) : tungPre;

  // Chi: standing tired → hoisted onto Minh's back (rise t≈10–22) → riding
  const chiStand = { ...idle(lerp(288, 300, easeInOut(clamp(t / 20))), hipGround(300) - LEG_LEN * 0.8, 0.8, { yaw: 0.3, look: 0.2, headTilt: 12, expr: 'tired', armL: { a: 12, b: -10 }, armR: { a: 14, b: -12 }, legL: { a: -8, b: 0 }, legR: { a: 8, b: 0 } }), ...faceAt(t, [[0, 'tired'], [len, 'tired']]) };
  const chiRideP = chiRide(minh, 15 + Math.sin(t * 0.11) * 3, Math.sin(t * 0.09) * 3, running ? Math.sin(t * 0.4) * 4 : 0);
  const rise = easeInOut(clamp((t - 9) / 13));
  const chi: Pose = t < 24 ? {
    ...chiRideP,
    x: lerp(chiStand.x, chiRideP.x, rise),
    y: lerp(chiStand.y, chiRideP.y, rise),
    scale: lerp(chiStand.scale, chiRideP.scale, rise),
    spin: lerp(0, chiRideP.spin, rise),
    headTilt: lerp(12, chiRideP.headTilt, rise),
    armL: { a: lerp(chiStand.armL.a, chiRideP.armL.a, rise), b: lerp(chiStand.armL.b, chiRideP.armL.b, rise) },
    armR: { a: lerp(chiStand.armR.a, chiRideP.armR.a, rise), b: lerp(chiStand.armR.b, chiRideP.armR.b, rise) },
    legL: { a: lerp(chiStand.legL.a, chiRideP.legL.a, rise), b: lerp(chiStand.legL.b, chiRideP.legL.b, rise) },
    legR: { a: lerp(chiStand.legR.a, chiRideP.legR.a, rise), b: lerp(chiStand.legR.b, chiRideP.legR.b, rise) },
    yaw: lerp(0.3, chiRideP.yaw ?? 0, rise),
    back: lerp(0, chiRideP.back ?? 0, rise),
    look: lerp(0.2, chiRideP.look, rise),
    expr: chiRideP.expr,
  } : chiRideP;

  return (
    <>
    <g transform={camT(
      kf(t, [[0, 720], [len, 1340]]),
      kf(t, [[0, 440], [55, 470], [len, 730]]),
      kf(t, [[0, 1.14], [55, 1.3], [len, 1.1]]),
    )}>
      <Stairwell t={t + 500} id="p4c2s14" />
      <SpeedLines x={mx} y={hipGround(mx) - 130} t={t} n={running ? 9 : 4} o={running ? 0.55 : 0.2} />
      <K.Actor look={CHI} pose={chi} shadow={0} />
      <K.Actor look={MINH} pose={minh} shadow={0.45} />
      <K.Actor look={TUNG} pose={tung} shadow={0.4} />
      <SpeedLines x={tx} y={hipGround(tx) - 120} t={t + 9} n={running ? 7 : 3} o={running ? 0.45 : 0.15} />
      <Banister />
    </g>
    {/* Say is screen-space: sibling AFTER the camT group, tail on Minh */}
    <Say x={730} y={96} tx={560} ty={140} text="Đi thôi!" at={26} until={44} t={t} fs={52} />
    </>
  );
};

// ---------- P4S15 (104f): "Không còn lực cản, không còn tiếng bíp vạt lỗi." ----------
// Pure speed on the bottom landing: bigger bound, denser streaks, the error buzzer "BÍP!" pops and
// is crossed out while the last rule-shimmer arc dies.
export const P4S15: React.FC<ShotProps> = ({ t, len }) => {
  const mx = kf(t, [[0, 1560], [len, 2120]]);
  const tx = mx + 140;
  const ph = mx * 0.095;
  const bound = Math.abs(Math.sin(ph)) * 13;
  const wpM = walkPose(mx, ph, hipGround, 0.95, { tilt: 16, headTilt: 7 }, 1);
  const minh: Pose = {
    ...wpM,
    y: wpM.y - bound,
    armL: { a: -72 + Math.sin(ph) * 6, b: -42 },
    armR: { a: -66 - Math.sin(ph) * 6, b: -38 },
    ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]),
  };
  const wpT = walkPose(tx, ph + 0.9, hipGround, 0.9, { tilt: 13, headTilt: 5 }, 1);
  const tung: Pose = {
    ...wpT,
    y: wpT.y - Math.abs(Math.sin(ph + 0.9)) * 15,
    armL: { a: 46 * Math.sin(ph + 0.9), b: 14 },
    armR: { a: -46 * Math.sin(ph + 0.9), b: 14 },
    ...faceAt(t, [[0, 'happy'], [len, 'happy']]),
  };
  const chi = chiRide(minh, 11 + Math.sin(t * 0.12) * 2, Math.sin(t * 0.33) * 5, Math.sin(t * 0.55) * 6);
  const bipK = spring(clamp((t - 14) / 10), { damping: 12, stiffness: 100 });
  const bipO = clamp((t - 14) / 8) * (1 - clamp((t - 55) / 22));
  const strike = clamp((t - 42) / 10);
  return (
    <g transform={camT(kf(t, [[0, 1680], [len, 1670]]), kf(t, [[0, 705], [len, 725]]), kf(t, [[0, 1.48], [len, 1.34]]))}>
      <Stairwell t={t + 560} id="p4c2s15" />
      {/* the penalty shimmer dies as they pass under it */}
      <RuleWall x0={mx - 620} y0={620} x1={mx + 260} y1={585} o={0.5 * (1 - easeIn(clamp((t - 6) / 30)))} t={t} />
      <SpeedLines x={mx} y={hipGround(mx) - 120} t={t} n={11} o={0.6} />
      <SpeedLines x={tx} y={hipGround(tx) - 110} t={t + 13} n={9} o={0.5} />
      {/* "BÍP!" — the error buzzer, popped then struck through */}
      <g transform={`translate(${mx + 330} ${hipGround(mx) - 330}) scale(${Math.max(0.01, bipK)})`} opacity={bipO}>
        <rect x={-92} y={-46} width={184} height={92} rx={20} fill="#B83E3B" stroke={INK} strokeWidth={5} />
        <circle cx={-46} cy={0} r={20} fill="none" stroke="#F4EEE0" strokeWidth={5} />
        <circle cx={-46} cy={0} r={6} fill="#F4EEE0" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${-18 + i * 12} ${-16 + i * 4} q 10 -8 20 0`} stroke="#F4EEE0" strokeWidth={4} fill="none" strokeLinecap="round" />
        ))}
        <text x={44} y={14} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={36} fontWeight={800} fill="#FFE9B0">BÍP!</text>
        {strike > 0 ? <line x1={-80} y1={34} x2={-80 + 160 * strike} y2={-30} stroke="#FFE9B0" strokeWidth={7} strokeLinecap="round" /> : null}
      </g>
      <K.Actor look={CHI} pose={chi} shadow={0} />
      <K.Actor look={MINH} pose={minh} shadow={0.4} />
      <K.Actor look={TUNG} pose={tung} shadow={0.4} />
      <Banister />
    </g>
  );
};

// ---------- P4S16 (123f): "Chỉ trong chưa đầy một phút, cả ba đã có mặt trước cửa phòng y tế." ----------
// Infirmary: custom open door stage-left, warm corridor light; the trio slides in, decelerates and
// stands catching breath in front of the "PHÒNG Y TẾ" sign — stopwatch reads 0:47.
const InfDoor: React.FC = () => (
  <g>
    {/* dark corridor beyond the door + warm spill into the room */}
    <rect x={70} y={400} width={190} height={500} fill="#101820" />
    <polygon points="260,430 260,870 760,1080 400,1080" fill="#F2D9A0" opacity={0.16} />
    <polygon points="260,430 260,870 430,930 330,930" fill="#F2D9A0" opacity={0.12} />
    {/* door panel swung open toward the viewer */}
    <g transform="translate(78 410) rotate(-22)">
      <rect x={0} y={0} width={176} height={492} fill="#5A6478" stroke={INK} strokeWidth={5} />
      <rect x={18} y={30} width={140} height={200} fill="#7A8AA0" stroke={INK} strokeWidth={4} />
      <rect x={18} y={260} width={140} height={200} fill="#4A5568" stroke={INK} strokeWidth={4} />
      <circle cx={150} cy={250} r={8} fill="#8A93AE" stroke={INK} strokeWidth={3} />
    </g>
    {/* frame + threshold */}
    <rect x={62} y={392} width={206} height={516} fill="none" stroke="#2C3640" strokeWidth={8} />
    <rect x={40} y={896} width={240} height={14} rx={4} fill="#3E4A56" />
    {/* "under a minute" stopwatch by the door */}
    <g transform="translate(340 330)">
      <circle r={36} fill="#1A0E0E" stroke="#FF4A3D" strokeWidth={5} />
      <text y={11} textAnchor="middle" fontFamily="monospace" fontSize={30} fontWeight={700} fill="#FF4A3D">0:47</text>
      <text y={-48} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={22} fill="#F4EEE0">chưa đầy 1 phút</text>
    </g>
  </g>
);

export const P4S16: React.FC<ShotProps> = ({ t, len }) => {
  const runK = easeOut(clamp(t / 72));
  const mx = lerp(-160, 430, runK);
  const tx = lerp(-40, 590, runK);
  const ph = walkPhase(mx, -160, 0.95);
  const heave = t > 78 ? Math.sin((t - 78) * 0.5) * 3.5 : 0;

  const wpM = walkPose(mx, ph, 960, 0.95, { tilt: 10, headTilt: 6 }, 1);
  const idleM: Pose = { ...idle(mx, 960 - LEG_LEN * 0.95, 0.95, { yaw: 0.15, look: 0.3, headTilt: 5, expr: 'tired', ...CARRY_ARMS, armL: { a: -70, b: -40 }, armR: { a: -64, b: -36 } }), ...faceAt(t, [[0, 'worried'], [90, 'tired'], [len, 'neutral']]) };
  const minh = blendPose(wpM, idleM, easeInOut(clamp((t - 74) / 9)));

  const wpT = walkPose(tx, ph + 1.2, 960, 0.9, { tilt: 9, headTilt: 4 }, 1);
  const idleT: Pose = { ...idle(tx, 960 - LEG_LEN * 0.9, 0.9, { yaw: -0.4, look: -0.3, headTilt: 4, expr: 'worried' }), ...faceAt(t, [[0, 'shock'], [60, 'worried'], [len, 'neutral']]) };
  const tung = blendPose(wpT, idleT, easeInOut(clamp((t - 74) / 9)));
  // Tùng braces a hand on the doorframe once stopped
  if (t > 92) { tung.armR = { a: -128, b: -25 }; tung.look = -0.55; tung.headTilt = 3; }

  const chi = chiRide({ ...minh, y: minh.y + heave }, 20 - runK * 8, Math.sin(t * 0.1) * 2);
  const minhF = { ...minh, y: minh.y + heave };
  const tungF = { ...tung, y: tung.y + heave };

  // breath puffs
  const puffs = [0, 1].map((i) => {
    const bt = (t * 0.55 + i * 17) % 34;
    return <circle key={i} cx={mx + 80 + bt * 1.8} cy={minh.y - 190 - bt * 0.9 + heave} r={7 + bt * 0.35} fill="#FFFFFF" opacity={clamp(1 - bt / 34) * 0.5 * clamp((t - 70) / 10)} />;
  });

  return (
    <g transform={camT(
      kf(t, [[0, 350], [45, 430], [len, 660]]),
      kf(t, [[0, 650], [60, 690], [len, 735]]),
      kf(t, [[0, 1.32], [55, 1.12], [len, 1.02]]),
    )}>
      <Infirmary t={t + 700} glow={1} />
      <InfDoor />
      <K.Actor look={CHI} pose={chi} shadow={0.3} />
      <K.Actor look={MINH} pose={minhF} shadow={0.45} />
      <K.Actor look={TUNG} pose={tungF} shadow={0.4} />
      {puffs}
    </g>
  );
};

// ---------- P4S17 (47f): "Chiều hôm đó," — dusk title card ----------
export const P4S17: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 1.02], [len, 1.09]]))}>
    <Yard t={t + 800} sky="dusk" glow={0.8} />
    {/* drifting pollen/petals for life behind the card */}
    {Array.from({ length: 9 }, (_, i) => {
      const px = (i * 223 + t * (14 + (i % 3) * 5)) % 2050 - 65;
      const py = 180 + ((i * 149) % 480) + Math.sin(t * 0.06 + i * 1.3) * 14;
      return <circle key={i} cx={px} cy={py} r={3 + (i % 3)} fill="#FFE9B0" opacity={0.28 + (i % 4) * 0.07} />;
    })}
    <TitleCard t={t} lines={['CHIỀU HÔM ĐÓ', '']} y={185} size={110} />
  </g>
);

// ---------- P4S18 (155f): principal pulls the PA plug, wipes the rule text off the board ----------
// Gate at dusk: OLD1 (suit = hiệu trưởng) reaches up to the PA control box on the flagpole,
// yanks the plug (spark, red LED dies), steps right and wipes the "BẢNG TIN TRƯỜNG" board on the
// perimeter wall with a cloth — the rule lines erase left→right.
const BulletinBoard: React.FC<{ wipe: number }> = ({ wipe }) => {
  const bw = 330, bh = 180;
  return (
    <g transform="translate(1735 645)">
      <rect x={-bw / 2 - 12} y={-bh / 2 - 12} width={bw + 24} height={bh + 24} rx={10} fill="#4A3A28" stroke={INK} strokeWidth={5} />
      <rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} rx={6} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
      <defs>
        <clipPath id="p4c2wipe"><rect x={-bw / 2 - 14} y={-bh / 2 - 14} width={(bw + 28) * wipe + 14} height={bh + 28} /></clipPath>
      </defs>
      <g clipPath="url(#p4c2wipe)">
        <text x={0} y={-bh / 2 + 44} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={36} fontWeight={700} fill="#B4543F">BẢNG TIN TRƯỜNG</text>
        <line x1={-bw / 2 + 30} y1={-bh / 2 + 60} x2={bw / 2 - 30} y2={-bh / 2 + 60} stroke={INK} strokeWidth={3} />
        {['NỘI QUY MỚI', '• CẤM ĂN VẶT', '• CẤM CHẠY', '• CẤM NÓI CHUYỆN'].map((s, i) => (
          <text key={i} x={-bw / 2 + 34} y={-bh / 2 + 98 + i * 34} fontFamily="'Segoe Print',cursive" fontSize={27} fill={INK}>{s}</text>
        ))}
      </g>
      {/* erased sheen + the cloth at the wipe front */}
      {wipe > 0.02 && wipe < 0.99 ? (
        <g>
          <rect x={-bw / 2} y={-bh / 2} width={bw * wipe} height={bh} fill="#FFFFFF" opacity={0.14} />
          <g transform={`translate(${-bw / 2 + bw * wipe} 6) rotate(-12)`}>
            <rect x={-24} y={-42} width={48} height={84} rx={10} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
            <path d="M -24 -20 q 24 12 48 0 M -24 8 q 24 12 48 0" stroke="#C9BFA8" strokeWidth={4} fill="none" />
          </g>
        </g>
      ) : null}
      {/* tape corners */}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
        <rect key={i} x={sx * (bw / 2 - 16) - 14} y={sy * (bh / 2 - 16) - 10} width={28} height={20} fill="#E8DCC4" opacity={0.8} transform={`rotate(${sx * sy * 30} ${sx * (bw / 2 - 16)} ${sy * (bh / 2 - 16)})`} />
      ))}
    </g>
  );
};

export const P4S18: React.FC<ShotProps> = ({ t, len }) => {
  const plugOn = t < 56;
  const wx = kf(t, [[0, 1400], [58, 1400], [102, 1640], [len, 1640]]);
  const wph = walkPhase(wx, 1400, 1.0);
  const wp = walkPose(wx, wph, 800, 1.0, {}, 1);
  // arm states: reach → yank → recover → board wipe
  const armR = t < 50
    ? { a: 72, b: -12 }
    : t < 58
      ? { a: 96 + Math.sin((t - 50) * 1.4) * 8, b: 6 }
      : t < 70
        ? { a: 34, b: -12 }
        : t < 106
          ? { a: 30, b: -16 }
          : { a: 30 + Math.sin(t * 0.5) * 5, b: -20 };
  const pr: Pose = {
    ...wp,
    armR,
    armL: t > 106 ? { a: 14, b: -10 } : { a: 10, b: -8 },
    look: 0.55,
    yaw: t > 100 ? 0.3 : wp.yaw,
    headTilt: t > 50 && t < 62 ? 6 : 2,
    expr: 'neutral',
  };
  const wipe = easeInOut(clamp((t - 110) / 38));
  const boxJit = t > 56 ? Math.exp(-(t - 56) / 9) * Math.sin((t - 56) * 1.1) * 7 : 0;
  const sparkO = t > 54 && t < 74 ? 1 - (t - 54) / 20 : 0;
  return (
    <g transform={camT(
      kf(t, [[0, 1330], [56, 1360], [106, 1610], [len, 1660]]),
      kf(t, [[0, 600], [56, 610], [106, 645], [len, 650]]),
      kf(t, [[0, 1.08], [56, 1.15], [106, 1.34], [len, 1.33]]),
    )}>
      <Gate t={t + 900} sky="dusk" alarm={plugOn ? 1 : 0} open={0} />
      {/* PA control box + plug on the flagpole */}
      <g transform={`translate(1550 ${592 + boxJit})`}>
        <rect x={-34} y={-24} width={68} height={48} rx={8} fill="#3A3468" stroke={INK} strokeWidth={4} />
        <circle cx={20} cy={0} r={7} fill={plugOn ? '#FF4A3D' : '#5A1E1A'} stroke={INK} strokeWidth={3} />
        {plugOn ? <Glow x={20} y={0} r={30} kind="red" o={0.5} /> : null}
        <path d="M -34 0 L -58 0 L -58 26 L -34 26" fill="none" stroke="#8A93AE" strokeWidth={5} />
        <rect x={-64} y={22} width={14} height={22} rx={4} fill="#C9BFA8" stroke={INK} strokeWidth={3} />
        <text x={0} y={-32} textAnchor="middle" fontFamily="monospace" fontSize={15} fill="#8B7BB8">PA</text>
      </g>
      {/* yank spark */}
      {sparkO > 0 ? (
        <g transform="translate(1548 585)" opacity={sparkO} stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round">
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2 + 0.3;
            const r0 = 26 + (1 - sparkO) * 26;
            return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * (r0 + 26)} y2={Math.sin(a) * (r0 + 26)} />;
          })}
        </g>
      ) : null}
      <BulletinBoard wipe={wipe} />
      <K.Actor look={OLD1} pose={pr} shadow={0.5} />
      {/* foreground bush silhouettes for depth */}
      <ellipse cx={120} cy={1090} rx={220} ry={60} fill="#2E2440" />
      <ellipse cx={1820} cy={1090} rx={200} ry={55} fill="#2A2038" />
      <Tag x={980} y={180} t={t - 96} text="RÚT PHÍCH PA" w={280} />
    </g>
  );
};

// ---------- P4S19 (69f): "Mọi thứ mới trở lại bình thường." ----------
// Gate wide and calm: doors open, speaker dark, flag waving; Minh and Tùng stroll out, relieved.
export const P4S19: React.FC<ShotProps> = ({ t, len }) => {
  const mx = kf(t, [[0, 360], [len, 760]]);
  const tx = mx + 165;
  const ph = mx * 0.075;
  const wpM = walkPose(mx, ph, 800, 0.95, { tilt: 3, headTilt: 2 }, 1);
  const minh: Pose = { ...wpM, ...faceAt(t, [[0, 'happy'], [len, 'happy']]) };
  const wpT = walkPose(tx, ph + 0.8, 800, 0.9, { tilt: 3 }, 1);
  const tung: Pose = {
    ...wpT,
    armR: t > 34 ? { a: -140, b: -20 } : { a: 26 * Math.sin(ph + 0.8), b: 12 },
    ...faceAt(t, [[0, 'neutral'], [20, 'happy'], [len, 'happy']]),
  };
  return (
    <g transform={camT(kf(t, [[0, 660], [len, 880]]), kf(t, [[0, 620], [len, 610]]), kf(t, [[0, 1.0], [len, 1.1]]))}>
      <Gate t={t + 950} sky="day" alarm={0} open={1} />
      <K.Actor look={MINH} pose={minh} shadow={0.45} />
      <K.Actor look={TUNG} pose={tung} shadow={0.4} />
      {/* drifting seeds/pollen for calm air */}
      {Array.from({ length: 7 }, (_, i) => {
        const px = (i * 271 + t * (10 + (i % 3) * 4)) % 2000 - 40;
        const py = 260 + ((i * 173) % 420) + Math.sin(t * 0.05 + i) * 12;
        return <circle key={i} cx={px} cy={py} r={3 + (i % 3)} fill="#FFF3C4" opacity={0.3} />;
      })}
      <Tag x={960} y={230} t={t - 6} text="BÌNH THƯỜNG" w={320} />
      {/* foreground grass tufts */}
      <path d="M 60 1080 q 6 -30 12 0 M 84 1080 q 6 -36 12 0 M 108 1080 q 6 -26 12 0" stroke="#3A5A38" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M 1790 1080 q 6 -30 12 0 M 1814 1080 q 6 -36 12 0 M 1838 1080 q 6 -26 12 0" stroke="#35502F" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
};

export const p4c2Shots: ShotMap = {
  P4S11, P4S12, P4S13, P4S14, P4S15, P4S16, P4S17, P4S18, P4S19,
};
