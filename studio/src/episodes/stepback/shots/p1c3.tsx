import React from 'react';
import { ShotMap, ShotProps, Pose, Schematic, SchLabel, SCH } from '../../../engine';
import * as K from './common';

// Scene p1c3 — "Welcome to Northbridge High": the ironic rule tour (gum in class, sleeping through
// history, pajama pants at assembly), then THE RULE itself: floorboards, step back = rewind to 7 AM.
// P1S15–P1S24. Sets: Gate, Cls x2, Gym stage, Hall, two Schematic diagrams, one feet insert.

const { Gate, Hall, Gym, Cls, Hero, LEO, SAM, MAYA, TEACHER, SENIOR, SchoolDesk, Kid, KIDS, TitleCard, Tag, FloatLabel, IconTag, IC, SnapFlash, DrawOn, Sparkle, camT, kf, clamp, lerp, easeOut, easeInOut, backOut, settle, poseAt, faceAt, walkPose, walkPhase, idle, INK, CREAM } = K;

// ---------- shared bits ----------
/** Pajama pants worn over the rig's legs: drawn in the same translate/scale as the Hero
 *  (pose origin = hip line, legs run local y 0..140, feet at +140). */
const PajamaPants: React.FC<{ x: number; y: number; s: number; top?: string; leg?: string }> = ({ x, y, s, top = '#BFE0F0', leg = '#9CC8E4' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* seat + waistband */}
    <rect x={-54} y={-38} width={108} height={52} rx={20} fill={top} stroke={INK} strokeWidth={4} />
    <rect x={-52} y={-52} width={104} height={22} rx={10} fill={top} stroke={INK} strokeWidth={4} />
    <circle cx={-14} cy={-41} r={4} fill={INK} opacity={0.5} />
    <circle cx={14} cy={-41} r={4} fill={INK} opacity={0.5} />
    {/* legs */}
    {[-1, 1].map((sd) => (
      <g key={sd}>
        <rect x={sd * 28 - 24} y={-16} width={48} height={140} rx={18} fill={leg} stroke={INK} strokeWidth={4} />
        {/* pajama dots */}
        {[20, 52, 84].map((dy, i) => (
          <circle key={i} cx={sd * 28 + (i % 2 ? 9 : -9)} cy={dy} r={5} fill="#FFFFFF" opacity={0.55} />
        ))}
        {/* cuff */}
        <rect x={sd * 28 - 24} y={108} width={48} height={24} rx={10} fill={top} stroke={INK} strokeWidth={3.5} />
      </g>
    ))}
  </g>
);

/** A little "Z" that rises and fades, looped. */
const Zzz: React.FC<{ x: number; y: number; t: number; i?: number }> = ({ x, y, t, i = 0 }) => {
  const p = (t * 1.1 + i * 17) % 51;
  const o = Math.sin((p / 51) * Math.PI);
  return (
    <text x={x + p * 1.4} y={y - p * 5.2} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontWeight={700}
      fontSize={34 + i * 16 + p * 0.5} fill={CREAM} opacity={o * 0.9} stroke={INK} strokeWidth={4} paintOrder="stroke">Z</text>
  );
};

/** One sneaker, toe pointing `dir` (1 = right). x,y = sole centre-bottom. */
const Sneaker: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1; c?: string }> = ({ x, y, s = 1, dir = 1, c = '#3A3446' }) => (
  <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
    <rect x={-72} y={-16} width={152} height={18} rx={9} fill="#221E2A" stroke={INK} strokeWidth={4} />
    <path d="M -66 -16 L -58 -52 Q -30 -66 8 -60 L 66 -50 Q 78 -46 78 -34 L 78 -16 Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -30 -56 L -6 -44 M -14 -60 L 12 -46" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
    <rect x={30} y={-62} width={34} height={10} rx={5} fill="#F6EFDF" opacity={0.85} />
  </g>
);

// ---------- P1S15 "Welcome to Northbridge High." — gate arrival + title ----------
export const P1S15: React.FC<ShotProps> = ({ t, len }) => {
  const x = lerp(360, 1120, easeInOut(clamp(t / (len * 0.82))));
  const walk = walkPose(x, walkPhase(x, 360, 1.0), 915, 1.0, { expr: 'happy' });
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 990]]), kf(t, [[0, 560], [len, 545]]), kf(t, [[0, 1.06], [len, 1.16]]))}>
      <Gate t={t} open={0.4} />
      <Hero look={LEO} pose={walk} rimId="rimR" shadow={0.5} />
      {/* two birds crossing the sky */}
      {[0, 1].map((k) => {
        const bx = 250 + ((t * 2.4 + k * 950) % 2100);
        const by = 240 + k * 85 + Math.sin(t / 18 + k * 2) * 12;
        return (
          <path key={k} d={`M ${bx} ${by} q 10 -10 20 0 q 10 -10 20 0`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
        );
      })}
      <TitleCard t={t} lines={['WELCOME TO', 'NORTHBRIDGE HIGH']} accent="NORTHBRIDGE" accentT={52} y={165} size={100} />
      <Tag x={960} y={830} t={t - 60} text="7:00 AM — EVERY DAY" />
    </g>
  );
};

// ---------- P1S16 "You can chew gum in class." — gum bubble insert ----------
export const P1S16: React.FC<ShotProps> = ({ t, len }) => {
  const X = 720;
  const pose = poseAt(t, [
    { f: 0, p: idle(X, 842, 1.0, { yaw: 0.25, look: 0.35, ...faceAt(t, [[0, 'happy'], [len * 0.7, 'smug']]) }) },
    { f: len * 0.5, p: { headTilt: 4, armR: { a: 30, b: -20 } } },
    { f: len, p: { headTilt: 0 } },
  ]);
  pose.headTilt += Math.sin(t / 4.5) * 3; // chewing bob
  // gum bubble: grows in, pulses, POPS near the end
  const inK = easeOut(clamp((t - 3) / 7));
  const pop = t > 41 ? clamp((t - 41) / 4) : 0;
  const bs = Math.max(0.01, backOut(inK) * (1 - pop));
  const br = 24 + Math.sin(t / 3.2) * 4 + pop * 14;
  const bx = pose.x + 54;
  const by = pose.y - 168;
  return (
    <g transform={camT(880, 615, 1.45)}>
      <Cls t={t} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      {/* desk in front of him */}
      <SchoolDesk x={X} />
      {/* the gum bubble */}
      {inK > 0 ? (
        <g transform={`translate(${bx} ${by}) scale(${bs})`} opacity={clamp(inK * 2) * (1 - pop * 0.4)}>
          <ellipse cx={0} cy={0} rx={br} ry={br * 0.82} fill="#F2A0B5" stroke={INK} strokeWidth={4} />
          <ellipse cx={-br * 0.3} cy={-br * 0.28} rx={br * 0.28} ry={br * 0.18} fill="#FBD0DC" />
        </g>
      ) : null}
      {/* pop burst */}
      {pop > 0 && pop < 1 ? (
        <g transform={`translate(${bx} ${by})`} opacity={1 - pop}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            return <circle key={i} cx={Math.cos(a) * (30 + pop * 60)} cy={Math.sin(a) * (30 + pop * 60)} r={7 * (1 - pop) + 2} fill="#F2A0B5" stroke={INK} strokeWidth={3} />;
          })}
        </g>
      ) : null}
      {/* classmate turning to stare */}
      <Kid x={1180} y={815} s={0.62} look={KIDS[1]} turn={easeOut(clamp((t - 30) / 10))} t={t} />
      <Tag x={960} y={260} t={t - 44} text="GUM: STILL LEGAL" />
    </g>
  );
};

// ---------- P1S17 "You can sleep through history." — slumped on the desk ----------
export const P1S17: React.FC<ShotProps> = ({ t, len }) => {
  const X = 720;
  // tilt ~62° folds him forward so his head lands on the desk top (~y 750)
  const pose = poseAt(t, [
    { f: 0, p: idle(X, 842, 1.0, { tilt: 58, headTilt: 14, yaw: 0.15, armL: { a: 70, b: -35 }, armR: { a: 75, b: -30 }, legL: { a: -14, b: 10 }, legR: { a: 10, b: 14 }, ...faceAt(t, [[0, 'tired']]) }) },
    { f: len * 0.6, p: { headTilt: 18, sway: 4 } },
    { f: len, p: { headTilt: 14, sway: -3 } },
  ]);
  return (
    <g transform={camT(880, 615, 1.5)}>
      <Cls t={t} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.4} />
      {/* desk AFTER the hero so it hides his lap — he is asleep ON it */}
      <SchoolDesk x={940} />
      {/* book + pencil on the desk */}
      <g transform="translate(1060 762) rotate(-4)">
        <rect x={-52} y={-16} width={104} height={32} rx={4} fill="#3E5A8C" stroke={INK} strokeWidth={3.5} />
        <rect x={-44} y={-11} width={88} height={22} rx={2} fill={CREAM} stroke={INK} strokeWidth={2} />
      </g>
      {/* pencil on the desk edge */}
      <g transform="translate(1150 748) rotate(18) scale(0.8)">
        <rect x={-70} y={-9} width={120} height={18} fill="#F2C94C" stroke={INK} strokeWidth={3} />
        <path d="M -84 -9 L -104 0 L -84 9 Z" fill={CREAM} stroke={INK} strokeWidth={3} />
        <path d="M -104 0 L -94 -3.4 L -94 3.4 Z" fill={INK} />
        <rect x={-70} y={-9} width={14} height={18} fill="#E88A8A" stroke={INK} strokeWidth={3} />
      </g>
      {/* Zzz rising off his head (~world 900,690) */}
      {[0, 1, 2].map((i) => <Zzz key={i} x={905 + i * 26} y={700 - i * 18} t={t} i={i} />)}
      <Tag x={420} y={270} t={t - 20} text="HISTORY: SKIPPED" />
    </g>
  );
};

// ---------- P1S18 "pajama pants to an assembly" — Leo on the gym stage ----------
export const P1S18: React.FC<ShotProps> = ({ t, len }) => {
  const leo = poseAt(t, [
    { f: 0, p: idle(960, 448, 0.9, { ...faceAt(t, [[0, 'tired'], [len * 0.6, 'happy']]), armL: { a: 12, b: -10 }, armR: { a: 12, b: -10 }, sway: 0 }) },
    { f: len, p: { sway: 8, headTilt: 3 } },
  ]);
  const maya = poseAt(t, [
    { f: 0, p: idle(690, 452, 0.82, { ...faceAt(t, [[0, 'shock'], [len * 0.55, 'happy']]), headTilt: -6, look: -0.4 }) },
    { f: len, p: { headTilt: 2 } },
  ]);
  const teach = poseAt(t, [
    { f: 0, p: idle(1230, 455, 0.8, { ...faceAt(t, [[0, 'smug']]), yaw: -0.3, armR: { a: 25, b: -15 }, look: -0.5 }) },
    { f: len * 0.5, p: { armR: { a: 60, b: -30 }, headTilt: -5 } },
    { f: len, p: { armR: { a: 40, b: -20 }, headTilt: 0 } },
  ]);
  return (
    <g transform={camT(960, 505, kf(t, [[0, 1.4], [len, 1.52]]))}>
      <Gym t={t} />
      {/* stage-top trio */}
      <Hero look={MAYA} pose={maya} rimId="rimL" shadow={0.4} />
      <Hero look={TEACHER} pose={teach} rimId="rimR" shadow={0.4} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.4} />
      {/* THE pajama pants — over the rig's legs */}
      <PajamaPants x={leo.x} y={leo.y} s={leo.scale} />
      {/* sleepy nightcap */}
      <g transform={`translate(${leo.x + 6} ${leo.y - 240 * leo.scale}) rotate(${leo.headTilt})`} opacity={clamp((t - 8) / 10)}>
        <path d="M -34 -6 Q -30 -44 6 -52 Q 40 -46 38 -8 Q 20 -22 -2 -20 Q -24 -18 -34 -6 Z" fill="#BFE0F0" stroke={INK} strokeWidth={4} />
        <circle cx={4} cy={-56} r={10} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      </g>
      <Tag x={960} y={190} t={t - 16} text="PAJAMA PANTS = OK" mark="check" markT={30} />
    </g>
  );
};

// ---------- P1S19 "The principal doesn't care..." — dismissive teacher, worried Leo ----------
export const P1S19: React.FC<ShotProps> = ({ t, len }) => {
  const teach = poseAt(t, [
    { f: 0, p: idle(1240, 868, 1.02, { yaw: 0.35, look: -0.4, headTilt: -6, ...faceAt(t, [[0, 'smug'], [len * 0.55, 'cool']]), armR: { a: 30, b: -20 }, armL: { a: 15, b: -10 } }) },
    { f: len * 0.45, p: { armR: { a: 165, b: -35 }, headTilt: -10 } }, // the wave-off
    { f: len * 0.7, p: { armR: { a: 120, b: -30 }, headTilt: -4 } },
    { f: len, p: { armR: { a: 40, b: -20 }, headTilt: 0 } },
  ]);
  const leo = poseAt(t, [
    { f: 0, p: idle(600, 880, 0.98, { yaw: -0.3, look: 0.5, ...faceAt(t, [[0, 'worried'], [len * 0.6, 'tired']]), armL: { a: 20, b: -14 }, armR: { a: 25, b: -18 }, headTilt: 5 }) },
    { f: len, p: { headTilt: 9, sway: -5 } },
  ]);
  const sx = kf(t, [[0, 1780], [len, 1450]]);
  const senior = walkPose(sx, walkPhase(sx, 1780, 0.9), 905, 0.9, { expr: 'cool', yaw: -0.5 });
  return (
    <g transform={camT(kf(t, [[0, 985], [len, 955]]), 580, kf(t, [[0, 1.1], [len, 1.18]]))}>
      <Hall t={t} />
      <Hero look={TEACHER} pose={teach} rimId="rimR" shadow={0.5} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      <Hero look={SENIOR} pose={{ ...senior, facing: -1 }} rimId="rimL" shadow={0.5} />
      <IconTag x={600} y={640} t={t - 55} icon={IC.frown} color="#FF9A8A" />
      <IconTag x={1240} y={660} t={t - 20} icon={IC.cool} />
      <Tag x={960} y={210} t={t - 95} text="PRINCIPAL: UNBOTHERED" />
    </g>
  );
};

// ---------- P1S20 "only one rule... built right into the floorboards" — THE diagram ----------
export const P1S20: React.FC<ShotProps> = ({ t, len }) => {
  // plank seams staggered so the floor draws itself board by board
  const seams = [0, 1, 2, 3, 4, 5, 6, 7];
  const stamp = backOut(clamp((t - 46) / 12));
  const thud = t > 56 ? Math.exp(-(t - 56) / 9) : 0;
  return (
    <g transform={camT(955, 548, 1.04)}>
      <Schematic t={t} id="p1c3a" />
      {/* THE floor: stacked boards with staggered seams */}
      {[0, 1, 2, 3].map((r) => {
        const y = 690 + r * 82;
        return (
          <g key={r}>
            <DrawOn d={`M 240 ${y} L 1680 ${y}`} t={t - r * 9} dur={16} color={SCH.dim} width={4} />
            {seams.map((s) => {
              const sx = 300 + ((s * 197 + r * 96) % 1300);
              return <DrawOn key={s} d={`M ${sx} ${y} L ${sx} ${y + 82}`} t={t - r * 9 - 4 - (s % 3)} dur={8} color={SCH.grid} width={4} />;
            })}
          </g>
        );
      })}
      {/* the rule board glows */}
      <rect x={240} y={772} width={1440} height={82} fill={SCH.live} opacity={0.06 + 0.05 * Math.sin(t / 12)} />
      <DrawOn d="M 240 772 L 1680 772 M 240 854 L 1680 854" t={t - 30} dur={14} color={SCH.live} width={5} />
      {/* the boot print stamps into the board */}
      <g transform={`translate(960 ${813 + thud * 4}) scale(${Math.max(0.01, stamp)})`} opacity={clamp((t - 46) / 6)}>
        <ellipse cx={0} cy={26} rx={96} ry={22} fill={SCH.line} opacity={0.9} />
        <ellipse cx={0} cy={-8} rx={62} ry={34} fill={SCH.line} opacity={0.9} />
        <rect x={-14} y={-58} width={28} height={26} rx={10} fill={SCH.line} opacity={0.9} />
        <path d="M -58 -30 Q 0 -52 58 -30" fill="none" stroke={SCH.ground} strokeWidth={5} />
      </g>
      {/* thud ticks */}
      {thud > 0.05 ? (
        <g transform="translate(960 830)" opacity={thud} stroke={SCH.glow} strokeWidth={6} strokeLinecap="round">
          {[-1, 1].map((sd) => [0, 1, 2].map((i) => (
            <line key={`${sd}${i}`} x1={sd * (150 + i * 26)} y1={-60 + i * 8} x2={sd * (185 + i * 26)} y2={-60 + i * 8} />
          )))}
        </g>
      ) : null}
      {/* the rewind arrow under the floor */}
      <DrawOn d="M 1520 985 Q 960 1052 430 985" t={t - 72} dur={22} color={SCH.live} width={7} />
      {t > 96 ? <path d="M 468 968 L 408 985 L 468 1002 Z" fill={SCH.live} /> : null}
      <SchLabel x={960} y={180} t={t - 100} text="ONE RULE" size={76} color={SCH.live} />
      <SchLabel x={960} y={238} t={t - 112} text="built right into the floorboards" size={36} color={SCH.dim} />
      <SchLabel x={960} y={940} t={t - 88} text="step back = rewind" size={40} color={SCH.line} />
    </g>
  );
};

// ---------- P1S21 "step backward... day rewinds to 7:00 AM" — foot + clock ----------
export const P1S21: React.FC<ShotProps> = ({ t, len }) => {
  const LOCK = 148;
  const step = easeInOut(clamp((t - 8) / 36));
  const bx = lerp(1260, 800, step); // the foot travels BACK (left)
  const landed = t > 46;
  const wa = t < LOCK ? -t * 13 : -1800;           // minute hand spins backward, locks at 12
  const ha = t < LOCK ? -t * 1.7 : 210;            // hour hand lands on 7
  const spinArc = clamp((t - 55) / 22);
  return (
    <>
    <g transform={camT(970, 572, 1.05)}>
      <Schematic t={t} id="p1c3b" />
      {/* floor strip */}
      <DrawOn d="M 180 890 L 1720 890" t={t - 2} dur={18} color={SCH.line} width={6} />
      <DrawOn d="M 180 955 L 1720 955" t={t - 6} dur={18} color={SCH.dim} width={4} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <DrawOn key={i} d={`M ${260 + i * 190} 890 L ${250 + i * 190} 955`} t={t - 10 - i} dur={8} color={SCH.grid} width={4} />
      ))}
      {/* the stepping-back sneaker */}
      <ellipse cx={bx} cy={962} rx={landed ? 105 : 120} ry={12} fill="#000" opacity={landed ? 0.3 : 0.18} />
      <g transform={`translate(${bx} 945) rotate(${landed ? settle(t - 46, 4, 1.2, 7) : -6})`}>
        <Sneaker x={0} y={0} s={1.15} dir={-1} />
      </g>
      {/* the rewind arrow above the step */}
      <DrawOn d="M 1250 845 L 845 845" t={t - 52} dur={18} color={SCH.live} width={6} />
      {t > 72 ? <path d="M 878 830 L 832 845 L 878 860 Z" fill={SCH.live} /> : null}
      <SchLabel x={1050} y={800} t={t - 30} text="STEP BACK" size={38} color={SCH.line} />
      {/* the clock that eats the day */}
      <g transform="translate(1500 385)">
        <circle r={118} fill="#F6EFE3" stroke={SCH.line} strokeWidth={7} />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={Math.sin(a) * 96} y1={-Math.cos(a) * 96} x2={Math.sin(a) * 106} y2={-Math.cos(a) * 106} stroke={SCH.dim} strokeWidth={5} />;
        })}
        {/* rewind arc around the rim */}
        {spinArc > 0 ? (
          <path d="M 0 -118 A 118 118 0 1 0 0 118" fill="none" stroke={SCH.live} strokeWidth={7}
            strokeDasharray={740} strokeDashoffset={740 * (1 - spinArc)} strokeLinecap="round" />
        ) : null}
        <g transform={`rotate(${wa})`}><line x1={0} y1={10} x2={0} y2={-92} stroke={SCH.line} strokeWidth={8} strokeLinecap="round" /></g>
        <g transform={`rotate(${ha})`}><line x1={0} y1={8} x2={0} y2={-62} stroke={SCH.line} strokeWidth={11} strokeLinecap="round" /></g>
        <circle r={10} fill={SCH.live} />
      </g>
      <SchLabel x={1500} y={575} t={t - 132} text="7:00 AM" size={72} color={SCH.live} />
      <SchLabel x={480} y={330} t={t - 14} text="YOUR WHOLE DAY" size={42} color={SCH.dim} />
      <SchLabel x={480} y={385} t={t - 24} text="rewinds" size={56} color={SCH.line} />
    </g>
    {/* the snap moment — screen-space sibling after the camera group */}
    <SnapFlash p={clamp((t - LOCK - 4) / 13)} />
    </>
  );
};

// ---------- P1S22 "your aching feet" — low close-up on the shoes ----------
export const P1S22: React.FC<ShotProps> = ({ t, len }) => {
  const wob = Math.sin(t / 9);
  const feet: [number, number][] = [[890 + wob * 7, 1], [1030 - wob * 7, -1]];
  return (
    <g transform={camT(960, 818, 2.3)}>
      <Hall t={t} />
      {/* pant legs coming down from off-frame */}
      {feet.map(([fx], i) => (
        <g key={i}>
          <rect x={fx - 55} y={520} width={110} height={430} fill="#2E3A5C" stroke={INK} strokeWidth={5} />
          <rect x={fx - 45} y={520} width={9} height={430} fill="#222B47" opacity={0.7} />
        </g>
      ))}
      {/* shoes */}
      {feet.map(([fx, d], i) => (
        <g key={'s' + i}>
          <Sneaker x={fx} y={1010} s={1.05} dir={d > 0 ? -1 : 1} c="#4A4258" />
          {/* ache marks */}
          {[0, 1, 2].map((j) => (
            <line key={j} x1={fx - 60 + j * 55} y1={930 - j * 6} x2={fx - 44 + j * 55} y2={946 - j * 6}
              stroke="#FF8A5A" strokeWidth={7} strokeLinecap="round" opacity={0.35 + 0.55 * Math.abs(Math.sin(t / 4 + j * 1.7))} />
          ))}
        </g>
      ))}
      {/* sweat drops falling past frame */}
      {[0, 1, 2].map((i) => {
        const f = ((t * 4.5 + i * 43) % 320) / 320;
        return <path key={i} d={`M ${880 + i * 90} ${600 + f * 420} q 8 12 0 20 q -8 -8 0 -20`} fill="#9EC8E8" opacity={0.7 * (1 - f * 0.4)} />;
      })}
      <FloatLabel x={700} y={640} t={t - 22} text="OUCH." size={64} color="#FF9A8A" />
      <Tag x={1300} y={640} t={t - 48} text="ACHING FEET" />
      <Tag x={640} y={620} t={t - 60} text="MEMORIES: KEPT" />
    </g>
  );
};

// ---------- P1S23 "every ounce of your regret" — cloud + rain over Leo ----------
export const P1S23: React.FC<ShotProps> = ({ t, len }) => {
  const leo = poseAt(t, [
    { f: 0, p: idle(960, 872, 1.08, { ...faceAt(t, [[0, 'worried'], [len * 0.6, 'tired']]), headTilt: 8, yaw: 0.1, armL: { a: 22, b: -16 }, armR: { a: 26, b: -18 } }) },
    { f: len, p: { tilt: 7, headTilt: 13, sway: -6 } },
  ]);
  const rain = [0, 1, 2, 3, 4, 5, 6];
  return (
    <g transform={camT(960, 575, 1.14)}>
      <Hall t={t} />
      {/* grey weight over the scene */}
      <rect x={-400} y={-400} width={2720} height={1900} fill="#0E0A1C" opacity={0.26} />
      <Hero look={LEO} pose={leo} rimId="rimR" shadow={0.5} />
      {/* the regret cloud */}
      <g transform={`translate(960 ${478 + Math.sin(t / 22) * 7})`}>
        <ellipse cx={-60} cy={10} rx={86} ry={40} fill="#4A4458" stroke={INK} strokeWidth={4} />
        <ellipse cx={40} cy={-8} rx={96} ry={48} fill="#4A4458" stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={26} rx={120} ry={34} fill="#3A3448" stroke={INK} strokeWidth={4} />
        <ellipse cx={60} cy={22} rx={40} ry={20} fill="#2E2838" />
      </g>
      {/* rain */}
      {rain.map((i) => {
        const f = ((t * 5.5 + i * 47) % 300) / 300;
        const rx = 800 + i * 52;
        const ry = 560 + f * 380;
        return <line key={i} x1={rx} y1={ry - 20} x2={rx - 8} y2={ry + 6} stroke="#7FA8C8" strokeWidth={5} strokeLinecap="round" opacity={0.6 * (1 - f * 0.5)} />;
      })}
      <Tag x={960} y={220} t={t - 18} text="REGRET: 100%" />
    </g>
  );
};

// ---------- P1S24 "Everyone else, they reset completely." — the hallway snap ----------
const resetPose = (x: number, y: number, s: number, messy: Partial<Pose>, freshExpr: Pose['expr'], t: number): Pose =>
  poseAt(t, [
    { f: 0, p: idle(x, y, s, messy) },
    { f: 42, p: {} },
    { f: 48, p: { yaw: 0, headTilt: 0, tilt: 0, look: 0, sway: 0, armL: { a: 10, b: -8 }, armR: { a: 10, b: -8 }, legL: { a: -8, b: 0 }, legR: { a: 8, b: 0 }, ...faceAt(t, [[48, freshExpr]]) }, ease: easeOut },
  ]);

export const P1S24: React.FC<ShotProps> = ({ t, len }) => {
  const cast: [typeof SAM, number, number, number, Partial<Pose>, Pose['expr']][] = [
    [SAM, 380, 878, 0.95, { yaw: 0.55, look: 0.5, headTilt: -10, armR: { a: 165, b: -20 }, expr: 'shock' }, 'neutral'],
    [MAYA, 620, 884, 0.92, { yaw: -0.45, look: -0.5, headTilt: 9, armL: { a: 155, b: -25 }, expr: 'worried' }, 'happy'],
    [SENIOR, 860, 874, 1.0, { yaw: 0.6, tilt: -8, headTilt: -14, armL: { a: 45, b: -85 }, expr: 'dizzy' }, 'cool'],
    [TEACHER, 1240, 880, 1.0, { yaw: -0.4, look: -0.4, headTilt: 7, armR: { a: 125, b: -45 }, expr: 'oops' }, 'smug'],
  ];
  return (
    <g transform={camT(960, 580, kf(t, [[0, 1.08], [len, 1.17]]))}>
      <Hall t={t} />
      {cast.map(([look, x, y, s, messy, fresh], i) => (
        <g key={i}>
          <Hero look={look} pose={resetPose(x, y, s, messy, fresh, t)} rimId={i % 2 ? 'rimL' : 'rimR'} shadow={0.5} />
          <Sparkle x={x} y={y - 260 * s} t={t - 46 - i * 4} s={1.4} />
        </g>
      ))}
      {/* Leo is the exception — he does NOT reset */}
      <Hero look={LEO} pose={idle(1560, 884, 0.95, { ...faceAt(t, [[0, 'tired'], [len * 0.5, 'worried']]), look: -0.6, headTilt: 7, armL: { a: 18, b: -12 }, armR: { a: 22, b: -14 } })} rimId="rimR" shadow={0.5} />
      {/* the stamp */}
      {t > 44 ? (
        <g transform={`translate(960 320) rotate(-7) scale(${Math.max(0.01, backOut(clamp((t - 44) / 9)))})`}>
          <text textAnchor="middle" fontFamily="'Segoe Print','Comic Sans MS',cursive" fontSize={120} fontWeight={800}
            fill="#FF8A3D" stroke={INK} strokeWidth={10} paintOrder="stroke" letterSpacing={6}>RESET.</text>
        </g>
      ) : null}
      <Tag x={300} y={240} t={t - 60} text="EVERYONE ELSE" />
    </g>
  );
};

export const p1c3Shots: ShotMap = { P1S15, P1S16, P1S17, P1S18, P1S19, P1S20, P1S21, P1S22, P1S23, P1S24 };
