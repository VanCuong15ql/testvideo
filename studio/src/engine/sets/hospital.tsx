import React from 'react';
import { rnd } from '../anim';
import { makeRoom, Box } from '../room';
import { Glow, LightVeil, Dust } from '../light';
import { RoomShell, BackWindow, WallFrame, FloorShadow, WallLight } from '../furnish';

// The delivery room on a coastal hospital's morning wing: pale sea-glass walls, a wooden crib in the
// back left corner, the mother's bed on the right under a pale sun, a round wall clock (the story's
// stopwatch), a mobile of felt stars over the crib, a laundry basket and a privacy screen by the door.
// Characters: Evelyn stands at the crib (u ~0.32, w ~0.2); the mother sits up in bed (hospBedSit).
export const HOSPITAL = makeRoom({ x: 960, y: 500 }, { x0: 470, x1: 1450, y0: 315, y1: 745 }, 3.4);

const PAL = { wall: '#7E97A6', side: '#6B8492', floor: '#8A6F55', ceiling: '#DCE8EA', lines: '#5E7684' };
const CRIB = { u0: 0.1, u1: 0.46, top: 0.8, w1: 0.42 };
export const HOSP_WINDOW = { x0: 880, x1: 1180, y0: 360, y1: 590, sun: { x: 1090, y: 585 } };
export const CLOCK = { x: 700, y: 400, r: 46 };
export const CRIB_POS = { u: 0.3, w: 0.16 };

/** Hip point + scale for someone standing at the crib's side. */
export const cribSide = (u = 0.32, w = 0.14) => {
  const p = HOSPITAL.P(u, 1, w);
  return { x: p.x, y: p.y, scale: 0.95 * HOSPITAL.s(w) };
};
/** Hip point + scale for the mother sitting up in bed. */
export const hospBedSit = (u = 0.72, w = 0.08) => {
  const p = HOSPITAL.P(u, 0.8, w);
  return { x: p.x, y: p.y, scale: (0.62 * 422 * HOSPITAL.s(w)) / 378 };
};
/** Top surface of the crib mattress at (u, w). */
export const cribTop = (u: number, w: number) => HOSPITAL.P(u, CRIB.top, w);

const Stars: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => (
  <g>
    {[0, 1, 2, 3].map((i) => {
      const a = t / 40 + (i * Math.PI) / 2;
      return (
        <g key={i} transform={`translate(${x + Math.cos(a) * 26} ${y + Math.sin(a * 0.7) * 10})`}>
          <path d="M 0 -9 L 2.6 -2.6 L 9 0 L 2.6 2.6 L 0 9 L -2.6 2.6 L -9 0 L -2.6 -2.6 Z" fill={['#F2B33D', '#7FB6A4', '#E8A0A8', '#8FA8C8'][i]} stroke="#3A3444" strokeWidth={2} />
        </g>
      );
    })}
  </g>
);

export const HospitalRoom: React.FC<{ t: number; id?: string; veil?: number }> = ({ t, id = 'hosp', veil = 0.4 }) => {
  const r = HOSPITAL;
  const { P, Q } = r;
  return (
    <g>
      <RoomShell r={r} id={id} wall={PAL.wall} side={PAL.side} floorC={PAL.floor} ceiling={PAL.ceiling} lines={PAL.lines} />
      {/* the window: morning sun over the sea */}
      <BackWindow r={r} id={`${id}w`} t={t} x0={HOSP_WINDOW.x0} x1={HOSP_WINDOW.x1} y0={HOSP_WINDOW.y0} y1={HOSP_WINDOW.y1} sun={HOSP_WINDOW.sun} cols={3} />
      {/* pale curtains */}
      <polygon points={Q([[0.36, 0.12, 0.02], [0.375, 0.12, 0.02], [0.38, 0.95, 0.02], [0.365, 0.95, 0.02]])} fill="#E8F0F2" opacity={0.85} />
      <polygon points={Q([[0.605, 0.12, 0.02], [0.62, 0.12, 0.02], [0.615, 0.95, 0.02], [0.6, 0.95, 0.02]])} fill="#E8F0F2" opacity={0.85} />
      {/* the round wall clock — the story's stopwatch */}
      <g>
        <circle cx={CLOCK.x} cy={CLOCK.y} r={CLOCK.r} fill="#F4EFE2" stroke="#4A5A64" strokeWidth={6} />
        <circle cx={CLOCK.x} cy={CLOCK.y} r={CLOCK.r - 9} fill="none" stroke="#C9BFA8" strokeWidth={2} />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={CLOCK.x + Math.cos(a) * (CLOCK.r - 13)} y1={CLOCK.y + Math.sin(a) * (CLOCK.r - 13)} x2={CLOCK.x + Math.cos(a) * (CLOCK.r - 5)} y2={CLOCK.y + Math.sin(a) * (CLOCK.r - 5)} stroke="#4A5A64" strokeWidth={i % 3 === 0 ? 4 : 2} />;
        })}
        <line x1={CLOCK.x} y1={CLOCK.y} x2={CLOCK.x + 14} y2={CLOCK.y - 20} stroke="#2E3A44" strokeWidth={4} strokeLinecap="round" />
        <line x1={CLOCK.x} y1={CLOCK.y} x2={CLOCK.x + 26} y2={CLOCK.y - 6} stroke="#2E3A44" strokeWidth={3} strokeLinecap="round" />
      </g>
      {/* wall frames: a pastel seascape and a newborn photo */}
      <WallFrame x={520} y={430} w={120} h={92} art={0} />
      <g>
        <rect x={1210} y={400} width={86} height={104} fill="#F4EFE2" stroke="#6B7E88" strokeWidth={5} />
        <rect x={1222} y={412} width={62} height={62} fill="#CFE0E6" />
        <ellipse cx={1253} cy={452} rx={16} ry={20} fill="#F6EFE3" />
        <circle cx={1253} cy={444} r={10} fill="#F6EFE3" />
      </g>
      {/* the wooden crib */}
      <FloorShadow r={r} u={[CRIB.u0, CRIB.u1]} w={[0, CRIB.w1]} o={0.4} />
      <Box r={r} u={[CRIB.u0, CRIB.u1]} v={[CRIB.top, 1]} w={[0, 0.06]} front="#8A6B4E" side="#6E5440" top="#A5855F" />
      <Box r={r} u={[CRIB.u0, CRIB.u1]} v={[0.94, 1]} w={[0.06, CRIB.w1]} front="#7A5C42" side="#5E4634" top="#8A6B4E" />
      {/* crib bars along the front */}
      {Array.from({ length: 9 }).map((_, i) => {
        const u = CRIB.u0 + 0.012 + (i * (CRIB.u1 - CRIB.u0 - 0.024)) / 8;
        const a = P(u, 0.78, CRIB.w1 + 0.005);
        const b = P(u, 0.99, CRIB.w1 + 0.005);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#A5855F" strokeWidth={7} strokeLinecap="round" />;
      })}
      {/* mattress + sheet */}
      <polygon points={Q([[CRIB.u0 + 0.012, CRIB.top - 0.005, 0.05], [CRIB.u1 - 0.012, CRIB.top - 0.005, 0.05], [CRIB.u1 - 0.012, CRIB.top - 0.005, CRIB.w1 - 0.01], [CRIB.u0 + 0.012, CRIB.top - 0.005, CRIB.w1 - 0.01]])} fill="#EDE6D6" />
      {/* the mobile of felt stars over the crib */}
      <line x1={P(CRIB.u0 + 0.02, 0, 0.02).x} y1={P(CRIB.u0 + 0.02, 0, 0.02).y} x2={P(CRIB.u0 + 0.02, 0.14, 0.02).x} y2={P(CRIB.u0 + 0.02, 0.14, 0.02).y} stroke="#4A5A64" strokeWidth={3} />
      <Stars t={t} x={P(CRIB.u0 + 0.02, 0.16, 0.02).x} y={P(CRIB.u0 + 0.02, 0.16, 0.02).y} />
      {/* the mother's bed, right side */}
      <FloorShadow r={r} u={[0.62, 0.95]} w={[0, 0.4]} o={0.4} />
      <Box r={r} u={[0.62, 0.95]} v={[0.5, 1]} w={[0, 0.05]} front="#7E94A0" side="#667E8A" top="#93A8B2" />
      <Box r={r} u={[0.62, 0.95]} v={[0.86, 1]} w={[0.05, 0.4]} front="#6E8490" side="#566E7A" top="#8298A4" />
      <Box r={r} u={[0.625, 0.945]} v={[0.8, 0.86]} w={[0.05, 0.39]} front="#F2EDE0" side="#D8D2C2" top="#FBF7EC" />
      {[0.16, 0.32].map((u, i) => {
        const a = P(u - 0.07, 0.8, 0.07);
        const b = P(u + 0.07, 0.8, 0.07);
        return <path key={i} d={`M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${a.y - 30} ${b.x} ${b.y} Q ${(a.x + b.x) / 2} ${a.y + 10} ${a.x} ${a.y} Z`} fill={i ? '#E9E2D2' : '#DCD4C4'} />;
      })}
      {/* IV stand and a chart clipboard by the bed */}
      {(() => {
        const p = P(0.985, 1, 0.3);
        return (
          <g>
            <line x1={p.x} y1={p.y} x2={p.x} y2={p.y - 210 * r.s(0.3)} stroke="#8A94A0" strokeWidth={6} strokeLinecap="round" />
            <line x1={p.x - 40 * r.s(0.3)} y1={p.y} x2={p.x + 40 * r.s(0.3)} y2={p.y} stroke="#8A94A0" strokeWidth={6} strokeLinecap="round" />
            <path d={`M ${p.x + 8 * r.s(0.3)} ${p.y - 200 * r.s(0.3)} q 30 6 26 40 l -10 0 q 2 -26 -16 -30 Z`} fill="#C9DCE8" opacity={0.8} />
          </g>
        );
      })()}
      {/* laundry basket + privacy screen near the door (right wall) */}
      {(() => {
        const b = P(0.99, 1, 0.5);
        const s = r.s(0.5);
        return (
          <g>
            <ellipse cx={b.x} cy={b.y} rx={52 * s} ry={12 * s} fill="#000" opacity={0.3} />
            <path d={`M ${b.x - 48 * s} ${b.y} L ${b.x - 40 * s} ${b.y - 70 * s} L ${b.x + 40 * s} ${b.y - 70 * s} L ${b.x + 48 * s} ${b.y} Z`} fill="#B98A5A" />
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={b.x - 44 * s + i * 26 * s} y1={b.y - 4} x2={b.x - 36 * s + i * 24 * s} y2={b.y - 66 * s} stroke="#8A6540" strokeWidth={3} />
            ))}
          </g>
        );
      })()}
      {/* wall light over the mother's side */}
      <WallLight r={r} u={0.7} v={0.3} w={0.02} o={0.5} />
      {/* light: morning sun through the window + the wall light */}
      <LightVeil
        id={`${id}veil`}
        lights={[
          [(HOSP_WINDOW.x0 + HOSP_WINDOW.x1) / 2, (HOSP_WINDOW.y0 + HOSP_WINDOW.y1) / 2, 520],
          [CLOCK.x, CLOCK.y, 180],
          [P(0.7, 0.32, 0.02).x, P(0.7, 0.32, 0.02).y, 260],
          [P(CRIB.u0 + 0.05, CRIB.top, 0.2).x, P(CRIB.u0 + 0.05, CRIB.top, 0.2).y, 300],
        ]}
        o={veil}
      />
      <Glow x={(HOSP_WINDOW.x0 + HOSP_WINDOW.x1) / 2} y={(HOSP_WINDOW.y0 + HOSP_WINDOW.y1) / 2} r={380} o={0.4} />
      <Glow x={P(0.7, 0.32, 0.02).x} y={P(0.7, 0.32, 0.02).y - 20} r={200} o={0.4} />
      <Dust t={t} seed={31} x0={HOSP_WINDOW.x0} y0={HOSP_WINDOW.y0} w={HOSP_WINDOW.x1 - HOSP_WINDOW.x0} h={400} n={20} o={0.4} />
    </g>
  );
};
