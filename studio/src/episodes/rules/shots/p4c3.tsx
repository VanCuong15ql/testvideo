import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import type { Pose } from '../../../engine';
import * as K from './common';

// Scene p4c3 — calm before the storm: Chi rests in the infirmary, then Tuesday morning
// arrives quiet at the gate. P4S20–P4S28.
// Sets: Infirmary (S20–S21), Yard (S22), Gate (S23–S28), all sky='morning'.
//
// Design note
// - Set inventory: Infirmary bed + window + door (S20–21); Yard facade/flag/sign (S22);
//   Gate wall/pillars/doors/flagpole/PA speaker/trash can (S23–28); HallClock insert (S24);
//   MilkCarton prop (S25–27); watch face drawn at Minh's wrist (S26); Thầy Hùng empty-handed (S28).
// - Depth layers: sky/wall bg → midground walkers & protagonists → foreground door jamb,
//   gate pillar edges, blurred leaf cluster (S23+). Characters never wrapped in transform <g>.
// - Blocking: Chi propped on bed left (x≈700), door right (x≈1700–1920); Minh enters left→
//   centre (x≈812) holding the milk carton low; Thầy Hùng waits right of centre (x≈1290)
//   facing Minh; background students flow through the gate on two depth lanes (y≈820 far,
//   y≈1000 near).
// - Keyframe budget (≥3 movers/shot): S20 breathing+light flicker+dust; S21 peekers bob+wave,
//   Chi smile+wave-back, dust; S22 title pop+flag+sun pulse+birds; S23 four walkers+flag+sun;
//   S24 camera push+second-hand sweep+glow pulse; S25 walk→stop+carton bob+flag; S26 wrist
//   raise+watch pop+two late walkers; S27 carton lift+sparkle+camera push; S28 Thầy sway+nod,
//   Minh relieved blink, distant walker.

const {
  MINH, TUNG, CHI, THAY, LOOKS,
  Infirmary, Gate, Yard, HallClock, MilkCarton,
  TitleCard, Tag, Glow, Sparkle, Dust, Foreground,
  camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, settle, spring,
  poseAt, faceAt, walkPose, walkPhase, handWorld, idle, Hero,
} = K;

// ---------- shared blocking ----------
// Infirmary: bed group sits at world (960,880); pillow/headboard on its left (~x 620-800).
const CHI_BED = { x: 700, y: 852, s: 0.9 };
// Gate walkway: characters' feet on the slab, y≈940 near / y≈810 far.
const GATE_Y = 940;

/** Blend two poses (walk → idle) over w∈[0,1]; keeps `a`'s facing/expr. */
const blendPose = (a: Pose, b: Pose, w: number): Pose => ({
  ...a,
  x: lerp(a.x, b.x, w),
  y: lerp(a.y, b.y, w),
  scale: lerp(a.scale, b.scale, w),
  tilt: lerp(a.tilt, b.tilt, w),
  headTilt: lerp(a.headTilt, b.headTilt, w),
  look: lerp(a.look, b.look, w),
  sway: lerp(a.sway, b.sway, w),
  armL: { a: lerp(a.armL.a, b.armL.a, w), b: lerp(a.armL.b, b.armL.b, w) },
  armR: { a: lerp(a.armR.a, b.armR.a, w), b: lerp(a.armR.b, b.armR.b, w) },
  legL: { a: lerp(a.legL.a, b.legL.a, w), b: lerp(a.legL.b, b.legL.b, w) },
  legR: { a: lerp(a.legR.a, b.legR.a, w), b: lerp(a.legR.b, b.legR.b, w) },
});

/** A small wristwatch face (6:55) that pops in at handWorld position. */
const WristWatch: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  if (t < 0) return null;
  const pop = backOut(clamp(t / 8));
  return (
    <g transform={`translate(${x} ${y}) scale(${s * Math.max(0.01, pop)})`}>
      <circle r={20} fill="#1A1230" stroke="#F4EEE0" strokeWidth={4} />
      <circle r={14} fill="#F4EEE0" />
      <line x1={0} y1={6} x2={0} y2={-7} stroke="#1A1230" strokeWidth={2.5} />
      <line x1={0} y1={6} x2={-5} y2={0} stroke="#B4543F" strokeWidth={2} />
      <circle r={2} fill="#1A1230" />
    </g>
  );
};

// ---------- P4S20: "Chị nằm nghỉ trên giường bệnh," ----------
// Slow push on Chi propped against the headboard, breathing easy, tired but peaceful.
export const P4S20: React.FC<ShotProps> = ({ t, len }) => {
  const breathe = Math.sin(t * 0.16);
  const face = faceAt(t, [[0, 'tired'], [len * 0.8, 'happy']]);
  const chi = poseAt(t, [
    {
      f: 0,
      p: idle(CHI_BED.x, CHI_BED.y + breathe * 3, CHI_BED.s, {
        tilt: -12, headTilt: 7, look: 0.15, squash: breathe * 0.015,
        armL: { a: 26, b: -34 }, armR: { a: 20, b: -40 },
      }),
    },
    { f: len * 0.6, p: { headTilt: 4, armR: { a: 16, b: -38 } } },
    { f: len, p: { headTilt: 2 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 830], [len, 760]]), kf(t, [[0, 660], [len, 620]]), kf(t, [[0, 1.02], [len, 1.22]]))}>
      <Infirmary t={t + 30} id="inf20" glow={0.9} />
      {/* blanket over her lap, rising with the breath */}
      <path
        d={`M 610 ${806 + breathe * 3} Q 800 ${792 + breathe * 3} 1030 ${812 + breathe * 3} L 1030 900 L 610 900 Z`}
        fill="#7FA8B8" stroke={K.INK} strokeWidth={4} opacity={0.96}
      />
      <path d="M 700 810 q 30 14 60 2 M 830 806 q 34 16 66 4" stroke="#5E8A9A" strokeWidth={5} fill="none" strokeLinecap="round" />
      <K.Hero look={CHI} pose={{ ...chi, ...face }} rimId="rimL" shadow={0.4} />
      {/* pale morning motes in the window shaft */}
      <Dust t={t} seed={20} x0={1250} y0={380} w={420} h={420} n={12} o={0.5} />
    </g>
  );
};

// ---------- P4S21: "đã qua cơn mệt mỏi, / khẽ mỉm cười khi thấy Minh và Tùng đứng lấp ló ngoài cửa." ----------
// Wider: the doorway on the right, Minh & Tùng peeking in, Chi's tired face softens to a smile.
export const P4S21: React.FC<ShotProps> = ({ t, len }) => {
  const breathe = Math.sin(t * 0.16);
  const face = faceAt(t, [[0, 'tired'], [46, 'happy'], [len, 'happy']]);
  const chi = poseAt(t, [
    {
      f: 0,
      p: idle(CHI_BED.x - 30, CHI_BED.y + breathe * 3, CHI_BED.s, {
        tilt: -12, headTilt: 7, look: 0.2,
        armL: { a: 26, b: -34 }, armR: { a: 20, b: -40 },
      }),
    },
    { f: 46, p: { look: 0.65, headTilt: 3 }, ease: easeOut },
    { f: 78, p: { armL: { a: -46, b: -52 } } }, // weak wave back
    { f: len, p: { armL: { a: -40, b: -48 } } },
  ]);
  // Minh & Tùng peek through the doorway — slide in from behind the jamb, Tùng waves.
  const peek = easeOut(clamp((t - 12) / 26));
  const tungWave = Math.sin(t * 0.45) * 14;
  const minh = idle(1760 - (1 - peek) * 90, 968, 0.6, {
    yaw: -0.5, look: -0.7, ...faceAt(t, [[0, 'happy'], [len, 'happy']]),
    armR: { a: -96 + tungWave * 0.4, b: -40 },
  });
  const tung = idle(1846 - (1 - peek) * 110, 978, 0.56, {
    yaw: -0.55, look: -0.7, headTilt: -6, ...faceAt(t, [[0, 'happy'], [len, 'happy']]),
    armR: { a: -118 + tungWave, b: -34 },
  });
  return (
    <g transform={camT(kf(t, [[0, 1010], [len, 860]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 0.92], [len, 1.12]]))}>
      <Infirmary t={t + 90} id="inf21" glow={0.85} />
      {/* doorway on the right wall — dark opening + frame, drawn before the peekers */}
      <g>
        <rect x={1696} y={368} width={224} height={536} fill="#141126" stroke={K.INK} strokeWidth={6} />
        <rect x={1712} y={384} width={192} height={504} fill="#1E1A30" />
        <rect x={1696} y={368} width={224} height={20} fill="#2E2850" />
        <rect x={1696} y={884} width={224} height={20} fill="#2E2850" />
        <rect x={1696} y={368} width={20} height={536} fill="#2E2850" />
        <rect x={1900} y={368} width={20} height={536} fill="#2E2850" />
        {/* warm hallway light spilling in */}
        <polygon points="1712,384 1904,384 1920,900 1696,900" fill="#F2B95C" opacity={0.10} />
      </g>
      {/* Chi on the bed, left */}
      <path
        d={`M 580 ${806 + breathe * 3} Q 770 ${792 + breathe * 3} 1000 ${812 + breathe * 3} L 1000 900 L 580 900 Z`}
        fill="#7FA8B8" stroke={K.INK} strokeWidth={4} opacity={0.96}
      />
      <K.Hero look={CHI} pose={{ ...chi, ...face }} rimId="rimL" shadow={0.4} />
      {/* the two boys in the doorway */}
      <K.Hero look={MINH} pose={minh} rimId="rimR" shadow={0.3} />
      <K.Hero look={TUNG} pose={tung} rimId="rimR" shadow={0.3} />
      <Dust t={t} seed={21} x0={1250} y0={380} w={420} h={420} n={12} o={0.45} />
      {/* blurred plant silhouette bottom-left for depth */}
      <Foreground blur={9}>
        <g transform="translate(120 1060)">
          <ellipse cx={0} cy={-140} rx={90} ry={150} fill="#101826" />
          <ellipse cx={-70} cy={-100} rx={60} ry={110} fill="#0C1420" />
        </g>
      </Foreground>
    </g>
  );
};

// ---------- P4S22: "Sáng thứ ba hôm sau," ----------
// Title over the quiet morning yard — sun low, flag waving, two birds crossing.
export const P4S22: React.FC<ShotProps> = ({ t, len }) => {
  const bird = (i: number) => {
    const bx = -140 + ((t * (1.1 + i * 0.3) + i * 620) % 2200);
    const by = 180 + i * 90 + Math.sin(t * 0.08 + i * 2) * 14;
    const flap = Math.sin(t * 0.5 + i * 3) * 7;
    return (
      <path key={i} d={`M ${bx - 16} ${by} Q ${bx - 6} ${by - 10 - flap} ${bx} ${by} Q ${bx + 6} ${by - 10 - flap} ${bx + 16} ${by}`}
        stroke="#1E1834" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.75} />
    );
  };
  return (
    <g transform={camT(kf(t, [[0, 940], [len, 970]]), kf(t, [[0, 600], [len, 560]]), kf(t, [[0, 0.92], [len, 1.04]]))}>
      <Yard t={t + 200} id="yd22" sky="morning" glow={1.1} />
      <TitleCard t={t} lines={['SÁNG THỨ BA', ''] as [string, string]} y={180} size={104} />
      {[0, 1].map(bird)}
    </g>
  );
};

// ---------- P4S23: "trường học lại nhộn nhịp như chưa từng có chuyện gì xảy ra." ----------
// The gate stands open; students stream through on two depth lanes, flag snapping, sun up.
const FLOW: { look: import('../../../engine').Look; x0: number; x1: number; y: number; d: number; v: number }[] = [
  { look: LOOKS.nina, x0: -160, x1: 2100, y: 830, d: 0, v: 0.85 },
  { look: LOOKS.sis, x0: 2100, x1: -160, y: 872, d: 18, v: 0.95 },
  { look: LOOKS.suit, x0: -160, x1: 2100, y: 950, d: 34, v: 1.05 },
  { look: LOOKS.pipHood, x0: 2100, x1: -160, y: 1008, d: 52, v: 1.15 },
  { look: LOOKS.mom, x0: -160, x1: 2100, y: 800, d: 66, v: 0.7 },
];

export const P4S23: React.FC<ShotProps> = ({ t, len }) => {
  const face = faceAt(t, [[0, 'happy'], [len, 'happy']]);
  return (
    <g transform={camT(kf(t, [[0, 920], [len, 1060]]), kf(t, [[0, 730], [len, 706]]), kf(t, [[0, 0.8], [len, 0.9]]))}>
      <Gate t={t + 120} id="gt23" sky="morning" open={1} alarm={0} />
      {/* students flowing through the gate, far lane first */}
      {FLOW.map((s, i) => {
        const dist = Math.abs(s.x1 - s.x0);
        const frames = dist / (s.v * 20);
        const p = clamp((t - s.d) / frames);
        if (p <= 0 || p >= 1) return null;
        const x = lerp(s.x0, s.x1, easeInOut(p));
        const sc = 0.62 + ((s.y - 780) / 240) * 0.42;
        const pose = walkPose(x, walkPhase(x, s.x0, sc), s.y, sc, { ...face }, s.x1 > s.x0 ? 1 : -1);
        return <K.Hero key={i} look={s.look} pose={pose} rimId="rimL" shadow={0.35} />;
      })}
      {/* drifting pollen in the morning light */}
      {Array.from({ length: 10 }, (_, i) => {
        const px = 200 + ((i * 211 + t * (6 + (i % 3) * 2)) % 1500);
        const py = 720 + ((i * 83 + Math.sin(t * 0.1 + i) * 30 + t * 3) % 300);
        return <circle key={i} cx={px} cy={py} r={2.5 + (i % 3)} fill="#FFE9B0" opacity={0.3 + (i % 4) * 0.08} />;
      })}
      {/* blurred foliage bottom-left for depth */}
      <Foreground blur={10}>
        <g transform="translate(60 1090)">
          <ellipse cx={0} cy={-160} rx={150} ry={190} fill="#0C1420" />
          <ellipse cx={110} cy={-110} rx={90} ry={140} fill="#0A1018" />
        </g>
      </Foreground>
    </g>
  );
};

// ---------- P4S24: "Đúng 6 giờ 55," ----------
// Motivated zoom: the wall clock on the gate pillar reads 6:55, second hand sweeping.
export const P4S24: React.FC<ShotProps> = ({ t, len }) => {
  const dim = easeIn(clamp(t / 14));
  const clkX = 1175, clkY = 545;
  const secA = t * 0.55;
  return (
    <g transform={camT(kf(t, [[0, 1010], [len, clkX]]), kf(t, [[0, 640], [len, clkY - 10]]), kf(t, [[0, 0.95], [len * 0.7, 2.6], [len, 2.75]]))}>
      <Gate t={t + 300} id="gt24" sky="morning" open={1} alarm={0} />
      <rect x={0} y={0} width={1920} height={1080} fill="#0E0C1E" opacity={0.34 * dim} />
      <Glow x={clkX} y={clkY} r={150} o={0.35} />
      <HallClock x={clkX} y={clkY} r={46} id="clk24" hh={6} mm={55} />
      {/* ticking second hand */}
      <line
        x1={clkX} y1={clkY + 6}
        x2={clkX + Math.sin(secA) * 30} y2={clkY - Math.cos(secA) * 30 + 6}
        stroke="#FF4A3D" strokeWidth={4} strokeLinecap="round"
      />
      <circle cx={clkX} cy={clkY} r={5} fill={K.INK} />
      <Tag x={clkX} y={clkY - 150} t={t - 22} text="6:55" w={140} />
    </g>
  );
};

// ---------- P4S25: "Minh có mặt ở cổng trường." ----------
// Minh walks in through the open gate, milk carton riding low in his right hand, and stops.
export const P4S25: React.FC<ShotProps> = ({ t, len }) => {
  const face = faceAt(t, [[0, 'neutral'], [30, 'happy'], [len, 'happy']]);
  const x = kf(t, [[0, 240], [len * 0.72, 812], [len, 812]]);
  const walk = walkPose(x, walkPhase(x, 240, 1.0), GATE_Y, 1.0, { ...face, armR: { a: 14, b: -14 } }, 1);
  const stand = idle(812, GATE_Y, 1.0, { yaw: 0.2, look: 0.25, ...face, armR: { a: 12, b: -16 } });
  const pose = blendPose(walk, stand, easeInOut(clamp((t - len * 0.68) / (len * 0.2))));
  const hp = handWorld(pose, 'R');
  return (
    <g transform={camT(kf(t, [[0, 640], [len, 850]]), kf(t, [[0, 660], [len, 640]]), kf(t, [[0, 0.95], [len, 1.1]]))}>
      <Gate t={t + 400} id="gt25" sky="morning" open={1} alarm={0} />
      {/* one late riser trickling in behind him, far lane */}
      {(() => {
        const lx = lerp(-160, 1500, clamp((t - 10) / 60));
        return lx > -160 && lx < 1900 ? (
          <Hero look={LOOKS.pipHood} pose={walkPose(lx, walkPhase(lx, -160, 0.62), 806, 0.62, { expr: 'neutral' }, 1)} rimId="rimL" shadow={0.3} />
        ) : null;
      })()}
      <K.Hero look={MINH} pose={pose} rimId="rimR" shadow={0.5} />
      {/* the milk carton for Chi, riding in his right hand */}
      <MilkCarton x={hp.x + 6} y={hp.y + 8} s={0.55} rot={-6 + Math.sin(t * 0.22) * 4} />
      <Foreground blur={10}>
        <g transform="translate(1900 1100)">
          <ellipse cx={0} cy={-120} rx={130} ry={160} fill="#0C1420" />
        </g>
      </Foreground>
    </g>
  );
};

// ---------- P4S26: "Sớm hơn mọi ngày hẳn 5 phút." ----------
// Minh checks his wristwatch — 6:55 — while the gate is still nearly empty behind him.
export const P4S26: React.FC<ShotProps> = ({ t, len }) => {
  const face = faceAt(t, [[0, 'happy'], [len, 'happy']]);
  const pose = poseAt(t, [
    { f: 0, p: idle(812, GATE_Y, 1.0, { yaw: 0.2, look: 0.2, ...face, armL: { a: 12, b: -10 }, armR: { a: 12, b: -16 } }) },
    { f: 14, p: { armL: { a: -108, b: -52 }, look: -0.45, headTilt: -6 }, ease: easeOut }, // wrist up to his face
    { f: len * 0.7, p: { headTilt: -2 } },
    { f: len, p: { armL: { a: -96, b: -46 } } },
  ]);
  const lw = handWorld(pose, 'L');
  const watchT = t - 20;
  return (
    <g transform={camT(kf(t, [[0, 880], [len, 850]]), kf(t, [[0, 630], [len, 610]]), kf(t, [[0, 1.12], [len, 1.3]]))}>
      <Gate t={t + 500} id="gt26" sky="morning" open={1} alarm={0} />
      {/* the usual crowd hasn't arrived yet — two stragglers far behind */}
      {[
        { x: lerp(-160, 700, clamp((t - 20) / 70)), y: 806, s: 0.6, dl: 0 },
        { x: lerp(2100, 1250, clamp((t - 34) / 60)), y: 792, s: 0.56, dl: 1 },
      ].map((w, i) => (
        w.x > -170 && w.x < 1900 ? (
          <K.Hero key={i} look={i ? LOOKS.sis : LOOKS.nina} pose={walkPose(w.x, walkPhase(w.x, i === 0 ? -160 : 2100, w.s), w.y, w.s, { expr: 'neutral' }, i === 0 ? 1 : -1)} rimId="rimL" shadow={0.25} />
        ) : null
      ))}
      <K.Hero look={MINH} pose={pose} rimId="rimR" shadow={0.5} />
      <WristWatch x={lw.x - 4} y={lw.y - 6} t={watchT} s={0.9} />
      <Tag x={640} y={430} t={t - 34} text="SỚM 5 PHÚT" w={230} />
    </g>
  );
};

// ---------- P4S27: "Trên tay cầm thấy một hộp sữa tươi cho chi." ----------
// Push in on the carton as Minh lifts it — the label reads SỮA, a sparkle pops.
export const P4S27: React.FC<ShotProps> = ({ t, len }) => {
  const face = faceAt(t, [[0, 'happy'], [len, 'happy']]);
  const pose = poseAt(t, [
    { f: 0, p: idle(880, GATE_Y, 1.0, { yaw: 0.15, look: 0.3, ...face, armR: { a: 14, b: -16 } }) },
    { f: 16, p: { armR: { a: 108, b: -52 }, look: 0.15 }, ease: easeOut }, // raise the carton
    { f: len, p: { armR: { a: 100, b: -46 } } },
  ]);
  const hp = handWorld(pose, 'R');
  const cx = kf(t, [[0, 900], [len, 965]]);
  const cy = kf(t, [[0, 660], [len, 745]]);
  const zoom = kf(t, [[0, 1.05], [len * 0.65, 1.45], [len, 1.6]]);
  return (
    <g transform={camT(cx, cy, zoom)}>
      <Gate t={t + 600} id="gt27" sky="morning" open={1} alarm={0} />
      <K.Hero look={MINH} pose={pose} rimId="rimR" shadow={0.5} />
      <MilkCarton x={hp.x + 4} y={hp.y - 4} s={0.62} rot={-14 + Math.sin(t * 0.25) * 5} />
      <Sparkle x={hp.x + 4} y={hp.y - 26} t={t - 34} s={0.9} />
      <Tag x={1250} y={330} t={t - 42} text="CHO CHI" w={180} />
      <Glow x={960} y={430} r={420} o={0.12} />
    </g>
  );
};

// ---------- P4S28: "Thầy Hùng đứng ngay cổng, / không còn lăm lăm cuốn sổ đầu bài nữa." ----------
// Two-shot at the gate: Thầy Hùng stands easy, hands free, giving the smallest of nods;
// Minh watches him pass, relief settling in.
export const P4S28: React.FC<ShotProps> = ({ t, len }) => {
  const minhFace = faceAt(t, [[0, 'neutral'], [58, 'happy'], [len, 'happy']]);
  const thayFace = faceAt(t, [[0, 'neutral'], [len * 0.72, 'happy']]);
  const minh = poseAt(t, [
    { f: 0, p: idle(860, GATE_Y + 4, 1.0, { yaw: 0.25, look: 0.5, ...minhFace, armR: { a: 12, b: -16 } }) },
    { f: len, p: { headTilt: 3 } },
  ]);
  // hands free — clasped loosely in front, weight even; the nod dips at ~f88
  const thay = poseAt(t, [
    { f: 0, p: idle(1290, GATE_Y - 2, 0.98, { facing: -1, yaw: 0.2, look: -0.45, ...thayFace, armL: { a: 16, b: -52 }, armR: { a: 20, b: -46 }, headTilt: 0 }) },
    { f: 66, p: { headTilt: 0 } },
    { f: 88, p: { headTilt: 9 }, ease: easeInOut },  // the small nod
    { f: 112, p: { headTilt: 2 } },
    { f: len, p: {} },
  ]);
  // one student drifting past far behind
  const lx = lerp(-160, 1700, clamp((t - 15) / (len - 20)));
  const walker = lx > -160 && lx < 1900 ? (
    <K.Hero look={LOOKS.suit} pose={walkPose(lx, walkPhase(lx, -160, 0.6), 806, 0.6, { expr: 'neutral' }, 1)} rimId="rimL" shadow={0.25} />
  ) : null;
  return (
    <g transform={camT(kf(t, [[0, 1010], [len, 1075]]), kf(t, [[0, 680], [len, 664]]), kf(t, [[0, 0.88], [len, 0.98]]))}>
      <Gate t={t + 700} id="gt28" sky="morning" open={1} alarm={0} />
      {walker}
      <K.Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
      <K.Hero look={THAY} pose={thay} rimId="rimL" shadow={0.5} />
      {/* faint warm halo where the grade book used to live — now just empty air */}
      <Glow x={1330} y={830} r={90} o={0.10 + 0.05 * Math.sin(t * 0.2)} />
    </g>
  );
};

export const p4c3Shots: ShotMap = {
  P4S20, P4S21, P4S22, P4S23, P4S24, P4S25, P4S26, P4S27, P4S28,
};
