import React from 'react';
import { Glow, LightVeil, Dust } from '../light';
import { NightSky, Stars, Moon, Foreground } from '../kit';
import { camT, kf, clamp, lerp, easeOut, rnd } from '../anim';
import type { Pose } from '../rig';

// Route 99 gas station — "XA LỘ 99" episode sets.
// GasLot: exterior at night/dawn — snow field, Route 99, canopy, pumps, glass-front store,
// broken neon "OP N". GasStore: interior — counter facing the storefront glass (the glass
// band on the back wall paints the outside scene), shelves, stockroom door, breaker panel.
// StockHall: the narrow dark corridor to the grey stockroom door.

const INK = '#0D0A14';

// ---------- shared bits ----------

/** Falling snow — deterministic flake field driven by t. */
export const Snow: React.FC<{ t: number; n?: number; o?: number; wind?: number; x0?: number; y0?: number; w?: number; h?: number }> = ({
  t, n = 90, o = 0.8, wind = 26, x0 = -400, y0 = -400, w = 2720, h = 1500,
}) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const fx = rnd(11, i) * w + x0;
      const sp = 34 + rnd(23, i) * 46;
      const fy = y0 + ((rnd(37, i) * h + t * sp) % h);
      const fx2 = fx + Math.sin(t * 0.02 + i * 1.7) * 26 + (t * wind * (0.4 + rnd(5, i) * 0.4)) % 120;
      const r = 1.4 + rnd(9, i) * 2.4;
      return <circle key={i} cx={fx2} cy={fy} r={r} fill="#EAF2FF" opacity={o * (0.35 + rnd(3, i) * 0.5)} />;
    })}
  </g>
);

/** The black semi truck (cab + box trailer), side view facing left. x,y = rear-bottom anchor. */
export const BlackTruck: React.FC<{ x: number; y: number; s?: number; lights?: number; id?: string }> = ({ x, y, s = 1, lights = 1, id = 'tk' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <linearGradient id={`${id}body`} x1={0} y1={0} x2={0} y2={1}>
        <stop offset="0%" stopColor="#23242C" />
        <stop offset="100%" stopColor="#101118" />
      </linearGradient>
      <linearGradient id={`${id}glass`} x1={0} y1={0} x2={0} y2={1}>
        <stop offset="0%" stopColor="#3A4A66" />
        <stop offset="100%" stopColor="#141824" />
      </linearGradient>
    </defs>
    {/* trailer box */}
    <rect x={150} y={-300} width={560} height={240} rx={6} fill={`url(#${id}body)`} stroke={INK} strokeWidth={5} />
    <rect x={170} y={-282} width={520} height={200} rx={4} fill="none" stroke="#0A0B10" strokeWidth={4} opacity={0.8} />
    {/* chassis + wheels */}
    <rect x={120} y={-70} width={620} height={26} fill="#0C0D12" />
    {[210, 420, 620].map((wx) => (
      <g key={wx}>
        <circle cx={wx} cy={-18} r={34} fill="#0A0B0E" stroke="#2A2C36" strokeWidth={5} />
        <circle cx={wx} cy={-18} r={12} fill="#3A3E4A" />
      </g>
    ))}
    {/* cab */}
    <path d="M 0 -300 L 0 -160 Q 0 -120 40 -110 L 110 -96 L 150 -60 L 150 -40 L 0 -40 Z" fill={`url(#${id}body)`} stroke={INK} strokeWidth={5} />
    <path d="M 8 -290 L 8 -180 Q 8 -140 44 -128 L 100 -114 L 138 -72 L 138 -52 L 8 -52 Z" fill={`url(#${id}glass)`} />
    {/* headlight cones */}
    {lights > 0 ? (
      <g opacity={lights}>
        <polygon points="150,-120 700,-190 700,-10 150,-40" fill="#FFF6DC" opacity={0.10} style={{ mixBlendMode: 'screen' }} />
        <polygon points="150,-120 560,-160 560,-60 150,-70" fill="#FFF6DC" opacity={0.14} style={{ mixBlendMode: 'screen' }} />
        <circle cx={150} cy={-86} r={9} fill="#FFF3C8" />
        <Glow x={170} y={-86} r={90} o={0.35} />
      </g>
    ) : null}
    {/* roof marker lights */}
    <circle cx={200} cy={-306} r={6} fill="#FF5540" opacity={0.9} />
    <circle cx={660} cy={-306} r={6} fill="#FF5540" opacity={0.9} />
  </g>
);

/** Gas pump — old-world dial pump. x,y = base centre. */
export const GasPump: React.FC<{ x: number; y: number; s?: number; id?: string; lit?: number }> = ({ x, y, s = 1, id = 'gp', lit = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={52} ry={10} fill="#000" opacity={0.4} />
    <rect x={-40} y={-190} width={80} height={196} rx={8} fill="#B03A2E" stroke={INK} strokeWidth={5} />
    <rect x={-40} y={-190} width={80} height={60} rx={8} fill="#D8D2C4" stroke={INK} strokeWidth={4} />
    {/* dial face */}
    <circle cx={0} cy={-160} r={17} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
    <line x1={0} y1={-160} x2={9} y2={-170} stroke="#B4543F" strokeWidth={3.5} strokeLinecap="round" />
    <rect x={-30} y={-118} width={60} height={44} rx={4} fill="#1E1A26" stroke={INK} strokeWidth={3} />
    <text x={0} y={-90} textAnchor="middle" fontFamily="monospace" fontSize={15} fill="#8FD3FF">{lit > 0 ? '42.7' : '--.-'}</text>
    {/* hose */}
    <path d="M 40 -120 q 46 30 30 90 q -8 34 -34 40" fill="none" stroke="#1A1620" strokeWidth={9} strokeLinecap="round" />
    <rect x={-30} y={-40} width={60} height={34} rx={4} fill="#8A2A20" stroke={INK} strokeWidth={4} />
    {/* top light */}
    <rect x={-34} y={-206} width={68} height={16} rx={4} fill={lit > 0 ? '#FFE9B0' : '#4A4438'} stroke={INK} strokeWidth={3} />
    {lit > 0 ? <Glow x={0} y={-196} r={70} o={0.3} /> : null}
  </g>
);

/** Broken neon OPEN sign — the E is dead, so it reads "OP N". flicker 0..1. */
export const NeonOpen: React.FC<{ x: number; y: number; w?: number; flicker?: number; id?: string; off?: boolean }> = ({ x, y, w = 340, flicker = 1, id = 'neon', off = false }) => {
  const o = off ? 0 : clamp(flicker, 0, 1);
  const fs = w * 0.42;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <defs>
        <filter id={`${id}glow`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation={7} result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect x={-w / 2 - 14} y={-fs * 0.9} width={w + 28} height={fs * 1.8} rx={10} fill="#1A0E14" stroke="#3A1420" strokeWidth={5} />
      <text x={-w * 0.18} y={fs * 0.42} textAnchor="middle" fontFamily="'Arial Black',sans-serif" fontWeight={900} fontSize={fs} fill="#FF3B30" filter={`url(#${id}glow)`}>O</text>
      <text x={w * 0.06} y={fs * 0.42} textAnchor="middle" fontFamily="'Arial Black',sans-serif" fontWeight={900} fontSize={fs} fill="#FF3B30" filter={`url(#${id}glow)`}>P</text>
      <text x={w * 0.3} y={fs * 0.42} textAnchor="middle" fontFamily="'Arial Black',sans-serif" fontWeight={900} fontSize={fs} fill="#FF3B30" opacity={0.25} filter={`url(#${id}glow)`}>N</text>
      {/* dead E: faint ghost */}
      <text x={w * 0.44} y={fs * 0.42} textAnchor="middle" fontFamily="'Arial Black',sans-serif" fontWeight={900} fontSize={fs} fill="#FF3B30" opacity={0.06}>E</text>
    </g>
  );
};

// ---------- EXTERIOR ----------

export type LotTime = 'night' | 'dead' | 'dawn' | 'morning';

/**
 * GasLot — the station from outside. Side 3/4 view: building + glass storefront left-of-centre,
 * canopy and pumps centre, Route 99 band across the bottom, snow desert to the horizon.
 * Props: time ('night' default; 'dead' = neon killed, 'dawn'/'morning' for the ending),
 * neon (0..1 extra flicker multiplier), dark (0..1 extra darkness for the 02:17 beat).
 */
export const GasLot: React.FC<{ t?: number; id?: string; time?: LotTime; neon?: number; dark?: number; noTruck?: boolean }> = ({
  t = 0, id = 'lot', time = 'night', neon = 1, dark = 0, noTruck = false,
}) => {
  const dawn = time === 'dawn' || time === 'morning';
  const dead = time === 'dead';
  // neon flicker: mostly on, occasional dropout bursts
  const fl = dead ? 0 : neon * (Math.sin(t * 0.9) > 0.985 ? 0.15 : 1) * (0.86 + 0.14 * Math.sin(t * 7.3) * Math.sin(t * 3.1));
  const skyA = dawn ? '#3A3A6E' : '#141230';
  const skyB = dawn ? '#E8A87E' : '#2A1F4E';
  const gnd = dawn ? '#C9D2E8' : '#8E9CC4';
  const road = dawn ? '#3A3E52' : '#1A1C2E';
  const amb = dawn ? 1 : 1 - dark * 0.55;
  return (
    <g>
      {/* sky + moon/stars or dawn glow */}
      <rect x={-400} y={-400} width={2800} height={1500} fill={skyA} />
      <rect x={-400} y={-400} width={2800} height={1100} fill={`url(#${id}dskyg)`} opacity={dawn ? 0 : 1} />
      <defs>
        <linearGradient id={`${id}dskyg`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset="0%" stopColor="#0C0A1E" />
          <stop offset="70%" stopColor="#241D44" />
          <stop offset="100%" stopColor="#3A2A58" />
        </linearGradient>
        <linearGradient id={`${id}dawn`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset="0%" stopColor={skyA} />
          <stop offset="100%" stopColor={skyB} />
        </linearGradient>
      </defs>
      {dawn ? <rect x={-400} y={-400} width={2800} height={1500} fill={`url(#${id}dawn)`} /> : null}
      {!dawn ? (
        <g>
          <Stars seed={5} x0={-400} y0={-400} w={2720} h={900} t={t} n={70} o={0.75 * amb} />
          <Moon x={1560} y={170} r={52} bloom={0.9 * amb} />
        </g>
      ) : (
        <g>
          <circle cx={960} cy={560} r={130} fill="#FFD9A8" opacity={0.85} />
          <Glow x={960} y={560} r={480} o={0.4} />
        </g>
      )}
      {/* far desert ridge + dead scrub */}
      <path d="M -400 640 L 200 590 L 520 630 L 900 585 L 1300 625 L 1700 595 L 2100 630 L 2320 610 L 2320 760 L -400 760 Z" fill={dawn ? '#5A5E7E' : '#1E1A38'} opacity={0.9} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${960 + s * 860} 640)`} opacity={0.8}>
          <path d="M 0 0 L -6 -46 M 0 0 L 8 -38 M 0 -30 L -14 -44 M 0 -30 L 16 -46" stroke={dawn ? '#4A4E66' : '#171330'} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* snow field */}
      <rect x={-400} y={620} width={2800} height={980} fill={gnd} />
      {/* drifts */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse key={i} cx={120 + i * 420 + (i % 2) * 90} cy={700 + (i % 3) * 60} rx={180 + (i % 3) * 60} ry={22} fill={dawn ? '#DDE4F2' : '#A8B4D4'} opacity={0.7} />
      ))}
      {/* Route 99 asphalt band */}
      <polygon points="-400,760 2320,730 2320,880 -400,930" fill={road} />
      <polygon points="-400,760 2320,730 2320,742 -400,772" fill={dawn ? '#565A70' : '#2A2C40'} opacity={0.9} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect key={i} x={-300 + i * 340} y={838 - i * 3} width={90} height={7} rx={3} fill={dawn ? '#C9B98A' : '#8A7B4A'} opacity={0.55} transform={`skewX(-4)`} />
      ))}
      {/* station: flat roof slab + wall + glass storefront */}
      <g>
        {/* canopy roof */}
        <rect x={520} y={330} width={1080} height={34} fill={dawn ? '#4A4E66' : '#262040'} stroke={INK} strokeWidth={5} />
        <rect x={560} y={364} width={1000} height={18} fill={dawn ? '#3A3E58' : '#1C1836'} />
        {/* support columns */}
        {[640, 1560].map((cx) => (
          <rect key={cx} x={cx - 16} y={382} width={32} height={330} fill={dawn ? '#565A78' : '#2E2A4A'} stroke={INK} strokeWidth={4} />
        ))}
        {/* building wall behind glass */}
        <rect x={600} y={420} width={880} height={330} fill={dawn ? '#6A6E8A' : '#3A3658'} stroke={INK} strokeWidth={5} />
        {/* glass band: storefront windows + door — shows the lit interior */}
        <g>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={640 + i * 250} y={450} width={220} height={250} fill="#F6C87A" opacity={0.34 * amb} stroke={INK} strokeWidth={5} />
          ))}
          {/* door */}
          <rect x={1180} y={450} width={140} height={270} fill="#F6C87A" opacity={0.4 * amb} stroke={INK} strokeWidth={5} />
          {/* mullions */}
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={640 + i * 250} y1={450} x2={640 + i * 250} y2={700} stroke={INK} strokeWidth={6} opacity={0.9} />
          ))}
          <line x1={640} y1={575} x2={1320} y2={575} stroke={INK} strokeWidth={5} opacity={0.8} />
          {/* glass sheen */}
          <polygon points="660,450 760,450 700,700 640,700" fill="#FFFFFF" opacity={0.07} />
          <polygon points="900,450 960,450 920,700 870,700" fill="#FFFFFF" opacity={0.05} />
        </g>
        {/* warm interior glow spilling through glass */}
        <Glow x={960} y={580} r={420} o={0.3 * amb} />
        <polygon points="640,700 1320,700 1500,860 480,860" fill="#F6C87A" opacity={0.06 * amb} style={{ mixBlendMode: 'screen' }} />
        {/* price totem sign on the wall */}
        <rect x={1330} y={440} width={70} height={230} rx={8} fill={dawn ? '#3A3E58' : '#221D3C'} stroke={INK} strokeWidth={5} />
        <text x={1365} y={490} textAnchor="middle" fontFamily="monospace" fontSize={20} fill="#8FD3FF">99</text>
        <text x={1365} y={540} textAnchor="middle" fontFamily="monospace" fontSize={15} fill="#F2B95C">¢</text>
        {/* neon OPEN on the canopy edge */}
        <NeonOpen x={1180} y={318} w={380} flicker={fl} id={`${id}n`} off={dead || dark > 0.9} />
      </g>
      {/* pumps under the canopy */}
      {[860, 1080].map((px, i) => (
        <GasPump key={px} x={px} y={790} s={0.92} id={`${id}p${i}`} lit={dead ? 0 : 1} />
      ))}
      {/* light pools under canopy */}
      <ellipse cx={960} cy={800} rx={560} ry={60} fill="#FFE9B0" opacity={0.07 * amb} />
      {/* streetlamp at the far left of the lot */}
      <g transform="translate(240 640)">
        <line x1={0} y1={0} x2={0} y2={-260} stroke="#171330" strokeWidth={10} />
        <path d="M 0 -260 q 40 -18 74 -4" stroke="#171330" strokeWidth={9} fill="none" />
        <circle cx={76} cy={-258} r={12} fill={dead ? '#3A3630' : '#FFE9B0'} />
        {!dead ? <Glow x={76} y={-240} r={200} o={0.3 * amb} /> : null}
        <polygon points="76,-250 10,-40 -60,-40 60,-250" fill="#FFE9B0" opacity={0.05 * amb} style={{ mixBlendMode: 'screen' }} />
      </g>
      {/* falling snow over everything */}
      <Snow t={t} n={110} o={dawn ? 0.45 : 0.85} wind={dawn ? 14 : 34} />
      {/* vignette-ish cold grade handled by episode grade */}
    </g>
  );
};

// ---------- INTERIOR ----------

/**
 * GasStore — convenience-store interior. The back wall IS the storefront glass band
 * (x≈470–1330, y≈300–660): shots paint the outside through `GlassOut` children or rely on
 * `out` preset ('lot' default night lot, 'black' for blackout, 'dawn').
 * Counter along the right foreground, shelves mid-left, stockroom door on the right wall,
 * breaker panel + wall clock + fluorescent tubes overhead.
 */
export const GasStore: React.FC<{
  t?: number; id?: string;
  /** what's visible through the glass: preset exterior or custom node */
  out?: React.ReactNode;
  /** fluorescent state: 1 normal, 0 dead, <1 flickering */
  tubes?: number;
  neon?: number;
  /** 0..1 how dark the room is (blackout) */
  dark?: number;
  /** skip the built-in counter + desk lamp so the scene can draw them on a nearer depth plane */
  noCounter?: boolean;
}> = ({ t = 0, id = 'gs', out, tubes = 1, neon = 1, dark = 0, noCounter = false }) => {
  const flick = tubes >= 1 ? 1 : tubes <= 0 ? 0 : (Math.sin(t * 0.9) > -0.2 ? 1 : 0.15);
  const lite = Math.max(flick, 1 - dark);
  return (
    <g>
      {/* overscan base */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#171327" />
      {/* ceiling + back wall solid parts */}
      <rect x={-400} y={-400} width={2800} height={300} fill="#241F42" />
      <rect x={-400} y={-400} width={2800} height={300} fill="#1A1626" opacity={0.5} />
      {/* left wall */}
      <polygon points="-400,-400 470,-400 470,1080 -400,1080" fill="#2E2850" />
      <polygon points="-400,-400 470,-400 470,300 -400,180" fill="#3A3360" opacity={0.7} />
      {/* right wall */}
      <polygon points="1330,-400 2320,-400 2320,1080 1330,1080" fill="#262140" />
      <polygon points="1330,-400 2320,-400 2320,300 1330,180" fill="#322A58" opacity={0.7} />
      {/* back wall sections around the glass band */}
      <rect x={470} y={300} width={860} height={360} fill="#4A4480" opacity={0.0} />
      {/* glass band frame */}
      <g>
        {/* exterior visible through glass */}
        <rect x={480} y={310} width={840} height={350} fill="#101426" />
        {out}
        {/* mullions */}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={480 + i * 210 - 5} y={310} width={10} height={350} fill="#1A1626" />
        ))}
        <rect x={480} y={470} width={840} height={8} fill="#1A1626" />
        {/* door glass section darker */}
        <rect x={1180} y={310} width={140} height={350} fill="#0C101E" opacity={0.35} />
        {/* glass sheen */}
        <polygon points="500,310 600,310 540,660 480,660" fill="#FFFFFF" opacity={0.06} />
        <polygon points="760,310 810,310 770,660 730,660" fill="#FFFFFF" opacity={0.04} />
        {/* frame */}
        <rect x={472} y={302} width={856} height={366} fill="none" stroke="#141126" strokeWidth={10} />
      </g>
      {/* neon glow bleeding in from outside through the glass */}
      <Glow x={960} y={480} r={520} o={0.12 * neon * lite} kind="red" />
      <Glow x={700} y={520} r={380} o={0.14 * lite} />
      {/* floor: worn tiles in perspective */}
      <polygon points="-400,720 2320,720 2320,1080 -400,1080" fill="#3A3450" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line key={i} x1={960 + (i - 3) * 180} y1={720} x2={960 + (i - 3) * 620} y2={1080} stroke="#2A2440" strokeWidth={4} opacity={0.8} />
      ))}
      {[0, 1, 2].map((i) => (
        <line key={i} x1={-400} y1={800 + i * 110} x2={2320} y2={800 + i * 110} stroke="#2A2440" strokeWidth={3} opacity={0.5 - i * 0.1} />
      ))}
      {/* shelf units mid-left (gondola shelves) */}
      <g>
        {[0, 1, 2].map((lvl) => (
          <g key={lvl}>
            <rect x={120} y={400 + lvl * 110} width={330} height={14} fill="#5A4A3A" stroke={INK} strokeWidth={4} />
            <rect x={130} y={330 + lvl * 110} width={310} height={70} fill="#4A3E30" />
            {/* boxed goods */}
            {Array.from({ length: 7 }, (_, i) => {
              const cols = ['#B4543F', '#3E7A8C', '#C9A227', '#6E8C4A', '#8B7BB8', '#C97A4A', '#4A8C6A'];
              return <rect key={i} x={142 + i * 42} y={352 + lvl * 110} width={34} height={48} rx={3} fill={cols[(i + lvl * 3) % 7]} stroke={INK} strokeWidth={2.5} opacity={0.9} />;
            })}
          </g>
        ))}
        <rect x={110} y={390} width={350} height={360} fill="none" stroke={INK} strokeWidth={5} />
        {[0, 1, 2].map((lvl) => (
          <rect key={lvl} x={110} y={400 + lvl * 110} width={14} height={330 - lvl * 110} fill="#4A3E30" stroke={INK} strokeWidth={3} />
        ))}
      </g>
      {/* stockroom door — right wall, grey wood, dark hallway slit when ajar */}
      <g transform="translate(1700 430)">
        <rect x={-90} y={0} width={180} height={330} fill="#3A3F4A" stroke={INK} strokeWidth={6} />
        <rect x={-74} y={18} width={148} height={280} fill="#4A505E" stroke="#2A2E38" strokeWidth={4} />
        {/* planks */}
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={-74} y1={60 + i * 70} x2={74} y2={60 + i * 70} stroke="#2A2E38" strokeWidth={3} opacity={0.7} />
        ))}
        <circle cx={52} cy={175} r={8} fill="#8A93AE" stroke={INK} strokeWidth={3} />
        {/* darkness seeping under the door */}
        <rect x={-70} y={292} width={140} height={10} fill="#0A0C14" />
      </g>
      {/* breaker panel beside the stockroom door */}
      <g transform="translate(1560 480)">
        <rect x={-46} y={-60} width={92} height={140} rx={6} fill="#5A5E6A" stroke={INK} strokeWidth={5} />
        <rect x={-34} y={-46} width={68} height={56} rx={4} fill="#2A2E38" stroke="#14161E" strokeWidth={3} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={-26 + i * 22} y={-34} width={14} height={32} rx={3} fill={i === 0 && dark > 0.5 ? '#B4543F' : '#8A93AE'} stroke="#14161E" strokeWidth={2.5} transform={`rotate(${i === 1 ? 18 : 0} ${-19 + i * 22} -18)`} />
        ))}
        <text x={0} y={40} textAnchor="middle" fontFamily="monospace" fontSize={13} fill="#C9BFA8">FUSE</text>
      </g>
      {/* wall clock above the counter zone */}
      <g transform="translate(1500 300)">
        <circle r={34} fill="#F4EEE0" stroke={INK} strokeWidth={5} />
        <line x1={0} y1={4} x2={14} y2={-14} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <line x1={0} y1={4} x2={-6} y2={-24} stroke="#B4543F" strokeWidth={4} strokeLinecap="round" />
        <circle r={4} fill={INK} />
      </g>
      {/* fluorescent tubes on the ceiling */}
      {[0, 1, 2].map((i) => {
        const tx = 700 + i * 420;
        const thisFlick = i === 1 && tubes < 1 ? flick : lite;
        return (
          <g key={i} opacity={thisFlick}>
            <line x1={tx - 130} y1={250} x2={tx + 130} y2={250} stroke="#141126" strokeWidth={6} />
            <rect x={tx - 120} y={246} width={240} height={12} rx={6} fill="#FFF6DC" />
            <Glow x={tx} y={262} r={190} o={0.3 * thisFlick} />
          </g>
        );
      })}
      {lite > 0.2 ? <LightVeil id={`${id}veil`} lights={[[700, 270, 300], [1120, 270, 300], [1540, 320, 220], [960, 480, 380]]} o={0.34 * lite} /> : null}
      {/* counter — right foreground, facing the glass (skipped when the scene draws it on a nearer plane) */}
      {!noCounter ? (<>
      <g>
        <polygon points="960,700 1900,640 2320,780 960,860" fill="#4A3A2C" stroke={INK} strokeWidth={5} />
        <polygon points="960,700 1900,640 2320,780 960,860" fill="#000" opacity={0.15} />
        {/* counter top */}
        <polygon points="960,690 1900,632 2320,770 960,850" fill="#6E5638" stroke={INK} strokeWidth={5} />
        {/* register + landline + coffee + ledger on the counter */}
        <g transform="translate(1560 660)">
          <rect x={-70} y={-56} width={140} height={60} rx={8} fill="#8A4A3A" stroke={INK} strokeWidth={4} />
          <rect x={-52} y={-44} width={104} height={30} rx={4} fill="#1E1A26" />
          <text x={0} y={-22} textAnchor="middle" fontFamily="monospace" fontSize={14} fill="#8FD3FF">$0.00</text>
          <rect x={-30} y={-12} width={60} height={8} rx={3} fill="#3A2A20" />
        </g>
        {/* black landline phone */}
        <g transform="translate(1760 640)">
          <rect x={-58} y={-34} width={116} height={36} rx={10} fill="#1C1A22" stroke="#000" strokeWidth={3} />
          <rect x={-40} y={-24} width={80} height={14} rx={4} fill="#2A2836" />
          <path d="M -58 -26 q -30 -8 -34 -30" fill="none" stroke="#1C1A22" strokeWidth={6} strokeLinecap="round" />
        </g>
        {/* glass coffee carafe */}
        <g transform="translate(1680 628)">
          <path d="M -18 -40 L 18 -40 L 12 6 L -12 6 Z" fill="#BFE3F0" opacity={0.55} stroke={INK} strokeWidth={3} />
          <path d="M -14 -34 L 14 -34 L 10 -4 L -10 -4 Z" fill="#5A3A22" opacity={0.85} />
          <path d="M 12 -30 q 14 4 10 18" fill="none" stroke="#BFE3F0" opacity={0.6} strokeWidth={4} />
          {[0, 1].map((i) => (
            <path key={i} d={`M ${-6 + i * 12} -52 q ${i ? 6 : -6} -12 0 -22`} stroke="#FFFFFF" strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.4 + 0.15 * Math.sin(t * 0.1 + i)} />
          ))}
        </g>
        {/* leather ledger */}
        <g transform="translate(1420 646) rotate(-4)">
          <rect x={-64} y={-26} width={128} height={34} rx={6} fill="#5A3A24" stroke={INK} strokeWidth={4} />
          <rect x={-56} y={-20} width={112} height={22} rx={3} fill="#F4EEE0" opacity={0.9} />
          <line x1={-44} y1={-12} x2={44} y2={-12} stroke="#3A3448" strokeWidth={2.5} />
          <line x1={-44} y1={-4} x2={30} y2={-4} stroke="#3A3448" strokeWidth={2.5} />
        </g>
      </g>
      {/* small desk lamp on the counter (the practical that survives the blackout) */}
      <g transform="translate(1200 668)">
        <rect x={-30} y={-10} width={60} height={12} rx={4} fill="#3A3448" stroke={INK} strokeWidth={3} />
        <path d="M 0 -10 L 0 -44 L 26 -52" stroke="#3A3448" strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M 18 -62 L 44 -52 L 30 -34 L 12 -44 Z" fill="#2E6E5A" stroke={INK} strokeWidth={3} />
        <Glow x={30} y={-30} r={120} o={0.35 * (1 - dark * 0.9)} />
      </g>
      </>) : null}
      {/* dusty floor corner shadow + grime */}
      <ellipse cx={500} cy={980} rx={300} ry={60} fill="#0E0C1E" opacity={0.4} />
      <ellipse cx={2100} cy={1020} rx={260} ry={50} fill="#0E0C1E" opacity={0.35} />
    </g>
  );
};

/** Default exterior through the storefront glass — night lot seen from inside. */
export const LotThroughGlass: React.FC<{ t?: number; neon?: number; dark?: number; dawn?: boolean; truck?: boolean; figure?: 'none' | 'maya' | 'rainman' }> = ({
  t = 0, neon = 1, dark = 0, dawn = false, truck = false, figure = 'none',
}) => {
  const skyg = dawn ? '#3A3A6E' : '#101426';
  return (
    <g>
      <rect x={480} y={310} width={840} height={350} fill={skyg} />
      {!dawn ? <Snow t={t} n={40} o={0.6 * (1 - dark)} wind={30} x0={480} y0={310} w={840} h={350} /> : null}
      {/* distant snow field + road hint */}
      <rect x={480} y={520} width={840} height={140} fill={dawn ? '#A8B4D4' : '#5A6490'} opacity={0.8} />
      <rect x={480} y={600} width={840} height={60} fill={dawn ? '#3A3E52' : '#23253A'} />
      {/* neon wash from outside */}
      <rect x={480} y={310} width={840} height={350} fill="#FF3B30" opacity={0.05 * neon * (1 - dark)} style={{ mixBlendMode: 'screen' }} />
      {truck ? (
        <g transform="translate(700 560) scale(0.5)">
          <BlackTruck x={0} y={0} s={1} lights={dark > 0.5 ? 0 : 1} id="gt" />
        </g>
      ) : null}
      {figure !== 'none' ? (
        <g transform={`translate(${figure === 'maya' ? 1080 : 980} 560)`}>
          <ellipse cx={0} cy={4} rx={40} ry={8} fill="#000" opacity={0.4} />
          <rect x={-16} y={-120} width={32} height={120} rx={10} fill={figure === 'maya' ? '#8E2F3C' : '#C9A227'} stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={-140} r={20} fill={figure === 'maya' ? '#E8C4AC' : '#D8C4AC'} stroke={INK} strokeWidth={4} />
          {figure === 'rainman' ? <path d="M -20 -150 Q 0 -180 20 -150 L 16 -138 L -16 -138 Z" fill="#C9A227" stroke={INK} strokeWidth={3} /> : null}
        </g>
      ) : null}
      {/* condensation fog at glass edges */}
      <rect x={480} y={310} width={30} height={350} fill="#DCE8F4" opacity={0.06} />
      <rect x={1290} y={310} width={30} height={350} fill="#DCE8F4" opacity={0.06} />
    </g>
  );
};

// ---------- STOCKROOM HALL ----------

/**
 * StockHall — narrow corridor behind the store: flickering tube, grey door at the far end,
 * shelves of boxes, hanging bare bulb. `doorGlow` 0..1 = something moving behind the door.
 */
export const StockHall: React.FC<{ t?: number; id?: string; dark?: number; doorGlow?: number; ajar?: boolean }> = ({
  t = 0, id = 'sh', dark = 0, doorGlow = 0, ajar = false,
}) => {
  const flick = (Math.sin(t * 0.7) > -0.35 ? 1 : 0.1) * (1 - dark * 0.85);
  const w2 = { x0: 760, x1: 1160, y0: 300, y1: 720 };
  return (
    <g>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0E0C16" />
      {/* corridor walls converging to the door */}
      <polygon points="-400,-400 760,-400 1160,-400 2320,-400 2320,1080 1160,720 760,720 -400,1080" fill="#241F3A" />
      <polygon points="-400,-400 760,-400 1160,-400 2320,-400 2320,-400 1160,300 760,300 -400,300" fill="#1A1628" />
      {/* floor */}
      <polygon points="-400,720 760,720 1160,720 2320,720 2320,1080 -400,1080" fill="#1E1A30" />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={960 - 500 + i * 60} y1={720} x2={960 + 500 + i * 60} y2={720} stroke="#141020" strokeWidth={3} opacity={0.6} />
      ))}
      <line x1={760} y1={720} x2={1160} y2={720} stroke="#0E0C18" strokeWidth={6} />
      {/* far door */}
      <g>
        <rect x={830} y={380} width={260} height={340} fill="#2E3444" stroke={INK} strokeWidth={7} />
        <rect x={852} y={402} width={216} height={296} fill={doorGlow > 0 ? '#0A0C10' : '#3A4152'} stroke="#1E222E" strokeWidth={4} />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={852} y1={470 + i * 76} x2={1068} y2={470 + i * 76} stroke="#1E222E" strokeWidth={3} opacity={0.8} />
        ))}
        <circle cx={1040} cy={560} r={9} fill="#8A93AE" stroke={INK} strokeWidth={3} />
        {doorGlow > 0 ? <rect x={852} y={402} width={216} height={296} fill="#0A0E18" opacity={doorGlow * 0.6} /> : null}
        {ajar ? (
          <g>
            <polygon points="852,402 960,430 960,700 852,680" fill="#05070C" />
            <polygon points="852,402 960,430 950,440 852,410" fill="#4A505E" opacity={0.6} />
          </g>
        ) : null}
      </g>
      {/* flickering tube */}
      <g opacity={flick}>
        <line x1={700} y1={250} x2={1220} y2={250} stroke="#141126" strokeWidth={6} />
        <rect x={780} y={244} width={360} height={12} rx={6} fill="#EAF2FF" opacity={0.9} />
        <Glow x={960} y={270} r={300} o={0.4} />
      </g>
      {/* hanging bare bulb */}
      <line x1={960} y1={250} x2={960} y2={330} stroke="#141126" strokeWidth={4} />
      <circle cx={960} cy={340} r={12} fill="#FFE9B0" opacity={flick} />
      {flick > 0.3 ? <Glow x={960} y={345} r={160} o={0.35 * flick} /> : null}
      {/* shelves of boxes along the left wall */}
      <g>
        {[0, 1].map((lvl) => (
          <rect key={lvl} x={120 + lvl * 40} y={480 + lvl * 120} width={380} height={12} fill="#3A3448" stroke="#14101E" strokeWidth={4} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={140 + i * 88} y={390 + (i % 2) * 8} width={64} height={90} fill="#4A3E30" stroke="#14101E" strokeWidth={4} />
        ))}
      </g>
      {/* barrels right wall */}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${1900 - i * 110} 880)`}>
          <rect x={-40} y={-110} width={80} height={110} rx={10} fill="#3E4A56" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={-110} rx={40} ry={8} fill="#2A3440" stroke={INK} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};


