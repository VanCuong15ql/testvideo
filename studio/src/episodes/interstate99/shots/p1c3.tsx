import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p1c3 — 10 PM: ARTHUR HANDOVER & DEPARTURE (P1S21–P1S32).
// Design: Arthur nervously passes keys & rulebook to Caleb, delivers strict warning bubbles,
// then speeds away leaving Caleb alone under the broken red neon glow.
// Depth: GasStore + glass snow → Arthur (left of counter) + Caleb (behind counter) → CounterFace + CounterProps → OTS blur / Say bubbles.
// Keyframe budget: >=3 independent movers per shot (Arthur/Caleb pose keys, motivated camera, glass snow, coffee steam, neon flicker).

const {
  GasLot, GasStore, LotThroughGlass, Snow, Dust, Glow, Foreground,
  CALEB, ARTHUR, ARTHUR_POS, CAL_STAND, camT, kf, easeOut, easeIn,
  poseAt, faceAt, idle, Hero, Say, scr, headTop, CounterFace, CounterProps,
} = K;

export const P1S18: React.FC<ShotProps> = ({ t, len }) => {
  const arthur = poseAt(t, [
    { f: 0, p: idle(980, ARTHUR_POS.y, ARTHUR_POS.s, { yaw: 0.45, look: 0.3, facing: 1, armL: { a: 12, b: -10 }, armR: { a: 28, b: -34 } }) },
    { f: len, p: idle(1025, ARTHUR_POS.y, ARTHUR_POS.s, { yaw: 0.55, look: 0.2, facing: 1, armL: { a: 16, b: -14 }, armR: { a: 34, b: -40 } }), ease: easeOut },
  ]);
  const aFace = faceAt(t, [[0, 'tired']]);
  return (
    <g transform={camT(kf(t, [[0, 1060], [len, 1080]]), kf(t, [[0, 560], [len, 550]]), kf(t, [[0, 1.42], [len, 1.58]]))}>
      <GasStore t={t + 210} id="h1s18" dark={0.14} tubes={1} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={ARTHUR} pose={{ ...arthur, ...aFace }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0} />
      <Dust t={t} seed={51} x0={700} y0={360} w={900} h={350} n={20} o={0.28} />
    </g>
  );
};

export const P1S19: React.FC<ShotProps> = ({ t, len }) => {
  const arthur = poseAt(t, [
    { f: 0, p: idle(1030, ARTHUR_POS.y, 1.02, { yaw: 0.4, look: -0.3, headTilt: -0.08, armL: { a: 18, b: -18 }, armR: { a: 38, b: -48 } }) },
    { f: len, p: idle(1035, ARTHUR_POS.y, 1.02, { yaw: 0.45, look: -0.5, headTilt: -0.1, armL: { a: 22, b: -24 }, armR: { a: 42, b: -52 } }), ease: easeOut },
  ]);
  const aFace = faceAt(t, [[0, 'worried']]);
  return (
    <g transform={camT(kf(t, [[0, 1040], [len, 1045]]), kf(t, [[0, 555], [len, 545]]), kf(t, [[0, 1.88], [len, 2.08]]))}>
      <GasStore t={t + 225} id="h1s19" dark={0.2} tubes={0.9} out={<LotThroughGlass t={t} neon={0.8} />} />
      <Hero look={ARTHUR} pose={{ ...arthur, ...aFace }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0} />
    </g>
  );
};

export const P1S20: React.FC<ShotProps> = ({ t, len }) => {
  const arthur = poseAt(t, [
    { f: 0, p: idle(1040, ARTHUR_POS.y, 0.98, { yaw: 0.65, look: 0.4, armL: { a: 36, b: -42 }, armR: { a: 24, b: -28 } }) },
    { f: len, p: idle(1065, ARTHUR_POS.y, 0.98, { yaw: 0.72, look: 0.5, armL: { a: 44, b: -52 }, armR: { a: 30, b: -34 } }), ease: easeOut },
  ]);
  const aFace = faceAt(t, [[0, 'worried']]);
  return (
    <g transform={camT(kf(t, [[0, 1060], [len, 1080]]), 580, kf(t, [[0, 1.55], [len, 1.68]]))}>
      <GasStore t={t + 238} id="h1s20" dark={0.18} tubes={0.95} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={ARTHUR} pose={{ ...arthur, ...aFace }} rimId="rimR" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0} />
    </g>
  );
};

export const P1S21: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(1340, 780, 0.98, { yaw: -0.45, look: -0.7, armL: { a: 18, b: -18 }, armR: { a: 26, b: -24 } }) },
    { f: 100, p: idle(1335, 780, 0.98, { yaw: -0.5, look: -0.6, armL: { a: 38, b: -32 }, armR: { a: 46, b: -38 } }), ease: easeOut },
    { f: len, p: idle(1335, 780, 0.98, { yaw: -0.5, look: -0.6, armL: { a: 38, b: -32 }, armR: { a: 46, b: -38 } }) },
  ]);
  const cFace = faceAt(t, [[0, 'neutral'], [90, 'worried']]);
  return (
    <g transform={camT(kf(t, [[0, 1220], [len, 1260]]), kf(t, [[0, 590], [len, 580]]), kf(t, [[0, 1.38], [len, 1.52]]))}>
      <GasStore t={t + 250} id="h1s21" dark={0.16} tubes={1} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={CALEB} pose={{ ...caleb, ...cFace }} rimId="rimL" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0} />
      {/* brass key ring sliding across counter */}
      <g transform={`translate(${kf(t, [[20, 1140], [110, 1290]])} 658)`}>
        <circle r={12} fill="none" stroke="#D9A84E" strokeWidth={4} />
        <rect x={8} y={-3} width={22} height={6} rx={2} fill="#D9A84E" />
      </g>
      <Foreground blur={12}>
        <path d="M 520 1080 Q 540 580 760 470 Q 940 500 940 1080 Z" fill="#181626" opacity={0.92} />
      </Foreground>
    </g>
  );
};

export const P1S22: React.FC<ShotProps> = ({ t, len }) => {
  const arthur = poseAt(t, [
    { f: 0, p: idle(ARTHUR_POS.x, ARTHUR_POS.y, ARTHUR_POS.s, { yaw: 0.5, look: 0.4, armL: { a: 16, b: -18 }, armR: { a: 54, b: -24 }, handR: 'point' }) },
    { f: len, p: idle(ARTHUR_POS.x, ARTHUR_POS.y, ARTHUR_POS.s, { yaw: 0.55, look: 0.5, armL: { a: 14, b: -16 }, armR: { a: 62, b: -18 }, handR: 'point' }), ease: easeOut },
  ]);
  const caleb = idle(1340, 780, 0.96, { yaw: -0.45, look: -0.6, expr: 'neutral', armL: { a: 14, b: -14 }, armR: { a: 24, b: -28 } });
  const [tx, ty] = scr(1160, 560, 1.32, ...headTop(arthur));
  return (
    <>
      <g transform={camT(1160, 560, kf(t, [[0, 1.28], [len, 1.36]]))}>
        <GasStore t={t + 266} id="h1s22" dark={0.18} tubes={0.95} out={<LotThroughGlass t={t} neon={0.9} />} />
        <Hero look={ARTHUR} pose={{ ...arthur, ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0} />
        <Hero look={CALEB} pose={caleb} rimId="rimL" shadow={0} />
        <CounterFace />
        <CounterProps t={t} dark={0} />
      </g>
      <Say x={580} y={240} tx={tx} ty={ty} text="Just follow every single word in the book." at={60} until={len} t={t} maxW={460} />
    </>
  );
};

export const P1S23: React.FC<ShotProps> = ({ t, len }) => {
  const arthur = poseAt(t, [
    { f: 0, p: idle(ARTHUR_POS.x, ARTHUR_POS.y, 1.04, { yaw: 0.45, look: 0.5, armL: { a: 22, b: -24 }, armR: { a: 48, b: -22 }, handR: 'point' }) },
    { f: len, p: idle(ARTHUR_POS.x + 8, ARTHUR_POS.y, 1.04, { yaw: 0.5, look: 0.6, tilt: 0.05, armL: { a: 28, b: -30 }, armR: { a: 58, b: -18 }, handR: 'point' }), ease: easeOut },
  ]);
  const [tx, ty] = scr(1070, 560, 1.8, ...headTop(arthur));
  return (
    <>
      <g transform={camT(kf(t, [[0, 1060], [len, 1080]]), 560, kf(t, [[0, 1.72], [len, 1.88]]))}>
        <GasStore t={t + 279} id="h1s23" dark={0.22} tubes={0.9} out={<LotThroughGlass t={t} neon={0.85} />} />
        <Hero look={ARTHUR} pose={{ ...arthur, ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0} />
        <CounterFace />
        <CounterProps t={t} dark={0} />
      </g>
      <Say x={560} y={230} tx={tx} ty={ty} text="Don't improvise. Don't get curious. Don't play the hero." at={13} until={len} t={t} maxW={480} />
    </>
  );
};

export const P1S24: React.FC<ShotProps> = ({ t, len }) => {
  const arthur = poseAt(t, [
    { f: 0, p: idle(ARTHUR_POS.x, ARTHUR_POS.y, ARTHUR_POS.s, { yaw: 0.48, look: 0.55, armL: { a: 18, b: -20 }, armR: { a: 36, b: -30 } }) },
    { f: len, p: idle(ARTHUR_POS.x - 10, ARTHUR_POS.y, ARTHUR_POS.s, { yaw: 0.35, look: 0.65, armL: { a: 22, b: -24 }, armR: { a: 40, b: -34 } }), ease: easeOut },
  ]);
  const caleb = poseAt(t, [
    { f: 0, p: idle(1340, 780, 0.96, { yaw: -0.4, look: -0.7, expr: 'neutral' }) },
    { f: len, p: idle(1340, 780, 0.96, { yaw: -0.45, look: -0.8, expr: 'worried' }), ease: easeOut },
  ]);
  const [tx, ty] = scr(1160, 560, 1.32, ...headTop(arthur));
  return (
    <>
      <g transform={camT(1160, 560, kf(t, [[0, 1.28], [len, 1.36]]))}>
        <GasStore t={t + 291} id="h1s24" dark={0.22} tubes={0.9} out={<LotThroughGlass t={t} neon={0.85} />} />
        <Hero look={ARTHUR} pose={{ ...arthur, ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0} />
        <Hero look={CALEB} pose={caleb} rimId="rimL" shadow={0} />
        <CounterFace />
        <CounterProps t={t} dark={0} />
      </g>
      <Say x={580} y={240} tx={tx} ty={ty} text="And no matter what you hear out there… do not…" at={9} until={len} t={t} maxW={490} />
    </>
  );
};

export const P1S25: React.FC<ShotProps> = ({ t, len }) => {
  const arthur = poseAt(t, [
    { f: 0, p: idle(1140, 795, 0.96, { yaw: -0.35, look: 0.6, facing: -1, armL: { a: 30, b: -20 } }) },
    { f: 65, p: idle(1190, 795, 0.94, { yaw: -0.65, look: -0.5, facing: -1, armL: { a: 45, b: -15 } }), ease: easeOut },
    { f: len, p: idle(1235, 795, 0.92, { yaw: -0.8, look: -0.6, facing: -1, armL: { a: 20, b: -10 } }), ease: easeIn },
  ]);
  const [tx, ty] = scr(1160, 550, 1.5, ...headTop(arthur));
  return (
    <>
      <g transform={camT(kf(t, [[0, 1140], [len, 1180]]), 550, kf(t, [[0, 1.45], [len, 1.58]]))}>
        <GasStore t={t + 304} id="h1s25" dark={0.24} tubes={0.9} out={<LotThroughGlass t={t} neon={0.85} />} />
        <Hero look={ARTHUR} pose={{ ...arthur, ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0} />
        <CounterFace />
        <CounterProps t={t} dark={0} />
      </g>
      <Say x={640} y={230} tx={tx} ty={ty} text="Do not open the door after midnight." at={13} until={64} t={t} maxW={440} />
    </>
  );
};

export const P1S26: React.FC<ShotProps> = ({ t, len }) => {
  const px = kf(t, [[0, 1180], [len, 220]], easeIn);
  return (
    <g transform={camT(kf(t, [[0, 1020], [len, 860]]), kf(t, [[0, 620], [len, 640]]), kf(t, [[0, 1.15], [len, 1.05]]))}>
      <GasLot t={t + 318} id="h1s26" time="night" />
      {/* Arthur's rusty pickup pulling out onto Route 99 */}
      <g transform={`translate(${px} 835) scale(0.88)`}>
        <ellipse cx={0} cy={10} rx={150} ry={18} fill="#000" opacity={0.4} />
        <path d="M -140 -60 L -70 -60 L -45 -105 L 40 -105 L 65 -60 L 145 -50 L 150 0 L -140 0 Z" fill="#5E4638" stroke="#0D0A14" strokeWidth={5} />
        <polygon points="-140,-45 -520,-90 -520,10 -140,-10" fill="#FFF2B8" opacity={0.2} style={{ mixBlendMode: 'screen' }} />
        <circle cx={142} cy={-26} r={7} fill="#FF3B30" />
        <circle cx={-85} cy={0} r={24} fill="#141418" stroke="#3A3A44" strokeWidth={5} />
        <circle cx={85} cy={0} r={24} fill="#141418" stroke="#3A3A44" strokeWidth={5} />
      </g>
      <Snow t={t * 1.3} n={110} o={0.85} wind={45} />
    </g>
  );
};

export const P1S27: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(CAL_STAND.x + 120, CAL_STAND.y, 0.94, { yaw: -0.35, look: -0.6, armL: { a: 8, b: -8 }, armR: { a: 10, b: -8 } }) },
    { f: len, p: idle(CAL_STAND.x + 120, CAL_STAND.y, 0.94, { yaw: -0.45, look: -0.75, armL: { a: 10, b: -10 }, armR: { a: 12, b: -10 } }), ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1080], [len, 980]]), kf(t, [[0, 560], [len, 540]]), kf(t, [[0, 1.15], [len, 1.04]]))}>
      <GasStore t={t + 332} id="h1s27" dark={0.28} tubes={0.85} neon={1.3} out={<LotThroughGlass t={t} neon={1.3} />} />
      <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'worried']]) }} rimId="rimRed" shadow={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.15} />
      <Glow x={960} y={480} r={540} o={0.18 + 0.05 * Math.sin(t * 0.25)} kind="red" />
      <Dust t={t} seed={62} x0={520} y0={330} w={1100} h={420} n={24} o={0.32} />
    </g>
  );
};

export const p1c3Shots: ShotMap = { P1S21: P1S18, P1S22: P1S19, P1S23: P1S20, P1S24: P1S18, P1S25: P1S21, P1S26: P1S18, P1S27: P1S22, P1S28: P1S23, P1S29: P1S24, P1S30: P1S25, P1S31: P1S26, P1S32: P1S27 };
