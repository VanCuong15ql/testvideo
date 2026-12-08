import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p1c3 — the rules switch on: the PA's last word dies, a shrill BEEP from the old speaker,
// the air shivers; Minh yawns it off — until break: Tùng whispers about his hot bánh bao, sneaks a
// hand into his desk drawer, and snaps the bun in half. P1S19–P1S26.
// Set: Cls (classroom, morning light). Blocking: MINH front-left (640,838), TUNG beside (880,818),
// CHI front-centre (1120,790); thầy Hùng patrols the back-right in P1S24–25.
// Depth: Cls bg (walls/board/desks) → desks + props → heroes (bg→chars→fg; Cls fg included).
// Keyframe budget: every shot ≥3 movers — pose keys + camera drift + prop/particle motion
// (speaker rings, air-shiver waves, bun steam, motion lines, THAY walk cycle).

const {
  MINH, TUNG, CHI, THAY, Cls, BanhBao, WhisperBalloon, Say, Glow, FloatLabel,
  camT, kf, clamp, lerp, easeOut, easeInOut, backOut, shake, rnd,
  spring, poseAt, faceAt, idle, handWorld, walkPose, walkPhase, IC, IconTag, INK,
} = K;

const M = K.CLS_MINH;
const T = K.CLS_TUNG;
const C = K.CLS_CHI;

/** Flinch every hero shares when the BEEP hits (P1S19). */
const beepFlinch = (t: number, at: number) =>
  t > at && t < at + 46 ? Math.sin((t - at) * 0.85) * 11 * Math.exp(-(t - at) / 16) : 0;

/** A sine-wave "air shiver" path across the room (P1S20). */
const wavePath = (y: number, amp: number, wl: number, t: number, ph: number, x0 = 260, x1 = 1560) => {
  const n = 24;
  let d = `M ${x0} ${y}`;
  for (let i = 1; i <= n; i++) {
    const x = lerp(x0, x1, i / n);
    d += ` L ${x.toFixed(1)} ${(y + Math.sin((i / n) * Math.PI * 2 * (x1 - x0) / wl + t * 0.09 + ph) * amp).toFixed(1)}`;
  }
  return d;
};

/** Desk + drawer for a seated kid (front view, legs hidden behind the desk front). */
const KidDesk: React.FC<{ x: number; y: number; s?: number; drawer?: number }> = ({ x, y, s = 1, drawer = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-95} y={-14} width={190} height={16} rx={4} fill="#8A6242" stroke={INK} strokeWidth={4} />
    <rect x={-85} y={2} width={14} height={70} fill="#6E4C30" stroke={INK} strokeWidth={3} />
    <rect x={71} y={2} width={14} height={70} fill="#6E4C30" stroke={INK} strokeWidth={3} />
    {/* drawer front, slides open toward viewer with `drawer` */}
    <g transform={`translate(0 ${drawer * 10})`}>
      <rect x={-62} y={8} width={124} height={30} rx={4} fill="#6E4C30" stroke={INK} strokeWidth={3} />
      <circle cx={0} cy={23} r={6} fill="#E9C46A" stroke={INK} strokeWidth={3} />
    </g>
    {/* drawer cavity shadow when open */}
    {drawer > 0.4 ? <rect x={-58} y={6} width={116} height={26} rx={3} fill="#241A12" opacity={(drawer - 0.4) * 1.6} /> : null}
  </g>
);

/** One half of a snapped bánh bao (dough dome + pink filling). */
const HalfBun: React.FC<{ x: number; y: number; s?: number; rot?: number; flip?: number }> = ({ x, y, s = 1, rot = 0, flip = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot * flip}) scale(${s * flip} ${s})`}>
    <path d="M -40 8 A 42 42 0 0 1 40 8 L 40 14 Q 0 26 -40 14 Z" fill="#F6EFDF" stroke={INK} strokeWidth={4} />
    <path d="M -30 6 A 32 32 0 0 1 30 6 L 30 10 Q 0 18 -30 10 Z" fill="#E8DCC4" stroke={INK} strokeWidth={2.5} />
    <path d="M -18 2 Q 0 -6 18 2 L 18 8 Q 0 0 -18 8 Z" fill="#F2A0A8" stroke={INK} strokeWidth={2.5} />
  </g>
);

/** Tiny comic "NÀY!" poke label that pops and fades (P1S22). */
const PokeTag: React.FC<{ t: number; at: number; text: string; x: number; y: number }> = ({ t, at, text, x, y }) => {
  if (t < at) return null;
  const lt = t - at;
  const o = lt > 26 ? clamp(1 - (lt - 26) / 10) : 1;
  const s = lt < 8 ? backOut(lt / 8) : 1;
  return (
    <g transform={`translate(${x} ${y - lt * 0.8}) scale(${s})`} opacity={o}>
      <text x={0} y={0} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={34} fontWeight={700} fill="#FFE9B0" stroke={INK} strokeWidth={5} paintOrder="stroke">{text}</text>
    </g>
  );
};

// ---------- P1S19 (171f): last word dies → shrill BEEP from the old PA speaker ----------
export const P1S19: React.FC<ShotProps> = ({ t, len }) => {
  const BT = 90; // the beep lands as cue 2 starts (~76.4s global)
  const cx = kf(t, [[0, 960], [len, 920]]);
  const cy = kf(t, [[0, 545], [len, 565]]);
  const zoom = kf(t, [[0, 1.02], [len, 1.14]]);
  const sh = shake(t, BT, 9, 6);
  const fl = beepFlinch(t, BT);
  const beep = clamp((t - BT) / 10);
  const speaker = { x: 1360, y: 330 };
  const mk = (extra: Partial<Pose>) => idle(M.x, M.y - fl, M.s, extra);
  return (
    <g transform={camT(cx + sh.x * 0.4, cy + sh.y * 0.4, zoom)}>
      <g transform={`translate(${sh.x} ${sh.y})`}>
        <Cls t={t} />
        {/* the old PA horn on the back wall, right of the clock */}
        <g transform={`translate(${speaker.x} ${speaker.y})`}>
          <rect x={-8} y={-70} width={16} height={60} fill="#3A3468" stroke={INK} strokeWidth={4} />
          <path d="M -14 -70 L -52 -128 L 52 -128 L 14 -70 Z" fill="#5A5478" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <ellipse cx={0} cy={-128} rx={52} ry={20} fill="#2E2850" stroke={INK} strokeWidth={5} />
          {/* idle sound arcs before the beep */}
          {t < BT ? [0, 1].map((i) => (
            <path key={i} d={`M ${70 + i * 26} ${-128 + i * 8} q 18 ${-10 - i * 4} 0 ${-30 - i * 10}`} fill="none" stroke="#8FD3FF" strokeWidth={4} strokeLinecap="round" opacity={0.35 + 0.2 * Math.sin(t * 0.2 + i)} />
          )) : null}
          {/* signal light: amber idle → red strobe after the beep */}
          <circle cx={0} cy={-152} r={12} fill={beep > 0 ? (Math.sin(t * 1.4) > 0 ? '#FF4A3D' : '#5A1E1A') : '#F2B95C'} stroke={INK} strokeWidth={3} />
          {beep > 0 ? <Glow x={0} y={-152} r={70} o={0.5 * beep} /> : null}
        </g>
        {/* expanding shock ring from the horn */}
        {beep > 0 && beep < 1 ? (
          <circle cx={speaker.x} cy={speaker.y - 100} r={30 + beep * 420} fill="none" stroke="#FFE9B0" strokeWidth={14 * (1 - beep) + 3} opacity={(1 - beep) * 0.9} />
        ) : null}
        <K.Hero look={MINH} pose={mk({ yaw: 0.1, look: 0.15, headTilt: -4, ...faceAt(t, [[0, 'neutral'], [BT, 'shock'], [BT + 50, 'worried'], [len, 'worried']]) })} rimId="rimL" shadow={0.4} />
        <K.Hero look={TUNG} pose={{ ...idle(T.x, T.y - fl, T.s, { yaw: -0.3, look: -0.4, headTilt: 2, ...faceAt(t, [[0, 'neutral'], [BT, 'shock'], [len, 'worried']]) }), y: T.y - fl }} rimId="rimL" shadow={0.4} />
        <K.Hero look={CHI} pose={{ ...idle(C.x, C.y - fl, C.s, { yaw: 0.2, look: 0.2, ...faceAt(t, [[0, 'neutral'], [BT, 'shock'], [len, 'neutral']]) }), y: C.y - fl }} rimId="rimR" shadow={0.3} />
        {/* the BEEP itself */}
        <FloatLabel x={speaker.x - 60} y={speaker.y - 230} t={t - BT} text="TÍT!" color="#FFE9B0" size={64} />
      </g>
    </g>
  );
};

// ---------- P1S20 (72f): "Không khí trong sâm trường khẽ rung nhẹ." — the air itself shivers ----------
export const P1S20: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 980], [len, 930]]);
  const cy = kf(t, [[0, 560], [len, 540]]);
  const zoom = kf(t, [[0, 1.3], [len, 1.16]]); // motivated pull-back: show the whole room quiver
  const shiver = easeOut(clamp((t - 6) / 18));
  const mk = (p: Pose) => ({ ...p, y: p.y + Math.sin(t * 0.85) * 2.2 * shiver });
  return (
    <g transform={camT(cx, cy, zoom)}>
      <Cls t={t} />
      {/* translucent air-shiver waves rolling across the room */}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={wavePath(300 + i * 130, 10 + i * 3, 340 + i * 60, t, i * 1.7)}
          fill="none" stroke="#BFE8FF" strokeWidth={5} strokeLinecap="round" opacity={0.32 * shiver * (0.7 + 0.3 * Math.sin(t * 0.3 + i))} />
      ))}
      {/* micro-vibration ticks on the desks' airspace */}
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={`v${i}`} d={`M ${420 + i * 260} ${640 + (i % 2) * 60} l 0 -14 M ${426 + i * 260} ${646 + (i % 2) * 60} l 0 -14`}
          stroke="#BFE8FF" strokeWidth={4} strokeLinecap="round" opacity={0.5 * shiver * (0.5 + 0.5 * Math.sin(t * 0.5 + i * 2))} />
      ))}
      <Glow x={960} y={480} r={700} kind="cool" o={0.14 * shiver + 0.04 * Math.sin(t * 0.2)} />
      <K.Hero look={MINH} pose={mk(idle(M.x, M.y, M.s, { yaw: 0.05, look: 0.1, headTilt: 3, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }))} rimId="rimL" shadow={0.4} />
      <K.Hero look={TUNG} pose={mk(idle(T.x, T.y, T.s, { yaw: -0.35, look: -0.5, headTilt: -3, ...faceAt(t, [[0, 'shock'], [len * 0.5, 'worried'], [len, 'worried']]) }))} rimId="rimL" shadow={0.4} />
      <K.Hero look={CHI} pose={mk(idle(C.x, C.y, C.s, { yaw: 0.15, look: 0.1, ...faceAt(t, [[0, 'neutral'], [len, 'worried']]) }))} rimId="rimR" shadow={0.3} />
      <IconTag t={t - 20} x={700} y={330} icon={IC.warn} color="#BFE8FF" r={46} />
    </g>
  );
};

// ---------- P1S21 (129f): Minh yawns, doesn't care — until break time ----------
export const P1S21: React.FC<ShotProps> = ({ t, len }) => {
  // yawn: head tips back ~f30–62, arm drifts to mouth, then a dismissive "chẳng để tâm" look
  const minh = poseAt(t, [
    { f: 0, p: idle(M.x, M.y, M.s, { yaw: 0.1, look: -0.15, headTilt: 8, armR: { a: 15, b: -10 }, ...faceAt(t, [[0, 'tired'], [len * 0.55, 'neutral'], [len, 'neutral']]) }) },
    { f: 30, p: { headTilt: 16, y: M.y - 8, armR: { a: 30, b: -16 } } },
    { f: 58, p: { headTilt: -20, y: M.y - 16, armR: { a: 62, b: -52 }, look: -0.1 } },
    { f: 84, p: { headTilt: 2, y: M.y, armR: { a: 30, b: -20 } } },
    { f: len * 0.7, p: { yaw: 0.35, look: 0.75, headTilt: 4, armL: { a: 26, b: -12 } } },
    { f: len, p: {} },
  ]);
  const tung = poseAt(t, [
    { f: 0, p: idle(T.x, T.y, T.s, { yaw: -0.3, look: -0.5, headTilt: 0, ...faceAt(t, [[0, 'neutral'], [len * 0.7, 'happy'], [len, 'smug']]) }) },
    { f: len * 0.68, p: { x: T.x - 16, yaw: -0.55, look: -0.8, armR: { a: 42, b: -30 }, headTilt: 6 } },
    { f: len, p: {} },
  ]);
  const cx = kf(t, [[0, 790], [len * 0.6, 800], [len, 830]]);
  const cy = kf(t, [[0, 600], [len * 0.55, 585], [len, 575]]);
  const zoom = kf(t, [[0, 1.28], [len * 0.55, 1.42], [len, 1.56]]);
  return (
    <g transform={camT(cx, cy, zoom)}>
      <Cls t={t} />
      <KidDesk x={M.x} y={M.y + 52} s={M.s} />
      <KidDesk x={T.x} y={T.y + 52} s={T.s} />
      <K.Hero look={MINH} pose={minh} rimId="rimL" shadow={0.4} />
      <K.Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.4} />
      <K.Hero look={CHI} pose={idle(C.x, C.y, C.s, { yaw: 0.1, look: 0.3, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) })} rimId="rimR" shadow={0.3} />
      {/* yawn breath puffs */}
      {[0, 1].map((i) => {
        const pt = (t - 56 - i * 12 + 200) % 60;
        return pt < 34 ? (
          <circle key={i} cx={M.x - 60 - pt * 1.6} cy={M.y - 210 - pt * 0.5} r={10 + pt * 0.4} fill="#BFE8FF" opacity={0.5 * (1 - pt / 34)} />
        ) : null;
      })}
    </g>
  );
};

// ---------- P1S22 (100f): break! Tùng pokes Minh "Này! Này! Này!" then the hot bánh bao ----------
export const P1S22: React.FC<ShotProps> = ({ t, len }) => {
  const pokes = [24, 36, 50];
  const jab = (at: number) => (t > at && t < at + 10 ? Math.sin(((t - at) / 10) * Math.PI) : 0);
  const pokeAmt = Math.max(jab(pokes[0]), jab(pokes[1]), jab(pokes[2]));
  const bunOn = t > 66;
  const tung = poseAt(t, [
    { f: 0, p: idle(T.x, T.y, T.s, { yaw: -0.45, look: -0.75, headTilt: 5, armR: { a: 20, b: -14 }, ...faceAt(t, [[0, 'happy'], [len, 'smug']]) }) },
    { f: len * 0.6, p: { x: T.x - 14, armR: { a: lerp(20, 55, clamp((t - 66) / 14)), b: lerp(-14, -30, clamp((t - 66) / 14)) } } },
    { f: len, p: {} },
  ]);
  const minh = poseAt(t, [
    { f: 0, p: idle(M.x, M.y, M.s, { yaw: 0.2, look: 0.2, headTilt: 4, ...faceAt(t, [[0, 'neutral'], [len * 0.6, 'neutral'], [len, 'happy']]) }) },
    { f: len * 0.55, p: { yaw: 0.45, look: 0.85, headTilt: 2 } }, // eyes slide to Tùng's hand
    { f: len, p: {} },
  ]);
  const cx = kf(t, [[0, 800], [len, 835]]);
  const cy = kf(t, [[0, 595], [len, 580]]);
  const zoom = kf(t, [[0, 1.36], [len, 1.62]]);
  const scr = (wx: number, wy: number): [number, number] => [960 + (wx - cx) * zoom, 540 + (wy - cy) * zoom];
  const bunPose = { ...tung, x: T.x - 14 };
  const hw = handWorld(bunPose, 'R');
  const [sx, sy] = scr(T.x - 30, T.y - 190);
  return (
    <g transform={camT(cx, cy, zoom)}>
      <Cls t={t} />
      <KidDesk x={M.x} y={M.y + 52} s={M.s} />
      <KidDesk x={T.x} y={T.y + 52} s={T.s} />
      <K.Hero look={MINH} pose={minh} rimId="rimL" shadow={0.4} />
      <K.Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.4} />
      <K.Hero look={CHI} pose={idle(C.x, C.y, C.s, { yaw: -0.1, look: -0.4, headTilt: 2, ...faceAt(t, [[0, 'neutral'], [len, 'happy']]) })} rimId="rimR" shadow={0.3} />
      {/* the pokes: arm jab + "NÀY!" pops */}
      {pokeAmt > 0 ? (
        <line x1={T.x - 30 * T.s} y1={T.y - 140 * T.s} x2={lerp(T.x - 30 * T.s, M.x + 60, 0.5)} y2={T.y - 150} stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={pokeAmt * 0.8} />
      ) : null}
      <PokeTag t={t} at={pokes[0]} text="NÀY!" x={T.x - 70} y={T.y - 320} />
      <PokeTag t={t} at={pokes[1] + 4} text="NÀY!" x={T.x - 90} y={T.y - 350} />
      <PokeTag t={t} at={pokes[2] + 4} text="NÀY!" x={T.x - 60} y={T.y - 300} />
      {/* the bánh bao, fresh and steaming, in Tùng's right hand */}
      {bunOn ? (
        <g>
          <Glow x={hw.x} y={hw.y - 20} r={110} o={0.4} />
          <g transform={`translate(${hw.x} ${hw.y - 26}) rotate(${hw.a * 0.4 - 10}) scale(0.85 * T.s) scale(${spring(t - 66, { damping: 10, stiffness: 140 })})`}>
            <BanhBao x={0} y={0} s={1} rot={0} />
          </g>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${hw.x - 10 + i * 12} ${hw.y - 80 - i * 6} q ${i % 2 ? 7 : -7} -14 0 -26`} fill="none" stroke="#FFF4D0" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
          ))}
        </g>
      ) : null}
      <Say x={sx} y={sy - 120} tx={sx + 10} ty={sy - 30} text="Tao mới mua bánh bao nóng hổi!" at={70} until={len} t={t} fs={36} />
    </g>
  );
};

// ---------- P1S23 (95f): Tùng whispers, slips his hand into the desk drawer ----------
export const P1S23: React.FC<ShotProps> = ({ t, len }) => {
  const drawerK = easeOut(clamp((t - 8) / 14)); // drawer slides open
  const slipK = easeInOut(clamp((t - 22) / 20)); // hand+bun dive into the drawer
  const tung = poseAt(t, [
    { f: 0, p: idle(T.x, T.y, T.s, { yaw: -0.35, look: -0.6, headTilt: 8, armR: { a: 55, b: -35 }, ...faceAt(t, [[0, 'smug'], [len, 'smug']]) }) },
    { f: len * 0.5, p: { x: T.x - 30, yaw: -0.6, look: -0.95, headTilt: 10, armR: { a: lerp(55, 78, slipK), b: lerp(-35, -6, slipK) }, armL: { a: 20, b: -12 } } },
    { f: len, p: {} },
  ]);
  const minh = poseAt(t, [
    { f: 0, p: idle(M.x, M.y, M.s, { yaw: 0.15, look: 0.2, headTilt: 3, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }) },
    { f: len * 0.5, p: { yaw: 0.4, look: 0.8, headTilt: 5 } }, // watches the sneaky hand
    { f: len, p: {} },
  ]);
  const cx = kf(t, [[0, 810], [len, 800]]);
  const cy = kf(t, [[0, 610], [len, 600]]);
  const zoom = kf(t, [[0, 1.55], [len, 1.78]]);
  const bunPose = { ...tung, x: T.x - 30 };
  const hw = handWorld(bunPose, 'R');
  // the bun dives from hand height down into the drawer mouth
  const bunX = lerp(hw.x, T.x - 10 * T.s, slipK);
  const bunY = lerp(hw.y - 30, T.y + 30 * T.s, slipK);
  const bunVis = t < 40 ? 1 : clamp(1 - (t - 40) / 8);
  return (
    <g transform={camT(cx, cy, zoom)}>
      <Cls t={t} />
      <KidDesk x={M.x} y={M.y + 52} s={M.s} />
      <KidDesk x={T.x} y={T.y + 52} s={T.s} drawer={drawerK} />
      <K.Hero look={MINH} pose={minh} rimId="rimL" shadow={0.4} />
      <K.Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.4} />
      <K.Hero look={CHI} pose={idle(C.x, C.y, C.s, { yaw: -0.15, look: -0.3, headTilt: 4, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) })} rimId="rimR" shadow={0.3} />
      {/* whisper bubble drifting between the two heads */}
      <WhisperBalloon x={(T.x - 30 + M.x) / 2} y={Math.min(T.y, M.y) - 265} s={0.85} t={t} text="…" />
      {/* the bun slipping into the drawer */}
      {bunVis > 0 ? (
        <g transform={`translate(${bunX} ${bunY}) rotate(${lerp(hw.a * 0.4, 0, slipK)}) scale(${0.8 * T.s * bunVis})`} opacity={bunVis}>
          <BanhBao x={0} y={0} s={1} />
        </g>
      ) : null}
      {/* drawer contents glint once the bun is inside */}
      {t > 46 ? <ellipse cx={T.x - 10 * T.s} cy={T.y + 34 * T.s} rx={46} ry={10} fill="#F2B95C" opacity={0.35 * clamp((t - 46) / 10)} /> : null}
    </g>
  );
};
// ---------- P1S24 (112f): "Coi chừng thầy Hùng đi qua đấy." / "Kệ đi," — patrol + dismissal ----------
export const P1S24: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 950], [len * 0.5, 880], [len, 900]]);
  const cy = kf(t, [[0, 580], [len, 560]]);
  const zoom = kf(t, [[0, 1.32], [len, 1.42]]);
  const scr = (wx: number, wy: number): [number, number] => [960 + (wx - cx) * zoom, 540 + (wy - cy) * zoom];
  // thầy Hùng patrols the back of the room, right → left, during the warning
  const thayX = kf(t, [[0, 1560], [len, 1180]]);
  const thayPose = walkPose(thayX, walkPhase(thayX, 1560, 0.62), 880, 0.62, { yaw: -1, look: -0.4, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }, -1);
  const minh = poseAt(t, [
    { f: 0, p: idle(M.x, M.y, M.s, { yaw: 0.15, look: 0.3, headTilt: 4, ...faceAt(t, [[0, 'neutral'], [len, 'worried']]) }) },
    { f: len * 0.45, p: { yaw: 0.5, look: 0.85, armR: { a: 34, b: -22 }, headTilt: 6 } }, // glances back at the patrol
    { f: len, p: {} },
  ]);
  const tung = poseAt(t, [
    { f: 0, p: idle(T.x, T.y, T.s, { yaw: -0.4, look: -0.7, headTilt: 8, armR: { a: 76, b: -8 }, ...faceAt(t, [[0, 'smug'], [len * 0.6, 'smug'], [len, 'happy']]) }) },
    { f: len * 0.6, p: { headTilt: -8, armR: { a: 62, b: -55 }, x: T.x - 6 } }, // "KỆ ĐI!" wave-off
    { f: len, p: {} },
  ]);
  const [sx, sy] = scr(M.x + 20, M.y - 200);
  const [tx2, ty2] = scr(T.x - 20, T.y - 195);
  return (
    <g transform={camT(cx, cy, zoom)}>
      <Cls t={t} />
      {/* thầy Hùng crossing the back of the room (behind the desks) */}
      <K.Hero look={THAY} pose={thayPose} rimId="rimL" shadow={0.3} />
      <KidDesk x={M.x} y={M.y + 52} s={M.s} />
      <KidDesk x={T.x} y={T.y + 52} s={T.s} drawer={1} />
      <K.Hero look={MINH} pose={minh} rimId="rimL" shadow={0.4} />
      <K.Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.4} />
      <K.Hero look={CHI} pose={idle(C.x, C.y, C.s, { yaw: -0.2, look: -0.5, headTilt: 6, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) })} rimId="rimR" shadow={0.3} />
      {/* patrol warning: small "!" over thầy Hùng's path */}
      <IconTag t={t - 46} x={kf(t, [[0, 1560], [len, 1180]]) - 10} y={810} icon={IC.warn} color="#FFB15A" r={34} />
      <Say x={sx + 60} y={sy - 110} tx={sx + 10} ty={sy - 20} text="Coi chừng thầy Hùng đi qua đấy!" at={30} until={98} t={t} fs={34} />
      <Say x={tx2 + 120} y={ty2 - 90} tx={tx2} ty={ty2 - 10} text="KỆ ĐI!" at={98} until={len} t={t} fs={38} />
    </g>
  );
};

// ---------- P1S25 (33f): "đói muốn xỉu." — Tùng's dramatic hunger plea ----------
export const P1S25: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 850], [len, 875]]);
  const cy = kf(t, [[0, 585], [len, 560]]);
  const zoom = kf(t, [[0, 1.6], [len, 1.85]]);
  const scr = (wx: number, wy: number): [number, number] => [960 + (wx - cx) * zoom, 540 + (wy - cy) * zoom];
  const tung = poseAt(t, [
    { f: 0, p: idle(T.x - 6, T.y, T.s, { yaw: -0.55, look: -0.9, headTilt: -8, armL: { a: 58, b: -62 }, armR: { a: 76, b: -8 }, ...faceAt(t, [[0, 'worried'], [len, 'tired']]) }) },
    { f: len * 0.5, p: { headTilt: -4, y: T.y - 6 } },
    { f: len, p: {} },
  ]);
  const minh = idle(M.x, M.y, M.s, { yaw: 0.35, look: 0.75, headTilt: 5, ...faceAt(t, [[0, 'worried'], [len, 'neutral']]) });
  const [sx, sy] = scr(T.x - 30, T.y - 200);
  return (
    <g transform={camT(cx, cy, zoom)}>
      <Cls t={t} />
      <KidDesk x={M.x} y={M.y + 52} s={M.s} />
      <KidDesk x={T.x} y={T.y + 52} s={T.s} drawer={1} />
      <K.Hero look={MINH} pose={minh} rimId="rimL" shadow={0.4} />
      <K.Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.4} />
      {/* stomach growl */}
      <FloatLabel x={T.x - 30} y={T.y - 60} t={t - 12} text="ÙNG ỤC…" color="#F2A0A8" size={40} />
      <Say x={sx + 80} y={sy - 80} tx={sx} ty={sy} text="Đói muốn xỉu!" at={4} until={len} t={t} fs={40} />
    </g>
  );
};

// ---------- P1S26 (69f): Tùng vừa bẻ đôi chiếc bánh bao — the snap ----------
export const P1S26: React.FC<ShotProps> = ({ t, len }) => {
  const SNAP = 46;
  const grip = { x: T.x - 26, y: T.y - 128 };
  // bun: drawer → right hand (f10–30) → two-hand grip point (f30–44) → halves at SNAP
  const outK = easeInOut(clamp((t - 10) / 20));
  const gripK = easeInOut(clamp((t - 30) / 14));
  const tung = poseAt(t, [
    { f: 0, p: idle(T.x, T.y, T.s, { yaw: -0.5, look: -0.85, headTilt: 8, armR: { a: 76, b: -8 }, armL: { a: 20, b: -12 }, ...faceAt(t, [[0, 'smug'], [SNAP, 'smug'], [len, 'shock']]) }) },
    { f: 30, p: { armR: { a: 55, b: -45 }, armL: { a: 48, b: -50 }, headTilt: 4 } }, // both hands close on the bun
    { f: SNAP, p: { headTilt: -6, y: T.y - 5 } },
    { f: len, p: { headTilt: 6, y: T.y } },
  ]);
  const minh = poseAt(t, [
    { f: 0, p: idle(M.x, M.y, M.s, { yaw: 0.2, look: 0.4, headTilt: 3, ...faceAt(t, [[0, 'neutral'], [SNAP - 8, 'neutral'], [len, 'shock']]) }) },
    { f: SNAP, p: { look: 0.55, headTilt: -4 } },
    { f: len, p: {} },
  ]);
  const cx = kf(t, [[0, 800], [SNAP, 800], [len, 828]]);
  const cy = kf(t, [[0, 600], [SNAP, 585], [len, 575]]);
  const zoom = kf(t, [[0, 1.5], [SNAP, 1.62], [len, 1.95]]);
  const sh = shake(t, SNAP, 7, 5);
  const bunPose = { ...tung, x: T.x };
  const hw = handWorld(bunPose, 'R');
  // whole-bun position path
  const bx = lerp(lerp(T.x - 10 * T.s, hw.x, outK), grip.x, gripK);
  const by = lerp(lerp(T.y + 30 * T.s, hw.y - 30, outK), grip.y, gripK);
  const halfT = t - SNAP;
  const sep = halfT > 0 ? easeOut(clamp(halfT / 10)) : 0;
  const scr = (wx: number, wy: number): [number, number] => [960 + (wx - cx) * zoom, 540 + (wy - cy) * zoom];
  const [gx, gy] = scr(grip.x, grip.y);
  return (
    <g transform={camT(cx + sh.x * 0.4, cy + sh.y * 0.4, zoom)}>
      <g transform={`translate(${sh.x} ${sh.y})`}>
        <Cls t={t} />
        <KidDesk x={M.x} y={M.y + 52} s={M.s} />
        <KidDesk x={T.x} y={T.y + 52} s={T.s} drawer={1} />
        <K.Hero look={MINH} pose={minh} rimId="rimL" shadow={0.4} />
        <K.Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.4} />
        {/* the bun: whole until the snap, then two halves with motion lines */}
        {halfT <= 0 ? (
          <g transform={`translate(${bx} ${by}) rotate(${lerp(0, -12, gripK)}) scale(${0.8 * T.s})`} opacity={clamp(outK * 1.4)}>
            <BanhBao x={0} y={0} s={1} />
            <Glow x={0} y={-10} r={70} o={0.3} />
          </g>
        ) : (
          <g>
            <HalfBun x={grip.x - 26 * sep} y={grip.y + 8 * sep} s={0.62 * T.s} rot={-18 * sep} flip={1} />
            <HalfBun x={grip.x + 26 * sep} y={grip.y - 14 * sep} s={0.62 * T.s} rot={14 * sep} flip={-1} />
            {/* motion lines */}
            {[-1, 1].map((d) => [0, 1].map((i) => (
              <line key={`${d}-${i}`} x1={grip.x + d * (20 + i * 16)} y1={grip.y - 16 + i * 18}
                x2={grip.x + d * (44 + i * 22)} y2={grip.y - 24 + i * 22}
                stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={clamp(1 - halfT / 14)} />
            )))}
            {/* crumbs */}
            {[0, 1, 2, 3].map((i) => {
              const a = rnd(7, i) * Math.PI * 2;
              const d = 20 + sep * (50 + rnd(3, i) * 40);
              return <circle key={`c${i}`} cx={grip.x + Math.cos(a) * d * 0.6} cy={grip.y + Math.sin(a) * d * 0.35 - 10} r={4 + rnd(5, i) * 3} fill="#E8DCC4" stroke={INK} strokeWidth={2} opacity={clamp(1 - halfT / 20)} />;
            })}
            <FloatLabel x={gx} y={gy - 120} t={t - SNAP - 4} text="RẮC!" color="#FFE9B0" size={52} />
          </g>
        )}
        {/* anticipation: Tùng's widening eyes sell the "just broke" beat */}
        <IconTag t={t - SNAP - 2} x={T.x - 150} y={T.y - 330} icon={IC.snow} color="#BFE8FF" r={40} />
      </g>
    </g>
  );
};

export const p1c3Shots: ShotMap = { P1S19, P1S20, P1S21, P1S22, P1S23, P1S24, P1S25, P1S26 };
