import React from 'react';
import {
  ShotProps, Pose, poseAt, faceAt, kf, clamp, lerp, easeInOut, easeOut, easeIn, backOut, camT, Hero, walkPose,
  TitleCard, Tag, Toast, FloatLabel, Glow, Dust, Sparkle, shake, rnd, spring,
  EVELYN, MOM, LEO, Baby, PinkyGrip, PocketWatch, idle, INK,
  HospitalRoom, HOSPITAL, cribSide, hospBedSit, cribTop, CLOCK, scr, Bubble,
} from './common';

// Scene p1c1 — the delivery room (P1S1–P1S8, ~0–32.7 s).
// Design: pastel hospital room; crib left-of-centre, mother's bed right, wall clock + window.
// Evelyn stands at the crib's side (cribSide), Mom sits up in bed (hospBedSit), Baby lies in the crib.
// Beats: title wide → clock macro ("8 minutes") → pinky→fist macro → grip + photo flash →
// Evelyn's eyes to the pocket watch → watch macro + her line → pull back, baby asleep.

const EV_POS = cribSide(0.34, 0.16);
const MOM_POS = hospBedSit(0.74, 0.1);
const BABY_POS = cribTop(0.3, 0.22);

// ---------- P1S1: "what if grandma secretly trained you from birth" — title over the wide ----------
export const P1S1: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 960], [len, 920]]);
  const cy = kf(t, [[0, 560], [len, 540]]);
  const s = kf(t, [[0, 0.82], [len, 0.95]]);
  const evPose = poseAt(t, [
    { f: 0, p: idle(EV_POS.x, EV_POS.y, EV_POS.scale * 0.96, { yaw: 0.5, look: 0.4, armR: { a: 30, b: -30 }, headTilt: 4, ...faceAt(t, [[0, 'neutral'], [len * 0.7, 'happy']]) }) },
    { f: len * 0.6, p: { armR: { a: 62, b: -46 }, look: 0.6 } },
    { f: len, p: { armR: { a: 66, b: -48 } } },
  ]);
  const momPose = poseAt(t, [
    { f: 0, p: idle(MOM_POS.x, MOM_POS.y, MOM_POS.scale, { yaw: -0.4, look: -0.5, armL: { a: 20, b: -20 }, expr: 'happy', headTilt: -5 }) },
    { f: len * 0.5, p: { armL: { a: 55, b: -30 }, look: -0.7 } },
    { f: len, p: { armL: { a: 58, b: -32 } } },
  ]);
  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <HospitalRoom t={t + 30} />
        <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
        <Hero look={MOM} pose={momPose} rimId="rimR" shadow={0.5} />
        <Baby x={BABY_POS.x} y={BABY_POS.y} s={0.62} blink={0.4 + 0.6 * Math.sin(t / 30)} />
        <TitleCard t={t} lines={['NẾU BÀ NỘI BÍ MẬT', 'HUẤN LUYỆN BẠN?']} y={140} size={92} accent="#FFD39A" accentT={len * 0.45} />
      </g>
      {/* fade-from-black bookend (screen space, outside the camera) */}
      <rect x={0} y={0} width={1920} height={1080} fill="#0E0C1E" opacity={1 - clamp(t / 14)} />
    </g>
  );
};

// ---------- P1S2: "not even 8 minutes old" — wall clock macro → baby close ----------
export const P1S2: React.FC<ShotProps> = ({ t, len }) => {
  // beat 1: clock fills frame; beat 2: drift to the crib
  const toCrib = easeInOut(clamp((t - len * 0.45) / (len * 0.4)));
  const cx = lerp(CLOCK.x, BABY_POS.x + 60, toCrib);
  const cy = lerp(CLOCK.y, BABY_POS.y - 10, toCrib);
  const s = lerp(2.6, 1.5, toCrib);
  return (
    <g transform={camT(cx, cy, s)}>
      <HospitalRoom t={t + 80} />
      {/* the round wall clock, oversized by the camera */}
      <g transform={`translate(${CLOCK.x} ${CLOCK.y}) scale(2.4)`}>
        <circle cx={0} cy={0} r={CLOCK.r} fill="#F4EFE2" stroke="#4A5A64" strokeWidth={6} />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={Math.cos(a) * (CLOCK.r - 13)} y1={Math.sin(a) * (CLOCK.r - 13)} x2={Math.cos(a) * (CLOCK.r - 5)} y2={Math.sin(a) * (CLOCK.r - 5)} stroke="#4A5A64" strokeWidth={i % 3 === 0 ? 4 : 2} />;
        })}
        <line x1={0} y1={0} x2={12} y2={-34} stroke="#2E3A44" strokeWidth={6} strokeLinecap="round" />
        <line x1={0} y1={0} x2={Math.sin(t / 14) * 40} y2={-Math.cos(t / 14) * 40} stroke="#A8323E" strokeWidth={3} strokeLinecap="round" />
        <circle cx={0} cy={0} r={7} fill="#4A5A64" />
      </g>
      <Baby x={BABY_POS.x} y={BABY_POS.y} s={0.62} blink={1} look={0} />
      <Tag x={1500} y={200} t={t + 20} text="MỚI 8 PHÚT TUỔI" w={300} />
    </g>
  );
};

// ---------- P1S3: pinky into the tiny fist — the macro that starts everything ----------
export const P1S3: React.FC<ShotProps> = ({ t, len }) => {
  const push = kf(t, [[0, 1.15], [len * 0.5, 1.5], [len, 1.75]]);
  const cx = kf(t, [[0, 900], [len, 880]]);
  return (
    <g transform={camT(cx, 500, push)}>
      <HospitalRoom t={t + 140} veil={0.55} />
      {/* dim the room behind the macro */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0E0C1E" opacity={0.45} />
      <PinkyGrip t={t} close={1} />
    </g>
  );
};

// ---------- P1S4: the fist closes on its own; mom laughs and snaps a photo ----------
export const P1S4: React.FC<ShotProps> = ({ t, len }) => {
  // beat A on the crib (baby grips), beat B whip-pan right to mom's phone flash
  const whip = easeInOut(clamp((t - len * 0.52) / 12));
  const cx = lerp(BABY_POS.x + 40, MOM_POS.x - 40, whip);
  const cy = lerp(BABY_POS.y - 30, MOM_POS.y - 60, whip);
  const s = lerp(1.9, 2.4, whip);
  const grip = easeOut(clamp((t - 8) / 26));
  const flash = t > len * 0.68 && t < len * 0.68 + 5 ? (1 - Math.abs(t - len * 0.68 - 2.5) / 2.5) * 0.9 : 0;
  const momPose = poseAt(t, [
    { f: 0, p: idle(MOM_POS.x, MOM_POS.y, MOM_POS.scale, { yaw: -0.5, look: -0.6, armL: { a: 15, b: -15 }, expr: 'happy' }) },
    { f: len * 0.5, p: { armL: { a: 70, b: -50 }, look: -0.8, expr: 'happy' }, ease: easeOut },
    { f: len, p: { armL: { a: 74, b: -52 }, expr: 'smug' } },
  ]);
  const evPose = idle(EV_POS.x, EV_POS.y, EV_POS.scale * 0.85, { yaw: 0.6, look: 0.6, armR: { a: 55, b: -50 }, headTilt: 8, expr: 'smug' });
  return (
    <g>
      <g transform={camT(cx + (whip ? shake(t, len * 0.55, 10, 6).x : 0), cy, s)}>
        <HospitalRoom t={t + 200} />
        <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.4} />
        <Hero look={MOM} pose={momPose} rimId="rimR" shadow={0.5} />
        <Baby x={BABY_POS.x} y={BABY_POS.y} s={0.62} grip={grip} blink={0.5 + 0.5 * Math.sin(t / 18)} look={0.3} />
        {/* the phone in mom's raised hand */}
        {whip > 0.4 ? (
          <g transform={`translate(${MOM_POS.x - 60} ${MOM_POS.y - 150}) rotate(-18)`} opacity={whip}>
            <rect x={-26} y={-44} width={52} height={88} rx={10} fill="#1E1C28" stroke="#0E0C1E" strokeWidth={4} />
            <rect x={-20} y={-36} width={40} height={62} rx={4} fill="#BFD6FF" opacity={0.8} />
            <circle cx={0} cy={52} r={6} fill="#3A3444" />
          </g>
        ) : null}
        {flash > 0 ? <rect x={-400} y={-400} width={2800} height={1900} fill="#FFF6E0" opacity={flash} /> : null}
      </g>
      <Sparkle x={scr(BABY_POS.x + 60, BABY_POS.y - 80, cx, cy, s).x} y={scr(BABY_POS.x + 60, BABY_POS.y - 80, cx, cy, s).y} t={t - len * 0.5} s={0.9} />
    </g>
  );
};

// ---------- P1S5: "and then grandma?" — her eyes narrow ----------
export const P1S5: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, EV_POS.x + 30], [len, EV_POS.x + 10]]);
  const cy = kf(t, [[0, EV_POS.y - 190], [len, EV_POS.y - 200]]);
  const s = kf(t, [[0, 2.6], [len, 2.9]]);
  const pose = poseAt(t, [
    { f: 0, p: idle(EV_POS.x, EV_POS.y, EV_POS.scale, { yaw: 0.4, look: 0.3, expr: 'neutral', headTilt: 4 }) },
    { f: len * 0.5, p: { look: 0.55, headTilt: 9, expr: 'neutral' }, ease: easeInOut },
    { f: len, p: { expr: 'smug', headTilt: 10 } },
  ]);
  return (
    <g transform={camT(cx, cy, s)}>
      <HospitalRoom t={t + 260} />
      <Hero look={EVELYN} pose={pose} rimId="rimR" shadow={0.5} />
      <Baby x={BABY_POS.x} y={BABY_POS.y} s={0.5} grip={0.4} blink={1} />
    </g>
  );
};

// ---------- P1S6: she glances down at the pocket watch ----------
export const P1S6: React.FC<ShotProps> = ({ t, len }) => {
  const look = easeInOut(clamp((t - 10) / 30));
  const pose = idle(EV_POS.x, EV_POS.y, EV_POS.scale, {
    yaw: 0.45, look: -0.1 - look * 0.7, headTilt: 10 + look * 12, expr: 'neutral',
    armR: { a: 20 + look * 30, b: -30 }, armL: { a: 25, b: -40 },
  });
  const wx = EV_POS.x + 90, wy = EV_POS.y - 120;
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 880]]), kf(t, [[0, 540], [len, 560]]), kf(t, [[0, 1.7], [len, 2.1]]))}>
      <HospitalRoom t={t + 320} veil={0.55} />
      <Hero look={EVELYN} pose={pose} rimId="rimR" shadow={0.5} />
      {/* the watch, large in her palm */}
      <g transform={`translate(${wx} ${wy}) scale(0.85)`}>
        <PocketWatch x={0} y={0} s={1} t={t} open={0} hand="R" />
      </g>
      <rect x={wx - 10} y={wy - 10} width={20} height={20} fill="#C9A46A" opacity={0} />
      <Glow x={wx} y={wy} r={220} o={0.35} />
    </g>
  );
};

// ---------- P1S7: "4.2 seconds. Not bad. Now the left hand." ----------
export const P1S7: React.FC<ShotProps> = ({ t, len }) => {
  const line = 'Bốn phẩy hai giây. Khá lắm. Giờ đổi sang tay trái nào.';
  // her line occupies most of the shot; bubble in screen space after the cam group
  const bub = scr(EV_POS.x + 160, EV_POS.y - 320, 940, 545, 2.0);
  const head = scr(EV_POS.x + 40, EV_POS.y - 260, 940, 545, 2.0);
  const pose = poseAt(t, [
    { f: 0, p: idle(EV_POS.x, EV_POS.y, EV_POS.scale, { yaw: 0.45, look: 0.5, expr: 'smug', headTilt: 8, armR: { a: 30, b: -50 } }) },
    { f: len * 0.55, p: { armL: { a: 55, b: -60 }, look: 0.35, headTilt: -6 }, ease: easeInOut },
    { f: len, p: { armL: { a: 60, b: -64 } } },
  ]);
  return (
    <g>
      <g transform={camT(kf(t, [[0, 920], [len, 880]]), kf(t, [[0, 520], [len, 500]]), kf(t, [[0, 1.9], [len, 2.15]]))}>
        <HospitalRoom t={t + 400} />
        <Hero look={EVELYN} pose={pose} rimId="rimR" shadow={0.5} />
        <Baby x={BABY_POS.x} y={BABY_POS.y} s={0.55} grip={0.3} blink={1} />
        {/* her other hand reaching to the baby's left side */}
        <g transform={`translate(${BABY_POS.x - 60} ${BABY_POS.y - 60})`}>
          <circle r={16} fill={EVELYN.skin} stroke={INK} strokeWidth={3} />
        </g>
        <Tag x={BABY_POS.x + 130} y={BABY_POS.y - 150} t={t + 30} text="00:04.2" w={150} />
      </g>
      <Bubble t={t} text={line} x={bub.x} y={bub.y} tx={head.x} ty={head.y} at={2} until={len - 8} fs={34} maxW={620} />
    </g>
  );
};

// ---------- P1S8: "the first training session begins before you could open your eyes" ----------
export const P1S8: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.15], [len, 0.95]]);
  const cx = kf(t, [[0, 880], [len, 960]]);
  const cy = kf(t, [[0, 520], [len, 560]]);
  const evPose = poseAt(t, [
    { f: 0, p: idle(EV_POS.x, EV_POS.y, EV_POS.scale, { yaw: 0.5, look: 0.5, armR: { a: 50, b: -55 }, armL: { a: 40, b: -50 }, expr: 'smug', headTilt: 8 }) },
    { f: len, p: { armR: { a: 30, b: -30 }, headTilt: 4 } },
  ]);
  const momPose = idle(MOM_POS.x, MOM_POS.y, MOM_POS.scale, { yaw: -0.4, look: -0.6, armL: { a: 70, b: -50 }, expr: 'happy' });
  return (
    <g transform={camT(cx, cy, s)}>
      <HospitalRoom t={t + 480} />
      <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
      <Hero look={MOM} pose={momPose} rimId="rimR" shadow={0.5} />
      {/* baby fast asleep, fist still curled */}
      <Baby x={BABY_POS.x} y={BABY_POS.y} s={0.62} grip={0.55} blink={1} look={0} />
      <Tag x={960} y={180} t={t + 40} text="BUỔI TẬP SỐ 1" w={260} />
      <FloatLabel x={BABY_POS.x} y={BABY_POS.y - 160} t={t + 60} text="z z z" color="#BFD6FF" size={44} />
    </g>
  );
};
