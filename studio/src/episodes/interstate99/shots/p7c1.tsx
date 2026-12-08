import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p7c1 — 02:29 TRUCK VANISHES & 07:00 STATE TROOPERS ARRIVE (P7S1–P7S10).
// Design: The black truck roars once and disappears into pale dawn; at 07:00 AM a state police
// cruiser pulls in, officers enter the dark store to find Caleb clutching an iron bar, and
// chalk it up to night-shift exhaustion.
// FAKE-3D: LotStack dawn/morning beats (truck & patrol car on zAt planes), StoreStack interiors.
// Keyframe budget: >=3 independent movers per shot (truck exit, patrol pull-in, lightbar flash, pose keys, cam moves).

const {
  CALEB, COP, kf, easeOut, easeIn,
  poseAt, walkPose, travel, faceAt, idle, Hero, Tag, Dust, Glow,
  PatrolCar,
  LotStack, StoreStack, DG, zAt, feetY,
} = K;

const DawnOut = (t: number) => <K.LotThroughGlass t={t} dawn />;

export const P7S1: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: kf(t, [[0, 1080], [len, 940]]), cy: 600, s: kf(t, [[0, 1.15], [len, 1.05]]) };
  return (
    <>
      <LotStack t={t + 2250} cam={cam} id="h7s1" time="dawn"
        mid={<DG cam={cam} z={zAt(840)}><K.BlackTruck x={kf(t, [[0, 1100], [len, 180]], easeIn)} y={840} s={0.95} lights={0.6} id="h7s1tk" /></DG>}
        snowN={45} snowWind={14} snowO={0.35} />
      <Tag x={960} y={115} t={t - 8} text="02:29 AM" w={280} />
    </>
  );
};

export const P7S2: React.FC<ShotProps> = ({ t, len }) => (
  <LotStack t={t + 2265} cam={{ cx: kf(t, [[0, 940], [len, 1000]]), cy: 540, s: kf(t, [[0, 1.05], [len, 1.16]]) }}
    id="h7s2" time="dawn" noTruck snowN={30} snowWind={10} snowO={0.25}
    overlay={<Glow x={960} y={560} r={480} o={0.35} />} />
);

export const P7S3: React.FC<ShotProps> = ({ t, len }) => (
  <LotStack t={t + 2280} cam={{ cx: kf(t, [[0, 820], [len, 1100]]), cy: 660, s: kf(t, [[0, 1.22], [len, 1.12]]) }}
    id="h7s3" time="dawn" noTruck snowN={35} snowWind={10} snowO={0.3} />
);

export const P7S4: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: kf(t, [[0, 960], [len, 1040]]), cy: 600, s: kf(t, [[0, 1.08], [len, 1.2]]) };
  return (
    <>
      <LotStack t={t + 2295} cam={cam} id="h7s4" time="morning" noTruck snowN={30} snowWind={10} snowO={0.25}
        mid={<DG cam={cam} z={zAt(830)}><PatrolCar x={kf(t, [[0, 340], [len, 940]], easeOut)} y={830} s={0.95} t={t} /></DG>} />
      <Tag x={960} y={115} t={t - 8} text="07:00 AM" w={280} />
    </>
  );
};

export const P7S5: React.FC<ShotProps> = ({ t, len }) => {
  const cop1 = travel(t, 1160, 980, { f0: 0, f1: len, ground: 800, scale: 0.96, facing: -1, extra: { yaw: -0.5, look: -0.4 } });
  const cop2 = travel(t, 1250, 1090, { f0: 0, f1: len, ground: 800, scale: 0.92, facing: -1, extra: { yaw: -0.5, look: -0.4 } });
  const c1 = { ...cop1, ...faceAt(t, [[0, 'neutral']]) };
  const c2 = { ...cop2, ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: kf(t, [[0, 1120], [len, 1180]]), cy: 560, s: kf(t, [[0, 1.25], [len, 1.38]]) };
  return (
    <StoreStack t={t + 2310} cam={cam} id="h7s5" dark={0.45} tubes={0} neon={0}
      out={DawnOut(t)}
      chars={[
        <Hero key="a" look={COP} pose={c1} rimId="rimR" shadow={0} />,
        <Hero key="b" look={COP} pose={c2} rimId="rimR" shadow={0} />,
      ]}
      charFeet={[feetY(c1), feetY(c2)]} />
  );
};

export const P7S6: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1380, 845, 0.96, { yaw: -0.45, look: -0.7, squash: 0.3, armR: { a: 54, b: -38 } }) },
    { f: len, p: idle(1380, 840, 0.96, { yaw: -0.4, look: -0.6, squash: 0.25, armR: { a: 48, b: -32 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'tired']]) };
  const cam = { cx: 1360, cy: 620, s: kf(t, [[0, 1.55], [len, 1.72]]) };
  return (
    <StoreStack t={t + 2324} cam={cam} id="h7s6" dark={0.42} tubes={0} neon={0}
      out={DawnOut(t)}
      chars={<Hero look={CALEB} pose={full} rimId="rimL" shadow={0} />}
      charFeet={[feetY(full)]}
      air={<line x1={1310} y1={810} x2={1255} y2={705} stroke="#5A6270" strokeWidth={10} strokeLinecap="round" />} />
  );
};

export const P7S7: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1340, 790, 0.96, { yaw: -0.5, look: -0.7, armL: { a: 44, b: -34 } }) },
    { f: len, p: idle(1340, 790, 0.96, { yaw: -0.45, look: -0.6, armL: { a: 58, b: -24 } }), ease: easeOut },
  ]);
  const cfull = { ...caleb, ...faceAt(t, [[0, 'worried']]) };
  const cop = { ...idle(1020, 800, 0.98, { yaw: 0.5, look: 0.6, expr: 'neutral', armL: { a: 18, b: -22 }, armR: { a: 20, b: -24 } }), ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: 1180, cy: 560, s: kf(t, [[0, 1.25], [len, 1.36]]) };
  return (
    <StoreStack t={t + 2338} cam={cam} id="h7s7" dark={0.22} tubes={0.5} neon={0}
      out={DawnOut(t)}
      chars={[
        <Hero key="c" look={COP} pose={cop} rimId="rimL" shadow={0} />,
        <Hero key="k" look={CALEB} pose={cfull} rimId="rimR" shadow={0} />,
      ]}
      charFeet={[feetY(cop), feetY(cfull)]} />
  );
};

export const P7S8: React.FC<ShotProps> = ({ t, len }) => {
  const cop = poseAt(t, [
    { f: 0, p: idle(1020, 800, 1.0, { yaw: 0.45, look: 0.5, headTilt: -0.05 }) },
    { f: len, p: idle(1020, 800, 1.0, { yaw: 0.4, look: 0.4, headTilt: 0.06, armR: { a: 28, b: -38 } }), ease: easeOut },
  ]);
  const caleb = { ...idle(1360, 845, 0.96, { yaw: -0.4, look: -0.6, squash: 0.3, armR: { a: 54, b: -38 } }), ...faceAt(t, [[0, 'worried']]) };
  const full = { ...cop, ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: 1060, cy: 560, s: kf(t, [[0, 1.55], [len, 1.7]]) };
  return (
    <StoreStack t={t + 2352} cam={cam} id="h7s8" dark={0.2} tubes={0.5} neon={0}
      out={DawnOut(t)}
      chars={[
        <Hero key="c" look={COP} pose={full} rimId="rimL" shadow={0} />,
        <Hero key="k" look={CALEB} pose={caleb} rimId="rimR" shadow={0} />,
      ]}
      charFeet={[feetY(full), feetY(caleb)]}
      air={<line x1={1300} y1={815} x2={1245} y2={705} stroke="#5A6270" strokeWidth={10} strokeLinecap="round" />} />
  );
};

export const P7S9: React.FC<ShotProps> = ({ t, len }) => {
  const cop = poseAt(t, [
    { f: 0, p: idle(1020, 800, 1.04, { yaw: 0.45, look: 0.5, headTilt: 0.05 }) },
    { f: len, p: idle(1020, 800, 1.04, { yaw: 0.4, look: 0.45, headTilt: -0.06 }), ease: easeOut },
  ]);
  const caleb = { ...idle(1360, 845, 0.96, { yaw: -0.4, look: -0.6, squash: 0.3, armR: { a: 54, b: -38 } }), ...faceAt(t, [[0, 'worried']]) };
  const full = { ...cop, ...faceAt(t, [[0, 'happy']]) };
  const cam = { cx: 1040, cy: 540, s: kf(t, [[0, 1.72], [len, 1.88]]) };
  return (
    <StoreStack t={t + 2366} cam={cam} id="h7s9" dark={0.2} tubes={0.5} neon={0}
      out={DawnOut(t)}
      chars={[
        <Hero key="c" look={COP} pose={full} rimId="rimL" shadow={0} />,
        <Hero key="k" look={CALEB} pose={caleb} rimId="rimR" shadow={0} />,
      ]}
      charFeet={[feetY(full), feetY(caleb)]}
      air={[
        <line key="bar" x1={1300} y1={815} x2={1245} y2={705} stroke="#5A6270" strokeWidth={10} strokeLinecap="round" />,
        <Dust key="d" t={t} seed={281} x0={780} y0={360} w={700} h={340} n={18} o={0.25} />,
      ]} />
  );
};

export const p7c1Shots: ShotMap = { P7S1: P7S1, P7S2: P7S2, P7S3: P7S3, P7S4: P7S4, P7S5: P7S5, P7S6: P7S6, P7S7: P7S7, P7S8: P7S8, P7S9: P7S9, P7S10: P7S8 };
