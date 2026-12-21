import React from 'react';
import { rnd } from '../anim';
import { makeRoom, Box } from '../room';
import { Glow, Cone, LightVeil, Dust } from '../light';
import { RoomShell, BackWindow, WallFrame, FloorShadow, WallLight, Pendant, pendantLight } from '../furnish';

// Evelyn's cozy living room on the cliff above Stormpoint, late-afternoon light: warm wood floor, a brick
// fireplace on the left with a low fire, a tall bookshelf on the right stacked with jars and balls of yarn,
// a braided round rug in the middle (where the yarn-ball games happen), an armchair, a side table with a
// tea set, a window onto the sea, and a pendant over the rug. Characters stand at stand(PARLOR, u, w).
export const PARLOR = makeRoom({ x: 960, y: 500 }, { x0: 460, x1: 1460, y0: 310, y1: 748 }, 3.4);

const WOOD = { wall: '#6E5648', side: '#5A463C', floor: '#7A5A44', ceiling: '#4A3A32', lines: '#3E3028' };
export const PARLOR_WINDOW = { x0: 700, x1: 980, y0: 350, y1: 580, sun: { x: 850, y: 570 } };
export const RUG = { u: 0.5, w: 0.55, r: 0.16 };
export const FIRE = { u: 0.14, w: 0.1 };

/** Hip point + scale for a standing character at floor point (u, w). */
export const standAt = (u: number, w: number, k = 0.62) => {
  const p = PARLOR.P(u, 1, w);
  return { x: p.x, y: p.y, scale: (k * 422 * PARLOR.s(w)) / 378 };
};
/** A point on the rug's surface. */
export const rugAt = (du: number, dw: number) => PARLOR.P(RUG.u + du, 0.98, RUG.w + dw);

const YarnBall: React.FC<{ x: number; y: number; r?: number; c?: string; t?: number; squash?: number }> = ({ x, y, r = 16, c = '#C96F4A', t = 0, squash = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${squash} ${2 - squash})`}>
    <ellipse cx={0} cy={r * 0.7} rx={r * 1.1} ry={r * 0.35} fill="#000" opacity={0.25} />
    <circle cx={0} cy={0} r={r} fill={c} stroke="#4A3228" strokeWidth={3} />
    {[0.4, 0.75, -0.3].map((a, i) => (
      <path key={i} d={`M ${-r * Math.cos(a)} ${-r * Math.sin(a) * 0.4} Q ${r * 0.2 * (i - 1)} ${r * 0.5} ${r * Math.cos(a)} ${r * Math.sin(a) * 0.6}`} fill="none" stroke="#00000022" strokeWidth={2.5} />
    ))}
    <path d={`M ${-r * 0.8} ${-r * 0.5} Q 0 ${-r * 1.05} ${r * 0.8} ${-r * 0.5}`} fill="none" stroke="#FFFFFF55" strokeWidth={3} />
    <path d={`M ${r * 0.5} ${r * 0.3} q ${r * 0.5} ${r * 0.2} ${r * 0.9} ${-r * 0.1}`} fill="none" stroke={c} strokeWidth={4} strokeLinecap="round" />
  </g>
);

export const Parlor: React.FC<{ t: number; id?: string; veil?: number; fire?: number }> = ({ t, id = 'par', veil = 0.45, fire = 1 }) => {
  const r = PARLOR;
  const { P, Q } = r;
  const rugC = P(RUG.u, 0.97, RUG.w);
  const rugS = r.s(RUG.w);
  const fireP = P(FIRE.u, 0.72, FIRE.w);
  return (
    <g>
      <RoomShell r={r} id={id} floor="boards" wall={WOOD.wall} side={WOOD.side} floorC={WOOD.floor} ceiling={WOOD.ceiling} lines={WOOD.lines} />
      {/* window onto the sea, afternoon */}
      <BackWindow r={r} id={`${id}w`} t={t} x0={PARLOR_WINDOW.x0} x1={PARLOR_WINDOW.x1} y0={PARLOR_WINDOW.y0} y1={PARLOR_WINDOW.y1} sun={PARLOR_WINDOW.sun} cols={2} />
      {/* curtains */}
      <polygon points={Q([[0.3, 0.11, 0.02], [0.315, 0.11, 0.02], [0.32, 0.92, 0.02], [0.305, 0.92, 0.02]])} fill="#E8C9A0" opacity={0.8} />
      <polygon points={Q([[0.415, 0.11, 0.02], [0.43, 0.11, 0.02], [0.425, 0.92, 0.02], [0.41, 0.92, 0.02]])} fill="#E8C9A0" opacity={0.8} />
      {/* fireplace, left */}
      <FloorShadow r={r} u={[0.02, 0.26]} w={[0, 0.16]} o={0.5} />
      <Box r={r} u={[0.02, 0.26]} v={[0.42, 1]} w={[0, 0.16]} front="#5A4A42" side="#463832" top="#6E5A50" />
      <polygon points={Q([[0.07, 0.5, 0.16], [0.21, 0.5, 0.16], [0.21, 0.72, 0.16], [0.07, 0.72, 0.16]])} fill="#241A16" />
      {/* the fire */}
      <g transform={`translate(${fireP.x} ${fireP.y}) scale(${r.s(FIRE.w)})`} opacity={fire}>
        {[0, 1, 2].map((i) => {
          const f = Math.sin(t / 9 + i * 2.1) * 6;
          return (
            <path key={i} d={`M ${-14 + i * 13} 0 Q ${-20 + i * 13 + f} ${-30 - i * 8} ${-8 + i * 13} ${-52 - i * 6} Q ${-2 + i * 13 - f} ${-30} ${4 + i * 13} 0 Z`} fill={i === 1 ? '#FFB03A' : '#E86A2A'} />
          );
        })}
        <ellipse cx={0} cy={-6} rx={34} ry={10} fill="#FFD98A" opacity={0.8} />
      </g>
      <polygon points={Q([[0.05, 0.47, 0.16], [0.23, 0.47, 0.16], [0.23, 0.49, 0.16], [0.05, 0.49, 0.16]])} fill="#8A7668" />
      {/* mantel: clock, photos, a small plant */}
      <rect x={P(0.09, 0.4, 0.16).x - 18} y={P(0.09, 0.4, 0.16).y - 30} width={36} height={30} rx={4} fill="#E8DCC8" stroke="#4A3A30" strokeWidth={3} />
      <rect x={P(0.17, 0.415, 0.16).x - 14} y={P(0.17, 0.415, 0.16).y - 24} width={28} height={24} fill="#BFD6E8" stroke="#4A3A30" strokeWidth={3} />
      {/* bookshelf right: jars, yarn balls, books */}
      <FloorShadow r={r} u={[0.78, 1]} w={[0, 0.14]} o={0.45} />
      <Box r={r} u={[0.8, 1]} v={[0.18, 1]} w={[0, 0.14]} front="#5A4636" side="#463528" top="#6E5846" />
      {[0.34, 0.56, 0.78].map((v, si) => {
        const a = P(0.815, v, 0.14);
        const b = P(0.995, v, 0.14);
        return (
          <g key={si}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#3A2C22" strokeWidth={6} />
            {Array.from({ length: 6 }).map((_, k) => {
              const u = 0.83 + k * 0.026 + rnd(si, k) * 0.008;
              const p = P(u, v - 0.09, 0.14);
              const s = r.s(0.14);
              if ((k + si) % 3 === 2) {
                return <circle key={k} cx={p.x} cy={p.y - 14 * s} r={15 * s} fill={['#C96F4A', '#5E8B6A', '#D9A441'][(k + si) % 3]} stroke="#4A3228" strokeWidth={3} />;
              }
              const h = (30 + rnd(si + 4, k) * 26) * s;
              return <rect key={k} x={p.x - 9 * s} y={p.y - h} width={18 * s} height={h} rx={3} fill={['#8A5A6A', '#4A6A8A', '#B98A4A', '#6A8A5A'][(k * 2 + si) % 4]} stroke="#3A2C22" strokeWidth={2} />;
            })}
          </g>
        );
      })}
      {/* armchair */}
      <FloorShadow r={r} u={[0.68, 0.78]} w={[0.3, 0.44]} o={0.45} />
      <Box r={r} u={[0.68, 0.78]} v={[0.5, 1]} w={[0.3, 0.44]} front="#7A4A3E" side="#5E382F" top="#8E584A" />
      <Box r={r} u={[0.66, 0.8]} v={[0.38, 0.55]} w={[0.28, 0.46]} front="#8E584A" side="#6E463C" top="#A06A58" />
      {/* side table + tea set */}
      <FloorShadow r={r} u={[0.56, 0.64]} w={[0.34, 0.44]} o={0.4} />
      <Box r={r} u={[0.56, 0.64]} v={[0.78, 1]} w={[0.34, 0.44]} front="#6E523E" side="#584230" top="#82643F" />
      {(() => {
        const tp = P(0.6, 0.76, 0.4);
        const s = r.s(0.4);
        return (
          <g transform={`translate(${tp.x} ${tp.y}) scale(${s})`}>
            <ellipse cx={0} cy={0} rx={46} ry={14} fill="#E8DCC8" stroke="#4A3A30" strokeWidth={3} />
            <ellipse cx={0} cy={-4} rx={34} ry={9} fill="#C9A06A" />
            <path d="M -16 -4 q 0 12 10 12 q 10 0 10 -12" fill="none" stroke="#E8DCC8" strokeWidth={5} />
            <circle cx={26} cy={-8} r={8} fill="#E8DCC8" stroke="#4A3A30" strokeWidth={3} />
            <path d="M 20 -16 q 6 -8 12 0" fill="none" stroke="#C9A06A" strokeWidth={3} opacity={0.8} />
          </g>
        );
      })()}
      {/* the braided rug */}
      <ellipse cx={rugC.x} cy={rugC.y} rx={150 * rugS} ry={64 * rugS} fill="#A8583E" />
      <ellipse cx={rugC.x} cy={rugC.y} rx={150 * rugS} ry={64 * rugS} fill="none" stroke="#C9A06A" strokeWidth={10 * rugS} strokeDasharray={`${26 * rugS} ${18 * rugS}`} />
      <ellipse cx={rugC.x} cy={rugC.y} rx={112 * rugS} ry={46 * rugS} fill="none" stroke="#7E8B6A" strokeWidth={6 * rugS} strokeDasharray={`${18 * rugS} ${14 * rugS}`} />
      {/* yarn balls scattered on the rug */}
      <YarnBall x={rugC.x - 60 * rugS} y={rugC.y + 8 * rugS} r={13 * rugS} c="#C96F4A" t={t} />
      <YarnBall x={rugC.x + 40 * rugS} y={rugC.y - 10 * rugS} r={15 * rugS} c="#5E8B6A" t={t + 3} squash={0.9 + 0.1 * Math.sin(t / 20)} />
      <YarnBall x={rugC.x + 10 * rugS} y={rugC.y + 26 * rugS} r={11 * rugS} c="#D9A441" t={t + 7} />
      {/* pendant over the rug */}
      <Pendant r={r} u={0.5} w={0.5} t={t} />
      <WallLight r={r} u={0.08} v={0.4} w={0.02} o={0.4} />
      <WallFrame x={560} y={430} w={100} h={80} art={1} />
      {/* floor plant near the window */}
      {(() => {
        const p = P(0.36, 1, 0.2);
        const s = r.s(0.2);
        return (
          <g transform={`translate(${p.x} ${p.y}) scale(${s})`}>
            <path d="M -22 0 L 22 0 L 16 -34 L -16 -34 Z" fill="#A85F4A" />
            {[-30, -10, 10, 30].map((a, i) => (
              <path key={i} d={`M 0 -34 Q ${a * 0.7} ${-70 - (i % 2) * 16} ${a} ${-96 - (i % 2) * 10}`} fill="none" stroke={i % 2 ? '#4E7350' : '#3F5E44'} strokeWidth={9} strokeLinecap="round" />
            ))}
          </g>
        );
      })()}
      {/* light: window sun + fire + pendant */}
      <LightVeil
        id={`${id}veil`}
        lights={[
          [(PARLOR_WINDOW.x0 + PARLOR_WINDOW.x1) / 2, (PARLOR_WINDOW.y0 + PARLOR_WINDOW.y1) / 2, 480],
          [pendantLight(r, 0.5, 0.5)[0], pendantLight(r, 0.5, 0.5)[1], 380],
          [fireP.x, fireP.y - 30, 300],
          [rugC.x, rugC.y - 60, 300],
        ]}
        o={veil}
      />
      <Glow x={(PARLOR_WINDOW.x0 + PARLOR_WINDOW.x1) / 2} y={(PARLOR_WINDOW.y0 + PARLOR_WINDOW.y1) / 2} r={360} o={0.35} />
      <Glow x={pendantLight(r, 0.5, 0.5)[0]} y={pendantLight(r, 0.5, 0.5)[1]} r={260} o={0.4} />
      <Glow x={fireP.x} y={fireP.y - 10} r={180} o={0.5 * fire} />
      <Dust t={t} seed={41} x0={PARLOR_WINDOW.x0} y0={PARLOR_WINDOW.y0} w={PARLOR_WINDOW.x1 - PARLOR_WINDOW.x0} h={360} n={18} o={0.35} />
      <Dust t={t} seed={43} x0={rugC.x - 160} y0={rugC.y - 120} w={320} h={160} n={10} o={0.25} />
    </g>
  );
};

export { YarnBall };
