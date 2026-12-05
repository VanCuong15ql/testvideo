import React from 'react';
import { S3, Box, makeRoom, pts } from '../room';
import { WallTexture, RoomCorners, LightVeil, Dust, Glow } from '../light';
import { FONT } from '../fonts';
import { Kid, KIDS, ClassTime, TIME, ClassPlant } from './classroom';

// Classroom B — a different room, not a recolor of `classroom.tsx`: warmer wood palette, tall windows on the
// RIGHT wall (sun pools from the right), a whiteboard instead of a chalkboard, lockers on the back wall, a
// bookshelf and the teacher's desk on the left wall, a reading rug, paper-lantern string lights.
// Back wall is the flat rect x 300-1500, y 120-720 (u across, v down at w = 0).
export const CL2 = makeRoom({ x: 960, y: 480 }, { x0: 300, x1: 1500, y0: 120, y1: 720 }, 3.0);

/** The Classroom-B palette: warmer, woodier than S3. */
const S4 = {
  ...S3,
  wall: '#4C4238',
  wallSide: '#3C342B',
  ceiling: '#26201B',
  floor: '#33261E',
  board: '#33524A',
  wood: '#6B4E36',
  woodLight: '#8A6A48',
  woodDark: '#4A3524',
  trim: '#2C241E',
  metal: '#6A6458',
};

/** Desks in perspective for the Classroom-B rows. */
const KidDesk2: React.FC<{ u: number; w: number }> = ({ u, w }) => {
  const leg = (uu: number, ww: number, k: number) => {
    const a = CL2.P(uu, 0.83, ww);
    const b = CL2.P(uu, 1, ww);
    return <path key={k} d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke={S4.metal} strokeWidth={5} />;
  };
  return (
    <g>
      {leg(u + 0.01, w + 0.005, 0)}
      {leg(u + 0.13, w + 0.005, 1)}
      {leg(u + 0.01, w + 0.045, 2)}
      {leg(u + 0.13, w + 0.045, 3)}
      <Box r={CL2} u={[u, u + 0.14]} v={[0.8, 0.83]} w={[w, w + 0.05]} front={S4.wood} top={S4.woodLight} side={S4.woodDark} rim />
    </g>
  );
};

/** `board` replaces the default whiteboard writing; the writing area is roughly x 600-1140, y 210-460.
 *  `time` reuses the shared TIME palette (dusk/morning/day/night). */
export const Classroom2: React.FC<{ t: number; board?: React.ReactNode; time?: ClassTime; id?: string }> = ({ t, board, time = 'morning', id = 'cl2' }) => {
  const TM = TIME[time];
  const r = CL2;
  const { P, Q } = r;

  // floorboards: lines running from the back wall toward the camera
  const boards: React.ReactNode[] = [];
  for (let i = 1; i < 9; i++) {
    const u = i / 9;
    const a = P(u, 1, 0);
    const b = P(u, 1, 1);
    boards.push(<path key={`fb${i}`} d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#241A14" strokeWidth={3} opacity={0.5} />);
  }
  for (let j = 1; j < 4; j++) {
    const w = j / 4;
    const a = P(0, 1, w);
    const b = P(1, 1, w);
    boards.push(<path key={`fw${j}`} d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#241A14" strokeWidth={2.5} opacity={0.35} />);
  }

  // right-wall windows (u = 1 plane): two tall windows, sun pools onto the floor from the right
  const wins: [number, number, number, number][] = [
    [0.14, 0.36, 0.16, 0.52],
    [0.44, 0.66, 0.58, 0.94],
  ];
  const clock = { x: 400, y: 240 };
  const rows = [
    { w: 0.38, us: [0.34, 0.58] },
    { w: 0.56, us: [0.14, 0.38] },
  ];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}winsky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={TM.sky[0]} />
          <stop offset="70%" stopColor={TM.sky[1]} />
          <stop offset="100%" stopColor={TM.sky[2]} />
        </linearGradient>
      </defs>
      {/* ceiling + floor */}
      <polygon points={Q([[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]])} fill={S4.ceiling} />
      {[
        [0.3, 0.45, 0.25, 0.33],
        [0.55, 0.7, 0.25, 0.33],
        [0.3, 0.45, 0.55, 0.63],
        [0.55, 0.7, 0.55, 0.63],
      ].map(([u0, u1, w0, w1], i) => (
        <g key={`cl${i}`}>
          <polygon points={Q([[u0, 0, w0], [u1, 0, w0], [u1, 0, w1], [u0, 0, w1]])} fill={TM.panel} />
          {TM.panelGlow > 0 ? <polygon points={Q([[u0, 0, w0], [u1, 0, w0], [u1, 0, w1], [u0, 0, w1]])} fill="#FFF6D8" opacity={TM.panelGlow} style={{ mixBlendMode: 'screen' }} /> : null}
        </g>
      ))}
      <polygon points={Q([[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]])} fill={S4.floor} />
      {boards}
      {/* side walls */}
      <polygon points={Q([[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]])} fill={S4.wallSide} />
      <polygon points={Q([[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]])} fill="#2E2822" />
      <rect x={300} y={120} width={1200} height={600} fill={S4.wall} />
      <WallTexture rect={[300, 120, 1200, 600]} />
      <WallTexture points={Q([[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]])} />
      <WallTexture points={Q([[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]])} />
      <RoomCorners x0={300} x1={1500} y0={120} y1={720} />
      <rect x={300} y={704} width={1200} height={16} fill={S4.trim} />
      {/* windows on the RIGHT wall + sun pools on the floor */}
      {wins.map(([w0, w1, v0, v1], i) => (
        <g key={`wn${i}`}>
          <polygon points={Q([[1, v0, w0], [1, v0, w1], [1, v1, w1], [1, v1, w0]])} fill={`url(#${id}winsky)`} />
          <polygon points={Q([[1, v0, w0], [1, v0, w1], [1, v1, w1], [1, v1, w0]])} fill="none" stroke="#1E1824" strokeWidth={10} />
          <path d={`M ${P(1, (v0 + v1) / 2, w0).x} ${P(1, (v0 + v1) / 2, w0).y} L ${P(1, (v0 + v1) / 2, w1).x} ${P(1, (v0 + v1) / 2, w1).y}`} stroke="#1E1824" strokeWidth={7} />
          <path d={`M ${P(1, v0, (w0 + w1) / 2).x} ${P(1, v0, (w0 + w1) / 2).y} L ${P(1, v1, (w0 + w1) / 2).x} ${P(1, v1, (w0 + w1) / 2).y}`} stroke="#1E1824" strokeWidth={7} />
          {/* sun pool spilling from the window onto the floor */}
          <polygon points={Q([[1, v1, w0], [1, v1, w1], [0.55, 1, w1 + 0.15], [0.55, 1, w0 + 0.15]])} fill={TM.pool} opacity={TM.poolO[0]} style={{ mixBlendMode: 'screen' }} />
          <polygon points={Q([[0.7, 1, w0 + 0.1], [0.95, 1, w0 + 0.16], [0.95, 1, w1 + 0.16], [0.7, 1, w1 + 0.1]])} fill={TM.pool} opacity={TM.poolO[1]} style={{ mixBlendMode: 'screen' }} />
        </g>
      ))}
      {/* the whiteboard: bright board, marker tray, a duster */}
      <rect x={540} y={160} width={640} height={330} rx={10} fill="#2E3A3C" />
      <rect x={556} y={176} width={608} height={298} rx={4} fill="#DCE6E4" />
      <g opacity={0.5}>
        {board ?? (
          <g fill="#4A5A66" fontFamily={FONT.hand}>
            <text x={620} y={280} fontSize={54}>Tiếng Việt</text>
            <text x={620} y={360} fontSize={40} opacity={0.8}>a b c d e</text>
            <path d="M 620 400 L 760 400 M 700 380 L 700 420" stroke="#4A5A66" strokeWidth={5} strokeLinecap="round" />
            <circle cx={1050} cy={250} r={46} fill="none" stroke="#4A5A66" strokeWidth={5} />
            <path d="M 1050 228 L 1050 250 L 1066 260" stroke="#4A5A66" strokeWidth={5} strokeLinecap="round" fill="none" />
          </g>
        )}
      </g>
      <rect x={540} y={486} width={640} height={12} fill="#223033" />
      <rect x={600} y={478} width={70} height={10} rx={3} fill="#3E6A8A" />
      <rect x={690} y={480} width={26} height={7} rx={3} fill="#E9C46A" />
      <rect x={726} y={480} width={18} height={7} rx={3} fill="#C0392B" />
      {/* lockers on the back wall, right of the board */}
      {[0, 1, 2].map((i) =>
        [0, 1, 2, 3].map((j) => {
          const x0 = 1240 + i * 74;
          const y0 = 260 + j * 96;
          const c = ['#B0463A', '#3E6A8A', '#6A8A4A', '#8A5A9A', '#B08A3A', '#4A8A8A', '#A05A7A', '#7A8A4A', '#5A6A9A', '#A0703A', '#6A9A6A', '#8A4A5A'][(i * 4 + j) % 12];
          return (
            <g key={`lk${i}${j}`}>
              <rect x={x0} y={y0} width={64} height={88} fill="#3A322C" />
              <rect x={x0 + 5} y={y0 + 5} width={54} height={78} fill={c} />
              <rect x={x0 + 22} y={y0 + 40} width={20} height={6} rx={3} fill="#2A241E" />
              <rect x={x0 + 8} y={y0 + 10} width={48} height={10} fill="#000" opacity={0.12} />
            </g>
          );
        }),
      )}
      {/* the clock */}
      <circle cx={clock.x} cy={clock.y} r={54} fill="#EFE2CC" />
      <circle cx={clock.x} cy={clock.y} r={54} fill="none" stroke="#1E1824" strokeWidth={8} />
      <path d={`M ${clock.x} ${clock.y} L ${clock.x} ${clock.y - 36} M ${clock.x} ${clock.y} L ${clock.x + 25} ${clock.y + 9}`} stroke="#1E1824" strokeWidth={6} strokeLinecap="round" />
      {/* world map + alphabet strip posters on the left of the back wall */}
      <g transform="rotate(-2 430 380)">
        <rect x={360} y={300} width={140} height={160} fill="#F4EEE0" stroke="#1E1824" strokeWidth={4} />
        <ellipse cx={430} cy={370} rx={52} ry={30} fill="#9FC0D6" />
        <path d="M 392 356 q 20 -14 38 -4 q 22 -8 34 8 q -14 16 -34 12 q -24 6 -38 -6 Z" fill="#B0D49A" />
        <path d="M 400 420 q 26 -10 60 0" stroke="#6A8A9A" strokeWidth={3} fill="none" />
      </g>
      <g transform="rotate(1.5 440 250)">
        <rect x={356} y={196} width={170} height={64} fill="#9FC0D6" stroke="#1E1824" strokeWidth={4} />
        {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].map((ch, i) => (
          <text key={ch} x={372 + i * 16.5} y={240} textAnchor="middle" fontFamily={FONT.hand} fontSize={36} fill={i % 3 === 0 ? '#B0463A' : '#1E1824'}>{ch}</text>
        ))}
      </g>
      {/* bookshelf on the left wall: top board, two sides, three shelf slabs, books standing on each */}
      <g>
        <Box r={r} u={[0, 0.05]} v={[0.26, 0.3]} w={[0.48, 0.88]} front={S4.woodLight} top={S4.wood} side={S4.woodDark} />
        <Box r={r} u={[0, 0.05]} v={[0.26, 0.86]} w={[0.48, 0.52]} front={S4.wood} top={S4.woodLight} side={S4.woodDark} />
        <Box r={r} u={[0, 0.05]} v={[0.26, 0.86]} w={[0.84, 0.88]} front={S4.wood} top={S4.woodLight} side={S4.woodDark} />
        {[0, 1, 2].map((shelf) => (
          <Box key={`sh${shelf}`} r={r} u={[0, 0.05]} v={[0.46 + shelf * 0.14, 0.48 + shelf * 0.14]} w={[0.48, 0.88]} front={S4.woodLight} top={S4.wood} side={S4.woodDark} />
        ))}
        {/* book spines on each shelf */}
        {[0, 1, 2].map((shelf) =>
          [0, 1, 2, 3, 4, 5].map((b) => {
            const w0 = 0.5 + b * 0.062;
            const w1 = w0 + 0.05;
            const vTop = 0.46 + shelf * 0.14 - 0.125;
            const vBot = 0.46 + shelf * 0.14;
            const c = ['#B0463A', '#3E6A8A', '#6A8A4A', '#8A5A9A', '#B08A3A', '#4A8A8A'][(b + shelf * 2) % 6];
            return <polygon key={`bk${shelf}${b}`} points={Q([[0.01, vTop, w0], [0.01, vTop, w1], [0.01, vBot, w1], [0.01, vBot, w0]])} fill={c} />;
          }),
        )}
      </g>
      {/* teacher's desk on the left wall, with books and an apple */}
      <Box r={r} u={[0, 0.2]} v={[0.74, 1]} w={[0.14, 0.4]} front={S4.wood} top={S4.woodLight} side={S4.woodDark} rim />
      {(() => {
        const tp = P(0.02, 0.74, 0.3);
        const tp2 = P(0.14, 0.74, 0.3);
        return (
          <g>
            <rect x={tp.x - 16} y={tp.y - 18} width={56} height={11} fill="#4A5A7A" />
            <rect x={tp.x - 10} y={tp.y - 29} width={48} height={11} fill="#8A4A4A" />
            <circle cx={tp.x + 66} cy={tp.y - 11} r={11} fill="#C0392B" />
            <rect x={tp2.x - 14} y={tp2.y - 46} width={60} height={46} rx={4} fill="#3E6A8A" />
            <rect x={tp2.x - 14} y={tp2.y - 46} width={60} height={12} rx={4} fill="#2E4E6A" />
          </g>
        );
      })()}
      {/* paper-lantern string lights along the top of the back wall */}
      <path d="M 310 128 Q 900 178 1490 128" fill="none" stroke="#2A2018" strokeWidth={4} />
      {[0.07, 0.19, 0.31, 0.43, 0.55, 0.67, 0.79, 0.91].map((bt, i) => {
        const u = 1 - bt;
        const fx = u * u * 310 + 2 * u * bt * 900 + bt * bt * 1490;
        const fy = u * u * 128 + 2 * u * bt * 178 + bt * bt * 128;
        const cols = ['#FFD9A0', '#FFB0B0', '#B0D8FF', '#C0F0C0', '#E8C0F0', '#FFD9A0', '#B0D8FF', '#FFB0B0'];
        return (
          <g key={`ln${i}`}>
            <line x1={fx} y1={fy} x2={fx} y2={fy + 10} stroke="#2A2018" strokeWidth={3} />
            <ellipse cx={fx} cy={fy + 26} rx={13} ry={16} fill={cols[i]} />
            <ellipse cx={fx} cy={fy + 26} rx={13} ry={16} fill="none" stroke="#2A2018" strokeWidth={2} opacity={0.4} />
            <Glow x={fx} y={fy + 26} r={30} o={0.35} />
          </g>
        );
      })}
      {/* reading rug on the floor */}
      <polygon points={Q([[0.3, 1, 0.62], [0.62, 1, 0.62], [0.68, 1, 0.92], [0.26, 1, 0.92]])} fill="#7A4A3A" />
      <polygon points={Q([[0.32, 1, 0.65], [0.6, 1, 0.65], [0.65, 1, 0.89], [0.28, 1, 0.89]])} fill="#8A5A48" />
      <polygon points={Q([[0.4, 1, 0.7], [0.52, 1, 0.7], [0.54, 1, 0.84], [0.38, 1, 0.84]])} fill="#9A6A52" />
      {/* floor plants */}
      <ClassPlant x={330} y={650} s={1.05} />
      <ClassPlant x={1300} y={660} s={0.9} c="#7A9A5A" />
      <LightVeil id={`${id}veil`} lights={[[P(1, 0.3, 0.3).x, P(1, 0.3, 0.3).y, 800], [760, 300, 520], [420, 420, 380]]} o={0.42} />
      <Dust t={t} seed={33} x0={300} y0={300} w={1000} h={560} n={50} o={0.5} />
      {/* the rows of desks and the class */}
      {rows.map((row, ri) =>
        row.us.map((u, ui) => {
          const seat = P(u + 0.07, 1, row.w + 0.1);
          const k = r.s(row.w + 0.1) / r.s(0.55);
          return (
            <g key={`row${ri}-${ui}`}>
              <polygon points={Q([[u - 0.01, 1, row.w - 0.01], [u + 0.15, 1, row.w - 0.01], [u + 0.15, 1, row.w + 0.07], [u - 0.01, 1, row.w + 0.07]])} fill="#000" opacity={0.25} />
              <KidDesk2 u={u} w={row.w} />
              {(() => {
                const bp = P(u + 0.16, 1, row.w + 0.08);
                const k = r.s(row.w + 0.08) / r.s(0.55);
                const c = ['#B0463A', '#3E6A8A', '#6A8A4A', '#8A5A9A'][(ri * 2 + ui) % 4];
                return <path d={`M ${bp.x - 22 * k} ${bp.y} L ${bp.x - 24 * k} ${bp.y - 50 * k} Q ${bp.x} ${bp.y - 66 * k} ${bp.x + 24 * k} ${bp.y - 50 * k} L ${bp.x + 22 * k} ${bp.y} Z`} fill={c} />;
              })()}
              <Kid x={seat.x} y={seat.y - 70 * k} s={0.55 * k} look={KIDS[(ri * 2 + ui) % KIDS.length]} t={t} />
            </g>
          );
        }),
      )}
    </g>
  );
};

/** The hero's own desk in Classroom B, toward the room's vanishing point. */
export const SchoolDesk2: React.FC<{ x: number }> = ({ x }) => {
  const vp = CL2.vp;
  const k = 0.9;
  const bk = (px: number, py: number) => ({ x: vp.x + (px - vp.x) * k, y: vp.y + (py - vp.y) * k });
  const y = 750;
  const a = bk(x - 180, y);
  const b = bk(x + 180, y);
  return (
    <g>
      <polygon points={pts([{ x: x - 180, y }, { x: x + 180, y }, b, a])} fill={S4.wood} />
      <rect x={x - 180} y={y} width={360} height={18} fill={S4.woodLight} />
      <rect x={x - 180} y={y} width={360} height={2.5} fill={S4.warm} opacity={0.6} />
      <rect x={x - 168} y={y + 18} width={336} height={70} fill={S4.woodDark} />
      <path d={`M ${x - 160} ${y + 88} L ${x - 166} ${y + 240} M ${x + 160} ${y + 88} L ${x + 166} ${y + 240}`} stroke={S4.metal} strokeWidth={10} />
      <rect x={x - 120} y={y - 10} width={110} height={10} fill="#F4EEE0" transform={`rotate(-3 ${x - 60} ${y - 5})`} />
      <path d={`M ${x + 40} ${y - 6} L ${x + 120} ${y - 14}`} stroke="#E9C46A" strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};
