import React from 'react';
import {
  ShotProps, poseAt, kf, clamp, lerp, easeInOut, easeOut, easeIn, shake, spring, camT, Hero,
  TitleCard, Tag, Sparkle, Glow, scr, handWorld, Bubble,
  EVELYN, MOM, Baby, PinkyGrip, PocketWatch, idle, INK,
  HospitalRoom, cribSide, hospBedSit, cribTop, CLOCK,
} from './common';

// Scene p1c1 — the delivery room, morning (P1S1–P1S8, ~0–32.7 s).
// Implements script/story001/shortdesign/shortdesignP1S1..S8.txt beat-for-beat.
// Beats: title wide → wall-clock macro ("8 minutes") → pinky→fist macro →
// the fist closes + mom's photo flash → Evelyn's narrowed eyes → pocket-watch macro
// + her line → pull back wide, "training session no.1".

const EV_POS = cribSide(0.34, 0.16);
const MOM_POS = hospBedSit(0.72, 0.1);
const BABY_POS = cribTop(0.3, 0.22);

/** World-space head anchor for bubbles/tags (hip pos + head height at pose scale). */
const headAt = (p: { x: number; y: number; scale: number }) => ({ x: p.x, y: p.y - 178 * p.scale });
/** handWorld with the look's own hip offset (bust characters share SHOULDER_BUST_X = 42). */
const hw = (pose: Parameters<typeof handWorld>[0], side: 'L' | 'R', hipX?: number) => handWorld(pose, side, hipX ?? 28, 42);

/** Asleep blink: eyes shut (blink=1) except one slow open-close at frame `at`. */
const sleepBlink = (t: number, at: number, open = 8) => {
  if (t < at || t > at + open * 2) return 1;
  const k = (t - at) / open;
  return k < 1 ? 1 - k : k - 1; // 1 → 0 → 1
};

// ---------- P1S1: "what if grandma secretly trained you from the day you were born" ----------
export const P1S1: React.FC<ShotProps> = ({ t, len }) => {
  // slow push-in toward the crib, then a slight downward tilt to match-cut into S2's macro
  const cx = kf(t, [[0, 960], [len, 890]]);
  const cy = kf(t, [[0, 560], [len * 0.78, 530], [len, 548]]);
  const s = kf(t, [[0, 0.8], [len, 1.05]]);

  const evPose = poseAt(t, [
    { f: 0, p: idle(EV_POS.x, EV_POS.y, EV_POS.scale, { yaw: 0.5, look: 0.45, headTilt: 4, armR: { a: 34, b: -24 }, armL: { a: 10, b: -16 }, expr: 'neutral' }) },
    // t57-86 "bí mật huấn luyện": she leans lower, right hand drops toward the baby's face
    { f: 57, p: { armR: { a: 18, b: -34 }, headTilt: 11, look: 0.55 } },
    { f: 90, p: { armR: { a: 14, b: -38 }, headTilt: 13 } },
    { f: 118, p: { headTilt: 9, look: 0.5 } },
    // t113-137: her gaze turns trainer-like
    { f: 136, p: { expr: 'smug', headTilt: 6 } },
  ]);
  const momPose = poseAt(t, [
    { f: 0, p: idle(MOM_POS.x, MOM_POS.y, MOM_POS.scale, { yaw: -0.4, look: -0.5, headTilt: -5, armL: { a: 48, b: -38 }, armR: { a: 14, b: -22 }, expr: 'happy' }) },
    { f: len * 0.5, p: { armL: { a: 54, b: -40 }, look: -0.6 } },
    { f: len, p: { armL: { a: 56, b: -42 } } },
  ]);

  // first blink at t113-121, then eyes stay open; breathing slows after t120
  const babyBlink = t < 113 ? 1 : clamp(1 - (t - 113) / 7);
  const babyBob = Math.sin(t / (t < 120 ? 26 : 44)) * (t < 120 ? 3 : 1.6);

  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <HospitalRoom t={t + 30} veil={0.4} />
        <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
        <Hero look={MOM} pose={momPose} rimId="rimR" shadow={0.5} />
        <g transform={`translate(0 ${babyBob})`}>
          <Baby x={BABY_POS.x} y={BABY_POS.y} s={0.62} grip={0} blink={babyBlink} look={0.2} />
        </g>
      </g>
      {/* premise title — pops in ~t10, accent pulse ~t70 */}
      <TitleCard t={t - 8} lines={['NẾU BÀ NỘI BÍ MẬT', 'HUẤN LUYỆN BẠN?']} y={168} size={96} accent="LUYỆN" accentT={62} />
      {/* fade-from-black bookend, screen space */}
      <rect x={0} y={0} width={1920} height={1080} fill="#0E0C1E" opacity={1 - clamp(t / 14)} />
    </g>
  );
};

// ---------- P1S2: "not even 8 minutes old" — wall-clock macro tilting down to the crib ----------
export const P1S2: React.FC<ShotProps> = ({ t, len }) => {
  // macro on the clock until ~t45, then a motivated tilt down-right onto the baby
  const toCrib = easeInOut(clamp((t - 45) / 52));
  const cx = lerp(CLOCK.x, BABY_POS.x + 40, toCrib);
  const cy = lerp(CLOCK.y, BABY_POS.y - 20, toCrib);
  const s = lerp(2.8, 1.6, toCrib);

  // one slow newborn blink around t78-90 (eyes shut → open → shut)
  const babyBlink = t < 76 ? 1 : t < 82 ? 1 - (t - 76) / 6 : t < 88 ? (t - 82) / 6 : 1;

  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <HospitalRoom t={t + 90} veil={0.35} />
        {/* oversized stopwatch face — second hand whipping fast, minute on 12, hour near 12 */}
        <g transform={`translate(${CLOCK.x} ${CLOCK.y}) scale(2.6)`}>
          <circle cx={0} cy={0} r={CLOCK.r} fill="#F4EFE2" stroke="#4A5A64" strokeWidth={5} />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <line key={i}
                x1={Math.cos(a) * (CLOCK.r - 13)} y1={Math.sin(a) * (CLOCK.r - 13)}
                x2={Math.cos(a) * (CLOCK.r - 5)} y2={Math.sin(a) * (CLOCK.r - 5)}
                stroke="#4A5A64" strokeWidth={i % 3 === 0 ? 4 : 2} />
            );
          })}
          {/* hour hand just before 12, minute hand on 12 */}
          <line x1={0} y1={0} x2={-7} y2={-24} stroke="#2E3A44" strokeWidth={5} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={-34} stroke="#2E3A44" strokeWidth={4} strokeLinecap="round" />
          {/* second hand spinning fast */}
          <line x1={0} y1={10} x2={Math.sin(t * 0.42) * 38} y2={10 - Math.cos(t * 0.42) * 38} stroke="#A8323E" strokeWidth={2.6} strokeLinecap="round" />
          <circle cx={0} cy={0} r={6} fill="#4A5A64" />
        </g>
        <Baby x={BABY_POS.x} y={BABY_POS.y} s={0.62} grip={0} blink={babyBlink} look={0} />
      </g>
      <Tag x={960} y={170} t={t - 104} text="MỚI 8 PHÚT TUỔI" />
    </g>
  );
};

// ---------- P1S3: "she slipped her pinky into your tiny hand" — the secret macro ----------
export const P1S3: React.FC<ShotProps> = ({ t, len }) => {
  const cx = kf(t, [[0, 900], [len, 870]]);
  const cy = kf(t, [[0, 500], [len, 505]]);
  const s = kf(t, [[0, 1.15], [len * 0.5, 1.32], [len, 1.5]]);

  // her hand slides in from frame-right, pinky "writes" on the fist ~t80-100, fist squeezes ~t120
  const enter = easeOut(clamp(t / 45));
  const kx = lerp(150, 30, enter);
  const write = t > 78 && t < 104 ? Math.sin(((t - 78) / 26) * Math.PI) * 3 : 0;
  const squeezeB = t > 106 ? Math.sin(clamp((t - 106) / 22) * Math.PI) * 0.07 : 0;
  const ks = (0.9 + 0.2 * enter) * (1 + squeezeB);

  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <HospitalRoom t={t + 150} veil={0.5} />
        {/* darkness + vignette so only the two hands read */}
        <rect x={-500} y={-500} width={3000} height={2100} fill="#0E0C1E" opacity={0.5} />
        <defs>
          <radialGradient id="p1s3vig" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0.55" stopColor="#0E0C1E" stopOpacity={0} />
            <stop offset="1" stopColor="#0E0C1E" stopOpacity={0.55} />
          </radialGradient>
        </defs>
        <rect x={-500} y={-500} width={3000} height={2100} fill="url(#p1s3vig)" />
        <g transform={`translate(${960 + kx} 540) rotate(${write}) scale(${ks}) translate(-960 -540)`}>
          <PinkyGrip t={t} close={1} />
        </g>
        <Sparkle x={896} y={508} t={t - 70} s={1.15} />
      </g>
    </g>
  );
};

// ---------- P1S4: "by instinct you squeezed back; mom laughed and snapped a photo" ----------
export const P1S4: React.FC<ShotProps> = ({ t, len }) => {
  // beat A on the crib (baby's grip closes), then a whip-pan right onto mom's phone flash
  const pushK = easeInOut(clamp(t / 45));
  const bx = lerp(BABY_POS.x + 70, BABY_POS.x + 50, pushK);
  const by = lerp(BABY_POS.y - 40, BABY_POS.y - 55, pushK);
  const whipT = easeIn(clamp((t - 122) / 16)); // accelerating whip t122→138
  const sh = shake(t, 140, 10, 5);
  const cx = lerp(bx, MOM_POS.x - 60, whipT) + sh.x;
  const cy = lerp(by, MOM_POS.y - 80, whipT) + sh.y;
  const s = lerp(lerp(1.7, 1.9, pushK), 2.25, whipT);

  const grip = clamp(0.6 + 0.4 * spring(t - 8, { damping: 11, stiffness: 130 }), 0, 1);
  const flash = t > 139.5 && t < 142.5 ? 0.95 : 0;

  const evPose = poseAt(t, [
    { f: 0, p: idle(EV_POS.x, EV_POS.y, EV_POS.scale, { yaw: 0.55, look: 0.6, headTilt: 9, armR: { a: 58, b: -46 }, armL: { a: 12, b: -18 }, expr: 'neutral' }) },
    { f: 120, p: { armR: { a: 38, b: -30 }, headTilt: 6 } },
    // end of shot: the trainer has measured the result
    { f: 146, p: { expr: 'smug', headTilt: 4 } },
  ]);
  const momPose = poseAt(t, [
    { f: 0, p: idle(MOM_POS.x, MOM_POS.y, MOM_POS.scale, { yaw: -0.5, look: -0.6, headTilt: -4, armL: { a: 22, b: -28 }, armR: { a: 16, b: -24 }, expr: 'neutral' }) },
    { f: 88, p: { expr: 'happy', headTilt: -8, look: -0.7 } },
    { f: 116, p: { armL: { a: 72, b: -56 }, armR: { a: 34, b: -36 } }, ease: easeOut },
    { f: 140, p: { armL: { a: 78, b: -60 } } },
  ]);
  const phoneHand = hw(momPose, 'L');

  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <HospitalRoom t={t + 210} veil={0.35} />
        <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.45} />
        <Hero look={MOM} pose={momPose} rimId="rimR" shadow={0.5} />
        <Baby x={BABY_POS.x} y={BABY_POS.y} s={0.62} grip={grip} blink={0.25} look={0.3} />
        {/* the phone in mom's raised hand, popping in ~t112 */}
        {spring(t - 110, { damping: 12, stiffness: 140 }) > 0.02 ? (
          <g transform={`translate(${phoneHand.x} ${phoneHand.y - 6}) rotate(-14)`} opacity={clamp(spring(t - 110, { damping: 12, stiffness: 140 }) * 1.4)}>
            <rect x={-24} y={-42} width={48} height={82} rx={9} fill="#1E1C28" stroke={INK} strokeWidth={4} />
            <rect x={-18} y={-34} width={36} height={60} rx={4} fill="#CFE0F2" opacity={0.85} />
            <circle cx={0} cy={48} r={5} fill="#3A3444" />
          </g>
        ) : null}
      </g>
      {/* camera flash — lands at t140, the shutter SFX rings into P1S5 */}
      {flash > 0 ? <rect x={0} y={0} width={1920} height={1080} fill="#FFF6E0" opacity={flash} /> : null}
      {(() => {
        const p = scr(phoneHand.x, phoneHand.y - 40, cx, cy, s);
        return <Sparkle x={p.x} y={p.y} t={t - 138} s={1.1} />;
      })()}
    </g>
  );
};

// ---------- P1S5: "and then grandma?" — her eyes narrow ----------
export const P1S5: React.FC<ShotProps> = ({ t, len }) => {
  // whip back left from mom's side onto Evelyn, then a slow push into her face
  const cx = kf(t, [[0, MOM_POS.x - 60], [12, EV_POS.x + 40], [len, EV_POS.x + 20]]);
  const cy = kf(t, [[0, MOM_POS.y - 70], [12, EV_POS.y - 190], [len, EV_POS.y - 196]]);
  const s = kf(t, [[0, 2.3], [12, 2.4], [len, 2.8]]);
  const sh = shake(t, 12, 8, 4); // whip landing

  const evPose = poseAt(t, [
    { f: 0, p: idle(EV_POS.x, EV_POS.y, EV_POS.scale, { yaw: 0.45, look: 0.35, headTilt: 5, armR: { a: 24, b: -30 }, armL: { a: 10, b: -16 }, expr: 'neutral' }) },
    { f: 34, p: { look: 0.5, headTilt: 8 }, ease: easeInOut },
    // "Còn bà Evelyn," — the squint: lids low, head tilted, smile turns knowing
    { f: 50, p: { expr: 'smug', headTilt: 10, look: 0.55 } },
  ]);

  return (
    <g transform={camT(cx + sh.x, cy + sh.y, s)}>
      <HospitalRoom t={t + 280} veil={0.55} />
      <Hero look={EVELYN} pose={evPose} rimId="rimR" shadow={0.5} />
      <Baby x={BABY_POS.x} y={BABY_POS.y} s={0.5} grip={0.4} blink={sleepBlink(t, 44, 7)} look={0} />
    </g>
  );
};

// ---------- P1S6: "she secretly glanced at the pocket watch" ----------
export const P1S6: React.FC<ShotProps> = ({ t, len }) => {
  // t0-15 head drops; t15-45 camera eases down to reveal the watch; t45+ macro on the dial
  const k1 = easeInOut(clamp(t / 30));
  const k2 = easeInOut(clamp((t - 30) / 30));
  // watch sits in her right palm, just below her chin
  const WX = EV_POS.x + 62;
  const WY = EV_POS.y - 128;
  const cx = lerp(EV_POS.x + 10, WX, k2);
  const cy = lerp(lerp(EV_POS.y - 170, EV_POS.y + 40, k1), WY, k2);
  const s = lerp(lerp(2.8, 2.2, k1), 3.2, k2);

  const evPose = poseAt(t, [
    { f: 0, p: idle(EV_POS.x, EV_POS.y, EV_POS.scale, { yaw: 0.5, look: 0.1, headTilt: 10, armR: { a: 34, b: -64 }, armL: { a: 26, b: -44 }, expr: 'neutral' }) },
    { f: 15, p: { headTilt: 22, look: 0.15, armR: { a: 42, b: -72 } } },
    { f: 45, p: { headTilt: 20, armR: { a: 44, b: -74 } } },
    { f: 79, p: { headTilt: 18 } },
  ]);
  const watchHand = hw(evPose, 'R', 22);
  const pop = spring(t - 33, { damping: 11, stiffness: 130 });
  const open = clamp((t - 72) / 6) * 0.3; // lid cracks ~t72-79

  return (
    <g transform={camT(cx, cy, s)}>
      <HospitalRoom t={t + 330} veil={0.55} />
      <Hero look={EVELYN} pose={evPose} rimId="rimR" shadow={0.5} />
      {pop > 0.02 ? (
        <g>
          <Glow x={watchHand.x} y={watchHand.y} r={180} o={0.3 * pop} />
          <g transform={`translate(${watchHand.x} ${watchHand.y - 4}) rotate(-12)`}>
            <PocketWatch x={0} y={0} s={0.42 * pop} t={t} open={open} hand="R" />
          </g>
        </g>
      ) : null}
    </g>
  );
};

// ---------- P1S7: "4.2 seconds. Not bad. Now the left hand." ----------
export const P1S7: React.FC<ShotProps> = ({ t, len }) => {
  // medium-close; at t95-128 the camera pans left following her reaching left arm
  const cx = kf(t, [[0, EV_POS.x + 30], [95, EV_POS.x + 30], [128, EV_POS.x - 30]]);
  const cy = kf(t, [[0, EV_POS.y - 160], [128, EV_POS.y - 168]]);
  const s = kf(t, [[0, 2.3], [95, 2.3], [128, 2.0]]);

  const evPose = poseAt(t, [
    { f: 0, p: idle(EV_POS.x, EV_POS.y, EV_POS.scale, { yaw: 0.45, look: 0.4, headTilt: 6, armR: { a: 40, b: -68 }, armL: { a: 14, b: -20 }, expr: 'smug' }) },
    // "4,2 giây, khả lắm" — warm praise
    { f: 20, p: { expr: 'happy', headTilt: 2, look: 0.5 } },
    { f: 70, p: { expr: 'happy' } },
    // "Giờ đổi sang tay trái nào" — left arm reaches across to the baby's left fist
    { f: 96, p: { expr: 'smug', armL: { a: 58, b: -62 }, look: 0.3 }, ease: easeInOut },
    { f: 126, p: { armL: { a: 66, b: -68 } } },
  ]);
  const watchHand = hw(evPose, 'R', 22);
  const head = headAt(EV_POS);

  // mom sits quietly at the right edge of the room
  const momPose = idle(MOM_POS.x, MOM_POS.y, MOM_POS.scale, { yaw: -0.4, look: -0.5, headTilt: -4, armL: { a: 44, b: -36 }, armR: { a: 16, b: -24 }, expr: 'happy' });

  const babyGrip = 0.3 + 0.35 * easeInOut(clamp((t - 95) / 30));
  const hs = scr(head.x, head.y, cx, cy, s);
  const ws = scr(watchHand.x, watchHand.y - 60, cx, cy, s);

  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <HospitalRoom t={t + 400} veil={0.4} />
        <Hero look={EVELYN} pose={evPose} rimId="rimR" shadow={0.5} />
        <Hero look={MOM} pose={momPose} rimId="rimR" shadow={0.45} />
        <Baby x={BABY_POS.x} y={BABY_POS.y} s={0.55} grip={babyGrip} blink={1} look={0.4} />
        {/* the watch still in her right palm */}
        <g transform={`translate(${watchHand.x} ${watchHand.y - 4}) rotate(-12)`}>
          <PocketWatch x={0} y={0} s={0.4} t={t} open={0} hand="R" />
        </g>
      </g>
      {/* kinetic time readout beside the watch */}
      <Tag x={ws.x} y={ws.y - 90} t={t - 26} text="00:04.2" w={170} />
      {/* her two lines, screen-space bubbles tailed to her head */}
      <Bubble t={t} text="Bốn phẩy hai giây. Khá lắm." x={hs.x - 300} y={hs.y - 130} tx={hs.x - 40} ty={hs.y + 30} at={18} until={70} fs={38} maxW={560} />
      <Bubble t={t} text="Giờ đổi sang tay trái nào." x={hs.x - 320} y={hs.y - 150} tx={hs.x - 60} ty={hs.y + 20} at={74} until={len - 4} fs={38} maxW={600} />
    </g>
  );
};

// ---------- P1S8: "training session no.1 begins before you could even open your eyes" ----------
export const P1S8: React.FC<ShotProps> = ({ t, len }) => {
  // fast pull-back from S7's close-up, then a slow drift right across the room
  const cx = kf(t, [[0, EV_POS.x - 30], [30, 960], [len, 1020]]);
  const cy = kf(t, [[0, EV_POS.y - 170], [30, 560], [len, 545]]);
  const s = kf(t, [[0, 2.0], [30, 0.95], [len, 1.05]]);

  const evPose = poseAt(t, [
    { f: 0, p: idle(EV_POS.x, EV_POS.y, EV_POS.scale, { yaw: 0.5, look: 0.4, headTilt: 6, armR: { a: 42, b: -66 }, armL: { a: 56, b: -60 }, expr: 'smug' }) },
    // pockets the watch, stands tall like a coach
    { f: 34, p: { armR: { a: 18, b: -32 }, headTilt: 2 }, ease: easeOut },
    { f: 62, p: { armL: { a: 18, b: -26 }, headTilt: 0, look: 0.45 } },
    { f: len, p: { expr: 'smug' } },
  ]);
  const momPose = poseAt(t, [
    { f: 0, p: idle(MOM_POS.x, MOM_POS.y, MOM_POS.scale, { yaw: -0.4, look: -0.5, headTilt: -4, armL: { a: 30, b: -34 }, armR: { a: 16, b: -24 }, expr: 'happy' }) },
    { f: 84, p: { armL: { a: 74, b: -56 }, look: -0.7 } },
    { f: 112, p: { armL: { a: 78, b: -58 } } },
  ]);
  const momHand = hw(momPose, 'L');
  const phoneO = clamp((t - 78) / 8);

  // "chưa kịp mở mắt": one ultra-fast blink pulse at t124-127, then shut again
  const babyBlink = t >= 124 && t < 127 ? 0 : 1;

  // drifting z z z over the crib
  const zzz = [0, 1, 2].map((i) => {
    const ph = (t * 0.55 + i * 34) % 102;
    return { x: BABY_POS.x + 66 + i * 14, y: BABY_POS.y - 120 - ph * 1.35, o: Math.sin((ph / 102) * Math.PI), fs: 30 + ph * 0.28 };
  });

  return (
    <g>
      <g transform={camT(cx, cy, s)}>
        <HospitalRoom t={t + 480} veil={0.35} />
        <Hero look={EVELYN} pose={evPose} rimId="rimL" shadow={0.5} />
        <Hero look={MOM} pose={momPose} rimId="rimR" shadow={0.5} />
        <Baby x={BABY_POS.x} y={BABY_POS.y} s={0.62} grip={0.8} blink={babyBlink} look={0} />
        {/* mom's phone, back up for one more shot ~t90 */}
        {phoneO > 0 ? (
          <g transform={`translate(${momHand.x} ${momHand.y - 6}) rotate(-14)`} opacity={phoneO}>
            <rect x={-24} y={-42} width={48} height={82} rx={9} fill="#1E1C28" stroke={INK} strokeWidth={4} />
            <rect x={-18} y={-34} width={36} height={60} rx={4} fill="#CFE0F2" opacity={0.85} />
            <circle cx={0} cy={48} r={5} fill="#3A3444" />
          </g>
        ) : null}
        {zzz.map((z, i) => (
          <text key={i} x={z.x} y={z.y} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={z.fs} fill="#BFD6FF" opacity={z.o * 0.9} stroke="#1A1230" strokeWidth={3} paintOrder="stroke">
            z
          </text>
        ))}
      </g>
      <Tag x={960} y={170} t={t - 22} text="BUỔI TẬP SỐ 1" />
    </g>
  );
};
