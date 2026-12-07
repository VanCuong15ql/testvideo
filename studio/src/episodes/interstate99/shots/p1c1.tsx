import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p1c1 — COLD OPEN (P1S1–P1S9).
// Design: Interior POV looking through the 3-layer storefront glass into the blizzard,
// alternating with exterior Pump 4 framing of the black semi-truck and Caleb's stunned reaction.
// FAKE-3D: multiplane depthT — store shell .88 / chars ~1.0 (auto charZ) / air 1.12 /
// counter 1.2 / fg 1.48; lot set .96 / haze .7 / truck zAt(845) / yard 1.15 / drift 1.52.
// Keyframe budget: every shot has >=3 independent movers (pose/head/arm keys, motivated cam zoom/pan,
// snow & dust drift, neon flicker / headlight glare / dripping blood).

const {
  GasLot, GasStore, LotThroughGlass, BlackTruck, Snow, NeonOpen, Glow, Dust, Foreground,
  CALEB, camT, kf, clamp, easeOut, backOut, shake,
  poseAt, faceAt, idle, Hero, Tag, BloodyHand, FadeBlack, DreadPulse, CounterFace, CounterProps,
  DG, ZL, ZI, zAt, charZ, feetY, LotHaze, LotYard, LotDrift, StoreAir, StoreFg,
} = K;

export const P1S1: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(1360, 770, 0.96, { look: -0.8, expr: 'shock', armL: { a: 10, b: -8 }, armR: { a: 12, b: -10 } }) },
    { f: len, p: idle(1360, 768, 0.96, { look: -0.85, expr: 'shock', armL: { a: 12, b: -10 }, armR: { a: 16, b: -12 } }) },
  ]);
  const cam = { cx: 1180, cy: 560, s: kf(t, [[0, 1.0], [len, 1.12]]) };
  return (
    <>
      <DG cam={cam} z={ZI.shell}>
        <GasStore t={t + 11} id="h1s1" dark={0.78} tubes={0.25} noCounter out={<LotThroughGlass t={t} truck neon={0.4} dark={0.65} />} />
      </DG>
      <DG cam={cam} z={charZ(feetY(pose))}>
        <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      </DG>
      <DG cam={cam} z={ZI.air}>
        <StoreAir t={t} seed={3} />
        <Dust t={t} seed={3} x0={500} y0={340} w={1400} h={420} n={20} o={0.32} />
      </DG>
      <DG cam={cam} z={ZI.counter}>
        <CounterFace />
        <CounterProps t={t} dark={0.85} />
      </DG>
      <DG cam={cam} z={ZI.fg}>
        <StoreFg t={t} seed={3} />
      </DG>
      <FadeBlack k={1 - clamp(t / 14)} />
      <Tag x={960} y={115} t={t - 6} text="02:16:58" w={260} />
    </>
  );
};

export const P1S2: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: kf(t, [[0, 1140], [len, 1080]]), cy: kf(t, [[0, 510], [len, 495]]), s: kf(t, [[0, 1.28], [len, 1.48]]) };
  return (
    <>
      <DG cam={cam} z={ZI.shell}>
        <GasStore
          t={t + 25}
          id="h1s2"
          dark={0.55}
          tubes={0.45}
          noCounter
          out={
            <g>
              <rect x={480} y={310} width={840} height={350} fill="#101426" />
              <Snow t={t} n={65} o={0.85} wind={42} x0={480} y0={310} w={840} h={350} />
              <rect x={480} y={520} width={840} height={140} fill="#5A6490" opacity={0.85} />
              <rect x={480} y={600} width={840} height={60} fill="#23253A" />
              <g transform="translate(760 585) scale(0.62)">
                <BlackTruck x={0} y={0} s={1} lights={1} id="h1s2tk" />
              </g>
              <rect x={480} y={310} width={840} height={350} fill="#FF3B30" opacity={0.04} style={{ mixBlendMode: 'screen' }} />
            </g>
          }
        />
      </DG>
      <DG cam={cam} z={ZI.air}>
        <StoreAir t={t} seed={8} o={0.4} />
      </DG>
      <DG cam={cam} z={ZI.fg}>
        <Foreground blur={10}>
          <path d="M 1640 1080 Q 1680 680 1840 620 L 2160 600 L 2160 1080 Z" fill="#0E0C1E" opacity={0.9} />
        </Foreground>
        <StoreFg t={t} seed={8} />
      </DG>
    </>
  );
};

export const P1S3: React.FC<ShotProps> = ({ t, len }) => {
  const gust = Math.sin(t * 0.08) * 32;
  const cam = { cx: 960, cy: kf(t, [[0, 500], [len, 470]]), s: kf(t, [[0, 1.05], [len, 1.22]]) };
  return (
    <>
      <DG cam={cam} z={ZI.shell}>
        <GasStore
          t={t + 37}
          id="h1s3"
          dark={0.6}
          tubes={0.35}
          noCounter
          out={
            <g>
              <rect x={480} y={310} width={840} height={350} fill="#0E1226" />
              <Snow t={t * 1.6} n={130} o={0.95} wind={72 + gust} x0={480} y0={310} w={840} h={350} />
              <rect x={480} y={520} width={840} height={140} fill="#46508A" opacity={0.7} />
              <rect x={480} y={600} width={840} height={60} fill="#1B1D33" />
              <g transform={`translate(${700 + Math.sin(t * 0.05) * 6} 585) scale(0.6)`}>
                <BlackTruck x={0} y={0} s={1} lights={1} id="h1s3tk" />
              </g>
            </g>
          }
        />
      </DG>
      <DG cam={cam} z={ZI.air}>
        <StoreAir t={t} seed={9} o={0.55} />
        <Dust t={t} seed={9} x0={500} y0={330} w={1400} h={380} n={26} o={0.35} />
      </DG>
      <DG cam={cam} z={ZI.fg}>
        <StoreFg t={t} seed={9} />
      </DG>
    </>
  );
};

export const P1S4: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(1340, 760, 1.06, { yaw: -0.25, look: -0.7, armL: { a: 8, b: -6 }, armR: { a: 10, b: -8 } }) },
    { f: 45, p: idle(1340, 760, 1.06, { yaw: -0.3, look: -0.85, tilt: -0.04, armL: { a: 14, b: -14 }, armR: { a: 12, b: -10 } }), ease: easeOut },
    { f: len, p: idle(1342, 762, 1.06, { yaw: -0.3, look: -0.85, tilt: -0.05, armL: { a: 14, b: -14 }, armR: { a: 12, b: -10 } }) },
  ]);
  const face = faceAt(t, [[0, 'worried'], [42, 'shock']]);
  const cam = { cx: kf(t, [[0, 1320], [len, 1340]]), cy: kf(t, [[0, 560], [len, 540]]), s: kf(t, [[0, 1.65], [len, 1.88]]) };
  return (
    <>
      <DG cam={cam} z={ZI.shell}>
        <GasStore t={t + 44} id="h1s4" dark={0.68} tubes={0.3} noCounter out={<LotThroughGlass t={t} truck neon={0.5} dark={0.5} />} />
      </DG>
      <DG cam={cam} z={charZ(feetY(pose))}>
        <Hero look={CALEB} pose={{ ...pose, ...face }} rimId="rimL" shadow={0} />
      </DG>
      <DG cam={cam} z={ZI.air}>
        <StoreAir t={t} seed={11} o={0.4} />
        <Glow x={1220} y={560} r={260} o={0.22 + 0.06 * Math.sin(t * 0.2)} kind="cool" />
      </DG>
      <DG cam={cam} z={ZI.counter}>
        <CounterFace />
        <CounterProps t={t} dark={0.7} />
      </DG>
      <DG cam={cam} z={ZI.fg}>
        <StoreFg t={t} seed={11} />
      </DG>
      <DreadPulse t={t} o={0.14} />
    </>
  );
};

export const P1S5: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: kf(t, [[0, 960], [len, 1020]]), cy: kf(t, [[0, 620], [len, 600]]), s: kf(t, [[0, 1.12], [len, 1.24]]) };
  return (
    <>
      <DG cam={cam} z={ZL.set}>
        <GasLot t={t + 55} id="h1s5" time="night" dark={0.35} />
      </DG>
      <DG cam={cam} z={ZL.haze}>
        <LotHaze t={t} />
      </DG>
      <DG cam={cam} z={zAt(845)}>
        <BlackTruck x={1120} y={840} s={0.95} lights={1} id="h1s5tk" />
      </DG>
      <DG cam={cam} z={ZL.yard}>
        <LotYard t={t} />
      </DG>
      <DG cam={cam} z={ZL.fg}>
        <Snow t={t * 1.2} n={95} o={0.85} wind={45} x0={-300} y0={700} w={2500} h={800} />
        <LotDrift t={t} seed={5} />
      </DG>
    </>
  );
};

export const P1S6: React.FC<ShotProps> = ({ t, len }) => {
  const beam = 0.24 + 0.06 * Math.sin(t * 0.14);
  const pose = poseAt(t, [
    { f: 0, p: idle(1350, 775, 0.98, { yaw: -0.35, look: -0.8, armL: { a: 22, b: -24 }, armR: { a: 18, b: -20 } }) },
    { f: len, p: idle(1365, 778, 0.98, { yaw: -0.4, look: -0.85, tilt: 0.05, armL: { a: 30, b: -34 }, armR: { a: 24, b: -28 } }), ease: easeOut },
  ]);
  const face = faceAt(t, [[0, 'shock']]);
  const cam = { cx: kf(t, [[0, 1180], [len, 1260]]), cy: kf(t, [[0, 560], [len, 550]]), s: kf(t, [[0, 1.25], [len, 1.42]]) };
  return (
    <>
      <DG cam={cam} z={ZI.shell}>
        <GasStore t={t + 63} id="h1s6" dark={0.75} tubes={0.15} noCounter out={<LotThroughGlass t={t} truck neon={0.3} dark={0.4} />} />
      </DG>
      <DG cam={cam} z={charZ(feetY(pose))}>
        <Hero look={CALEB} pose={{ ...pose, ...face }} rimId="rimL" shadow={0} />
      </DG>
      <DG cam={cam} z={ZI.air}>
        {/* twin blinding headlight cones sweeping into the store */}
        <polygon points="620,470 1920,690 1920,1040 500,660" fill="#FFF8E2" opacity={beam} style={{ mixBlendMode: 'screen' }} />
        <polygon points="880,460 1920,620 1920,940 760,650" fill="#FFF8E2" opacity={beam * 0.8} style={{ mixBlendMode: 'screen' }} />
        <StoreAir t={t} seed={14} o={0.6} />
        <Dust t={t} seed={14} x0={700} y0={380} w={1100} h={450} n={32} o={0.42} />
      </DG>
      <DG cam={cam} z={ZI.counter}>
        <CounterFace />
        <CounterProps t={t} dark={0.5} />
      </DG>
      <DG cam={cam} z={ZI.fg}>
        <StoreFg t={t} seed={14} />
      </DG>
    </>
  );
};

export const P1S7: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: kf(t, [[0, 1210], [len, 1180]]), cy: kf(t, [[0, 680], [len, 670]]), s: kf(t, [[0, 1.72], [len, 1.92]]) };
  return (
    <>
      <DG cam={cam} z={ZL.set}>
        <GasLot t={t + 70} id="h1s7" time="night" dark={0.45} />
      </DG>
      <DG cam={cam} z={ZL.haze}>
        <LotHaze t={t} o={0.8} />
      </DG>
      <DG cam={cam} z={zAt(845)}>
        <BlackTruck x={1060} y={845} s={1.08} lights={1} id="h1s7tk" />
      </DG>
      <DG cam={cam} z={ZL.yard}>
        <LotYard t={t} />
      </DG>
      <DG cam={cam} z={ZL.fg}>
        <Snow t={t * 1.1} n={85} o={0.8} wind={38} x0={-300} y0={700} w={2500} h={800} />
        <LotDrift t={t} seed={8} />
      </DG>
    </>
  );
};

export const P1S8: React.FC<ShotProps> = ({ t, len }) => {
  const sh = shake(t, 28, 12, 16);
  const hit = backOut(clamp((t - 28) / 7));
  const calebPose = poseAt(t, [
    { f: 0, p: idle(1340, 770, 0.94, { yaw: -0.3, look: -0.8, expr: 'worried' }) },
    { f: 30, p: idle(1410, 782, 0.94, { yaw: -0.45, look: -0.9, tilt: 0.14, expr: 'shock', armL: { a: 45, b: -50 }, armR: { a: 36, b: -40 } }), ease: easeOut },
    { f: len, p: idle(1415, 785, 0.94, { yaw: -0.45, look: -0.9, tilt: 0.14, expr: 'shock', armL: { a: 45, b: -50 }, armR: { a: 36, b: -40 } }) },
  ]);
  const cam = { cx: 980 + sh.x, cy: 510 + sh.y, s: kf(t, [[0, 1.45], [30, 1.65], [len, 1.75]]) };
  return (
    <>
      <DG cam={cam} z={ZI.shell}>
        <GasStore t={t + 84} id="h1s8" dark={0.62} tubes={0.3} noCounter out={<LotThroughGlass t={t} truck neon={0.5} dark={0.4} />} />
      </DG>
      {/* the hand is pressed on the OUTSIDE of the glass — behind the characters, on the shell plane */}
      <DG cam={cam} z={0.8}>
        <BloodyHand x={900} y={485} s={1.75} press={hit} t={t} />
      </DG>
      <DG cam={cam} z={charZ(feetY(calebPose))}>
        <Hero look={CALEB} pose={calebPose} rimId="rimL" shadow={0} />
      </DG>
      <DG cam={cam} z={ZI.air}>
        <StoreAir t={t} seed={16} o={0.45} />
      </DG>
      <DG cam={cam} z={ZI.counter}>
        <CounterFace />
        <CounterProps t={t} dark={0.6} />
      </DG>
      <DG cam={cam} z={ZI.fg}>
        <StoreFg t={t} seed={16} />
      </DG>
      <DreadPulse t={t} from={28} o={0.28} />
    </>
  );
};

export const p1c1Shots: ShotMap = { P1S1: P1S1, P1S2: P1S2, P1S3: P1S3, P1S4: P1S4, P1S5: P1S5, P1S6: P1S6, P1S7: P1S4, P1S8: P1S7, P1S9: P1S8 };
