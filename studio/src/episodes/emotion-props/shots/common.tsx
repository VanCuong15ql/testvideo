import React from 'react';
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
  Kitchen,
  Bedroom,
  Study,
  Desk,
  NightSky,
  Stars,
  Moon,
  DuskSky,
  Haze,
  Bokeh,
  Shaft,
  Skyline,
  WallTexture,
  RoomCorners,
} from '../../../engine';

// Shared kit for "emotion-props" (What If bottled-up emotions leak out as floating props).
// Cast: ME = the 12-year-old narrator (pip), SAM = older brother (mo), MAYA = friend (linh),
// COACH = Coach Rivera (suit), GABLE = janitor (minh), LEO = classmate (pipInk),
// MOM/DAD/SIS at the dinner table. Sets: Hallway, Cafeteria, Backyard (night), Bathroom,
// Gym, plus engine Classroom/Kitchen/Bedroom/Study.
// The stars of the show are the props in the second half of this file — every emotion is a thing.

export const ME = LOOKS.pip;
export const SAM = LOOKS.mo;
export const MAYA = LOOKS.linh;
export const COACH = LOOKS.suit;
export const GABLE = LOOKS.minh;
export const LEO = LOOKS.pipInk;
export const MOM = LOOKS.mom;
export const DAD = LOOKS.minh;
export const SIS = LOOKS.sis;

export const INK = '#0D0A14';
export const PAPER = '#F6EFDF';

export const idle = (x: number, y: number, s: number, extra: Partial<Pose> = {}): Pose => ({
  ...basePose, x, y, scale: s, ...extra,
});

/** World → screen through a camT(cx,cy,s) camera (for Say tails / screen-space labels). */
export const scr = (cx: number, cy: number, s: number, wx: number, wy: number): [number, number] => [
  960 + s * (wx - cx),
  540 + s * (wy - cy),
];

/** Top of the head in world space (approx: hip origin + HEAD offset, scaled). */
export const headTop = (pose: Pose): [number, number] => [pose.x + pose.look * 10 * pose.scale, pose.y - 232 * pose.scale];

// ============================================================ SETS ============================================================

// ---------- hallway (school corridor — lockers, clock, notice boards, light shafts) ----------
const NoticeBoard: React.FC<{ x: number; y: number; w?: number; h?: number; seed?: number; tint?: string; title?: string }> = ({ x, y, w = 200, h = 130, seed = 0, tint = '#C9A06A', title }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="#4A3A28" stroke={INK} strokeWidth={4} />
    <rect x={-w / 2 + 8} y={-h / 2 + 8} width={w - 16} height={h - 16} rx={3} fill={tint} />
    {title ? <text x={0} y={-h / 2 + 26} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={20} fontWeight={700} fill="#3A2E1E">{title}</text> : null}
    {[0, 1, 2, 3, 4].map((i) => {
      const nx = -w / 2 + 24 + ((i * 67 + seed * 31) % Math.max(w - 60, 40));
      const ny = -h / 2 + (title ? 44 : 22) + ((i * 41 + seed * 17) % Math.max(h - (title ? 60 : 50), 30));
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

export const Hallway: React.FC<{ t?: number; id?: string; glow?: number; clock?: boolean; door?: 'open' | 'shut' | 'cafeteria'; hh?: number; mm?: number }> = ({ t = 0, id = 'hw', glow = 1, clock = true, door = 'shut', hh = 8, mm = 12 }) => {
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
  const doorC = door === 'cafeteria' ? '#7A3A2A' : '#3A3468';
  const doorIn = door === 'cafeteria' ? '#B4543F' : '#4A4290';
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
      {/* cafeteria double doors on the far wall (right side) */}
      <g>
        <rect x={door === 'cafeteria' ? 1000 : 1050} y={430} width={door === 'cafeteria' ? 200 : 150} height={290} fill={door === 'open' ? '#141126' : doorC} stroke="#221D3C" strokeWidth={5} />
        {door !== 'open' ? (
          door === 'cafeteria' ? (
            <g>
              <rect x={1016} y={446} width={80} height={258} fill={doorIn} stroke="#2C2650" strokeWidth={4} />
              <rect x={1104} y={446} width={80} height={258} fill={doorIn} stroke="#2C2650" strokeWidth={4} />
              <rect x={1058} y={446} width={8} height={258} fill="#2C2650" />
              <circle cx={1096} cy={580} r={6} fill="#8A93AE" />
            </g>
          ) : (
            <rect x={1066} y={446} width={118} height={258} fill={doorIn} stroke="#2C2650" strokeWidth={4} />
          )
        ) : null}
        {door === 'open' ? (
          <g>
            <polygon points="1066,446 1184,446 1280,720 960,720" fill="#F2B95C" opacity={0.28} />
            <rect x={1090} y={470} width={100} height={200} fill="#F6C87A" opacity={0.5} />
          </g>
        ) : null}
        {door === 'cafeteria' ? (
          <text x={1100} y={410} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={30} fontWeight={700} fill="#E8B96A">CAFETERIA</text>
        ) : null}
      </g>
      <rect x={668} y={430} width={140} height={290} fill="#38315E" stroke="#221D3C" strokeWidth={5} />
      <circle cx={790} cy={580} r={6} fill="#8A93AE" />
      <LockerBank x={800} y={560} w={130} h={220} n={2} seed={1} />
      <NoticeBoard x={720} y={380} w={190} h={120} seed={0} title="NOTICE" />
      <NoticeBoard x={1200} y={380} w={190} h={120} seed={3} tint="#7A8AB8" title="LOST & FOUND" />
      {clock ? <HallClock x={960} y={345} r={34} id={`${id}clk`} hh={hh} mm={mm} /> : null}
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

// ---------- cafeteria (lunch rush: serving line + long tables) ----------
export const Cafeteria: React.FC<{ t?: number; id?: string; glow?: number }> = ({ t = 0, id = 'cf', glow = 1 }) => {
  const flick = 1 + Math.sin(t * 0.13 + 0.6) * 0.03;
  return (
    <g>
      {/* back wall + serving counter */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#3A3050" />
      <rect x={-400} y={-400} width={2800} height={730} fill="#2C2444" />
      {/* menu board */}
      <rect x={560} y={80} width={800} height={200} rx={10} fill="#1E1834" stroke="#4A4480" strokeWidth={5} />
      <text x={960} y={135} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={44} fontWeight={700} fill="#F2B95C">CAFETERIA</text>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={640 + i * 250} y={165} width={200} height={80} rx={6} fill="#2E2850" stroke="#4A4480" strokeWidth={3} />
          <text x={740 + i * 250} y={215} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={26} fill="#C9BFA8">TODAY'S {['PIZZA', 'TACOS', 'SOUP'][i]}</text>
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
      {/* double doors far right (the way out) */}
      <rect x={2160} y={330} width={180} height={400} fill="#4A3A28" stroke={INK} strokeWidth={6} />
      <rect x={2176} y={346} width={70} height={368} fill="#5E4A34" stroke="#3A2E1E" strokeWidth={4} />
      <rect x={2254} y={346} width={70} height={368} fill="#5E4A34" stroke="#3A2E1E" strokeWidth={4} />
      <circle cx={2236} cy={560} r={8} fill="#8A93AE" />
      <text x={2250} y={310} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={26} fontWeight={700} fill="#E8B96A">EXIT</text>
      {/* floor */}
      <rect x={-400} y={730} width={2800} height={770} fill="#2E2850" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={-400} y1={790 + i * 80} x2={2400} y2={790 + i * 80} stroke="#221D3C" strokeWidth={3} opacity={0.5} />
      ))}
      {/* pendant lamps */}
      {[0.18, 0.4, 0.62, 0.84].map((u, i) => (
        <g key={i} transform={`translate(${u * 1920} 0)`}>
          <line x1={0} y1={0} x2={0} y2={120} stroke="#171327" strokeWidth={5} />
          <path d="M -34 150 L 34 150 L 18 110 L -18 110 Z" fill="#F2B95C" stroke={INK} strokeWidth={4} />
          <Glow x={0} y={200} r={220} o={0.22 * flick * glow} />
        </g>
      ))}
      {/* long lunch tables midground */}
      {[0.3, 0.55, 0.78].map((u, i) => (
        <g key={i} transform={`translate(${u * 1920} ${860 + (i % 2) * 60})`}>
          <ellipse cx={0} cy={0} rx={240} ry={36} fill="#171327" opacity={0.4} />
          <rect x={-170} y={-150} width={340} height={30} rx={8} fill="#6E5238" stroke={INK} strokeWidth={4} />
          <rect x={-150} y={-120} width={18} height={120} fill="#4A3A28" />
          <rect x={132} y={-120} width={18} height={120} fill="#4A3A28" />
          {/* trays + milk cartons on top */}
          <ellipse cx={-80} cy={-158} rx={36} ry={10} fill="#8A93AE" stroke={INK} strokeWidth={3} />
          <ellipse cx={30} cy={-160} rx={36} ry={10} fill="#8A93AE" stroke={INK} strokeWidth={3} />
          <rect x={70} y={-176} width={22} height={30} rx={3} fill="#F4EEE0" stroke={INK} strokeWidth={3} />
        </g>
      ))}
      {/* bench seats */}
      {[-1, 1].map((s) => (
        <g key={s}>
          {[0.3, 0.55, 0.78].map((u, i) => (
            <rect key={i} x={u * 1920 + s * 200 - 90} y={740} width={180} height={26} rx={8} fill="#5A4A3A" stroke={INK} strokeWidth={4} />
          ))}
        </g>
      ))}
    </g>
  );
};

export const CafTable: React.FC<{ x: number; y: number; s?: number; milk?: boolean; tray?: boolean }> = ({ x, y, s = 1, milk = true, tray = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={220} ry={34} fill="#171327" opacity={0.4} />
    <rect x={-160} y={-150} width={320} height={30} rx={8} fill="#6E5238" stroke={INK} strokeWidth={4} />
    <rect x={-140} y={-120} width={18} height={120} fill="#4A3A28" />
    <rect x={122} y={-120} width={18} height={120} fill="#4A3A28" />
    {tray ? <ellipse cx={-60} cy={-160} rx={38} ry={11} fill="#8A93AE" stroke={INK} strokeWidth={3} /> : null}
    {milk ? <rect x={40} y={-180} width={24} height={34} rx={3} fill="#F4EEE0" stroke={INK} strokeWidth={3} /> : null}
  </g>
);

// ---------- backyard at night (the steps talk) ----------
export const Backyard: React.FC<{ t?: number; id?: string }> = ({ t = 0, id = 'by' }) => {
  const flick = 1 + Math.sin(t * 0.4 + 2) * 0.05 + Math.sin(t * 7.3) * 0.03; // buggy porch light
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={1080}>
          <stop offset="0%" stopColor="#0E0B24" />
          <stop offset="60%" stopColor="#1E1B3E" />
          <stop offset="100%" stopColor="#2A2547" />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={2800} height={1900} fill={`url(#${id}sky)`} />
      <Stars seed={5} x0={-400} y0={-400} w={2720} h={900} t={t} n={60} o={0.9} />
      <Moon x={1560} y={220} r={70} bloom={0.8} />
      {/* house wall (left) with one lit window */}
      <rect x={-400} y={-400} width={1300} height={1400} fill="#241F38" />
      <rect x={-400} y={-400} width={1300} height={1400} fill="none" stroke="#1A1626" strokeWidth={0} />
      <rect x={80} y={180} width={300} height={240} rx={8} fill="#F2B95C" opacity={0.75 * flick} stroke="#141126" strokeWidth={6} />
      <line x1={230} y1={180} x2={230} y2={420} stroke="#141126" strokeWidth={5} />
      <line x1={80} y1={300} x2={380} y2={300} stroke="#141126" strokeWidth={5} />
      <polygon points="80,420 380,420 560,900 60,900" fill="#F2B95C" opacity={0.07 * flick} />
      {/* door under the window */}
      <rect x={140} y={640} width={180} height={340} fill="#3A3054" stroke="#141126" strokeWidth={5} />
      <circle cx={290} cy={830} r={8} fill="#8A93AE" />
      {/* porch slab + steps down to the grass */}
      <rect x={-400} y={980} width={2800} height={60} fill="#4A4468" />
      <rect x={-400} y={1040} width={2800} height={60} fill="#3E385C" />
      <rect x={-400} y={1100} width={2800} height={500} fill="#2C3550" />
      {/* grass strip at bottom */}
      <rect x={-400} y={1120} width={2800} height={460} fill="#1E2A22" />
      {Array.from({ length: 40 }, (_, i) => {
        const gx = -200 + ((i * 197) % 2300);
        const gy = 1160 + ((i * 83) % 380);
        return <path key={i} d={`M ${gx} ${gy} q ${((i % 5) - 2) * 3} -12 ${((i % 5) - 2) * 5} -20`} stroke="#2E4034" strokeWidth={3} fill="none" strokeLinecap="round" />;
      })}
      {/* fence silhouette right */}
      <g opacity={0.8}>
        <rect x={1900} y={700} width={900} height={18} fill="#1A1626" />
        <rect x={1900} y={820} width={900} height={18} fill="#1A1626" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={1920 + i * 100} y={640} width={18} height={420} fill="#241F38" />
        ))}
      </g>
      {/* porch light fixture over the door */}
      <g transform="translate(230 560)">
        <line x1={0} y1={-40} x2={0} y2={0} stroke="#141126" strokeWidth={5} />
        <path d="M -26 26 L 26 26 L 14 0 L -14 0 Z" fill="#3A3054" stroke="#141126" strokeWidth={4} />
        <ellipse cx={0} cy={30} rx={18} ry={10} fill="#FFE9B0" opacity={0.9 * flick} />
        <Glow x={0} y={60} r={260} o={0.3 * flick} kind="warm" />
        <polygon points="-26,36 26,36 420,1100 -300,1100" fill="#FFC27A" opacity={0.06 * flick} />
      </g>
      {/* fireflies */}
      {Array.from({ length: 12 }, (_, i) => {
        const fx = 700 + ((i * 167 + t * (6 + (i % 3) * 3)) % 1500);
        const fy = 1050 + ((i * 97 + Math.sin(t * 0.05 + i) * 60) % 400);
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.11 + i * 1.7));
        return <circle key={i} cx={fx} cy={fy} r={3.5} fill="#FFE9A0" opacity={tw * 0.8} />;
      })}
      {/* crickets: tiny chirp marks */}
      {Array.from({ length: 5 }, (_, i) => {
        const cx = 900 + i * 260 + Math.sin(t * 0.4 + i) * 10;
        const cy = 1130 + (i % 3) * 40;
        const on = Math.sin(t * 0.9 + i * 2.4) > 0.6;
        return on ? (
          <g key={i} stroke="#8FD3A0" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7}>
            <path d={`M ${cx} ${cy} q 6 -8 12 0 M ${cx + 14} ${cy} q 6 -8 12 0 M ${cx + 28} ${cy} q 6 -8 12 0`} />
          </g>
        ) : null;
      })}
      <Glow x={960} y={900} r={800} o={0.12} />
    </g>
  );
};

// ---------- bathroom (sink + mirror, night) ----------
export const Bathroom: React.FC<{ t?: number; id?: string }> = ({ t = 0, id = 'ba' }) => {
  const flick = 1 + Math.sin(t * 0.35) * 0.04;
  return (
    <g>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#2E3444" />
      {/* tile wall */}
      <rect x={-400} y={-400} width={2800} height={760} fill="#3A4258" />
      {Array.from({ length: 12 }, (_, i) =>
        Array.from({ length: 4 }, (_, j) => (
          <rect key={`${i}-${j}`} x={-400 + i * 240} y={-400 + j * 190} width={236} height={186} fill={(i + j) % 2 ? '#3A4258' : '#343C52'} stroke="#2A3044" strokeWidth={3} />
        )),
      )}
      {/* mirror */}
      <rect x={560} y={120} width={800} height={420} rx={16} fill="#8FA3BF" opacity={0.9} stroke={INK} strokeWidth={8} />
      <rect x={560} y={120} width={800} height={420} rx={16} fill="none" stroke="#5A6A86" strokeWidth={3} />
      {/* mirror sheen */}
      <polygon points="620,140 760,140 620,300" fill="#FFFFFF" opacity={0.08} />
      {/* shelf + toothbrush cup */}
      <rect x={1240} y={220} width={200} height={16} rx={4} fill="#5A4A3A" stroke={INK} strokeWidth={3} />
      <rect x={1300} y={150} width={50} height={70} rx={8} fill="#7FB8D8" stroke={INK} strokeWidth={4} />
      <line x1={1320} y1={150} x2={1320} y2={110} stroke={INK} strokeWidth={5} />
      <line x1={1340} y1={150} x2={1340} y2={104} stroke="#D9534F" strokeWidth={5} />
      {/* sink pedestal */}
      <rect x={880} y={640} width={200} height={200} fill="#5A6478" stroke={INK} strokeWidth={5} />
      <ellipse cx={980} cy={660} rx={180} ry={36} fill="#8A93AE" stroke={INK} strokeWidth={5} />
      <ellipse cx={980} cy={652} rx={150} ry={26} fill="#6A7488" />
      {/* faucet */}
      <path d="M 1080 620 q 0 -50 40 -50 l 20 0 q 24 0 24 24 l 0 26" fill="none" stroke="#8A93AE" strokeWidth={12} strokeLinecap="round" />
      {/* floor */}
      <rect x={-400} y={840} width={2800} height={760} fill="#262C3C" />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={-400} y1={900 + i * 60} x2={2400} y2={900 + i * 60} stroke="#1E2432" strokeWidth={4} />
      ))}
      {/* towel */}
      <rect x={300} y={420} width={140} height={220} rx={10} fill="#7FA8B8" stroke={INK} strokeWidth={4} />
      <line x1={330} y1={440} x2={410} y2={440} stroke="#5A88A0" strokeWidth={4} />
      <line x1={330} y1={480} x2={410} y2={480} stroke="#5A88A0" strokeWidth={4} />
      {/* ceiling light */}
      <line x1={960} y1={-400} x2={960} y2={80} stroke="#14121C" strokeWidth={5} />
      <rect x={860} y={80} width={200} height={30} rx={8} fill="#FFF4D0" opacity={0.85 * flick} />
      <Glow x={960} y={160} r={480} o={0.22 * flick} />
    </g>
  );
};

// ---------- gym (bleachers + hoop, for the watch-at-recess beat) ----------
export const Gym: React.FC<{ t?: number; id?: string }> = ({ t = 0, id = 'gy' }) => {
  const flick = 1 + Math.sin(t * 0.5) * 0.03;
  return (
    <g>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#332A44" />
      {/* high windows band */}
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={200 + i * 330} y={80} width={220} height={120} rx={8} fill="#F2B95C" opacity={0.5 * flick} stroke="#141126" strokeWidth={5} />
      ))}
      <rect x={-400} y={560} width={2800} height={140} fill="#4A5570" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect key={i} x={120 + i * 300} y={580} width={200} height={100} fill="#5A6888" stroke="#3A4460" strokeWidth={4} />
      ))}
      {/* bleachers right */}
      <g>
        {[0, 1, 2].map((r) => (
          <g key={r} transform={`translate(${1560 + r * 60} ${760 - r * 90})`}>
            <rect x={-260} y={-26} width={560} height={26} fill="#6A5A48" stroke={INK} strokeWidth={4} />
            <rect x={-260} y={0} width={560} height={60} fill="#54452F" />
          </g>
        ))}
        <rect x={1290} y={430} width={40} height={380} fill="#3A3054" />
      </g>
      {/* basketball hoop left */}
      <g transform="translate(420 300)">
        <rect x={-16} y={0} width={32} height={330} fill="#8A93AE" stroke={INK} strokeWidth={4} />
        <rect x={-90} y={-90} width={180} height={120} rx={8} fill="#B4543F" stroke={INK} strokeWidth={6} />
        <rect x={-70} y={-70} width={140} height={80} fill="none" stroke="#F4EEE0" strokeWidth={4} />
        <rect x={-30} y={30} width={60} height={10} fill="#F2B95C" stroke={INK} strokeWidth={3} />
        {/* net */}
        <path d="M -24 40 L -14 80 M 0 40 L 0 84 M 24 40 L 14 80 M -20 60 L 20 60" stroke="#F4EEE0" strokeWidth={3} fill="none" />
      </g>
      {/* polished floor */}
      <rect x={-400} y={760} width={2800} height={840} fill="#8A5A3C" />
      <rect x={-400} y={760} width={2800} height={30} fill="#6E452C" />
      <line x1={-400} y1={900} x2={2400} y2={900} stroke="#F4EEE0" strokeWidth={8} opacity={0.8} />
      <ellipse cx={960} cy={1000} rx={700} ry={180} fill="#F2B95C" opacity={0.06 * flick} />
      {/* ceiling lights */}
      {[0.25, 0.5, 0.75].map((u, i) => (
        <g key={i} transform={`translate(${u * 1920} 0)`}>
          <line x1={0} y1={-400} x2={0} y2={60} stroke="#141126" strokeWidth={5} />
          <rect x={-110} y={60} width={220} height={26} rx={8} fill="#FFF4D0" opacity={0.8 * flick} />
          <Glow x={0} y={140} r={380} o={0.14 * flick} />
        </g>
      ))}
    </g>
  );
};

// ---------- dining room (dinner table at night) ----------
export const Dining: React.FC<{ t?: number; id?: string }> = ({ t = 0, id = 'dn' }) => {
  const flick = 1 + Math.sin(t * 0.3) * 0.03;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}win`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={1}>
          <stop offset="0%" stopColor="#1E2440" />
          <stop offset="100%" stopColor="#3A3F66" />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#3A2E42" />
      {/* window with night sky behind the table */}
      <rect x={1280} y={140} width={420} height={360} rx={10} fill={`url(#${id}win)`} stroke="#241C2E" strokeWidth={8} />
      <Stars seed={9} x0={1280} y0={140} w={420} h={360} t={t} n={14} o={0.8} />
      <line x1={1490} y1={140} x2={1490} y2={500} stroke="#241C2E" strokeWidth={6} />
      <line x1={1280} y1={320} x2={1700} y2={320} stroke="#241C2E" strokeWidth={6} />
      {/* wall clock + family photos */}
      <circle cx={420} cy={240} r={52} fill="#F4EEE0" stroke={INK} strokeWidth={5} />
      <line x1={420} y1={240} x2={420} y2={205} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <line x1={420} y1={240} x2={448} y2={252} stroke="#B4543F" strokeWidth={4} strokeLinecap="round" />
      <rect x={620} y={180} width={130} height={100} rx={6} fill="#5A4A3A" stroke={INK} strokeWidth={4} />
      <rect x={640} y={196} width={90} height={68} fill="#8FA3BF" opacity={0.7} />
      {/* floor */}
      <rect x={-400} y={760} width={2800} height={840} fill="#4A3226" />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={-400} y1={830 + i * 90} x2={2400} y2={830 + i * 90} stroke="#3A261C" strokeWidth={4} opacity={0.7} />
      ))}
      {/* rug under the table */}
      <ellipse cx={960} cy={1010} rx={640} ry={140} fill="#6E3A4A" opacity={0.85} />
      <ellipse cx={960} cy={1010} rx={560} ry={115} fill="none" stroke="#8A4A5A" strokeWidth={8} />
      {/* pendant lamp over the table */}
      <line x1={960} y1={-400} x2={960} y2={240} stroke="#241C2E" strokeWidth={6} />
      <path d="M 880 240 L 1040 240 L 1000 160 L 920 160 Z" fill="#D98E4A" stroke={INK} strokeWidth={5} />
      <ellipse cx={960} cy={250} rx={26} ry={12} fill="#FFE9B0" opacity={0.95 * flick} />
      <Glow x={960} y={330} r={520} o={0.3 * flick} kind="warm" />
      <polygon points="900,260 1020,260 1250,1120 680,1120" fill="#FFC27A" opacity={0.07 * flick} />
      {/* sideboard + cabinet silhouettes */}
      <rect x={-400} y={560} width={500} height={220} fill="#4A3226" stroke="#2A1C14" strokeWidth={4} />
      <rect x={-380} y={580} width={460} height={14} fill="#5A4030" />
      <rect x={2000} y={480} width={420} height={300} fill="#4A3226" stroke="#2A1C14" strokeWidth={4} />
      <rect x={2020} y={500} width={380} height={14} fill="#5A4030" />
    </g>
  );
};

// ---------- shared table + props ----------
export const DinnerTable: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={360} ry={44} fill="#1A0E0E" opacity={0.5} />
    {/* tablecloth */}
    <path d="M -340 -190 L 340 -190 L 380 30 Q 380 70 340 70 L -340 70 Q -380 70 -380 30 Z" fill="#7A3A4A" stroke={INK} strokeWidth={5} />
    <path d="M -340 -190 L 340 -190 L 348 -160 L -348 -160 Z" fill="#8A4A5A" />
    {/* plates + cutlery */}
    {[-160, 0, 160].map((px, i) => (
      <g key={i}>
        <ellipse cx={px} cy={-120} rx={72} ry={22} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
        <ellipse cx={px} cy={-124} rx={52} ry={15} fill="#E8DCC4" />
        <line x1={px - 100} y1={-128} x2={px - 60} y2={-128} stroke="#8A93AE" strokeWidth={5} strokeLinecap="round" />
        <line x1={px + 60} y1={-128} x2={px + 100} y2={-128} stroke="#8A93AE" strokeWidth={5} strokeLinecap="round" />
      </g>
    ))}
    {/* centerpiece candle */}
    <rect x={-14} y={-196} width={28} height={56} rx={6} fill="#F4EEE0" stroke={INK} strokeWidth={3} />
    <ellipse cx={0} cy={-206} rx={10} ry={16} fill="#FFB84A" />
    <Glow x={0} y={-200} r={60} o={0.5} kind="warm" />
  </g>
);

// ============================================================ THE PROPS ============================================================
// Every bottled emotion is a small floating thing beside an ear. Each takes (x,y) world coords,
// `s` scale, `t` shot clock for idle motion, plus state props. Drawn in screen/world space by the shot.

/** Gentle bob+swivel wrapper for any floating prop. */
export const Floaty: React.FC<{ x: number; y: number; t: number; s?: number; ph?: number; children: React.ReactNode; o?: number }> = ({ x, y, t, s = 1, ph = 0, children, o = 1 }) => {
  const bob = Math.sin(t * 0.09 + ph) * 8;
  const sw = Math.sin(t * 0.13 + ph * 1.7) * 7;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${sw}) scale(${s})`} opacity={o}>
      {children}
    </g>
  );
};

/** The silver pocket watch — the story's main prop. kind: seed|grape|walnut|chain|dime|compass.
 *  `spin` adds rotation, `open` snaps the lid, `tick` rocks it side to side. */
export const WatchProp: React.FC<{ kind?: 'seed' | 'grape' | 'walnut' | 'chain' | 'dime' | 'compass'; s?: number; t?: number; spin?: number; open?: number; tick?: number; needle?: number }> = ({ kind = 'grape', s = 1, t = 0, spin = 0, open = 0, tick = 0, needle }) => {
  const rock = Math.sin(t * 0.5) * 4 * tick;
  const handsA = needle ?? (t * 0.02 % (Math.PI * 2));
  const bodyR = kind === 'seed' ? 16 : kind === 'grape' ? 26 : kind === 'walnut' ? 40 : kind === 'dime' ? 30 : kind === 'compass' ? 34 : 46;
  const isCompass = kind === 'compass';
  const isChain = kind === 'chain';
  return (
    <g transform={`rotate(${spin + rock})`}>
      {/* chain for the heavy stage */}
      {isChain ? (
        <g opacity={0.9}>
          <path d="M 0 -46 q -60 -30 -110 -6 q 40 26 110 20" fill="none" stroke="#B8BCC8" strokeWidth={5} strokeLinecap="round" />
          <path d="M 0 -46 q 60 -34 118 -10 q -44 28 -118 22" fill="none" stroke="#B8BCC8" strokeWidth={5} strokeLinecap="round" />
          <circle cx={-118} cy={-14} r={9} fill="none" stroke="#B8BCC8" strokeWidth={4} />
        </g>
      ) : null}
      {/* case */}
      <circle r={bodyR} fill={isCompass ? '#C99A4A' : '#C8CCD8'} stroke={INK} strokeWidth={4} />
      <circle r={bodyR - 6} fill={isCompass ? '#E8B96A' : '#EDEFF5'} stroke="#8A93AE" strokeWidth={2} />
      {/* ticks */}
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={0} y1={-(bodyR - 12)} x2={0} y2={-(bodyR - 4)} stroke={INK} strokeWidth={2.5} transform={`rotate(${i * 90 + 45})`} opacity={0.5} />
      ))}
      {/* hands (watch) or compass rose */}
      {isCompass ? (
        <g>
          <path d="M 0 -22 L 5 0 L 0 22 L -5 0 Z" fill="#B4543F" />
          <path d="M -22 0 L 0 5 L 22 0 L 0 -5 Z" fill="#8FD3FF" />
          <circle r={4} fill={INK} />
          {/* needle points toward +x (gym doors) by default; caller rotates group */}
        </g>
      ) : (
        <g transform={`rotate(${(handsA * 180) / Math.PI})`}>
          <line x1={0} y1={8} x2={0} y2={-(bodyR - 18)} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <line x1={0} y1={8} x2={0} y2={-(bodyR - 30)} stroke="#B4543F" strokeWidth={3} strokeLinecap="round" />
          <circle r={4} fill={INK} />
        </g>
      )}
      {/* winding crown + bow */}
      <rect x={-5} y={-bodyR - 8} width={10} height={10} rx={3} fill="#8A93AE" stroke={INK} strokeWidth={2} />
      <path d={`M -10 ${-bodyR - 8} q 0 -14 10 -14 q 10 0 10 14`} fill="none" stroke="#8A93AE" strokeWidth={4} />
      {/* lid opens upward on `open` */}
      {open > 0 ? (
        <g transform={`rotate(${-open * 70} 0 ${bodyR})`} opacity={open}>
          <path d={`M ${-bodyR} ${-bodyR * 0.2} A ${bodyR} ${bodyR} 0 0 1 ${bodyR} ${-bodyR * 0.2} L ${bodyR * 0.8} ${-bodyR * 0.55} A ${bodyR * 0.8} ${bodyR * 0.8} 0 0 0 ${-bodyR * 0.8} ${-bodyR * 0.55} Z`} fill="#D8DCE6" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      {/* tick marks sparkle when it "ticks" */}
      {tick > 0.5 ? <Sparkle x={bodyR + 18} y={-bodyR - 10} t={t} s={0.5} /> : null}
    </g>
  );
};

/** The silver whistle that lands on Sam — silent, hovering, then spins away. */
export const WhistleProp: React.FC<{ s?: number; t?: number; spin?: number; o?: number }> = ({ s = 1, t = 0, spin = 0, o = 1 }) => {
  const bob = Math.sin(t * 0.12) * 5;
  return (
    <g transform={`translate(0 ${bob}) rotate(${spin}) scale(${s})`} opacity={o}>
      {/* pea + body */}
      <circle cx={-18} cy={0} r={13} fill="#D8DCE6" stroke={INK} strokeWidth={3.5} />
      <path d="M -6 0 L 34 -14 L 34 14 L -6 0 Z" fill="#EDEFF5" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <rect x={30} y={-17} width={12} height={34} rx={4} fill="#C8CCD8" stroke={INK} strokeWidth={3} />
      <circle cx={-18} cy={0} r={4} fill="#8A93AE" />
      {/* silent: tiny "..." instead of sound waves */}
      <text x={46} y={4} fontFamily="monospace" fontSize={18} fill="#8FD3FF" opacity={0.9}>···</text>
    </g>
  );
};

/** Glowing dandelion seed — Maya's joy. */
export const DandelionProp: React.FC<{ s?: number; t?: number; o?: number }> = ({ s = 1, t = 0, o = 1 }) => {
  const tw = 0.6 + 0.4 * Math.sin(t * 0.2);
  return (
    <g transform={`scale(${s})`} opacity={o}>
      <Glow x={0} y={0} r={70} o={0.5 * tw} kind="warm" />
      {/* stem */}
      <path d="M 0 60 Q 6 20 -2 0" fill="none" stroke="#7FA86A" strokeWidth={5} strokeLinecap="round" />
      {/* seed head: radial fluff */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={Math.cos(a) * 8} y1={Math.sin(a) * 8} x2={Math.cos(a) * 34} y2={Math.sin(a) * 34} stroke="#FFF6D8" strokeWidth={3} strokeLinecap="round" opacity={0.9} />;
      })}
      <circle r={10} fill="#F2D98A" />
      <circle cx={-3} cy={-3} r={3} fill="#FFF6D8" opacity={0.9} />
    </g>
  );
};

/** Miniature whistling kettle — Leo-adjacent anger/teasing prop. */
export const KettleProp: React.FC<{ s?: number; t?: number; o?: number }> = ({ s = 1, t = 0, o = 1 }) => {
  const wob = Math.sin(t * 0.6) * 3;
  return (
    <g transform={`rotate(${wob}) scale(${s})`} opacity={o}>
      <Glow x={0} y={0} r={50} o={0.25} kind="warm" />
      {/* body */}
      <path d="M -26 -14 Q -34 18 -18 26 L 18 26 Q 34 18 26 -14 Q 0 -26 -26 -14 Z" fill="#B8BCC8" stroke={INK} strokeWidth={3.5} />
      {/* spout */}
      <path d="M 26 -10 L 44 -26 L 38 -12 Z" fill="#B8BCC8" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      {/* handle */}
      <path d="M -26 -12 Q -44 -34 -22 -38 Q 0 -40 22 -38" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      {/* lid + knob */}
      <ellipse cx={0} cy={-16} rx={16} ry={7} fill="#8A93AE" stroke={INK} strokeWidth={3} />
      <circle cx={0} cy={-24} r={5} fill={INK} />
      {/* sleepy steam */}
      <path d={`M -8 -30 q ${Math.sin(t * 0.3) * 5} -14 0 -26 M 8 -32 q ${Math.cos(t * 0.27) * 5} -12 0 -24`} stroke="#C9BFA8" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
      {/* "zzz" mutter */}
      <text x={34} y={-34} fontFamily="monospace" fontSize={16} fill="#8B7BB8" opacity={0.8 + 0.2 * Math.sin(t * 0.4)}>z</text>
    </g>
  );
};

/** Tiny trembling glass marble — fear. */
export const MarbleProp: React.FC<{ s?: number; t?: number; o?: number; clink?: number }> = ({ s = 1, t = 0, o = 1, clink = 0 }) => {
  const shiver = Math.sin(t * 2.2) * 2.5;
  const cl = clink > 0 ? Math.sin(clink * Math.PI) : 0;
  return (
    <g transform={`translate(${shiver} 0) scale(${s * (1 + cl * 0.15)})`} opacity={o}>
      <Glow x={0} y={0} r={40} o={0.3} kind="cool" />
      <circle r={20} fill="#BFE6FF" opacity={0.75} stroke="#8FD3FF" strokeWidth={3} />
      <ellipse cx={-6} cy={-7} rx={6} ry={9} fill="#FFFFFF" opacity={0.8} transform="rotate(-20)" />
      <path d="M 8 8 Q 14 14 10 20" stroke="#8FD3FF" strokeWidth={3} fill="none" opacity={0.7} />
      {/* clink sparks */}
      {cl > 0.3 ? (
        <g stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={cl}>
          <line x1={24} y1={-18} x2={40} y2={-30} />
          <line x1={-26} y1={-14} x2={-40} y2={-24} />
          <line x1={20} y1={22} x2={34} y2={32} />
        </g>
      ) : null}
    </g>
  );
};

/** Blinking red bicycle taillight — Leo's guilt. */
export const TaillightProp: React.FC<{ s?: number; t?: number; o?: number; x?: number; y?: number }> = ({ s = 1, t = 0, o = 1, x = 0, y = 0 }) => {
  const on = Math.sin(t * 0.35) > -0.2; // mostly on, occasional blink-out
  const blink = on ? 1 : 0.25;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      {on ? <Glow x={0} y={0} r={60} o={0.7 * blink} kind="red" /> : null}
      <rect x={-14} y={-20} width={28} height={40} rx={10} fill="#3A1E22" stroke={INK} strokeWidth={3.5} />
      <ellipse cx={0} cy={0} rx={9} ry={15} fill={on ? '#FF4A3D' : '#7A2E32'} />
      <ellipse cx={-3} cy={-5} rx={3} ry={5} fill="#FFD0CC" opacity={on ? 0.9 : 0.3} />
      {/* orbit ring hint */}
      <ellipse cx={0} cy={0} rx={52} ry={20} fill="none" stroke="#FF8A7A" strokeWidth={2.5} strokeDasharray="8 10" opacity={0.5 * blink} transform={`rotate(${-18 + Math.sin(t * 0.2) * 10})`} />
    </g>
  );
};

/** Brass padlock — one of Gable's drifting regrets. */
export const PadlockProp: React.FC<{ s?: number; t?: number; o?: number; rot?: number }> = ({ s = 1, t = 0, o = 1, rot = 0 }) => (
  <g transform={`rotate(${rot + Math.sin(t * 0.11) * 8}) scale(${s})`} opacity={o}>
    <path d="M -12 -18 L -12 -34 Q -12 -52 0 -52 Q 12 -52 12 -34 L 12 -18" fill="none" stroke="#C99A4A" strokeWidth={7} strokeLinecap="round" />
    <rect x={-24} y={-20} width={48} height={44} rx={8} fill="#C99A4A" stroke={INK} strokeWidth={3.5} />
    <circle cx={0} cy={0} r={8} fill="#7A5A2A" stroke={INK} strokeWidth={3} />
    <rect x={-3} y={0} width={6} height={14} fill="#7A5A2A" />
    <rect x={-28} y={-26} width={10} height={8} rx={2} fill="#E8C87A" />
  </g>
);

/** Folded paper airplane — Gable's other drift. */
export const PlaneProp: React.FC<{ s?: number; t?: number; o?: number; rot?: number }> = ({ s = 1, t = 0, o = 1, rot = 0 }) => (
  <g transform={`rotate(${rot + Math.sin(t * 0.14 + 2) * 10}) scale(${s})`} opacity={o}>
    <path d="M -34 0 L 40 -16 L 26 0 L 40 16 Z" fill="#F4EEE0" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M -34 0 L 10 -4 L 10 4 Z" fill="#D8C8AC" stroke={INK} strokeWidth={2.5} />
    <path d="M 8 -2 L 26 0 L 8 2" fill="none" stroke="#B8A888" strokeWidth={2} />
  </g>
);

/** Brass badge clipped onto a collar — the "locked" state of an unspoken feeling. */
export const BadgeProp: React.FC<{ s?: number; t?: number; o?: number; rot?: number }> = ({ s = 1, t = 0, o = 1, rot = 0 }) => (
  <g transform={`rotate(${rot + Math.sin(t * 0.16) * 4}) scale(${s})`} opacity={o}>
    <circle r={20} fill="#C99A4A" stroke={INK} strokeWidth={3.5} />
    <circle r={13} fill="none" stroke="#7A5A2A" strokeWidth={3} />
    <path d="M -6 -2 L -1 4 L 8 -6" fill="none" stroke="#7A5A2A" strokeWidth={4} strokeLinecap="round" />
    <rect x={-4} y={-30} width={8} height={10} rx={2} fill="#8A93AE" stroke={INK} strokeWidth={2} />
  </g>
);

/** Three-inch iron anchor — the recess-level fear prop. */
export const AnchorProp: React.FC<{ s?: number; t?: number; o?: number; rot?: number }> = ({ s = 1, t = 0, o = 1, rot = 0 }) => (
  <g transform={`rotate(${rot + Math.sin(t * 0.2) * 6}) scale(${s})`} opacity={o}>
    <Glow x={0} y={0} r={44} o={0.2} kind="cool" />
    {/* shank + ring */}
    <circle cx={0} cy={-34} r={9} fill="none" stroke="#3A3446" strokeWidth={6} />
    <line x1={0} y1={-26} x2={0} y2={18} stroke="#3A3446" strokeWidth={8} strokeLinecap="round" />
    {/* stock */}
    <line x1={-18} y1={-14} x2={18} y2={-14} stroke="#3A3446" strokeWidth={6} strokeLinecap="round" />
    {/* flukes */}
    <path d="M 0 18 Q -26 30 -30 12 Q -18 20 -6 14 Z" fill="#3A3446" />
    <path d="M 0 18 Q 26 30 30 12 Q 18 20 6 14 Z" fill="#3A3446" />
    <path d="M -30 12 L -34 4 M 30 12 L 34 4" stroke="#3A3446" strokeWidth={5} strokeLinecap="round" />
  </g>
);

/** Milk carton (English label) — Sam's untouched lunch. */
export const CartonProp: React.FC<{ s?: number; rot?: number; o?: number }> = ({ s = 1, rot = 0, o = 1 }) => (
  <g transform={`rotate(${rot}) scale(${s})`} opacity={o}>
    <path d="M -24 34 L -28 -16 L 0 -42 L 28 -16 L 24 34 Z" fill="#F4EEE0" stroke={INK} strokeWidth={4} />
    <path d="M 0 -42 L 0 -60 L 16 -50 L 0 -42 Z" fill="#7FB8D8" stroke={INK} strokeWidth={3} />
    <rect x={-28} y={-18} width={56} height={24} fill="#7FB8D8" />
    <text x={0} y={-2} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={17} fontWeight={700} fill="#1E3A50">MILK</text>
  </g>
);

/** School bell hanging in the cafeteria — the fifth-period chime. */
export const BellProp: React.FC<{ s?: number; t?: number; ring?: number; x?: number; y?: number }> = ({ s = 1, t = 0, ring = 0, x = 0, y = 0 }) => {
  const swing = ring * Math.sin(t * 2.4) * 8;
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1={0} y1={-80} x2={0} y2={-34} stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${swing} 0 -34)`}>
        <path d="M -34 -34 Q -38 8 0 12 Q 38 8 34 -34 Z" fill="#D98E4A" stroke={INK} strokeWidth={4} />
        <rect x={-40} y={-44} width={80} height={14} rx={6} fill="#B4543F" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={16} r={7} fill={INK} />
      </g>
      {ring > 0 ? (
        <g stroke="#FFE9B0" strokeWidth={4} fill="none" strokeLinecap="round" opacity={clamp(ring * 2)}>
          <path d={`M ${-52 - ring * 20} ${-20 - ring * 10} q -12 14 0 26`} />
          <path d={`M ${52 + ring * 20} ${-20 - ring * 10} q 12 14 0 26`} />
        </g>
      ) : null}
    </g>
  );
};

/** Noise-canceling headphones on a hook — the forbidden item. */
export const HeadphonesProp: React.FC<{ s?: number; t?: number; o?: number; rot?: number }> = ({ s = 1, t = 0, o = 1, rot = 0 }) => (
  <g transform={`rotate(${rot + Math.sin(t * 0.12) * 5}) scale(${s})`} opacity={o}>
    <path d="M -30 -18 Q -30 -52 0 -52 Q 30 -52 30 -18" fill="none" stroke="#3A3446" strokeWidth={8} strokeLinecap="round" />
    <rect x={-40} y={-22} width={18} height={30} rx={8} fill="#3A3446" stroke={INK} strokeWidth={3} />
    <rect x={22} y={-22} width={18} height={30} rx={8} fill="#3A3446" stroke={INK} strokeWidth={3} />
    <circle cx={-31} cy={-6} r={4} fill="#8FD3FF" opacity={0.8} />
    <circle cx={31} cy={-6} r={4} fill="#8FD3FF" opacity={0.8} />
  </g>
);

/** Spaghetti bowl — Sam's left-handed dinner. */
export const PastaBowl: React.FC<{ s?: number; rot?: number; o?: number; slurp?: number }> = ({ s = 1, rot = 0, o = 1, slurp = 0 }) => (
  <g transform={`rotate(${rot}) scale(${s})`} opacity={o}>
    <ellipse cx={0} cy={24} rx={70} ry={14} fill="#171327" opacity={0.3} />
    <path d="M -62 -6 Q -66 30 -40 34 L 40 34 Q 66 30 62 -6 Z" fill="#F4EEE0" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-8} rx={62} ry={18} fill="#E8DCC4" stroke={INK} strokeWidth={3} />
    {/* noodles */}
    <path d="M -40 -10 q 12 -14 24 -4 q 14 -12 26 0 q 10 10 -2 14 q -18 8 -36 -2 q -14 -8 -12 -8 Z" fill="#E8C86A" stroke="#C9A04A" strokeWidth={2} />
    <circle cx={-14} cy={-12} r={9} fill="#C96F4A" />
    <circle cx={16} cy={-14} r={9} fill="#C96F4A" />
    {slurp > 0 ? (
      <g stroke="#E8C86A" strokeWidth={4} fill="none" strokeLinecap="round" opacity={slurp}>
        <path d="M -60 -40 q -16 -20 -8 -44" />
        <path d="M -44 -44 q -10 -16 -4 -36" />
      </g>
    ) : null}
  </g>
);

/** Ice pack — the hovering cold compress Mom/Dad press on Sam. */
export const IcePack: React.FC<{ s?: number; t?: number; o?: number; rot?: number }> = ({ s = 1, t = 0, o = 1, rot = 0 }) => (
  <g transform={`rotate(${rot + Math.sin(t * 0.15) * 5}) scale(${s})`} opacity={o}>
    <rect x={-44} y={-30} width={88} height={60} rx={14} fill="#BFE6FF" stroke="#8FD3FF" strokeWidth={4} />
    <rect x={-30} y={-18} width={60} height={36} rx={8} fill="#8FD3FF" opacity={0.7} />
    {/* frost sparkles */}
    {[[ -30,-20],[24,-24],[0,22],[-12,26]].map(([cx, cy], i) => (
      <path key={i} d={`M ${cx} ${cy} l 4 -8 M ${cx + 4} ${cy - 8} l 4 8 M ${cx} ${cy} l -4 -8 M ${cx - 4} ${cy - 8} l -4 8`} stroke="#FFFFFF" strokeWidth={2.5} opacity={0.9} />
    ))}
  </g>
);

/** Expanding click-ripple ring for prop "clicks". t = frames since the click. */
export const ClickRing: React.FC<{ x: number; y: number; t: number; ph?: number; color?: string }> = ({ x, y, t, ph = 0, color = '#FFE9B0' }) => {
  const k = (t * 0.8 + ph) % 1;
  return <circle cx={x} cy={y} r={10 + k * 70} fill="none" stroke={color} strokeWidth={5 * (1 - k)} opacity={(1 - k) * 0.8} />;
};

/** Sound-wave ticks beside a clicking prop. */
export const ClickTicks: React.FC<{ x: number; y: number; t: number; n?: number }> = ({ x, y, t, n = 3 }) => (
  <g stroke="#FFE9B0" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.85}>
    {Array.from({ length: n }, (_, i) => {
      const ph = (t * 0.9 + i * 0.33) % 1;
      const r = 26 + ph * 44;
      return <path key={i} d={`M ${x + r} ${y - 12} q 10 12 0 24 M ${x + r + 14} ${y - 8} q 8 8 0 16`} opacity={1 - ph} />;
    })}
  </g>
);

/** Tiny 4-point sparkle used for clinks, transfers and magic moments. */
export const Twinkle: React.FC<{ x: number; y: number; t: number; s?: number; color?: string; o?: number }> = ({ x, y, t, s = 1, color = '#FFE9A0', o = 1 }) => {
  const k = (t * 0.12) % 1;
  const sc = s * (0.4 + Math.sin(k * Math.PI) * 0.8);
  return (
    <path d={`M 0 ${-14 * sc} L ${3 * sc} ${-3 * sc} L ${14 * sc} 0 L ${3 * sc} ${3 * sc} L 0 ${14 * sc} L ${-3 * sc} ${3 * sc} L ${-14 * sc} 0 L ${-3 * sc} ${-3 * sc} Z`} fill={color} opacity={o * Math.sin(k * Math.PI)} transform={`translate(${x} ${y})`} />
  );
};

// Re-exports so scene files import everything from './common' like the other episodes do.
export {
  ShotProps, ShotMap, Pose, poseAt, faceAt, kf, clamp, lerp, easeInOut, easeOut, easeIn, backOut,
  shake, rnd, settle, spring, camT, LOOKS, Hero, Actor, walkPose, walkPhase, Classroom, CLS, Kid, KIDS,
  SchoolDesk, Stairwell, SW, Banister, stepTop, hipGround, TitleCard, Tag, Toast, FloatLabel,
  LightVeil, DrawOn, Glow, Dust, Foreground, ShotFrame, Sparkle, UI,
  Say, IconTag, IC, handWorld, Phone, LEG_LEN, HEAD, joints, toWorld, reachAngle,
  Kitchen, Bedroom, Study, Desk, NightSky, Stars, Moon, DuskSky, Haze, Bokeh, Shaft, Skyline,
};
export type { ChatMsg } from '../../../engine';
