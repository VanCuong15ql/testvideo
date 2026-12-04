import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p1c4 — the bun is gone: it rockets out of Tùng's hands, arcs across the room and
// drops into the trash can. The whole class freezes. Tùng freaks out ("Cái quái gì vừa xảy ra
// vậy?"), and Minh's eyes climb to the Nội quy poster — rule #3: KHÔNG ĂN QUÀ VẶT.
// P1S27–P1S34. (The "Đừng nói với tao là…" paper-ball test is P1S35+, next scene file.)
//
// DESIGN NOTE
// Set inventory: Classroom (Cls) every shot — dusk windows left, chalkboard centre,
// pinboard + clock right wall. Added props: inline Bun (white ball, no baked shadow),
// inline TrashCan (back-right floor corner, x≈1450), RuleBoard poster hung on the wall
// below the pinboard (x≈1320,y≈548,w340,h250) in S33/S34 only.
// Depth layers: bg = Cls (walls, board, desks, classmates) → wall poster → midground props
// (trash can, bun, puffs) → heroes (Minh/Tùng/Chi) → fg = ClsForeground silhouettes.
// Blocking: Minh front-left (640,838), Tùng beside him (880,818, facing -1 toward Minh),
// Chi front-centre (1120,790). The bun travels right→ trash can at the back-right corner.
// Camera: every move is motivated — S27/S28 track the projectile right, S29 pushes into the
// can, S30 holds wide for the silence, S31/S32 punch in on Tùng, S33 tilts UP from Minh to
// the poster (his gaze), S34 pushes onto rule line 3.
// Keyframe budget: bun bezier + trail ghosts, camera kf per shot, hero poseAt keys,
// faceAt expressions, prop shake/settle, particles (puffs, "…", scraps), poster highlight
// draw-on — every shot has >=3 independently moving elements.

const {
  camT, kf, clamp, lerp, easeOut, easeIn, settle, spring, shake, rnd,
  poseAt, faceAt, idle, Hero, Say, IconTag, IC, Glow, Sparkle, Cls, RuleBoard, INK,
  CLS_MINH, CLS_TUNG, CLS_CHI, MINH, TUNG, CHI,
} = K;

const M = CLS_MINH, G = CLS_TUNG, C = CLS_CHI;

// ---------- inline props ----------

/** White steamed-bun ball for flight (no baked floor shadow — it's airborne). */
const Bun: React.FC<{ x: number; y: number; s?: number; rot?: number; o?: number }> = ({ x, y, s = 1, rot = 0, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <circle cx={0} cy={0} r={30} fill="#F6EFDF" stroke={INK} strokeWidth={4} />
    <path d="M -12 -24 Q -4 -38 0 -40 Q 6 -36 12 -24 Q 2 -30 -12 -24 Z" fill="#E8DCC4" stroke={INK} strokeWidth={3} />
    <path d="M -15 -12 Q 0 -22 15 -12" fill="none" stroke="#D8C8AC" strokeWidth={3.5} />
    <ellipse cx={-9} cy={-6} rx={7} ry={4} fill="#FFFFFF" opacity={0.75} />
  </g>
);

/** Trash can in the back-right corner of the room. `wob` = impact shake offset. */
const TrashCan: React.FC<{ x: number; y: number; s?: number; wob?: number }> = ({ x, y, s = 1, wob = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={62} ry={12} fill="#171327" opacity={0.4} />
    <path d={`M -50 -118 L -42 0 L 42 0 L 50 -118 Z`} fill="#3E7A4E" stroke={INK} strokeWidth={5} transform={`translate(${wob} 0)`} />
    <ellipse cx={wob} cy={-118} rx={50} ry={15} fill="#2F5C3C" stroke={INK} strokeWidth={5} />
    <ellipse cx={wob} cy={-121} rx={38} ry={9} fill="#1E3A28" />
    <rect x={-24 + wob} y={-90} width={48} height={10} fill="#F4EEE0" opacity={0.7} />
  </g>
);

/** The Nội quy poster on the wall (below the pinboard). Rule #3 = the snack ban. */
const RB = { x: 1320, y: 548, w: 340, h: 250 };
const RB_RULES = ['TRUNG THỰC TRONG THI', 'ĐI HỌC ĐÚNG GIỜ', 'KHÔNG ĂN QUÀ VẶT', 'GIỮ VỆ SINH CHUNG'];
/** world pos of rule line i's vertical centre inside the poster */
const rbLineY = (i: number) => RB.y - RB.h / 2 + 110 + i * ((RB.h - 140) / RB_RULES.length);

const Poster: React.FC<{ t?: number; seed?: number }> = ({ t = 0, seed = 0 }) => (
  <g transform={`rotate(${Math.sin(t * 0.05 + seed) * 0.4} ${RB.x} ${RB.y})`}>
    <RuleBoard x={RB.x} y={RB.y} w={RB.w} h={RB.h} rules={RB_RULES} t={t} seed={seed} />
  </g>
);

const qbez = (p0: number, c: number, p1: number, u: number) =>
  (1 - u) * (1 - u) * p0 + 2 * (1 - u) * u * c + u * u * p1;

// ---------- P1S27 (99.5–102.6): "Cả miếng bánh lập tức giật bắn ra khỏi tay nó." ----------
// Close on Tùng snapping the bun in half — at f≈21 the piece rips out of his hands.
export const P1S27: React.FC<ShotProps> = ({ t, len }) => {
  const REL = 21;
  const u = clamp((t - REL) / (len - REL - 2));
  // bun: held between the two kids until REL, then flung up-right
  const bx = t < REL ? 852 : qbez(852, 1060, 1235, u);
  const by = t < REL ? 724 : qbez(724, 545, 612, u);
  const brot = t < REL ? Math.sin(t * 0.2) * 4 : u * 320;
  const stretch = t >= REL && t < REL + 8 ? 1 + 0.5 * Math.exp(-(t - REL) / 4) : 1;
  const tung = poseAt(t, [
    { f: 0, p: idle(G.x, G.y, G.s, { facing: -1, yaw: -0.15, look: -0.35, headTilt: 8, armL: { a: 48, b: -40 }, armR: { a: 55, b: -36 }, expr: 'happy' }) },
    { f: REL, p: { armL: { a: 55, b: -42 }, armR: { a: 60, b: -38 }, headTilt: 10 } },
    { f: REL + 9, p: { armL: { a: 105, b: -15 }, armR: { a: 100, b: -12 }, y: G.y - 10, tilt: -8, headTilt: -4 } },
    { f: len, p: { armL: { a: 92, b: -22 }, armR: { a: 88, b: -18 }, tilt: -3, headTilt: 0 } },
  ]);
  const minh = poseAt(t, [
    { f: 0, p: idle(M.x, M.y, M.s, { facing: 1, yaw: 0.25, look: 0.5, headTilt: 4, armR: { a: 25, b: -18 } }) },
    { f: REL + 5, p: { look: 0.75, headTilt: 8, armR: { a: 80, b: -34 }, armL: { a: 15, b: -10 } } },
    { f: len, p: { armR: { a: 72, b: -30 } } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 800], [len, 890]]), kf(t, [[0, 735], [len, 700]]), kf(t, [[0, 1.3], [len, 1.46]]))}>
      <Cls t={t} />
      {/* release flash + speed streaks */}
      {t >= REL && t < REL + 12 ? <Sparkle x={880} y={680} t={t - REL} s={1.5} /> : null}
      {t > REL ? [0, 1].map((i) => (
        <line key={i} x1={bx - 60 - i * 40} y1={by + 16 + i * 14} x2={bx - 18 - i * 30} y2={by + 8 + i * 10}
          stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={clamp(1 - (t - REL) / 14) * (0.6 - i * 0.2)} />
      )) : null}
      <Hero look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'neutral'], [REL + 4, 'shock'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'happy'], [REL + 2, 'neutral'], [REL + 8, 'shock'], [len, 'shock']]) }} rimId="rimL" shadow={0.4} />
      <Bun x={bx} y={by} s={0.72 * stretch} rot={brot} />
      <Glow x={bx} y={by} r={90} o={t > REL ? 0.25 * clamp(1 - (t - REL) / 16) : 0} />
    </g>
  );
};

// ---------- P1S28 (102.6–106.2): "Bay vèo một đường cong tuyệt đẹp, xuyên qua cả lớp," ----------
// Wide-ish tracking shot: the bun arcs over the desks, camera pans right with it.
export const P1S28: React.FC<ShotProps> = ({ t, len }) => {
  const u = clamp(t / (len - 2));
  const bx = qbez(1235, 1340, 1412, u);
  const by = qbez(612, 400, 658, u) - Math.sin(u * Math.PI) * 30;
  const brot = u * 380;
  // trail ghosts
  const ghosts = [1, 2, 3, 4].map((i) => {
    const gu = clamp(u - i * 0.028);
    return { x: qbez(1235, 1340, 1412, gu), y: qbez(612, 400, 658, gu) - Math.sin(gu * Math.PI) * 30, gu, i };
  }).filter((g) => g.gu > 0.01);
  const tung = poseAt(t, [
    { f: 0, p: idle(G.x, G.y, G.s, { facing: 1, yaw: 0.2, look: 0.6, headTilt: 6, expr: 'shock', armL: { a: 92, b: -20 }, armR: { a: 88, b: -16 } }) },
    { f: len * 0.6, p: { look: 0.85, headTilt: 8 } },
    { f: len, p: {} },
  ]);
  const minh = poseAt(t, [
    { f: 0, p: idle(M.x, M.y, M.s, { facing: 1, yaw: 0.3, look: 0.7, headTilt: 6, expr: 'worried' }) },
    { f: len, p: { look: 0.85 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1060], [len * 0.5, 1210], [len, 1330]]), kf(t, [[0, 640], [len, 620]]), kf(t, [[0, 1.45], [len, 1.58]]))}>
      <Cls t={t} />
      {ghosts.map((g) => (
        <Bun key={g.i} x={g.x} y={g.y} s={0.72 * (1 - g.i * 0.12)} rot={g.gu * 380} o={(1 - g.i * 0.22) * 0.45 * clamp(u * 3)} />
      ))}
      <Hero look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'worried'], [len, 'shock']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) }} rimId="rimL" shadow={0.4} />
      <Bun x={bx} y={by} s={0.72} rot={brot} />
      <Glow x={bx} y={by} r={110} o={0.3} />
    </g>
  );
};

// ---------- P1S29 (106.2–108.4): "rời thẳng tắp vào thùng rác ở góc phòng." ----------
// The bun dives into the trash can — push the camera into the corner.
export const P1S29: React.FC<ShotProps> = ({ t, len }) => {
  const IMP = 40;
  let bx = 1412, by = 658, bs = 0.72, bo = 1, brot = 0;
  if (t < IMP) {
    const d = easeIn(t / IMP);
    bx = lerp(1412, 1450, d);
    by = lerp(658, 700, d);
    brot = t * 9;
  } else {
    const bp = t - IMP;
    const hop = bp < 14 ? -13 * Math.sin((bp / 14) * Math.PI) : 0;
    by = 700 + hop + easeIn(clamp((bp - 4) / 20)) * 24;
    bs = 0.72 * (1 - 0.55 * clamp((bp - 8) / 18));
    bo = 1 - clamp((bp - 14) / 12);
    brot = bp * 11;
  }
  const sh = shake(t, IMP - 2, 9, 6);
  return (
    <g transform={camT(kf(t, [[0, 1380], [len, 1448]]), kf(t, [[0, 650], [len, 726]]), kf(t, [[0, 1.8], [len, 2.05]]))}>
      <Cls t={t} />
      {/* dust puffs as the bun drops in */}
      {t > IMP - 4 ? [0, 1, 2, 3, 4].map((i) => {
        const pt = t - IMP + 4;
        if (pt < 0) return null;
        return <circle key={i} cx={1450 + (rnd(9, i) - 0.5) * 110} cy={692 - pt * 2 - i * 9} r={7 + rnd(4, i) * 8}
          fill="#D8CDB4" opacity={clamp(1 - pt / 26) * 0.55} />;
      }) : null}
      <TrashCan x={1450} y={812} s={1.05} wob={sh.x} />
      <Bun x={bx} y={by} s={bs} rot={brot} o={bo} />
      <Hero look={TUNG} pose={poseAt(t, [
        { f: 0, p: idle(G.x, G.y, G.s, { facing: 1, look: 0.9, headTilt: 8, expr: 'shock', armL: { a: 95, b: -16 }, armR: { a: 90, b: -12 } }) },
        { f: len, p: { look: 1, headTilt: 10 } },
      ])} rimId="rimL" shadow={0.4} />
      <Hero look={MINH} pose={poseAt(t, [
        { f: 0, p: idle(M.x, M.y, M.s, { facing: 1, look: 0.9, headTilt: 8, expr: 'worried' }) },
        { f: len, p: { look: 1 } },
      ])} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// ---------- P1S30 (108.4–110.3): "Cả lớp im phẳng phát." ----------
// Wide hold: everyone frozen mid-reaction, dust hanging, a "…" hanging over the room.
export const P1S30: React.FC<ShotProps> = ({ t, len }) => {
  const tung = idle(G.x, G.y, G.s, {
    facing: 1, yaw: 0.25, look: 0.7, headTilt: 6, expr: 'shock',
    armL: { a: 88, b: -18 }, armR: { a: 84, b: -14 },
  });
  const minh = idle(M.x, M.y, M.s, { facing: 1, yaw: 0.3, look: 0.75, headTilt: 8, expr: 'worried' });
  const chi = idle(C.x, C.y, C.s, { facing: -1, yaw: -0.3, look: -0.5, headTilt: 5, expr: 'neutral' });
  const dotsO = 0.35 + 0.3 * Math.sin(t * 0.12);
  const lidWob = settle(t - 8, 6, 1.6, 12);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 950]]), kf(t, [[0, 595], [len, 585]]), kf(t, [[0, 0.9], [len, 1.0]]))}>
      <Cls t={t} />
      {/* the trash can, lid still wobbling from the drop */}
      <TrashCan x={1450} y={812} s={1.05} wob={lidWob} />
      {/* falling paper scraps drifting down — the only things still moving */}
      {[0, 1, 2, 3].map((i) => {
        const pt = (t * 1.3 + i * 29) % 80;
        const sx = 880 + i * 90 + Math.sin(t * 0.1 + i * 2) * 14;
        const sy = 365 + pt * 4.4;
        return (
          <rect key={i} x={sx - 8} y={sy - 6} width={16} height={11}
            fill="#F4EEE0" stroke={INK} strokeWidth={2} opacity={clamp(1 - pt / 80) * 0.8}
            transform={`rotate(${Math.sin(t * 0.2 + i) * 30} ${sx} ${sy})`} />
        );
      })}
      <Hero look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'worried'], [len, 'shock']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) }} rimId="rimL" shadow={0.4} />
      <Hero look={CHI} pose={{ ...chi, ...faceAt(t, [[0, 'neutral'], [len, 'worried']]) }} rimId="rimR" shadow={0.4} />
      {/* the held breath of the whole room */}
      <text x={1060} y={330} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={72} fontWeight={700}
        fill="#F6EFDF" opacity={dotsO} stroke={INK} strokeWidth={8} paintOrder="stroke">…</text>
    </g>
  );
};

// ---------- P1S31 (110.3–113.0): "Tùng trố mắt nhìn đôi tay trống rỗng." ----------
// Close on Tùng: palms up at empty hands, disbelief. Minh watches from the left edge.
export const P1S31: React.FC<ShotProps> = ({ t, len }) => {
  const tung = poseAt(t, [
    { f: 0, p: idle(G.x, G.y, G.s, { facing: -1, yaw: -0.1, look: -0.4, headTilt: 12, expr: 'shock', armL: { a: 35, b: -25 }, armR: { a: 38, b: -22 } }) },
    { f: 18, p: { armL: { a: 78, b: -14 }, armR: { a: 80, b: -12 }, headTilt: 8 } },
    { f: 55, p: { headTilt: 12, look: -0.55 } },
    { f: len, p: { armL: { a: 70, b: -18 }, armR: { a: 72, b: -16 }, headTilt: 9 } },
  ]);
  const minh = poseAt(t, [
    { f: 0, p: idle(M.x, M.y, M.s, { facing: 1, yaw: 0.3, look: 0.7, headTilt: 8, expr: 'worried' }) },
    { f: len, p: { look: 0.8 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 890], [len, 875]]), kf(t, [[0, 715], [len, 705]]), kf(t, [[0, 2.0], [len, 2.16]]))}>
      <Cls t={t} />
      <Hero look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'worried'], [len, 'shock']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={{ ...tung, headTilt: tung.headTilt + settle(t - 14, 4, 1.7, 9), ...faceAt(t, [[0, 'shock'], [len * 0.5, 'worried'], [len, 'worried']]) }} rimId="rimL" shadow={0.4} />
      {/* air-puff where the bun vanished from his hands */}
      {t < 42 ? [0, 1, 2].map((i) => (
        <circle key={i} cx={842 + (rnd(3, i) - 0.5) * 50 + t * 0.9} cy={722 - t * 0.7 - i * 8} r={8 + rnd(5, i) * 7}
          fill="#F4EEE0" opacity={clamp(1 - t / 42) * 0.5} />
      )) : null}
      <IconTag x={985} y={560} t={t - 15} icon={IC.ask} color="#FFE9B0" r={38} />
    </g>
  );
};

// ---------- P1S32 (113.0–115.2): "Cái quái gì vừa xảy ra vậy?" ----------
// Tùng shrugs at the camera; his line is a Say bubble (screen space, tail on his head).
export const P1S32: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 878], [len, 866]]);
  const cy = kf(t, [[0, 712], [len, 706]]);
  const s = kf(t, [[0, 2.12], [len, 2.26]]);
  const tung = poseAt(t, [
    { f: 0, p: idle(G.x, G.y, G.s, { facing: -1, yaw: -0.15, look: -0.3, headTilt: 4, expr: 'shock', armL: { a: 80, b: -14 }, armR: { a: 84, b: -12 } }) },
    { f: 14, p: { armL: { a: 100, b: -6 }, armR: { a: 104, b: -4 }, headTilt: -2 } },
    { f: len, p: { headTilt: 2 } },
  ]);
  // screen-space tail tip on Tùng's head
  const tx = (872 - cx) * s + 960;
  const ty = (575 - cy) * s + 540;
  return (
    <>
      <g transform={camT(cx, cy, s)}>
        <Cls t={t} />
        <Hero look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'shock'], [16, 'oops'], [len, 'oops']]) }} rimId="rimL" shadow={0.4} />
        <Hero look={MINH} pose={idle(M.x, M.y, M.s, { facing: 1, look: 0.8, headTilt: 8, expr: 'worried' })} rimId="rimR" shadow={0.5} />
      </g>
      <Say x={1340} y={330} tx={tx} ty={ty} text="Cái quái gì vừa xảy ra vậy?" at={24} until={len} t={t} fs={42} maxW={560} />
    </>
  );
};

// ---------- P1S33 (115.2–118.2): "Mình nhìn lên tấm bảng nội quy treo trên tường." ----------
// Camera tilts UP from Minh (who looks up) to the Nội quy poster on the wall.
export const P1S33: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 800], [len * 0.55, 1000], [len, 1250]]);
  const cy = kf(t, [[0, 745], [len * 0.55, 655], [len, 548]]);
  const s = kf(t, [[0, 1.22], [len * 0.6, 1.45], [len, 1.62]]);
  const minh = poseAt(t, [
    { f: 0, p: idle(M.x, M.y, M.s, { facing: 1, yaw: 0.15, look: 0.3, headTilt: 2 }) },
    { f: 20, p: { yaw: 0.3, look: 0.55, headTilt: -6 } },
    { f: 55, p: { yaw: 0.35, look: 0.7, headTilt: -15 } },
    { f: len, p: { headTilt: -17, look: 0.72 } },
  ]);
  const tung = poseAt(t, [
    { f: 0, p: idle(G.x, G.y, G.s, { facing: -1, yaw: -0.1, look: -0.2, headTilt: 10, expr: 'shock' }) },
    { f: 40, p: { headTilt: -10, look: 0.4, yaw: 0.2 } },
    { f: len, p: { headTilt: -12 } },
  ]);
  // sight-line from Minh's eyes up to the poster (fades in as he looks)
  const seeK = easeOut(clamp((t - 24) / 30));
  const eyeX = M.x - 10, eyeY = M.y - 190;
  return (
    <g transform={camT(cx, cy, s)}>
      <Cls t={t} />
      <Poster t={t} seed={4} />
      <Glow x={RB.x} y={RB.y} r={330} o={0.14 + 0.05 * Math.sin(t * 0.1)} />
      <line x1={eyeX} y1={eyeY} x2={lerp(eyeX, RB.x - 30, seeK)} y2={lerp(eyeY, RB.y + 30, seeK)}
        stroke="#FFE9B0" strokeWidth={4} strokeDasharray="12 10" opacity={0.75 * seeK} />
      <Hero look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'neutral'], [50, 'worried'], [len, 'shock']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'shock'], [len, 'worried']]) }} rimId="rimL" shadow={0.4} />
    </g>
  );
};

// ---------- P1S34 (118.2–120.7): "Dòng chữ thứ ba đập vào mắt cậu." ----------
// Push onto rule #3 of the poster: highlight pops, red circle draws on, impact star.
export const P1S34: React.FC<ShotProps> = ({ t, len }) => {
  const AT = 14; // cue "Dòng chữ thứ ba…" lands ~0.5s in
  const cx = kf(t, [[0, 1305], [len, 1322]]);
  const cy = kf(t, [[0, 612], [len, 590]]);
  const s = kf(t, [[0, 2.0], [AT, 2.0], [AT + 22, 2.42], [len, 2.38]]);
  const hl = spring(t - AT, { damping: 13, stiffness: 130 });
  const circ = easeOut(clamp((t - AT - 6) / 22));
  const ly = rbLineY(2);
  const sh = shake(t, AT, 9, 5);
  return (
    <g transform={camT(cx + sh.x * 0.4, cy + sh.y * 0.4, s)}>
      <Cls t={t} />
      <Poster t={t} seed={9} />
      {/* highlight sweep over rule #3 */}
      {t >= AT ? (
        <g transform={`translate(${RB.x} ${ly})`} opacity={clamp(hl * 2.2)}>
          <rect x={-158} y={-16} width={316 * clamp(hl)} height={32} rx={9} fill="#FFD34D" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      {/* hand-drawn red circle around the line */}
      {circ > 0 ? (
        <ellipse cx={RB.x + 8} cy={ly} rx={172} ry={26} fill="none" stroke="#B4543F" strokeWidth={6}
          strokeLinecap="round" strokeDasharray={730} strokeDashoffset={730 * (1 - circ)} transform={`rotate(-1.5 ${RB.x} ${ly})`} />
      ) : null}
      <Glow x={RB.x} y={ly} r={260} o={0.3 * clamp(1 - (t - AT) / 40)} />
      {t > AT + 4 ? <Sparkle x={RB.x + 190} y={ly - 6} t={t - AT - 4} s={1.6} /> : null}
    </g>
  );
};

export const p1c4Shots: ShotMap = {
  P1S27, P1S28, P1S29, P1S30, P1S31, P1S32, P1S33, P1S34,
};
