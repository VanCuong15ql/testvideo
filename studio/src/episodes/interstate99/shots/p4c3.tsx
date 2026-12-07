import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p4c3 — TRUE RULE 4 REVEALED & CALEB'S REALIZATION (P4S15–P4S21).
// Design: Focuses on the torn original page as the true Rule 4 plays out with an auto-fitted NoteCard
// callout (screen-space, no overlapping characters), paired with dread imagery of the 02:17 truck & locked doors.
// Depth: Wood counter / GasLot / GasStore → TornPage / BlackTruck / Caleb → NoteCard + DreadPulse.
// Keyframe budget: >=3 independent movers per shot (motivated camT, NoteCard spring/exit, truck lights/snow, pose shock).

const {
  GasLot, GasStore, LotThroughGlass, BlackTruck, Snow, Dust, Glow,
  CALEB, CAL_SEAT, camT, kf, easeOut, poseAt, faceAt, idle, Hero,
  CounterFace, CounterProps, TornPage, NoteCard, DreadPulse,
} = K;

export const P4S19: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, 540, kf(t, [[0, 1.55], [len, 1.78]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#241C16" />
    <Glow x={960} y={540} r={420} o={0.32} kind="cool" />
    <TornPage x={960} y={540} w={540} rot={3} t={t} />
    <Dust t={t} seed={231} x0={620} y0={300} w={680} h={460} n={16} o={0.22} />
  </g>
);

export const P4S20: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(960, kf(t, [[0, 540], [len, 490]]), kf(t, [[0, 1.78], [len, 2.04]]))}>
    <rect x={-400} y={-400} width={2800} height={1900} fill="#201814" />
    <Glow x={960} y={500} r={360} o={0.3} kind="cool" />
    <TornPage x={960} y={540} w={580} rot={2} t={t} />
  </g>
);

export const P4S21: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 1020], [len, 1080]]), 630, kf(t, [[0, 1.24], [len, 1.38]]))}>
      <GasLot t={t + 1340} id="h4s21" time="night" dark={0.48} />
      <BlackTruck x={1120} y={840} s={0.94} lights={1} id="h4s21tk" />
      <Snow t={t} n={95} o={0.85} wind={42} />
    </g>
    <NoteCard x={960} y={180} text="02:17 AM — BLACK TRUCK AT PUMP 4" t={t} at={33} until={len} fs={32} />
  </>
);

export const P4S22: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 540, kf(t, [[0, 1.35], [len, 1.52]]))}>
      <GasStore t={t + 1355} id="h4s22" dark={0.62} tubes={0.2} out={<LotThroughGlass t={t} truck neon={0.3} dark={0.4} />} />
      <CounterFace />
      <CounterProps t={t} dark={0.4} />
    </g>
    <NoteCard x={960} y={190} text="DO NOT OPEN ANY DOOR — NO EXCEPTIONS" t={t} at={26} until={len} fs={34} />
    <DreadPulse t={t} o={0.2} />
  </>
);

export const P4S23: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 1140], [len, 1180]]), 420, kf(t, [[0, 1.32], [len, 1.48]]))}>
      <GasLot t={t + 1368} id="h4s23" time="dead" dark={0.75} />
      <Snow t={t} n={85} o={0.75} wind={38} />
    </g>
    <NoteCard x={960} y={190} text="KILL ALL OUTSIDE SIGNS · DRAW BLINDS" t={t} at={19} until={len} fs={34} />
  </>
);

export const P4S24: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 540, kf(t, [[0, 1.45], [len, 1.6]]))}>
      <GasStore t={t + 1380} id="h4s24" dark={0.92} tubes={0} neon={0} />
      <CounterFace />
      <CounterProps t={t} dark={0.8} />
    </g>
    <NoteCard x={960} y={540} text="HOLD YOUR BREATH IN THE DARK FOR 12 MINUTES" t={t} at={-4} until={len} fs={36} />
  </>
);

export const P4S25: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(960, 520, kf(t, [[0, 1.48], [len, 1.65]]))}>
      <GasStore t={t + 1392} id="h4s25" dark={0.78} tubes={0} out={<LotThroughGlass t={t} truck neon={0.2} dark={0.6} />} />
      <CounterFace />
      <CounterProps t={t} dark={0.5} />
    </g>
    <NoteCard x={960} y={190} text="THEY CANNOT ENTER UNLESS INVITED" t={t} at={38} until={len} fs={34} />
    <DreadPulse t={t} o={0.22} />
  </>
);

export const P4S26: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = poseAt(t, [
    { f: 0, p: idle(CAL_SEAT.x, 782, 1.08, { yaw: -0.3, look: -0.4, armL: { a: 22, b: -26 }, armR: { a: 24, b: -28 } }) },
    { f: len, p: idle(CAL_SEAT.x, 770, 1.08, { yaw: -0.35, look: -0.5, tilt: 0.08, armL: { a: 32, b: -40 }, armR: { a: 34, b: -42 } }), ease: easeOut },
  ]);
  return (
    <>
      <g transform={camT(1340, 550, kf(t, [[0, 1.85], [len, 2.08]]))}>
        <GasStore t={t + 1405} id="h4s26" dark={0.78} tubes={0} out={<LotThroughGlass t={t} neon={0.7} dark={0.3} />} />
        <Hero look={CALEB} pose={{ ...caleb, ...faceAt(t, [[0, 'shock']]) }} rimId="rimRed" shadow={0} />
        <CounterFace />
        <CounterProps t={t} dark={0.5} />
      </g>
      <DreadPulse t={t} o={0.25} />
    </>
  );
};

export const p4c3Shots: ShotMap = { P4S15: P4S19, P4S16: P4S20, P4S17: P4S21, P4S18: P4S22, P4S19: P4S23, P4S20: P4S24, P4S21: P4S25 };
