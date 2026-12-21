import React from 'react';
import { rnd } from '../anim';
import { Glow, LightVeil, Dust } from '../light';

// The garden on the cliff above Stormpoint harbor, late morning: a stone well with an iron pulley and a
// wooden bucket at center-right, a weathered fence along the back, the sea and a lighthouse on the point
// beyond, grass and wildflowers in the foreground. The cottage's kitchen window sits at the far left —
// Evelyn leans out of it. Characters walk the grass band (feet ~y 980-1040).
// Coverage: the full overscan rect [-400,-400]..[2400,1500].

export const GARDEN = {
  well: { x: 1330, y: 700 },
  window: { x: 240, y: 560, w: 220, h: 200 },
  groundY: 1000,
};

const SKY = ['#9FD0E8', '#C8E4EE', '#EAF3EC'];
const GRASS = ['#6E9A58', '#5C8A4C', '#7FA868'];

/** Flat outdoor scene; `t` drives grass sway, sea shimmer and cloud drift. */
export const GardenWell: React.FC<{ t: number; id?: string; bucketY?: number; bucketRot?: number }> = ({ t, id = 'gw', bucketY = 0, bucketRot = 0 }) => {
  const clouds = [0, 1, 2].map((i) => ({ x: 300 + i * 620 + Math.sin(t / 300 + i * 2) * 30, y: 120 + i * 60, s: 0.8 + i * 0.25 }));
  const stars = Array.from({ length: 14 }).map((_, i) => ({ x: rnd(21, i) * 2200 - 200, y: 40 + rnd(22, i) * 260 }));
  void stars;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SKY[0]} />
          <stop offset="0.55" stopColor={SKY[1]} />
          <stop offset="1" stopColor={SKY[2]} />
        </linearGradient>
        <linearGradient id={`${id}sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3E7E96" />
          <stop offset="1" stopColor="#2E6478" />
        </linearGradient>
      </defs>
      {/* sky */}
      <rect x={-400} y={-400} width={2800} height={1600} fill={`url(#${id}sky)`} />
      {/* sun + glow */}
      <circle cx={350} cy={210} r={90} fill="#FFF3D0" opacity={0.9} />
      <circle cx={350} cy={210} r={170} fill="#FFF3D0" opacity={0.25} />
      {clouds.map((c, i) => (
        <g key={i} transform={`translate(${c.x} ${c.y}) scale(${c.s})`} opacity={0.9}>
          <ellipse cx={0} cy={0} rx={90} ry={26} fill="#FFFFFF" />
          <ellipse cx={-40} cy={-14} rx={50} ry={20} fill="#FFFFFF" />
          <ellipse cx={45} cy={-10} rx={55} ry={22} fill="#FFFFFF" />
        </g>
      ))}
      {/* distant headland + lighthouse on the point */}
      <path d="M -400 620 Q 200 540 700 590 T 1500 570 T 2400 600 L 2400 900 L -400 900 Z" fill="#5E7E88" opacity={0.7} />
      <g transform="translate(1780 430)">
        <path d="M -60 0 L 60 0 L 40 -190 L -40 -190 Z" fill="#E8E2D4" stroke="#7E8894" strokeWidth={4} />
        <rect x={-46} y={-150} width={92} height={26} fill="#C96F4A" />
        <rect x={-46} y={-96} width={92} height={26} fill="#C96F4A" />
        <rect x={-24} y={-230} width={48} height={42} fill="#2E3440" />
        <rect x={-18} y={-224} width={36} height={30} fill="#FFD98A" />
        <path d="M -30 -230 L 0 -268 L 30 -230 Z" fill="#C96F4A" />
        <Glow x={0} y={-209} r={120} o={0.5} />
      </g>
      {/* the sea */}
      <rect x={-400} y={560} width={2800} height={340} fill={`url(#${id}sea)`} />
      {Array.from({ length: 22 }).map((_, i) => {
        const y = 590 + rnd(23, i) * 280;
        const x = -300 + rnd(24, i) * 2400;
        const w = 30 + rnd(25, i) * 90;
        return <line key={i} x1={x + Math.sin(t / 40 + i) * 8} y1={y} x2={x + w} y2={y} stroke="#BFE0EA" strokeWidth={2.5} opacity={0.4 + rnd(26, i) * 0.3} />;
      })}
      {/* headland under the garden */}
      <path d="M -400 780 Q 300 700 900 760 T 1900 740 T 2400 780 L 2400 1200 L -400 1200 Z" fill="#4E7A4E" />
      {/* the cottage wall + kitchen window at far left (Evelyn leans out) */}
      <g>
        <rect x={-60} y={430} width={560} height={620} fill="#8A6B52" />
        <rect x={-60} y={430} width={560} height={40} fill="#74573F" />
        {/* roof edge */}
        <path d="M -90 430 L 500 300 L 1090 430 Z" fill="#5E4634" />
        <rect x={GARDEN.window.x} y={GARDEN.window.y} width={GARDEN.window.w} height={GARDEN.window.h} fill="#2E3440" stroke="#5E4634" strokeWidth={12} />
        <rect x={GARDEN.window.x + 16} y={GARDEN.window.y + 16} width={GARDEN.window.w - 32} height={GARDEN.window.h - 32} fill="#CFE4EE" />
        {/* curtain halves */}
        <rect x={GARDEN.window.x + 16} y={GARDEN.window.y + 16} width={30} height={GARDEN.window.h - 32} fill="#E8DCC8" opacity={0.9} />
        <rect x={GARDEN.window.x + GARDEN.window.w - 46} y={GARDEN.window.y + 16} width={30} height={GARDEN.window.h - 32} fill="#E8DCC8" opacity={0.9} />
        <line x1={GARDEN.window.x + GARDEN.window.w / 2} y1={GARDEN.window.y + 16} x2={GARDEN.window.x + GARDEN.window.w / 2} y2={GARDEN.window.y + GARDEN.window.h - 16} stroke="#5E4634" strokeWidth={8} />
        {/* sill */}
        <rect x={GARDEN.window.x - 14} y={GARDEN.window.y + GARDEN.window.h} width={GARDEN.window.w + 28} height={18} fill="#A5855F" />
      </g>
      {/* weathered fence along the back of the garden */}
      <g>
        {Array.from({ length: 12 }).map((_, i) => {
          const x = 560 + i * 160;
          const h = 120 + rnd(27, i) * 30;
          return (
            <g key={i}>
              <rect x={x} y={830 - h} width={18} height={h} fill="#8A7358" />
              <rect x={x - 8} y={830 - h} width={34} height={10} fill="#74593F" />
            </g>
          );
        })}
        <rect x={560} y={800} width={1780} height={12} fill="#74593F" />
        <rect x={560} y={852} width={1780} height={12} fill="#74593F" />
      </g>
      {/* grass field */}
      <rect x={-400} y={860} width={2800} height={640} fill={GRASS[0]} />
      {Array.from({ length: 60 }).map((_, i) => {
        const x = -300 + rnd(28, i) * 2500;
        const y = 900 + rnd(29, i) * 560;
        const h = 14 + rnd(30, i) * 26;
        return <path key={i} d={`M ${x} ${y} q ${Math.sin(t / 50 + i) * 3} ${-h} ${4 + rnd(31, i) * 8} ${-h}`} stroke={i % 3 ? GRASS[1] : GRASS[2]} strokeWidth={4} fill="none" strokeLinecap="round" />;
      })}
      {/* wildflowers */}
      {Array.from({ length: 26 }).map((_, i) => {
        const x = 620 + rnd(32, i) * 1500;
        const y = 940 + rnd(33, i) * 420;
        const c = ['#F2B33D', '#E8A0A8', '#F6EFDF', '#B98AD0'][(i * 7) % 4];
        return (
          <g key={i}>
            <line x1={x} y1={y} x2={x} y2={y - 16} stroke={GRASS[1]} strokeWidth={3} />
            <circle cx={x} cy={y - 20} r={5} fill={c} />
            <circle cx={x} cy={y - 20} r={2} fill="#F2B33D" />
          </g>
        );
      })}
      {/* the stone well */}
      <g>
        {/* shadow */}
        <ellipse cx={GARDEN.well.x} cy={GARDEN.well.y + 130} rx={170} ry={30} fill="#000" opacity={0.25} />
        {/* stone ring */}
        <ellipse cx={GARDEN.well.x} cy={GARDEN.well.y + 60} rx={150} ry={56} fill="#7E8894" />
        <ellipse cx={GARDEN.well.x} cy={GARDEN.well.y + 52} rx={150} ry={56} fill="none" stroke="#5E6874" strokeWidth={6} />
        {/* dark water inside */}
        <ellipse cx={GARDEN.well.x} cy={GARDEN.well.y + 50} rx={118} ry={40} fill="#1E3038" />
        <ellipse cx={GARDEN.well.x} cy={GARDEN.well.y + 46} rx={118} ry={40} fill="#2E4E5E" opacity={0.7} />
        {/* stone blocks around the rim */}
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          const x = GARDEN.well.x + Math.cos(a) * 138;
          const y = GARDEN.well.y + 56 + Math.sin(a) * 46;
          return <rect key={i} x={x - 16} y={y - 10} width={32} height={20} rx={4} fill={i % 2 ? '#8A94A0' : '#76828E'} stroke="#5E6874" strokeWidth={2} transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} />;
        })}
        {/* wooden A-frame + pulley */}
        <line x1={GARDEN.well.x - 120} y1={GARDEN.well.y + 40} x2={GARDEN.well.x - 60} y2={GARDEN.well.y - 190} stroke="#6E523E" strokeWidth={16} strokeLinecap="round" />
        <line x1={GARDEN.well.x + 120} y1={GARDEN.well.y + 40} x2={GARDEN.well.x + 60} y2={GARDEN.well.y - 190} stroke="#6E523E" strokeWidth={16} strokeLinecap="round" />
        <line x1={GARDEN.well.x - 100} y1={GARDEN.well.y - 160} x2={GARDEN.well.x + 100} y2={GARDEN.well.y - 160} stroke="#6E523E" strokeWidth={14} strokeLinecap="round" />
        {/* pulley wheel */}
        <circle cx={GARDEN.well.x} cy={GARDEN.well.y - 160} r={26} fill="#4A3A2C" stroke="#2E241A" strokeWidth={5} />
        <circle cx={GARDEN.well.x} cy={GARDEN.well.y - 160} r={9} fill="#C9A46A" />
        {/* rope down into the well */}
        <line x1={GARDEN.well.x} y1={GARDEN.well.y - 134} x2={GARDEN.well.x} y2={GARDEN.well.y + 16 + bucketY} stroke="#C9A46A" strokeWidth={5} />
        {/* the wooden bucket on the rope */}
        <g transform={`translate(${GARDEN.well.x} ${GARDEN.well.y + 60 + bucketY}) rotate(${bucketRot})`}>
          <path d="M -34 -10 L 34 -10 L 26 34 L -26 34 Z" fill="#8A6B4E" stroke="#5E4634" strokeWidth={4} />
          <ellipse cx={0} cy={-10} rx={34} ry={10} fill="#A5855F" stroke="#5E4634" strokeWidth={4} />
          <ellipse cx={0} cy={-10} rx={26} ry={6} fill="#2E4E5E" />
          <path d="M -34 -10 Q 0 -44 34 -10" fill="none" stroke="#5E4634" strokeWidth={5} />
          <line x1={0} y1={-44} x2={0} y2={-52} stroke="#5E4634" strokeWidth={5} />
        </g>
      </g>
      {/* a couple of shrubs + a path */}
      <ellipse cx={560} cy={1010} rx={120} ry={46} fill="#4E7A4E" />
      <ellipse cx={620} cy={990} rx={80} ry={34} fill="#5E8B5A" />
      <path d="M 1050 1120 Q 1150 1040 1250 1100 T 1500 1160 L 1450 1250 L 1100 1250 Z" fill="#B89A72" opacity={0.6} />
      <LightVeil id={`${id}veil`} lights={[[350, 300, 700], [GARDEN.well.x, GARDEN.well.y - 120, 420], [GARDEN.window.x + 100, GARDEN.window.y + 80, 320]]} o={0.3} />
      <Glow x={350} y={300} r={400} o={0.3} />
      <Glow x={GARDEN.well.x} y={GARDEN.well.y - 170} r={160} o={0.3} />
      <Dust t={t} seed={51} x0={700} y0={700} w={1200} h={500} n={16} o={0.3} />
    </g>
  );
};
