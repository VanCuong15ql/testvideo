import React from 'react';
import { ShotMap, ShotProps, DizzyStars } from '../../../engine';
import * as K from './common';

// Scene p2c1 — page 2 "fun phase" montage: (a) exam-time honesty — a kid who tries to
// peek gets instantly fogged like 10-degree myopia; (b) canteen — two lớp-12 guys try to
// extort Tùng's breakfast money, Minh just walks over, points at the NỘI QUY sign and reads
// the rule aloud; an invisible wall of air blasts the bullies back two metres onto the floor.
// P2S1–P2S9. Sets: Cls (exam, morning) then Canteen (lunch).
//
// DESIGN NOTE
// Sets/props: Cls (morning) + THAY at podium + custom exam desks + chalk boards; Canteen +
// RuleBoard "NỘI QUY" sign on the right wall + BanhMi/BanhBao in Tùng's hands + RuleWall
// shimmer + shockwave ring + spilled papers.
// Depth: bg = set/lamps/windows/steam → mid = sign, desks, far characters → fg = food props,
// particles, DizzyStars, Say bubble (screen space, sibling after camT).
// Blocking — exam: MINH/TUNG/CHI at front desks writing (backs to class), THAY at podium,
// cheater Kid peeks left at victim Kid. Canteen: TUNG x640 (left, holding breakfast),
// OLD1 x1080 + OLD2 x1330 looming right, NỘI QUY sign (1600,300), MINH walks in from the left
// and stops x900 pointing up-right. Blast wall vertical at x≈995 shoves the guys +175 right.
// Keyframe budget: every shot ≥3 movers — pose keys, camera drift/punch, prop motion
// (countdown, chalk write-on, food bob, steam), particles (dust, papers, haze).

const {
  MINH, TUNG, OLD1, OLD2, THAY, KIDS, Kid, Cls, Canteen,
  RuleBoard, RuleWall, BanhMi, BanhBao, Tag, FloatLabel, Glow, Dust, Say, DrawOn,
  camT, kf, clamp, lerp, easeOut, easeIn, settle, shake, rnd,
  poseAt, faceAt, walkPose, travel, idle, Hero,
} = K;

// ---------- exam blocking ----------
const EX_MINH = { x: 620, y: 846, s: 1.0 };
const EX_TUNG = { x: 860, y: 826, s: 0.94 };
const EX_THAY = { x: 1330, y: 716, s: 0.85 };
const VICT = { x: 760, y: 806, s: 1.0 };
const PEAK = { x: 1030, y: 800, s: 0.98 };

/** Simple exam desk: top plank + legs, front edge at `y`. */
const ExamDesk: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 200 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-16} width={w} height={18} rx={4} fill="#8A6452" stroke={K.INK} strokeWidth={4} />
    <rect x={-w / 2 + 10} y={2} width={14} height={64} fill="#5B4038" stroke={K.INK} strokeWidth={3} />
    <rect x={w / 2 - 24} y={2} width={14} height={64} fill="#5B4038" stroke={K.INK} strokeWidth={3} />
    {/* paper on the desk */}
    <rect x={-w / 2 + 30} y={-26} width={90} height={12} rx={2} fill={K.PAPER} stroke={K.INK} strokeWidth={2.5} transform={`rotate(-4 ${-w / 2 + 75} -20)`} />
  </g>
);

/** Chalk header for the exam board (writing area x 426-1054, y 196-524). */
const ExamHead: React.FC<{ t: number }> = ({ t }) => {
  const o1 = clamp((t - 4) / 10);
  const o2 = clamp((t - 16) / 10);
  const o3 = clamp((t - 30) / 8);
  return (
    <g fontFamily="'Segoe Print','Comic Sans MS',cursive" fill="#EDEFE6">
      {/* faded earlier lesson still ghosted on the board */}
      <g opacity={0.12} fontSize={30}>
        <text x={470} y={250}>a + b = c</text>
        <text x={830} y={490}>12 ÷ 4 = 3</text>
      </g>
      <text x={740} y={270} textAnchor="middle" fontSize={46} opacity={0.95 * o1} fontWeight={700}>ĐỀ KIỂM TRA</text>
      <text x={740} y={360} textAnchor="middle" fontSize={72} opacity={0.95 * o2} fontWeight={700}>15 PHÚT</text>
      <text x={740} y={450} textAnchor="middle" fontSize={34} opacity={0.85 * o3}>Môn: TỔNG HỢP</text>
      {/* chalk underline draws on */}
      <DrawOn d="M 480 390 L 1000 390" t={t - 24} dur={10} color="#EDEFE6" width={4} />
    </g>
  );
};

/** The rule written in chalk for P2S3. */
const HonestyChalk: React.FC<{ t: number }> = ({ t }) => {
  const o1 = clamp((t - 3) / 9);
  const o2 = clamp((t - 14) / 9);
  const o3 = clamp((t - 25) / 8);
  const o4 = clamp((t - 36) / 10);
  return (
    <g fontFamily="'Segoe Print','Comic Sans MS',cursive" fill="#EDEFE6">
      <text x={740} y={262} textAnchor="middle" fontSize={38} opacity={0.5}>NỘI QUY</text>
      <text x={740} y={350} textAnchor="middle" fontSize={76} fontWeight={700} opacity={0.95 * o1}>TRUNG THỰC</text>
      <text x={740} y={452} textAnchor="middle" fontSize={76} fontWeight={700} opacity={0.95 * o2}>TRONG THI CỬ</text>
      <DrawOn d="M 500 480 L 980 480" t={t - 30} dur={8} color="#EDEFE6" width={5} />
      <circle cx={740} cy={376} r={168} fill="none" stroke="#E86A92" strokeWidth={7} opacity={0.85 * o4} strokeDasharray="1100" strokeDashoffset={1100 * (1 - o4)} transform="rotate(-4 740 376)" />
      {/* chalk dust at the writing hand */}
      {[0, 1, 2].map((i) => {
        const k = (t * 0.35 + i * 0.31) % 1;
        return <circle key={i} cx={560 + i * 190 + k * 30} cy={340 + (i % 2) * 90 - k * 30} r={4 + k * 7} fill="#EDEFE6" opacity={(1 - k) * 0.35 * o2} />;
      })}
    </g>
  );
};

/** Floating emphasis tag inside world space (thermos FloatTag pattern). */
const Pop: React.FC<{ t: number; at: number; text: string; x: number; y: number; fs?: number; color?: string }> = ({ t, at, text, x, y, fs = 44, color = '#FFE9B0' }) => {
  if (t < at) return null;
  const o = clamp(1 - (t - at) / 46);
  return (
    <g transform={`translate(${x} ${y - (t - at) * 0.7})`} opacity={o}>
      <text x={0} y={0} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={fs} fontWeight={700} fill={color} stroke={K.INK} strokeWidth={6} paintOrder="stroke">{text}</text>
    </g>
  );
};

// ---------- canteen blocking ----------
const CT_TUNG = { x: 640, y: 852, s: 1.02 };
const CT_OLD1 = { x: 1080, y: 862, s: 1.06 };
const CT_OLD2 = { x: 1330, y: 838, s: 0.96 };
const CT_MINH = { x: 900, y: 858, s: 1.05 };
const SIGN = { x: 1600, y: 300 };
const WALL_X = 995;
const BLAST = 175; // ~2 metres of screen travel

/** Tùng clutching his breakfast (bánh mì + bánh bao) at chest height. */
const TungFood: React.FC<{ x: number; y: number; s: number; t: number; rot?: number }> = ({ x, y, s, t, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <g transform={`translate(${30 * s} ${-108 * s}) rotate(-8) scale(${0.72 * s})`}>
      <BanhMi x={0} y={0} s={1} rot={0} />
    </g>
    <g transform={`translate(${-34 * s} ${-96 * s}) rotate(10) scale(${0.55 * s})`}>
      <BanhBao x={0} y={0} s={1} rot={0} />
    </g>
    {/* tiny steam off the warm food */}
    <path d={`M ${-10 * s} ${-140 * s} q 6 -14 0 -26`} stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5 + 0.2 * Math.sin(t * 0.3)} />
  </g>
);

/** The NỘI QUY sign hung on the canteen's right wall. */
const CanteenSign: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(${SIGN.x} ${SIGN.y}) rotate(-2)`}>
    <RuleBoard x={0} y={0} w={360} h={300} t={t}
      rules={['CẤM BẮT NẠT BẠN BÈ', 'NÓI CHUYỆN NHỎ', 'GIỮ GÌN VỆ SINH', 'ĐÚNG GIỜ LÊN LỚP']} />
  </g>
);

// ============================ EXAM (P2S1–P2S3) ============================

// P2S1: "Giờ kiểm tra 15 phút," — exam wide: THAY patrols, kids write, countdown chip
export const P2S1: React.FC<ShotProps> = ({ t, len }) => {
  const secs = Math.max(0, 900 - Math.floor(t * 0.8));
  const mm = Math.floor(secs / 60);
  const ss = String(secs % 60).padStart(2, '0');
  const thay = poseAt(t, [
    { f: 0, p: idle(EX_THAY.x, EX_THAY.y, EX_THAY.s, { yaw: -0.3, look: -0.4, armL: { a: 30, b: -72 }, armR: { a: 30, b: -72 } }) },
    { f: len * 0.5, p: { headTilt: -4, look: -0.5 } },
    { f: len, p: { headTilt: 3, yaw: -0.15, look: -0.2 } },
  ]);
  const minh = poseAt(t, [
    { f: 0, p: idle(EX_MINH.x, EX_MINH.y, EX_MINH.s, { back: 1, armR: { a: 52, b: -38 }, armL: { a: 20, b: -14 } }) },
    { f: len * 0.6, p: { armR: { a: 58, b: -44 }, headTilt: 3 } },
    { f: len, p: { armR: { a: 50, b: -36 } } },
  ]);
  const tung = poseAt(t, [
    { f: 0, p: idle(EX_TUNG.x, EX_TUNG.y, EX_TUNG.s, { back: 1, armR: { a: 55, b: -40 }, armL: { a: 18, b: -12 } }) },
    { f: len, p: { armR: { a: 47, b: -33 }, headTilt: -2 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 990], [len, 960]]), kf(t, [[0, 590], [len, 575]]), kf(t, [[0, 1.02], [len, 1.14]]))}>
      <Cls t={t} time="morning" board={<ExamHead t={t} />} />
      {/* front desks with the heroes writing */}
      <ExamDesk x={EX_MINH.x} y={EX_MINH.y + 62} />
      <ExamDesk x={EX_TUNG.x} y={EX_TUNG.y + 60} />
      <Hero look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }} rimId="rimL" shadow={0.5} />
      <Hero look={THAY} pose={{ ...thay, ...faceAt(t, [[0, 'neutral'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      {/* exam timer chip + sweeping second hand */}
      <Tag x={330} y={168} t={t + 4} text={`KIỂM TRA ${mm}:${ss}`} w={430} />
      <g transform={`translate(620 168)`}>
        <circle r={30} fill={K.PAPER} stroke={K.INK} strokeWidth={4} />
        <line x1={0} y1={0} x2={0} y2={-20} stroke="#B4543F" strokeWidth={4} strokeLinecap="round" transform={`rotate(${(secs % 60) * 6})`} />
        <circle r={4} fill={K.INK} />
      </g>
      <Dust t={t} seed={11} x0={420} y0={220} w={1080} h={520} n={26} o={0.5} />
    </g>
  );
};

// P2S2: "đứa nào định liếc bài bạn là hai mắt tự động mờ tịt như đeo kính cận 10 độ."
// — close on two desks: the cheater turns, fog + thick glasses slam on
export const P2S2: React.FC<ShotProps> = ({ t, len }) => {
  const turn = easeOut(clamp(t / 34)); // head comes round to peek
  const fog = easeOut(clamp((t - 52) / 10)); // myopia fog hits
  const shakeX = Math.sin(t * 1.5) * 5 * fog;
  const victimTurn = lerp(1, 0.35, clamp((t - 66) / 16)); // unimpressed, turns back to work
  const eyeX = PEAK.x + 26 * PEAK.s + shakeX;
  const eyeY = PEAK.y - 154 * PEAK.s;
  return (
    <g transform={camT(kf(t, [[0, 940], [len * 0.6, 900], [len, 895]]), kf(t, [[0, 640], [len, 620]]), kf(t, [[0, 1.55], [len * 0.6, 1.85], [len, 2.0]]))}>
      <Cls t={t} time="morning" fg={false} board={null} />
      <ExamDesk x={VICT.x} y={VICT.y + 62} w={220} />
      <ExamDesk x={PEAK.x} y={PEAK.y + 60} w={220} />
      <Kid x={VICT.x} y={VICT.y} s={VICT.s} look={KIDS[0]} turn={victimTurn} t={t} />
      <g transform={`translate(${shakeX} 0)`}>
        <Kid x={PEAK.x} y={PEAK.y} s={PEAK.s} look={KIDS[3]} turn={lerp(0.12, 1, turn)} t={t} />
      </g>
      {/* the fog: white haze over the eyes + heavy myopia glasses */}
      <g opacity={fog}>
        <ellipse cx={eyeX} cy={eyeY - 6} rx={62 * PEAK.s} ry={54 * PEAK.s} fill="#FFFFFF" opacity={0.72} />
        <ellipse cx={eyeX - 18} cy={eyeY - 22} rx={30 * PEAK.s} ry={20 * PEAK.s} fill="#FFFFFF" opacity={0.5} />
        {/* thick "cận 10 độ" glasses */}
        <g stroke="#2A2233" strokeWidth={6} fill="#DCEBF5" fillOpacity={0.35}>
          <circle cx={eyeX - 16} cy={eyeY} r={17} />
          <circle cx={eyeX + 26} cy={eyeY} r={17} />
          <path d={`M ${eyeX - 16 + 17} ${eyeY} L ${eyeX + 26 - 17} ${eyeY}`} fill="none" />
          <path d={`M ${eyeX - 16 - 17} ${eyeY - 4} L ${eyeX - 16 - 30} ${eyeY - 14}`} fill="none" />
        </g>
        {/* blur smear lines */}
        {[-14, 0, 14].map((o) => (
          <line key={o} x1={eyeX - 46} y1={eyeY - 26 + o} x2={eyeX + 52} y2={eyeY - 26 + o} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
        ))}
      </g>
      <Pop t={t} at={54} text="KÍNH CẬN 10 ĐỘ!" x={PEAK.x + 40} y={560} fs={46} />
      <FloatLabel x={VICT.x} y={640} t={t - 70} text="..." size={56} color="#8B7BB8" />
    </g>
  );
};

// P2S3: "Trung thực trong thi cử." — the rule slams onto the board in chalk
export const P2S3: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 760], [len, 745]]), kf(t, [[0, 380], [len, 372]]), kf(t, [[0, 1.7], [len * 0.5, 1.95], [len, 2.1]]))}>
      <Cls t={t} time="morning" fg={false} board={<HonestyChalk t={t} />} />
      {/* two blurred heads at the bottom edge for depth */}
      <g opacity={0.85}>
        <circle cx={560} cy={1010} r={52} fill="#1E1834" />
        <circle cx={1330} cy={1020} r={58} fill="#241E3C" />
      </g>
    </g>
  );
};

// ============================ CANTEEN (P2S4–P2S9) ============================

// P2S4: "Lúc xuống canteen," — Tùng walks in with his breakfast, steam and lamps alive
export const P2S4: React.FC<ShotProps> = ({ t, len }) => {
  const x = kf(t, [[0, -140], [len * 0.7, CT_TUNG.x], [len, CT_TUNG.x]], easeOut);
  const moving = t < len * 0.7;
  const wp = travel(t, -140, CT_TUNG.x, { f0: 0, f1: len * 0.7, ground: 995, scale: CT_TUNG.s, facing: 1, extra: { expr: 'happy' } });
  const idleP = idle(CT_TUNG.x, CT_TUNG.y, CT_TUNG.s, {
    yaw: 0.45, look: 0.55, armL: { a: 45, b: -55 }, armR: { a: 45, b: -55 },
    ...faceAt(t, [[0, 'happy'], [len, 'happy']]),
  });
  const pose = moving ? wp : { ...idleP, x };
  return (
    <g transform={camT(kf(t, [[0, 780], [len, 920]]), kf(t, [[0, 620], [len, 640]]), kf(t, [[0, 1.0], [len, 1.12]]))}>
      <Canteen t={t} />
      {/* a classmate already eating at the left table */}
      <Kid x={430} y={838} s={0.9} look={KIDS[4]} turn={0.4} t={t} />
      <Hero look={TUNG} pose={pose} rimId="rimL" shadow={0.5} />
      <TungFood x={pose.x} y={pose.y} s={pose.scale} t={t} rot={Math.sin(t * 0.12) * 3} />
      <Glow x={960} y={330} r={380} kind="warm" o={0.1} />
    </g>
  );
};

// P2S5: "mấy anh lớp 12 định chặn đường xin đẻo tiền ăn sáng của Tùng."
// — the two seniors step in, one reaches out palm-up, Tùng shrinks back clutching his food
export const P2S5: React.FC<ShotProps> = ({ t, len }) => {
  const step = easeOut(clamp(t / 18)); // guys step in from the right
  const reach = easeOut(clamp((t - 14) / 14)); // demanding hand extends
  const flinch = easeOut(clamp((t - 22) / 14)); // Tùng steps back
  const o1x = lerp(CT_OLD1.x + 320, CT_OLD1.x, step);
  const o2x = lerp(CT_OLD2.x + 260, CT_OLD2.x, step);
  const tungX = lerp(CT_TUNG.x, CT_TUNG.x - 46, flinch);
  const reachWob = Math.sin(t * 0.35) * 8 * reach;
  const tung = idle(tungX, CT_TUNG.y, CT_TUNG.s, {
    yaw: 0.4, look: 0.45, headTilt: 6,
    armL: { a: 52, b: -58 }, armR: { a: 48, b: -52 },
    ...faceAt(t, [[0, 'worried'], [len * 0.5, 'worried'], [len, 'worried']]),
  });
  const old1 = idle(o1x, CT_OLD1.y, CT_OLD1.s, {
    yaw: -0.45, look: -0.5, headTilt: -4,
    armL: { a: lerp(15, 72, reach), b: lerp(-10, -12, reach) + reachWob * 0.3 },
    armR: { a: 12, b: -10 },
    ...faceAt(t, [[0, 'smug'], [len, 'smug']]),
  });
  const old2 = idle(o2x, CT_OLD2.y, CT_OLD2.s, {
    yaw: -0.4, look: -0.45, headTilt: 5,
    armL: { a: 20, b: -45 }, armR: { a: 18, b: -40 }, // arms crossed-ish, laughing
    ...faceAt(t, [[0, 'happy'], [len, 'smug']]),
  });
  return (
    <g transform={camT(kf(t, [[0, 1020], [len, 1060]]), kf(t, [[0, 620], [len, 610]]), kf(t, [[0, 1.08], [len, 1.28]]))}>
      <Canteen t={t} />
      <CanteenSign t={t} />
      <Kid x={430} y={838} s={0.9} look={KIDS[4]} turn={0.4} t={t} />
      <Hero look={OLD2} pose={old2} rimId="rimL" shadow={0.5} />
      <Hero look={OLD1} pose={old1} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.5} />
      <TungFood x={tungX} y={CT_TUNG.y} s={CT_TUNG.s} t={t} rot={-flinch * 8} />
      {/* demand emphasis */}
      <Pop t={t} at={30} text="ĐẺO TIỀN!" x={CT_OLD1.x - 40} y={600} fs={40} color="#FF9A7A" />
      <FloatLabel x={tungX} y={640} t={t - 34} text="!" size={64} color="#FF6A5A" />
      {/* reaching-hand motion ticks */}
      {reach > 0.7 ? [-1, 1].map((s) => (
        <path key={s} d={`M ${o1x - 150 - s * 20} ${CT_OLD1.y - 130} q ${-14 * s} -10 ${-22 * s} 0`} fill="none" stroke={K.PAPER} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      )) : null}
    </g>
  );
};

// P2S6: "Mình chẳng cần động tay, cậu chỉ cần bước tới, chỉ thẳng vào tấm biển
// quy định ở hành lang và đọc to." — Minh strolls in calm, stops, points at the sign
export const P2S6: React.FC<ShotProps> = ({ t, len }) => {
  const STOP = 105; // frames to arrive (phase ≈ 10π → legs near neutral at stop)
  const moving = t < STOP;
  const wp = travel(t, -220, CT_MINH.x, { f0: 0, f1: STOP, ground: 995, scale: CT_MINH.s, facing: 1, extra: { expr: 'neutral' } });
  // frozen stride at the stop frame → settle into the pointing pose
  const wpStop = walkPose(CT_MINH.x, STOP * 0.3, 995, CT_MINH.s, { expr: 'neutral' }, 1);
  const pose = moving
    ? wp
    : poseAt(t - STOP, [
        { f: 0, p: {} },
        { f: 16, p: { armL: { a: 10, b: -8 }, armR: { a: 10, b: -8 }, yaw: 0.2 } },
        { f: 34, p: { armR: { a: 104, b: -18 }, handR: 'point', yaw: 0.5, look: 0.6, headTilt: -6, expr: 'neutral' } },
        { f: len, p: { yaw: 0.55, look: 0.65, headTilt: -7 } },
      ], wpStop);
  // guys notice him and turn their heads (they already face left toward Tùng; now look further left)
  const old1 = poseAt(t, [
    { f: 0, p: idle(CT_OLD1.x, CT_OLD1.y, CT_OLD1.s, { yaw: -0.45, look: -0.5, armL: { a: 62, b: -12 }, armR: { a: 12, b: -10 }, ...faceAt(t, [[0, 'smug'], [len * 0.5, 'shock'], [len, 'shock']]) }) },
    { f: len, p: { yaw: -0.6, look: -0.7, headTilt: -8 } },
  ]);
  const old2 = poseAt(t, [
    { f: 0, p: idle(CT_OLD2.x, CT_OLD2.y, CT_OLD2.s, { yaw: -0.4, look: -0.45, armL: { a: 20, b: -45 }, armR: { a: 18, b: -40 }, ...faceAt(t, [[0, 'smug'], [len * 0.5, 'worried'], [len, 'worried']]) }) },
    { f: len, p: { yaw: -0.55, look: -0.65, headTilt: 8 } },
  ]);
  const tung = idle(CT_TUNG.x - 46, CT_TUNG.y, CT_TUNG.s, {
    yaw: 0.5, look: 0.55, armL: { a: 52, b: -58 }, armR: { a: 48, b: -52 },
    ...faceAt(t, [[0, 'worried'], [len * 0.5, 'happy'], [len, 'happy']]),
  });
  return (
    <g transform={camT(kf(t, [[0, 700], [STOP, 980], [len, 1060]]), kf(t, [[0, 600], [len, 630]]), kf(t, [[0, 1.05], [STOP, 1.15], [len, 1.28]]))}>
      <Canteen t={t} />
      <CanteenSign t={t} />
      <Hero look={OLD2} pose={old2} rimId="rimL" shadow={0.5} />
      <Hero look={OLD1} pose={old1} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.5} />
      <TungFood x={CT_TUNG.x - 46} y={CT_TUNG.y} s={CT_TUNG.s} t={t} rot={-6} />
      <Hero look={MINH} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      {/* aim line hint toward the sign while he points */}
      {t > STOP + 30 ? (
        <path d={`M ${CT_MINH.x + 120} ${CT_MINH.y - 170} Q ${(CT_MINH.x + SIGN.x) / 2} ${CT_MINH.y - 260} ${SIGN.x - 60} ${SIGN.y + 60}`} fill="none" stroke="#FFE9B0" strokeWidth={4} strokeDasharray="14 12" opacity={0.4} />
      ) : null}
      <Pop t={t} at={STOP + 40} text="ĐỌC TO!" x={CT_MINH.x - 60} y={560} fs={38} />
    </g>
  );
};

// P2S7: "Nghiêm cấm hành vi bắt nạt bạn bè." — Minh reads the rule aloud (quoted → Say)
export const P2S7: React.FC<ShotProps> = ({ t, len }) => {
  const minh = poseAt(t, [
    { f: 0, p: idle(CT_MINH.x, CT_MINH.y, CT_MINH.s, { yaw: 0.55, look: 0.65, headTilt: -7, armR: { a: 104, b: -18 }, handR: 'point', armL: { a: 10, b: -8 } }) },
    { f: len * 0.6, p: { headTilt: -9, yaw: 0.6, look: 0.7 } },
    { f: len, p: { headTilt: -6 } },
  ]);
  const old1 = poseAt(t, [
    { f: 0, p: idle(CT_OLD1.x, CT_OLD1.y, CT_OLD1.s, { yaw: -0.6, look: -0.7, headTilt: -8, armL: { a: 55, b: -15 }, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) }) },
    { f: len, p: { headTilt: -12, armL: { a: 40, b: -10 } } },
  ]);
  const old2 = poseAt(t, [
    { f: 0, p: idle(CT_OLD2.x, CT_OLD2.y, CT_OLD2.s, { yaw: -0.55, look: -0.65, headTilt: 8, ...faceAt(t, [[0, 'worried'], [len, 'shock']]) }) },
    { f: len, p: { headTilt: 12 } },
  ]);
  const tung = idle(CT_TUNG.x - 46, CT_TUNG.y, CT_TUNG.s, {
    yaw: 0.55, look: 0.6, armL: { a: 52, b: -58 }, armR: { a: 48, b: -52 },
    ...faceAt(t, [[0, 'happy'], [len, 'happy']]),
  });
  // the sign's rule line flares as he reads it
  const flare = 0.5 + 0.3 * Math.sin(t * 0.25);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1090], [len, 1110]]), kf(t, [[0, 635], [len, 628]]), kf(t, [[0, 1.22], [len, 1.34]]))}>
        <Canteen t={t} />
        <CanteenSign t={t} />
        <Glow x={SIGN.x} y={SIGN.y + 40} r={240} kind="warm" o={flare * 0.35} />
        <Hero look={OLD2} pose={old2} rimId="rimL" shadow={0.5} />
        <Hero look={OLD1} pose={old1} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.5} />
        <TungFood x={CT_TUNG.x - 46} y={CT_TUNG.y} s={CT_TUNG.s} t={t} rot={-6} />
        <Hero look={MINH} pose={{ ...minh, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }} rimId="rimR" shadow={0.5} />
        <RuleWall x0={WALL_X} y0={560} x1={WALL_X} y1={990} o={clamp((t - 30) / 20) * 0.25} t={t} />
      </g>
      {/* quoted line — screen space, tail on Minh's head */}
      <Say x={790} y={295} tx={700} ty={512} text="Nghiêm cấm hành vi bắt nạt bạn bè!" at={6} until={len - 6} t={t} fs={38} maxW={620} />
    </>
  );
};

// P2S8: "Ngay lập tức, một bức tường không khí vô hình hất văng cả đám kia lùi lại 2 mét."
// — the invisible wall fires: shimmer arc, shockwave ring, guys blown backwards
export const P2S8: React.FC<ShotProps> = ({ t, len }) => {
  const wallO = clamp(t / 10) * 0.75;
  const blast = easeIn(clamp((t - 18) / 13)); // accelerating launch
  const land = clamp((t - 18) / 13);
  const shx = shake(t, 18, 12, 13 * (1 - clamp((t - 30) / 30)));
  const fly = (baseX: number, baseY: number, seed: number) => ({
    x: baseX + blast * BLAST + Math.sin(seed * 9) * 12 * blast,
    y: baseY - Math.sin(blast * Math.PI) * 55 - blast * 25,
    tilt: blast * (seed > 0.5 ? 24 : 18),
    expr: blast > 0.15 ? ('shock' as const) : ('smug' as const),
  });
  const g1 = fly(CT_OLD1.x, CT_OLD1.y, 0.3);
  const g2 = fly(CT_OLD2.x, CT_OLD2.y, 0.8);
  const old1 = idle(g1.x, g1.y, CT_OLD1.s, {
    tilt: g1.tilt, yaw: -0.5, look: -0.6, headTilt: -10,
    armL: { a: lerp(55, 95, blast), b: -20 }, armR: { a: 40, b: -30 },
    legL: { a: -25 * blast, b: -10 }, legR: { a: 15 * blast, b: -5 },
    ...faceAt(t, [[0, 'smug'], [30, 'shock'], [len, 'shock']]),
  });
  const old2 = idle(g2.x, g2.y, CT_OLD2.s, {
    tilt: g2.tilt * 0.8, yaw: -0.5, look: -0.6, headTilt: 12,
    armL: { a: 30, b: -40 }, armR: { a: lerp(18, 85, blast), b: -25 },
    legL: { a: 10 * blast, b: -5 }, legR: { a: -30 * blast, b: -12 },
    ...faceAt(t, [[0, 'smug'], [32, 'shock'], [len, 'shock']]),
  });
  const minh = idle(CT_MINH.x, CT_MINH.y, CT_MINH.s, {
    yaw: 0.55, look: 0.65, headTilt: -7, armR: { a: 104, b: -18 }, handR: 'point', armL: { a: 10, b: -8 },
    ...faceAt(t, [[0, 'neutral'], [len, 'smug']]),
  });
  const tung = idle(CT_TUNG.x - 46, CT_TUNG.y, CT_TUNG.s, {
    yaw: 0.5, look: 0.6, armL: { a: 52, b: -58 }, armR: { a: 48, b: -52 },
    ...faceAt(t, [[0, 'worried'], [len * 0.5, 'happy'], [len, 'happy']]),
  });
  return (
    <g transform={camT(kf(t, [[0, 1080], [len, 1130]]), kf(t, [[0, 640], [len, 660]]), kf(t, [[0, 1.2], [len, 1.38]]), )}>
      {/* camera shake on impact */}
      <g transform={`translate(${shx.x} ${shx.y})`}>
        <Canteen t={t} />
        <CanteenSign t={t} />
        {/* the invisible wall: vertical shimmer + pressure glow */}
        <RuleWall x0={WALL_X} y0={520} x1={WALL_X} y1={1010} o={wallO} t={t} />
        <RuleWall x0={WALL_X - 26} y0={600} x1={WALL_X - 26} y1={960} o={wallO * 0.5} t={t + 40} />
        <Glow x={WALL_X} y={760} r={260} kind="cool" o={blast * 0.4} />
        {/* expanding shockwave ring */}
        {blast > 0 && blast < 1 ? (
          <ellipse cx={WALL_X} cy={780} rx={30 + blast * 480} ry={24 + blast * 330} fill="none" stroke="#BFE6FF" strokeWidth={10} opacity={(1 - blast) * 0.85} />
        ) : null}
        {blast >= 1 ? <ellipse cx={WALL_X} cy={780} rx={510} ry={355} fill="none" stroke="#BFE6FF" strokeWidth={4} opacity={0.15} /> : null}
        {/* speed lines trailing the flyers */}
        {[0, 1, 2].map((i) => {
          const lx = lerp(CT_OLD1.x, g1.x, blast) - 90 - i * 60;
          return blast > 0.2 ? <line key={i} x1={lx} y1={CT_OLD1.y - 150 - i * 40} x2={lx - 120 * blast} y2={CT_OLD1.y - 150 - i * 40} stroke="#BFE6FF" strokeWidth={5} strokeLinecap="round" opacity={0.55 * (1 - blast * 0.5)} /> : null;
        })}
        <Hero look={OLD2} pose={old2} rimId="rimL" shadow={0.5} />
        <Hero look={OLD1} pose={old1} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.5} />
        <TungFood x={CT_TUNG.x - 46} y={CT_TUNG.y} s={CT_TUNG.s} t={t} rot={-6} />
        <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
        {/* scattered papers + a knocked-over tray */}
        {[0, 1, 2, 3].map((i) => {
          const px = lerp(WALL_X + 30, WALL_X + 320, blast) + (rnd(31, i) - 0.5) * 160 * blast;
          const py = lerp(880, 940 + rnd(7, i) * 60, blast) - Math.sin(blast * Math.PI) * (60 + rnd(3, i) * 50);
          return blast > 0.05 ? (
            <g key={i} transform={`translate(${px} ${py}) rotate(${rnd(13, i) * 360 * blast})`} opacity={clamp(blast * 4)}>
              <rect x={-26} y={-16} width={52} height={32} rx={3} fill={K.PAPER} stroke={K.INK} strokeWidth={3} />
              <line x1={-18} y1={-8} x2={18} y2={-8} stroke="#8A93AE" strokeWidth={3} />
              <line x1={-18} y1={2} x2={12} y2={2} stroke="#8A93AE" strokeWidth={3} />
            </g>
          ) : null;
        })}
        {/* dust kicked up along the floor at the wall base */}
        {blast > 0.1 ? [0, 1, 2, 3, 4, 5].map((i) => {
          const dp = clamp((blast - 0.1) * 2);
          return (
            <circle key={i} cx={WALL_X + (rnd(21, i) - 0.3) * 420} cy={1000 - rnd(5, i) * 30} r={10 + rnd(9, i) * 22 * dp} fill="#C9BFA8" opacity={(1 - dp) * 0.5 * blast} />
          );
        }) : null}
      </g>
      <Pop t={t} at={22} text="VÙ!" x={WALL_X} y={430} fs={52} color="#BFE6FF" />
    </g>
  );
};

// P2S9: "Mấy ông anh lớn ngã nhào ra sàn, mặt cắt không còn giọt máu."
// — the guys hit the floor: crumpled poses, pale faces, dizzy stars, sweat
export const P2S9: React.FC<ShotProps> = ({ t, len }) => {
  const landT = 12; // they touch down
  const land1 = settle(t - landT, 9, 1.5, 7);
  const land2 = settle(t - landT - 3, 8, 1.6, 7);
  const pale1 = clamp((t - landT - 4) / 14);
  const pale2 = clamp((t - landT - 7) / 14);
  const g1x = CT_OLD1.x + BLAST, g2x = CT_OLD2.x + BLAST;
  const crumple = (x: number, y: number, s: number, tilt: number, ht: number, land: number, face: 'dizzy' | 'shock', seed: number) =>
    idle(x, y + land, s, {
      tilt, headTilt: ht, squash: 0.1,
      legL: { a: 78, b: -88 }, legR: { a: 70, b: -92 },
      armL: { a: 72 + seed * 10, b: -8 }, armR: { a: 60 - seed * 8, b: 14 },
      ...faceAt(t, [[0, face], [len, 'dizzy']]),
    });
  const old1 = crumple(g1x, 892, CT_OLD1.s, 16, 14, land1, 'dizzy', 0.4);
  const old2 = crumple(g2x, 884, CT_OLD2.s, -14, -16, land2, 'shock', 0.7);
  const minh = idle(CT_MINH.x, CT_MINH.y, CT_MINH.s, {
    yaw: 0.2, look: 0.3, headTilt: -4,
    armL: { a: 38, b: -72 }, armR: { a: 38, b: -72 }, // arms crossed, satisfied
    ...faceAt(t, [[0, 'smug'], [len, 'smug']]),
  });
  const tung = idle(CT_TUNG.x - 46, CT_TUNG.y, CT_TUNG.s, {
    yaw: 0.55, look: 0.6, armL: { a: 52, b: -58 }, armR: { a: 48, b: -52 },
    ...faceAt(t, [[0, 'happy'], [len, 'happy']]),
  });
  const pale = (x: number, y: number, s: number, o: number) =>
    o > 0 ? <ellipse cx={x} cy={y - 178 * s} rx={58 * s} ry={50 * s} fill={K.PAPER} opacity={0.55 * o} /> : null;
  const sweat = (x: number, y: number, s: number, o: number, seed: number) =>
    o > 0 ? [0, 1].map((i) => {
      const sy = (t * 0.1 + seed + i * 0.5) % 1;
      return (
        <path key={i} d={`M ${x + (i ? 42 : -40) * s} ${y - 212 * s + sy * 76 * s} q 7 10 0 16 q -7 -6 0 -16`} fill="#8FD3FF" opacity={o * (1 - sy * 0.5)} />
      );
    }) : null;
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1210]]), kf(t, [[0, 660], [len, 645]]), kf(t, [[0, 1.22], [len, 1.38]]))}>
      <Canteen t={t} />
      <CanteenSign t={t} />
      <Hero look={OLD2} pose={old2} rimId="rimL" shadow={0.5} />
      <Hero look={OLD1} pose={old1} rimId="rimR" shadow={0.5} />
      <Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.5} />
      <TungFood x={CT_TUNG.x - 46} y={CT_TUNG.y} s={CT_TUNG.s} t={t} rot={-4} />
      <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
      {/* pale faces + sweat + dizzy stars */}
      {pale(g1x, 892, CT_OLD1.s, pale1)}
      {pale(g2x, 884, CT_OLD2.s, pale2)}
      {sweat(g1x, 892, CT_OLD1.s, pale1, 0.2)}
      {sweat(g2x, 884, CT_OLD2.s, pale2, 0.6)}
      {t > landT + 16 ? <g transform={`translate(${g1x} ${700}) scale(${CT_OLD1.s * 0.8})`}><DizzyStars x={0} y={0} t={t - landT - 16} rx={90} ry={40} /></g> : null}
      {t > landT + 20 ? <g transform={`translate(${g2x} ${690}) scale(${CT_OLD2.s * 0.8})`}><DizzyStars x={0} y={0} t={t - landT - 20} rx={90} ry={40} /></g> : null}
      {/* landing dust at both crash points */}
      {t > landT - 2 && t < landT + 22 ? [0, 1].map((i) => {
        const lx = i ? g2x : g1x;
        const k = clamp((t - landT - i * 3) / 20);
        return [0, 1, 2, 3].map((j) => (
          <circle key={`${i}-${j}`} cx={lx + (rnd(41, j + i * 7) - 0.5) * 160 * k} cy={1005 - rnd(3, j) * 20} r={12 + rnd(6, j) * 26 * k} fill="#C9BFA8" opacity={(1 - k) * 0.55} />
        ));
      }) : null}
      {/* the invisible wall fades to a faint shimmer — the rule still stands */}
      <RuleWall x0={WALL_X} y0={560} x1={WALL_X} y1={980} o={0.18} t={t} />
      <Pop t={t} at={26} text="HẾT" x={CT_OLD2.x + 40} y={600} fs={40} color="#BFE6FF" />
    </g>
  );
};

export const p2c1Shots: ShotMap = { P2S1, P2S2, P2S3, P2S4, P2S5, P2S6, P2S7, P2S8, P2S9 };
