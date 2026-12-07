import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p5c3 — CALEB'S GUILT & FINGER HOVERING OVER THE UNLOCK BUTTON (P5S22–P5S31).
// Design: Crushed by 911 guilt, Caleb whispers "No way…" and steps to the counter,
// trembling finger hovering inches above the green auto-unlock button.
// FAKE-3D: StoreStack for store beats (unlockGlow on counter plane), Maya vignettes 3-plane,
// unlock-button inserts stay flat.
// Keyframe budget: >=3 independent movers per shot (pose reach/tremble, cam moves, unlock glow pulse, Maya outside).

const {
  CALEB, MAYA, CAL_SEAT, camT, kf, easeOut,
  poseAt, faceAt, idle, Hero, Say, headTop,
  Glow, DreadPulse,
  StoreStack, DG, charZ, feetY, scrZ,
} = K;

const TruckOut = (t: number) => <K.LotThroughGlass t={t} truck neon={0} dark={0.5} />;

export const P5S16: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1280, 785, 1.04, { yaw: -0.35, look: -0.7, armL: { a: 28, b: -34 }, armR: { a: 26, b: -32 } }) },
    { f: len, p: idle(1280, 790, 1.04, { yaw: -0.3, look: -0.6, headTilt: -0.1, armL: { a: 38, b: -54 }, armR: { a: 36, b: -52 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: 1280, cy: 560, s: kf(t, [[0, 1.65], [len, 1.85]]) };
  return (
    <>
      <StoreStack t={t + 1810} cam={cam} id="h5s16" dark={0.86} tubes={0} neon={0}
        out={<K.LotThroughGlass t={t} truck neon={0} dark={0.5} figure="maya" />}
        unlockGlow={0.8}
        chars={<Hero look={CALEB} pose={full} rimId="rimL" shadow={0} />}
        charFeet={[feetY(full)]} />
      <DreadPulse t={t} o={0.2} />
    </>
  );
};

export const P5S17: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1240, 788, 1.04, { yaw: -0.45, look: -0.75, headTilt: -0.12, armL: { a: 40, b: -58 }, armR: { a: 34, b: -48 } }) },
    { f: len, p: idle(1220, 790, 1.04, { yaw: -0.5, look: -0.8, headTilt: -0.06, armL: { a: 48, b: -68 }, armR: { a: 42, b: -56 } }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: kf(t, [[0, 1260], [len, 1220]]), cy: 560, s: kf(t, [[0, 1.55], [len, 1.72]]) };
  return (
    <>
      <StoreStack t={t + 1825} cam={cam} id="h5s17" dark={0.88} tubes={0} neon={0}
        out={<K.LotThroughGlass t={t} truck neon={0} dark={0.5} figure="maya" />}
        unlockGlow={0.9}
        chars={<Hero look={CALEB} pose={full} rimId="rimRed" shadow={0} />}
        charFeet={[feetY(full)]} />
      <DreadPulse t={t} o={0.24} />
    </>
  );
};

export const P5S18: React.FC<ShotProps> = ({ t, len }) => {
  const maya = { ...idle(960, 780, 1.18, { yaw: 0.08, look: 0, armL: { a: 74, b: -14 }, armR: { a: 74, b: -14 } }), ...faceAt(t, [[0, 'worried']]) };
  const cam = { cx: 960, cy: 520, s: kf(t, [[0, 1.6], [len, 1.78]]) };
  const z = charZ(feetY(maya));
  return (
    <>
      <DG cam={cam} z={0.85}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#101426" />
        <Glow x={960} y={480} r={340} o={0.28} kind="cool" />
      </DG>
      <DG cam={cam} z={z}>
        <Hero look={MAYA} pose={maya} rimId="rimL" shadow={0} />
      </DG>
    </>
  );
};

export const P5S19: React.FC<ShotProps> = ({ t, len }) => {
  const maya = { ...idle(960, 785, 1.28, { yaw: 0.06, look: 0, armL: { a: 70, b: -16 }, armR: { a: 70, b: -16 } }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: kf(t, [[0, 960], [len, 975]]), cy: kf(t, [[0, 540], [len, 460]]), s: kf(t, [[0, 1.85], [len, 2.2]]) };
  const z = charZ(feetY(maya));
  return (
    <>
      <DG cam={cam} z={0.85}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#101426" />
        <Glow x={960} y={440} r={300} o={0.25} kind="cool" />
      </DG>
      <DG cam={cam} z={z}>
        <Hero look={MAYA} pose={maya} rimId="rimL" shadow={0} />
      </DG>
    </>
  );
};

export const P5S20: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: 960, cy: 520, s: kf(t, [[0, 1.48], [len, 1.65]]) };
  const zm = charZ(feetY(idle(740, 780, 0.96)));
  const zc = charZ(feetY(idle(1180, 780, 0.96)));
  return (
    <>
      <DG cam={cam} z={0.85}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#121426" />
        <Glow x={740} y={480} r={280} o={0.24} kind="cool" />
        <Glow x={1180} y={480} r={280} o={0.24} kind="red" />
      </DG>
      <DG cam={cam} z={zm}>
        <Hero look={MAYA} pose={idle(740, 780, 0.96, { yaw: 0.4, look: 0.5, expr: 'worried' })} rimId="rimL" shadow={0} />
      </DG>
      <DG cam={cam} z={zc}>
        <Hero look={CALEB} pose={idle(1180, 780, 0.96, { yaw: -0.4, look: -0.5, expr: 'worried' })} rimId="rimRed" shadow={0} />
      </DG>
    </>
  );
};

export const P5S21: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1200, 785, 1.08, { yaw: -0.3, look: -0.6, headTilt: -0.06 }) },
    { f: len, p: idle(1200, 785, 1.08, { yaw: -0.3, look: -0.65, headTilt: -0.1 }), ease: easeOut },
  ]);
  const full = { ...caleb, ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1200, cy: 540, s: kf(t, [[0, 1.85], [len, 1.98]]) };
  const z = charZ(feetY(full));
  const [tx, ty] = scrZ(cam, z, ...headTop(full));
  return (
    <>
      <StoreStack t={t + 1870} cam={cam} id="h5s21" dark={0.86} tubes={0} neon={0}
        out={TruckOut(t)}
        unlockGlow={1}
        chars={<Hero look={CALEB} pose={full} rimId="rimL" shadow={0} />}
        charFeet={[feetY(full)]} />
      <Say x={680} y={240} tx={tx} ty={ty} text="No way…" at={24} until={68} t={t} maxW={360} />
    </>
  );
};

export const P5S22: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = idle(1200, 785, 1.12, { yaw: -0.25, look: -0.5, headTilt: -0.08, expr: 'worried', blink: 0.4 });
  const cam = { cx: 1200, cy: 520, s: kf(t, [[0, 2.05], [len, 2.25]]) };
  return (
    <StoreStack t={t + 1882} cam={cam} id="h5s22" dark={0.86} tubes={0} neon={0}
      out={TruckOut(t)}
      unlockGlow={1}
      chars={<Hero look={CALEB} pose={caleb} rimId="rimL" shadow={0} />}
      charFeet={[feetY(caleb)]} />
  );
};

export const P5S23: React.FC<ShotProps> = ({ t, len }) => {
  const reachX = kf(t, [[0, 820], [len, 940]], easeOut);
  const trem = Math.sin(t * 0.9) * 3;
  return (
    <>
      <g transform={camT(960, 540, kf(t, [[0, 1.6], [len, 1.88]]))}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#181620" />
        {/* desk surface + glowing green auto-unlock button */}
        <rect x={420} y={500} width={1080} height={440} fill="#4A3A2C" stroke="#0D0A14" strokeWidth={6} />
        <g transform="translate(1060 540)">
          <rect x={-70} y={-50} width={140} height={100} rx={12} fill="#2A2838" stroke="#0D0A14" strokeWidth={5} />
          <circle cx={0} cy={0} r={34} fill="#5AE28A" stroke="#0D0A14" strokeWidth={5} />
          <text x={0} y={6} textAnchor="middle" fontFamily="monospace" fontSize={14} fontWeight={700} fill="#0D0A14">UNLOCK</text>
          <Glow x={0} y={0} r={140} o={0.45 + 0.15 * Math.sin(t * 0.25)} kind="cool" />
        </g>
        {/* Caleb's trembling arm reaching toward button */}
        <g transform={`translate(${reachX} ${530 + trem})`}>
          <rect x={-360} y={-32} width={340} height={64} rx={18} fill="#3B4758" stroke="#0D0A14" strokeWidth={6} />
          <circle cx={-10} cy={0} r={32} fill="#E4BA9A" stroke="#0D0A14" strokeWidth={5} />
          <rect x={6} y={-10} width={44} height={20} rx={10} fill="#E4BA9A" stroke="#0D0A14" strokeWidth={4} />
        </g>
      </g>
      <DreadPulse t={t} o={0.22} />
    </>
  );
};

export const P5S24: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(1040, 540, kf(t, [[0, 1.95], [len, 2.25]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#16141E" />
    <rect x={420} y={500} width={1080} height={440} fill="#4A3A2C" stroke="#0D0A14" strokeWidth={6} />
    <g transform="translate(1060 540)">
      <rect x={-70} y={-50} width={140} height={100} rx={12} fill="#2A2838" stroke="#0D0A14" strokeWidth={5} />
      <circle cx={0} cy={0} r={34} fill="#5AE28A" stroke="#0D0A14" strokeWidth={5} />
      <Glow x={0} y={0} r={160} o={0.5 + 0.15 * Math.sin(t * 0.3)} kind="cool" />
    </g>
    <g transform={`translate(${kf(t, [[0, 940], [len, 995]], easeOut)} ${530 + Math.sin(t * 1.0) * 2.5})`}>
      <rect x={-360} y={-32} width={340} height={64} rx={18} fill="#3B4758" stroke="#0D0A14" strokeWidth={6} />
      <circle cx={-10} cy={0} r={32} fill="#E4BA9A" stroke="#0D0A14" strokeWidth={5} />
      <rect x={6} y={-10} width={44} height={20} rx={10} fill="#E4BA9A" stroke="#0D0A14" strokeWidth={4} />
    </g>
  </g>
);

export const P5S25: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = idle(1190, 785, 1.05, { yaw: -0.35, look: -0.6, expr: 'worried', armL: { a: 48, b: -34 }, armR: { a: 34, b: -38 } });
  const cam = { cx: 1160, cy: 560, s: kf(t, [[0, 1.48], [len, 1.65]]) };
  return (
    <>
      <StoreStack t={t + 1920} cam={cam} id="h5s25" dark={0.86} tubes={0} neon={0}
        out={<K.LotThroughGlass t={t} truck neon={0} dark={0.5} figure="maya" />}
        unlockGlow={1}
        chars={<Hero look={CALEB} pose={caleb} rimId="rimL" shadow={0} />}
        charFeet={[feetY(caleb)]} />
      <DreadPulse t={t} o={0.26} />
    </>
  );
};

export const p5c3Shots: ShotMap = { P5S22: P5S16, P5S23: P5S17, P5S24: P5S18, P5S25: P5S19, P5S26: P5S20, P5S27: P5S21, P5S28: P5S22, P5S29: P5S23, P5S30: P5S24, P5S31: P5S25 };
