import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p5c1 — 02:17 AM: BLIZZARD STOPS & THE SILENT BLACK TRUCK (P5S1–P5S8).
// Design: The 4-hour blizzard freezes into dead silence; two blinding headlights slice the fog
// as the black semi glides noiselessly to Pump 4. Caleb crouches out of glass sight.
// FAKE-3D: LotStack for the lot (truck on its own zAt plane), StoreStack for Caleb's POV beat.
// Keyframe budget: >=3 independent movers per shot (truck glide, snow dying, headlight sweep, cam moves, Caleb duck).

const {
  CALEB, camT, kf, easeOut, easeInOut,
  poseAt, faceAt, idle, Hero, Glow, Dust, DreadPulse,
  LotStack, StoreStack, DG, zAt, feetY,
} = K;

export const P5S1: React.FC<ShotProps> = ({ t, len }) => (
  <LotStack t={t + 1600} cam={{ cx: kf(t, [[0, 920], [len, 960]]), cy: 540, s: kf(t, [[0, 1.05], [len, 1.15]]) }}
    id="h5s1" time="dead" dark={0.78} snowN={40} snowWind={6} snowO={kf(t, [[0, 0.75], [len, 0.08]])} />
);

export const P5S2: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <LotStack t={t + 1615} cam={{ cx: 960, cy: 520, s: kf(t, [[0, 1.15], [len, 1.32]]) }} id="h5s2" time="dead" dark={0.85} snowN={30} snowWind={4} snowO={0.15} />
    <DreadPulse t={t} o={0.18} />
  </>
);

export const P5S3: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: kf(t, [[0, 1180], [len, 1080]]), cy: 620, s: kf(t, [[0, 1.25], [len, 1.38]]) };
  return (
    <LotStack t={t + 1630} cam={cam} id="h5s3" time="dead" dark={0.82} snowN={35} snowWind={5} snowO={0.2}
      mid={<DG cam={cam} z={zAt(840)}><K.BlackTruck x={kf(t, [[0, 1680], [len, 1340]], easeOut)} y={840} s={0.9} lights={1} id="h5s3tk" /></DG>} />
  );
};

export const P5S4: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: kf(t, [[0, 1160], [len, 1080]]), cy: 660, s: kf(t, [[0, 1.48], [len, 1.62]]) };
  return (
    <LotStack t={t + 1645} cam={cam} id="h5s4" time="dead" dark={0.84} snowN={35} snowWind={5} snowO={0.2}
      mid={<DG cam={cam} z={zAt(845)}><K.BlackTruck x={kf(t, [[0, 1340], [len, 1120]], easeInOut)} y={845} s={0.96} lights={1} id="h5s4tk" /></DG>} />
  );
};

export const P5S5: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: 1040, cy: 680, s: kf(t, [[0, 1.62], [len, 1.78]]) };
  return (
    <LotStack t={t + 1660} cam={cam} id="h5s5" time="dead" dark={0.82} snowN={35} snowWind={5} snowO={0.2}
      mid={<DG cam={cam} z={zAt(845)}><K.BlackTruck x={1100} y={845} s={0.98} lights={1} id="h5s5tk" /></DG>}
      overlay={<Glow x={1000} y={760} r={240} o={0.28} />} />
  );
};

export const P5S6: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: kf(t, [[0, 1180], [len, 1120]]), cy: 760, s: kf(t, [[0, 1.85], [len, 2.05]]) };
  return (
    <LotStack t={t + 1675} cam={cam} id="h5s6" time="dead" dark={0.85} snowN={35} snowWind={5} snowO={0.2}
      mid={<DG cam={cam} z={zAt(845)}><K.BlackTruck x={1100} y={845} s={1.04} lights={1} id="h5s6tk" /></DG>} />
  );
};

export const P5S7: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1360, 825, 0.96, { yaw: -0.45, look: -0.8, squash: 0.2, armL: { a: 36, b: -54 }, armR: { a: 38, b: -56 } }) },
    { f: len, p: idle(1360, 855, 0.96, { yaw: -0.5, look: -0.85, squash: 0.34, armL: { a: 46, b: -70 }, armR: { a: 48, b: -72 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1240, cy: 620, s: kf(t, [[0, 1.48], [len, 1.66]]) };
  return (
    <StoreStack t={t + 1690} cam={cam} id="h5s7" dark={0.86} tubes={0} neon={0}
      out={<K.LotThroughGlass t={t} truck neon={0} dark={0.5} />}
      chars={<Hero look={CALEB} pose={full} rimId="rimL" shadow={0} />}
      charFeet={[feetY(full)]}
      air={
        <>
          <polygon points="620,470 1920,690 1920,1040 500,660" fill="#FFF8E2" opacity={0.18} style={{ mixBlendMode: 'screen' }} />
          <Dust t={t} seed={261} x0={780} y0={420} w={760} h={340} n={20} o={0.28} />
        </>
      } />
  );
};

export const p5c1Shots: ShotMap = { P5S1: P5S1, P5S2: P5S2, P5S3: P5S3, P5S4: P5S4, P5S5: P5S5, P5S6: P5S6, P5S7: P5S4, P5S8: P5S7 };
