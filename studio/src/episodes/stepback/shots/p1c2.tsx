import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p1c2 — the SNAP rewinds the day: afternoon sun drains out of the gate shot, a hallway
// flash-smeared transition, then Leo materializes at the front gate at 7:00 AM holding the same
// lukewarm iced coffee, groans "No, no, no!" and checks his watch. P1S9–P1S14.
// Sets: Gate (S9 afternoon-drain, S11–S14 morning) + Hall (S10 transition flash).
// Same camera block on S11–S14 so the gate morning plays as one continuous shot.

const { Gate, Hall, Hero, LEO, Tag, Say, Watch, Basketball, Mug, INK,
  camT, kf, clamp, lerp, easeOut, easeIn, backOut, settle, poseAt, faceAt, idle, handWorld, rnd } = K;

// ---------- shared blocking ----------
const GX = 1030, GY = 885, GS = 1.0;           // Leo at the front gate
const gateCam = (t: number, push = 0) => camT(960 - push * 10, 552 - push * 8, 1.06 + push * 0.05);

/** Slow drifting pollen/dust motes across the gate scene. */
const Motes: React.FC<{ t: number; n?: number; warm?: number }> = ({ t, n = 8, warm = 1 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const sp = 0.15 + rnd(3, i) * 0.3;
      const x = rnd(5, i) * 2100 - 100 + Math.sin(t * 0.02 + i * 2) * 30;
      const y = 480 + rnd(7, i) * 420 - ((t * sp + i * 90) % 500);
      return <circle key={i} cx={x} cy={y} r={3 + rnd(9, i) * 4} fill={warm > 0.5 ? '#FFE9B0' : '#DFF1FF'} opacity={0.35 + 0.25 * Math.sin(t * 0.08 + i)} />;
    })}
  </g>
);

// P1S9: "The afternoon sun vanished." — leftover SNAP flash fades; warm afternoon light drains
// to a cold dim, the sun glare shrinks away, light shafts collapse, the basketball settles.
export const P1S9: React.FC<ShotProps> = ({ t, len }) => {
  const flash = clamp(1 - t / 16);
  const sunP = easeIn(clamp((t - 6) / 55));                    // 0 -> 1 : sun gone
  const warm = 0.36 * (1 - easeOut(clamp(t / 70)));
  const cool = 0.26 * easeOut(clamp((t - 15) / 60));
  // basketball: one last bounce then rolls to a stop
  const bx = kf(t, [[0, 560], [len * 0.55, 1380], [len, 1560]]);
  const bounce = Math.max(0, Math.sin(clamp((t - 8) / 46) * Math.PI * 2.2)) * 90 * (1 - clamp((t - 8) / 46));
  const bRot = t * 9;
  return (
    <g transform={camT(kf(t, [[0, 962], [len, 948]]), kf(t, [[0, 556], [len, 546]]), kf(t, [[0, 1.04], [len, 1.11]]))}>
      <Gate t={t} />
      {/* afternoon warmth draining */}
      <rect x={-400} y={-400} width={2720} height={1500} fill="#FF9E4F" opacity={warm} />
      <rect x={-400} y={-400} width={2720} height={1500} fill="#3E5A80" opacity={cool} />
      {/* the sun glare shrinking to nothing */}
      <circle cx={1600} cy={250} r={lerp(330, 50, sunP)} fill="#FFE9B0" opacity={(1 - sunP) * 0.5} />
      {/* light shafts collapsing */}
      {[0, 1, 2].map((i) => (
        <polygon key={i} points={`${1350 + i * 160},-100 ${1520 + i * 160},-100 ${1150 + i * 90},900 ${980 + i * 90},900`}
          fill="#FFE9B0" opacity={(1 - sunP) * 0.16} />
      ))}
      <Motes t={t} n={9} warm={0.6} />
      {/* stray basketball settling */}
      <Basketball x={bx} y={838 - bounce} s={0.85} rot={bRot} />
      {/* SNAP flash tail */}
      <rect x={-400} y={-400} width={2720} height={1500} fill="#EAF6FF" opacity={flash * 0.55} />
    </g>
  );
};

// P1S10: "The hallway disappeared. And suddenly," — Hall smeared and jittering, white-out,
// then the morning gate fades back in underneath.
export const P1S10: React.FC<ShotProps> = ({ t, len }) => {
  const jit = clamp(1 - (t - 46) / 34);                        // smear dies as flash hits
  const cx = 960 + Math.sin(t * 1.31) * 7 * jit + Math.sin(t * 3.7) * 2.5 * jit;
  const cy = 552 + Math.cos(t * 1.71) * 5 * jit;
  const z = 1.05 + 0.04 * easeOut(clamp((t - 80) / 50));
  const flash = clamp((t - 46) / 12) * (1 - clamp((t - 74) / 14));
  const gateIn = easeOut(clamp((t - 76) / 44));
  return (
    <g transform={camT(cx, cy, z)}>
      <Hall t={t} />
      {/* horizontal smear streaks while the hallway "disappears" */}
      {Array.from({ length: 7 }).map((_, i) => {
        const yy = 160 + i * 130 + rnd(4, i) * 40;
        const w = 500 + rnd(6, i) * 900;
        const xx = 960 + Math.sin(t * 0.11 + i * 1.7) * 500;
        return <rect key={i} x={xx - w / 2} y={yy} width={w} height={7 + rnd(8, i) * 9} rx={4}
          fill={i % 2 ? '#8FA8CC' : '#5A6E96'} opacity={jit * (0.3 + 0.2 * Math.sin(t * 0.5 + i))} />;
      })}
      {/* white-out */}
      <rect x={-400} y={-400} width={2720} height={1500} fill="#F4FBFF" opacity={clamp(flash)} />
      {/* "and suddenly" — the morning gate materializes */}
      <g opacity={gateIn}>
        <Gate t={t + 30} open={0.35 * gateIn} />
      </g>
    </g>
  );
};

// P1S11: "I was standing outside the front gate at 7:00 AM," — Leo pops into existence at the
// gate, gate leaves swing open, clock tag lands.
export const P1S11: React.FC<ShotProps> = ({ t, len }) => {
  const appear = backOut(clamp((t - 2) / 12));
  const open = 0.55 * easeOut(clamp(t / 45));
  const pose = { ...poseAt(t, [
    { f: 0, p: idle(GX, GY, GS, { yaw: 0.1, look: 0.1, expr: 'shock', headTilt: 4, armL: { a: 30, b: -18 }, armR: { a: 26, b: -16 } }) },
    { f: len * 0.55, p: { headTilt: 0, armL: { a: 18, b: -12 }, armR: { a: 20, b: -12 }, look: 0.2 } },
    { f: len, p: { sway: 1.5 } },
  ]), ...faceAt(t, [[0, 'shock'], [len * 0.45, 'worried'], [len, 'worried']]) };
  const sh = settle(t - 6, 5, 1.2, 9);
  return (
    <g transform={gateCam(t, 0.5)}>
      <Gate t={t} open={open} />
      <Motes t={t} />
      {/* materialize poof ring at his feet */}
      <circle cx={GX} cy={GY - 6} r={lerp(30, 150, easeOut(clamp((t - 2) / 16)))} fill="none"
        stroke="#DFF1FF" strokeWidth={10} opacity={clamp(1 - (t - 2) / 22) * 0.8} />
      <g opacity={clamp((t - 1) / 10)}>
        <Hero look={LEO} pose={{ ...pose, x: pose.x + sh, scale: pose.scale * Math.max(0.2, appear) }} rimId="rimR" shadow={0.5} />
      </g>
      <Tag x={960} y={190} t={t + 6} text="7:00 AM" />
    </g>
  );
};

// P1S12: "holding the exact same lukewarm iced coffee." — same framing; the mug rides his
// right hand via handWorld, steam nearly dead, ice cubes + straw, one slow droplet.
export const P1S12: React.FC<ShotProps> = ({ t, len }) => {
  const pose = { ...poseAt(t, [
    { f: 0, p: idle(GX, GY, GS, { yaw: 0.14, look: 0.18, headTilt: -4, armR: { a: 88, b: -58 }, armL: { a: 22, b: -16 } }) },
    { f: len * 0.5, p: { armR: { a: 84, b: -62 }, headTilt: -2, sway: 2 } },
    { f: len, p: { armR: { a: 90, b: -55 }, headTilt: -6, sway: 1 } },
  ]), ...faceAt(t, [[0, 'dizzy'], [len * 0.7, 'worried']]) };
  const hw = handWorld(pose, 'R');
  const drop = (t * 0.7) % 46;                            // condensation bead sliding
  return (
    <g transform={gateCam(t, 0.5)}>
      <Gate t={t} open={0.55} />
      <Motes t={t} n={6} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      {/* the same lukewarm iced coffee — mug bottom rides just under the wrist */}
      <g transform={`translate(${hw.x} ${hw.y + 14}) rotate(${hw.a * 0.3 - 5}) scale(0.85)`}>
        <Mug x={0} y={0} rot={0} steam={0.07} f={t} />
        {/* ice cubes peeking over the rim */}
        <rect x={-14} y={-56} width={15} height={15} rx={3} fill="#BFE3F2" stroke={INK} strokeWidth={2.5} transform="rotate(-12 -6 -48)" />
        <rect x={4} y={-58} width={14} height={14} rx={3} fill="#D8F0FA" stroke={INK} strokeWidth={2.5} transform="rotate(10 11 -51)" />
        {/* straw */}
        <rect x={6} y={-102} width={7} height={52} rx={3} fill="#F2C94C" stroke={INK} strokeWidth={2.5} transform="rotate(14 9 -76)" />
        {/* slow droplet */}
        <circle cx={16} cy={-30 + drop * 0.9} r={3.4} fill="#BFE3F2" opacity={clamp(1 - drop / 46) * 0.8} />
      </g>
    </g>
  );
};

// P1S13: "'No, no, no!' I groaned, checking my watch." — Say bubble on the groan, Leo folds
// forward, then raises his left wrist and stares at the watch.
export const P1S13: React.FC<ShotProps> = ({ t, len }) => {
  const pose = { ...poseAt(t, [
    { f: 0, p: idle(GX, GY, GS, { yaw: 0.14, look: 0.1, headTilt: -3, armR: { a: 86, b: -56 }, armL: { a: 20, b: -14 } }) },
    { f: 30, p: { headTilt: -7, armR: { a: 80, b: -48 }, armL: { a: 26, b: -18 }, look: -0.2 } },
    { f: 52, p: { headTilt: 12, tilt: 5, armR: { a: 48, b: -34 }, armL: { a: 30, b: -20 }, look: 0.3 } },   // the groan
    { f: 74, p: { headTilt: 6, armL: { a: 132, b: -38 }, look: -0.55, tilt: 2 } },                     // wrist up
    { f: len, p: { armL: { a: 136, b: -34 }, headTilt: 4, sway: 1.5 } },
  ]), ...faceAt(t, [[0, 'worried'], [34, 'shock'], [58, 'dizzy'], [100, 'tired']]) };
  const hwL = handWorld(pose, 'L');
  const hwR = handWorld(pose, 'R');
  const tremble = t > 74 ? Math.sin(t * 1.9) * 2 * clamp((t - 74) / 20) : 0;
  return (
    <g transform={gateCam(t, 0.5)}>
      <Gate t={t} open={0.55} />
      <Motes t={t} n={6} />
      <Hero look={LEO} pose={{ ...pose, x: pose.x + tremble }} rimId="rimR" shadow={0.5} />
      {/* coffee still in the right hand, sagging with the groan */}
      <g transform={`translate(${hwR.x} ${hwR.y + 14}) rotate(${hwR.a * 0.3 - 5}) scale(0.85)`}>
        <Mug x={0} y={0} rot={0} steam={0.06} f={t} />
        <rect x={-14} y={-56} width={15} height={15} rx={3} fill="#BFE3F2" stroke={INK} strokeWidth={2.5} transform="rotate(-12 -6 -48)" />
        <rect x={6} y={-102} width={7} height={52} rx={3} fill="#F2C94C" stroke={INK} strokeWidth={2.5} transform="rotate(14 9 -76)" />
      </g>
      {/* the watch, held up at face height */}
      <g transform={`translate(${hwL.x + 6} ${hwL.y - 4}) rotate(${-14 + tremble * 0.5})`}>
        <Watch x={0} y={0} s={0.9} />
      </g>
      <Say x={1330} y={330} tx={1040} ty={505} text="No, no, no!" at={30} until={52} t={t} fs={48} />
    </g>
  );
};

// P1S14: "I was right there." — despair beat: wrist still up, gaze drifts from the watch to the
// NORTHBRIDGE sign, camera pushes in a touch.
export const P1S14: React.FC<ShotProps> = ({ t, len }) => {
  const pose = { ...poseAt(t, [
    { f: 0, p: idle(GX, GY, GS, { yaw: 0.12, look: -0.5, headTilt: 5, tilt: 2, armR: { a: 52, b: -36 }, armL: { a: 134, b: -36 } }) },
    { f: len * 0.55, p: { look: 0.35, headTilt: -2, armL: { a: 120, b: -30 }, yaw: 0.05 } },
    { f: len, p: { armL: { a: 104, b: -26 }, headTilt: -4, look: 0.2, sway: 1 } },
  ]), ...faceAt(t, [[0, 'tired'], [len * 0.6, 'worried']]) };
  const hwL = handWorld(pose, 'L');
  const hwR = handWorld(pose, 'R');
  return (
    <g transform={gateCam(t, 0.5 + clamp(t / len))}>
      <Gate t={t} open={0.55} />
      <Motes t={t} n={6} warm={0.6} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.5} />
      <g transform={`translate(${hwR.x} ${hwR.y + 14}) rotate(${hwR.a * 0.3 - 5}) scale(0.85)`}>
        <Mug x={0} y={0} rot={0} steam={0.05} f={t} />
        <rect x={-14} y={-56} width={15} height={15} rx={3} fill="#BFE3F2" stroke={INK} strokeWidth={2.5} transform="rotate(-12 -6 -48)" />
        <rect x={6} y={-102} width={7} height={52} rx={3} fill="#F2C94C" stroke={INK} strokeWidth={2.5} transform="rotate(14 9 -76)" />
      </g>
      <g transform={`translate(${hwL.x + 6} ${hwL.y - 4}) rotate(-14)`}>
        <Watch x={0} y={0} s={0.9} />
      </g>
      <Tag x={960} y={960} t={t + 4} text="I was right there." w={300} />
    </g>
  );
};

export const p1c2Shots: ShotMap = { P1S9, P1S10, P1S11, P1S12, P1S13, P1S14 };
