import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p5c1 — 02:17 AM: BLIZZARD STOPS & THE SILENT BLACK TRUCK (P5S1–P5S8).
// Design: The 4-hour blizzard freezes into dead silence; two blinding headlights slice the fog
// as the black semi glides noiselessly to Pump 4. Caleb crouches out of glass sight.
// Depth: GasLot (dead/night) / GasStore → BlackTruck → Caleb crouching → CounterFace / Props.
// Keyframe budget: >=3 independent movers per shot (truck glide, snow stopping, headlight sweep, camT, Caleb duck).

const {
  GasLot, GasStore, LotThroughGlass, BlackTruck, Snow, Dust, Glow,
  CALEB, camT, kf, easeOut, easeInOut,
  poseAt, faceAt, idle, Hero, CounterFace, CounterProps, DreadPulse,
} = K;

export const P5S1: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 920], [len, 960]]), 540, kf(t, [[0, 1.05], [len, 1.15]]))}>
    <GasLot t={t + 1600} id="h5s1" time="dead" dark={0.78} />
    <Snow t={t * 0.25} n={40} o={kf(t, [[0, 0.75], [len, 0.08]])} wind={6} />
  </g>
);

export const P5S2: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 520, kf(t, [[0, 1.15], [len, 1.32]]))}>
      <GasLot t={t + 1615} id="h5s2" time="dead" dark={0.85} />
    </g>
    <DreadPulse t={t} o={0.18} />
  </>
);

export const P5S3: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1180], [len, 1080]]), 620, kf(t, [[0, 1.25], [len, 1.38]]))}>
    <GasLot t={t + 1630} id="h5s3" time="dead" dark={0.82} />
    <BlackTruck x={kf(t, [[0, 1680], [len, 1340]], easeOut)} y={840} s={0.9} lights={1} id="h5s3tk" />
  </g>
);

export const P5S4: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1160], [len, 1080]]), 660, kf(t, [[0, 1.48], [len, 1.62]]))}>
    <GasLot t={t + 1645} id="h5s4" time="dead" dark={0.84} />
    <BlackTruck x={kf(t, [[0, 1340], [len, 1120]], easeInOut)} y={845} s={0.96} lights={1} id="h5s4tk" />
  </g>
);

export const P5S5: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(1040, 680, kf(t, [[0, 1.62], [len, 1.78]]))}>
    <GasLot t={t + 1660} id="h5s5" time="dead" dark={0.82} />
    <BlackTruck x={1100} y={845} s={0.98} lights={1} id="h5s5tk" />
    <Glow x={1000} y={760} r={240} o={0.28} />
  </g>
);

export const P5S6: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1180], [len, 1120]]), 760, kf(t, [[0, 1.85], [len, 2.05]]))}>
    <GasLot t={t + 1675} id="h5s6" time="dead" dark={0.85} />
    <BlackTruck x={1100} y={845} s={1.04} lights={1} id="h5s6tk" />
  </g>
);

export const P5S7: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1360, 825, 0.96, { yaw: -0.45, look: -0.8, squash: 0.2, armL: { a: 36, b: -54 }, armR: { a: 38, b: -56 } }) },
    { f: len, p: idle(1360, 855, 0.96, { yaw: -0.5, look: -0.85, squash: 0.34, armL: { a: 46, b: -70 }, armR: { a: 48, b: -72 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(1240, 620, kf(t, [[0, 1.48], [len, 1.66]]))}>
      <GasStore t={t + 1690} id="h5s7" dark={0.86} tubes={0} neon={0} out={<LotThroughGlass t={t} truck neon={0} dark={0.5} />} />
      <polygon points="620,470 1920,690 1920,1040 500,660" fill="#FFF8E2" opacity={0.18} style={{ mixBlendMode: 'screen' }} />
      <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'shock']]) }} rimId="rimL" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.4} />
      <Dust t={t} seed={261} x0={780} y0={420} w={760} h={340} n={20} o={0.28} />
    </g>
  );
};

export const p5c1Shots: ShotMap = { P5S1: P5S1, P5S2: P5S2, P5S3: P5S3, P5S4: P5S4, P5S5: P5S5, P5S6: P5S6, P5S7: P5S4, P5S8: P5S7 };
