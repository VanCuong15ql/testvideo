import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p7c2 — DIALOGUE AT THE COUNTER: THE ARTHUR PENDELTON TWIST (P7S11–P7S18).
// Design: Friendly chief tells Caleb to rest and asks who handed him the shift. When Caleb
// says "Arthur Pendelton", the chief's smile vanishes: Arthur went missing 3 years ago.
// FAKE-3D: StoreStack interiors; Say tails via scrZ on each speaker's charZ plane.
// Keyframe budget: >=3 independent movers per shot (pose shifts, cam moves, Say bubble pop/wobble, morning dust).

const {
  CALEB, COP, kf, easeOut, poseAt, faceAt, idle, Hero,
  Say, headTop, Dust, DreadPulse,
  StoreStack, charZ, feetY, scrZ,
} = K;

const DawnOut = (t: number) => <K.LotThroughGlass t={t} dawn />;
/** Say tail tip on the speaker's own depth plane. */
const tail = (cam: { cx: number; cy: number; s: number }, pose: K.Pose): [number, number] =>
  scrZ(cam, charZ(feetY(pose)), ...headTop(pose));

export const P7S10: React.FC<ShotProps> = ({ t, len }) => {
  const cop = poseAt(t, [
    { f: 0, p: idle(1020, 800, 1.0, { yaw: 0.5, look: 0.6, armR: { a: 32, b: -30 } }) },
    { f: len, p: idle(1020, 800, 1.0, { yaw: 0.5, look: 0.6, armR: { a: 42, b: -24 } }), ease: easeOut },
  ]);
  const cfull = { ...cop, ...faceAt(t, [[0, 'happy']]) };
  const caleb = { ...idle(1340, 790, 0.96, { yaw: -0.45, look: -0.6, expr: 'tired' }), ...faceAt(t, [[0, 'tired']]) };
  const cam = { cx: 1120, cy: 560, s: kf(t, [[0, 1.32], [len, 1.44]]) };
  const [tx, ty] = tail(cam, cfull);
  return (
    <>
      <StoreStack t={t + 2380} cam={cam} id="h7s10" dark={0.2} tubes={0.5} neon={0}
        out={DawnOut(t)}
        chars={[
          <Hero key="c" look={COP} pose={cfull} rimId="rimL" shadow={0} />,
          <Hero key="k" look={CALEB} pose={caleb} rimId="rimR" shadow={0} />,
        ]}
        charFeet={[feetY(cfull), feetY(caleb)]} />
      <Say x={580} y={240} tx={tx} ty={ty} text="You should get some rest, kid. Night shifts out here can make your mind conjure up anything." at={12} until={len + 4} t={t} maxW={540} />
    </>
  );
};

export const P7S11: React.FC<ShotProps> = ({ t, len }) => {
  const cop = poseAt(t, [
    { f: 0, p: idle(1020, 800, 1.02, { yaw: 0.45, look: 0.55, armR: { a: 36, b: -28 } }) },
    { f: len, p: idle(1020, 800, 1.02, { yaw: 0.48, look: 0.6, armL: { a: 28, b: -34 }, armR: { a: 24, b: -26 } }), ease: easeOut },
  ]);
  const full = { ...cop, ...faceAt(t, [[0, 'happy']]) };
  const caleb = { ...idle(1340, 790, 0.96, { yaw: -0.45, look: -0.6, expr: 'tired' }), ...faceAt(t, [[0, 'tired']]) };
  const cam = { cx: 1060, cy: 560, s: kf(t, [[0, 1.58], [len, 1.72]]) };
  const [tx, ty] = tail(cam, full);
  return (
    <>
      <StoreStack t={t + 2394} cam={cam} id="h7s11" dark={0.2} tubes={0.5} neon={0}
        out={DawnOut(t)}
        chars={[
          <Hero key="c" look={COP} pose={full} rimId="rimL" shadow={0} />,
          <Hero key="k" look={CALEB} pose={caleb} rimId="rimR" shadow={0} />,
        ]}
        charFeet={[feetY(full), feetY(caleb)]} />
      <Say x={560} y={220} tx={tx} ty={ty} text="Night shifts on this stretch can make your mind conjure up anything." at={-6} until={len + 4} t={t} maxW={500} />
    </>
  );
};

export const P7S12: React.FC<ShotProps> = ({ t, len }) => {
  const cop = poseAt(t, [
    { f: 0, p: idle(1020, 800, 1.0, { yaw: 0.45, look: 0.5, armR: { a: 24, b: -28 } }) },
    { f: len, p: idle(1020, 800, 1.0, { yaw: 0.52, look: 0.65, armR: { a: 44, b: -24 }, handR: 'point' }), ease: easeOut },
  ]);
  const cfull = { ...cop, ...faceAt(t, [[0, 'neutral']]) };
  const caleb = { ...idle(1340, 790, 0.96, { yaw: -0.45, look: -0.6, expr: 'tired' }), ...faceAt(t, [[0, 'tired']]) };
  const cam = { cx: 1140, cy: 560, s: kf(t, [[0, 1.35], [len, 1.46]]) };
  const [tx, ty] = tail(cam, cfull);
  return (
    <>
      <StoreStack t={t + 2408} cam={cam} id="h7s12" dark={0.2} tubes={0.5} neon={0}
        out={DawnOut(t)}
        chars={[
          <Hero key="c" look={COP} pose={cfull} rimId="rimL" shadow={0} />,
          <Hero key="k" look={CALEB} pose={caleb} rimId="rimR" shadow={0} />,
        ]}
        charFeet={[feetY(cfull), feetY(caleb)]} />
      <Say x={580} y={220} tx={tx} ty={ty} text="By the way — who handed the shift over to you last night?" at={-6} until={len} t={t} maxW={500} />
    </>
  );
};

export const P7S13: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1340, 790, 1.02, { yaw: -0.4, look: -0.6 }) },
    { f: len, p: idle(1340, 790, 1.02, { yaw: -0.45, look: -0.7, armL: { a: 26, b: -34 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'tired']]) };
  const cop = { ...idle(1020, 800, 1.0, { yaw: 0.5, look: 0.6 }), ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: 1320, cy: 560, s: kf(t, [[0, 1.64], [len, 1.76]]) };
  const [tx, ty] = tail(cam, full);
  return (
    <>
      <StoreStack t={t + 2422} cam={cam} id="h7s13" dark={0.2} tubes={0.5} neon={0}
        out={DawnOut(t)}
        chars={[
          <Hero key="c" look={COP} pose={cop} rimId="rimL" shadow={0} />,
          <Hero key="k" look={CALEB} pose={full} rimId="rimR" shadow={0} />,
        ]}
        charFeet={[feetY(cop), feetY(full)]} />
      <Say x={1360} y={240} tx={tx} ty={ty} text="Ah… Arthur. Arthur Pendelton." at={31} until={len + 4} t={t} maxW={440} />
    </>
  );
};

export const P7S14: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = { ...idle(1340, 790, 1.04, { yaw: -0.45, look: -0.7, expr: 'tired', armL: { a: 28, b: -36 } }), ...faceAt(t, [[0, 'tired']]) };
  const cop = { ...idle(1020, 800, 1.0, { yaw: 0.5, look: 0.6 }), ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: 1320, cy: 560, s: kf(t, [[0, 1.76], [len, 1.88]]) };
  const [tx, ty] = tail(cam, caleb);
  return (
    <>
      <StoreStack t={t + 2435} cam={cam} id="h7s14" dark={0.2} tubes={0.5} neon={0}
        out={DawnOut(t)}
        chars={[
          <Hero key="c" look={COP} pose={cop} rimId="rimL" shadow={0} />,
          <Hero key="k" look={CALEB} pose={caleb} rimId="rimR" shadow={0} />,
        ]}
        charFeet={[feetY(cop), feetY(caleb)]} />
      <Say x={1360} y={240} tx={tx} ty={ty} text="He's the manager here." at={-6} until={len} t={t} maxW={400} />
    </>
  );
};

export const P7S15: React.FC<ShotProps> = ({ t, len }) => {
  const cop = poseAt(t, [
    { f: 0, p: idle(1020, 800, 1.06, { yaw: 0.45, look: 0.55 }) },
    { f: 35, p: idle(1020, 800, 1.06, { yaw: 0.45, look: 0.65, headTilt: -0.05 }), ease: easeOut },
    { f: len, p: idle(1020, 800, 1.06, { yaw: 0.45, look: 0.65, headTilt: -0.06 }) },
  ]);
  const full = { ...cop, ...faceAt(t, [[0, 'happy'], [30, 'shock']]) };
  const caleb = { ...idle(1340, 790, 0.96, { yaw: -0.45, look: -0.6, expr: 'tired' }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1030, cy: 540, s: kf(t, [[0, 1.75], [len, 1.98]]) };
  return (
    <>
      <StoreStack t={t + 2448} cam={cam} id="h7s15" dark={0.26} tubes={0.45} neon={0}
        out={DawnOut(t)}
        chars={[
          <Hero key="c" look={COP} pose={full} rimId="rimL" shadow={0} />,
          <Hero key="k" look={CALEB} pose={caleb} rimId="rimR" shadow={0} />,
        ]}
        charFeet={[feetY(full), feetY(caleb)]} />
      <DreadPulse t={t} from={30} o={0.18} />
    </>
  );
};

export const P7S16: React.FC<ShotProps> = ({ t, len }) => {
  const cop = { ...idle(1020, 800, 1.1, { yaw: 0.42, look: 0.7, headTilt: -0.06, expr: 'worried' }), ...faceAt(t, [[0, 'worried']]) };
  const caleb = { ...idle(1340, 790, 0.96, { yaw: -0.45, look: -0.6, expr: 'shock' }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1030, cy: 520, s: kf(t, [[0, 1.98], [len, 2.18]]) };
  return (
    <StoreStack t={t + 2462} cam={cam} id="h7s16" dark={0.28} tubes={0.45} neon={0}
      out={DawnOut(t)}
      chars={[
        <Hero key="c" look={COP} pose={cop} rimId="rimL" shadow={0} />,
        <Hero key="k" look={CALEB} pose={caleb} rimId="rimR" shadow={0} />,
      ]}
      charFeet={[feetY(cop), feetY(caleb)]}
      air={<Dust t={t} seed={291} x0={780} y0={360} w={540} h={320} n={16} o={0.24} />} />
  );
};

export const P7S17: React.FC<ShotProps> = ({ t, len }) => {
  const cop = poseAt(t, [
    { f: 0, p: idle(1020, 800, 1.0, { yaw: 0.48, look: 0.65 }) },
    { f: len, p: idle(1020, 800, 1.0, { yaw: 0.5, look: 0.7, armR: { a: 28, b: -30 } }), ease: easeOut },
  ]);
  const cfull = { ...cop, ...faceAt(t, [[0, 'worried']]) };
  const caleb = { ...idle(1340, 790, 0.96, { yaw: -0.45, look: -0.6, expr: 'shock' }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1160, cy: 560, s: kf(t, [[0, 1.35], [len, 1.46]]) };
  const [tx, ty] = tail(cam, cfull);
  return (
    <>
      <StoreStack t={t + 2475} cam={cam} id="h7s17" dark={0.28} tubes={0.45} neon={0}
        out={DawnOut(t)}
        chars={[
          <Hero key="c" look={COP} pose={cfull} rimId="rimL" shadow={0} />,
          <Hero key="k" look={CALEB} pose={caleb} rimId="rimR" shadow={0} />,
        ]}
        charFeet={[feetY(cfull), feetY(caleb)]} />
      <Say x={580} y={220} tx={tx} ty={ty} text="You sure? Arthur Pendelton went missing on a night shift…" at={32} until={len + 4} t={t} maxW={500} />
    </>
  );
};

export const P7S18: React.FC<ShotProps> = ({ t, len }) => {
  const cop = { ...idle(1020, 800, 1.02, { yaw: 0.5, look: 0.7, expr: 'worried', armR: { a: 30, b: -32 } }), ...faceAt(t, [[0, 'worried']]) };
  const caleb = { ...idle(1340, 790, 0.96, { yaw: -0.45, look: -0.6, expr: 'shock' }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1140, cy: 560, s: kf(t, [[0, 1.46], [len, 1.58]]) };
  const [tx, ty] = tail(cam, cop);
  return (
    <>
      <StoreStack t={t + 2488} cam={cam} id="h7s18" dark={0.3} tubes={0.4} neon={0}
        out={DawnOut(t)}
        chars={[
          <Hero key="c" look={COP} pose={cop} rimId="rimL" shadow={0} />,
          <Hero key="k" look={CALEB} pose={caleb} rimId="rimR" shadow={0} />,
        ]}
        charFeet={[feetY(cop), feetY(caleb)]} />
      <Say x={580} y={220} tx={tx} ty={ty} text="…right here at this station. Three years ago to the day." at={-6} until={len + 4} t={t} maxW={490} />
    </>
  );
};

export const P7S19: React.FC<ShotProps> = ({ t, len }) => {
  const cop = { ...idle(1020, 800, 1.04, { yaw: 0.45, look: 0.65, expr: 'worried' }), ...faceAt(t, [[0, 'worried']]) };
  const caleb = { ...idle(1340, 790, 0.96, { yaw: -0.45, look: -0.6, expr: 'shock' }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1060, cy: 560, s: kf(t, [[0, 1.65], [len, 1.8]]) };
  const [tx, ty] = tail(cam, cop);
  return (
    <>
      <StoreStack t={t + 2500} cam={cam} id="h7s19" dark={0.32} tubes={0.4} neon={0}
        out={DawnOut(t)}
        chars={[
          <Hero key="c" look={COP} pose={cop} rimId="rimL" shadow={0} />,
          <Hero key="k" look={CALEB} pose={caleb} rimId="rimR" shadow={0} />,
        ]}
        charFeet={[feetY(cop), feetY(caleb)]} />
      <Say x={580} y={220} tx={tx} ty={ty} text="The case file still sits on my desk." at={-6} until={len} t={t} maxW={480} />
      <DreadPulse t={t} o={0.2} />
    </>
  );
};

export const p7c2Shots: ShotMap = { P7S11: P7S10, P7S12: P7S12, P7S13: P7S13, P7S14: P7S15, P7S15: P7S16, P7S16: P7S17, P7S17: P7S18, P7S18: P7S19 };
