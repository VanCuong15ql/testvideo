import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p1c2 — FLASHBACK "4 HOURS EARLIER" & ROUTE 99 ESTABLISHING (P1S10–P1S20).
// Design: Shifts from 02:17 dread to 10:00 PM golden/warm-interior flashback, then outside across
// the snowbound Route 99 highway and lonely GasLot matchbox.
// FAKE-3D: multiplane depthT — store shell .88 / chars ~1.0 (auto charZ) / counter 1.2 / fg 1.48;
// lot set .96 / haze .7 / yard 1.15 / drift 1.52. Notebook inserts stay single-plane (graphic shots).
// Keyframe budget: >=3 independent movers per shot (pose shifts, cam drift/push, snow/dust, neon flicker, ink sheen).

const {
  GasLot, GasStore, LotThroughGlass, Snow, Dust, Glow,
  CALEB, CAL_SEAT, camT, kf, easeOut, poseAt, faceAt, idle, Hero,
  CounterFace, CounterProps, Notebook, DreadPulse, Tag, Sparkle,
  DG, ZL, ZI, charZ, feetY, LotHaze, LotYard, LotDrift, StoreAir, StoreFg, LotStack,
} = K;

export const P1S9: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, CAL_SEAT.y, CAL_SEAT.s, { yaw: -0.25, look: -0.4, armL: { a: 22, b: -34 }, armR: { a: 16, b: -24 } }) },
    { f: len, p: idle(CAL_SEAT.x, CAL_SEAT.y - 4, CAL_SEAT.s, { yaw: -0.2, look: -0.2, armL: { a: 18, b: -28 }, armR: { a: 24, b: -36 } }), ease: easeOut },
  ]);
  const face = faceAt(t, [[0, 'neutral'], [45, 'happy']]);
  const cam = { cx: kf(t, [[0, 1280], [len, 1320]]), cy: kf(t, [[0, 560], [len, 550]]), s: kf(t, [[0, 1.18], [len, 1.32]]) };
  return (
    <>
      <DG cam={cam} z={ZI.shell}>
        <GasStore t={t + 101} id="h1s9" dark={0.1} tubes={1} noCounter out={<LotThroughGlass t={t} neon={1} />} />
      </DG>
      <DG cam={cam} z={charZ(feetY(pose))}>
        <Hero look={CALEB} pose={{ ...pose, ...face }} rimId="rimR" shadow={0} />
      </DG>
      <DG cam={cam} z={ZI.air}>
        <StoreAir t={t} seed={21} o={0.45} />
        <Dust t={t} seed={21} x0={800} y0={360} w={1000} h={340} n={22} o={0.28} />
      </DG>
      <DG cam={cam} z={ZI.counter}>
        <CounterFace />
        <CounterProps t={t} dark={0} />
      </DG>
      <DG cam={cam} z={ZI.fg}>
        <StoreFg t={t} seed={21} />
      </DG>
      <Tag x={960} y={115} t={t - 8} text="- 4 HOURS EARLIER -" w={360} />
    </>
  );
};

export const P1S10: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, CAL_SEAT.y, 1.05, { yaw: -0.18, look: -0.2, armL: { a: 26, b: -40 }, armR: { a: 34, b: -50 } }) },
    { f: len, p: idle(CAL_SEAT.x, CAL_SEAT.y - 3, 1.05, { yaw: -0.1, look: 0.1, armL: { a: 20, b: -32 }, armR: { a: 42, b: -62 } }), ease: easeOut },
  ]);
  const face = faceAt(t, [[0, 'happy'], [55, 'smug']]);
  const cam = { cx: kf(t, [[0, 1350], [len, 1365]]), cy: kf(t, [[0, 580], [len, 565]]), s: kf(t, [[0, 1.65], [len, 1.82]]) };
  return (
    <>
      <DG cam={cam} z={ZI.shell}>
        <GasStore t={t + 114} id="h1s10" dark={0.08} tubes={1} noCounter out={<LotThroughGlass t={t} neon={1} />} />
      </DG>
      <DG cam={cam} z={charZ(feetY(pose))}>
        <Hero look={CALEB} pose={{ ...pose, ...face }} rimId="rimR" shadow={0} />
      </DG>
      <DG cam={cam} z={ZI.air}>
        <StoreAir t={t} seed={24} o={0.45} />
        <Sparkle x={1560} y={590} t={t - 20} s={0.9} />
      </DG>
      <DG cam={cam} z={ZI.counter}>
        <CounterFace />
        <CounterProps t={t} dark={0} />
      </DG>
      <DG cam={cam} z={ZI.fg}>
        <StoreFg t={t} seed={24} />
      </DG>
    </>
  );
};

export const P1S11: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 960], [len, 975]]), kf(t, [[0, 540], [len, 520]]), kf(t, [[0, 1.45], [len, 1.72]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#3B2D20" />
    <rect x={200} y={200} width={1520} height={740} rx={16} fill="#5C4632" stroke="#0D0A14" strokeWidth={6} />
    <Glow x={760} y={420} r={420} o={0.28} />
    <Notebook x={960} y={540} w={640} rot={-4} gloss={[0, 3]} t={t} />
    <Dust t={t} seed={31} x0={400} y0={260} w={1100} h={560} n={18} o={0.22} />
  </g>
);

export const P1S12: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 960], [len, 940]]), kf(t, [[0, 580], [len, 610]]), kf(t, [[0, 1.78], [len, 2.08]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#2A1F18" />
      <Notebook x={960} y={540} w={680} rot={-3} gloss={[0, 3]} dark={0.3} t={t} activeRule={3} />
      <Glow x={960} y={590} r={260} o={0.2 + 0.08 * Math.sin(t * 0.2)} kind="red" />
    </g>
    <DreadPulse t={t} o={0.22} />
  </>
);

export const P1S13: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <LotStack t={t + 140} id="h1s13" cam={{ cx: kf(t, [[0, 960], [len, 1020]]), cy: kf(t, [[0, 540], [len, 560]]), s: kf(t, [[0, 1.0], [len, 1.12]]) }} />
    <Tag x={960} y={115} t={t - 8} text="22:00 — INTERSTATE 99" w={360} />
  </>
);

export const P1S14: React.FC<ShotProps> = ({ t, len }) => (
  <LotStack t={t + 150} id="h1s14" dark={0.2} cam={{ cx: kf(t, [[0, 620], [len, 780]]), cy: kf(t, [[0, 650], [len, 640]]), s: kf(t, [[0, 1.32], [len, 1.48]]) }} snowN={110} snowWind={44} />
);

export const P1S15: React.FC<ShotProps> = ({ t, len }) => (
  <LotStack t={t + 165} id="h1s15" dark={0.35} cam={{ cx: kf(t, [[0, 1340], [len, 1180]]), cy: kf(t, [[0, 560], [len, 580]]), s: kf(t, [[0, 1.3], [len, 1.15]]) }} snowN={90} snowWind={36} />
);

export const P1S16: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: kf(t, [[0, 1020], [len, 980]]), cy: kf(t, [[0, 560], [len, 550]]), s: kf(t, [[0, 1.08], [len, 1.22]]) };
  return (
    <LotStack
      t={t + 180}
      id="h1s16"
      cam={cam}
      snowN={85}
      snowWind={32}
      overlay={<Glow x={1020} y={580} r={460} o={0.28 + 0.05 * Math.sin(t * 0.18)} />}
    />
  );
};

export const P1S17: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(1280, 795, 0.96, { yaw: -0.3, look: -0.3, armL: { a: 14, b: -10 }, armR: { a: 12, b: -8 } }) },
    { f: len, p: idle(1270, 795, 0.96, { yaw: -0.15, look: 0.2, armL: { a: 18, b: -14 }, armR: { a: 16, b: -12 } }), ease: easeOut },
  ]);
  const face = faceAt(t, [[0, 'tired'], [70, 'neutral']]);
  const cam = { cx: kf(t, [[0, 1180], [len, 1260]]), cy: kf(t, [[0, 580], [len, 570]]), s: kf(t, [[0, 1.18], [len, 1.32]]) };
  return (
    <>
      <DG cam={cam} z={ZI.shell}>
        <GasStore t={t + 195} id="h1s17" dark={0.12} tubes={1} noCounter out={<LotThroughGlass t={t} neon={1} />} />
      </DG>
      <DG cam={cam} z={charZ(feetY(pose))}>
        <Hero look={CALEB} pose={{ ...pose, ...face }} rimId="rimR" shadow={0} />
      </DG>
      <DG cam={cam} z={ZI.air}>
        <StoreAir t={t} seed={42} o={0.45} />
        <Dust t={t} seed={42} x0={620} y0={340} w={1100} h={380} n={24} o={0.3} />
      </DG>
      <DG cam={cam} z={ZI.counter}>
        <CounterFace />
        <CounterProps t={t} dark={0} />
      </DG>
      <DG cam={cam} z={ZI.fg}>
        <StoreFg t={t} seed={42} />
      </DG>
    </>
  );
};

export const p1c2Shots: ShotMap = { P1S10: P1S9, P1S11: P1S10, P1S12: P1S11, P1S13: P1S12, P1S14: P1S13, P1S15: P1S14, P1S16: P1S15, P1S17: P1S14, P1S18: P1S15, P1S19: P1S16, P1S20: P1S17 };
