import React from 'react';
import {
  ShotProps, Pose, poseAt, kf, clamp, lerp, easeInOut, easeOut, backOut, camT, Hero,
  Tag, Sparkle, shake, rnd, spring, settle, handWorld,
  EVELYN, MOM, LEO, idle, Parlor, PARLOR, standAt, rugAt, YarnBall,
} from './common';

// Scene p1c2 — Evelyn's parlor, the yarn-ball years (P1S9–P1S16, ~32.7–67.9 s).
// Design: rug centre stage; Evelyn stands behind it (standAt 0.4,0.27), toddler Leo sits on the rug.
// Beats: "6 months on" wide intro → ball 1 catch → ball 2 catch → "only two hands?" close-up →
// old-film inset (mom filming) → think 2s → feet trick → behind-camera cheer → two balls at once →
// one-handed catch + tea pour.

const EV = standAt(0.4, 0.27);            // {x≈836, y≈806, scale≈0.86}
const LEO1 = { x: rugAt(-0.04, 0.03).x, y: rugAt(-0.04, 0.03).y - 30, s: 0.55 };   // ~6-month sitter
const LEO2 = { x: rugAt(-0.13, 0.03).x, y: rugAt(-0.13, 0.03).y - 34, s: 0.62 };   // ~1-year-old sitter
const MOM_R = standAt(0.68, 0.48, 0.52);  // mom with camcorder, right edge (S13)
const MOM_L = standAt(0.18, 0.5, 0.6);    // mom filming, left foreground (S14)
const TEA = PARLOR.P(0.6, 0.76, 0.4);     // side-table surface point
const CUP = { x: TEA.x + 46, y: TEA.y - 8 };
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

/** Ball squash on catch: dips then recovers over ~12 frames after f1. */
const catchSq = (t: number, f1: number) => (t < f1 ? 1 : 0.72 + 0.28 * easeOut(clamp((t - f1) / 12)));

// Shared flight paths (world coords) — the SAME arcs continue across shot cuts.
// Red ball: leaves Evelyn's hand at end of S9, caught by Leo in S10.
const RED0 = { x: EV.x + 40, y: EV.y - 185 };
const RED1 = { x: LEO1.x - 30, y: LEO1.y - 120 };
const redArcS9 = (t: number) => arc(t, 132, 190, RED0.x, RED0.y, RED1.x, RED1.y, 175);
const redArcS10 = (t: number) => arc(t, -14, 38, RED0.x, RED0.y, RED1.x, RED1.y, 190);
// Blue ball: thrown by Evelyn ~t55 in S10, caught ~t97.
const BLUE0 = { x: EV.x + 34, y: EV.y - 178 };
const BLUE1 = { x: LEO1.x + 35, y: LEO1.y - 122 };
const blueArcS10 = (t: number) => arc(t, 55, 97, BLUE0.x, BLUE0.y, BLUE1.x, BLUE1.y, 200);
// Yellow ball: tossed by Evelyn ~t5 in S11, hovers over Leo through S12, lands S13 ~t48.
const YEL0 = { x: EV.x + 46, y: EV.y - 190 };
const YEL_HOVER = { x: LEO1.x + 58, y: LEO1.y - 235 };
const yellowArcS11 = (t: number) => arc(t, 5, 105, YEL0.x, YEL0.y, YEL_HOVER.x, YEL_HOVER.y, 250);
const YEL_REST = { x: LEO1.x + 80, y: LEO1.y + 32 };
const yellowArcS13 = (t: number) => arc(t, 0, 48, YEL_HOVER.x, YEL_HOVER.y, YEL_REST.x, YEL_REST.y, 110);
// Two-ball throw: Leo releases at S15 t≈88 → S16-local f0 = 88-141 = -53, caught at S16 t≈25.
const THROW_F0 = -53, THROW_F1 = 25;
const T1_0 = { x: LEO2.x - 42, y: LEO2.y - 148 };
const T2_0 = { x: LEO2.x + 42, y: LEO2.y - 148 };
const T1_1 = { x: EV.x - 56, y: EV.y - 172 };
const T2_1 = { x: EV.x - 26, y: EV.y - 162 };
const ball1S15 = (t: number) => arc(t, 88, THROW_F1 + 141, T1_0.x, T1_0.y, T1_1.x, T1_1.y, 240);
const ball2S15 = (t: number) => arc(t, 96, THROW_F1 + 149, T2_0.x, T2_0.y, T2_1.x, T2_1.y, 255);
const ball1S16 = (t: number) => arc(t, THROW_F0, THROW_F1, T1_0.x, T1_0.y, T1_1.x, T1_1.y, 240);
const ball2S16 = (t: number) => arc(t, THROW_F0 + 8, THROW_F1 + 8, T2_0.x, T2_0.y, T2_1.x, T2_1.y, 255);

// ---------- P1S9: "6 months on, grandma teaches yarn-ball catch" — wide intro ----------
export const P1S9: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 960], [60, 930], [len, 900]]);
  const cy = kf(t, [[0, 560], [60, 590], [len, 585]]);
  const s = kf(t, [[0, 0.95], [60, 1.25], [len, 1.3]]);
  // Evelyn steps to the rug edge t50→115 while raising the three balls
  const step = easeInOut(clamp((t - 50) / 65));
  const ex = EV.x + (1 - step) * 46;
  const evPose = {
    ...poseAt(t, [
      { f: 0, p: idle(EV.x, EV.y, EV.scale, { yaw: 0.25, look: 0.4, expr: 'neutral', armL: { a: 20, b: -25 }, armR: { a: 20, b: -25 } }) },
      { f: 55, p: { armL: { a: 55, b: -62 }, armR: { a: 60, b: -64 }, expr: 'happy', headTilt: -6 }, ease: easeOut },
      { f: 115, p: { armL: { a: 64, b: -68 }, armR: { a: 70, b: -72 } } },
      { f: len, p: { armL: { a: 66, b: -70 }, armR: { a: 72, b: -74 } } },
    ]),
    x: ex,
  };
  const leoPose = poseAt(t, [
    { f: 0, p: sitPose(LEO1.x, LEO1.y, LEO1.s, { yaw: 0.35, look: 0.3, expr: 'neutral', headTilt: 4 }) },
    { f: 55, p: { expr: 'happy', look: 0.55, headTilt: -4 }, ease: easeOut },
    { f: len, p: { headTilt: -6 } },
  ]);
  // held-ball anchor points from the actual pose
  const hL = handWorld(evPose, 'L');
  const hR = handWorld(evPose, 'R');
  const bob = (i: number) => Math.sin(t / 8 + i * 1.7) * 3;
  const blueX = hL.x - 8, blueY = hL.y - 16 + bob(0);
  const yelX = hR.x + 16, yelY = hR.y - 18 + bob(1);
  const redHeldX = hR.x - 14, redHeldY = hR.y - 20 + bob(2);
  const fly = redArcS9(t);
  const redFlying = t >= 132;
  return (
    <g transform={camT(cx, cy, s)}>
      <Parlor t={t + 40} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.4} />
      <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
      {/* three balls: blue in left hand, red + yellow in right hand */}
      <YarnBall x={blueX} y={blueY} r={15} c={BALLS.blue} t={t} />
      <YarnBall x={yelX} y={yelY} r={16} c={BALLS.yellow} t={t + 5} />
      {redFlying ? (
        <YarnBall x={fly.x} y={fly.y} r={16} c={BALLS.red} t={t} squash={fly.done ? catchSq(t, 190) : 1} />
      ) : (
        <YarnBall x={redHeldX} y={redHeldY} r={16} c={BALLS.red} t={t} />
      )}
      <Tag x={1000} y={300} t={t - 25} text="6 THÁNG SAU" w={300} />
      <Tag x={880} y={272} t={t - 125} text="TRÒ NÉM BÓNG LEN" w={330} />
    </g>
  );
};

// ---------- P1S10: ball 1 caught, ball 2 caught — two quick arcs ----------
export const P1S10: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 920], [60, 920], [len, 880]]);
  const cy = kf(t, [[0, 640], [60, 640], [len, 645]]);
  const s = kf(t, [[0, 1.9], [60, 1.9], [len, 2.05]]);
  const b1 = redArcS10(t);
  const b2 = blueArcS10(t);
  // after both catches the balls settle into Leo's lap
  const lapK = easeInOut(clamp((t - 105) / 14));
  const redPos = { x: lerp(RED1.x, LEO1.x - 30, lapK), y: lerp(RED1.y, LEO1.y - 102, lapK) };
  const bluPos = { x: lerp(BLUE1.x, LEO1.x + 32, lapK), y: lerp(BLUE1.y, LEO1.y - 98, lapK) };
  const leoPose = poseAt(t, [
    { f: 0, p: sitPose(LEO1.x, LEO1.y, LEO1.s, { yaw: 0.35, look: 0.5, expr: 'neutral' }) },
    { f: 28, p: { armR: { a: 125, b: -45 }, look: 0.65, expr: 'happy' }, ease: easeOut },
    { f: 60, p: { armR: { a: 52, b: -48 }, armL: { a: 120, b: -42 }, expr: 'happy' } },
    { f: 100, p: { armL: { a: 40, b: -46 }, expr: 'smug' } },
    { f: len, p: { armL: { a: 42, b: -48 }, armR: { a: 42, b: -48 }, expr: 'smug' } },
  ]);
  const evPose = poseAt(t, [
    { f: 0, p: idle(EV.x, EV.y, EV.scale, { yaw: 0.25, look: 0.4, expr: 'happy', armL: { a: 68, b: -66 }, armR: { a: 62, b: -64 }, headTilt: -6 }) },
    { f: 50, p: { armR: { a: 95, b: -48 } } },
    { f: 60, p: { armR: { a: 38, b: -70 }, expr: 'happy' }, ease: easeOut },
    { f: len, p: { armR: { a: 55, b: -62 }, expr: 'smug' } },
  ]);
  const hL = handWorld(evPose, 'L');
  const yelBob = Math.sin(t / 9) * 3;
  return (
    <g transform={camT(cx, cy, s)}>
      <Parlor t={t + 120} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.4} />
      <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
      {/* yellow ball still resting in her left hand */}
      <YarnBall x={hL.x - 8} y={hL.y - 16 + yelBob} r={15} c={BALLS.yellow} t={t + 5} />
      {/* red ball: arc → catch → lap */}
      {b1.done ? (
        <YarnBall x={redPos.x} y={redPos.y + (lapK < 1 ? Math.sin(clamp((t - 38) / 10) * Math.PI) * -6 * (1 - lapK) : 0)} r={14} c={BALLS.red} t={t} squash={catchSq(t, 38)} />
      ) : (
        <YarnBall x={b1.x} y={b1.y} r={14} c={BALLS.red} t={t} />
      )}
      {/* blue ball: arc → catch → lap */}
      {b2.done ? (
        <YarnBall x={bluPos.x} y={bluPos.y} r={13} c={BALLS.blue} t={t + 3} squash={catchSq(t, 97)} />
      ) : (
        <YarnBall x={b2.x} y={b2.y} r={13} c={BALLS.blue} t={t + 3} />
      )}
      {t > 40 && t < 56 ? <Sparkle x={RED1.x} y={RED1.y - 8} t={t - 40} s={0.7} /> : null}
      {t > 99 && t < 115 ? <Sparkle x={BLUE1.x} y={BLUE1.y - 8} t={t - 99} s={0.7} /> : null}
    </g>
  );
};

// ---------- P1S11: "but I only have two hands!" — close on his hands, ? pops ----------
export const P1S11: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 940], [44, 920], [len, LEO1.x + 10]]);
  const cy = kf(t, [[0, 620], [44, 700], [len, LEO1.y - 90]]);
  const s = kf(t, [[0, 1.8], [44, 2.4], [len, 2.8]]);
  const fly = yellowArcS11(t);
  const leoPose = poseAt(t, [
    { f: 0, p: sitPose(LEO1.x, LEO1.y, LEO1.s, { yaw: 0.35, look: 0.4, expr: 'neutral', headTilt: 6, armL: { a: 40, b: -50 }, armR: { a: 40, b: -50 } }) },
    { f: 42, p: { headTilt: 14, look: 0.15, expr: 'worried', armL: { a: 48, b: -55 }, armR: { a: 48, b: -55 } }, ease: easeInOut },
    { f: 70, p: { headTilt: 16, expr: 'worried' } },
    { f: len, p: { expr: 'oops', headTilt: 15 } },
  ]);
  const evPose = poseAt(t, [
    { f: 0, p: idle(EV.x, EV.y, EV.scale, { yaw: 0.2, look: 0.3, expr: 'happy', armR: { a: 78, b: -58 }, armL: { a: 66, b: -64 }, headTilt: -8 }) },
    { f: 40, p: { armR: { a: 52, b: -68 } } },
    { f: len, p: { armR: { a: 58, b: -64 }, expr: 'smug', headTilt: -10 } },
  ]);
  // the two caught balls sit in his lap, trembling as the third comes in
  const tremble = t > 50 ? Math.sin(t / 4) * 1.6 : 0;
  // "?" bubble in screen space above his head
  const q = spring(t - 60, { damping: 10, stiffness: 160 });
  const qPos = {
    x: (LEO1.x + 60 - cx) * s + 960,
    y: (LEO1.y - 255 - cy) * s + 540,
  };
  return (
    <g>
    <g transform={camT(cx, cy, s)}>
      <Parlor t={t + 200} veil={0.6} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.4} />
      <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
      {/* red + blue balls lying in his hands */}
      <g transform={`translate(${LEO1.x - 26 + tremble} ${LEO1.y - 88})`}>
        <YarnBall x={0} y={0} r={13} c={BALLS.red} t={t} />
      </g>
      <g transform={`translate(${LEO1.x + 26 - tremble} ${LEO1.y - 90})`}>
        <YarnBall x={0} y={0} r={12} c={BALLS.blue} t={t + 4} />
      </g>
      {/* yellow ball still floating in */}
      {!fly.done ? <YarnBall x={fly.x} y={fly.y} r={14} c={BALLS.yellow} t={t + 9} /> : null}
      <Tag x={LEO1.x - 90} y={LEO1.y - 235} t={t - 80} text="HAI BÀN TAY" w={210} />
    </g>
    {/* "?" bubble in screen space above his head, pops ~t60 */}
    {q > 0.01 ? (
      <g transform={`translate(${qPos.x} ${qPos.y}) scale(${Math.max(0.01, q)})`} opacity={clamp(q * 1.4)}>
        <circle r={40} fill="#F6EFDF" stroke="#241E1C" strokeWidth={5} />
        <text y={17} textAnchor="middle" fontSize={52} fontWeight={800} fill="#241E1C" fontFamily="monospace">?</text>
      </g>
    ) : null}
    </g>
  );
};

// ---------- P1S12: "in the old footage mom kept" — sepia film inset ----------
export const P1S12: React.FC<ShotProps> = ({ t, len }) => {
  // background push into Leo's two hands t14→57, then dims under the inset
  const cx = kf(t, [[0, 960], [57, LEO1.x], [len, LEO1.x]]);
  const cy = kf(t, [[0, 620], [57, LEO1.y - 95], [len, LEO1.y - 100]]);
  const s = kf(t, [[0, 1.6], [57, 3.0], [len, 3.0]]);
  const bgOp = 1 - 0.65 * easeInOut(clamp((t - 57) / 12));
  const leoPose = poseAt(t, [
    { f: 0, p: sitPose(LEO1.x, LEO1.y, LEO1.s, { yaw: 0.35, look: 0.3, expr: 'worried', headTilt: 10 }) },
    { f: 40, p: { headTilt: 15, look: 0.15, expr: 'worried' } },
    { f: len, p: { headTilt: 16 } },
  ]);
  const evPose = idle(EV.x + (1 - easeInOut(clamp(t / 40))) * 40, EV.y, EV.scale * 0.95, { yaw: 0.3, look: 0.4, expr: 'worried', armL: { a: 20, b: -30 }, armR: { a: 20, b: -30 } });
  // the two balls tremble in his hands ("1…2" counting)
  const wigK = easeOut(clamp((t - 14) / 10));
  const wig = (i: number) => Math.sin(t / 5.5 + i * 2.4) * 4 * wigK * (i === 0 ? 1 : -0.8);
  const bx = LEO1.x, by = LEO1.y - 86;
  // yellow ball hangs frozen mid-air above him
  const hoverY = YEL_HOVER.y - 10 + Math.sin(t / 16) * 5 - easeInOut(clamp((t - 90) / 50)) * 26;
  // ---- the film inset (screen space) ----
  const inK = spring(t - 57, { damping: 13, stiffness: 110 });
  const ix = 288, iy = 150, iw = 1344, ih = 756;
  // inner camera pushes toward Leo's face inside the footage
  const icx = kf(t, [[57, 960], [len, LEO1.x + 6]]);
  const icy = kf(t, [[57, 540], [len, LEO1.y - 165]]);
  const is = 1.5;
  // people inside the footage
  const momIn = { x: 1130, y: 858, scale: 0.88 };
  const momPose = poseAt(t, [
    { f: 57, p: idle(momIn.x, momIn.y, momIn.scale, { yaw: -0.45, look: -0.55, expr: 'happy', armL: { a: 62, b: -48 }, armR: { a: 68, b: -52 } }) },
    { f: len, p: { armL: { a: 68, b: -52 }, expr: 'smug', look: -0.4 } },
  ]);
  const leoIn = sitPose(LEO1.x, LEO1.y, LEO1.s, { yaw: 0.3, look: 0.1, expr: 'worried', headTilt: 14, armL: { a: 70, b: -68 }, armR: { a: 70, b: -68 } });
  const evIn = idle(EV.x, EV.y, EV.scale * 0.9, { yaw: 0.3, look: 0.4, expr: 'happy' });
  const mhL = handWorld(momPose, 'L');
  const mhR = handWorld(momPose, 'R');
  const camX = (mhL.x + mhR.x) / 2, camY = (mhL.y + mhR.y) / 2 - 6;
  const rec = t > 60 ? (Math.sin(t / 6) > 0 ? 1 : 0.25) : 0.15;
  return (
    <g>
      {/* live parlor, dimming once the film takes over */}
      <g transform={camT(cx, cy, s)} opacity={bgOp}>
        <Parlor t={t + 300} veil={0.6} />
        <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.4} />
        <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
        <g transform={`translate(${bx - 24} ${by + wig(0)}) rotate(${wig(0) * 0.6})`}>
          <YarnBall x={0} y={0} r={13} c={BALLS.red} t={t} />
        </g>
        <g transform={`translate(${bx + 24} ${by - 4 + wig(1)}) rotate(${wig(1) * 0.6})`}>
          <YarnBall x={0} y={0} r={12} c={BALLS.blue} t={t + 4} />
        </g>
        <YarnBall x={YEL_HOVER.x} y={hoverY} r={14} c={BALLS.yellow} t={t + 9} />
      </g>
      {/* "1" / "2" counting ticks over the two balls */}
      {t > 24 && t < 38 ? <text x={(bx - 24 - cx) * s + 960} y={(by - 40 - cy) * s + 540} textAnchor="middle" fontSize={44} fontWeight={800} fill="#F6EFDF" stroke="#241E1C" strokeWidth={5} paintOrder="stroke" fontFamily="monospace" opacity={clamp((38 - t) / 6)}>1</text> : null}
      {t > 42 && t < 56 ? <text x={(bx + 24 - cx) * s + 960} y={(by - 44 - cy) * s + 540} textAnchor="middle" fontSize={44} fontWeight={800} fill="#F6EFDF" stroke="#241E1C" strokeWidth={5} paintOrder="stroke" fontFamily="monospace" opacity={clamp((56 - t) / 6)}>2</text> : null}
      {/* the old film inset */}
      {inK > 0.01 ? (
        <g transform={`translate(960 ${iy + ih / 2}) scale(${Math.max(0.01, inK)}) translate(-960 ${-(iy + ih / 2)})`}>
          <g>
            {/* film border + sprocket holes */}
            <rect x={ix - 18} y={iy - 18} width={iw + 36} height={ih + 36} rx={16} fill="#14100C" />
            <rect x={ix - 6} y={iy - 6} width={iw + 12} height={ih + 12} rx={10} fill="#2A2118" />
            {Array.from({ length: 14 }).map((_, i) => (
              <rect key={`t${i}`} x={ix + 24 + i * ((iw - 48) / 13) - 22} y={iy - 12} width={44} height={18} rx={4} fill="#0C0906" />
            ))}
            {Array.from({ length: 14 }).map((_, i) => (
              <rect key={`b${i}`} x={ix + 24 + i * ((iw - 48) / 13) - 22} y={iy + ih - 6} width={44} height={18} rx={4} fill="#0C0906" />
            ))}
            {/* the footage: a 1920x1080 parlor scene with its own camera */}
            <g transform={`translate(${ix} ${iy}) scale(${iw / 1920} ${ih / 1080})`}>
              <g transform={camT(icx, icy, is)}>
                <Parlor t={t + 380} veil={0.3} fire={0.9} />
                <Hero look={LEO} pose={leoIn} rimId="rimR" shadow={0.4} />
                <Hero look={MOM} pose={momPose} rimId="rimL" shadow={0.5} />
                <Hero look={EVELYN} pose={evIn} rimId="rimR" shadow={0.45} />
                {/* camcorder in mom's hands, lens toward Leo */}
                <g transform={`translate(${camX} ${camY}) rotate(-18)`}>
                  <rect x={-30} y={-20} width={64} height={46} rx={8} fill="#2E2B3D" stroke="#14101C" strokeWidth={4} />
                  <circle cx={-6} cy={3} r={15} fill="#4A5A6E" stroke="#14101C" strokeWidth={4} />
                  <circle cx={-6} cy={3} r={6} fill="#BFD6FF" />
                  <rect x={22} y={-10} width={16} height={10} rx={3} fill="#14101C" />
                  <circle cx={28} cy={-16} r={4} fill={rec > 0.5 ? '#FF4A4A' : '#5A2020'} />
                </g>
              </g>
              {/* sepia grade + grain + vignette */}
              <rect x={0} y={0} width={1920} height={1080} fill="#C9A06A" opacity={0.34} />
              <rect x={0} y={0} width={1920} height={1080} fill="#3A2410" opacity={0.16} />
              {Array.from({ length: 9 }).map((_, i) => (
                <line key={i} x1={rnd(71, i) * 1920} y1={rnd(72, i) * 1080} x2={rnd(73, i) * 1920} y2={rnd(74, i) * 1080} stroke="#1A1008" strokeWidth={1.4} opacity={0.18} />
              ))}
              <rect x={0} y={0} width={1920} height={1080} fill="none" stroke="#14100C" strokeWidth={26} opacity={0.8} />
            </g>
            <Tag x={960} y={iy + ih - 58} t={t - 72} text="BĂNG CŨ — MẸ QUAY" w={400} />
          </g>
        </g>
      ) : null}
    </g>
  );
};

// ---------- P1S13: think 2 seconds → clamp ball 1 between feet → reach for ball 3 ----------
export const P1S13: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, LEO1.x - 20], [60, LEO1.x - 20], [len, LEO1.x + 10]]);
  const cy = kf(t, [[0, LEO1.y - 50], [len, LEO1.y - 70]]);
  const bump = t > 102 && t < 120 ? 0.15 * Math.sin(((t - 102) / 18) * Math.PI) : 0;
  const s = kf(t, [[0, 2.2], [len, 2.6]]) + bump;
  const leoPose = poseAt(t, [
    { f: 0, p: sitPose(LEO1.x, LEO1.y, LEO1.s, { yaw: 0.35, look: 0.3, expr: 'neutral', headTilt: 8, armL: { a: 42, b: -55 }, armR: { a: 42, b: -55 } }) },
    { f: 20, p: { headTilt: 12, look: 0.2, armL: { a: 62, b: -72 }, armR: { a: 62, b: -72 } }, ease: easeOut },
    { f: 45, p: { expr: 'worried', headTilt: 14 } },
    { f: 80, p: { expr: 'shock', headTilt: 6, armL: { a: 80, b: -60 }, armR: { a: 80, b: -60 } }, ease: easeOut },
    { f: 95, p: { expr: 'happy', headTilt: -2 } },
    { f: 112, p: { legL: { a: 88, b: 94 }, legR: { a: 78, b: 100 }, armR: { a: 62, b: -50 }, look: 0.2 }, ease: easeOut },
    { f: 145, p: { armR: { a: 95, b: -48 }, look: 0.4 } },
    { f: len, p: { armR: { a: 125, b: -52 }, look: 0.55, expr: 'smug' } },
  ]);
  const evPose = idle(EV.x, EV.y, EV.scale, { yaw: 0.3, look: 0.4, expr: 'smug', armL: { a: 45, b: -95 }, armR: { a: 20, b: -30 }, headTilt: -5 });
  const momPose = poseAt(t, [
    { f: 0, p: idle(MOM_R.x, MOM_R.y, MOM_R.scale, { yaw: -0.5, look: -0.45, expr: 'happy', armL: { a: 68, b: -40 }, armR: { a: 74, b: -45 } }) },
    { f: len, p: { expr: 'smug', armL: { a: 72, b: -42 } } },
  ]);
  // yellow ball lands on the rug ~t48 (the +45 pop), bounces once, waits
  const yf = yellowArcS13(t);
  const ySq = t > 48 && t < 62 ? 0.7 + 0.3 * easeOut((t - 48) / 14) : 1;
  const yPos = t >= 48 ? { x: YEL_REST.x, y: YEL_REST.y + (t < 62 ? Math.sin(((t - 48) / 14) * Math.PI) * -8 : 0) } : { x: yf.x, y: yf.y };
  // red ball slides from his hand to between his feet as the legs close
  const clampK = easeInOut(clamp((t - 100) / 20));
  const popK = spring(t - 105, { damping: 11, stiffness: 140 });
  const hL = handWorld(leoPose, 'L');
  const redX = lerp(hL.x - 6, LEO1.x + 4, clampK);
  const redY = lerp(hL.y - 4, LEO1.y + 52, clampK);
  // blue ball gets set on the rug while he thinks (t35→48)
  const blueDrop = easeInOut(clamp((t - 34) / 14));
  const bluePos = { x: lerp(LEO1.x + 30, LEO1.x - 68, blueDrop), y: lerp(LEO1.y - 92, LEO1.y + 44, blueDrop) - (blueDrop > 0 && blueDrop < 1 ? Math.sin(blueDrop * Math.PI) * 30 : 0) };
  // thought dots float beside his head t15→75
  const thinkEnv = clamp((t - 15) / 10) * (1 - clamp((t - 75) / 15));
  // camcorder + blinking REC at mom's hands (beeps at +60)
  const mhL = handWorld(momPose, 'L');
  const mhR = handWorld(momPose, 'R');
  const camX = (mhL.x + mhR.x) / 2 - 22, camY = (mhL.y + mhR.y) / 2 - 4;
  const recOn = t > 60;
  const rec = recOn ? (Math.sin(t / 6) > 0 ? 1 : 0.2) : 0.15;
  return (
    <g transform={camT(cx, cy, s)}>
      <Parlor t={t + 400} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.4} />
      <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.45} />
      <Hero look={MOM} pose={momPose} rimId="rimR" shadow={0.4} />
      {/* camcorder prop in mom's hands + REC light */}
      <g transform={`translate(${camX} ${camY}) rotate(-16)`}>
        <rect x={-26} y={-18} width={56} height={40} rx={7} fill="#2E2B3D" stroke="#14101C" strokeWidth={4} />
        <circle cx={-4} cy={2} r={13} fill="#4A5A6E" stroke="#14101C" strokeWidth={4} />
        <circle cx={-4} cy={2} r={5.5} fill="#BFD6FF" />
        <circle cx={22} cy={-12} r={4} fill={rec > 0.5 ? '#FF4A4A' : '#5A2020'} opacity={recOn ? 1 : 0.4} />
      </g>
      {/* balls */}
      <YarnBall x={bluePos.x} y={bluePos.y} r={12} c={BALLS.blue} t={t + 4} squash={blueDrop > 0 && blueDrop < 1 ? 0.8 : 1} />
      {popK > 0.02 ? (
        <g transform={`translate(${redX} ${redY}) rotate(${clampK * 16}) scale(${0.35 + 0.65 * Math.min(1.15, popK)})`}>
          <YarnBall x={0} y={0} r={15} c={BALLS.red} t={t} />
        </g>
      ) : null}
      <YarnBall x={yPos.x} y={yPos.y} r={14} c={BALLS.yellow} t={t + 9} squash={ySq} />
      {/* thought dots */}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={LEO1.x + 78 + i * 30} cy={LEO1.y - 258 - i * 34} r={8 - i * 1.6}
          fill="#F6EFDF" stroke="#241E1C" strokeWidth={3}
          opacity={thinkEnv * (0.95 - i * 0.22) * clamp((t - 15 - i * 6) / 8)} />
      ))}
    </g>
  );
};

// ---------- P1S14: catch! then "behind the lens" — over Mom's camcorder shoulder ----------
export const P1S14: React.FC<ShotProps> = ({ t, len }) => {
  // phase A: tight on the catch (t0→24); phase B: whip to over-the-shoulder (t24→40)
  const cx = kf(t, [[0, LEO1.x + 42], [22, LEO1.x + 42], [38, 640], [len, 660]]);
  const cy = kf(t, [[0, LEO1.y - 145], [22, LEO1.y - 145], [38, 790], [len, 800]]);
  const s = kf(t, [[0, 2.3], [14, 2.8], [24, 2.8], [38, 1.6], [len, 1.8]]);
  const sh = shake(t, 26, 10, 6);
  const leoPose = poseAt(t, [
    { f: 0, p: sitPose(LEO1.x, LEO1.y, LEO1.s, { yaw: 0.3, look: 0.4, expr: 'shock', armR: { a: 90, b: -55 }, armL: { a: 45, b: -50 } }) },
    { f: 10, p: { expr: 'happy', armR: { a: 145, b: -25 }, look: 0.6 }, ease: backOut },
    { f: 40, p: { armR: { a: 140, b: -28 }, expr: 'happy' } },
    { f: 70, p: { armL: { a: 120, b: -35 }, armR: { a: 135, b: -30 }, expr: 'happy' } },
    { f: len, p: { expr: 'smug', armL: { a: 90, b: -45 }, armR: { a: 95, b: -45 } } },
  ]);
  // little joy bounce after the catch
  const bounce = t > 12 && t < 30 ? -Math.sin(((t - 12) / 18) * Math.PI) * 12 : 0;
  const evPose = poseAt(t, [
    { f: 0, p: idle(EV.x, EV.y, EV.scale, { yaw: 0.3, look: 0.5, expr: 'shock', armL: { a: 30, b: -50 }, armR: { a: 35, b: -55 } }) },
    { f: 30, p: { expr: 'happy' } },
    { f: 48, p: { armL: { a: 148, b: -18 }, armR: { a: 148, b: -18 }, expr: 'happy', headTilt: -8 }, ease: backOut },
    { f: len, p: { armL: { a: 152, b: -16 }, armR: { a: 152, b: -16 }, expr: 'smug', headTilt: -10 } },
  ]);
  const momPose = poseAt(t, [
    { f: 0, p: idle(MOM_L.x, MOM_L.y, MOM_L.scale, { yaw: 0.5, look: 0.55, expr: 'happy', armL: { a: 62, b: -42 }, armR: { a: 68, b: -46 } }) },
    { f: 60, p: { armL: { a: 74, b: -40 }, expr: 'smug' } },
    { f: len, p: { armL: { a: 78, b: -38 }, expr: 'smug' } },
  ]);
  // yellow ball: rests on rug → snatched into his raised hand by ~t12
  const grabK = easeOut(clamp(t / 11));
  const ballX = lerp(YEL_REST.x, LEO1.x + 52, grabK);
  const ballY = lerp(YEL_REST.y, LEO1.y - 128, grabK) - Math.sin(grabK * Math.PI) * 60;
  const ballSq = t > 10 && t < 22 ? 0.72 + 0.28 * easeOut((t - 10) / 12) : 1;
  const mhL = handWorld(momPose, 'L');
  const mhR = handWorld(momPose, 'R');
  const camWX = (mhL.x + mhR.x) / 2, camWY = (mhL.y + mhR.y) / 2 - 4;
  // over-the-shoulder foreground grows in during the whip
  const fg = easeOut(clamp((t - 26) / 12));
  const blink = Math.sin(t / 7) > 0 ? 1 : 0.3;
  return (
    <g>
      <g transform={camT(cx + sh.x, cy + sh.y, s)}>
        <Parlor t={t + 480} />
        <Hero look={LEO} pose={{ ...leoPose, y: leoPose.y + bounce }} rimId="rimR" shadow={0.4} />
        <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
        <Hero look={MOM} pose={momPose} rimId="rimR" shadow={0.4} />
        {/* camcorder in mom's hands */}
        <g transform={`translate(${camWX} ${camWY}) rotate(-14)`}>
          <rect x={-26} y={-18} width={56} height={40} rx={7} fill="#2E2B3D" stroke="#14101C" strokeWidth={4} />
          <circle cx={-4} cy={2} r={13} fill="#4A5A6E" stroke="#14101C" strokeWidth={4} />
          <circle cx={-4} cy={2} r={5.5} fill="#BFD6FF" />
          <circle cx={22} cy={-12} r={4} fill={t > 40 && blink > 0.5 ? '#FF4A4A' : '#5A2020'} />
        </g>
        <YarnBall x={ballX} y={ballY} r={13} c={BALLS.yellow} t={t + 12} squash={ballSq} />
        <g transform={`translate(${LEO1.x + 4} ${LEO1.y + 52}) rotate(14)`}>
          <YarnBall x={0} y={0} r={14} c={BALLS.red} t={t} />
        </g>
        {t > 13 && t < 30 ? <Sparkle x={ballX} y={ballY - 10} t={t - 13} s={0.8} /> : null}
      </g>
      {/* over-the-shoulder: mom's shoulder + camcorder silhouette, bottom-left */}
      {fg > 0.01 ? (
        <g opacity={fg}>
          <path d="M -60 1160 Q 40 1030 180 1005 Q 300 1015 370 1100 L 430 1160 Z" fill="#14101C" />
          <ellipse cx={150} cy={960} rx={86} ry={78} fill="#14101C" />
          <g transform="translate(310 900) rotate(-9)">
            <rect x={-160} y={-95} width={330} height={195} rx={20} fill="#1E1A2E" stroke="#0A0812" strokeWidth={7} />
            <circle cx={-55} cy={0} r={56} fill="#2E3A52" stroke="#0A0812" strokeWidth={7} />
            <circle cx={-55} cy={0} r={26} fill="#8FB4E8" opacity={0.85} />
            <circle cx={-55} cy={0} r={10} fill="#DCEAFF" opacity={0.9} />
            <rect x={95} y={-62} width={70} height={40} rx={9} fill="#0A0812" />
            <rect x={-120} y={-125} width={46} height={34} rx={8} fill="#0A0812" />
            <circle cx={130} cy={58} r={11} fill={blink > 0.5 ? '#FF4A4A' : '#6E2020'} />
          </g>
        </g>
      ) : null}
    </g>
  );
};

// ---------- P1S15: "by age one he could throw two at once" ----------
export const P1S15: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 950], [74, 930], [len, 920]]);
  const cy = kf(t, [[0, 620], [74, 615], [len, 610]]);
  const shx = shake(t, 88, 8, 5);
  const s = kf(t, [[0, 1.7], [74, 1.8], [len, 1.9]]) + (t > 88 && t < 100 ? 0.06 * Math.sin(((t - 88) / 12) * Math.PI) : 0);
  const leoPose = poseAt(t, [
    { f: 0, p: sitPose(LEO2.x, LEO2.y, LEO2.s, { yaw: 0.3, look: 0.4, expr: 'neutral', armL: { a: 55, b: -55 }, armR: { a: 55, b: -55 } }) },
    { f: 40, p: { look: 0.5, expr: 'happy' } },
    { f: 78, p: { armL: { a: 145, b: -28 }, armR: { a: 145, b: -28 }, look: -0.55, expr: 'happy', headTilt: -6 }, ease: easeOut },
    { f: 95, p: { armL: { a: 60, b: -50 }, armR: { a: 60, b: -50 }, expr: 'happy' }, ease: easeOut },
    { f: len, p: { expr: 'smug', headTilt: -8 } },
  ]);
  const evPose = poseAt(t, [
    { f: 0, p: idle(EV.x, EV.y, EV.scale, { yaw: -0.25, look: -0.5, expr: 'neutral', armL: { a: 30, b: -45 }, armR: { a: 30, b: -45 } }) },
    { f: 96, p: { expr: 'shock', armL: { a: 115, b: -30 }, armR: { a: 110, b: -35 }, look: -0.7 }, ease: easeOut },
    { f: len, p: { expr: 'smug', armL: { a: 125, b: -24 }, armR: { a: 120, b: -28 }, look: -0.6 } },
  ]);
  const hL = handWorld(leoPose, 'L');
  const hR = handWorld(leoPose, 'R');
  const b1 = ball1S15(t), b2 = ball2S15(t);
  const throwing = t >= 88;
  // held-ball bob before the throw; "settle" bounce at ~t40 (the +40 pop)
  const settleBob = t > 36 && t < 50 ? -Math.abs(Math.sin(((t - 36) / 14) * Math.PI)) * 9 : 0;
  return (
    <g transform={camT(cx + shx.x, cy + shx.y, s)}>
      <Parlor t={t + 560} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.4} />
      <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
      {/* red ball arc (left hand → Evelyn's left palm, continues into S16) */}
      {!b1.done ? <YarnBall x={b1.x} y={b1.y} r={13} c={BALLS.red} t={t} /> : null}
      {/* blue ball arc, ~8f behind red */}
      {!b2.done ? <YarnBall x={b2.x} y={b2.y} r={12} c={BALLS.blue} t={t + 6} /> : null}
      {/* balls still in his hands before release (t<88) */}
      {!throwing ? (
        <g>
          <g transform={`translate(${hL.x - 6} ${hL.y - 12 + settleBob})`}>
            <YarnBall x={0} y={0} r={13} c={BALLS.red} t={t} />
          </g>
          <g transform={`translate(${hR.x + 6} ${hR.y - 12 + settleBob})`}>
            <YarnBall x={0} y={0} r={12} c={BALLS.blue} t={t + 6} />
          </g>
        </g>
      ) : null}
      <Tag x={800} y={320} t={t - 50} text="1 TUỔI" w={200} />
    </g>
  );
};

// ---------- P1S16: one-handed catch + the tea pour never stops ----------
export const P1S16: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, EV.x - 40], [46, EV.x - 40], [len, EV.x + 20]]);
  const cy = kf(t, [[0, EV.y - 140], [46, EV.y - 140], [len, EV.y - 160]]);
  const s = kf(t, [[0, 2.2], [46, 2.2], [len, 2.4]]);
  const pourK = easeInOut(clamp((t - 28) / 42));       // pot tilts t28→70
  const streamOn = clamp((t - 28) / 8) * (1 - clamp((t - 74) / 10));
  const fillK = easeInOut(clamp((t - 30) / 40));       // tea level rises
  const sipK = easeInOut(clamp((t - 108) / 16));       // she lifts the cup at the end
  const cupTable = { x: CUP.x, y: CUP.y + (t > 70 ? settle(t - 70, 5, 1.3, 5) : 0) };
  const hpL = { x: EV.x - 58, y: EV.y - 168 };        // left palm cluster
  const cupHand = { x: EV.x + 62, y: EV.y - 138 };
  const cupX = lerp(cupTable.x, cupHand.x, sipK);
  const cupY = lerp(cupTable.y, cupHand.y, sipK);
  const evPose = poseAt(t, [
    { f: 0, p: idle(EV.x, EV.y, EV.scale, { yaw: -0.3, look: -0.5, expr: 'smug', armL: { a: 88, b: -60 }, armR: { a: 52, b: -58 }, headTilt: -4 }) },
    { f: 24, p: { expr: 'happy', headTilt: -6 }, ease: easeOut },
    { f: 40, p: { expr: 'smug' } },
    { f: 78, p: { armR: { a: 42, b: -62 } } },          // pot settles ~clink
    { f: 104, p: { armR: { a: 60, b: -60 } } },
    { f: 122, p: { armR: { a: 118, b: -38 }, headTilt: -10, look: -0.2 }, ease: easeOut }, // sip
    { f: len, p: { armR: { a: 112, b: -40 }, headTilt: -8, expr: 'smug' } },
  ]);
  const leoPose = poseAt(t, [
    { f: 0, p: sitPose(LEO2.x, LEO2.y, LEO2.s, { yaw: -0.25, look: -0.5, expr: 'shock', headTilt: 8 }) },
    { f: 40, p: { expr: 'smug', headTilt: -4 }, ease: easeOut },
    { f: len, p: { expr: 'smug', headTilt: -6 } },
  ]);
  const b1 = ball1S16(t), b2 = ball2S16(t);
  const catchK = easeOut(clamp((t - 25) / 10));
  const pourTilt = -10 - pourK * 42;
  const potPos = handWorld(evPose, 'R');
  const spout = { x: potPos.x + 34, y: potPos.y - 16 };
  const cupTop = { x: cupX, y: cupY - 20 };
  return (
    <g transform={camT(cx, cy, s)}>
      <Parlor t={t + 640} />
      <Hero look={LEO} pose={leoPose} rimId="rimR" shadow={0.4} />
      <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
      {/* the two balls: flight → both caught in her LEFT palm ~t25 */}
      {!b1.done ? (
        <YarnBall x={b1.x} y={b1.y} r={12} c={BALLS.red} t={t} />
      ) : (
        <g transform={`translate(${hpL.x - 14} ${hpL.y - 8}) scale(${0.7 + 0.3 * catchK})`}>
          <YarnBall x={0} y={0} r={12} c={BALLS.red} t={t} squash={catchSq(t, 25)} />
        </g>
      )}
      {!b2.done ? (
        <YarnBall x={b2.x} y={b2.y} r={11} c={BALLS.blue} t={t + 6} />
      ) : (
        <g transform={`translate(${hpL.x + 12} ${hpL.y - 2}) scale(${0.7 + 0.3 * catchK})`}>
          <YarnBall x={0} y={0} r={11} c={BALLS.blue} t={t + 6} squash={catchSq(t, 33)} />
        </g>
      )}
      {t > 26 && t < 42 ? <Sparkle x={hpL.x} y={hpL.y - 14} t={t - 26} s={0.9} /> : null}
      {/* teapot in her right hand, tilting with the pour */}
      <g transform={`translate(${potPos.x + 26} ${potPos.y - 6}) rotate(${pourTilt})`}>
        <path d="M -24 -16 L 24 -16 L 19 16 L -19 16 Z" fill="#E8DCC8" stroke="#241E1C" strokeWidth={4} />
        <path d="M 24 -6 L 44 0 L 40 10 L 24 6 Z" fill="#E8DCC8" stroke="#241E1C" strokeWidth={4} />
        <path d="M -12 -16 Q 0 -32 12 -16" fill="none" stroke="#241E1C" strokeWidth={4} />
        <ellipse cx={0} cy={-16} rx={14} ry={5} fill="#C9A06A" stroke="#241E1C" strokeWidth={3} />
      </g>
      {/* tea stream: draws itself while pouring */}
      {streamOn > 0.01 ? (
        <path
          d={`M ${spout.x} ${spout.y} Q ${(spout.x + cupTop.x) / 2 + 14} ${(spout.y + cupTop.y) / 2 + 26} ${cupTop.x} ${cupTop.y}`}
          fill="none" stroke="#C98E4A" strokeWidth={6} strokeLinecap="round"
          pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - streamOn)}
          opacity={0.95}
        />
      ) : null}
      {/* the cup: on the side table, then lifted for the sip */}
      <g transform={`translate(${cupX} ${cupY})`}>
        <path d="M -17 -20 L 17 -20 L 13 16 L -13 16 Z" fill="#E8DCC8" stroke="#241E1C" strokeWidth={3.5} />
        <path d="M 17 -12 q 12 2 0 14" fill="none" stroke="#241E1C" strokeWidth={3.5} />
        {/* tea fill rises with pourK */}
        <path d={`M -14 ${-20 + 34 * (1 - fillK)} L 14 ${-20 + 34 * (1 - fillK)} L 11 14 L -11 14 Z`} fill="#C98E4A" opacity={0.9} />
        <ellipse cx={0} cy={-20 + 34 * (1 - fillK)} rx={14} ry={4} fill="#E0A866" opacity={fillK > 0.05 ? 0.95 : 0} />
      </g>
      <Tag x={EV.x - 150} y={EV.y - 268} t={t - 50} text="MỘT TAY" w={170} />
    </g>
  );
};
