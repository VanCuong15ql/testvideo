import React from 'react';
import {
  ShotProps, Pose, poseAt, faceAt, kf, clamp, lerp, easeInOut, easeOut, easeIn, backOut, camT, Hero,
  TitleCard, Tag, FloatLabel, Glow, Dust, Sparkle, shake, rnd, spring, walkPose,
  EVELYN, MOM, LEO, idle, scr, Bubble, INK,
  Parlor, PARLOR, standAt, rugAt, YarnBall,
} from './common';

// Scene p1c2 — Evelyn's parlor, the yarn-ball years (P1S9–P1S16, ~32.7–67.9 s).
// Design: rug centre stage; Evelyn stands behind it (standAt w~0.28), toddler Leo sits on the rug.
// Beats: intro wide → ball 1 catch → ball 2 catch → "only two hands?" close-up → old-film inset (mom
// filming) → the feet trick → behind-camera cheer → two balls at once → one-handed catch + tea pour.

const EV = standAt(0.4, 0.27);
const LEO1 = { x: rugAt(-0.04, 0.03).x, y: rugAt(-0.04, 0.03).y - 30, s: 0.55 };
const BALLS = { red: '#C96F4A', blue: '#4A6A8A', yellow: '#D9A441' };

/** Sitting pose for a toddler on the floor: knees up, torso upright. */
const sitPose = (x: number, y: number, s: number, extra: Partial<Pose> = {}): Pose =>
  idle(x, y, s, {
    legL: { a: 78, b: 86 }, legR: { a: 70, b: 92 },
    armL: { a: 30, b: -40 }, armR: { a: 30, b: -40 },
    ...extra,
  });

/** A ball arcing from (x0,y0) to (x1,y1) between frames f0..f1 with peak height h. */
const arc = (t: number, f0: number, f1: number, x0: number, y0: number, x1: number, y1: number, h: number) => {
  const k = clamp((t - f0) / (f1 - f0));
  const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  return { x: lerp(x0, x1, e), y: lerp(y0, y1, e) - Math.sin(k * Math.PI) * h, k, done: k >= 1 };
};

// ---------- P1S9: "six months on, grandma teaches yarn-ball catch" — wide intro ----------
export const P1S9: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 0.95], [len, 1.12]]);
  const cx = kf(t, [[0, 960], [len, 930]]);
  const cy = kf(t, [[0, 560], [len, 545]]);
  const evPose = poseAt(t, [
    { f: 0, p: idle(EV.x, EV.y, EV.scale, { yaw: 0.25, look: 0.35, armL: { a: 40, b: -50 }, armR: { a: 45, b: -55 }, expr: 'happy' }) },
    { f: len * 0.5, p: { armL: { a: 60, b: -70 }, armR: { a: 65, b: -72 }, look: 0.5 }, ease: easeOut },
    { f: len, p: { armL: { a: 62, b: -72 }, armR: { a: 68, b: -74 } } },
  ]);
  const leoPose = sitPose(LEO1.x, LEO1.y, LEO1.s, { yaw: 0.3, look: 0.5, expr: 'neutral', headTilt: 4 });
  // three balls hovering at her hands
  const hx = EV.x - 70, hy = EV.y - 150;
  return (
    <g transform={camT(cx, cy, s)}>
      <Parlor t={t + 60} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.4} />
      <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
      <YarnBall x={hx - 46} y={hy - 10} r={17} c={BALLS.red} t={t} />
      <YarnBall x={hx + 6} y={hy - 26} r={15} c={BALLS.blue} t={t + 2} squash={0.92 } />
      <YarnBall x={hx + 52} y={hy - 6} r={16} c={BALLS.yellow} t={t + 5} />
      <Tag x={1560} y={230} t={t + 30} text="TRÒ NÉM BÓNG LEN" w={240} />
    </g>
  );
};

// ---------- P1S10: ball 1 caught, ball 2 caught — two quick arcs ----------
export const P1S10: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.7], [len, 1.9]]);
  const cx = kf(t, [[0, 900], [len, 880]]);
  const cy = kf(t, [[0, 660], [len, 650]]);
  const start = { x: EV.x - 60, y: EV.y - 170 };
  const b1 = arc(t, 8, 52, start.x, start.y, LEO1.x - 30, LEO1.y - 120, 180);
  const b2 = arc(t, 58, 102, start.x + 30, start.y - 10, LEO1.x + 30, LEO1.y - 130, 190);
  const catch1 = b1.done ? easeOut(clamp((t - 52) / 10)) : 0;
  const catch2 = b2.done ? easeOut(clamp((t - 102) / 10)) : 0;
  const leoPose = poseAt(t, [
    { f: 0, p: sitPose(LEO1.x, LEO1.y, LEO1.s, { yaw: 0.3, look: 0.5, expr: 'neutral' }) },
    { f: 20, p: { armR: { a: 80, b: -30 }, look: 0.7 }, ease: easeOut },
    { f: 55, p: { armR: { a: 30, b: -40 }, armL: { a: 75, b: -35 }, expr: 'happy' } },
    { f: 95, p: { armL: { a: 30, b: -40 }, expr: 'happy' } },
    { f: len, p: { armR: { a: 35, b: -45 }, armL: { a: 35, b: -45 }, expr: 'smug' } },
  ]);
  const evPose = poseAt(t, [
    { f: 0, p: idle(EV.x, EV.y, EV.scale, { yaw: 0.25, look: 0.4, armR: { a: 50, b: -60 }, expr: 'happy' }) },
    { f: 60, p: { armL: { a: 55, b: -65 } } },
    { f: len, p: { armL: { a: 40, b: -50 }, expr: 'smug' } },
  ]);
  return (
    <g transform={camT(cx, cy, s)}>
      <Parlor t={t + 120} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.4} />
      <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
      {!b1.done || catch1 < 1 ? <YarnBall x={b1.x} y={b1.y - catch1 * 40} r={15} c={BALLS.red} t={t} squash={b1.done ? 1 - catch1 * 0.3 : 1} /> : null}
      {!b2.done || catch2 < 1 ? <YarnBall x={b2.x} y={b2.y - catch2 * 40} r={14} c={BALLS.blue} t={t + 3} squash={b2.done ? 1 - catch2 * 0.3 : 1} /> : null}
      {catch1 > 0.5 ? <Sparkle x={LEO1.x - 30} y={LEO1.y - 130} t={t - 50} s={0.7} /> : null}
      {catch2 > 0.5 ? <Sparkle x={LEO1.x + 30} y={LEO1.y - 130} t={t - 100} s={0.7} /> : null}
    </g>
  );
};

// ---------- P1S11: "but I only have two hands!" — close on his hands, ? pops ----------
export const P1S11: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 2.6], [len, 3.0]]);
  const cx = kf(t, [[0, LEO1.x + 30], [len, LEO1.x + 10]]);
  const cy = kf(t, [[0, LEO1.y - 60], [len, LEO1.y - 80]]);
  const pose = poseAt(t, [
    { f: 0, p: sitPose(LEO1.x, LEO1.y, LEO1.s, { yaw: 0.35, look: 0.4, expr: 'neutral' }) },
    { f: len * 0.5, p: { look: 0.2, headTilt: 12, expr: 'worried' }, ease: easeInOut },
    { f: len, p: { headTilt: 14, expr: 'worried' } },
  ]);
  const q = spring(t - len * 0.45, { damping: 10, stiffness: 160 });
  return (
    <g transform={camT(cx, cy, s)}>
      <Parlor t={t + 200} veil={0.6} />
      <Hero look={LEO} pose={pose} rimId="rimR" shadow={0.4} />
      {/* the two caught balls on the rug beside him */}
      <YarnBall x={LEO1.x - 90} y={LEO1.y + 60} r={15} c={BALLS.red} t={t} />
      <YarnBall x={LEO1.x - 40} y={LEO1.y + 74} r={14} c={BALLS.blue} t={t + 4} />
      <g transform={`translate(${LEO1.x + 150} ${LEO1.y - 260}) scale(${Math.max(0.01, q)})`}>
        <circle r={54} fill="#F6EFDF" stroke={INK} strokeWidth={6} />
        <text x={0} y={22} textAnchor="middle" fontSize={72} fontWeight={800} fill={INK} fontFamily="monospace">?</text>
      </g>
      <Tag x={LEO1.x - 140} y={LEO1.y - 240} t={t + 24} text="HAI BÀN TAY" w={200} />
    </g>
  );
};

// ---------- P1S12: "in the old footage mom kept" — sepia film inset ----------
export const P1S12: React.FC<ShotProps> = ({ t, len }) => {
  const inK = easeOut(clamp(t / 18));
  const s = 1.5;
  const cx = 960, cy = 540;
  // inset frame in screen space: film border + sprocket holes + sepia world inside
  const ix = 300, iy = 110, iw = 1320, ih = 860;
  const momPose = poseAt(t, [
    { f: 0, p: idle(960, 700, 0.9, { yaw: -0.4, look: -0.6, armL: { a: 60, b: -50 }, armR: { a: 50, b: -45 }, expr: 'happy' }) },
    { f: len, p: { armL: { a: 66, b: -54 } } },
  ]);
  const leoPose = sitPose(760, 880, 0.55, { yaw: 0.5, look: 0.5, expr: 'neutral' });
  return (
    <g>
      <g transform={camT(cx, cy, s)} opacity={0.35}>
        <Parlor t={t + 300} />
        <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.4} />
      </g>
      {/* the old film inset */}
      <g transform={`translate(${ix + iw / 2} ${iy + ih / 2}) scale(${inK}) translate(${-iw / 2} ${-ih / 2})`}>
        <rect x={0} y={0} width={iw} height={ih} rx={18} fill="#1A1410" />
        <rect x={14} y={14} width={iw - 28} height={ih - 28} rx={10} fill="#3A2E22" />
        {/* sprocket holes */}
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={`t${i}`} x={30 + i * 106} y={22} width={52} height={20} rx={4} fill="#0E0A08" />
        ))}
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={`b${i}`} x={30 + i * 106} y={ih - 42} width={52} height={20} rx={4} fill="#0E0A08" />
        ))}
        {/* sepia "footage" inside */}
        <g transform={`translate(${-ix} ${-iy}) scale(${iw / 1920} ${ih / 1080}) translate(0 0)`}>
          <rect x={0} y={0} width={1920} height={1080} fill="#8A6F4E" />
          <rect x={0} y={0} width={1920} height={1080} fill="#C9A06A" opacity={0.4} />
          <Parlor t={t + 340} veil={0.3} />
          <Hero look={MOM} pose={momPose} rimId="rimR" shadow={0.4} />
          <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.4} />
          {/* camcorder in mom's hands */}
          <g transform={`translate(${960 - 90} ${700 - 130}) rotate(-14)`}>
            <rect x={-34} y={-22} width={68} height={48} rx={8} fill="#2E2B3D" stroke={INK} strokeWidth={4} />
            <circle cx={0} cy={2} r={16} fill="#4A5A6E" stroke={INK} strokeWidth={4} />
            <circle cx={0} cy={2} r={7} fill="#BFD6FF" />
            <rect x={-10} y={-34} width={20} height={14} rx={4} fill="#2E2B3D" stroke={INK} strokeWidth={3} />
          </g>
          {/* film grain lines */}
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={i} x1={rnd(61, i) * 1920} y1={rnd(62, i) * 1080} x2={rnd(63, i) * 1920} y2={rnd(64, i) * 1080} stroke="#000" strokeWidth={1.5} opacity={0.15} />
          ))}
        </g>
        <Tag x={iw / 2} y={ih - 66} t={t + 20} text="BĂNG CŨ — MẸ QUAY" w={380} />
      </g>
    </g>
  );
};

// ---------- P1S13: the feet trick — think, clamp, reach ----------
export const P1S13: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.9], [len, 2.2]]);
  const cx = kf(t, [[0, LEO1.x - 40], [len, LEO1.x - 20]]);
  const cy = kf(t, [[0, LEO1.y - 40], [len, LEO1.y - 60]]);
  // beats: 0-40 think (hands on knees, wobble); 40-80 clamp ball1 between feet; 80+ reach for ball3
  const think = clamp((t - 10) / 30);
  const clampK = easeOut(clamp((t - 50) / 30));
  const reach = easeOut(clamp((t - 95) / 35));
  const yelBall = arc(t, 88, 128, EV.x - 30, EV.y - 160, LEO1.x + 40, LEO1.y - 110, 200);
  const leoPose = poseAt(t, [
    { f: 0, p: sitPose(LEO1.x, LEO1.y, LEO1.s, { yaw: 0.3, look: 0.3, expr: 'neutral', headTilt: 10 }) },
    { f: 40, p: { armL: { a: 55, b: -60 }, armR: { a: 55, b: -60 }, look: 0, expr: 'worried' } },
    { f: 80, p: { legL: { a: 95, b: 100 }, legR: { a: 90, b: 105 }, armR: { a: 70, b: -40 }, expr: 'neutral' }, ease: easeOut },
    { f: 120, p: { armR: { a: 85, b: -30 }, look: 0.6, expr: 'happy' } },
    { f: len, p: { armR: { a: 40, b: -45 }, expr: 'smug' } },
  ]);
  const evPose = idle(EV.x, EV.y, EV.scale, { yaw: 0.3, look: 0.5, armL: { a: 50, b: -65 }, armR: { a: 55, b: -68 }, expr: 'happy' });
  return (
    <g transform={camT(cx, cy, s)}>
      <Parlor t={t + 400} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.4} />
      <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
      {/* ball 1 clamped between his feet */}
      <g transform={`translate(${LEO1.x + 10} ${LEO1.y + 78}) rotate(${clampK * 18}) scale(${0.4 + clampK * 0.6})`} opacity={clampK}>
        <YarnBall x={0} y={0} r={15} c={BALLS.red} t={t} />
      </g>
      {/* yellow ball arcing in */}
      {!yelBall.done ? <YarnBall x={yelBall.x} y={yelBall.y} r={15} c={BALLS.yellow} t={t + 9} /> : null}
      {reach > 0.6 ? <Sparkle x={LEO1.x + 40} y={LEO1.y - 110} t={t - 120} s={0.8} /> : null}
      {/* think-bubble dots */}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={LEO1.x + 120 + i * 26} cy={LEO1.y - 260 - i * 30} r={7 - i * 1.5} fill="#F6EFDF" opacity={think * (0.9 - i * 0.2)} />
      ))}
    </g>
  );
};

// ---------- P1S14: caught! grandma behind the camera loses it ----------
export const P1S14: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.8], [len, 2.0]]);
  const cx = kf(t, [[0, EV.x - 60], [len, EV.x - 30]]);
  const cy = kf(t, [[0, EV.y - 140], [len, EV.y - 160]]);
  const pose = poseAt(t, [
    { f: 0, p: idle(EV.x, EV.y, EV.scale, { yaw: -0.4, look: -0.5, armL: { a: 40, b: -50 }, armR: { a: 45, b: -55 }, expr: 'shock' }) },
    { f: len * 0.4, p: { armL: { a: 150, b: -20 }, armR: { a: 150, b: -20 }, expr: 'happy', headTilt: -10 }, ease: backOut },
    { f: len, p: { armL: { a: 155, b: -18 }, armR: { a: 155, b: -18 }, expr: 'happy' } },
  ]);
  const camPose = poseAt(t, [
    { f: 0, p: idle(560, 780, 0.62, { yaw: 0.6, look: 0.6, expr: 'happy', armL: { a: 50, b: -50 } }) },
    { f: len, p: { armL: { a: 70, b: -55 }, expr: 'smug' } },
  ]);
  return (
    <g transform={camT(cx, cy, s)}>
      <Parlor t={t + 480} />
      {/* "camera" operator = mom silhouette at frame edge */}
      <Hero look={MOM} pose={camPose} rimId="rimL" shadow={0.4} />
      <Hero look={EVELYN} pose={pose} rimId="rimR" shadow={0.5} />
      {/* the yellow ball just caught, in Leo's hand off-frame right */}
      <YarnBall x={LEO1.x + 60} y={LEO1.y - 120} r={14} c={BALLS.yellow} t={t + 12} />
      <FloatLabel x={EV.x + 130} y={EV.y - 300} t={t + 30} text="TUYỆT!" color="#FFD39A" size={56} />
      <Sparkle x={EV.x} y={EV.y - 220} t={t + 40} s={1.1} />
    </g>
  );
};

// ---------- P1S15: "by age one he could throw two at once" ----------
export const P1S15: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.6], [len, 1.85]]);
  const cx = kf(t, [[0, 900], [len, 870]]);
  const cy = kf(t, [[0, 640], [len, 620]]);
  const LEO2 = { x: LEO1.x + 60, y: LEO1.y - 10, s: 0.62 };
  const y1 = arc(t, 20, 70, LEO2.x - 40, LEO2.y - 140, EV.x - 50, EV.y - 170, 220);
  const y2 = arc(t, 20, 74, LEO2.x + 40, LEO2.y - 140, EV.x + 20, EV.y - 180, 230);
  const throwK = easeOut(clamp(t / 24));
  const leoPose = poseAt(t, [
    { f: 0, p: sitPose(LEO2.x, LEO2.y, LEO2.s, { yaw: -0.3, look: -0.5, expr: 'neutral' }) },
    { f: 20, p: { armL: { a: 95, b: -20 }, armR: { a: 95, b: -20 }, look: -0.6, expr: 'happy' }, ease: easeOut },
    { f: 75, p: { armL: { a: 30, b: -40 }, armR: { a: 30, b: -40 }, expr: 'smug' } },
    { f: len, p: { expr: 'smug' } },
  ]);
  const evPose = poseAt(t, [
    { f: 0, p: idle(EV.x, EV.y, EV.scale, { yaw: -0.2, look: -0.5, armL: { a: 30, b: -40 }, expr: 'neutral' }) },
    { f: 55, p: { armL: { a: 80, b: -70 }, armR: { a: 70, b: -75 }, expr: 'shock' } },
    { f: len, p: { armL: { a: 82, b: -72 }, armR: { a: 72, b: -76 }, expr: 'smug' } },
  ]);
  return (
    <g transform={camT(cx, cy, s)}>
      <Parlor t={t + 560} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.4} />
      <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
      {!y1.done ? <YarnBall x={y1.x} y={y1.y} r={14} c={BALLS.red} t={t} /> : null}
      {!y2.done ? <YarnBall x={y2.x} y={y2.y} r={13} c={BALLS.blue} t={t + 6} /> : null}
      {y1.done && y2.done ? (
        <g>
          <YarnBall x={EV.x - 50 + throwK * 40} y={EV.y - 170 + throwK * 30} r={14} c={BALLS.red} t={t} />
          <YarnBall x={EV.x + 20 - throwK * 30} y={EV.y - 180 + throwK * 36} r={13} c={BALLS.blue} t={t + 6} />
        </g>
      ) : null}
    </g>
  );
};

// ---------- P1S16: she catches both one-handed, doesn't even stop pouring tea ----------
export const P1S16: React.FC<ShotProps> = ({ t, len }) => {
  const s = kf(t, [[0, 1.9], [len, 2.1]]);
  const cx = kf(t, [[0, EV.x + 120], [len, EV.x + 100]]);
  const cy = kf(t, [[0, EV.y - 120], [len, EV.y - 140]]);
  const pour = easeInOut(clamp((t - len * 0.35) / 30));
  const pose = poseAt(t, [
    { f: 0, p: idle(EV.x, EV.y, EV.scale, { yaw: -0.3, look: -0.5, armL: { a: 80, b: -70 }, armR: { a: 30, b: -40 }, expr: 'smug' }) },
    { f: len * 0.4, p: { armR: { a: 65, b: -60 }, look: -0.6 }, ease: easeOut },
    { f: len * 0.8, p: { armR: { a: 70, b: -64 }, expr: 'smug' } },
  ]);
  const teaTable = { x: PARLOR.P(0.6, 0.76, 0.4).x, y: PARLOR.P(0.6, 0.76, 0.4).y };
  return (
    <g transform={camT(cx, cy, s)}>
      <Parlor t={t + 640} />
      <Hero look={EVELYN} pose={pose} rimId="rimL" shadow={0.5} />
      {/* both balls in her left palm */}
      <YarnBall x={EV.x - 60} y={EV.y - 160} r={13} c={BALLS.red} t={t} />
      <YarnBall x={EV.x - 20} y={EV.y - 150} r={12} c={BALLS.blue} t={t + 5} />
      {/* tea pot in her right hand, tilted, stream to the cup */}
      <g transform={`translate(${EV.x + 40} ${EV.y - 150}) rotate(${-10 - pour * 40})`}>
        <path d="M -26 -18 L 26 -18 L 20 18 L -20 18 Z" fill="#E8DCC8" stroke={INK} strokeWidth={4} />
        <path d="M 26 -8 L 44 -2 L 40 8 L 26 4 Z" fill="#E8DCC8" stroke={INK} strokeWidth={4} />
        <path d="M -14 -18 Q 0 -34 14 -18" fill="none" stroke={INK} strokeWidth={4} />
      </g>
      {pour > 0.2 ? (
        <path d={`M ${EV.x + 70} ${EV.y - 140} q 10 30 -6 58`} fill="none" stroke="#C98E4A" strokeWidth={5} strokeLinecap="round" opacity={pour} />
      ) : null}
      {/* the cup on the side table */}
      <g transform={`translate(${teaTable.x} ${teaTable.y - 60}) scale(${PARLOR.s(0.4)})`}>
        <path d="M -16 -18 L 16 -18 L 12 14 L -12 14 Z" fill="#E8DCC8" stroke={INK} strokeWidth={3} />
        <ellipse cx={0} cy={-18} rx={16} ry={5} fill="#C98E4A" />
      </g>
      <Tag x={EV.x + 220} y={EV.y - 300} t={t + 40} text="MỘT TAY" w={160} />
    </g>
  );
};
