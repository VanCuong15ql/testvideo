import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p1c5 — "fun phase" opener, end of page 1: the rule poster close-up, Minh's paper-scrap
// experiment (vo tròn → ném → lò xo bật ngược → bốp vào trán), then Tùng's delighted "Đỉnh thật!"
// and "tụi mình đang sống trong game à?" bridge into the page-2 montage. P1S35–P1S41.
//
// DESIGN NOTE
// Set inventory: Cls (Classroom, 'morning') reused every shot; the nội-quy poster is a wall-mounted
// RuleBoard at world (1240,545) — right of the chalkboard, below the pinboard; hero desks are the
// simple front desks (Desk) at each seat; the paper scrap is the story prop (sheet → ball morph).
// Depth layers: bg = classroom walls/chalkboard/pinboard + poster; mid = Chi (back-right seat),
// desks + Minh/Tùng heroes; fg = ClsForeground silhouettes + impact stars/bubbles (Say is screen-space
// sibling after the camT group, per kit rules).
// Blocking: MINH front-left (640,838), TUNG beside him (880,818), CHI front-centre-right (1120,790).
// The paper experiment happens centre-frame between Minh's desk and open floor (~x 700-850, y 880-950).
// Cameras are motivated only: push onto the highlighted rule line, drift down to follow the falling
// ball, pan up with the spring bounce onto Minh's face, pull wide for the celebration, push on Tùng
// for his eye-pop, settle wide for the fist bump.
// Keyframe budget: every shot >=3 moving elements (pose keys + camera drift + prop/particles):
//   S35 highlight pop + 3 sparkles + camera push; S36 Say bubble + Minh reach + paper pop + Tùng sway;
//   S37 crumple morph + throw arc + arm follow-through + camera tilt-down; S38 ball trajectory +
//   Minh flinch/shake + Tùng/Chi reaction + impact star; S39 poster re-highlight + Tùng cheer +
//   Minh head-rub + Chi worried; S40 eye-pop expr + hop + 3 sparkles + glow pulse; S41 Say + fist
//   bump arcs + impact + victory pose + confetti drift + Chi worry.

// blocking spots (world coords) — the LOOKS are MINH/TUNG/CHI above
const B_MINH = K.CLS_MINH;
const B_TUNG = K.CLS_TUNG;
const B_CHI = K.CLS_CHI;

const { Cls, RuleBoard, MINH, TUNG, CHI, INK, PAPER, idle, poseAt, faceAt, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, camT, Hero, Sparkle, Say, Glow, handWorld, rnd } = K;

// ---------- the nội-quy poster (wall-mounted, right of the chalkboard) ----------
const POST = { x: 1240, y: 555, w: 400, h: 290 };
const RULES_TXT = ['TRUNG THỰC TRONG THI', 'KHÔNG ĂN QUÀ VẶT', 'GIỮ GÌN VỆ SINH CHUNG', 'CẤM BẮT NẠT'];
const N = RULES_TXT.length;
/** World-y of rule line `idx`'s highlight band centre. */
const ruleLineY = (idx: number) => POST.y - POST.h / 2 + 110 + idx * ((POST.h - 140) / N) + 8;

const RulePoster: React.FC<{ t: number; idx?: number; at?: number }> = ({ t, idx = -1, at = 0 }) => {
  const hiK = spring(t - at, { damping: 12, stiffness: 100 });
  const show = idx >= 0 && hiK > 0.02;
  return (
    <g>
      <RuleBoard x={POST.x} y={POST.y} w={POST.w} h={POST.h} rules={RULES_TXT} t={t} seed={7} />
      {show ? (
        <g opacity={clamp(hiK * 1.7)}>
          <g transform={`translate(${POST.x} ${ruleLineY(idx)})`}>
            <g transform={`scale(${Math.max(0.01, backOut(clamp(hiK)))}) 1)`}>
              <rect x={-POST.w / 2 + 24} y={-25} width={POST.w - 48} height={48} rx={12} fill="#FFE9A8" opacity={0.62} />
              <rect x={-POST.w / 2 + 24} y={-25} width={POST.w - 48} height={48} rx={12} fill="none" stroke="#B4543F" strokeWidth={4} />
            </g>
          </g>
          <Sparkle x={POST.x - POST.w / 2 + 46} y={ruleLineY(idx) - 30} t={t - at - 8} s={0.7} />
          <Sparkle x={POST.x + POST.w / 2 - 46} y={ruleLineY(idx) + 28} t={t - at - 16} s={0.7} />
        </g>
      ) : null}
    </g>
  );
};

// ---------- hero desk (front of each seat) ----------
const Desk: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-95} y={-14} width={190} height={16} rx={4} fill="#8A6242" stroke={INK} strokeWidth={4} />
    <rect x={-85} y={2} width={14} height={70} fill="#6E4C30" stroke={INK} strokeWidth={3} />
    <rect x={71} y={2} width={14} height={70} fill="#6E4C30" stroke={INK} strokeWidth={3} />
    {/* a couple of books on top */}
    <rect x={-70} y={-26} width={52} height={12} rx={3} fill="#3E5A8C" stroke={INK} strokeWidth={2.5} />
    <rect x={-64} y={-36} width={44} height={11} rx={3} fill="#B4543F" stroke={INK} strokeWidth={2.5} />
  </g>
);

// ---------- paper scrap: flat sheet that crumples into a ball ----------
const Scrap: React.FC<{ x: number; y: number; s?: number; rot?: number; crumple?: number; t?: number }> = ({ x, y, s = 1, rot = 0, crumple = 0, t = 0 }) => {
  const c = clamp(crumple);
  const wob = Math.sin(t * 0.18) * 3 * c;
  return (
    <g transform={`translate(${x} ${y + wob}) rotate(${rot}) scale(${s})`}>
      <g opacity={clamp(1 - c * 1.7)} transform={`scale(${Math.max(0.01, 1 - c * 0.5)})`}>
        <rect x={-30} y={-20} width={60} height={40} rx={4} fill={PAPER} stroke={INK} strokeWidth={3.5} />
        <line x1={-22} y1={-10} x2={18} y2={-10} stroke="#9A8A70" strokeWidth={3} />
        <line x1={-22} y1={0} x2={10} y2={0} stroke="#9A8A70" strokeWidth={3} />
        <line x1={-22} y1={10} x2={14} y2={10} stroke="#9A8A70" strokeWidth={3} />
      </g>
      <g opacity={clamp(c * 1.8)} transform={`scale(${Math.max(0.01, backOut(clamp(c * 1.15)))})`}>
        <circle r={17} fill={PAPER} stroke={INK} strokeWidth={3.5} />
        <path d="M -8 -6 Q 0 -12 8 -4 M -10 5 Q 0 11 10 3" stroke="#9A8A70" strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

// ---------- cast poses (shared across the scene) ----------
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

/** Say tail helper: world point -> screen px under cam (cx,cy,s). */
const scr = (cx: number, cy: number, s: number, wx: number, wy: number) => ({
  x: 960 + (wx - cx) * s,
  y: 540 + (wy - cy) * s,
});
/** Approx world point of a character's head top for Say tails. */
const headTop = (p: { x: number; y: number; s: number }) => ({ x: p.x, y: p.y - 240 * p.s });

// =====================================================================
// P1S35 (120.7–124.0s, len≈101): rule text close-up — "KHÔNG ĂN QUÀ VẶT" highlights.
// =====================================================================
export const P1S35: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.55], [len, 1.78]]);
  return (
    <g transform={camT(1240, 548, s)}>
      <Cls t={t} fg={false} time="morning" />
      <RulePoster t={t} idx={1} at={16} />
      <Glow x={POST.x} y={POST.y} r={340} o={0.1 + 0.04 * Math.sin(t * 0.1)} />
      {[0, 1, 2].map((i) => (
        <Sparkle key={i} x={POST.x - 130 + i * 130} y={ruleLineY(1) - 40 + (i % 2) * 70} t={t - 34 - i * 15} s={0.8} />
      ))}
    </g>
  );
};

// =====================================================================
// P1S36 (124.0–129.0s, len≈149): "Đừng nói với tao lạ." / "Để kiểm chứng, mình thử
// lấy một mẫu giấy nháp." — Minh reacts to the poster, Tùng scheming beside him.
// =====================================================================
const m36Keys: { f: number; p: Partial<Pose> }[] = [
  { f: 0, p: { yaw: 0.3, look: 0.45, armR: { a: 15, b: -10 }, headTilt: 4 } },
  { f: 52, p: { yaw: 0.32, look: 0.5, armR: { a: 55, b: -18 }, headTilt: 6 } }, // pointing at the poster
  { f: 92, p: { yaw: 0.15, look: 0.2, armR: { a: 30, b: -12 }, headTilt: 2 } },
  { f: 112, p: { armR: { a: 58, b: -32 }, look: 0.1, headTilt: 0 } }, // raises the scrap
  { f: 149, p: { armR: { a: 55, b: -30 }, look: 0.15 } },
];
const t36Keys: { f: number; p: Partial<Pose> }[] = [
  { f: 0, p: { look: -0.45, sway: 1, armL: { a: 35, b: -30 }, headTilt: 5 } },
  { f: 60, p: { look: -0.5, armL: { a: 40, b: -35 }, headTilt: 7 } },
  { f: 149, p: { look: -0.35, armL: { a: 30, b: -25 }, headTilt: 3 } },
];
const c36Keys: { f: number; p: Partial<Pose> }[] = [
  { f: 0, p: { look: -0.4, headTilt: 6 } },
  { f: 149, p: { look: -0.3, headTilt: 4 } },
];

export const P1S36: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 880], [len * 0.5, 860], [len, 870]]);
  const cy = kf(t, [[0, 630], [len, 615]]);
  const s = kf(t, [[0, 1.08], [len, 1.16]]);
  const minh = poseAt(t, m36Keys, idle(B_MINH.x, B_MINH.y, B_MINH.s));
  const tung = poseAt(t, t36Keys, idle(B_TUNG.x, B_TUNG.y, B_TUNG.s));
  const chi = poseAt(t, c36Keys, idle(B_CHI.x, B_CHI.y, B_CHI.s));
  const mh = { ...minh, ...faceAt(t, [[0, 'neutral'], [12, 'worried'], [58, 'neutral'], [len, 'neutral']]) };
  const th = { ...tung, ...faceAt(t, [[0, 'smug'], [len, 'smug']]) };
  const ch = { ...chi, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) };
  // the scrap pops into Minh's right hand around f=95 ("mình thử lấy một mẫu giấy nháp")
  const scrapOn = spring(t - 93, { damping: 12, stiffness: 140 });
  const hw = handWorld(mh, 'R');
  const hd = headTop(B_MINH);
  const tip = scr(cx, cy, s, hd.x, hd.y);
  return (
    <>
      <g transform={camT(cx, cy, s)}>
        <Cls t={t} fg={false} time="morning" />
        <RulePoster t={t} idx={1} at={-60} />
        <Desk x={B_CHI.x} y={B_CHI.y + 52} s={B_CHI.s} />
        <Desk x={B_MINH.x} y={B_MINH.y + 55} />
        <Desk x={B_TUNG.x} y={B_TUNG.y + 52} s={B_TUNG.s} />
        <Hero look={CHI} pose={ch} rimId="rimL" shadow={0.5} />
        <Hero look={MINH} pose={mh} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={th} rimId="rimR" shadow={0.5} />
        {scrapOn > 0.05 ? (
          <g transform={`translate(${hw.x} ${hw.y + 8}) scale(${Math.max(0.01, scrapOn)})`}>
            <Scrap x={0} y={0} s={0.9} rot={hw.a * 0.4} crumple={0} t={t} />
          </g>
        ) : null}
      </g>
      <Say x={1000} y={295} tx={tip.x} ty={tip.y} text="Đừng nói với tao lạ." at={18} until={58} t={t} fs={40} maxW={560} />
    </>
  );
};

// =====================================================================
// P1S37 (129.0–131.4s, len≈73): "Vo tròn, rồi ném nhẹ xuống sàn." — close on
// Minh's hands: sheet crumples into a ball, arcs down to the floor.
// =====================================================================
export const P1S37: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 760], [len, 735]]);
  const cy = kf(t, [[0, 795], [len, 825]]);
  const s = kf(t, [[0, 1.5], [len, 1.42]]);
  const keys: { f: number; p: Partial<Pose> }[] = [
    { f: 0, p: { yaw: 0.2, look: 0.3, armR: { a: 55, b: -30 }, headTilt: 3 } },
    { f: 30, p: { yaw: 0.15, look: 0.25, armR: { a: 55, b: -30 }, headTilt: 2 } }, // crumpling
    { f: 40, p: { yaw: 0.3, look: 0.4, armR: { a: 78, b: -18 } } }, // the throw
    { f: 52, p: { armR: { a: 45, b: -20 }, look: 0.5, headTilt: -2 } }, // follow-through, eyes down
    { f: 73, p: { armR: { a: 35, b: -15 }, look: 0.45 } },
  ];
  const minh = { ...poseAt(t, keys, idle(B_MINH.x, B_MINH.y, B_MINH.s)), ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) };
  const tung = { ...poseAt(t, t36Keys, idle(B_TUNG.x, B_TUNG.y, B_TUNG.s)), ...faceAt(t, [[0, 'smug'], [len, 'smug']]) };
  // ball: held until ~f36, then arcs to the floor spot
  const relPose = poseAt(36, keys, idle(B_MINH.x, B_MINH.y, B_MINH.s));
  const hw0 = handWorld(relPose, 'R');
  const FLOOR = { x: 742, y: 946 };
  const u = easeIn(seg(t, 36, 60));
  const flying = t >= 36 && t <= 62;
  const landed = t > 62;
  const bx = flying || landed ? lerp(hw0.x, FLOOR.x, u) : hw0.x;
  const by = (flying || landed ? lerp(hw0.y, FLOOR.y, u) : hw0.y) - (flying ? Math.sin(Math.PI * u) * 46 : 0);
  const crumple = easeOut(seg(t, 5, 30));
  const landImp = landed ? Math.exp(-(t - 62) / 9) : 0;
  return (
    <g transform={camT(cx, cy, s)}>
      <Cls t={t} fg={false} time="morning" />
      <RulePoster t={t} idx={1} at={-60} />
      <Desk x={B_MINH.x} y={B_MINH.y + 55} />
      <Desk x={B_TUNG.x} y={B_TUNG.y + 52} s={B_TUNG.s} />
      <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={tung} rimId="rimR" shadow={0.5} />
      {/* the scrap: in hand → crumpled ball → flight → floor */}
      {t < 60 ? (
        <Scrap
          x={t < 36 ? handWorld(minh, 'R').x : bx}
          y={t < 36 ? handWorld(minh, 'R').y + 8 : by}
          s={0.9 * (1 + landImp * 0.18)}
          rot={(t < 36 ? handWorld(minh, 'R').a : t * 9) * 0.4}
          crumple={t < 36 ? crumple : 1}
          t={t}
        />
      ) : (
        <g transform={`translate(${FLOOR.x} ${FLOOR.y}) scale(${1 + landImp * 0.2} ${1 - landImp * 0.25}) rotate(${settle(t - 62, 10, 1.3, 7)})`}>
          <circle r={17} fill={PAPER} stroke={INK} strokeWidth={3.5} />
          <path d="M -8 -6 Q 0 -12 8 -4 M -10 5 Q 0 11 10 3" stroke="#9A8A70" strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      )}
      {/* tiny dust tick on landing */}
      {landImp > 0.1 ? (
        <g opacity={landImp}>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={FLOOR.x - 16 + i * 16} cy={FLOOR.y - 4 - i * 5} r={4} fill="#C9BFA8" />
          ))}
        </g>
      ) : null}
    </g>
  );
};

// =====================================================================
// P1S38 (131.4–137.2s, len≈172): "Mẫu giấy chưa kịp chạm đất, đã bật ngược
// lại như lò so, vỗ thẳng vào trán cậu." — the spring-bounce bonk.
// =====================================================================
export const P1S38: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 775], [90, 795], [len, 800]]);
  const cy = kf(t, [[0, 825], [90, 715], [len, 705]]);
  const s = kf(t, [[0, 1.45], [90, 1.32], [len, 1.3]]);
  // ball world path: floor bounce ~f35, rocket apex ~f78, forehead hit ~f127, drop & rest
  const bx = kf(t, [[0, 760], [35, 748], [78, 838], [127, 656], [148, 692], [172, 708]]);
  const by = kf(t, [[0, 900], [35, 950], [78, 486], [127, 634], [150, 890], [172, 918]]);
  const imp = Math.exp(-Math.abs(t - 35) / 7) + Math.exp(-Math.abs(t - 127) / 7);
  const mKeys: { f: number; p: Partial<Pose> }[] = [
    { f: 0, p: { yaw: 0.3, look: 0.55, armR: { a: 70, b: -18 }, headTilt: 0 } },
    { f: 108, p: { yaw: 0.25, look: 0.6, armR: { a: 45, b: -18 } } },
    { f: 122, p: { yaw: -0.2, look: -0.3, armL: { a: 60, b: -40 }, headTilt: -8 } }, // feels it coming
    { f: 132, p: { yaw: -0.3, look: -0.4, armL: { a: 75, b: -45 }, headTilt: -18 } }, // BONK
    { f: 150, p: { yaw: -0.15, look: -0.2, armL: { a: 55, b: -35 }, headTilt: -10 } },
    { f: 172, p: { yaw: 0, look: 0, armL: { a: 30, b: -18 }, headTilt: -4 } },
  ];
  const tKeys: { f: number; p: Partial<Pose> }[] = [
    { f: 0, p: { look: 0.4, yaw: 0.3 } },
    { f: 120, p: { look: 0.5, yaw: 0.35 } },
    { f: 130, p: { look: 0.6, yaw: 0.4, headTilt: 10 } }, // "whoa" at the bonk
    { f: 172, p: { look: 0.4, yaw: 0.3, headTilt: 4 } },
  ];
  const cKeys: { f: number; p: Partial<Pose> }[] = [
    { f: 0, p: { look: -0.3, headTilt: 5 } },
    { f: 172, p: { look: -0.2, headTilt: 4 } },
  ];
  const sh = shake(t, 127, 11, 7);
  const minh = { ...poseAt(t, mKeys, idle(B_MINH.x, B_MINH.y, B_MINH.s)), x: B_MINH.x + sh.x, y: B_MINH.y + sh.y, ...faceAt(t, [[0, 'neutral'], [118, 'neutral'], [126, 'shock'], [140, 'oops'], [len, 'worried']]) };
  const tung = { ...poseAt(t, tKeys, idle(B_TUNG.x, B_TUNG.y, B_TUNG.s)), ...faceAt(t, [[0, 'smug'], [128, 'shock'], [len, 'smug']]) };
  const chi = { ...poseAt(t, cKeys, idle(B_CHI.x, B_CHI.y, B_CHI.s)), ...faceAt(t, [[0, 'worried'], [len, 'worried']]) };
  const bonk = clamp((t - 126) / 6);
  return (
    <g transform={camT(cx, cy, s)}>
      <Cls t={t} fg={false} time="morning" />
      <RulePoster t={t} idx={-1} />
      <Desk x={B_CHI.x} y={B_CHI.y + 52} s={B_CHI.s} />
      <Desk x={B_MINH.x} y={B_MINH.y + 55} />
      <Desk x={B_TUNG.x} y={B_TUNG.y + 52} s={B_TUNG.s} />
      <Hero look={CHI} pose={chi} rimId="rimL" shadow={0.5} />
      <Hero look={TUNG} pose={tung} rimId="rimR" shadow={0.5} />
      {/* the invisible-rule shimmer where the ball ricochets */}
      <path d="M 640 952 Q 800 930 900 952" fill="none" stroke="#8FD3FF" strokeWidth={8} strokeLinecap="round" strokeDasharray="24 18" opacity={0.35 * clamp(1 - Math.abs(t - 40) / 60)} />
      <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
      {/* the ball */}
      <g transform={`translate(${bx} ${by}) rotate(${t * 11 + imp * 30}) scale(${1 + imp * 0.3} ${1 - imp * 0.18})`}>
        <circle r={17} fill={PAPER} stroke={INK} strokeWidth={3.5} />
        <path d="M -8 -6 Q 0 -12 8 -4 M -10 5 Q 0 11 10 3" stroke="#9A8A70" strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>
      {/* impact star on the forehead */}
      {bonk > 0 && bonk < 1 ? (
        <g transform={`translate(${656} ${600}) scale(${backOut(clamp(bonk))})`} opacity={clamp(bonk * 2)}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2 + 0.3;
            return <line key={i} x1={Math.cos(a) * 22} y1={Math.sin(a) * 22} x2={Math.cos(a) * 46} y2={Math.sin(a) * 46} stroke="#FFE9B0" strokeWidth={6} strokeLinecap="round" />;
          })}
        </g>
      ) : null}
      {bonk >= 1 && t < 150 ? (
        <text x={700} y={540} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={52} fontWeight={700} fill="#FFE9B0" stroke={INK} strokeWidth={7} paintOrder="stroke" opacity={clamp(1 - (t - 140) / 10)} transform={`translate(${shake(t, 127, 14, 3).x} 0)`}>
          BỐP!
        </text>
      ) : null}
    </g>
  );
};

// =====================================================================
// P1S39 (137.2–140.9s, len≈113): "Giữ gìn vệ sinh chung." / "Đỉnh thật." —
// wide: poster re-highlights rule 3, Tùng cheers, Minh rubs his forehead,
// Chi watches with a worried look (foreshadow).
// =====================================================================
export const P1S39: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 950], [len, 930]]);
  const cy = kf(t, [[0, 625], [len, 615]]);
  const s = kf(t, [[0, 1.05], [len, 1.12]]);
  const mKeys: { f: number; p: Partial<Pose> }[] = [
    { f: 0, p: { yaw: -0.2, look: -0.3, armR: { a: 100, b: -60 }, headTilt: -8 } }, // rubbing forehead
    { f: 60, p: { yaw: -0.15, look: -0.2, armR: { a: 90, b: -55 }, headTilt: -6 } },
    { f: 113, p: { yaw: -0.1, look: -0.1, armR: { a: 70, b: -40 }, headTilt: -3 } },
  ];
  const tKeys: { f: number; p: Partial<Pose> }[] = [
    { f: 0, p: { look: -0.4, yaw: -0.2, sway: 1 } },
    { f: 78, p: { look: -0.45, yaw: -0.25, armL: { a: 30, b: -20 }, armR: { a: 40, b: -25 } } },
    { f: 88, p: { y: 800, armL: { a: 165, b: -15 }, armR: { a: 165, b: -15 } } }, // "Đỉnh thật!" — arms up
    { f: 113, p: { y: 812, armL: { a: 160, b: -15 }, armR: { a: 160, b: -15 } } },
  ];
  const cKeys: { f: number; p: Partial<Pose> }[] = [
    { f: 0, p: { look: -0.55, headTilt: 7, yaw: 0.3 } },
    { f: 113, p: { look: -0.45, headTilt: 6, yaw: 0.3 } },
  ];
  const minh = { ...poseAt(t, mKeys, idle(B_MINH.x, B_MINH.y, B_MINH.s)), ...faceAt(t, [[0, 'worried'], [70, 'worried'], [len, 'smug']]) };
  const tung = { ...poseAt(t, tKeys, idle(B_TUNG.x, B_TUNG.y, B_TUNG.s)), ...faceAt(t, [[0, 'neutral'], [80, 'happy'], [len, 'happy']]) };
  const chi = { ...poseAt(t, cKeys, idle(B_CHI.x, B_CHI.y, B_CHI.s)), ...faceAt(t, [[0, 'worried'], [len, 'worried']]) };
  const th = headTop(B_TUNG);
  const tip = scr(cx, cy, s, th.x, th.y);
  return (
    <>
      <g transform={camT(cx, cy, s)}>
        <Cls t={t} fg time="morning" />
        <RulePoster t={t} idx={2} at={24} />
        <Desk x={B_CHI.x} y={B_CHI.y + 52} s={B_CHI.s} />
        <Desk x={B_MINH.x} y={B_MINH.y + 55} />
        <Desk x={B_TUNG.x} y={B_TUNG.y + 52} s={B_TUNG.s} />
        <Hero look={CHI} pose={chi} rimId="rimL" shadow={0.5} />
        <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={tung} rimId="rimR" shadow={0.5} />
        <Sparkle x={B_TUNG.x - 60} y={B_TUNG.y - 260} t={t - 92} s={0.9} />
        <Sparkle x={B_TUNG.x + 70} y={B_TUNG.y - 230} t={t - 100} s={0.8} />
      </g>
      <Say x={1180} y={295} tx={tip.x} ty={tip.y} text="Đỉnh thật!" at={90} until={112} t={t} fs={46} />
    </>
  );
};

// =====================================================================
// P1S40 (140.9–142.7s, len≈54): "Tùng sáng mắt lên." — push on Tùng:
// eyes go wide, a little hop, sparkles.
// =====================================================================
export const P1S40: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 880], [len, 875]]);
  const cy = kf(t, [[0, 700], [len, 690]]);
  const s = kf(t, [[0, 1.6], [len, 1.75]]);
  const keys: { f: number; p: Partial<Pose> }[] = [
    { f: 0, p: { yaw: 0.2, look: -0.3, armR: { a: 160, b: -15 }, armL: { a: 160, b: -15 }, y: 812 } },
    { f: 20, p: { y: 796, headTilt: 8, look: -0.4 } }, // the "lightbulb" moment
    { f: 34, p: { y: 818, headTilt: 4, armR: { a: 150, b: -20 }, armL: { a: 150, b: -20 } } },
    { f: 54, p: { y: 810, headTilt: 2 } },
  ];
  const pose = { ...poseAt(t, keys, idle(B_TUNG.x, B_TUNG.y, B_TUNG.s)), ...faceAt(t, [[0, 'happy'], [16, 'shock'], [30, 'happy'], [len, 'happy']]) };
  return (
    <g transform={camT(cx, cy, s)}>
      <Cls t={t} fg={false} time="morning" />
      <RulePoster t={t} idx={2} at={-60} />
      <Desk x={B_TUNG.x} y={B_TUNG.y + 52} s={B_TUNG.s} />
      <Hero look={TUNG} pose={pose} rimId="rimR" shadow={0.5} />
      <Glow x={B_TUNG.x} y={B_TUNG.y - 220} r={260} o={0.16 * clamp((t - 14) / 10) * (0.8 + 0.2 * Math.sin(t * 0.2))} />
      <Sparkle x={B_TUNG.x - 90} y={B_TUNG.y - 300} t={t - 18} s={1} />
      <Sparkle x={B_TUNG.x + 80} y={B_TUNG.y - 280} t={t - 30} s={0.9} />
      <Sparkle x={B_TUNG.x + 10} y={B_TUNG.y - 340} t={t - 42} s={0.8} />
    </g>
  );
};

// =====================================================================
// P1S41 (142.7–147.8s, len≈152): "Thế nghĩ là tụi mình đang sống trong
// game à?" / "Ban đầu, mọi thứ vui không tưởng." — Tùng's question, then a
// fist bump + confetti; Chi watches, uneasy (page-2 foreshadow).
// =====================================================================
const MEET = { x: 782, y: 716 };
export const P1S41: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 920], [len, 930]]);
  const cy = kf(t, [[0, 655], [len, 640]]);
  const s = kf(t, [[0, 1.1], [len, 1.16]]);
  const mKeys: { f: number; p: Partial<Pose> }[] = [
    { f: 0, p: { yaw: 0.3, look: 0.4, armR: { a: 20, b: -10 } } },
    { f: 84, p: { yaw: 0.4, look: 0.35, armR: { a: 20, b: -10 } } },
    { f: 96, p: { yaw: 0.45, look: 0.3, armR: { a: 80, b: 35 } } }, // fist bump wind-up
    { f: 116, p: { yaw: 0.3, look: 0.4, armR: { a: 30, b: -15 } } }, // recoil
    { f: 152, p: { yaw: 0.25, look: 0.3, armR: { a: 25, b: -12 }, headTilt: 4 } },
  ];
  const tKeys: { f: number; p: Partial<Pose> }[] = [
    { f: 0, p: { look: -0.4, yaw: -0.3, armL: { a: 40, b: -25 }, armR: { a: 40, b: -25 }, headTilt: 6 } },
    { f: 80, p: { look: -0.45, yaw: -0.35, armL: { a: 45, b: -30 }, armR: { a: 45, b: -30 }, headTilt: 8 } },
    { f: 96, p: { yaw: -0.4, look: -0.4, armL: { a: 105, b: 55 }, armR: { a: 45, b: -30 } } }, // left fist out
    { f: 116, p: { yaw: -0.3, look: -0.35, armL: { a: 60, b: -30 }, armR: { a: 40, b: -25 } } },
    { f: 130, p: { y: 800, armL: { a: 165, b: -15 }, armR: { a: 165, b: -15 }, headTilt: 2 } }, // victory
    { f: 152, p: { y: 812, armL: { a: 160, b: -15 }, armR: { a: 160, b: -15 } } },
  ];
  const cKeys: { f: number; p: Partial<Pose> }[] = [
    { f: 0, p: { look: -0.5, headTilt: 7, yaw: 0.35 } },
    { f: 80, p: { look: -0.55, headTilt: 8, yaw: 0.35 } }, // worried as they celebrate
    { f: 152, p: { look: -0.4, headTilt: 5, yaw: 0.3 } },
  ];
  const sh = shake(t, 110, 9, 4);
  const minh = { ...poseAt(t, mKeys, idle(B_MINH.x, B_MINH.y, B_MINH.s)), x: B_MINH.x + sh.x, y: B_MINH.y + sh.y, ...faceAt(t, [[0, 'smug'], [len, 'smug']]) };
  const tung = { ...poseAt(t, tKeys, idle(B_TUNG.x, B_TUNG.y, B_TUNG.s)), x: B_TUNG.x + sh.x * 0.6, y: B_TUNG.y + sh.y * 0.6, ...faceAt(t, [[0, 'happy'], [96, 'shock'], [110, 'happy'], [len, 'happy']]) };
  const chi = { ...poseAt(t, cKeys, idle(B_CHI.x, B_CHI.y, B_CHI.s)), ...faceAt(t, [[0, 'worried'], [len, 'worried']]) };
  // the two fists arc in and bonk at MEET ~f108
  const fk = (t0: number) => backOut(seg(t, t0, t0 + 10));
  const fistL = {
    x: lerp(712, MEET.x, fk(96)) + (t > 112 ? (t - 112) * -1.6 : 0),
    y: lerp(762, MEET.y, fk(96)) + (t > 112 ? (t - 112) * 1.4 : 0),
    o: t < 94 ? 0 : 1,
  };
  const fistR = {
    x: lerp(852, MEET.x, fk(99)) + (t > 112 ? (t - 112) * 1.6 : 0),
    y: lerp(758, MEET.y, fk(99)) + (t > 112 ? (t - 112) * 1.2 : 0),
    o: t < 97 ? 0 : 1,
  };
  const bump = t > 104 && t < 118 ? Math.exp(-(t - 108) / 5) : 0;
  const th = headTop(B_TUNG);
  const tip = scr(cx, cy, s, th.x, th.y);
  // confetti drift for "mọi thứ vui không tưởng"
  const confetti = Array.from({ length: 10 }, (_, i) => {
    const fx = 560 + rnd(11, i) * 720;
    const fy = 240 + rnd(23, i) * 480 + ((t * (14 + rnd(5, i) * 10)) % 160);
    const fo = t < 112 ? 0 : clamp(1 - ((t - 112) % 40) / 40) * 0.8;
    return <circle key={i} cx={fx} cy={fy} r={4 + rnd(7, i) * 3} fill={['#FFE9A8', '#8FD3FF', '#FF9EC7', '#9FD8A8'][i % 4]} opacity={fo} />;
  });
  return (
    <>
      <g transform={camT(cx, cy, s)}>
        <Cls t={t} fg time="morning" />
        <RulePoster t={t} idx={2} at={-80} />
        <Desk x={B_CHI.x} y={B_CHI.y + 52} s={B_CHI.s} />
        <Desk x={B_MINH.x} y={B_MINH.y + 55} />
        <Desk x={B_TUNG.x} y={B_TUNG.y + 52} s={B_TUNG.s} />
        <Hero look={CHI} pose={chi} rimId="rimL" shadow={0.5} />
        <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={tung} rimId="rimR" shadow={0.5} />
        {/* fist bump */}
        {fistL.o > 0 ? (
          <g opacity={fistL.o} transform={`translate(${fistL.x} ${fistL.y}) scale(${1 + bump * 0.25})`}>
            <circle r={15} fill={MINH.skin} stroke={INK} strokeWidth={4} />
          </g>
        ) : null}
        {fistR.o > 0 ? (
          <g opacity={fistR.o} transform={`translate(${fistR.x} ${fistR.y}) scale(${1 + bump * 0.25})`}>
            <circle r={15} fill={TUNG.skin} stroke={INK} strokeWidth={4} />
          </g>
        ) : null}
        {bump > 0.05 ? (
          <g transform={`translate(${MEET.x} ${MEET.y - 10}) scale(${backOut(clamp(bump * 1.4))})`} opacity={bump}>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const a = (i / 6) * Math.PI * 2 + 0.2;
              return <line key={i} x1={Math.cos(a) * 20} y1={Math.sin(a) * 20} x2={Math.cos(a) * (34 + 30 * bump)} y2={Math.sin(a) * (34 + 30 * bump)} stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" />;
            })}
          </g>
        ) : null}
        <Sparkle x={MEET.x - 40} y={MEET.y - 60} t={t - 106} s={0.9} />
        <Sparkle x={MEET.x + 50} y={MEET.y - 80} t={t - 116} s={0.8} />
        {confetti}
      </g>
      <Say x={1240} y={285} tx={tip.x} ty={tip.y} text="Thế nghĩ là tụi mình đang sống trong game à?" at={20} until={84} t={t} fs={34} maxW={660} />
    </>
  );
};

export const p1c5Shots: ShotMap = { P1S35, P1S36, P1S37, P1S38, P1S39, P1S40, P1S41 };
