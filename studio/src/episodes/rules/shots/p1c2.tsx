import React from 'react';
import { ShotMap, ShotProps, Pose, TapeLines, HudChip, Dial, FONT, textW, wrapWords } from '../../../engine';
import * as K from './common';

// Scene p1c2 — rewind 3 hours, then character intros (Minh the typical grade-11 kid, Tùng the
// rule-bender with bánh mì kẹp thịt, Chi the perfectionist monitor) and Monday morning: thầy Hùng
// climbs the PA podium and reads the ten school rules over the loudspeaker. P1S10–P1S18.
//
// SET INVENTORY: Cls (Classroom, time='morning') everywhere — back wall carries the chalkboard
// (P1S17-18 get a `board` prop listing the 10 rules) + pinboard + clock + cubbies; RuleBoard poster
// hangs on the back wall right of the chalkboard for P1S16–18; a PA horn + podium are drawn locally.
// DEPTH LAYERS: Cls background (walls/windows/desks) → RuleBoard/podium/PA props on the wall →
// heroes at CLS_MINH/TUNG/CHI/PODIUM with DeskAt in front → paper/pen/clipboard/BanhMi props at
// handWorld or desk height → screen-space UI siblings (IntroCard, TapeLines, HudChip, Dial, Say).
// BLOCKING: Minh front-left (640,838), Tùng beside (880,818), Chi front-centre (1120,790),
// thầy Hùng podium right (1330,700) standing on a drawn platform at y≈820.
// KEYFRAME BUDGET: every shot has camera drift/pan + ≥2 independently animated elements
// (pose keys, prop pops, particles, HUD ticks).

const {
  MINH, TUNG, CHI, THAY, INK, PAPER,
  idle, Cls, CLS_MINH, CLS_TUNG, CLS_CHI, CLS_PODIUM,
  RuleBoard, BanhMi, Hero, Tag, Toast, Glow,
  camT, kf, clamp, lerp, easeOut, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, walkPose, walkPhase, Say, handWorld, UI,
} = K;

// ---------- local props ----------

/** A school desk front for a standing hero (same recipe as thermos' SchoolDeskWrap). */
const DeskAt: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-95} y={-14} width={190} height={16} rx={4} fill="#8A6452" stroke={INK} strokeWidth={4} />
    <rect x={-85} y={2} width={14} height={70} fill="#6E4C30" stroke={INK} strokeWidth={3} />
    <rect x={71} y={2} width={14} height={70} fill="#6E4C30" stroke={INK} strokeWidth={3} />
  </g>
);

/** Character-intro banner, screen space (1920×1080), pops in with backOut and stays. */
const IntroCard: React.FC<{ t: number; at: number; name: string; sub: string }> = ({ t, at, name, sub }) => {
  if (t < at - 1) return null;
  const pin = backOut(clamp((t - at) / 10));
  const w = Math.max(620, name.length * 58 + sub.length * 30 + 140);
  return (
    <g transform={`translate(960 128) scale(${Math.max(0.01, pin)})`} opacity={clamp(pin * 2)}>
      <rect x={-w / 2} y={-58} width={w} height={116} rx={16} fill={PAPER} stroke={INK} strokeWidth={6} />
      <rect x={-w / 2 + 9} y={-49} width={w - 18} height={98} rx={10} fill="none" stroke="#C9BFA8" strokeWidth={3} />
      <text x={0} y={-6} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={56} fill="#B4543F">{name}</text>
      <text x={0} y={38} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={30} fill="#5A4A3A">{sub}</text>
    </g>
  );
};

/** Thought cloud for Minh's daydream (P1S12). The border auto-sizes: text is word-wrapped to
 *  `maxW` px, measured with textW (~0.62em/glyph), and the scalloped cloud + padding grow to fit. */
const ThinkCloud: React.FC<{ x: number; y: number; s?: number; o?: number; text: string; sub?: string; fs?: number; maxW?: number }> = ({ x, y, s = 1, o = 1, text, sub, fs = 26, maxW = 340 }) => {
  const subFs = Math.round(fs * 0.88);
  const items = [
    ...wrapWords(text, maxW, fs).map((l) => ({ l, fs, fill: INK })),
    ...(sub ? wrapWords(sub, maxW, subFs).map((l) => ({ l, fs: subFs, fill: '#7A5A4A' })) : []),
  ];
  const tw = Math.max(10, ...items.map((it) => textW(it.l, it.fs)));
  const lh = (f: number) => f * 1.32;
  const blockH = items.reduce((a, it) => a + lh(it.fs), 0);
  const W = tw + fs * 2.2;
  const H = blockH + fs * 1.6;
  const hw = W / 2;
  const hh = H / 2;
  // scalloped edge: bumps spaced ~46px along the perimeter, nudged outward so they poke past the box
  const bumps: { x: number; y: number; r: number }[] = [];
  const edges = [
    { x0: -hw, y0: -hh, x1: hw, y1: -hh, nx: 0, ny: -1, len: W },
    { x0: hw, y0: -hh, x1: hw, y1: hh, nx: 1, ny: 0, len: H },
    { x0: hw, y0: hh, x1: -hw, y1: hh, nx: 0, ny: 1, len: W },
    { x0: -hw, y0: hh, x1: -hw, y1: -hh, nx: -1, ny: 0, len: H },
  ];
  const per = 2 * (W + H);
  const n = Math.max(10, Math.round(per / 46));
  for (let i = 0; i < n; i++) {
    let d = ((i + 0.5) / n) * per;
    let e = 0;
    while (d > edges[e].len) { d -= edges[e].len; e++; }
    const k = d / edges[e].len;
    const r = 20 + ((i * 7) % 3) * 4;
    bumps.push({
      x: edges[e].x0 + (edges[e].x1 - edges[e].x0) * k + edges[e].nx * r * 0.55,
      y: edges[e].y0 + (edges[e].y1 - edges[e].y0) * k + edges[e].ny * r * 0.55,
      r,
    });
  }
  let ty = -blockH / 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      {bumps.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={PAPER} stroke={INK} strokeWidth={4} />
      ))}
      <rect x={-hw} y={-hh} width={W} height={H} rx={fs * 1.15} fill={PAPER} stroke={INK} strokeWidth={5} />
      {/* thought trail drifting down-right, sized off the cloud's corner */}
      <circle cx={hw * 0.78} cy={hh + 24} r={12} fill={PAPER} stroke={INK} strokeWidth={4} />
      <circle cx={hw * 0.78 + 22} cy={hh + 46} r={7} fill={PAPER} stroke={INK} strokeWidth={3.5} />
      {items.map((it, i) => {
        const base = ty + it.fs * 0.8;
        ty += lh(it.fs);
        return (
          <text key={i} x={0} y={base} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={it.fs} fontWeight={700} fill={it.fill}>
            {it.l}
          </text>
        );
      })}
    </g>
  );
};

/** The ten school rules as chalk on the classroom board (`board` prop of Cls). */
const RULES_LIST = [
  'TRUNG THỰC TRONG THI CỬ',
  'ĐI HỌC ĐÚNG GIỜ',
  'KHÔNG ĂN QUÀ VẶT TRONG LỚP',
  'GIỮ GÌN VỆ SINH CHUNG',
  'MẶC ĐỒNG PHỤC ĐẦY ĐỦ',
  'KHÔNG BẮT NẠT BẠN BÈ',
  'NỘP BÀI ĐÚNG HẠN',
  'IM LẶNG KHI THẦY NÓI',
  'TÔN TRỌNG THẦY CÔ',
  'GIỮ TRẬT TỰ KHI RA CHƠI',
];

const BoardRules: React.FC<{ t: number; mode: 'faint' | 'write' | 'full' }> = ({ t, mode }) => {
  const all = mode !== 'write';
  const n = mode === 'write' ? clamp(1 + Math.floor((t - 12) / 9), 1, 10) : 10;
  return (
    <g>
      <text x={540} y={240} fontFamily={FONT.hand} fontSize={42} fontWeight={700} fill="#EDEFE6" opacity={mode === 'faint' ? 0.55 : 0.9}>NỘI QUY TRƯỜNG HỌC</text>
      <line x1={430} y1={262} x2={1040} y2={262} stroke="#EDEFE6" strokeWidth={4} opacity={mode === 'faint' ? 0.4 : 0.65} />
      {RULES_LIST.map((r, i) => {
        const y = 296 + i * 23;
        const k = all ? (mode === 'faint' ? 0.6 : 1) : clamp((t - (12 + i * 9)) / 8);
        if (k <= 0) return null;
        const cur = mode === 'write' && i === Math.min(9, Math.max(0, n - 1));
        return (
          <g key={i} opacity={k} transform={`translate(${(1 - k) * -12} 0)`}>
            {cur ? <rect x={418} y={y - 21} width={630} height={30} rx={7} fill="#F2B95C" opacity={0.25} /> : null}
            <circle cx={454} cy={y - 7} r={8} fill={mode === 'faint' ? '#9AA0B8' : '#9BEFB0'} opacity={0.9} />
            <text x={476} y={y} fontFamily={FONT.hand} fontSize={30} fill="#EDEFE6">{`${i + 1}. ${r}`}</text>
          </g>
        );
      })}
    </g>
  );
};

/** PA horn speaker bolted to the wall; `o` = loudness (waves pulse with t). */
const PaHorn: React.FC<{ x: number; y: number; s?: number; o?: number; t?: number }> = ({ x, y, s = 1, o = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-16} y={-56} width={32} height={112} fill="#3A3468" stroke={INK} strokeWidth={4} />
    <path d="M -16 -56 L -48 -108 L 48 -108 L 16 -56 Z" fill="#5A5478" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-108} rx={48} ry={17} fill="#2E2850" stroke={INK} strokeWidth={4} />
    {/* sound arcs fanning down from the horn mouth toward the class */}
    {[0, 1, 2].map((i) => {
      const w = 0.45 + 0.4 * Math.sin(t * 0.55 - i * 1.1);
      const R = 52 + i * 34;
      return (
        <path key={i} d={`M ${-R * 0.92} ${-108 + R * 0.33} Q 0 ${-108 + R * 1.18} ${R * 0.92} ${-108 + R * 0.33}`}
          fill="none" stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={Math.max(0.08, w)} />
      );
    })}
  </g>
);

/** The broadcasting podium thầy Hùng climbs onto (platform + lectern + mic + mini horn). */
const Podium: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-112} y={-20} width={224} height={18} rx={4} fill="#8A6452" stroke={INK} strokeWidth={4} />
    <rect x={-102} y={-2} width={204} height={86} fill="#5B4038" stroke={INK} strokeWidth={4} />
    <rect x={-102} y={-2} width={204} height={14} fill="#6E4C30" />
    <rect x={-36} y={-96} width={72} height={80} rx={6} fill="#7A5747" stroke={INK} strokeWidth={4} />
    <path d="M -22 -96 L -32 -122 L 32 -122 L 22 -96 Z" fill="#5A5478" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-122} rx={32} ry={11} fill="#2E2850" stroke={INK} strokeWidth={4} />
    <line x1={46} y1={-64} x2={60} y2={-126} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <circle cx={60} cy={-130} r={9} fill="#8A93AE" stroke={INK} strokeWidth={3.5} />
  </g>
);

/** Tùng's backpack with the bánh mì kẹp thịt hidden inside (P1S13). */
const TungsBag: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-52} y={-96} width={104} height={96} rx={16} fill="#4A5A8A" stroke={INK} strokeWidth={5} />
    <path d="M -52 -60 Q 0 -84 52 -60 L 52 -44 Q 0 -68 -52 -44 Z" fill="#3A4A76" stroke={INK} strokeWidth={4} />
    <rect x={-40} y={-128} width={80} height={34} rx={10} fill="#5A6A9A" stroke={INK} strokeWidth={4} />
    <rect x={-8} y={-70} width={16} height={10} rx={3} fill="#E9C46A" stroke={INK} strokeWidth={3} />
  </g>
);

/** "CẤM ĂN QUÀ" sign Tùng's shortcut arc hops over (P1S13). */
const NoSnacksSign: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <line x1={0} y1={0} x2={0} y2={-90} stroke="#5A4A3A" strokeWidth={7} strokeLinecap="round" />
    <rect x={-58} y={-160} width={116} height={74} rx={8} fill={PAPER} stroke={INK} strokeWidth={4} />
    <text x={0} y={-128} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={22} fontWeight={700} fill="#B4543F">CẤM</text>
    <text x={0} y={-102} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={22} fontWeight={700} fill="#B4543F">ĂN QUÀ</text>
  </g>
);

// ---------- P1S10: "Khoan đã, để tua lại ba tiếng trước." — VHS rewind over the classroom ----------
export const P1S10: React.FC<ShotProps> = ({ t, len }) => {
  const vis = easeOut(clamp(t / 8));
  const remain = Math.max(0, Math.round(3 * 3600 * (1 - t / len)));
  const hh = Math.floor(remain / 3600);
  const mm = Math.floor((remain % 3600) / 60);
  const ss = remain % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  // the three leads jitter in a fast reverse shuffle — everything rewinding
  const mkRewind = (bx: number, by: number, bs: number, seed: number, face: 'tired' | 'neutral' | 'worried'): Pose => ({
    ...idle(bx + Math.sin(t * 1.15 + seed) * 5, by, bs, {
      yaw: 0.12 + seed * 0.06, look: 0.1, headTilt: 4 + Math.sin(t * 0.9 + seed) * 3,
      armL: { a: 12 + Math.sin(t * 1.5 + seed) * 9, b: -10 },
      armR: { a: 40 + Math.cos(t * 1.5 + seed) * 9, b: -30 },
      sway: Math.sin(t * 0.8 + seed) * 6,
    }),
    ...faceAt(t, [[0, face]]),
  });
  return (
    <g>
      <g transform={camT(kf(t, [[0, 960], [len, 950]]), 545, kf(t, [[0, 1.0], [len, 1.06]]))} opacity={vis}>
        <Cls t={t} time="morning" />
        <DeskAt x={CLS_MINH.x} y={CLS_MINH.y + 58} s={CLS_MINH.s} />
        <DeskAt x={CLS_TUNG.x} y={CLS_TUNG.y + 58} s={CLS_TUNG.s} />
        <DeskAt x={CLS_CHI.x} y={CLS_CHI.y + 58} s={CLS_CHI.s} />
        <Hero look={MINH} pose={mkRewind(CLS_MINH.x, CLS_MINH.y, CLS_MINH.s, 0, 'tired')} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={mkRewind(CLS_TUNG.x, CLS_TUNG.y, CLS_TUNG.s, 2, 'neutral')} rimId="rimL" shadow={0.4} />
        <Hero look={CHI} pose={mkRewind(CLS_CHI.x, CLS_CHI.y, CLS_CHI.s, 4, 'worried')} rimId="rimR" shadow={0.4} />
        {/* dust motes drifting UP — time running backwards */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const rise = (t * 2.2 + i * 47) % 320;
          return <circle key={i} cx={420 + rnd(7, i) * 1100} cy={980 - rise} r={3 + (i % 3)} fill="#FFE9B0" opacity={(1 - rise / 320) * 0.5} />;
        })}
      </g>
      {/* screen-space VHS layer */}
      <TapeLines f={t} />
      <HudChip x={130} y={112} f={t} label="TUA LẠI" icon="rewind" />
      <Dial x={1720} y={140} p={remain / 10800} readout={`${hh}:${pad(mm)}:${pad(ss)}`} r={72} size={36} />
      <g transform="translate(960 520)" opacity={vis}>
        <g transform={`rotate(${t * 8})`}>
          <path d="M 0 -118 A 118 118 0 1 1 -102 -54" fill="none" stroke="#FFB15A" strokeWidth={18} strokeLinecap="round" />
          <path d="M -102 -54 l 36 6 l -24 28 Z" fill="#FFB15A" />
          <path d="M 96 60 A 112 112 0 0 1 40 -104" fill="none" stroke="#FFB15A" strokeWidth={12} strokeLinecap="round" opacity={0.6} />
        </g>
        <text y={150} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={76} fill={PAPER} stroke={INK} strokeWidth={9} paintOrder="stroke">3 TIẾNG TRƯỚC</text>
      </g>
    </g>
  );
};

// ---------- P1S11: "Mình là học sinh lớp 11 điển hình, đi học sát giờ," — MINH intro card ----------
export const P1S11: React.FC<ShotProps> = ({ t, len }) => {
  const minh: Pose = {
    ...idle(CLS_MINH.x, CLS_MINH.y, CLS_MINH.s, {
      yaw: 0.12, look: 0.15, headTilt: 5,
      armL: { a: 14, b: -10 },
      armR: { a: 46 + Math.sin(t * 0.9) * 9, b: -32 + Math.cos(t * 0.9) * 5 },
      sway: Math.sin(t * 0.12) * 3,
    }),
    ...faceAt(t, [[0, 'tired'], [len * 0.5, 'neutral']]),
  };
  const hw = handWorld(minh, 'R');
  return (
    <g>
      <g transform={camT(kf(t, [[0, 870], [len, 790]]), 578, kf(t, [[0, 1.02], [len, 1.16]]))}>
        <Cls t={t} time="morning" />
        <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
        <DeskAt x={CLS_MINH.x} y={CLS_MINH.y + 58} s={CLS_MINH.s} />
        {/* the notebook he copies into — lines appear as he writes */}
        <g transform={`translate(${CLS_MINH.x - 48} ${CLS_MINH.y + 50}) rotate(-4)`}>
          <rect x={-44} y={-17} width={88} height={36} rx={4} fill="#3E5A8C" stroke={INK} strokeWidth={3.5} />
          <rect x={-38} y={-12} width={76} height={26} rx={2} fill={PAPER} stroke={INK} strokeWidth={2} />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={-30} y1={-5 + i * 7} x2={30 - i * 7} y2={-5 + i * 7} stroke="#8A7A5A" strokeWidth={3.4} strokeLinecap="round" opacity={clamp((t - 14 - i * 11) / 6)} />
          ))}
        </g>
        {/* pen riding his hand */}
        <g transform={`translate(${hw.x} ${hw.y}) rotate(${hw.a + 80})`} opacity={0.95}>
          <rect x={-3} y={-15} width={6} height={30} rx={3} fill="#E9C46A" stroke={INK} strokeWidth={2.5} />
          <path d="M -3 15 L 0 27 L 3 15 Z" fill="#3A3446" stroke={INK} strokeWidth={2} />
        </g>
        <Tag x={1420} y={330} t={t - 84} text="ĐÚNG GIỜ" mark="check" markT={6} w={210} />
      </g>
      <IntroCard t={t} at={10} name="MINH" sub="học sinh lớp 11 · điển hình" />
    </g>
  );
};

// ---------- P1S12: "chép bài đối phó và ước mơ lớn nhất chỉ là sống sót..." — copy loop + daydream ----------
export const P1S12: React.FC<ShotProps> = ({ t, len }) => {
  const copyK = Math.sin(t * 0.85);
  const minh: Pose = {
    ...idle(CLS_MINH.x, CLS_MINH.y, CLS_MINH.s, {
      yaw: 0.1, look: kf(t, [[0, 0.15], [55, 0.5], [len, 0.45]]), headTilt: 8,
      armL: { a: 16, b: -12 },
      armR: { a: 48 + copyK * 10, b: -34 + Math.cos(t * 0.85) * 5 },
      sway: Math.sin(t * 0.1) * 2,
    }),
    ...faceAt(t, [[0, 'tired'], [len * 0.7, 'happy']]),
  };
  const hw = handWorld(minh, 'R');
  const cloudK = backOut(clamp((t - 44) / 14));
  const strikeK = clamp((t - 108) / 9);
  return (
    <g>
      <g transform={camT(kf(t, [[0, 760], [len * 0.5, 720], [len, 740]]), 585, kf(t, [[0, 1.25], [len, 1.38]]))}>
        <Cls t={t} time="morning" />
        <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
        <DeskAt x={CLS_MINH.x} y={CLS_MINH.y + 58} s={CLS_MINH.s} />
        {/* homework sheet filling with scribbles */}
        <g transform={`translate(${CLS_MINH.x - 40} ${CLS_MINH.y + 50}) rotate(-3)`}>
          <rect x={-52} y={-18} width={104} height={40} rx={4} fill="#F4EEE0" stroke={INK} strokeWidth={3.5} />
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M ${-42 + (i % 3) * 6} ${-8 + i * 6} q 14 -3 30 0`} stroke="#7A6A55" strokeWidth={3.2} fill="none" strokeLinecap="round" opacity={clamp((t - 16 - i * 13) / 7)} />
          ))}
        </g>
        <g transform={`translate(${hw.x} ${hw.y}) rotate(${hw.a + 80})`} opacity={0.95}>
          <rect x={-3} y={-15} width={6} height={30} rx={3} fill="#E9C46A" stroke={INK} strokeWidth={2.5} />
          <path d="M -3 15 L 0 27 L 3 15 Z" fill="#3A3446" stroke={INK} strokeWidth={2} />
        </g>
        {/* the daydream */}
        <g transform={`translate(560 430) scale(${Math.max(0.01, cloudK)})`} opacity={clamp(cloudK * 1.6)}>
          <ThinkCloud x={0} y={0} s={1.15} text="SỐNG SÓT QUA HỌC KỲ" sub="KHÔNG BỊ MỜI PHỤ HUYNH" />
          <line x1={-215} y1={72} x2={-60} y2={125} stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
          <line x1={205} y1={58} x2={235} y2={125} stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
          {strikeK > 0 ? <line x1={-205} y1={14} x2={lerp(-205, 205, strikeK)} y2={14} stroke="#D9534F" strokeWidth={7} strokeLinecap="round" /> : null}
        </g>
      </g>
    </g>
  );
};

// ---------- P1S13: "Ngồi cạnh mình là Tùng, thánh lách luật... bánh mì kẹp thịt." — TÙNG intro ----------
export const P1S13: React.FC<ShotProps> = ({ t, len }) => {
  const tung = poseAt(t, [
    { f: 0, p: idle(CLS_TUNG.x, CLS_TUNG.y, CLS_TUNG.s, { yaw: -0.18, look: -0.2, headTilt: 5, armL: { a: 14, b: -10 }, armR: { a: 22, b: -15 } }) },
    { f: 58, p: { yaw: -0.34, look: -0.35, headTilt: 9, armR: { a: 34, b: -22 } } },
    { f: 96, p: { armR: { a: 78, b: -48 }, headTilt: 12 } },
    { f: len, p: { armR: { a: 58, b: -36 }, headTilt: 7 } },
  ]);
  const tungFull: Pose = { ...tung, ...faceAt(t, [[0, 'smug'], [60, 'smug'], [110, 'happy']]) };
  const minh: Pose = {
    ...idle(CLS_MINH.x, CLS_MINH.y, CLS_MINH.s, {
      yaw: 0.4, look: 0.55, headTilt: 3,
      armR: { a: 20, b: -14 },
    }),
    ...faceAt(t, [[0, 'neutral'], [100, 'shock']]),
  };
  const bmK = spring(t - 98, { damping: 10, stiffness: 130 });
  const arrowK = easeOut(clamp((t - 62) / 22));
  const bagX = 985, bagY = 938;
  return (
    <g>
      <g transform={camT(kf(t, [[0, 800], [len * 0.5, 760], [len, 775]]), 590, kf(t, [[0, 1.05], [len, 1.2]]))}>
        <Cls t={t} time="morning" />
        <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={tungFull} rimId="rimL" shadow={0.4} />
        <DeskAt x={CLS_MINH.x} y={CLS_MINH.y + 58} s={CLS_MINH.s} />
        <DeskAt x={CLS_TUNG.x} y={CLS_TUNG.y + 58} s={CLS_TUNG.s} />
        {/* the shortcut arc that "lách luật" — hops the no-snacks sign */}
        <NoSnacksSign x={1045} y={905} s={0.9} />
        <path d={`M ${bagX} ${bagY - 120} Q 1060 800 905 700`} fill="none" stroke="#FFB15A" strokeWidth={7} strokeLinecap="round" strokeDasharray="16 12" opacity={arrowK} strokeDashoffset={lerp(160, 0, arrowK)} />
        <path d="M 905 700 l 26 -4 l -14 24 Z" fill="#FFB15A" opacity={arrowK} />
        {/* backpack + the bánh mì escaping it */}
        <TungsBag x={bagX} y={bagY} s={1} />
        <g transform={`translate(${bagX} ${lerp(bagY - 60, bagY - 118, bmK)}) rotate(${lerp(150, -16, bmK)}) scale(${0.55 + 0.4 * bmK})`} opacity={clamp(bmK * 2)}>
          <BanhMi x={0} y={0} s={0.85} />
        </g>
        {bmK > 0.4 ? (
          <g transform={`translate(${bagX - 60} ${bagY - 190}) scale(${backOut(clamp((t - 112) / 10))})`} opacity={clamp((t - 110) / 8)}>
            <text x={0} y={0} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={34} fontWeight={700} fill="#FFE27A" stroke={INK} strokeWidth={6} paintOrder="stroke">thủ sẵn!</text>
          </g>
        ) : null}
      </g>
      <IntroCard t={t} at={18} name="TÙNG" sub="thánh lách luật của lớp" />
    </g>
  );
};

// ---------- P1S14: "Còn bạn trên là Chi, lớp trưởng gương mẫu," — camera pans up to CHI ----------
export const P1S14: React.FC<ShotProps> = ({ t, len }) => {
  const chi = poseAt(t, [
    { f: 0, p: idle(CLS_CHI.x, CLS_CHI.y, CLS_CHI.s, { yaw: 0.04, look: 0.05, headTilt: 2, armL: { a: 54, b: -40 }, armR: { a: 54, b: -40 }, sway: 0 }) },
    { f: len * 0.6, p: { headTilt: 0, armL: { a: 48, b: -34 }, armR: { a: 48, b: -34 } } },
    { f: len, p: {} },
  ]);
  const chiFull: Pose = { ...chi, ...faceAt(t, [[0, 'neutral'], [60, 'happy']]) };
  const hw = handWorld(chiFull, 'R');
  const checkK = clamp((t - 66) / 8);
  // motivated move: pan right + push in toward Chi's desk as she's introduced
  const cx = kf(t, [[0, 860], [55, 1080], [len, 1140]]);
  const zoom = kf(t, [[0, 1.05], [55, 1.4], [len, 1.5]]);
  return (
    <g>
      <g transform={camT(cx, kf(t, [[0, 585], [len, 560]]), zoom)}>
        <Cls t={t} time="morning" />
        <Hero look={CHI} pose={chiFull} rimId="rimL" shadow={0.4} />
        <DeskAt x={CLS_CHI.x} y={CLS_CHI.y + 56} s={CLS_CHI.s} />
        {/* the rulebook / clipboard she never puts down */}
        <g transform={`translate(${hw.x} ${hw.y + 52}) rotate(-6)`}>
          <rect x={-50} y={-66} width={100} height={132} rx={9} fill="#8A6A48" stroke={INK} strokeWidth={5} />
          <rect x={-39} y={-56} width={78} height={112} rx={4} fill={PAPER} stroke={INK} strokeWidth={3} />
          <rect x={-12} y={-72} width={24} height={18} rx={4} fill="#8A93AE" stroke={INK} strokeWidth={3.5} />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={-29} y1={-36 + i * 24} x2={30} y2={-36 + i * 24} stroke="#B0A58E" strokeWidth={4} strokeLinecap="round" />
          ))}
          <path d="M -26 4 L -8 22 L 28 -16" fill="none" stroke="#3E7A4E" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={100} strokeDashoffset={100 * (1 - checkK)} transform="translate(0 -8)" />
        </g>
        {/* a small gold star badge — lớp trưởng */}
        <g transform={`translate(${CLS_CHI.x - 78} ${CLS_CHI.y - 168}) scale(${backOut(clamp((t - 30) / 10))})`} opacity={clamp((t - 28) / 8)}>
          <path d="M 0 -26 L 7 -8 L 26 -8 L 11 6 L 17 24 L 0 13 L -17 24 L -11 6 L -26 -8 L -7 -8 Z" fill="#E9C46A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      </g>
      <IntroCard t={t} at={20} name="CHI" sub="lớp trưởng gương mẫu" />
    </g>
  );
};

// ---------- P1S15: "2 đêm liền thức trắng chỉ để làm đúng quy trình ôn thi" — CHI memory insert ----------
export const P1S15: React.FC<ShotProps> = ({ t, len }) => {
  const inK = easeOut(clamp(t / 12));
  const outK = clamp((len - t) / 12);
  const vis = Math.min(inK, outK);
  // memory clock: 23:40 → 04:55 across the shot
  const mins = 23 * 60 + 40 + (t / len) * (5 * 60 + 15);
  const hh = Math.floor(mins / 60) % 24;
  const mm = Math.floor(mins % 60);
  const pad = (n: number) => String(n).padStart(2, '0');
  const papers = 3 + Math.floor(t / 17);
  const chiNight: Pose = {
    ...idle(200, 92, 0.5, {
      headTilt: 14 + Math.sin(t * 0.2) * 2, yaw: 0.15,
      armL: { a: 72, b: -62 }, armR: { a: 72, b: -62 },
      sway: Math.sin(t * 0.15) * 2,
    }),
    ...faceAt(t, [[0, 'tired'], [len * 0.82, 'neutral']]),
  };
  const w = lerp(0, 940, inK);
  return (
    <g>
      <g transform={camT(kf(t, [[0, 1050], [len, 1040]]), 560, kf(t, [[0, 1.1], [len, 1.14]]))} opacity={vis}>
        <Cls t={t} time="morning" />
        {/* dim the present, float the memory card */}
        <rect x={-300} y={-300} width={2520} height={1680} fill="#0E1430" opacity={0.55 * inK} />
        <g transform="translate(960 520)">
          <rect x={-w / 2} y={-280} width={w} height={560} rx={20} fill={PAPER} stroke={INK} strokeWidth={6} />
          {w > 500 ? (
            <g>
              {/* night scene inside the card: x -w/2+16 .. w/2-16, y -264 .. +170 */}
              <rect x={-w / 2 + 16} y={-264} width={w - 32} height={434} rx={12} fill="#1E2440" />
              {/* moon + stars, scattered with rnd */}
              <circle cx={-w / 2 + 140} cy={-205} r={34} fill="#F4EED8" />
              <circle cx={-w / 2 + 128} cy={-215} r={30} fill="#1E2440" opacity={0.9} />
              {Array.from({ length: 16 }, (_, i) => (
                <circle key={i} cx={-w / 2 + 30 + rnd(31, i) * (w - 80)} cy={-252 + rnd(47, i) * 210} r={2.4} fill="#C9D4FF" opacity={0.5 + rnd(53, i) * 0.4} />
              ))}
              {/* the clock racing through two nights */}
              <g transform={`translate(${-w / 2 + 260} -130)`}>
                <rect x={-95} y={-44} width={190} height={88} rx={12} fill="#0B0816" stroke="#8FD3FF" strokeWidth={4} />
                <text x={0} y={24} textAnchor="middle" fontFamily="monospace" fontSize={46} fontWeight={700} fill="#8FD3FF">{`${pad(hh)}:${pad(mm)}`}</text>
              </g>
              {/* desk + growing paper stack */}
              <g transform="translate(60 128)">
                <rect x={-130} y={-16} width={270} height={18} rx={5} fill="#8A6452" stroke={INK} strokeWidth={4} />
                <rect x={-118} y={2} width={12} height={52} fill="#6E4C30" stroke={INK} strokeWidth={3} />
                <rect x={104} y={2} width={12} height={52} fill="#6E4C30" stroke={INK} strokeWidth={3} />
                {Array.from({ length: Math.min(papers, 8) }, (_, i) => (
                  <g key={i} transform={`translate(${-88 + i * 7} ${-18 - i * 7}) rotate(${(rnd(61, i) - 0.5) * 10})`}>
                    <rect x={-50} y={-9} width={100} height={16} rx={3} fill={i % 2 ? '#F4EEE0' : '#E9DFC8'} stroke={INK} strokeWidth={2.5} />
                    <line x1={-38} y1={-1} x2={34} y2={-1} stroke="#B0A58E" strokeWidth={2.5} />
                  </g>
                ))}
              </g>
              {/* tiny lamp glow over her shoulder */}
              <Glow x={330} y={-60} r={180} kind="warm" o={0.5} />
              <circle cx={330} cy={-60} r={15} fill="#FFE9B0" stroke={INK} strokeWidth={4} />
              {/* Chi hunched over the procedure, two nights running */}
              <Hero look={CHI} pose={chiNight} rimId="rimL" shadow={0.3} />
              {/* card footer */}
              <text x={0} y={196} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={40} fontWeight={700} fill="#B4543F">ĐÊM {Math.min(2, 1 + Math.floor(t / (len * 0.55)))}</text>
              <text x={0} y={240} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={28} fill="#5A4A3A">thức trắng làm đúng quy trình ôn thi</text>
            </g>
          ) : null}
        </g>
      </g>
    </g>
  );
};

// ---------- P1S16: "Sáng thứ 2... thầy Hùng Giám Thị bước lên một phát thanh." — podium entrance ----------
export const P1S16: React.FC<ShotProps> = ({ t, len }) => {
  const x = kf(t, [[15, 430], [70, 1290], [94, 1330]]);
  const wp = walkPose(x, walkPhase(x, 430, 0.85), 880, 0.85, { ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }, 1);
  const hopK = clamp((t - 84) / 14);
  const sh = shake(t, 100, 9, 6);
  const thay: Pose = {
    ...wp,
    x: wp.x + sh.x,
    y: lerp(wp.y, CLS_PODIUM.y, easeOut(hopK)) - Math.sin(hopK * Math.PI) * 46 + sh.y,
    tilt: lerp(wp.tilt, -4, hopK) + settle(t - 100, 5),
    yaw: lerp(1, 0.05, hopK),
    legL: { a: lerp(wp.legL.a, -5, hopK), b: lerp(wp.legL.b, 0, hopK) },
    legR: { a: lerp(wp.legR.a, 5, hopK), b: lerp(wp.legR.b, 0, hopK) },
    armL: t < 95 ? wp.armL : { a: kf(t, [[95, 14], [125, 22], [len, 16]]), b: -10 },
    armR: t < 95 ? wp.armR : { a: kf(t, [[95, 16], [124, 92], [len, 84]]), b: kf(t, [[95, -12], [124, -20], [len, -14]]) },
    handR: t > 122 ? 'point' : 'open',
    headTilt: kf(t, [[0, 0], [105, 0], [128, -7], [len, -4]]),
  };
  const paO = kf(t, [[0, 0.4], [100, 0.4], [118, 1], [len, 1]]);
  return (
    <g>
      <g transform={camT(kf(t, [[0, 1000], [len * 0.6, 1080], [len, 1120]]), 570, kf(t, [[0, 1.0], [len, 1.12]]))}>
        <Cls t={t} time="morning" board={<BoardRules t={t} mode="faint" />} />
        {/* the wall poster of rules, right of the chalkboard */}
        <RuleBoard x={1130} y={565} w={380} h={270} t={t} rules={RULES_LIST.slice(0, 4)} />
        <PaHorn x={1500} y={400} s={1.1} o={paO} t={t} />
        <Podium x={1330} y={822} s={1} />
        <Hero look={THAY} pose={thay} rimId="rimL" shadow={0.5} />
        {/* classmates already at their desks, seen from behind inside Cls */}
      </g>
      <Toast x={960} y={130} t={t - 30} text="SÁNG THỨ HAI" hold={46} />
    </g>
  );
};

// ---------- P1S17: "Thầy hắn giọng, đọc lại 10 điều nội quy quen thuộc qua loa trường." ----------
export const P1S17: React.FC<ShotProps> = ({ t, len }) => {
  const thay = poseAt(t, [
    { f: 0, p: idle(CLS_PODIUM.x, CLS_PODIUM.y, CLS_PODIUM.s, { yaw: -0.12, look: -0.25, headTilt: 2, armL: { a: 12, b: -10 }, armR: { a: 15, b: -12 } }) },
    { f: 16, p: { armR: { a: 118, b: -38 }, headTilt: 7 } },
    { f: 32, p: { armR: { a: 96, b: -16 }, headTilt: -3, yaw: -0.22 } },
    { f: 58, p: { armR: { a: 62, b: -6 }, headTilt: -6, handR: 'point' } },
    { f: 88, p: { armR: { a: 84, b: -12 }, headTilt: -4, handR: 'open' } },
    { f: len, p: { armR: { a: 58, b: -14 }, headTilt: -2 } },
  ]);
  const thayFull: Pose = { ...thay, ...faceAt(t, [[0, 'neutral'], [len * 0.5, 'neutral']]) };
  const n = clamp(1 + Math.floor((t - 12) / 9), 1, 10);
  const pad = (v: number) => String(v).padStart(2, '0');
  return (
    <g>
      <g transform={camT(1000, 548, kf(t, [[0, 1.18], [len, 1.26]]))}>
        <Cls t={t} time="morning" board={<BoardRules t={t} mode="write" />} />
        <RuleBoard x={1130} y={565} w={380} h={270} t={t} rules={RULES_LIST.slice(0, 4)} />
        <PaHorn x={1500} y={400} s={1.1} o={1} t={t} />
        <Podium x={1330} y={822} s={1} />
        <Hero look={THAY} pose={thayFull} rimId="rimL" shadow={0.5} />
        {/* PA waveform bars under the horn */}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={1468 + i * 16} y={368 - (26 + 22 * Math.abs(Math.sin(t * 0.5 + i * 1.3)))} width={9} height={26 + 22 * Math.abs(Math.sin(t * 0.5 + i * 1.3))} rx={4} fill="#FFE9B0" opacity={0.75} />
        ))}
        {/* rule counter HUD */}
        <g transform="translate(1620 168)">
          <rect x={-160} y={-42} width={320} height={84} rx={42} fill={UI.pill} opacity={0.72} />
          <text y={14} textAnchor="middle" fontFamily={FONT.ui} fontSize={40} fill={UI.live}>ĐIỀU {pad(n)}/10</text>
        </g>
      </g>
    </g>
  );
};

// ---------- P1S18: "Các em học sinh lưu ý, nghiêm túc thực hiện." — the quoted line over the PA ----------
export const P1S18: React.FC<ShotProps> = ({ t, len }) => {
  const st = easeOut(clamp((t - 86) / 20)); // the class snapping to attention
  const sitUp = (head: number, armA: number, look: number): Partial<Pose> => ({
    headTilt: lerp(head, 0, st), look: lerp(look, -0.15, st), yaw: lerp(0.15, 0.3, st),
    armR: { a: lerp(armA, 12, st), b: -10 },
  });
  const minh: Pose = {
    ...idle(CLS_MINH.x, CLS_MINH.y - Math.sin(st * Math.PI) * 10, CLS_MINH.s, {
      yaw: 0.15, look: 0.15, headTilt: 6, armL: { a: 14, b: -10 }, armR: { a: 30, b: -20 },
    }),
    ...faceAt(t, [[0, 'neutral'], [len * 0.4, 'worried'], [len, 'neutral']]),
    ...sitUp(6, 30, 0.15),
  };
  const tung: Pose = {
    ...idle(CLS_TUNG.x, CLS_TUNG.y - Math.sin(st * Math.PI) * 14, CLS_TUNG.s, {
      yaw: -0.2, look: -0.2, headTilt: 15, armL: { a: 18, b: -12 }, armR: { a: 34, b: -24 },
    }),
    ...faceAt(t, [[0, 'smug'], [len * 0.4, 'worried'], [len, 'neutral']]),
    ...sitUp(15, 34, -0.2),
    ...{ tilt: settle(t - 92, 4) },
  };
  const chi: Pose = {
    ...idle(CLS_CHI.x, CLS_CHI.y, CLS_CHI.s, {
      yaw: 0.04, look: 0.05, headTilt: 2, armL: { a: 50, b: -36 }, armR: { a: 50, b: -36 },
    }),
    ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]),
    ...sitUp(2, 50, 0.05),
  };
  const thay = poseAt(t, [
    { f: 0, p: idle(CLS_PODIUM.x, CLS_PODIUM.y, CLS_PODIUM.s, { yaw: -0.15, look: -0.3, headTilt: -3, armL: { a: 14, b: -10 }, armR: { a: 70, b: -18 } }) },
    { f: 40, p: { armR: { a: 120, b: -10 }, headTilt: -6, tilt: 5, handR: 'point' } },
    { f: len, p: { armR: { a: 86, b: -14 }, headTilt: -4, tilt: 3, handR: 'open' } },
  ]);
  const thayFull: Pose = { ...thay, ...faceAt(t, [[0, 'neutral'], [len * 0.6, 'neutral']]) };
  // expanding PA rings, one every ~26 frames
  const ringK = t % 26;
  const ringO = 1 - ringK / 26;
  return (
    <g>
      <g transform={camT(1040, 548, kf(t, [[0, 1.18], [len, 1.24]]))}>
        <Cls t={t} time="morning" board={<BoardRules t={t} mode="full" />} />
        <RuleBoard x={1130} y={565} w={380} h={270} t={t} rules={RULES_LIST.slice(0, 4)} />
        <PaHorn x={1500} y={400} s={1.15} o={1} t={t} />
        <Podium x={1330} y={822} s={1} />
        <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
        <Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.4} />
        <Hero look={CHI} pose={chi} rimId="rimR" shadow={0.4} />
        <Hero look={THAY} pose={thayFull} rimId="rimL" shadow={0.5} />
        {/* desks in front of the students */}
        <DeskAt x={CLS_MINH.x} y={CLS_MINH.y + 58} s={CLS_MINH.s} />
        <DeskAt x={CLS_TUNG.x} y={CLS_TUNG.y + 58} s={CLS_TUNG.s} />
        <DeskAt x={CLS_CHI.x} y={CLS_CHI.y + 56} s={CLS_CHI.s} />
        {/* sound rings blasting from the horn */}
        <circle cx={1500} cy={400} r={60 + ringK * 16} fill="none" stroke="#FFE9B0" strokeWidth={7} opacity={ringO * 0.8} />
        <circle cx={1500} cy={400} r={40 + ((ringK + 13) % 26) * 14} fill="none" stroke="#8FD3FF" strokeWidth={5} opacity={(1 - ((ringK + 13) % 26) / 26) * 0.6} />
      </g>
      {/* thầy Hùng's quoted line — screen space, tail on him */}
      <Say x={830} y={290} tx={1290} ty={505} text="Các em học sinh lưu ý, nghiêm túc thực hiện..." at={39} until={138} t={t} fs={46} maxW={680} />
    </g>
  );
};

export const p1c2Shots: ShotMap = { P1S10, P1S11, P1S12, P1S13, P1S14, P1S15, P1S16, P1S17, P1S18 };
