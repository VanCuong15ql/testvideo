import React from 'react';
import type { ChatMsg } from '../../../engine';
import {
  ShotProps,
  ShotMap,
  Pose,
  basePose,
  poseAt,
  faceAt,
  kf,
  clamp,
  lerp,
  easeInOut,
  easeOut,
  easeIn,
  backOut,
  shake,
  rnd,
  settle,
  spring,
  camT,
  LOOKS,
  LEG_LEN,
  HEAD,
  joints,
  toWorld,
  reachAngle,
  Hero,
  Actor,
  walkPose,
  walkPhase,
  travel,
  Classroom,
  CLS,
  Kid,
  KIDS,
  SchoolDesk,
  Stairwell,
  SW,
  Banister,
  stepTop,
  hipGround,
  TitleCard,
  Tag,
  Toast,
  FloatLabel,
  LightVeil,
  DrawOn,
  Glow,
  Dust,
  Foreground,
  ShotFrame,
  Sparkle,
  UI,
  Say,
  IconTag,
  IC,
  handWorld,
  SHOULDER,
  SHOULDER_BUST_X,
  Phone,
} from '../../../engine';

// Shared kit for the "rules" story (Nếu Mọi Nội Quy Trường Học Đều Thành Luật Vật Lý Thì Sao?).
// "You" = Minh (nam chính), Tùng = best friend, Chi = lớp trưởng, thầy Hùng = giám thị,
// cô giáo = chủ nhiệm. Sets: Yard (cold open), Classroom (pages 1-3), Hallway (P3),
// Canteen (P2 lunch), Gate (P2 7:00 + P4 ending), Infirmary (P4).

export const MINH = LOOKS.pip;
export const TUNG = LOOKS.mo;
export const CHI = LOOKS.linh;
export const THAY = LOOKS.minh;
export const COGIAO = LOOKS.mom;
export const OLD1 = LOOKS.suit;
export const OLD2 = LOOKS.minh;

export const INK = '#0D0A14';
export const PAPER = '#F6EFDF';

export const idle = (x: number, y: number, s: number, extra: Partial<Pose> = {}): Pose => ({
  ...basePose, x, y, scale: s, ...extra,
});

// ---------- classroom blocking ----------
// Minh sits front-left by the window, Tùng beside him, Chi front row centre.
export const CLS_MINH = { x: 640, y: 838, s: 1.0 };
export const CLS_TUNG = { x: 880, y: 818, s: 0.94 };
export const CLS_CHI = { x: 1120, y: 790, s: 0.9 };
export const CLS_PODIUM = { x: 1330, y: 700, s: 0.85 };

export const Cls: React.FC<{ t: number; id?: string; board?: React.ReactNode; fg?: boolean; time?: 'dusk' | 'morning' | 'day' | 'night' }> = ({ t, id = 'rl', board, fg = true, time = 'morning' }) => (
  <>
    <Classroom t={t + 400} id={id} board={board} time={time} />
    {fg ? <ClsForeground t={t} /> : null}
  </>
);

export const ClsForeground: React.FC<{ t: number }> = ({ t }) => (
  <g opacity={0.9}>
    <g transform={`translate(60 1080) scale(0.9)`}>
      <ellipse cx={0} cy={0} rx={90} ry={14} fill="#0E0A1C" opacity={0.5} />
      <circle cx={0} cy={-120} r={34} fill="#2A2233" />
      <path d="M -46 -96 Q 0 -140 46 -96 L 60 0 L -60 0 Z" fill="#2A2233" />
    </g>
    <g transform={`translate(1880 1090) scale(-0.85 0.85)`}>
      <ellipse cx={0} cy={0} rx={90} ry={14} fill="#0E0A1C" opacity={0.5} />
      <circle cx={0} cy={-120} r={34} fill="#241E2E" />
      <path d="M -46 -96 Q 0 -140 46 -96 L 60 0 L -60 0 Z" fill="#241E2E" />
    </g>
  </g>
);

// ---------- schoolyard exterior (P1 cold open + P2 gate + P4 ending) ----------
// Layers: sky → school facade + flagpole → grass + walkway → sign props.
export const Yard: React.FC<{ t?: number; id?: string; sky?: 'day' | 'dusk' | 'morning'; glow?: number }> = ({ t = 0, id = 'yd', sky = 'day', glow = 1 }) => {
  const skyTop = sky === 'dusk' ? '#2A1B45' : sky === 'morning' ? '#4A3A6E' : '#3E3A6B';
  const skyBot = sky === 'dusk' ? '#E8855A' : '#F2A65A';
  const sunO = sky === 'day' ? 0.9 : 0.7;
  return (
    <g>
      {/* sky — overscanned past the canvas like the engine sets, so camT can zoom out/pan without black edges */}
      <rect x={-400} y={-400} width={2800} height={1900} fill={`url(#${id}sky)`} />
      <defs>
        <linearGradient id={`${id}sky`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={1080}>
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="62%" stopColor="#7A5A8E" />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
      </defs>
      {/* sun low behind the building */}
      <circle cx={1420} cy={470} r={90} fill="#FFD9A0" opacity={sunO} />
      <Glow x={1420} y={470} r={360} o={0.3 * glow} />
      {/* school facade: long block, rows of lit windows */}
      <rect x={180} y={300} width={1560} height={380} fill="#3A3054" />
      <rect x={180} y={300} width={1560} height={26} fill="#2C2444" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4, 5, 6, 7].map((c) => {
          const lit = (r * 8 + c + Math.floor(t / 300)) % 5 !== 0;
          return (
            <rect key={`${r}-${c}`} x={240 + c * 186} y={360 + r * 100} width={120} height={66} rx={4}
              fill={lit ? '#F2B95C' : '#241E3C'} opacity={lit ? 0.85 : 1} stroke="#1A1626" strokeWidth={4} />
          );
        }),
      )}
      {/* entrance block centre */}
      <rect x={800} y={470} width={320} height={210} fill="#2E2650" stroke="#1A1626" strokeWidth={5} />
      <rect x={880} y={530} width={160} height={150} fill="#F2B95C" opacity={0.9} stroke="#1A1626" strokeWidth={5} />
      {/* flagpole */}
      <line x1={960} y1={120} x2={960} y2={300} stroke="#8A93AE" strokeWidth={8} />
      <path d={`M 960 130 L ${960 + 120} ${150 + Math.sin(t * 0.12) * 8} L 960 ${170 + Math.sin(t * 0.12) * 8} Z`} fill="#D9534F" />
      {/* ground: walkway + grass */}
      <rect x={-400} y={680} width={2800} height={820} fill="#4A6B46" />
      <polygon points="420,680 1500,680 2361,1500 -441,1500" fill="#6E6A80" />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={960 + (i - 2) * 260} y1={680} x2={960 + (i - 2) * 998} y2={1500} stroke="#575270" strokeWidth={4} opacity={0.6} />
      ))}
      {/* grass tufts */}
      {Array.from({ length: 26 }, (_, i) => {
        const gx = 60 + ((i * 173) % 1800);
        const gy = 720 + ((i * 97) % 320);
        return gy > 700 && (gx < 420 - (gy - 680) * 0.9 || gx > 1500 + (gy - 680) * 0.9) ? (
          <path key={i} d={`M ${gx} ${gy} q 4 -14 8 0 M ${gx + 8} ${gy} q 4 -18 8 0`} stroke="#3A5A38" strokeWidth={4} fill="none" strokeLinecap="round" />
        ) : null;
      })}
      {/* the rule sign on the grass edge */}
      <g transform="translate(1290 640)">
        <rect x={-14} y={0} width={28} height={90} fill="#5A4A3A" stroke={INK} strokeWidth={4} />
        <rect x={-150} y={-80} width={300} height={90} rx={8} fill="#F4EEE0" stroke={INK} strokeWidth={5} />
        <text x={0} y={-38} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={34} fontWeight={700} fill="#B4543F">CẤM GIẪM</text>
        <text x={0} y={-4} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={30} fontWeight={700} fill="#B4543F">LÊN CỎ</text>
      </g>
      {/* trees flanking */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${960 + s * 780} 700)`}>
          <rect x={-12} y={-140} width={24} height={140} fill="#4A3226" />
          <circle cx={0} cy={-190} r={90} fill="#3A5A38" />
          <circle cx={-50} cy={-160} r={60} fill="#44684A" />
          <circle cx={50} cy={-165} r={55} fill="#2F4A30" />
        </g>
      ))}
    </g>
  );
};

// ---------- hallway (adapted from crush — lockers, clock, notice boards, light shafts) ----------
export const HALL = {
  far: { x: 960, y: 690, s: 0.72 },
  mid: { x: 960, y: 780, s: 0.9 },
  near: { x: 960, y: 860, s: 1.05 },
};

const NoticeBoard: React.FC<{ x: number; y: number; w?: number; h?: number; seed?: number; tint?: string }> = ({ x, y, w = 200, h = 130, seed = 0, tint = '#C9A06A' }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="#4A3A28" stroke={INK} strokeWidth={4} />
    <rect x={-w / 2 + 8} y={-h / 2 + 8} width={w - 16} height={h - 16} rx={3} fill={tint} />
    {[0, 1, 2, 3, 4].map((i) => {
      const nx = -w / 2 + 24 + ((i * 67 + seed * 31) % (w - 60));
      const ny = -h / 2 + 22 + ((i * 41 + seed * 17) % (h - 50));
      const rot = ((i * 37 + seed * 13) % 24) - 12;
      const col = ['#F4EEE0', '#F2B95C', '#8FD3FF', '#E86A92', '#9FD8A8'][i % 5];
      return (
        <g key={i} transform={`translate(${nx} ${ny}) rotate(${rot})`}>
          <rect x={-16} y={-12} width={32} height={24} fill={col} opacity={0.9} />
          <line x1={-10} y1={-4} x2={10} y2={-4} stroke="#3A3550" strokeWidth={2.5} />
          <line x1={-10} y1={3} x2={7} y2={3} stroke="#3A3550" strokeWidth={2.5} />
          <circle cx={0} cy={-13} r={3.5} fill="#B4543F" />
        </g>
      );
    })}
  </g>
);

const LockerBank: React.FC<{ x: number; y: number; w: number; h: number; n?: number; seed?: number }> = ({ x, y, w, h, n = 4, seed = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: n }, (_, i) => {
      const lx = (-w / 2) + (i / n) * w;
      const lw = w / n;
      return (
        <g key={i}>
          <rect x={lx} y={-h / 2} width={lw - 4} height={h} fill={i % 2 ? '#3A3462' : '#443D70'} stroke="#221D3C" strokeWidth={4} />
          {[0, 1, 2].map((v) => (
            <rect key={v} x={lx + lw * 0.22} y={-h / 2 + 12 + v * 10} width={lw * 0.56} height={4} rx={2} fill="#221D3C" opacity={0.7} />
          ))}
          <rect x={lx + lw * 0.3} y={-h / 2 + h * 0.62} width={lw * 0.4} height={18} rx={3} fill="#2A2450" />
          <text x={lx + lw / 2} y={-h / 2 + h * 0.62 + 14} textAnchor="middle" fontSize={12} fill="#8B7BB8" fontFamily="monospace">
            {String(101 + seed * 7 + i)}
          </text>
          <rect x={lx + lw - 14} y={-h / 2 + h * 0.42} width={6} height={26} rx={3} fill="#8A93AE" />
        </g>
      );
    })}
  </g>
);

export const Hallway: React.FC<{ t?: number; id?: string; glow?: number; clock?: boolean; door?: 'open' | 'shut' | 'locked' }> = ({ t = 0, id = 'hw', glow = 1, clock = true, door = 'shut' }) => {
  const flick = 1 + Math.sin(t * 0.11 + 1.7) * 0.04;
  const shaftO = 0.16 * glow * (0.9 + Math.sin(t * 0.07) * 0.1);
  const floorLines = [840, 960, 1060].map((y) => {
    const xl = 640 - (y - 720) * 1.9;
    const xr = 1280 + (y - 720) * 1.9;
    return <line key={y} x1={xl} y1={y} x2={xr} y2={y} stroke="#0F0C1C" strokeWidth={y > 960 ? 4 : 3} opacity={0.75} />;
  });
  const grout = [-3, -2, -1, 1, 2, 3].map((i) => (
    <line key={i} x1={960 + i * 90} y1={720} x2={960 + i * 340} y2={1080} stroke="#0F0C1C" strokeWidth={2.5} opacity={0.4} />
  ));
  const wins = [
    { p: '1560,380 1780,345 1780,640 1560,690', shaft: '1560,690 1780,640 1900,1080 1100,1080' },
    { p: '1330,470 1500,448 1500,700 1330,728', shaft: '1330,728 1500,700 1650,1080 900,1080' },
    { p: '1170,545 1290,532 1290,725 1170,738', shaft: '1170,725 1290,700 1400,1080 800,1080' },
  ];
  return (
    <g>
      {/* overscan base: everything the corridor doesn't paint stays dark wall, never the episode bg */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#171327" />
      <polygon points="-400,-188 640,300 1280,300 2400,-225" fill="#241F42" />
      <path d="M 700 60 L 960 330 L 1220 60" stroke="#171327" strokeWidth={14} fill="none" />
      <path d="M 780 40 L 960 300 L 1140 40" stroke="#1E1834" strokeWidth={8} fill="none" />
      <rect x={890} y={310} width={140} height={34} rx={5} fill="#1E5C3A" stroke={INK} strokeWidth={3} />
      <text x={960} y={335} textAnchor="middle" fontSize={20} fill="#9FD8A8" fontFamily="monospace" letterSpacing={4}>EXIT</text>
      <rect x={640} y={300} width={640} height={420} fill="#2E2850" />
      {/* classroom door on the far wall (right side) */}
      <g>
        <rect x={1050} y={430} width={150} height={290} fill={door === 'open' ? '#141126' : '#3A3468'} stroke="#221D3C" strokeWidth={5} />
        {door !== 'open' ? <rect x={1066} y={446} width={118} height={258} fill="#4A4290" stroke="#2C2650" strokeWidth={4} /> : null}
        {door === 'locked' ? (
          <g>
            <rect x={1090} y={560} width={70} height={26} rx={6} fill="#8A93AE" stroke={INK} strokeWidth={3} />
            <circle cx={1125} cy={573} r={7} fill={INK} />
          </g>
        ) : null}
        {door === 'open' ? (
          <g>
            {/* warm classroom light spilling through the open door */}
            <polygon points="1066,446 1184,446 1280,720 960,720" fill="#F2B95C" opacity={0.28} />
            <rect x={1090} y={470} width={100} height={200} fill="#F6C87A" opacity={0.5} />
          </g>
        ) : null}
      </g>
      <rect x={668} y={430} width={140} height={290} fill="#38315E" stroke="#221D3C" strokeWidth={5} />
      <circle cx={790} cy={580} r={6} fill="#8A93AE" />
      <LockerBank x={800} y={560} w={130} h={220} n={2} seed={1} />
      <NoticeBoard x={720} y={380} w={190} h={120} seed={0} />
      <NoticeBoard x={1200} y={380} w={190} h={120} seed={3} tint="#7A8AB8" />
      {clock ? <HallClock x={960} y={345} r={34} id={`${id}clk`} /> : null}
      <rect x={640} y={690} width={640} height={30} fill="#221D3C" />
      <polygon points="-800,-375 640,300 640,720 -800,1530" fill="#2B2547" />
      <polygon points="2720,-375 1280,300 1280,720 2720,1530" fill="#1F1A36" />
      {(() => {
        const p = '150,420 330,390 330,640 150,680';
        return (
          <g>
            <polygon points={p} fill="#8B7BB8" opacity={0.13} />
            <polygon points={p} fill="none" stroke="#141126" strokeWidth={6} />
            <line x1={240} y1={395} x2={240} y2={665} stroke="#141126" strokeWidth={4} />
            <line x1={152} y1={545} x2={328} y2={520} stroke="#141126" strokeWidth={4} />
          </g>
        );
      })()}
      {wins.map((wn, i) => (
        <g key={i}>
          <polygon points={wn.p} fill="#F2B95C" opacity={(0.55 - i * 0.14) * glow} />
          <polygon points={wn.p} fill="none" stroke="#141126" strokeWidth={6} />
          <line x1={(+wn.p.split(',')[0] + +wn.p.split(',')[4]) / 2} y1={(+wn.p.split(',')[1] + +wn.p.split(',')[5]) / 2} x2={(+wn.p.split(',')[2] + +wn.p.split(',')[6]) / 2} y2={(+wn.p.split(',')[3] + +wn.p.split(',')[7]) / 2} stroke="#141126" strokeWidth={5} />
          <line x1={(+wn.p.split(',')[0] + +wn.p.split(',')[2]) / 2} y1={(+wn.p.split(',')[1] + +wn.p.split(',')[3]) / 2} x2={(+wn.p.split(',')[4] + +wn.p.split(',')[6]) / 2} y2={(+wn.p.split(',')[5] + +wn.p.split(',')[7]) / 2} stroke="#141126" strokeWidth={4} />
        </g>
      ))}
      <polygon points="-747,1500 640,720 1280,720 2667,1500" fill="#171327" />
      {wins.map((wn, i) => (
        <polygon key={i} points={wn.shaft} fill="#F2B95C" opacity={shaftO * (1 - i * 0.22)} />
      ))}
      {floorLines}
      {grout}
      <polygon points="1330,780 1500,760 1700,1080 1150,1080" fill="#F2B95C" opacity={0.07 * glow} />
      {[
        { x: 960, y: 322, r: 24 },
        { x: 960, y: 372, r: 16 },
        { x: 960, y: 428, r: 10 },
      ].map((l, i) => (
        <g key={i}>
          <line x1={l.x} y1={0} x2={l.x} y2={l.y - l.r} stroke="#171327" strokeWidth={4} />
          <ellipse cx={l.x} cy={l.y} rx={l.r * 1.5} ry={l.r * 0.45} fill="#FFE9B0" opacity={0.8 * flick} />
          <Glow x={l.x} y={l.y + 40} r={l.r * 4.5} o={0.1 * glow} />
        </g>
      ))}
      <g transform="translate(1560 120)">
        <line x1={0} y1={-60} x2={0} y2={0} stroke="#171327" strokeWidth={5} />
        <rect x={-80} y={0} width={160} height={44} rx={8} fill="#221D3C" stroke="#4A4480" strokeWidth={3} />
        <text x={0} y={31} textAnchor="middle" fontSize={24} fill="#8B7BB8" fontFamily="monospace">204</text>
      </g>
      <Glow x={1560} y={560} r={700} o={0.18 * glow} />
      <Glow x={960} y={330} r={400} o={0.08 * glow} />
      {Array.from({ length: 14 }, (_, i) => {
        const dx = 1250 + ((i * 97 + t * (8 + (i % 4) * 3)) % 420);
        const dy = 760 + ((i * 61 + t * (5 + (i % 3) * 2)) % 300);
        return <circle key={i} cx={dx} cy={dy} r={2 + (i % 3)} fill="#FFE9B0" opacity={0.25 + (i % 4) * 0.08} />;
      })}
    </g>
  );
};

/** Wall clock — pass `hh`/`mm` for the story's time (default 8:12). */
export const HallClock: React.FC<{ x: number; y: number; r?: number; id?: string; hh?: number; mm?: number }> = ({ x, y, r = 46, id = 'clk', hh = 8, mm = 12 }) => (
  <g transform={`translate(${x} ${y})`}>
    <defs>
      <radialGradient id={`${id}face`} cx="0.4" cy="0.35" r="0.9">
        <stop offset="0%" stopColor="#F4EEE0" />
        <stop offset="100%" stopColor="#C9BFA8" />
      </radialGradient>
    </defs>
    <circle r={r} fill={`url(#${id}face)`} stroke={INK} strokeWidth={5} />
    <circle r={r - 7} fill="none" stroke="#8A93AE" strokeWidth={2} />
    {[...Array(12)].map((_, i) => (
      <circle key={i} cx={Math.sin((i / 12) * Math.PI * 2) * (r - 13)} cy={-Math.cos((i / 12) * Math.PI * 2) * (r - 13)} r={2.4} fill={INK} />
    ))}
    <line x1={0} y1={8} x2={Math.sin(((hh + mm / 60) / 12) * Math.PI * 2) * (r * 0.5)} y2={-Math.cos(((hh + mm / 60) / 12) * Math.PI * 2) * (r * 0.5) + 8} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <line x1={0} y1={8} x2={Math.sin((mm / 60) * Math.PI * 2) * (r - 20)} y2={-Math.cos((mm / 60) * Math.PI * 2) * (r - 20) + 8} stroke="#B4543F" strokeWidth={4} strokeLinecap="round" />
    <circle r={5} fill={INK} />
  </g>
);

export const HallForeground: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <g opacity={0.9}>
    <rect x={-40} y={0} width={150} height={1080} fill="#141126" opacity={0.85} />
    <rect x={80} y={0} width={14} height={1080} fill="#0D0A14" />
    <rect x={-20} y={180} width={180} height={900} fill="#1E1834" opacity={0.6} />
    <g transform="translate(210 950)">
      <path d="M -34 0 L 34 0 L 26 90 L -26 90 Z" fill="#2A1E3A" />
      <g transform={`rotate(${Math.sin(t * 0.5) * 3} 0 0)`} opacity={0.9}>
        <path d="M 0 -60 Q -54 -120 -28 -176 Q -8 -128 0 -108 Q 8 -134 30 -184 Q 56 -124 0 -60 Z" fill="#2E2444" />
      </g>
    </g>
    <ellipse cx={210} cy={1040} rx={90} ry={18} fill="#0D0A14" opacity={0.5} />
  </g>
);

// ---------- canteen (P2 lunch break) ----------
export const Canteen: React.FC<{ t?: number; id?: string; glow?: number }> = ({ t = 0, id = 'ct', glow = 1 }) => {
  const flick = 1 + Math.sin(t * 0.13 + 0.6) * 0.03;
  return (
    <g>
      {/* back wall + serving counter */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#3A3050" />
      <rect x={-400} y={-400} width={2800} height={730} fill="#2C2444" />
      {/* menu board */}
      <rect x={620} y={90} width={680} height={180} rx={10} fill="#1E1834" stroke="#4A4480" strokeWidth={5} />
      <text x={960} y={140} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={40} fontWeight={700} fill="#F2B95C">CĂNG-TIN</text>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={700 + i * 200} y={170} width={160} height={70} rx={6} fill="#2E2850" stroke="#4A4480" strokeWidth={3} />
          <text x={780 + i * 200} y={215} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={26} fill="#C9BFA8">MÓN {i + 1}</text>
        </g>
      ))}
      {/* counter */}
      <rect x={200} y={470} width={1520} height={60} fill="#5A4A3A" stroke={INK} strokeWidth={5} />
      <rect x={200} y={530} width={1520} height={200} fill="#4A3D30" />
      {/* food trays on the counter */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={320 + i * 360} y={430} width={220} height={44} rx={8} fill="#8A93AE" stroke={INK} strokeWidth={4} />
      ))}
      {/* steam from the food */}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M ${430 + i * 360} 420 q ${i % 2 ? 8 : -8} -20 0 -36`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.3 + 0.1 * Math.sin(t * 0.2 + i)} />
      ))}
      {/* side windows with warm light */}
      {[0, 1].map((i) => {
        const x = 120 + i * 1700;
        return (
          <g key={i}>
            <rect x={x} y={140} width={140} height={220} rx={8} fill="#F2B95C" opacity={0.5 * glow} stroke="#1A1626" strokeWidth={6} />
            <line x1={x + 70} y1={140} x2={x + 70} y2={360} stroke="#1A1626" strokeWidth={4} />
            <polygon points={`${x},360 ${x + 140},360 ${x + 260},760 ${x - 80},760`} fill="#F2B95C" opacity={0.08 * glow} />
          </g>
        );
      })}
      {/* floor */}
      <rect x={-400} y={730} width={2800} height={770} fill="#2E2850" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={-400} y1={790 + i * 80} x2={2400} y2={790 + i * 80} stroke="#221D3C" strokeWidth={3} opacity={0.5} />
      ))}
      {/* pendant lamps */}
      {[0.25, 0.5, 0.75].map((u, i) => (
        <g key={i} transform={`translate(${u * 1920} 0)`}>
          <line x1={0} y1={0} x2={0} y2={120} stroke="#171327" strokeWidth={5} />
          <path d="M -34 150 L 34 150 L 18 110 L -18 110 Z" fill="#F2B95C" stroke={INK} strokeWidth={4} />
          <Glow x={0} y={200} r={220} o={0.22 * flick * glow} />
        </g>
      ))}
      {/* tables + stools midground */}
      {[0.3, 0.62].map((u, i) => (
        <g key={i} transform={`translate(${u * 1920} 880)`}>
          <ellipse cx={0} cy={0} rx={220} ry={34} fill="#171327" opacity={0.4} />
          <rect x={-160} y={-150} width={320} height={30} rx={8} fill="#6E5238" stroke={INK} strokeWidth={4} />
          <rect x={-140} y={-120} width={18} height={120} fill="#4A3A28" />
          <rect x={122} y={-120} width={18} height={120} fill="#4A3A28" />
          <ellipse cx={-90} cy={-160} rx={34} ry={10} fill="#F4EEE0" stroke={INK} strokeWidth={3} />
          <ellipse cx={60} cy={-162} rx={34} ry={10} fill="#F4EEE0" stroke={INK} strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};

export const CanteenTable: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={220} ry={34} fill="#171327" opacity={0.4} />
    <rect x={-160} y={-150} width={320} height={30} rx={8} fill="#6E5238" stroke={INK} strokeWidth={4} />
    <rect x={-140} y={-120} width={18} height={120} fill="#4A3A28" />
    <rect x={122} y={-120} width={18} height={120} fill="#4A3A28" />
  </g>
);

// ---------- school gate (P2 7:00 lockdown + P4 ending) ----------
// Layers: sky → wall + gate → guard post → flagpole with PA speaker → trash can.
export const Gate: React.FC<{ t?: number; id?: string; sky?: 'day' | 'dusk' | 'morning'; alarm?: number; open?: number }> = ({ t = 0, id = 'gt', sky = 'morning', alarm = 0, open = 0 }) => {
  const skyTop = sky === 'dusk' ? '#2A1B45' : '#4A3A6E';
  const skyBot = sky === 'dusk' ? '#E8855A' : '#F2A65A';
  const blink = alarm > 0 ? (Math.sin(t * 0.9) > 0 ? 1 : 0.15) : 0;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={1080}>
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="62%" stopColor="#7A5A8E" />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={2800} height={1900} fill={`url(#${id}sky)`} />
      <circle cx={1420} cy={430} r={80} fill="#FFD9A0" opacity={0.85} />
      <Glow x={1420} y={430} r={340} o={0.28} />
      {/* perimeter wall */}
      <rect x={-400} y={560} width={2800} height={140} fill="#4A4468" />
      <rect x={-400} y={560} width={2800} height={18} fill="#5A5478" />
      {/* gate pillars + arch sign */}
      <rect x={700} y={380} width={90} height={320} fill="#3A3468" stroke={INK} strokeWidth={5} />
      <rect x={1130} y={380} width={90} height={320} fill="#3A3468" stroke={INK} strokeWidth={5} />
      <rect x={660} y={330} width={600} height={70} rx={10} fill="#2E2850" stroke={INK} strokeWidth={5} />
      <text x={960} y={382} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={44} fontWeight={700} fill="#F2B95C">TRƯỜNG HỌC</text>
      {/* gate doors (slide open with `open`) */}
      <g transform={`translate(${-open * 330} 0)`}>
        <rect x={790} y={430} width={170} height={270} fill="#5A5478" stroke={INK} strokeWidth={5} />
        {[0, 1, 2].map((i) => <line key={i} x1={810 + i * 50} y1={450} x2={810 + i * 50} y2={680} stroke="#3A3468" strokeWidth={6} />)}
      </g>
      <g transform={`translate(${open * 330} 0)`}>
        <rect x={960} y={430} width={170} height={270} fill="#5A5478" stroke={INK} strokeWidth={5} />
        {[0, 1, 2].map((i) => <line key={i} x1={980 + i * 50} y1={450} x2={980 + i * 50} y2={680} stroke="#3A3468" strokeWidth={6} />)}
      </g>
      {/* guard post */}
      <rect x={160} y={470} width={220} height={230} fill="#6E5238" stroke={INK} strokeWidth={5} />
      <rect x={150} y={450} width={240} height={36} rx={6} fill="#4A3A28" stroke={INK} strokeWidth={4} />
      <rect x={200} y={510} width={120} height={90} fill="#F2B95C" opacity={0.7} stroke={INK} strokeWidth={4} />
      {/* flagpole + PA horn + blinking red light */}
      <line x1={1560} y1={140} x2={1560} y2={620} stroke="#8A93AE" strokeWidth={9} />
      <path d={`M 1560 150 L ${1560 + 110} ${168 + Math.sin(t * 0.12) * 7} L 1560 ${186 + Math.sin(t * 0.12) * 7} Z`} fill="#D9534F" />
      {/* speaker horn */}
      <g transform="translate(1560 300)">
        <rect x={-16} y={-60} width={32} height={120} fill="#3A3468" stroke={INK} strokeWidth={4} />
        <path d="M -16 -60 L -46 -110 L 46 -110 L 16 -60 Z" fill="#5A5478" stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={-110} rx={46} ry={18} fill="#2E2850" stroke={INK} strokeWidth={4} />
        {/* red signal light */}
        <circle cx={0} cy={-140} r={13} fill={blink > 0 ? '#FF4A3D' : '#5A1E1A'} stroke={INK} strokeWidth={3} />
        {blink > 0 ? <Glow x={0} y={-140} r={60} o={0.6} /> : null}
      </g>
      {/* trash can by the gate */}
      <g transform="translate(1360 830)">
        <path d="M -55 0 L -42 -150 L 42 -150 L 55 0 Z" fill="#3E7A4E" stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={-152} rx={46} ry={14} fill="#2F5C3C" stroke={INK} strokeWidth={4} />
        <rect x={-30} y={-110} width={60} height={10} fill="#F4EEE0" opacity={0.7} />
      </g>
      {/* ground */}
      <rect x={-400} y={700} width={2800} height={800} fill="#4A6B46" />
      <polygon points="360,700 1560,700 2318,1500 -398,1500" fill="#6E6A80" />
      {/* bushes */}
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={i} cx={200 + i * 480} cy={730} rx={90} ry={34} fill="#3A5A38" />
      ))}
    </g>
  );
};

// ---------- infirmary (P4Chi resting) ----------
export const Infirmary: React.FC<{ t?: number; id?: string; glow?: number }> = ({ t = 0, id = 'inf', glow = 1 }) => {
  const flick = 1 + Math.sin(t * 0.1) * 0.02;
  return (
    <g>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#3E4A56" />
      <rect x={-400} y={-400} width={2800} height={700} fill="#2C3640" />
      {/* window with morning light */}
      <rect x={1300} y={140} width={360} height={300} rx={10} fill="#F2D9A0" opacity={0.75 * glow} stroke={INK} strokeWidth={6} />
      <line x1={1480} y1={140} x2={1480} y2={440} stroke={INK} strokeWidth={5} />
      <line x1={1300} y1={290} x2={1660} y2={290} stroke={INK} strokeWidth={5} />
      <polygon points="1300,440 1660,440 1920,900 1100,900" fill="#F2D9A0" opacity={0.1 * glow} />
      {/* wall sign */}
      <rect x={300} y={150} width={420} height={90} rx={10} fill="#F4EEE0" stroke={INK} strokeWidth={5} />
      <text x={510} y={208} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={42} fontWeight={700} fill="#3E7A4E">PHÒNG Y TẾ</text>
      {/* cabinet + cross */}
      <rect x={240} y={560} width={220} height={300} fill="#5A6E7A" stroke={INK} strokeWidth={5} />
      <rect x={320} y={600} width={60} height={14} fill="#3E4A56" />
      <rect x={320} y={650} width={60} height={14} fill="#3E4A56" />
      <g transform="translate(1030 240)">
        <rect x={-46} y={-14} width={92} height={28} fill="#D9534F" stroke={INK} strokeWidth={4} />
        <rect x={-14} y={-46} width={28} height={92} fill="#D9534F" stroke={INK} strokeWidth={4} />
      </g>
      {/* bed */}
      <g transform="translate(960 880)">
        <ellipse cx={0} cy={10} rx={360} ry={30} fill="#171327" opacity={0.4} />
        <rect x={-340} y={-160} width={680} height={60} rx={10} fill="#8A93AE" stroke={INK} strokeWidth={5} />
        <rect x={-340} y={-140} width={680} height={120} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
        <rect x={-300} y={-110} width={140} height={46} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
        <rect x={-340} y={-40} width={680} height={26} fill="#7FA8B8" stroke={INK} strokeWidth={4} />
        {/* legs + rail */}
        <rect x={-320} y={-20} width={18} height={60} fill="#5A6470" />
        <rect x={300} y={-20} width={18} height={60} fill="#5A6470" />
        <rect x={-340} y={-190} width={18} height={120} fill="#8A93AE" />
        <rect x={322} y={-190} width={18} height={120} fill="#8A93AE" />
      </g>
      {/* floor */}
      <rect x={-400} y={900} width={2800} height={600} fill="#5A6470" />
      {[0, 1, 2].map((i) => <line key={i} x1={-400} y1={960 + i * 50} x2={2400} y2={960 + i * 50} stroke="#4A5460" strokeWidth={3} />)}
      {/* ceiling light */}
      <line x1={960} y1={0} x2={960} y2={80} stroke="#171327" strokeWidth={5} />
      <ellipse cx={960} cy={100} rx={120} ry={30} fill="#FFF4D0" opacity={0.9 * flick} />
      <Glow x={960} y={160} r={500} o={0.2 * glow} />
    </g>
  );
};

// ---------- the story's props ----------

/** Nội quy board: a wall poster listing school rules as short lines. `rules` = array of strings. */
export const RuleBoard: React.FC<{ x: number; y: number; w?: number; h?: number; rules?: string[]; t?: number; seed?: number }> = ({ x, y, w = 460, h = 340, rules, t = 0, seed = 0 }) => {
  const items = rules ?? ['TRUNG THỰC TRONG THI CỬ', 'KHÔNG ĂN QUÀ VẶT', 'GIỮ GÌN VỆ SINH CHUNG', 'CẤM BẮT NẠT'];
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill="#F4EEE0" stroke={INK} strokeWidth={6} />
      <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w - 28} height={h - 28} rx={8} fill="none" stroke="#C9BFA8" strokeWidth={3} />
      <text x={0} y={-h / 2 + 52} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={34} fontWeight={700} fill="#B4543F">NỘI QUY</text>
      <line x1={-w / 2 + 40} y1={-h / 2 + 72} x2={w / 2 - 40} y2={-h / 2 + 72} stroke={INK} strokeWidth={3} />
      {items.map((r, i) => (
        <g key={i} transform={`translate(0 ${-h / 2 + 110 + i * ((h - 140) / Math.max(items.length, 1))})`}>
          <circle cx={-w / 2 + 44} cy={0} r={9} fill="#3E7A4E" />
          <text x={-w / 2 + 70} y={10} fontFamily="'Segoe Print',cursive" fontSize={26} fill={INK}>{r}</text>
        </g>
      ))}
    </g>
  );
};

/** Fire alarm call point: red glass box + pull lever + tiny warning line underneath. */
export const FireAlarm: React.FC<{ x: number; y: number; s?: number; smashed?: number; pulled?: number; t?: number }> = ({ x, y, s = 1, smashed = 0, pulled = 0, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-52} y={-78} width={104} height={156} rx={10} fill="#B83E3B" stroke={INK} strokeWidth={5} />
    <rect x={-40} y={-64} width={80} height={96} rx={6} fill={smashed > 0.5 ? '#5A1E1A' : '#D9534F'} stroke={INK} strokeWidth={4} />
    {smashed < 0.5 ? (
      <g>
        <line x1={-24} y1={-52} x2={24} y2={-20} stroke="#FFFFFF" strokeWidth={5} opacity={0.5} />
        <line x1={-18} y1={-16} x2={18} y2={-48} stroke="#FFFFFF" strokeWidth={5} opacity={0.35} />
      </g>
    ) : null}
    {/* pull lever */}
    <g transform={`translate(0 ${-20 + pulled * 26}) rotate(${pulled * 30})`}>
      <rect x={-8} y={-30} width={16} height={52} rx={8} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-34} r={12} fill="#F2B95C" stroke={INK} strokeWidth={4} />
    </g>
    <text x={0} y={52} textAnchor="middle" fontFamily="monospace" fontSize={17} fill="#F4EEE0" letterSpacing={2}>FIRE ALARM</text>
    {/* warning strip */}
    <rect x={-52} y={86} width={104} height={34} rx={4} fill="#F4EEE0" stroke={INK} strokeWidth={3} />
    <text x={0} y={110} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={15} fill="#B4543F">CẤM BẤM KHI KHÔNG CÓ SỰ CỐ</text>
  </g>
);

/** Steamed bun (bánh bao) — round white bun with a twisted top. */
export const BanhBao: React.FC<{ x: number; y: number; s?: number; rot?: number; bite?: number }> = ({ x, y, s = 1, rot = 0, bite = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={26} rx={52} ry={12} fill="#171327" opacity={0.25} />
    <path d="M -46 10 Q -52 -34 0 -40 Q 52 -34 46 10 Q 30 26 0 26 Q -30 26 -46 10 Z" fill="#F6EFDF" stroke={INK} strokeWidth={4} />
    <path d="M -14 -38 Q -6 -58 0 -62 Q 8 -56 14 -40 Q 4 -46 -14 -38 Z" fill="#E8DCC4" stroke={INK} strokeWidth={3} />
    <path d="M -20 -30 Q 0 -44 20 -30" fill="none" stroke="#D8C8AC" strokeWidth={4} />
    {bite > 0 ? (
      <path d={`M ${30 - bite * 20} -20 Q ${44 - bite * 10} -6 ${36 - bite * 14} 8 L 44 8 Q 52 -8 30 -20 Z`} fill="#F6EFDF" stroke={INK} strokeWidth={3} />
    ) : null}
  </g>
);

/** Bánh mì kẹp thịt — baguette sandwich. */
export const BanhMi: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={20} rx={80} ry={12} fill="#171327" opacity={0.25} />
    <path d="M -78 -8 L 78 -8 L 70 18 L -70 18 Z" fill="#E8B96A" stroke={INK} strokeWidth={4} />
    <path d="M -78 -8 L 78 -8 L 74 -18 L -74 -18 Z" fill="#F6EFDF" stroke={INK} strokeWidth={4} />
    <rect x={-60} y={-4} width={120} height={10} fill="#7FA86A" />
    <rect x={-50} y={6} width={100} height={8} fill="#C96F4A" />
    {/* score marks */}
    <line x1={-40} y1={-18} x2={-30} y2={18} stroke="#C98F4A" strokeWidth={3} />
    <line x1={0} y1={-18} x2={0} y2={18} stroke="#C98F4A" strokeWidth={3} />
    <line x1={40} y1={-18} x2={50} y2={18} stroke="#C98F4A" strokeWidth={3} />
  </g>
);

/** Small milk carton (sữa tươi) Minh brings Chi. */
export const MilkCarton: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -26 30 L -30 -20 L 0 -44 L 30 -20 L 26 30 Z" fill="#F4EEE0" stroke={INK} strokeWidth={4} />
    <path d="M 0 -44 L 0 -62 L 18 -50 L 0 -44 Z" fill="#3E7A4E" stroke={INK} strokeWidth={3} />
    <rect x={-30} y={-22} width={60} height={26} fill="#7FB8D8" />
    <text x={0} y={-4} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={18} fontWeight={700} fill="#1E3A50">SỮA</text>
  </g>
);

/** Yellow glue blob splat (the 502 shoes) — splat shape + drips. */
export const GlueSplat: React.FC<{ x: number; y: number; s?: number; rot?: number; o?: number }> = ({ x, y, s = 1, rot = 0, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <path d="M 0 0 L -30 -8 L -44 10 L -20 26 L -26 48 L 2 34 L 22 50 L 30 24 L 48 16 L 28 -6 Z" fill="#F2B95C" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={-10} cy={10} r={5} fill="#D4922A" />
    <circle cx={14} cy={8} r={4} fill="#D4922A" />
    <circle cx={2} cy={-14} r={4} fill="#D4922A" />
  </g>
);

/** Translucent water-balloon "whisper" — pops into droplets. `pop` 0..1. */
export const WhisperBalloon: React.FC<{ x: number; y: number; s?: number; pop?: number; t?: number; text?: string }> = ({ x, y, s = 1, pop = 0, t = 0, text }) => {
  if (pop >= 1) return null;
  const jig = Math.sin(t * 0.3) * 3;
  return (
    <g transform={`translate(${x} ${y + jig}) scale(${s * (1 - pop * 0.4)})`} opacity={1 - pop * 0.7}>
      <ellipse cx={0} cy={0} rx={46} ry={54} fill="#8FD3FF" opacity={0.35} stroke="#BFE6FF" strokeWidth={4} />
      <ellipse cx={-12} cy={-16} rx={12} ry={18} fill="#FFFFFF" opacity={0.5} />
      {text ? <text x={0} y={8} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={22} fill="#1E3A50" fontWeight={700}>{text}</text> : null}
      {pop > 0 ? (
        <g stroke="#BFE6FF" strokeWidth={4} strokeLinecap="round">
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            return <line key={i} x1={Math.cos(a) * 46} y1={Math.sin(a) * 54} x2={Math.cos(a) * (46 + pop * 60)} y2={Math.sin(a) * (54 + pop * 60)} opacity={1 - pop} />;
          })}
        </g>
      ) : null}
    </g>
  );
};

/** Countdown timer HUD on the bathroom door — red digits. */
export const RestTimer: React.FC<{ x: number; y: number; s?: number; secs?: number }> = ({ x, y, s = 1, secs = 300 }) => {
  const mm = Math.floor(secs / 60);
  const ss = Math.floor(secs % 60);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-90} y={-44} width={180} height={88} rx={12} fill="#1A0E0E" stroke="#FF4A3D" strokeWidth={5} />
      <text x={0} y={22} textAnchor="middle" fontFamily="monospace" fontSize={52} fontWeight={700} fill="#FF4A3D">
        {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
      </text>
      <text x={0} y={-18} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={18} fill="#FF8A7A">NGHỈ QUÁ 5 PHÚT</text>
    </g>
  );
};

/** Red invisible-wall shimmer arc (rules made visible). */
export const RuleWall: React.FC<{ x0: number; y0: number; x1: number; y1: number; o?: number; t?: number }> = ({ x0, y0, x1, y1, o = 0.5, t = 0 }) => {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  const wob = Math.sin(t * 0.15) * 14;
  return (
    <path
      d={`M ${x0} ${y0} Q ${mx + nx * wob} ${my + ny * wob} ${x1} ${y1}`}
      fill="none" stroke="#8FD3FF" strokeWidth={10} strokeLinecap="round"
      strokeDasharray="26 18" opacity={o}
    />
  );
};

export {
  ShotProps, ShotMap, Pose, poseAt, faceAt, kf, clamp, lerp, easeInOut, easeOut, easeIn, backOut,
  shake, rnd, settle, spring, camT, LOOKS, Hero, Actor, walkPose, travel, walkPhase, Classroom, CLS, Kid, KIDS,
  SchoolDesk, Stairwell, SW, Banister, stepTop, hipGround, TitleCard, Tag, Toast, FloatLabel,
  LightVeil, DrawOn, Glow, Dust, Foreground, ShotFrame, Sparkle, UI,
  Say, IconTag, IC, handWorld, Phone, LEG_LEN, HEAD, joints, toWorld, reachAngle,
};
export type { ChatMsg };
