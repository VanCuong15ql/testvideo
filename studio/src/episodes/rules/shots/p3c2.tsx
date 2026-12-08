import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p3c2 — permission granted: the lock clicks, Minh shoulders Chi into the
// hallway, then PHỊCH — both boys' shoes glue to the corridor floor like 502 and
// he has to moon-walk. P3S11–P3S20.
//
// DESIGN NOTE
// Sets: S11–S13 = Classroom (`Cls`, morning light, chalk NỘI QUY board, custom
// classroom door drawn on the back wall at x1340–1490). S14–S20 = Hallway
// (`Hallway` + `HallForeground`, dusk shafts/dust/clock). Depth: bg = set walls
// + floor + door; mid = characters + glue marks; fg = HallForeground / speed
// lines. Blocking: Minh exits the door (world ~1125,880) and moon-walks LEFT
// (facing -1) down the corridor; Tùng follows from the door side (right).
// Keyframe budget per shot >= 3 movers: pose keys, camera drift/pan, door swing,
// splat pops, elastic strands, particles, set flicker/dust.

const {
  MINH, TUNG, CHI, COGIAO, Cls, CLS_PODIUM, Hallway, HallForeground,
  idle, poseAt, faceAt, walkPose, walkPhase, travel, joints, toWorld, camT,
  kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, settle, spring, shake, rnd,
  Say, GlueSplat, Glow, FloatLabel, INK,
} = K;

// ---------- shared geometry ----------
const GND = 880;                       // hallway floor line under feet (near plane)
const CLS_DOOR = { x: 1340, y: 360, w: 150, h: 345 }; // classroom door, back wall
const chalkRules = (
  <g fill="#EDEFE6" fontFamily="'Segoe Print',cursive" opacity={0.92}>
    <text x={740} y={282} textAnchor="middle" fontSize={46} fontWeight={700}>NỘI QUY</text>
    <text x={740} y={352} textAnchor="middle" fontSize={30}>1. Đúng giờ</text>
    <text x={740} y={402} textAnchor="middle" fontSize={30}>2. Không chạy nhảy</text>
    <text x={740} y={452} textAnchor="middle" fontSize={30}>3. Giữ trật tự</text>
  </g>
);

/** World position of a foot (ankle + sole offset) for glue strands/anchors. */
const footOf = (p: Pose, side: 'L' | 'R'): { x: number; y: number } => {
  const j = joints(p);
  const e = side === 'L' ? j.legL : j.legR;
  return toWorld(p, { x: e.end.x + p.facing * 4, y: e.end.y + 10 });
};

/** Yellow 502 blob cluster — the glue spot left on the tile. */
const GluePatch: React.FC<{ x: number; y: number; s?: number; o?: number; seed?: number }> = ({ x, y, s = 1, o = 1, seed = 0 }) => (
  <g opacity={o}>
    <GlueSplat x={x} y={y} s={s} rot={((seed * 37) % 50) - 25} o={1} />
    <GlueSplat x={x + ((rnd(seed, 1) - 0.5) * 46) * s} y={y + (8 + rnd(seed, 2) * 18) * s} s={s * 0.55} rot={((seed * 53) % 60) - 30} o={0.9} />
    <circle cx={x + ((rnd(seed, 3) - 0.5) * 70) * s} cy={y + (14 + rnd(seed, 4) * 12) * s} r={4.5 * s} fill="#D4922A" opacity={0.85} />
    <circle cx={x + ((rnd(seed, 5) - 0.5) * 90) * s} cy={y + (10 + rnd(seed, 6) * 16) * s} r={3 * s} fill="#D4922A" opacity={0.7} />
  </g>
);

/** A shoe silhouette left glued to the floor (flat-ish, reads as the stuck shoe). */
const StuckShoe: React.FC<{ x: number; y: number; s?: number; rot?: number; facing?: 1 | -1; color: string; o?: number }> = ({ x, y, s = 1, rot = 0, facing = 1, color, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * facing} ${s})`} opacity={o}>
    <path d="M -24 2 L 28 2 Q 33 2 33 7 L 30 13 Q 2 17 -26 13 Q -30 7 -24 2 Z" fill="#191222" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M -22 -4 Q -24 4 -14 6 L 25 6 Q 31 2 29 -9 Q 21 -17 2 -17 L -13 -17 Q -20 -15 -22 -4 Z" fill={color} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M -18 1 L 24 1" stroke="rgba(255,255,255,0.5)" strokeWidth={4} strokeLinecap="round" />
  </g>
);

/** Stretchy 502 strand between a lifted foot and its glued anchor. */
const Strand: React.FC<{ x1: number; y1: number; x2: number; y2: number; o?: number; w?: number }> = ({ x1, y1, x2, y2, o = 1, w = 7 }) => {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const sag = Math.min(34, len * 0.14);
  const cx = (x1 + x2) / 2 - (dy / len) * sag;
  const cy = (y1 + y2) / 2 + (dx / len) * sag + sag * 0.5;
  const d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke="#F2B95C" strokeWidth={w} strokeLinecap="round" opacity={0.9} />
      <path d={d} fill="none" stroke="#FFE9B0" strokeWidth={w * 0.38} strokeLinecap="round" />
    </g>
  );
};

/** Both feet of one stuck character: splat + stuck shoe at the anchor, strand if the foot strays. */
const StuckPair: React.FC<{ pose: Pose; refPose: Pose; color: string; seed?: number; pop?: number }> = ({ pose, refPose, color, seed = 0, pop = 1 }) => {
  const sc = Math.max(0.01, backOut(clamp(pop)));
  return (
    <g>
      {(['L', 'R'] as const).map((side, i) => {
        const a = footOf(refPose, side);
        const f = footOf(pose, side);
        const d = Math.hypot(f.x - a.x, f.y - a.y);
        return (
          <g key={side}>
            <g transform={`translate(${a.x} ${a.y + 2}) scale(${sc})`}>
              <GluePatch x={0} y={0} s={1} seed={seed + i * 11} />
              <StuckShoe x={0} y={-12} s={0.95} rot={i ? 7 : -7} facing={pose.facing} color={color} />
            </g>
            {d > 12 ? <Strand x1={f.x} y1={f.y - 8} x2={a.x} y2={a.y - 4} o={clamp((d - 12) / 42) * 0.85} w={6 + Math.min(5, d * 0.05)} /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** Glue trail for the moon walk: splats at every past landing, stuck shoe at the latest anchor, elastic strand to the live foot. */
const GlueTrail: React.FC<{
  t: number; pose: Pose; poseAtT: (ta: number) => Pose; period: number;
  land: { L: number; R: number }; shoe: string; seed?: number; max?: number;
}> = ({ t, pose, poseAtT, period, land, shoe, seed = 0, max = 8 }) => {
  const out: React.ReactNode[] = [];
  (['L', 'R'] as const).forEach((side, si) => {
    const off = land[side];
    let ta = off + period * Math.floor((t - off) / period);
    if (ta < 0) ta = 0;
    const a = footOf(poseAtT(ta), side);
    const f = footOf(pose, side);
    const d = Math.hypot(f.x - a.x, f.y - a.y);
    for (let k = 0; k < max; k++) {
      const tk = ta - k * period;
      if (tk < -1) break;
      const fp = footOf(poseAtT(Math.max(0, tk)), side);
      out.push(<GluePatch key={`${side}-s${k}`} x={fp.x} y={fp.y + 3} s={0.95 - k * 0.07} o={clamp(0.95 - k * 0.11)} seed={seed + si * 13 + k * 3} />);
    }
    const pop = Math.max(0.01, backOut(clamp((t - ta) / 8)));
    out.push(
      <g key={`${side}-shoe`} transform={`translate(${a.x} ${a.y - 10}) scale(${pop})`}>
        <StuckShoe x={0} y={0} s={0.95} rot={si ? 6 : -6} facing={pose.facing} color={shoe} o={0.95} />
      </g>,
    );
    if (d > 14) {
      out.push(<Strand key={`${side}-st`} x1={f.x} y1={f.y - 8} x2={a.x} y2={a.y - 4} o={clamp((d - 14) / 55) * 0.9} w={6 + Math.min(6, d * 0.05)} />);
    }
  });
  return <g>{out}</g>;
};

/** Radial dust/spark burst for the PHỊCH impact. */
const ImpactBurst: React.FC<{ x: number; y: number; t: number; at: number; seed?: number }> = ({ x, y, t, at, seed = 0 }) => {
  const u = t - at;
  if (u < 0 || u > 26) return null;
  const o = clamp(1 - u / 24);
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={8 + u * 5.5} fill="none" stroke="#FFE9B0" strokeWidth={6} />
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 9) * Math.PI * 2 + rnd(seed, i);
        const r = 14 + u * (3 + rnd(seed + 1, i) * 4.5);
        return <line key={i} x1={x + Math.cos(a) * r * 0.4} y1={y + Math.sin(a) * r * 0.4} x2={x + Math.cos(a) * r} y2={y + Math.sin(a) * r} stroke={i % 3 ? '#F2B95C' : '#FFE9B0'} strokeWidth={5} strokeLinecap="round" />;
      })}
      {Array.from({ length: 6 }).map((_, i) => {
        const a = rnd(seed + 2, i) * Math.PI * 2;
        const r = 18 + u * (4 + rnd(seed + 3, i) * 5);
        return <circle key={`d${i}`} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r * 0.55 - 8} r={3 + rnd(seed + 4, i) * 4} fill="#C9BFA8" opacity={0.85} />;
      })}
    </g>
  );
};

/** The classroom door on the back wall — panel swings open on `open` (0..1), lock clicks at clickAt. */
const ClassDoor: React.FC<{ open: number; t: number; clickAt?: number }> = ({ open, t, clickAt = -999 }) => {
  const { x, y, w, h } = CLS_DOOR;
  const lit = clamp((open - 0.55) / 0.45);
  const lx = x + w - 3, ly = y + h * 0.52 + 20;
  const u = t - clickAt;
  return (
    <g>
      {/* doorway recess + frame */}
      <rect x={x} y={y} width={w} height={h} fill="#171330" stroke={INK} strokeWidth={6} />
      {lit > 0 ? (
        <polygon points={`${x + 6},${y + 150} ${x + w - 6},${y + 150} ${x + w + 80},${y + h + 70} ${x - 70},${y + h + 70}`} fill="#F6C87A" opacity={0.3 * lit} />
      ) : null}
      {/* door panel hinged on the left */}
      <g transform={`translate(${x} ${y}) scale(${Math.max(0.05, 1 - open * 0.92)} 1)`}>
        <rect x={0} y={0} width={w} height={h} fill="#4A4290" stroke="#221D3C" strokeWidth={5} />
        <rect x={12} y={12} width={w - 24} height={h - 24} fill="none" stroke="#2C2650" strokeWidth={4} />
        <rect x={w - 36} y={h * 0.44} width={16} height={36} rx={6} fill="#8A93AE" stroke={INK} strokeWidth={3} />
      </g>
      {/* lock plate on the frame */}
      <rect x={x + w - 18} y={y + h * 0.52 - 6} width={30} height={46} rx={7} fill="#8A93AE" stroke={INK} strokeWidth={3} />
      <circle cx={lx} cy={ly - 6} r={5.5} fill={INK} />
      {/* the click: spark + ring + label */}
      {u > 0 && u < 24 ? (
        <g transform={`translate(${lx} ${ly - 6})`} opacity={clamp(1 - u / 22)}>
          <circle r={9 + u * 2.4} fill="none" stroke="#FFE9B0" strokeWidth={5} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
            const r = (a * Math.PI) / 180;
            return <line key={a} x1={Math.cos(r) * 15} y1={Math.sin(r) * 15} x2={Math.cos(r) * (26 + u * 1.4)} y2={Math.sin(r) * (26 + u * 1.4)} stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" />;
          })}
        </g>
      ) : null}
      {u > 0 && u < 40 ? <FloatLabel x={lx + 60} y={ly - 70} t={u} text="tách!" color="#FFE9B0" size={50} /> : null}
    </g>
  );
};

/** Chi limp on Minh's back — derived from his pose so she rides the bounce. */
const chiOnBack = (p: Pose, t = 0): Pose =>
  idle(p.x + (p.facing === 1 ? -16 : 16), p.y - 122 + Math.sin(t * 0.22) * 3, p.scale * 0.8, {
    facing: p.facing as 1 | -1,
    expr: 'dizzy',
    tilt: 9,
    headTilt: 16,
    look: -0.3,
    armL: { a: 66, b: -20 },
    armR: { a: 74, b: -14 },
    legL: { a: 14, b: -14 },
    legR: { a: -14, b: 16 },
    yaw: 0.15,
  });

/** Stuck stance facing the direction of travel (used S16–S20 before moon-walking). */
const stuckPose = (x: number, y: number, s: number, look = -0.4): Pose =>
  idle(x, y, s, {
    facing: -1,
    yaw: -0.35,
    look,
    headTilt: 8,
    legL: { a: -36, b: -14 },
    legR: { a: 32, b: -16 },
    armL: { a: -56, b: -34 },
    armR: { a: -62, b: -30 },
    expr: 'worried',
  });

// ---------- P3S11: "Mình hét lên. / Được, được, cô cho phép hai em." ----------
export const P3S11: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 1040], [len, 1230]]);
  const cy = kf(t, [[0, 605], [len, 568]]);
  const s = kf(t, [[0, 1.04], [len, 1.16]]);
  const w2s = (wx: number, wy: number): [number, number] => [(wx - cx) * s + 960, (wy - cy) * s + 540];
  const [tx, ty] = w2s(CLS_PODIUM.x, CLS_PODIUM.y - 160 * CLS_PODIUM.s);

  const mx = kf(t, [[0, 1005], [len, 1015]]);
  const minh = poseAt(t, [
    { f: 0, p: idle(mx, 802, 1.0, { yaw: 0.45, look: 0.75, headTilt: 3, armL: { a: 14, b: -12 }, armR: { a: 14, b: -12 } }) },
    { f: 15, p: { armR: { a: 150, b: -16 }, armL: { a: 34, b: -22 }, headTilt: -10, look: 0.85 }, ease: easeOut },
    { f: 52, p: { armR: { a: 28, b: -34 }, armL: { a: 18, b: -14 }, headTilt: 2, look: 0.7 }, ease: easeInOut },
    { f: len, p: { armR: { a: 42, b: -38 }, headTilt: 5 } },
  ]);
  const chi = idle(878, 850, 0.86, {
    tilt: 9, headTilt: 14, look: -0.3,
    armL: { a: 24, b: -40 }, armR: { a: 30, b: -44 },
    legL: { a: -14, b: 0 }, legR: { a: 18, b: 8 },
  });
  const co = poseAt(t, [
    { f: 0, p: idle(CLS_PODIUM.x, CLS_PODIUM.y, CLS_PODIUM.s, { facing: -1, yaw: -0.35, look: -0.5, armL: { a: 12, b: -10 }, armR: { a: 12, b: -10 } }) },
    { f: 62, p: { armR: { a: 38, b: -48 }, headTilt: -5 }, ease: easeOut },
    { f: len, p: { armR: { a: 30, b: -52 }, headTilt: -3 } },
  ]);
  return (
    <g transform={camT(cx, cy, s)}>
      <Cls t={t} id="p3c2a" board={chalkRules} time="morning" />
      <K.Hero look={COGIAO} pose={{ ...co, ...faceAt(t, [[0, 'neutral'], [63, 'happy'], [len, 'happy']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={CHI} pose={{ ...chi, y: chi.y + Math.sin(t * 0.14) * 2.5, ...faceAt(t, [[0, 'dizzy'], [len, 'dizzy']]) }} rimId="rimR" shadow={0.45} />
      <K.Hero look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'worried'], [18, 'shock'], [56, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      {/* teacher's quoted permission */}
      <Say x={tx} y={ty - 185} tx={tx} ty={ty} text="Được, được," at={63} until={86} t={t} fs={40} />
      <Say x={tx - 30} y={ty - 150} tx={tx} ty={ty} text="Cô cho phép hai em!" at={88} until={len} t={t} fs={40} />
    </g>
  );
};

// ---------- P3S12: "khóa cửa bật mở cái tách." ----------
export const P3S12: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 1170], [len, 1305]]);
  const cy = kf(t, [[0, 632], [len, 598]]);
  const s = kf(t, [[0, 1.1], [len, 1.3]]);
  const open = clamp(spring(t - 73, { damping: 12, stiffness: 100 }), 0, 1);
  const mx = kf(t, [[0, 1100], [70, 1232], [len, 1242]]);
  const minh = poseAt(t, [
    { f: 0, p: idle(mx, 800, 1.0, { yaw: 0.35, look: 0.7, armL: { a: 14, b: -12 }, armR: { a: 14, b: -12 } }) },
    { f: 62, p: { armR: { a: 64, b: -28 }, headTilt: 5 }, ease: easeOut },
    { f: len, p: { armR: { a: 56, b: -34 }, headTilt: 8, look: 0.75 } },
  ]);
  const chiX = kf(t, [[0, 982], [len, 1108]]);
  const chi = idle(chiX, 838, 0.88, {
    tilt: 9, headTilt: 15, look: -0.3,
    armL: { a: 26, b: -42 }, armR: { a: 32, b: -46 },
    legL: { a: -16, b: 0 }, legR: { a: 20, b: 8 },
  });
  const co = poseAt(t, [
    { f: 0, p: idle(CLS_PODIUM.x, CLS_PODIUM.y, CLS_PODIUM.s, { facing: -1, yaw: -0.35, look: -0.5 }) },
    { f: 40, p: { armR: { a: 20, b: -20 }, headTilt: 0 } },
    { f: len, p: { armR: { a: 12, b: -12 } } },
  ]);
  return (
    <g transform={camT(cx, cy, s)}>
      <Cls t={t + 30} id="p3c2b" board={chalkRules} time="morning" />
      <ClassDoor open={open} t={t} clickAt={73} />
      <K.Hero look={COGIAO} pose={{ ...co, ...faceAt(t, [[0, 'happy'], [len, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={CHI} pose={{ ...chi, y: chi.y + Math.sin(t * 0.14) * 2.5, ...faceAt(t, [[0, 'dizzy'], [len, 'dizzy']]) }} rimId="rimR" shadow={0.45} />
      <K.Hero look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'worried'], [76, 'happy'], [len, 'happy']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// ---------- P3S13: "Mình xốc Chi lên lưng, định lao ra hành lang." ----------
export const P3S13: React.FC<ShotProps> = ({ t, len }) => {
  const mx = kf(t, [[0, 1000], [len, 1332]], easeIn);
  const run = travel(t, 1000, 1332, { f0: 0, f1: len, ground: GND - 4, scale: 1.02, facing: 1, extra: {
    tilt: 7, headTilt: -6, look: 0.9,
    armL: { a: -52, b: -32 }, armR: { a: -58, b: -28 },
  } });
  const minh = { ...run, ...faceAt(t, [[0, 'worried'], [len * 0.7, 'shock'], [len, 'shock']]) };
  const cx = kf(t, [[0, 1160], [len, 1425]]);
  return (
    <g transform={camT(cx, 622, 1.1)}>
      <Cls t={t + 60} id="p3c2c" board={chalkRules} time="morning" />
      <ClassDoor open={1} t={t} clickAt={-999} />
      {/* speed lines trailing behind the run */}
      {[-1, 0, 1].map((i) => (
        <line key={i} x1={mx - 130 - i * 34} y1={minh.y - 60 + i * 46} x2={mx - 210 - i * 46} y2={minh.y - 60 + i * 46}
          stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={0.45 * clamp(1 - t / (len * 0.4))} />
      ))}
      <K.Hero look={CHI} pose={chiOnBack(minh, t)} rimId="rimR" shadow={0.4} />
      <K.Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// ---------- P3S14: "Nhưng cậu vừa nhấc chân định chạy thì..." ----------
export const P3S14: React.FC<ShotProps> = ({ t, len }) => {
  const mx = kf(t, [[0, 1142], [len, 950]], easeIn);
  const p = walkPose(mx, 50.5 + (Math.abs(mx - 1142) / 115) * Math.PI, GND, 1.0, {
    tilt: -7, headTilt: -5, look: -0.7,
    armL: { a: -36, b: -46 }, armR: { a: -42, b: -42 },
  }, -1);
  // lunge: front leg reaches, back leg pushes off, body pitches into the stride
  const u = easeIn(clamp((t - 68) / 30));
  p.legL = { a: lerp(p.legL.a, 74, u), b: lerp(p.legL.b, -38, u) };
  p.legR = { a: lerp(p.legR.a, -82, u), b: lerp(p.legR.b, 52, u) };
  p.tilt = lerp(p.tilt, -17, u);
  p.y -= u * 16;
  p.headTilt = lerp(p.headTilt, -12, u);
  const minh = { ...p, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) };
  // Tùng still back by the door, picking up speed
  const tung = t > 42 ? travel(t, 1420, 1190, { f0: 42, f1: len, ground: 812, scale: 0.72, facing: -1, extra: { look: -0.6 } }) : null;
  const cx = kf(t, [[0, 1078], [len, 1008]]);
  const cy = kf(t, [[0, 716], [len, 692]]);
  const s = kf(t, [[0, 1.02], [len, 1.3]]);
  return (
    <g transform={camT(cx, cy, s)}>
      <Hallway t={t} door="open" />
      {/* motion lines trailing right (he's diving left) */}
      {[0, 1, 2].map((i) => (
        <line key={i} x1={mx + 80 + i * 34} y1={p.y - 90 + i * 52} x2={mx + 190 + i * 52} y2={p.y - 90 + i * 52}
          stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={0.5 * clamp(t / 14)} />
      ))}
      {tung ? <K.Hero look={TUNG} pose={{ ...tung, ...faceAt(t, [[42, 'shock'], [len, 'shock']]) }} rimId="rimR" shadow={0.4} /> : null}
      <K.Hero look={CHI} pose={chiOnBack(minh, t)} rimId="rimR" shadow={0.4} />
      <K.Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P3S15: "PHỊCH." ----------
export const P3S15: React.FC<ShotProps> = ({ t, len }) => {
  const AT = 17;
  const minhPose = (ta: number): Pose => {
    const x = kf(ta, [[0, 950], [AT, 934], [len, 931]]);
    const ph = 100.4 + walkPhase(x, 950, 1.0);
    const p = walkPose(x, ph, GND, 1.0, {
      tilt: -9, headTilt: -6, look: -0.7,
      armL: { a: -38, b: -48 }, armR: { a: -44, b: -44 },
    }, -1);
    if (ta > AT) {
      const u = clamp((ta - AT) / 5);
      const j = settle(ta - AT, 9, 1.15, 9);
      p.tilt += j * 0.5 - u * 5;
      p.y += j * 0.6 + u * 4;
      p.armL = { a: lerp(p.armL.a, 128, u), b: lerp(p.armL.b, -32, u) };
      p.armR = { a: lerp(p.armR.a, 150, u), b: lerp(p.armR.b, -26, u) };
      p.headTilt += u * 9;
    }
    return p;
  };
  const minh = { ...minhPose(t), ...faceAt(t, [[0, 'shock'], [AT + 4, 'worried'], [len, 'worried']]) };
  const ref = minhPose(AT);
  // Tùng charging in from the door side
  const tung = travel(t, 1360, 1150, { f0: 0, f1: len, ground: 858, scale: 0.9, facing: -1, extra: { look: -0.6, tilt: -6 } });
  const sh = shake(t, AT, 12, 13);
  const cx = kf(t, [[0, 990], [len, 978]]);
  const cy = kf(t, [[0, 722], [len, 716]]);
  const s = kf(t, [[0, 1.32], [AT, 1.46], [len, 1.42]]);
  const pop = t > AT ? clamp((t - AT) / 9) : 0;
  const bx = (footOf(ref, 'L').x + footOf(ref, 'R').x) / 2;
  const by = (footOf(ref, 'L').y + footOf(ref, 'R').y) / 2;
  return (
    <g transform={camT(cx + sh.x, cy + sh.y, s)}>
      <Hallway t={t} door="open" />
      <StuckPair pose={minh} refPose={ref} color={MINH.shoe} seed={5} pop={pop} />
      <ImpactBurst x={bx} y={by - 6} t={t} at={AT} seed={3} />
      <K.Hero look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) }} rimId="rimR" shadow={0.45} />
      <K.Hero look={CHI} pose={{ ...chiOnBack(minh, t), y: chiOnBack(minh, t).y + (t > AT ? settle(t - AT, 14, 1.3, 8) * 0.6 : 0) }} rimId="rimR" shadow={0.4} />
      <K.Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P3S16: "Đôi giày của mình dính chắc xuống sàn gạch." ----------
export const P3S16: React.FC<ShotProps> = ({ t, len }) => {
  const MX = 934;
  const base = stuckPose(MX, 742, 1.0, -0.35);
  const minh = {
    ...base,
    y: base.y + settle(t, 2.2, 2.1, 14),
    tilt: base.tilt + settle(t + 4, 1.6, 1.9, 14),
    ...faceAt(t, [[0, 'worried'], [len * 0.6, 'dizzy'], [len, 'worried']]),
  };
  const ref = stuckPose(MX, 742, 1.0, -0.35);
  // Tùng's shoes entering frame right, still running
  const tung = t > 8 ? travel(t, 1420, 1210, { f0: 8, f1: len, ground: 866, scale: 0.92, facing: -1, extra: { look: -0.6, tilt: -6 } }) : null;
  return (
    <g transform={camT(kf(t, [[0, 952], [len, 946]]), 850, 2.05)}>
      <Hallway t={t} door="open" clock={false} />
      <StuckPair pose={minh} refPose={ref} color={MINH.shoe} seed={9} />
      {tung ? <K.Hero look={TUNG} pose={{ ...tung, ...faceAt(t, [[8, 'shock'], [len, 'shock']]) }} rimId="rimR" shadow={0.4} /> : null}
      <K.Hero look={CHI} pose={chiOnBack(minh, t)} rimId="rimR" shadow={0.35} />
      <K.Hero look={MINH} pose={minh} rimId="rimR" shadow={0.45} />
      <K.IconTag t={t - 18} x={MX} y={548} icon={K.IC.frown} r={46} />
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P3S17: "Tùng lao theo định đỡ, cũng bị kẹt cứng ngay cạnh cậu." ----------
export const P3S17: React.FC<ShotProps> = ({ t, len }) => {
  const AT = 57;
  const MX = 934;
  const minhBase = stuckPose(MX, 742, 1.0, 0.55); // looking back over his shoulder
  const minh = {
    ...minhBase,
    ...faceAt(t, [[0, 'worried'], [AT, 'shock'], [len, 'shock']]),
  };
  const minhRef = stuckPose(MX, 742, 1.0, 0.55);
  // Tùng: full sprint then dead stop into the glue
  const tungPose = (ta: number): Pose => {
    const x = kf(ta, [[0, 1330], [AT, 1014], [len, 1012]]);
    const p = walkPose(x, 90 + walkPhase(x, 1330, 0.95), GND, 0.95, { tilt: -7, headTilt: -5, look: -0.5 }, -1);
    if (ta > AT) {
      const u = clamp((ta - AT) / 5);
      const j = settle(ta - AT, 8, 1.2, 9);
      p.tilt += j * 0.5 - u * 4;
      p.y += j * 0.5 + u * 3;
      p.armL = { a: lerp(p.armL.a, 118, u), b: lerp(p.armL.b, -34, u) };
      p.armR = { a: lerp(p.armR.a, 138, u), b: lerp(p.armR.b, -30, u) };
      p.legL = { a: -38, b: -16 };
      p.legR = { a: 34, b: -18 };
      p.headTilt += u * 8;
    }
    return p;
  };
  const tung = { ...tungPose(t), ...faceAt(t, [[0, 'shock'], [AT + 2, 'worried'], [len, 'worried']]) };
  const tungRef = tungPose(AT);
  const cx = kf(t, [[0, 850], [AT, 950], [len, 968]]);
  const sh = shake(t, AT, 10, 10);
  return (
    <g transform={camT(cx + sh.x, 726, 1.14)}>
      <Hallway t={t} door="open" />
      <StuckPair pose={minh} refPose={minhRef} color={MINH.shoe} seed={13} />
      <StuckPair pose={tung} refPose={tungRef} color={TUNG.shoe} seed={29} pop={t > AT ? clamp((t - AT) / 9) : 0} />
      <ImpactBurst x={1000} y={872} t={t} at={AT} seed={8} />
      <K.Hero look={CHI} pose={chiOnBack(minh, t)} rimId="rimR" shadow={0.4} />
      <K.Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
      <K.Hero look={TUNG} pose={tung} rimId="rimR" shadow={0.5} />
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P3S18: "Cấm chạy nhảy trên hành lang." ----------
const RuleSign: React.FC<{ t: number }> = ({ t }) => {
  const drop = t < 18 ? (1 - spring(t, { damping: 12, stiffness: 90 })) * -260 : settle(t - 18, 10, 1.1, 10);
  const rot = t < 18 ? 0 : settle(t - 18, 2.4, 1.3, 12);
  return (
    <g transform={`translate(960 ${252 + drop}) rotate(${rot} 960 300)`}>
      <line x1={820} y1={60} x2={840} y2={205} stroke="#171327" strokeWidth={5} />
      <line x1={1100} y1={60} x2={1080} y2={205} stroke="#171327" strokeWidth={5} />
      <rect x={700} y={205} width={520} height={120} rx={14} fill="#F4EEE0" stroke={INK} strokeWidth={6} />
      <rect x={716} y={221} width={488} height={88} rx={9} fill="none" stroke="#B4543F" strokeWidth={3} opacity={0.7} />
      <text x={960} y={262} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={46} fontWeight={700} fill="#B4543F">CẤM CHẠY NHẢY</text>
      <text x={960} y={306} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={46} fontWeight={700} fill="#B4543F">TRÊN HÀNH LANG</text>
    </g>
  );
};

export const P3S18: React.FC<ShotProps> = ({ t, len }) => {
  const MX = 934, TX = 1014;
  const minh = {
    ...stuckPose(MX, 742, 1.0, 0.5),
    headTilt: 12,
    ...faceAt(t, [[0, 'worried'], [20, 'dizzy'], [len, 'worried']]),
  };
  const tung = {
    ...stuckPose(TX, 737, 0.95, -0.5),
    armL: { a: 30, b: -28 }, armR: { a: -28, b: -24 },
    headTilt: -10,
    ...faceAt(t, [[0, 'shock'], [24, 'worried'], [len, 'worried']]),
  };
  const minhRef = stuckPose(MX, 742, 1.0, 0.5);
  const tungRef = stuckPose(TX, 737, 0.95, -0.5);
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 962]]), 660, kf(t, [[0, 1.22], [len, 1.32]]))}>
      <Hallway t={t} door="open" clock={false} />
      <RuleSign t={t} />
      <Glow x={960} y={265} r={420} kind="red" o={0.1 + 0.05 * Math.sin(t * 0.2)} />
      <StuckPair pose={minh} refPose={minhRef} color={MINH.shoe} seed={17} />
      <StuckPair pose={tung} refPose={tungRef} color={TUNG.shoe} seed={37} />
      <K.Hero look={CHI} pose={chiOnBack(minh, t)} rimId="rimR" shadow={0.4} />
      <K.Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
      <K.Hero look={TUNG} pose={tung} rimId="rimR" shadow={0.5} />
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P3S19: "Mình thử bước đi thật chậm. Từng bước, từng bước một." ----------
const PERIOD = 66;
const moonDrift = (sf: number) => kf(sf, [[0, 934], [230, 884]], easeInOut);
const minhGait = (sf: number): Pose => {
  const p = walkPose(moonDrift(sf), walkPhase(moonDrift(sf), 934, 1.0), GND, 1.0, {
    tilt: -4, headTilt: 9, look: -0.6,
    armL: { a: -56, b: -34 }, armR: { a: -62, b: -30 },
  }, -1);
  p.legL = { a: p.legL.a * 1.7, b: p.legL.b * 1.35 };
  p.legR = { a: p.legR.a * 1.7, b: p.legR.b * 1.35 };
  return p;
};
const tungGait = (sf: number): Pose => {
  const p = walkPose(moonDrift(sf) + 82, walkPhase(moonDrift(sf) + 82, 1016, 0.94) - 0.8, GND, 0.94, {
    tilt: -4, headTilt: 7, look: -0.5,
  }, -1);
  p.legL = { a: p.legL.a * 1.55, b: p.legL.b * 1.3 };
  p.legR = { a: p.legR.a * 1.55, b: p.legR.b * 1.3 };
  return p;
};

export const P3S19: React.FC<ShotProps> = ({ t, len }) => {
  const minh = { ...minhGait(t), ...faceAt(t, [[0, 'worried'], [len * 0.5, 'dizzy'], [len, 'worried']]) };
  const tung = { ...tungGait(t), ...faceAt(t, [[0, 'worried'], [len, 'worried']]) };
  const cx = moonDrift(t) + 42 + Math.sin(t * 0.05) * 6;
  return (
    <g transform={camT(cx, 742, 1.04)}>
      <Hallway t={t} door="open" clock={false} />
      <GlueTrail t={t} pose={minh} poseAtT={minhGait} period={PERIOD} land={{ L: 0, R: 33 }} shoe={MINH.shoe} seed={41} />
      <GlueTrail t={t} pose={tung} poseAtT={tungGait} period={PERIOD} land={{ L: 14, R: 47 }} shoe={TUNG.shoe} seed={57} />
      <K.Hero look={CHI} pose={chiOnBack(minh, t)} rimId="rimR" shadow={0.4} />
      <K.Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
      <K.Hero look={TUNG} pose={tung} rimId="rimR" shadow={0.5} />
      <HallForeground t={t} />
    </g>
  );
};

// ---------- P3S20: "Như người đi trên mặt trăng." ----------
export const P3S20: React.FC<ShotProps> = ({ t, len }) => {
  const OFF = 145; // continue the story clock from P3S19's end
  const sf = t + OFF;
  const minh = { ...minhGait(sf), ...faceAt(t, [[0, 'dizzy'], [len, 'worried']]) };
  const tung = { ...tungGait(sf), ...faceAt(t, [[0, 'worried'], [len, 'worried']]) };
  return (
    <g transform={camT(kf(t, [[0, 985], [len, 952]]), 620, kf(t, [[0, 0.88], [len, 0.94]]))}>
      <Hallway t={t} door="open" clock={false} />
      {/* a pale moon caught in the far window + a few stars */}
      <circle cx={1705} cy={492} r={44} fill="#F4EFE0" opacity={0.92} />
      <circle cx={1705} cy={492} r={58} fill="#F4EFE0" opacity={0.14} />
      <Glow x={1705} y={492} r={150} kind="cool" o={0.35} />
      {[[1560, 420], [1620, 380], [1760, 430]].map(([sx, sy], i) => (
        <circle key={i} cx={sx} cy={sy} r={2.4} fill="#F4EFE0" opacity={0.5 + 0.3 * Math.sin(t * 0.3 + i * 2)} />
      ))}
      <GlueTrail t={sf} pose={minh} poseAtT={minhGait} period={PERIOD} land={{ L: 0, R: 33 }} shoe={MINH.shoe} seed={41} />
      <GlueTrail t={sf} pose={tung} poseAtT={tungGait} period={PERIOD} land={{ L: 14, R: 47 }} shoe={TUNG.shoe} seed={57} />
      <K.Hero look={CHI} pose={chiOnBack(minh, sf)} rimId="rimR" shadow={0.35} />
      <K.Hero look={MINH} pose={minh} rimId="rimR" shadow={0.45} />
      <K.Hero look={TUNG} pose={tung} rimId="rimR" shadow={0.45} />
      <HallForeground t={t} />
    </g>
  );
};

export const p3c2Shots: ShotMap = {
  P3S11, P3S12, P3S13, P3S14, P3S15, P3S16, P3S17, P3S18, P3S19, P3S20,
};
