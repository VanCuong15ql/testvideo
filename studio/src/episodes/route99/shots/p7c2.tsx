import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p7c2 — "Arthur Pendleton?" (P7S11–P7S22, 801.5–839.3 s).
// Design: GasStore morning interior. Lead cop (COP look) shrugs it off kindly,
// asks who handed over; Caleb answers; the smile dies. Keyframe budget: head shake,
// notebook tap, cop's expression snap, slow push-in on the name.

const {
  GasStore, LotThroughGlass, Snow, Glow, Dust, Notebook,
  CALEB, COP, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, Hero, Tag, Sparkle, DreadPulse, Say,
} = K;

const dawnStore = (t: number, id: string) => (
  <GasStore t={t + 1580} id={id} dark={0.3} tubes={0.8}
    out={<LotThroughGlass t={t} neon={0.7} dawn />} />
);

const copLead = (t: number, x: number, y: number, look: number, expr: Pose['expr'], extra: Partial<Pose> = {}): Pose => ({
  ...idle(x, y, 0.95, { yaw: look * 0.3, look, expr, armL: { a: 10, b: -8 }, armR: { a: 12, b: -10 }, ...extra }),
  ...faceAt(t, [[0, expr]]),
});

const calebFloor = (t: number, expr: Pose['expr'], look = -0.6, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1500, 800, 0.9, { yaw: -0.4, look, expr, armL: { a: 40, b: -24 }, armR: { a: 45, b: -26 }, headTilt: 10, ...extra }),
  ...faceAt(t, [[0, expr]]),
});

// ---------- P7S11–S12: the sergeant sighs, shakes his head ----------
export const P7S11: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: copLead(t, 900, 850, 0.5, 'neutral', { armR: { a: 30, b: -18 }, handR: 'open' }) },
    { f: len * 0.5, p: { headTilt: 6, look: 0.4, expr: 'neutral' } },
    { f: len, p: { headTilt: 4 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1100]]), kf(t, [[0, 610], [len, 585]]), kf(t, [[0, 1.4], [len, 1.8]]))}>
      {dawnStore(t, 'gs711')}
      <Hero look={COP} pose={pose} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={copLead(t, 800, 860, 0.4, 'neutral', { armL: { a: 15, b: -10 }, armR: { a: 18, b: -12 } })} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={calebFloor(t, 'tired')} rimId="rimC" shadow={0} />
      <K.CounterFace />
    </g>
  );
};

export const P7S12: React.FC<ShotProps> = ({ t, len }) => {
  // kind smile — "just stressed from the night shift"
  const pose = poseAt(t, [
    { f: 0, p: copLead(t, 950, 840, 0.5, 'happy', { armL: { a: 20, b: -14 }, armR: { a: 15, b: -10 } }) },
    { f: len * 0.5, p: { expr: 'neutral', headTilt: 5 } },
    { f: len, p: { look: 0.6 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1250], [len, 1200]]), kf(t, [[0, 600], [len, 575]]), kf(t, [[0, 1.6], [len, 2.0]]))}>
      {dawnStore(t, 'gs712')}
      <Hero look={COP} pose={pose} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={copLead(t, 820, 855, 0.4, 'neutral')} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={calebFloor(t, 'worried', -0.7)} rimId="rimC" shadow={0} />
      <K.CounterFace />
    </g>
  );
};

// ---------- P7S13–S14: "go home, kid" ----------
export const P7S13: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 1180], [len, 1120]]), kf(t, [[0, 600], [len, 575]]), kf(t, [[0, 1.5], [len, 1.9]]))}>
      {dawnStore(t, 'gs713')}
      <Hero look={COP} pose={copLead(t, 950, 840, 0.5, 'happy', { armR: { a: 25, b: -16 }, handR: 'open' })} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={copLead(t, 830, 855, 0.4, 'neutral')} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={calebFloor(t, 'tired', -0.7)} rimId="rimC" shadow={0} />
      <K.CounterFace />
    </g>
    <Say x={1050} y={280} tx={950} ty={620} text="Cậu nên về nghỉ ngơi đi, anh bạn trẻ." at={2} until={len - 2} t={t} maxW={500} fs={40} />
  </>
);

export const P7S14: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: copLead(t, 950, 840, 0.5, 'neutral', { armL: { a: 15, b: -10 }, armR: { a: 20, b: -12 } }) },
    { f: len * 0.5, p: { headTilt: -4, look: 0.6, expr: 'smug' } },
    { f: len, p: { look: 0.55 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1220], [len, 1160]]), kf(t, [[0, 590], [len, 565]]), kf(t, [[0, 1.7], [len, 2.1]]))}>
      {dawnStore(t, 'gs714')}
      <Hero look={COP} pose={pose} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={copLead(t, 830, 855, 0.4, 'neutral')} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={calebFloor(t, 'tired', -0.7)} rimId="rimC" shadow={0} />
      <K.CounterFace />
    </g>
  );
};

// ---------- P7S15–S17: "who handed over?" — "Arthur Pendleton." ----------
export const P7S15: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: copLead(t, 950, 840, 0.5, 'neutral', { armL: { a: 20, b: -14 }, armR: { a: 25, b: -16 }, handR: 'open' }) },
    { f: len * 0.6, p: { look: 0.65, headTilt: 3 } },
    { f: len, p: { look: 0.6 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1200], [len, 1140]]), kf(t, [[0, 595], [len, 570]]), kf(t, [[0, 1.6], [len, 2.0]]))}>
        {dawnStore(t, 'gs715')}
        <Hero look={COP} pose={pose} rimId="rimL" shadow={0} />
        <Hero look={COP} pose={copLead(t, 830, 855, 0.4, 'neutral')} rimId="rimR" shadow={0} />
        <Hero look={CALEB} pose={calebFloor(t, 'neutral', -0.75)} rimId="rimC" shadow={0} />
        <K.CounterFace />
      </g>
      <Say x={1050} y={270} tx={960} ty={640} text="À nhân tiện — ai giao ca cho cậu tối qua?" at={2} until={len - 2} t={t} maxW={560} fs={40} />
    </>
  );
};

export const P7S16: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: calebFloor(t, 'neutral', -0.8) },
    { f: len * 0.5, p: { expr: 'worried', look: -0.85, headTilt: 6 } },
    { f: len, p: { look: -0.8 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1350], [len, 1290]]), kf(t, [[0, 600], [len, 575]]), kf(t, [[0, 2.2], [len, 2.6]]))}>
      {dawnStore(t, 'gs716')}
      <Hero look={COP} pose={copLead(t, 950, 840, 0.5, 'neutral')} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={copLead(t, 830, 855, 0.4, 'neutral')} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={pose} rimId="rimC" shadow={0} />
      <K.CounterFace />
    </g>
  );
};

export const P7S17: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 1320], [len, 1260]]), kf(t, [[0, 590], [len, 565]]), kf(t, [[0, 1.8], [len, 2.2]]))}>
      {dawnStore(t, 'gs717')}
      <Hero look={COP} pose={copLead(t, 950, 840, 0.5, 'neutral')} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={copLead(t, 830, 855, 0.4, 'neutral')} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={calebFloor(t, 'neutral', -0.8, { armL: { a: 35, b: -20 }, armR: { a: 20, b: -12 } })} rimId="rimC" shadow={0} />
      <K.CounterFace />
    </g>
    <Say x={1050} y={280} tx={1500} ty={720} text="Arthur Pendleton." at={2} until={len - 2} t={t} maxW={360} fs={46} />
  </>
);

// ---------- P7S18–S20: "the manager" — the smile dies ----------
export const P7S18: React.FC<ShotProps> = ({ t, len }) => {
  const pose = calebFloor(t, 'neutral', -0.8, { armL: { a: 30, b: -18 } });
  return (
    <g transform={camT(kf(t, [[0, 1300], [len, 1240]]), kf(t, [[0, 585], [len, 560]]), kf(t, [[0, 1.7], [len, 2.1]]))}>
      {dawnStore(t, 'gs718')}
      <Hero look={COP} pose={copLead(t, 950, 840, 0.5, 'neutral')} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={copLead(t, 830, 855, 0.4, 'neutral')} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={pose} rimId="rimC" shadow={0} />
      <K.CounterFace />
      <Tag x={960} y={160} t={t} text="THE MANAGER" w={260} />
    </g>
  );
};

export const P7S19: React.FC<ShotProps> = ({ t, len }) => {
  // the sergeant freezes — expression snaps
  const pose = poseAt(t, [
    { f: 0, p: copLead(t, 950, 840, 0.5, 'neutral') },
    { f: len * 0.4, p: { expr: 'shock', look: 0.3, headTilt: -4 } },
    { f: len, p: { expr: 'shock', look: 0.2 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1350], [len, 1290]]), kf(t, [[0, 580], [len, 555]]), kf(t, [[0, 2.4], [len, 2.9]]))}>
      {dawnStore(t, 'gs719')}
      <Hero look={COP} pose={pose} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={copLead(t, 830, 855, 0.4, 'neutral', { look: 0.6 })} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={calebFloor(t, 'worried', -0.8)} rimId="rimC" shadow={0} />
      <K.CounterFace />
      <DreadPulse t={t} o={0.5} />
    </g>
  );
};

export const P7S20: React.FC<ShotProps> = ({ t, len }) => {
  // smile vanishes — slow push on his face
  const pose = poseAt(t, [
    { f: 0, p: copLead(t, 950, 840, 0.5, 'neutral') },
    { f: len * 0.5, p: { expr: 'worried', look: 0.25, headTilt: 5 } },
    { f: len, p: { look: 0.15, expr: 'shock' } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1420], [len, 1360]]), kf(t, [[0, 575], [len, 548]]), kf(t, [[0, 2.6], [len, 3.2]]))}>
      {dawnStore(t, 'gs720')}
      <Hero look={COP} pose={pose} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={copLead(t, 830, 855, 0.4, 'neutral')} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={calebFloor(t, 'shock', -0.8)} rimId="rimC" shadow={0} />
      <DreadPulse t={t} o={0.6} />
    </g>
  );
};

// ---------- P7S21–S22: he looks at Caleb strangely — "You sure?" ----------
export const P7S21: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: copLead(t, 950, 840, 0.5, 'shock', { look: 0.1 }) },
    { f: len * 0.5, p: { look: -0.5, expr: 'worried', headTilt: 6 } },
    { f: len, p: { look: -0.6 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1300], [len, 1240]]), kf(t, [[0, 590], [len, 565]]), kf(t, [[0, 1.8], [len, 2.2]]))}>
      {dawnStore(t, 'gs721')}
      <Hero look={COP} pose={pose} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={copLead(t, 830, 855, 0.4, 'neutral')} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={calebFloor(t, 'shock', -0.8)} rimId="rimC" shadow={0} />
      <K.CounterFace />
      <DreadPulse t={t} o={0.55} />
    </g>
  );
};

export const P7S22: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 1350], [len, 1290]]), kf(t, [[0, 585], [len, 560]]), kf(t, [[0, 2.0], [len, 2.5]]))}>
      {dawnStore(t, 'gs722')}
      <Hero look={COP} pose={copLead(t, 950, 840, 0.5, 'shock', { look: -0.5, headTilt: 4 })} rimId="rimL" shadow={0} />
      <Hero look={COP} pose={copLead(t, 830, 855, 0.4, 'neutral')} rimId="rimR" shadow={0} />
      <Hero look={CALEB} pose={calebFloor(t, 'worried', -0.85)} rimId="rimC" shadow={0} />
      <K.CounterFace />
    </g>
    <Say x={1000} y={270} tx={950} ty={640} text="Cậu chắc chứ?" at={2} until={len - 2} t={t} maxW={300} fs={46} />
  </>
);

export const p7c2Shots: ShotMap = {
  P7S11, P7S12, P7S13, P7S14, P7S15, P7S16, P7S17, P7S18, P7S19, P7S20, P7S21, P7S22,
};
