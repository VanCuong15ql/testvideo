import React from 'react';
import { makeRoom, Box } from '../room';
import { RoomShell, BackWindow, Pendant, pendantLight, WallLight, FloorShadow, WallFrame, stand } from '../furnish';
import { Glow, LightVeil, Dust } from '../light';
import { rnd } from '../anim';
import { FONT } from '../fonts';

// Sets for the "Mirror-Mother" episode (Chương 1 — Người Mẹ Trong Gương).
// 1. SewingStudio — a small old sewing workshop at midnight: snowy window, work table with an old sewing
//    machine, wedding dress on a mannequin, thank-you wedding photos and June's childhood photo on the wall.
//    Back wall 470-1450 x 290-770; window 600-940 x 340-610; photo row 1010-1410 x 320-440; table u 0.08-0.64,
//    top v 0.80, w 0.30-0.72 (sewTop(u, d)); mannequin at (1406, 884).
// 2. LuxeBedroom — a cold, perfect luxury bedroom at night: cream walls, silk curtains, big bed, big standing
//    mirror, digital clock 3:17 AM, a door in the back wall. Back wall 470-1450 x 285-775; bed u 0.02-0.37;
//    nightstand u 0.385-0.465; door 940-1058 x 370-770; window 1096-1352 x 320-700; mirror at (1259, 973).
// 3. MirrorHall — wide hallway, cold wooden floor, half the ceiling lights on, a thin kitchen towel on the
//    floor, a lit bedroom door on the left, a big unused kids' room far on the right.
//    Back wall 470-1450 x 285-770; bedroom door 560-690 x 380-770; kids' room 1230-1410 x 360-770.

// ======================= 1. SEWING STUDIO =======================
export const SEW = makeRoom({ x: 960, y: 500 }, { x0: 470, x1: 1450, y0: 290, y1: 770 }, 3.4);
export const SEW_WIN = { x0: 600, x1: 940, y0: 340, y1: 610 };
export const SEW_PHOTO = { x0: 1010, x1: 1410, y0: 320, y1: 440 };
export const SEW_JUNE_PHOTO = { x: 525, y: 420 };
/** A point on the work-table top: u across the table, d 0 (back edge) to 1 (front edge). */
export const sewTop = (u: number, d: number) => SEW.P(u, 0.80, 0.30 + 0.42 * d);
export const SEW_MANNEQUIN = (() => {
  const p = SEW.P(0.82, 1, 0.42);
  return { x: p.x, y: p.y };
})();

const SW = {
  wall: '#3A3344', side: '#2E2838', floor: '#2B2228', ceiling: '#1C1726',
  wood: '#5B4038', woodLight: '#7A5747', woodDark: '#3A2826', line: '#1A1210',
  gold: '#C9A15A', cream: '#EFE6D6', white: '#F4EFE4',
};

/** Falling snow inside the window box (clip lives in the set). */
const Snow: React.FC<{ t: number }> = ({ t }) => {
  const { x0, x1, y0, y1 } = SEW_WIN;
  const w = x1 - x0;
  const h = y1 - y0;
  return (
    <g clipPath="url(#sewSnowClip)">
      {Array.from({ length: 46 }).map((_, i) => {
        const sp = 0.9 + rnd(11, i) * 1.6;
        const x = x0 + ((rnd(12, i) * w + t * (0.5 + rnd(13, i) * 0.9)) % w + w) % w;
        const y = y0 + ((rnd(14, i) * h + t * sp) % h);
        return <circle key={i} cx={x} cy={y} r={1.6 + rnd(15, i) * 2.6} fill="#EAF2FF" opacity={0.55 + rnd(16, i) * 0.35} />;
      })}
      {/* soft snow haze and a cold moon reflection on the glass */}
      <rect x={x0} y={y0} width={w} height={h} fill="#9FC0FF" opacity={0.06} />
    </g>
  );
};

/** One thank-you wedding photo: white mount, warm couple silhouette, tiny heart and a signature line. */
const WedPhoto: React.FC<{ x: number; y: number; w: number; h: number; seed: number }> = ({ x, y, w, h, seed }) => (
  <g transform={`rotate(${(rnd(seed, 1) - 0.5) * 5} ${x + w / 2} ${y + h / 2})`}>
    <rect x={x} y={y} width={w} height={h} fill="#161018" opacity={0.5} transform="translate(4 5)" />
    <rect x={x} y={y} width={w} height={h} fill="#2A2028" />
    <rect x={x + 5} y={y + 5} width={w - 10} height={h - 10} fill={SW.cream} />
    <rect x={x + 11} y={y + 11} width={w - 22} height={h - 32} fill={seed % 2 ? '#6A5468' : '#5A4A62'} />
    {/* soft park / chapel backdrop */}
    <rect x={x + 11} y={y + h - 46} width={w - 22} height={25} fill="#4A3E52" />
    <circle cx={x + w * 0.3} cy={y + h * 0.36} r={5} fill="#D9B48A" />
    <circle cx={x + w * 0.62} cy={y + h * 0.4} r={5} fill="#E2C29A" />
    <path d={`M ${x + w * 0.3 - 9} ${y + h * 0.56} L ${x + w * 0.3 + 9} ${y + h * 0.56} L ${x + w * 0.3 + 13} ${y + h - 22} L ${x + w * 0.3 - 13} ${y + h - 22} Z`} fill={SW.white} />
    <path d={`M ${x + w * 0.62 - 8} ${y + h * 0.58} L ${x + w * 0.62 + 8} ${y + h * 0.58} L ${x + w * 0.62 + 9} ${y + h - 22} L ${x + w * 0.62 - 9} ${y + h - 22} Z`} fill="#2A2638" />
    <path d={`M ${x + w * 0.46} ${y + h - 26} q 3 -4 6 0 q 3 -4 6 0 q -1 5 -6 8 q -5 -3 -6 -8 Z`} fill="#C8607C" transform={`translate(${w * 0.04} 0)`} />
    <rect x={x + w * 0.16} y={y + h - 15} width={w * 0.68} height={3} rx={1.5} fill="#B8A48E" />
  </g>
);

/** The small childhood photo of young June in front of the children's home. */
export const JunePhoto: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(-4) scale(${s})`}>
    <rect x={-40} y={-50} width={80} height={100} fill="#161018" opacity={0.5} transform="translate(4 5)" />
    <rect x={-40} y={-50} width={80} height={100} fill="#2A2028" />
    <rect x={-34} y={-44} width={68} height={88} fill="#E2D4BC" />
    <rect x={-27} y={-37} width={54} height={58} fill="#8A7A72" />
    {/* the children's home: pale building with rows of windows */}
    <rect x={-27} y={-12} width={54} height={33} fill="#B8A48E" />
    <polygon points="-27,-12 0,-27 27,-12" fill="#6E5A52" />
    {[-19, -8, 4, 15].map((wx) => (
      <g key={wx}>
        <rect x={wx} y={-8} width={7} height={9} fill="#F2E2B8" />
        <rect x={wx} y={8} width={7} height={9} fill="#6A5E5C" />
      </g>
    ))}
    {/* little June in front */}
    <circle cx={0} cy={36} r={6} fill="#E8C8A8" />
    <path d="M -4 40 Q -7 56 0 62 Q 7 56 4 40 Z" fill="#7A9AC2" />
    <rect x={-25} y={-39} width={50} height={8} fill="#E2D4BC" opacity={0.85} />
    <rect x={-18} y={40} width={36} height={3} rx={1.5} fill="#8A7A6A" />
  </g>
);

/** The old sewing machine on the table: needle bar and handwheel driven by `run` (0..1). */
export const SewMachine: React.FC<{ x: number; y: number; s?: number; t: number; run?: number }> = ({ x, y, s = 1, t, run = 0 }) => {
  const jig = run ? Math.sin(t * 2.1) * 1.6 : 0;
  const wheel = t * 26 * run;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* base plate */}
      <rect x={-128} y={-14} width={256} height={22} rx={5} fill="#2A2230" stroke={SW.line} strokeWidth={4} />
      <rect x={-120} y={-10} width={240} height={5} fill="#4A4054" />
      {/* column */}
      <rect x={62} y={-118} width={46} height={106} rx={8} fill="#231C2A" stroke={SW.line} strokeWidth={4} />
      <path d="M 70 -104 Q 85 -88 100 -104 M 70 -54 Q 85 -70 100 -54" stroke={SW.gold} strokeWidth={2.5} fill="none" opacity={0.8} />
      {/* arm */}
      <rect x={-98} y={-116} width={182} height={34} rx={10} fill="#2A2230" stroke={SW.line} strokeWidth={4} />
      <path d="M -80 -104 q 10 -8 20 0 q 10 8 20 0 q 10 -8 20 0 q 10 8 20 0" stroke={SW.gold} strokeWidth={2.4} fill="none" opacity={0.75} />
      {/* head + needle */}
      <rect x={-108} y={-128} width={40} height={44} rx={7} fill="#231C2A" stroke={SW.line} strokeWidth={4} />
      <rect x={-92} y={-84 + jig} width={7} height={52} fill="#8A8A9A" />
      <rect x={-96} y={-32 + jig} width={15} height={10} rx={2} fill="#C9C9D6" />
      <line x1={-88} y1={-22 + jig} x2={-88} y2={6} stroke="#ECECF6" strokeWidth={2.4} />
      {/* small work light */}
      <circle cx={-84} cy={-122} r={7} fill="#FFE9B0" />
      <Glow x={-84} y={-112} r={110} o={0.28} />
      {/* handwheel (turns when sewing) */}
      <g transform={`rotate(${wheel} 112 -78)`}>
        <circle cx={112} cy={-78} r={30} fill="#1E1826" stroke={SW.line} strokeWidth={4} />
        <circle cx={112} cy={-78} r={22} fill="none" stroke={SW.gold} strokeWidth={2.5} opacity={0.8} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={112} y1={-78} x2={112 + Math.cos((i * Math.PI) / 2) * 22} y2={-78 + Math.sin((i * Math.PI) / 2) * 22} stroke={SW.gold} strokeWidth={3} />
        ))}
        <circle cx={112} cy={-78} r={5} fill={SW.gold} />
      </g>
    </g>
  );
};

/** The work table with the sewing machine and its clutter — draw AFTER whoever sits behind it. */
export const SewTable: React.FC<{ t: number; run?: number; scissors?: boolean; machine?: boolean }> = ({ t, run = 0, scissors = true, machine = true }) => {
  const jig = run ? Math.sin(t * 2.1) * 1.5 : 0;
  const m = sewTop(0.5, 0.48);
  const sp = sewTop(0.17, 0.34);
  const sk = sewTop(0.26, 0.2);
  const tp = sewTop(0.74, 0.24);
  const sc = sewTop(0.24, 0.6);
  return (
    <g>
      {/* the table itself */}
      <Box r={SEW} u={[0.08, 0.64]} v={[0.80, 0.94]} w={[0.30, 0.72]} front={SW.woodDark} top={SW.woodLight} side="#2C1E1C" rim />
      {/* warm lit edge + wood grain */}
      <path d={`M ${sewTop(0.08, 1).x} ${sewTop(0.08, 1).y} L ${sewTop(0.64, 1).x} ${sewTop(0.64, 1).y}`} stroke="#A07A5E" strokeWidth={3} opacity={0.7} />
      {[0.16, 0.3, 0.52, 0.68, 0.86].map((d) => {
        const a = sewTop(0.1, d);
        const b = sewTop(0.62, d);
        return <line key={d} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#5A4034" strokeWidth={2} opacity={0.55} />;
      })}
      {/* fabric scraps */}
      {[[0.06, 0.68, '#C85A6E'], [0.36, 0.82, '#E9D8A8'], [0.58, 0.2, '#9FB4D8'], [0.7, 0.72, '#D8A0B8'], [0.44, 0.3, '#EFE6D6']].map(([u, d, c], i) => {
        const p = sewTop(Number(u), Number(d));
        return <polygon key={i} points={`${p.x - 18},${p.y - 6} ${p.x + 8},${p.y - 12} ${p.x + 20},${p.y + 4} ${p.x - 4},${p.y + 10}`} fill={String(c)} opacity={0.9} />;
      })}
      {/* sketching sheets with pencil lines */}
      <g transform={`translate(${sk.x} ${sk.y}) rotate(-8)`}>
        <rect x={-34} y={-22} width={68} height={44} fill="#E8DCC6" stroke="#5A4A3A" strokeWidth={2.5} />
        <path d="M -24 -10 L 18 -12 L 22 10 L -20 12 Z" fill="none" stroke="#8A7A6A" strokeWidth={1.6} />
        <line x1={-22} y1={17} x2={6} y2={15} stroke="#8A7A6A" strokeWidth={1.6} />
      </g>
      {/* thread spools */}
      {[[-16, 0, '#C85A6E'], [0, 10, '#8FD3FF'], [16, 2, '#E9C46A']].map(([dx, dy, c], i) => (
        <g key={i} transform={`translate(${sp.x + Number(dx)} ${sp.y + Number(dy)})`}>
          <rect x={-6} y={-12} width={12} height={18} rx={2} fill={String(c)} />
          <rect x={-8} y={-15} width={16} height={4} rx={2} fill="#3A2A26" />
          <rect x={-8} y={4} width={16} height={4} rx={2} fill="#3A2A26" />
          <line x1={6} y1={-4} x2={20} y2={-8} stroke={String(c)} strokeWidth={1.8} />
        </g>
      ))}
      {/* tape measure */}
      <path d={`M ${tp.x - 34} ${tp.y + 6} q 14 -12 26 2 q 12 12 26 -2 q 10 -10 18 0`} stroke="#E9C46A" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={`M ${tp.x - 34} ${tp.y + 6} q 14 -12 26 2 q 12 12 26 -2 q 10 -10 18 0`} stroke="#8A6A2A" strokeWidth={4} fill="none" strokeDasharray="2 6" />
      {/* scissors */}
      {scissors ? (
        <g transform={`translate(${sc.x} ${sc.y}) rotate(-24)`}>
          <path d="M -26 0 L 22 -10 L 24 -4 L -24 6 Z" fill="#C9C9D6" stroke={SW.line} strokeWidth={2.5} />
          <path d="M -26 0 L 22 10 L 24 4 L -24 -6 Z" fill="#A8A8B8" stroke={SW.line} strokeWidth={2.5} />
          <ellipse cx={-34} cy={-10} rx={11} ry={7} fill="none" stroke="#C9A15A" strokeWidth={4} transform="rotate(-20 -34 -10)" />
          <ellipse cx={-34} cy={10} rx={11} ry={7} fill="none" stroke="#C9A15A" strokeWidth={4} transform="rotate(20 -34 10)" />
        </g>
      ) : null}
      {/* the sewing machine + cloth under the needle */}
      {machine ? (
        <g transform={`translate(0 ${jig * 0.4})`}>
          <path d={`M ${m.x - 120} ${m.y + 8} q 40 -22 110 -10 q 60 10 120 -6 l 18 44 q -70 22 -140 10 q -70 -12 -120 8 Z`} fill={SW.white} />
          <path d={`M ${m.x - 78} ${m.y + 14} q 40 -10 80 -2`} stroke="#C8C0D4" strokeWidth={2.4} fill="none" />
          <SewMachine x={m.x} y={m.y - 6} s={0.72} t={t} run={run} />
        </g>
      ) : null}
    </g>
  );
};

/** The white wedding dress on the mannequin (right side of the workshop). */
export const WeddingDress: React.FC<{ x: number; y: number; s?: number; t?: number; sway?: number }> = ({ x, y, s = 1, t = 0, sway = 1 }) => {
  const w = Math.sin(t * 0.045) * 4 * sway;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={92} ry={16} fill="#000" opacity={0.4} />
      {/* stand */}
      <path d="M -46 0 L 46 0 L 14 -40 L -14 -40 Z" fill="#6A5548" stroke={SW.line} strokeWidth={3} />
      <rect x={-7} y={-420} width={14} height={382} fill="#8A7462" stroke={SW.line} strokeWidth={3} />
      {/* skirt */}
      <path d={`M -44 -286 Q -90 -190 -86 -60 Q -88 -34 0 -28 Q 88 -34 86 -60 Q 90 -190 44 -286 Z`} fill={SW.white} stroke="#C4B8C8" strokeWidth={2.5} />
      <path d={`M -60 -140 Q -10 -120 54 -146 M -74 -76 Q -6 -52 70 -80 M -24 -266 Q -4 -150 -36 -34 M 26 -266 Q 10 -150 38 -34`} stroke="#D6CCDC" strokeWidth={2.2} fill="none" />
      {/* lace hem */}
      {Array.from({ length: 9 }).map((_, i) => {
        const lx = -80 + i * 20;
        return <path key={i} d={`M ${lx} ${-44 - Math.sin((i / 8) * Math.PI) * 12} q 8 14 16 0`} stroke="#D6CCDC" strokeWidth={2.4} fill="none" />;
      })}
      {/* bodice */}
      <path d={`M -44 -286 Q -52 -330 -40 -356 L 40 -356 Q 52 -330 44 -286 Q 0 -272 -44 -286 Z`} fill="#F7F3EA" stroke="#C4B8C8" strokeWidth={2.5} />
      <path d={`M -34 -350 Q 0 -338 34 -350`} stroke="#C4B8C8" strokeWidth={2} fill="none" />
      <path d={`M -10 -352 Q 0 -330 10 -352`} stroke="#D6CCDC" strokeWidth={2} fill="none" />
      {/* straps + headless mannequin top */}
      <path d="M -36 -356 q -2 -18 8 -22 M 36 -356 q 2 -18 -8 -22" stroke="#C4B8C8" strokeWidth={3} fill="none" />
      <ellipse cx={0} cy={-388} rx={14} ry={26} fill="#C9B8A8" stroke={SW.line} strokeWidth={2.5} />
      {/* soft veil drifting with w */}
      <path d={`M ${-34 + w} -358 Q ${-10 + w * 2} -330 ${14 + w} -286 L ${30 + w} -314 Q ${12 + w * 2} -382 ${-10 + w} -402 Z`} fill="#FFFFFF" opacity={0.35} />
    </g>
  );
};

export const SewingStudio: React.FC<{ t: number; id?: string; veil?: number; lamp?: number; dress?: boolean }> = ({ t, id = 'sew', veil = 0.5, lamp = 1, dress = true }) => {
  const { x0, x1, y0, y1 } = SEW_WIN;
  const pend = pendantLight(SEW, 0.36, 0.44);
  return (
    <g>
      <defs>
        <clipPath id="sewSnowClip">
          <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} />
        </clipPath>
      </defs>
      <RoomShell r={SEW} id={id} floor="boards" wall={SW.wall} side={SW.side} floorC={SW.floor} ceiling={SW.ceiling} lines="#1A1218" />
      <BackWindow r={SEW} id={`${id}win`} t={t} x0={x0} x1={x1} y0={y0} y1={y1} sun={{ x: 860, y: 588 }} cols={2} curtains={false} night />
      <Snow t={t} />
      {/* window frost on the glass corners */}
      <path d={`M ${x0} ${y0} q 60 14 96 54 M ${x1} ${y0} q -54 12 -84 48`} stroke="#DCE9F2" strokeWidth={3} opacity={0.3} fill="none" />

      {/* shelving right: fabric bolts, jars, thread rack */}
      <rect x={1000} y={300} width={430} height={8} fill={SW.woodDark} />
      {[[1010, 300], [1414, 300]].map(([sx]) => (
        <rect key={sx} x={sx} y={300} width={8} height={440} fill={SW.woodDark} />
      ))}
      {[486, 576, 666].map((sy) => (
        <rect key={sy} x={1010} y={sy} width={412} height={9} fill={SW.woodLight} />
      ))}
      {/* fabric bolts stacked on the shelves */}
      {Array.from({ length: 11 }).map((_, i) => {
        const row = Math.floor(i / 4);
        const col = i % 4;
        const bx = 1022 + col * 96;
        const by = [442, 532, 622][row];
        const cols = ['#C85A6E', '#E9C46A', '#8FD3FF', '#9B8BC4', '#E8A94E', '#7FB069', '#EFE6D6', '#D888A8', '#5E7A9A', '#B86A4A', '#6A7A8A'];
        return (
          <g key={i}>
            <rect x={bx} y={by - (row === 0 ? 26 : 24)} width={22} height={row === 0 ? 38 : 34} rx={9} fill={cols[i]} />
            <rect x={bx + 4} y={by - (row === 0 ? 20 : 18)} width={14} height={row === 0 ? 26 : 22} rx={6} fill="#000" opacity={0.14} />
          </g>
        );
      })}
      {/* thread rack on the right shelf */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${1032 + i * 26} 462)`}>
          <rect x={-5} y={-11} width={10} height={16} rx={2} fill={['#C85A6E', '#8FD3FF', '#E9C46A', '#EFE6D6', '#9B8BC4'][i]} />
          <rect x={-7} y={-14} width={14} height={4} rx={2} fill={SW.woodDark} />
        </g>
      ))}

      {/* thank-you wedding photos row */}
      {Array.from({ length: 5 }).map((_, i) => (
        <WedPhoto key={i} x={1022 + i * 78} y={332} w={64} h={88} seed={i + 2} />
      ))}
      {/* tiny caption strip below the photos */}
      <rect x={1094} y={430} width={160} height={16} rx={4} fill="#EFE2CC" opacity={0.85} />
      <path d="M 1102 438 q 20 -4 40 0 q 20 4 40 0 q 20 -4 40 0 q 12 2 28 0" stroke="#7A5A4A" strokeWidth={2} fill="none" />

      {/* June's small childhood photo on the wall left of the window */}
      <JunePhoto x={SEW_JUNE_PHOTO.x} y={SEW_JUNE_PHOTO.y} s={0.86} />
      {/* a wall clock above it */}
      <g transform="translate(525 336)">
        <circle r={22} fill="#EFE2CC" stroke="#1E1824" strokeWidth={5} />
        <line x1={0} y1={0} x2={0} y2={-13} stroke="#1E1824" strokeWidth={3} strokeLinecap="round" />
        <line x1={0} y1={0} x2={9} y2={5} stroke="#1E1824" strokeWidth={3} strokeLinecap="round" />
      </g>

      {/* floor rug under the table */}
      <ellipse cx={SEW.P(0.36, 1, 0.55).x} cy={SEW.P(0.36, 1, 0.55).y} rx={300} ry={52} fill="#4A3A44" opacity={0.8} />
      <ellipse cx={SEW.P(0.36, 1, 0.55).x} cy={SEW.P(0.36, 1, 0.55).y} rx={264} ry={42} fill="none" stroke="#7A5A5E" strokeWidth={3} opacity={0.5} />

      {/* waste basket with fabric scraps, left floor */}
      {(() => {
        const p = SEW.P(0.06, 1, 0.5);
        return (
          <g transform={`translate(${p.x} ${p.y})`}>
            <ellipse cx={0} cy={0} rx={40} ry={9} fill="#000" opacity={0.35} />
            <path d="M -32 -78 L 32 -78 L 24 0 L -24 0 Z" fill="#6A5A54" stroke={SW.line} strokeWidth={3} />
            {[-16, 0, 16].map((dx, i) => (
              <rect key={i} x={dx - 8} y={-88 - i * 4} width={16} height={20} rx={4} fill={['#C85A6E', '#E9D8A8', '#9FB4D8'][i]} transform={`rotate(${i * 14 - 12} ${dx} -78)`} />
            ))}
          </g>
        );
      })()}

      {/* hanging pendant over the work table */}
      <Pendant r={SEW} u={0.36} w={0.44} t={t} cone={0.3 * lamp} glow={0.55 * lamp} />
      {/* the dress on the mannequin */}
      {dress ? <WeddingDress x={SEW_MANNEQUIN.x} y={SEW_MANNEQUIN.y} s={1.05} t={t} /> : null}

      {/* light & atmosphere */}
      <FloorShadow r={SEW} u={[0.08, 0.64]} w={[0.3, 0.72]} o={0.3} />
      <LightVeil id={id} lights={[[pend[0], pend[1], pend[2]], [770, 470, 170], [SEW_MANNEQUIN.x, 600, 150]]} o={veil} />
      <Glow x={pend[0]} y={pend[1]} r={560} o={0.32 * lamp} />
      <Dust t={t} seed={7} x0={x0 + 40} y0={420} w={330} h={280} n={26} o={0.4} />
    </g>
  );
};

// ======================= 2. LUXE BEDROOM =======================
export const LUXE = makeRoom({ x: 960, y: 490 }, { x0: 470, x1: 1450, y0: 285, y1: 775 }, 3.4);
export const LUXE_DOOR = { x0: 940, x1: 1058, y0: 370, y1: 770 };
export const LUXE_WIN = { x0: 1096, x1: 1352, y0: 320, y1: 700 };
export const LUXE_MIRROR = (() => {
  const p = LUXE.P(0.68, 1, 0.58);
  return { x: p.x, y: p.y };
})();
export const luxeBedTop = (u: number, w: number) => LUXE.P(u, 0.72, w);

const LW = {
  wall: '#D6C4A8', side: '#B4A084', floor: '#473832', ceiling: '#2A2430',
  cream: '#EFE4D2', rose: '#8A6474', wood: '#4A3642', woodLight: '#60485A',
  gold: '#D6B46E', line: '#231A20', sheet: '#EFE4E8', sheetShade: '#D6C6CE',
};

/** Digital clock reading 3:17 AM. `blink` makes the colon pulse. */
export const Clock317: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => {
  const colOn = Math.sin(t * 0.28) > -0.2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-78} y={-42} width={156} height={84} rx={12} fill="#1A161E" stroke="#0D0A12" strokeWidth={4} />
      <rect x={-68} y={-32} width={136} height={64} rx={7} fill="#232830" />
      <text x={-22} y={16} textAnchor="middle" fontFamily={FONT.ui} fontSize={40} fontWeight={400} fill="#F2A65A" opacity={0.95}>
        3{colOn ? ':' : ' '}17
      </text>
      <text x={44} y={16} textAnchor="middle" fontFamily={FONT.ui} fontSize={22} fill="#F2A65A" opacity={0.85}>
        AM
      </text>
      <Glow x={0} y={0} r={130} o={0.24} />
    </g>
  );
};

/** The tall standing mirror. `reflect` reveals Vivian's face in the glass. */
export const LuxeMirror: React.FC<{ x: number; y: number; s?: number; reflect?: number; t?: number }> = ({ x, y, s = 1, reflect = 0, t = 0 }) => {
  const gl = 0.14 + Math.sin(t * 0.05) * 0.04;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={128} ry={22} fill="#000" opacity={0.4} />
      <defs>
        <linearGradient id="luxMirrorGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3A3450" />
          <stop offset="55%" stopColor="#5A5474" />
          <stop offset="100%" stopColor="#2A2438" />
        </linearGradient>
        <clipPath id="luxMirrorClip">
          <path d="M -96 -30 L -96 -470 Q -96 -560 0 -588 Q 96 -560 96 -470 L 96 -30 Z" />
        </clipPath>
      </defs>
      {/* feet + frame */}
      <path d="M -70 0 L -96 -10 L -84 -26 L -62 -14 Z M 70 0 L 96 -10 L 84 -26 L 62 -14 Z" fill={LW.gold} stroke={LW.line} strokeWidth={3} />
      <path d="M -112 -20 L -112 -478 Q -112 -586 0 -616 Q 112 -586 112 -478 L 112 -20 Z" fill="#3A2A30" stroke={LW.gold} strokeWidth={10} />
      <path d="M -96 -30 L -96 -470 Q -96 -560 0 -588 Q 96 -560 96 -470 L 96 -30 Z" fill="url(#luxMirrorGlass)" />
      <g clipPath="url(#luxMirrorClip)">
        {/* glass sheen */}
        <polygon points="-96,-430 -30,-588 -96,-588" fill="#FFFFFF" opacity={gl} />
        <polygon points="20,-30 96,-30 96,-190" fill="#FFFFFF" opacity={gl * 0.7} />
        {/* Vivian's reflection */}
        {reflect > 0 ? (
          <g opacity={reflect} transform="translate(0 -340)">
            {/* pale long hair */}
            <path d="M -58 24 Q -74 -60 -40 -98 Q 0 -128 40 -98 Q 74 -60 58 24 Q 44 96 30 112 L -30 112 Q -44 96 -58 24 Z" fill="#E8C8A8" />
            <ellipse cx={0} cy={-16} rx={46} ry={58} fill="#FBE3CE" />
            <path d="M -46 -30 Q -36 -88 0 -90 Q 40 -88 48 -30 Q 30 -62 0 -64 Q -28 -62 -46 -30 Z" fill="#E8C8A8" />
            <ellipse cx={-18} cy={-18} rx={7} ry={5} fill="#2A1E2E" />
            <ellipse cx={18} cy={-18} rx={7} ry={5} fill="#2A1E2E" />
            <path d="M -8 14 Q 0 18 8 14" stroke="#8A4A5A" strokeWidth={3.5} fill="none" strokeLinecap="round" />
            <path d="M -52 106 Q 0 130 52 106 L 62 200 L -62 200 Z" fill="#E8A8C8" />
            <path d="M -20 106 Q 0 128 20 106" stroke="#FFF1D8" strokeWidth={5} fill="none" />
          </g>
        ) : (
          <g opacity={0.22}>
            <path d="M -46 60 Q -54 -30 0 -40 Q 54 -30 46 60 Z" fill="#C8C0DC" />
          </g>
        )}
      </g>
      {/* carved crest */}
      <path d="M -26 -604 Q 0 -632 26 -604 Q 0 -612 -26 -604 Z" fill={LW.gold} />
    </g>
  );
};

/** Door knocks: a subtle pulse ring on the door panel when `knock` is 1..0. */
const Knocks: React.FC<{ x0: number; x1: number; y0: number; y1: number; knock: number }> = ({ x0, x1, y0, y1, knock }) => {
  if (knock <= 0) return null;
  const cx = (x0 + x1) / 2;
  const cy = y0 + (y1 - y0) * 0.55;
  return (
    <g opacity={knock}>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={cx + 8} cy={cy} r={26 + i * 20} fill="none" stroke="#E8D4A8" strokeWidth={3} opacity={0.5 - i * 0.13} />
      ))}
    </g>
  );
};

export const LuxeBedroom: React.FC<{ t: number; id?: string; veil?: number; knock?: number; reflect?: number; lamp?: number }> = ({
  t, id = 'lux', veil = 0.55, knock = 0, reflect = 0, lamp = 0.8,
}) => {
  const R = LUXE;
  const winL = [1224, 520, 200] as [number, number, number];
  const lampP = R.P(0.425, 0.62, 0.1);
  return (
    <g>
      <RoomShell r={R} id={id} floor="boards" wall={LW.wall} side={LW.side} floorC={LW.floor} ceiling={LW.ceiling} lines="#241A1E" />

      {/* bed: headboard, base, mattress, pillows, duvet */}
      <Box r={R} u={[0.02, 0.37]} v={[0.42, 0.72]} w={[0.01, 0.06]} front={LW.rose} top="#9C7888" side="#73505E" rim />
      <path d={`M ${R.P(0.06, 0.46, 0.06).x} ${R.P(0.06, 0.46, 0.06).y} Q ${R.P(0.19, 0.42, 0.06).x} ${R.P(0.19, 0.42, 0.06).y - 10} ${R.P(0.33, 0.46, 0.06).x} ${R.P(0.33, 0.46, 0.06).y}`} stroke={LW.gold} strokeWidth={3} fill="none" opacity={0.6} />
      <Box r={R} u={[0.02, 0.37]} v={[0.72, 0.86]} w={[0.06, 0.56]} front="#C8B8C2" top={LW.sheet} side="#A898A2" />
      {/* pillows */}
      {[0.09, 0.25].map((u) => {
        const p = R.P(u, 0.69, 0.14);
        return <ellipse key={u} cx={p.x} cy={p.y} rx={62} ry={24} fill={LW.cream} stroke={LW.sheetShade} strokeWidth={3} transform={`rotate(-4 ${p.x} ${p.y})`} />;
      })}
      {/* duvet over the front half */}
      <polygon points={R.Q([[0.01, 0.7, 0.26], [0.38, 0.7, 0.26], [0.38, 0.87, 0.26], [0.01, 0.87, 0.26]])} fill={LW.sheet} />
      <polygon points={R.Q([[0.01, 0.7, 0.26], [0.38, 0.7, 0.26], [0.38, 0.7, 0.56], [0.01, 0.7, 0.56]])} fill="#E4D6DC" />
      <polygon points={R.Q([[0.01, 0.7, 0.56], [0.38, 0.7, 0.56], [0.38, 0.86, 0.56], [0.01, 0.86, 0.56]])} fill={LW.sheetShade} />
      <polygon points={R.Q([[0.03, 0.64, 0.3], [0.35, 0.64, 0.3], [0.35, 0.68, 0.5], [0.03, 0.68, 0.5]])} fill="#D8C8D0" opacity={0.7} />
      <path d={`M ${R.P(0.04, 0.7, 0.5).x} ${R.P(0.04, 0.7, 0.5).y} L ${R.P(0.35, 0.7, 0.5).x} ${R.P(0.35, 0.7, 0.5).y}`} stroke="#B8A6B2" strokeWidth={3} opacity={0.6} />
      <FloorShadow r={R} u={[0.01, 0.38]} w={[0.06, 0.6]} o={0.35} />

      {/* nightstand + lamp + clock */}
      <Box r={R} u={[0.385, 0.468]} v={[0.75, 0.86]} w={[0.04, 0.16]} front={LW.wood} top={LW.woodLight} side="#3A2A34" rim />
      <rect x={R.P(0.405, 0.79, 0.16).x} y={R.P(0.405, 0.79, 0.16).y} width={18} height={4} rx={2} fill={LW.gold} opacity={0.85} />
      {/* lamp */}
      <g transform={`translate(${lampP.x} ${lampP.y})`}>
        <rect x={-4} y={-46} width={8} height={46} fill={LW.gold} />
        <path d="M -26 -46 L 26 -46 L 16 -92 L -16 -92 Z" fill="#F2D8A8" stroke="#8A704A" strokeWidth={2.5} />
        <Glow x={0} y={-66} r={210} o={0.32 * lamp} />
      </g>
      <Clock317 x={R.P(0.425, 0.715, 0.1).x - 14} y={R.P(0.425, 0.715, 0.1).y - 12} s={0.6} t={t} />

      {/* door in the back wall */}
      <g>
        <rect x={LUXE_DOOR.x0 - 10} y={LUXE_DOOR.y0 - 10} width={LUXE_DOOR.x1 - LUXE_DOOR.x0 + 20} height={LUXE_DOOR.y1 - LUXE_DOOR.y0 + 10} fill="#3A2A30" />
        <rect x={LUXE_DOOR.x0} y={LUXE_DOOR.y0} width={LUXE_DOOR.x1 - LUXE_DOOR.x0} height={LUXE_DOOR.y1 - LUXE_DOOR.y0} fill="#D8C8B0" />
        {[0.14, 0.52].map((v) => (
          <rect key={v} x={LUXE_DOOR.x0 + 14} y={LUXE_DOOR.y0 + (LUXE_DOOR.y1 - LUXE_DOOR.y0) * v} width={LUXE_DOOR.x1 - LUXE_DOOR.x0 - 28} height={(LUXE_DOOR.y1 - LUXE_DOOR.y0) * 0.3} fill="none" stroke="#B8A68A" strokeWidth={3} />
        ))}
        <circle cx={LUXE_DOOR.x1 - 18} cy={LUXE_DOOR.y0 + 235} r={6} fill={LW.gold} />
        <Knocks x0={LUXE_DOOR.x0} x1={LUXE_DOOR.x1} y0={LUXE_DOOR.y0} y1={LUXE_DOOR.y1} knock={knock} />
      </g>

      {/* tall window with silk curtains and a sliver of moonlight */}
      <BackWindow r={R} id={`${id}win`} t={t} x0={LUXE_WIN.x0} x1={LUXE_WIN.x1} y0={LUXE_WIN.y0} y1={LUXE_WIN.y1} sun={{ x: 1250, y: 590 }} cols={2} curtains={true} night />
      {/* closed drape right across the middle, leaving a thin bright slit */}
      <rect x={LUXE_WIN.x0 - 6} y={LUXE_WIN.y0 - 14} width={(LUXE_WIN.x1 - LUXE_WIN.x0) * 0.48} height={LUXE_WIN.y1 - LUXE_WIN.y0 + 128} fill="#6E4A62" />
      <rect x={LUXE_WIN.x0 + (LUXE_WIN.x1 - LUXE_WIN.x0) * 0.52} y={LUXE_WIN.y0 - 14} width={(LUXE_WIN.x1 - LUXE_WIN.x0) * 0.48 + 4} height={LUXE_WIN.y1 - LUXE_WIN.y0 + 128} fill="#6E4A62" />
      {[0.14, 0.32, 0.68, 0.86].map((k, i) => (
        <rect key={i} x={LUXE_WIN.x0 + k * (LUXE_WIN.x1 - LUXE_WIN.x0)} y={LUXE_WIN.y0 - 12} width={8} height={LUXE_WIN.y1 - LUXE_WIN.y0 + 124} fill="#4E3248" opacity={0.7} />
      ))}
      <rect x={LUXE_WIN.x0 + (LUXE_WIN.x1 - LUXE_WIN.x0) * 0.475} y={LUXE_WIN.y0 - 8} width={LUXE_WIN.x1 - LUXE_WIN.x0 > 200 ? 14 : 8} height={LUXE_WIN.y1 - LUXE_WIN.y0 + 118} fill="#B9C8FF" opacity={0.55} />

      {/* dresser in the right corner + vase */}
      <Box r={R} u={[0.92, 0.995]} v={[0.62, 0.86]} w={[0.04, 0.2]} front={LW.wood} top={LW.woodLight} side="#3A2A34" rim />
      {[0.3, 0.55].map((v) => (
        <rect key={v} x={R.P(0.93, 0.68 + v * 0.14, 0.2).x} y={R.P(0.93, 0.68 + v * 0.14, 0.2).y} width={44} height={5} rx={2.5} fill={LW.gold} opacity={0.75} />
      ))}
      <g transform={`translate(${R.P(0.95, 0.62, 0.12).x} ${R.P(0.95, 0.62, 0.12).y})`}>
        <path d="M -14 0 Q -22 -30 -8 -44 L 8 -44 Q 22 -30 14 0 Z" fill="#C8B8D0" stroke={LW.line} strokeWidth={2.5} />
        <path d="M 0 -44 Q -16 -76 -6 -86 M 0 -44 Q 10 -80 20 -84 M 0 -44 Q -2 -70 2 -92" stroke="#5E7A5E" strokeWidth={3} fill="none" />
        {[[-8, -88, '#E86A92'], [18, -86, '#F2D8A8'], [2, -94, '#C85A6E']].map(([fx, fy, c], i) => (
          <circle key={i} cx={Number(fx)} cy={Number(fy)} r={6} fill={String(c)} />
        ))}
      </g>

      {/* rug at the foot of the bed */}
      <polygon points={R.Q([[0.06, 1, 0.6], [0.46, 1, 0.6], [0.52, 1, 0.92], [0.02, 1, 0.92]])} fill="#6A4A56" opacity={0.8} />
      <polygon points={R.Q([[0.08, 1, 0.64], [0.44, 1, 0.64], [0.49, 1, 0.88], [0.05, 1, 0.88]])} fill="none" stroke="#C8A878" strokeWidth={3} opacity={0.5} />

      {/* the big standing mirror */}
      <LuxeMirror x={LUXE_MIRROR.x} y={LUXE_MIRROR.y} s={1.0} reflect={reflect} t={t} />

      {/* wall sconce + light pass */}
      <WallLight r={R} u={1} v={0.42} w={0.2} o={0.3} />
      <LightVeil id={id} lights={[winL, [lampP.x, lampP.y - 60, 180], [LUXE_MIRROR.x, 560, 150]]} o={veil} />
      <Glow x={1224} y={520} r={420} kind="cool" o={0.16} />
    </g>
  );
};

// ======================= 3. MIRROR HALLWAY =======================
export const MIRH = makeRoom({ x: 960, y: 500 }, { x0: 470, x1: 1450, y0: 285, y1: 770 }, 3.5);
export const HALL_DOOR = { x0: 560, x1: 694, y0: 382, y1: 770 };
export const HALL_KIDS = { x0: 1230, x1: 1410, y0: 360, y1: 770 };
export const hallTowel = () => MIRH.P(0.25, 1, 0.45);
export const hallSit = () => MIRH.P(0.2, 1, 0.22);

const HW = {
  wall: '#3E3949', side: '#302B3B', floor: '#3A2C28', ceiling: '#221D2B',
  wood: '#5B4038', woodLight: '#7A5747', woodDark: '#3A2826', line: '#1A1218',
  warm: '#FFB46A',
};

export const MirrorHall: React.FC<{ t: number; id?: string; veil?: number; open?: number }> = ({ t, id = 'hall', veil = 0.46, open = 1 }) => {
  const R = MIRH;
  const ceilA = [R.P(0.34, 0.3, 0.3).x, R.P(0.34, 0.3, 0.3).y, 380] as [number, number, number];
  return (
    <g>
      <RoomShell r={R} id={id} floor="boards" wall={HW.wall} side={HW.side} floorC={HW.floor} ceiling={HW.ceiling} lines="#1C1416" />

      {/* wainscot + rail on the back wall */}
      <rect x={470} y={640} width={980} height={4} fill="#2E2938" />
      <rect x={470} y={644} width={980} height={126} fill="#373242" opacity={0.7} />
      {[0.05, 0.22, 0.6, 0.78, 0.95].map((k) => (
        <rect key={k} x={470 + k * 980 - 26} y={656} width={52} height={92} fill="none" stroke="#2B2636" strokeWidth={3} />
      ))}

      {/* bedroom door on the left, ajar with warm light spilling out */}
      <rect x={HALL_DOOR.x0 - 12} y={HALL_DOOR.y0 - 12} width={HALL_DOOR.x1 - HALL_DOOR.x0 + 24} height={HALL_DOOR.y1 - HALL_DOOR.y0 + 12} fill={HW.woodDark} />
      <rect x={HALL_DOOR.x0} y={HALL_DOOR.y0} width={(HALL_DOOR.x1 - HALL_DOOR.x0) * 0.42} height={HALL_DOOR.y1 - HALL_DOOR.y0} fill="#F2C078" opacity={0.85 * open} />
      <polygon points={`${HALL_DOOR.x0 + (HALL_DOOR.x1 - HALL_DOOR.x0) * 0.42},${HALL_DOOR.y0} ${HALL_DOOR.x1},${HALL_DOOR.y0} ${HALL_DOOR.x1 + 10},${HALL_DOOR.y1} ${HALL_DOOR.x0 + (HALL_DOOR.x1 - HALL_DOOR.x0) * 0.42},${HALL_DOOR.y1}`} fill="#6A4A3E" />
      <path d={`M ${HALL_DOOR.x1 - 18} ${HALL_DOOR.y0 + 240} L ${HALL_DOOR.x1 - 6} ${HALL_DOOR.y0 + 240}`} stroke={HW.woodLight} strokeWidth={6} strokeLinecap="round" />
      {/* light pool on the floor */}
      <polygon points={R.Q([[0.06, 1, 0.04], [0.26, 1, 0.04], [0.44, 1, 0.85], [0.0, 1, 0.85]])} fill={HW.warm} opacity={0.24 * open} style={{ mixBlendMode: 'screen' }} />

      {/* the children's room far right: big, dark, unused */}
      <rect x={HALL_KIDS.x0 - 12} y={HALL_KIDS.y0 - 12} width={HALL_KIDS.x1 - HALL_KIDS.x0 + 24} height={HALL_KIDS.y1 - HALL_KIDS.y0 + 12} fill="#2A2434" />
      <rect x={HALL_KIDS.x0} y={HALL_KIDS.y0} width={HALL_KIDS.x1 - HALL_KIDS.x0} height={HALL_KIDS.y1 - HALL_KIDS.y0} fill="#1E2434" />
      <rect x={HALL_KIDS.x0} y={HALL_KIDS.y0} width={HALL_KIDS.x1 - HALL_KIDS.x0} height={HALL_KIDS.y1 - HALL_KIDS.y0} fill="#6E82B8" opacity={0.16} />
      {/* empty bed + bare shelf + dust cover inside the kids room */}
      <rect x={HALL_KIDS.x0 + 24} y={HALL_KIDS.y0 + 210} width={96} height={44} rx={4} fill="#2C3852" />
      <rect x={HALL_KIDS.x0 + 24} y={HALL_KIDS.y0 + 254} width={12} height={34} fill="#232C42" />
      <rect x={HALL_KIDS.x0 + 108} y={HALL_KIDS.y0 + 254} width={12} height={34} fill="#232C42" />
      <rect x={HALL_KIDS.x0 + 30} y={HALL_KIDS.y0 + 202} width={40} height={14} rx={6} fill="#3A4664" />
      <rect x={HALL_KIDS.x0 + 26} y={HALL_KIDS.y0 + 64} width={110} height={6} fill="#2A3248" />
      <rect x={HALL_KIDS.x0 + 36} y={HALL_KIDS.y0 + 44} width={8} height={20} fill="#3A4660" />
      <rect x={HALL_KIDS.x0 + 62} y={HALL_KIDS.y0 + 46} width={12} height={18} rx={3} fill="#4A5878" />
      <rect x={HALL_KIDS.x0 + 96} y={HALL_KIDS.y0 + 42} width={22} height={22} rx={3} fill="#3A4660" />
      {/* sheet over a toy box */}
      <path d={`M ${HALL_KIDS.x0 + 60} ${HALL_KIDS.y0 + 330} q 40 -26 84 0 l 6 34 l -96 0 Z`} fill="#2E3850" />

      {/* console table between door and kids room + two frames above */}
      <Box r={R} u={[0.42, 0.54]} v={[0.78, 0.9]} w={[0.08, 0.18]} front={HW.wood} top={HW.woodLight} side="#3A2826" rim />
      <FloorShadow r={R} u={[0.42, 0.54]} w={[0.08, 0.18]} o={0.35} />
      <g transform={`translate(${R.P(0.47, 0.78, 0.12).x} ${R.P(0.47, 0.78, 0.12).y})`}>
        <path d="M -12 0 Q -18 -26 -6 -36 L 6 -36 Q 18 -26 12 0 Z" fill="#5A5068" stroke={HW.line} strokeWidth={2.5} />
        <path d="M 0 -36 Q -14 -64 0 -84 M 0 -36 Q 12 -60 4 -80" stroke="#4E6A5C" strokeWidth={3} fill="none" />
      </g>
      <WallFrame x={832} y={372} w={84} h={106} art={1} />
      <WallFrame x={934} y={392} w={62} h={78} art={2} />

      {/* runner rug in the hall */}
      <polygon points={R.Q([[0.16, 1, 0.14], [0.66, 1, 0.14], [0.86, 1, 0.9], [0.02, 1, 0.9]])} fill="#5A2E3A" opacity={0.75} />
      <polygon points={R.Q([[0.2, 1, 0.18], [0.62, 1, 0.18], [0.8, 1, 0.86], [0.07, 1, 0.86]])} fill="none" stroke="#C8A06A" strokeWidth={3} opacity={0.45} />

      {/* thin kitchen towel left on the floor by the door */}
      {(() => {
        const p = hallTowel();
        return (
          <g transform={`translate(${p.x} ${p.y})`}>
            <ellipse cx={4} cy={6} rx={62} ry={12} fill="#000" opacity={0.3} />
            <path d="M -56 0 L 46 -6 L 58 4 L -46 12 Z" fill="#E8DCC6" stroke="#B8A88E" strokeWidth={2.5} />
            <path d="M -40 -1 L 40 -6 M 6 10 L 48 5" stroke="#C8B89A" strokeWidth={2} />
            <path d="M -56 0 L -46 12 M 46 -6 L 58 4" stroke="#9A8A74" strokeWidth={2.5} strokeDasharray="3 3" />
          </g>
        );
      })()}

      {/* ceiling lights: the left one is on, the right one is dead */}
      {[[0.34, 0.3, true], [0.68, 0.3, false]].map(([u, w, on], i) => {
        const p = R.P(Number(u), 0.06, Number(w));
        const k = R.s(Number(w));
        return (
          <g key={i}>
            <ellipse cx={p.x} cy={p.y + 16 * k} rx={58 * k} ry={16 * k} fill={on ? '#FFE9B0' : '#3A3446'} stroke="#1E1824" strokeWidth={3} />
            {on ? <Glow x={p.x} y={p.y + 30 * k} r={300 * k} o={0.42} /> : null}
          </g>
        );
      })}

      {/* door frame on the near-right: June's bedroom door frame edge (foreground hint) */}
      <rect x={R.P(0.02, 0, 0.98).x - 70} y={R.P(0.02, 0, 0.98).y} width={70} height={700} fill="#241E30" opacity={0.85} />

      <LightVeil id={id} lights={[ceilA, [HALL_DOOR.x0 + 60, 600, 220], [1330, 560, 120]]} o={veil} />
      <Dust t={t} seed={21} x0={720} y0={420} w={700} h={330} n={30} o={0.35} />
    </g>
  );
};

/** Keeps TypeScript happy about unused imports that are part of the kit surface. */
export const _kit = { stand, WallFrame };
