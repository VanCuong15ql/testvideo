import React from 'react';
import { Bokeh, Dust, Foreground, Glow, rnd } from '../../engine';

// Shared depth layers for the fake3d demo — every component is drawn in the SAME world
// coordinate space as the set; its plane's zoom factor (z in depthT) decides how fast it
// slides when the camera moves. Draw foreground planes oversized so edges never show.

const INK = '#0D0A14';

/** z≈0.58 — the farthest plane: a distant town on the horizon, tiny lit windows. */
export const FarTown: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {/* left cluster */}
    <g fill="#100C22" opacity={0.9}>
      <rect x={-320} y={556} width={70} height={60} />
      <rect x={-230} y={540} width={52} height={76} />
      <rect x={-160} y={562} width={90} height={54} />
      <rect x={-60} y={548} width={46} height={68} />
      {/* right cluster */}
      <rect x={1760} y={552} width={64} height={64} />
      <rect x={1860} y={536} width={56} height={80} />
      <rect x={1960} y={560} width={80} height={56} />
      <rect x={2080} y={544} width={48} height={72} />
      <rect x={2200} y={558} width={90} height={58} />
    </g>
    {/* scattered window lights, a few flickering */}
    {Array.from({ length: 26 }, (_, i) => {
      const wx = i % 2 ? -300 + rnd(21, i) * 560 : 1740 + rnd(21, i) * 700;
      const wy = 552 + rnd(22, i) * 52;
      const fl = Math.sin(t * 0.4 + i * 2.7) > 0.93 ? 0.15 : 0.8;
      return <rect key={i} x={wx} y={wy} width={5} height={7} fill="#FFC27A" opacity={fl * (0.35 + rnd(23, i) * 0.5)} />;
    })}
  </g>
);

/** z≈0.72 — extra-far silhouettes: second darker range, water tower, silo. */
export const FarHorizon: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <path
      d="M -700 615 L -420 572 L -120 602 L 240 556 L 620 596 L 980 562 L 1330 600 L 1720 566 L 2120 602 L 2560 572 L 2950 606 L 2950 640 L -700 640 Z"
      fill="#12102A"
      opacity={0.9}
    />
    {/* water tower with a blinking beacon */}
    <g transform="translate(2050 430)" opacity={0.95}>
      <line x1={-36} y1={180} x2={0} y2={-8} stroke="#12102A" strokeWidth={7} />
      <line x1={36} y1={180} x2={0} y2={-8} stroke="#12102A" strokeWidth={7} />
      <line x1={0} y1={180} x2={0} y2={-8} stroke="#12102A" strokeWidth={5} />
      <rect x={-46} y={-58} width={92} height={52} rx={9} fill="#12102A" />
      <path d="M -46 -32 L 0 -58 L 46 -32 Z" fill="#12102A" />
      <circle cx={0} cy={-74} r={5.5} fill="#FF4A3D" opacity={Math.sin(t * 0.13) > 0.55 ? 0.95 : 0.12} />
    </g>
    {/* silo cluster */}
    <g transform="translate(300 615)" opacity={0.9}>
      <rect x={-30} y={-128} width={60} height={128} rx={12} fill="#12102A" />
      <path d="M -34 -128 L 0 -162 L 34 -128 Z" fill="#12102A" />
      <rect x={42} y={-98} width={44} height={98} rx={9} fill="#12102A" />
      <path d="M 40 -98 L 64 -122 L 88 -98 Z" fill="#12102A" />
    </g>
  </g>
);

/** z≈0.86 — mid-far dressing: power poles, sagging wires, a ROUTE 99 sign. */
export const RoadDressing: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {/* power poles flanking the station + wires sagging between/away */}
    {[300, 1900].map((px, i) => (
      <g key={px} transform={`translate(${px} 0)`}>
        <rect x={-6} y={350} width={12} height={330} fill="#0E0B1C" />
        <rect x={-46} y={392} width={92} height={10} fill="#0E0B1C" />
        <rect x={-30} y={412} width={60} height={8} fill="#0E0B1C" />
        {/* tiny transformer can */}
        <rect x={18} y={420} width={22} height={30} rx={4} fill="#0E0B1C" />
      </g>
    ))}
    {/* wires: pole-to-pole sag + runs off both edges */}
    <path d="M 300 402 Q 1100 470 1900 402" stroke="#0E0B1C" strokeWidth={4} fill="none" />
    <path d="M 300 416 Q 1100 486 1900 416" stroke="#0E0B1C" strokeWidth={3} fill="none" />
    <path d="M -400 430 Q 300 500 300 404" stroke="#0E0B1C" strokeWidth={4} fill="none" />
    <path d="M 1900 404 Q 2150 480 2700 440" stroke="#0E0B1C" strokeWidth={4} fill="none" />
    {/* ROUTE 99 shield sign on the right verge */}
    <g transform="translate(2160 560)">
      <rect x={-5} y={0} width={10} height={180} fill="#0E0B1C" />
      <g transform="translate(0 -30)">
        <path d="M -52 -26 L 52 -26 L 52 8 Q 52 30 0 44 Q -52 30 -52 8 Z" fill="#1A2A4A" stroke="#0E0B1C" strokeWidth={5} />
        <text x={0} y={12} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontWeight={900} fontSize={26} fill="#E8ECF4">99</text>
      </g>
      {/* small red reflector blinking */}
      <circle cx={0} cy={176} r={5} fill="#FF4A3D" opacity={Math.sin(t * 0.2) > 0.4 ? 0.9 : 0.15} />
    </g>
  </g>
);

/** z≈1.15 — yard clutter on the lot: oil drums, crates, a cone, tire stack. */
export const YardProps: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {/* left cluster: three drums + a crate */}
    <g transform="translate(300 1010)">
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${i * 78} ${-i * 6})`}>
          <ellipse cx={0} cy={6} rx={42} ry={9} fill="#000" opacity={0.35} />
          <rect x={-38} y={-96} width={76} height={100} rx={10} fill={i === 1 ? '#7A2E22' : '#8E3524'} stroke={INK} strokeWidth={4} />
          <rect x={-38} y={-70} width={76} height={10} fill="#5A2018" />
          <rect x={-38} y={-34} width={76} height={10} fill="#5A2018" />
          <ellipse cx={0} cy={-96} rx={38} ry={10} fill="#A8503C" stroke={INK} strokeWidth={4} />
          <path d="M -30 -92 Q 0 -104 30 -92" stroke="#D88A72" strokeWidth={4} fill="none" opacity={0.7} />
        </g>
      ))}
      {/* crate leaning on the drums */}
      <g transform="translate(190 -40) rotate(-8)">
        <rect x={-52} y={-110} width={104} height={104} rx={4} fill="#5A4630" stroke={INK} strokeWidth={4} />
        <line x1={-52} y1={-58} x2={52} y2={-58} stroke={INK} strokeWidth={4} />
        <line x1={-52} y1={-6} x2={52} y2={-6} stroke={INK} strokeWidth={4} />
      </g>
    </g>
    {/* right cluster: traffic cone + tire stack + box */}
    <g transform="translate(1830 1030)">
      <ellipse cx={0} cy={8} rx={60} ry={10} fill="#000" opacity={0.35} />
      {/* cone */}
      <path d="M -22 0 L -10 -120 L 10 -120 L 22 0 Z" fill="#C96A28" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-15} y={-72} width={30} height={16} fill="#EDE4D0" />
      <rect x={-24} y={-8} width={48} height={10} rx={4} fill="#8A4A20" stroke={INK} strokeWidth={3} />
      {/* tire stack */}
      <g transform="translate(120 -10)">
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${(i % 2) * 8} ${-i * 26}) rotate(${i * 14})`}>
            <circle r={34} fill="#16121E" stroke="#2A2438" strokeWidth={6} />
            <circle r={15} fill="#0C0A14" stroke="#2A2438" strokeWidth={4} />
          </g>
        ))}
      </g>
      {/* flattened box */}
      <g transform="translate(-110 -16) rotate(6)">
        <rect x={-70} y={-60} width={140} height={64} rx={4} fill="#6E5638" stroke={INK} strokeWidth={4} />
        <line x1={-70} y1={-28} x2={70} y2={-28} stroke={INK} strokeWidth={3} />
      </g>
    </g>
    {/* a couple of stray snow-covered bags near the pumps */}
    <g transform="translate(1240 1060)" opacity={0.95}>
      <path d="M -60 0 Q -66 -60 -20 -78 Q 10 -92 44 -70 Q 70 -50 56 0 Z" fill="#1C1A2E" stroke={INK} strokeWidth={4} />
      <path d="M -20 -78 Q 6 -96 30 -80" stroke="#3A3654" strokeWidth={5} fill="none" />
    </g>
    <g transform="translate(700 1090) scale(0.8)" opacity={0.95}>
      <path d="M -60 0 Q -66 -60 -20 -78 Q 10 -92 44 -70 Q 70 -50 56 0 Z" fill="#1C1A2E" stroke={INK} strokeWidth={5} />
    </g>
  </g>
);

/** z≈1.32 — closest ground props: leaning sign, pallet stack, drum lone. */
export const CloseProps: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {/* leaning hand-painted sign near the pumps */}
    <g transform="translate(640 1010) rotate(-7)">
      <ellipse cx={0} cy={8} rx={90} ry={12} fill="#000" opacity={0.35} />
      <rect x={-8} y={-260} width={16} height={268} fill="#3A2E20" stroke={INK} strokeWidth={4} />
      <g transform="translate(0 -330)">
        <rect x={-110} y={-52} width={220} height={104} rx={10} fill="#4A3626" stroke={INK} strokeWidth={5} />
        <text x={0} y={-8} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontWeight={900} fontSize={34} fill="#E8C87A">OPEN</text>
        <text x={0} y={30} textAnchor="middle" fontFamily="monospace" fontSize={17} fill="#C9B98A">24 HOURS</text>
      </g>
    </g>
    {/* pallet + box stack right side */}
    <g transform="translate(1990 1080)">
      <ellipse cx={0} cy={8} rx={110} ry={14} fill="#000" opacity={0.35} />
      <rect x={-100} y={-18} width={200} height={20} fill="#4A3A28" stroke={INK} strokeWidth={4} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-92 + i * 8} y={-96 - i * 66} width={176 - i * 16} height={62} rx={4}
          fill={i % 2 ? '#6E5638' : '#7A6244'} stroke={INK} strokeWidth={4} />
      ))}
    </g>
    {/* lone drum, closer still */}
    <g transform="translate(1120 1120)">
      <ellipse cx={0} cy={8} rx={55} ry={12} fill="#000" opacity={0.35} />
      <rect x={-48} y={-130} width={96} height={136} rx={12} fill="#8E3524" stroke={INK} strokeWidth={5} />
      <rect x={-48} y={-100} width={96} height={12} fill="#5A2018" />
      <rect x={-48} y={-52} width={96} height={12} fill="#5A2018" />
      <ellipse cx={0} cy={-130} rx={48} ry={12} fill="#A8503C" stroke={INK} strokeWidth={5} />
    </g>
  </g>
);

/** z≈1.45 — near plane: snow fence sweeping the bottom + big soft flakes + bokeh. */
export const NearFence: React.FC<{ t: number; seed?: number }> = ({ t, seed = 3 }) => (
  <Foreground blur={10}>
    <g>
      {/* ground-level snowbank */}
      <path
        d="M -900 1330 C -300 1150 300 1250 900 1180 S 2100 1150 3050 1260 L 3050 1850 L -900 1850 Z"
        fill="#080614"
      />
      {/* fence posts + rails + a sagging wire */}
      {[0, 1, 2, 3, 4].map((i) => {
        const fx = 380 + i * 320;
        const top = 980 - (520 + (i % 2) * 70);
        return (
          <g key={i}>
            <rect x={fx - 15} y={top} width={30} height={1250 - top} fill="#080614" />
            <path d={`M ${fx - 15} ${top} L ${fx} ${top - 46} L ${fx + 15} ${top} Z`} fill="#080614" />
          </g>
        );
      })}
      <rect x={330} y={742} width={1560} height={20} fill="#080614" />
      <rect x={410} y={884} width={1500} height={15} fill="#080614" />
      <path d="M 330 690 Q 1050 620 1900 700" stroke="#080614" strokeWidth={5} fill="none" />
      {/* big soft flakes close to the lens */}
      {Array.from({ length: 7 }, (_, i) => {
        const fx = -200 + rnd(seed, i) * 1800 + Math.sin(t * 0.03 + i * 2.1) * 60;
        const fy = 150 + ((rnd(seed + 1, i) * 900 + t * (26 + rnd(seed + 2, i) * 30)) % 1000);
        return <circle key={i} cx={fx} cy={fy} r={12 + rnd(seed + 3, i) * 16} fill="#DCE8FF" opacity={0.07 + rnd(seed + 4, i) * 0.08} />;
      })}
      {/* warm bokeh from the store windows */}
      <Bokeh seed={seed + 9} n={8} x0={500} y0={380} w={1200} h={320} t={t} o={0.16} />
    </g>
  </Foreground>
);

/** z≈1.7 — the extreme foreground: a huge soft snow drift and lens-sized flakes. */
export const ExtremeDrift: React.FC<{ t: number }> = ({ t }) => (
  <Foreground blur={16}>
    <g>
      <path
        d="M -1000 1420 C -400 1280 300 1380 1000 1300 S 2400 1240 3200 1360 L 3200 1900 L -1000 1900 Z"
        fill="#060410"
      />
      {/* two snow-caked boulders breaking the drift line */}
      <ellipse cx={420} cy={1330} rx={180} ry={70} fill="#0B0818" />
      <ellipse cx={1750} cy={1290} rx={220} ry={85} fill="#0B0818" />
      <ellipse cx={420} cy={1300} rx={120} ry={34} fill="#1A1630" opacity={0.8} />
      <ellipse cx={1750} cy={1260} rx={150} ry={40} fill="#1A1630" opacity={0.8} />
      {/* giant flakes */}
      {Array.from({ length: 5 }, (_, i) => {
        const fx = 200 + rnd(31, i) * 1600 + Math.sin(t * 0.02 + i * 1.9) * 90;
        const fy = 100 + ((rnd(32, i) * 800 + t * (40 + rnd(33, i) * 36)) % 1100);
        return <circle key={i} cx={fx} cy={fy} r={26 + rnd(34, i) * 22} fill="#E4EEFF" opacity={0.10 + rnd(35, i) * 0.08} />;
      })}
    </g>
  </Foreground>
);

// ---------- interior dressing ----------

/** Convenience-store counter front + a few props — the fake3d near-layer occluder. */
export const CounterFront: React.FC = () => (
  <g>
    <polygon points="960,700 1900,640 2320,780 960,860" fill="#4A3A2C" stroke={INK} strokeWidth={5} />
    <polygon points="960,690 1900,632 2320,770 960,850" fill="#6E5638" stroke={INK} strokeWidth={5} />
    {/* register + coffee + ledger silhouettes on the counter top */}
    <g transform="translate(1560 660)">
      <rect x={-70} y={-56} width={140} height={60} rx={8} fill="#8A4A3A" stroke={INK} strokeWidth={4} />
      <rect x={-52} y={-44} width={104} height={30} rx={4} fill="#1E1A26" />
      <text x={0} y={-22} textAnchor="middle" fontFamily="monospace" fontSize={14} fill="#8FD3FF">$0.00</text>
    </g>
    <g transform="translate(1760 640)">
      <rect x={-58} y={-34} width={116} height={36} rx={10} fill="#1C1A22" stroke="#000" strokeWidth={3} />
      <rect x={-40} y={-24} width={80} height={14} rx={4} fill="#2A2836" />
      <path d="M -58 -26 q -30 -8 -34 -30" fill="none" stroke="#1C1A22" strokeWidth={6} strokeLinecap="round" />
    </g>
    <g transform="translate(1420 646) rotate(-4)">
      <rect x={-64} y={-26} width={128} height={34} rx={6} fill="#5A3A24" stroke={INK} strokeWidth={4} />
      <rect x={-56} y={-20} width={112} height={22} rx={3} fill="#F4EEE0" opacity={0.9} />
      <line x1={-44} y1={-12} x2={44} y2={-12} stroke="#3A3448" strokeWidth={2.5} />
      <line x1={-44} y1={-4} x2={30} y2={-4} stroke="#3A3448" strokeWidth={2.5} />
    </g>
  </g>
);

/** Big blurred shelf unit hugging the left edge — the deepest foreground layer in F3. */
export const NearShelf: React.FC = () => (
  <Foreground blur={16}>
    <g>
      <rect x={-650} y={150} width={820} height={1500} fill="#070512" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={-650} y={330 + i * 300} width={820} height={16} fill="#0D0A1A" />
      ))}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-560 + i * 190} y={430 + (i % 2) * 60} width={120} height={110} rx={6} fill="#141126" />
      ))}
    </g>
  </Foreground>
);

/** z≈0.92 interior dressing: pendant cords, a wall poster, extinguisher cabinet. */
export const StoreDressing: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {/* pendant cords with warm bulbs — gentle sway */}
    {[760, 1180, 1560].map((px, i) => {
      const sway = Math.sin(t * 0.05 + i * 1.9) * 10;
      return (
        <g key={px}>
          <line x1={px} y1={-60} x2={px + sway} y2={210} stroke="#0E0C1E" strokeWidth={4} />
          <path d={`M ${px + sway - 18} 210 L ${px + sway + 18} 210 L ${px + sway + 8} 238 L ${px + sway - 8} 238 Z`} fill="#2A2438" stroke="#0E0C1E" strokeWidth={3} />
          <circle cx={px + sway} cy={246} r={10} fill="#FFD9A0" opacity={0.85} />
          <Glow x={px + sway} y={250} r={130} o={0.3} />
        </g>
      );
    })}
    {/* sagging cable run along the ceiling */}
    <path d="M -300 -140 Q 960 -60 2200 -160" stroke="#0E0C1E" strokeWidth={5} fill="none" />
    {/* poster on the left wall */}
    <g transform="translate(300 420) rotate(-3)">
      <rect x={-90} y={-130} width={180} height={230} rx={6} fill="#3A3450" stroke={INK} strokeWidth={5} />
      <rect x={-72} y={-108} width={144} height={70} rx={4} fill="#5A4A7A" />
      <text x={0} y={-60} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontWeight={900} fontSize={30} fill="#E8ECF4">99</text>
      <text x={0} y={-30} textAnchor="middle" fontFamily="monospace" fontSize={14} fill="#C9BFA8">fuel · snacks · rest</text>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-66} y={-18 + i * 42} width={132 - i * 18} height={12} rx={3} fill="#565070" />
      ))}
    </g>
    {/* fire extinguisher cabinet on the right wall */}
    <g transform="translate(1560 640)">
      <rect x={-40} y={-70} width={80} height={120} rx={8} fill="#7A1E1E" stroke={INK} strokeWidth={5} />
      <rect x={-26} y={-56} width={52} height={60} rx={4} fill="#E8ECF4" opacity={0.9} />
      <rect x={-12} y={-70} width={24} height={10} rx={3} fill="#C9CDD6" stroke={INK} strokeWidth={3} />
      <rect x={-8} y={-86} width={16} height={18} rx={3} fill="#C9CDD6" stroke={INK} strokeWidth={3} />
      <path d="M -30 -30 L -6 -30 M -30 -18 L 10 -18" stroke="#8A2A2A" strokeWidth={4} strokeLinecap="round" />
    </g>
    {/* wall clock above the counter zone */}
    <g transform="translate(1500 300)">
      <circle r={34} fill="#F4EEE0" stroke={INK} strokeWidth={5} />
      <line x1={0} y1={4} x2={14} y2={-14} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <line x1={0} y1={4} x2={-8} y2={-16} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </g>
  </g>
);

/** z≈1.5 interior foreground: delivery boxes + bags on the floor, blurred. */
export const FloorBoxes: React.FC = () => (
  <Foreground blur={10}>
    <g>
      {/* stacked cartons bottom-left */}
      <g transform="translate(240 1010)">
        <rect x={-140} y={-90} width={280} height={96} rx={6} fill="#6E5638" stroke={INK} strokeWidth={5} />
        <rect x={-140} y={-170} width={240} height={80} rx={6} fill="#7A6244" stroke={INK} strokeWidth={5} transform="rotate(-4 -20 -130)" />
        <line x1={-140} y1={-140} x2={140} y2={-140} stroke={INK} strokeWidth={4} />
        <line x1={-140} y1={-60} x2={140} y2={-60} stroke={INK} strokeWidth={4} />
        {/* tape strips */}
        <rect x={-16} y={-170} width={32} height={80} fill="#C9B98A" opacity={0.7} />
        <rect x={-16} y={-90} width={32} height={96} fill="#C9B98A" opacity={0.7} />
      </g>
      {/* plastic bag pile bottom-right */}
      <g transform="translate(2050 1030)">
        <path d="M -120 0 Q -140 -110 -60 -140 Q 10 -165 70 -130 Q 130 -95 110 0 Z" fill="#181426" stroke={INK} strokeWidth={5} />
        <path d="M -30 -140 Q 10 -170 50 -138" stroke="#2E2848" strokeWidth={7} fill="none" />
        <path d="M -80 -60 Q 0 -80 80 -55" stroke="#2E2848" strokeWidth={5} fill="none" opacity={0.7} />
      </g>
    </g>
  </Foreground>
);

/** z≈1.25 interior air: dust motes drifting in the light — pure depth cue. */
export const AirDust: React.FC<{ t: number }> = ({ t }) => (
  <Dust t={t} seed={17} x0={400} y0={250} w={1500} h={600} n={30} o={0.3} />
);
