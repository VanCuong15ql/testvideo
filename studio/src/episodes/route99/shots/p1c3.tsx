import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p1c3 — the shift handover (P1S21–P1S32, 83.4–126.5 s).
// Design: GasStore interior. Arthur (gaunt, khaki, cap-shadowed) stands customer-side at the
// counter, Caleb behind it. Depth: glass lot behind → Arthur mid → counter occluder → Caleb.
// Keyframe budget: Arthur's hurried gestures + keys/notebook push, Caleb's tired reactions,
// neon flicker through glass, door swing, dust; bubbles on his 4 lines.

const {INK, GasLot, easeInOut, 
  GasStore, LotThroughGlass, Snow, Glow, Dust, Foreground,
  CALEB, ARTHUR, Notebook, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, joints, toWorld, Hero, Say, Tag, Sparkle, FadeBlack,
} = K;

const ARTHUR_POS = { x: 1060, y: 862, s: 0.98 };

/** Arthur: hunched, eyes down, hands busy — pure function of t. */
const arthurPose = (t: number, extra: Partial<Pose> = {}): Pose => ({
  ...idle(ARTHUR_POS.x, ARTHUR_POS.y, ARTHUR_POS.s, {
    yaw: 0.5, look: -0.4, expr: 'worried', headTilt: 8,
    armL: { a: 30, b: -20 }, armR: { a: 34, b: -24 },
    ...extra,
  }),
  ...faceAt(t, [[0, 'worried']]),
});

const calebBehind = (t: number, extra: Partial<Pose> = {}): Pose => ({
  ...idle(1400, 726, 0.95, {
    yaw: -0.4, look: 0.5, expr: 'tired',
    armL: { a: 10, b: -8 }, armR: { a: 14, b: -12 },
    ...extra,
  }),
  ...faceAt(t, [[0, 'tired']]),
});

// ---------- P1S21: "Arthur, người quản lý…" (83.4–87.8 s) ----------
export const P1S21: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1120]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.3], [len, 1.5]]))}>
      <GasStore t={t + 190} id="gs21" dark={0.2} tubes={1} out={<LotThroughGlass t={t} neon={0.9} />} />
      <Hero look={ARTHUR} pose={arthurPose(t)} rimId="rimL" shadow={0} />
      <Hero look={CALEB} pose={calebBehind(t)} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <K.CounterProps t={t} />
      <Glow x={960} y={480} r={400} o={0.18} />
    </g>
  );
};

// ---------- P1S22: gaunt face, lost sleep (87.8–92.3 s) — closer on Arthur ----------
export const P1S22: React.FC<ShotProps> = ({ t, len }) => {
  const pose = arthurPose(t, { headTilt: 12, armL: { a: 40, b: -26 }, armR: { a: 44, b: -30 } });
  return (
    <g transform={camT(kf(t, [[0, 1100], [len, 1070]]), kf(t, [[0, 700], [len, 680]]), kf(t, [[0, 1.8], [len, 2.1]]))}>
      <GasStore t={t + 200} id="gs22" dark={0.25} tubes={1} out={<LotThroughGlass t={t} neon={0.8} />} />
      <Hero look={ARTHUR} pose={pose} rimId="rimL" shadow={0} />
      <K.CounterFace />
      {/* Caleb's shoulder, blurred foreground */}
      <g opacity={0.7}>
        <path d="M 1500 1080 Q 1540 780 1660 720 L 2000 700 L 2000 1080 Z" fill="#141126" />
      </g>
    </g>
  );
};

// ---------- P1S23: pulling on the heavy coat (92.3–95.2 s) ----------
export const P1S23: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: arthurPose(t, { armL: { a: 60, b: -30 }, armR: { a: 10, b: -8 }, headTilt: -6 }) },
    { f: len * 0.5, p: { armL: { a: 20, b: -14 }, armR: { a: 55, b: -32 }, headTilt: 10 } },
    { f: len, p: { armL: { a: 24, b: -16 }, armR: { a: 40, b: -26 } } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1120], [len, 1090]]), kf(t, [[0, 660], [len, 640]]), kf(t, [[0, 1.6], [len, 1.85]]))}>
      <GasStore t={t + 210} id="gs23" dark={0.25} tubes={1} out={<LotThroughGlass t={t} neon={0.85} />} />
      <Hero look={ARTHUR} pose={pose} rimId="rimL" shadow={0} />
      <K.CounterFace />
      <K.CounterProps t={t} />
    </g>
  );
};

// ---------- P1S24: he won't look at Caleb (95.2–97.6 s) ----------
export const P1S24: React.FC<ShotProps> = ({ t, len }) => {
  const pose = arthurPose(t, { look: -0.7, headTilt: 14, armL: { a: 44, b: -30 }, armR: { a: 48, b: -34 } });
  return (
    <g transform={camT(kf(t, [[0, 1080], [len, 1060]]), kf(t, [[0, 680], [len, 665]]), kf(t, [[0, 1.9], [len, 2.15]]))}>
      <GasStore t={t + 220} id="gs24" dark={0.3} tubes={1} out={<LotThroughGlass t={t} neon={0.8} />} />
      <Hero look={ARTHUR} pose={pose} rimId="rimL" shadow={0} />
      <K.CounterFace />
      {/* Caleb watching from behind the counter, soft */}
      <Hero look={CALEB} pose={calebBehind(t, { look: 0.7 })} rimId="rimR" shadow={0} />
    </g>
  );
};

// ---------- P1S25: keys + the worn ledger pushed across (97.6–102.5 s) ----------
export const P1S25: React.FC<ShotProps> = ({ t, len }) => {
  const push = kf(t, [[0, 1060], [len * 0.55, 1150], [len, 1170]]);
  const pose = poseAt(t, [
    { f: 0, p: arthurPose(t, { armR: { a: 20, b: -14 }, look: -0.5 }) },
    { f: len * 0.5, p: { armR: { a: 60, b: -20 }, armL: { a: 55, b: -24 }, look: -0.3 }, ease: easeOut },
    { f: len, p: { armR: { a: 62, b: -18 }, armL: { a: 58, b: -22 } } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1160], [len, 1180]]), kf(t, [[0, 660], [len, 640]]), kf(t, [[0, 1.5], [len, 1.8]]))}>
      <GasStore t={t + 230} id="gs25" dark={0.25} tubes={1} out={<LotThroughGlass t={t} neon={0.85} />} />
      <Hero look={ARTHUR} pose={pose} rimId="rimL" shadow={0} />
      <Hero look={CALEB} pose={calebBehind(t, { armR: { a: 20, b: -14 } })} rimId="rimR" shadow={0} />
      <K.CounterFace />
      {/* keys + notebook sliding onto the counter top */}
      <g transform={`translate(${push} 640)`} opacity={kf(t, [[0, 0], [8, 1]])}>
        <ellipse cx={0} cy={8} rx={90} ry={14} fill="#000" opacity={0.3} />
        {/* keyring */}
        <circle cx={-16} cy={-4} r={16} fill="none" stroke="#C9CDD6" strokeWidth={5} />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${8 + i * 18} ${i * 4}) rotate(${20 + i * 15})`}>
            <rect x={0} y={-4} width={34} height={9} rx={3} fill="#C9CDD6" stroke="#8A8E9A" strokeWidth={2.5} />
            <rect x={26} y={-2} width={8} height={14} rx={2} fill="#C9CDD6" stroke="#8A8E9A" strokeWidth={2.5} />
          </g>
        ))}
      </g>
      <Notebook x={1250} y={650} w={300} rot={-8} gloss={[0, 3]} t={t} />
    </g>
  );
};

// ---------- P1S26–S29: Arthur's warning — bubbles timed to cues ----------
const arthurDialogue = (t: number, len: number, bubble: { at: number; until: number; text: string; y?: number }) => {
  const [sx, sy] = K.scr(1160, 640, 1.6, ARTHUR_POS.x - 10, ARTHUR_POS.y - 250);
  return <Say x={sx} y={sy} tx={sx + 40} ty={sy + 130} text={bubble.text} at={bubble.at} until={bubble.until} t={t} maxW={560} fs={42} />;
};

export const P1S26: React.FC<ShotProps> = ({ t, len }) => {
  const pose = arthurPose(t, { armL: { a: 50, b: -26 }, armR: { a: 20, b: -12 }, look: -0.2 });
  return (
    <>
      <g transform={camT(1160, 640, 1.6)}>
        <GasStore t={t + 240} id="gs26" dark={0.25} tubes={1} out={<LotThroughGlass t={t} neon={0.85} />} />
        <Hero look={ARTHUR} pose={pose} rimId="rimL" shadow={0} />
        <K.CounterFace />
        <Notebook x={1250} y={650} w={300} rot={-8} gloss={[0, 3]} t={t} />
      </g>
      {arthurDialogue(t, len, { at: 0, until: len, text: 'Cứ làm theo đúng từng chữ trong sổ.' })}
    </>
  );
};

export const P1S27: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: arthurPose(t, { armL: { a: 20, b: -12 }, armR: { a: 56, b: -24 } }) },
    { f: len * 0.5, p: { armR: { a: 30, b: -16 }, headTilt: 12 } },
    { f: len, p: { armR: { a: 50, b: -22 } } },
  ]);
  return (
    <>
      <g transform={camT(1140, 660, 1.5)}>
        <GasStore t={t + 250} id="gs27" dark={0.3} tubes={1} out={<LotThroughGlass t={t} neon={0.8} />} />
        <Hero look={ARTHUR} pose={pose} rimId="rimL" shadow={0} />
        <K.CounterFace />
        <Notebook x={1250} y={650} w={300} rot={-8} gloss={[0, 3]} t={t} />
      </g>
      {arthurDialogue(t, len, { at: 0, until: len, text: 'Đừng sáng tạo. Đừng tò mò.' })}
    </>
  );
};

export const P1S28: React.FC<ShotProps> = ({ t, len }) => {
  const pose = arthurPose(t, { armL: { a: 18, b: -10 }, armR: { a: 22, b: -14 }, headTilt: 16, look: -0.6 });
  return (
    <>
      <g transform={camT(kf(t, [[0, 1120], [len, 1100]]), kf(t, [[0, 670], [len, 655]]), kf(t, [[0, 1.8], [len, 2.0]]))}>
        <GasStore t={t + 260} id="gs28" dark={0.35} tubes={0.8} out={<LotThroughGlass t={t} neon={0.75} />} />
        <Hero look={ARTHUR} pose={pose} rimId="rimL" shadow={0} />
        <K.CounterFace />
        <Notebook x={1250} y={650} w={300} rot={-8} gloss={[0, 3]} t={t} />
      </g>
      {(() => {
        const [sx, sy] = K.scr(1100, 655, 1.9, ARTHUR_POS.x, ARTHUR_POS.y - 250);
        return <Say x={sx} y={sy} tx={sx + 30} ty={sy + 120} text="Đừng làm anh hùng." at={0} until={len} t={t} maxW={420} fs={46} />;
      })()}
    </>
  );
};

export const P1S29: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: arthurPose(t, { armL: { a: 60, b: -30 }, armR: { a: 30, b: -18 }, look: -0.4, headTilt: 10 }) },
    { f: len * 0.5, p: { armL: { a: 30, b: -18 }, headTilt: 18, look: -0.7 } },
    { f: len, p: { armL: { a: 40, b: -22 }, look: -0.5 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1140], [len, 1110]]), kf(t, [[0, 650], [len, 635]]), kf(t, [[0, 1.7], [len, 1.95]]))}>
        <GasStore t={t + 270} id="gs29" dark={0.4} tubes={0.7} out={<LotThroughGlass t={t} neon={0.7} />} />
        <Hero look={ARTHUR} pose={pose} rimId="rimL" shadow={0} />
        <K.CounterFace />
        <Notebook x={1250} y={650} w={300} rot={-8} gloss={[0, 3]} t={t} />
      </g>
      {(() => {
        const [sx, sy] = K.scr(1110, 635, 1.9, ARTHUR_POS.x, ARTHUR_POS.y - 250);
        return <Say x={sx} y={sy} tx={sx + 30} ty={sy + 120} text="Và dù có nghe thấy bất cứ thứ gì ngoài kia… tuyệt đối đừng mở cửa sau nửa đêm." at={0} until={len} t={t} maxW={620} fs={38} />;
      })()}
    </>
  );
};

// ---------- P1S30: the glass door swings shut (114.4–116.5 s) ----------
export const P1S30: React.FC<ShotProps> = ({ t, len }) => {
  const swing = kf(t, [[0, 0], [len * 0.7, -70], [len, -78]]);
  return (
    <g transform={camT(1000, 600, 1.6)}>
      <GasStore t={t + 280} id="gs30" dark={0.3} tubes={1} out={<LotThroughGlass t={t} neon={0.8} />} />
      <Hero look={ARTHUR} pose={arthurPose(t, { yaw: -0.6, armL: { a: 20, b: -12 }, armR: { a: 24, b: -14 } })} rimId="rimL" shadow={0} />
      {/* the door panel swinging on its hinge */}
      <g transform={`translate(1240 480) rotate(${swing})`}>
        <rect x={-70} y={-180} width={140} height={360} fill="#8FB4D8" opacity={0.28} stroke={INK} strokeWidth={6} />
        <rect x={-54} y={-160} width={108} height={320} fill="#BFE0F0" opacity={0.18} />
      </g>
      {/* exit glow + cold air puff */}
      <polygon points="1180,310 1320,310 1380,660 1120,660" fill="#DCE8F4" opacity={0.08 * clamp(1 - t / 30)} />
      <Snow t={t * 2} n={40} o={0.4} wind={-60} x0={1100} y0={300} w={300} h={400} />
    </g>
  );
};

// ---------- P1S31: Arthur's rusty pickup vanishes into the snow (116.5–121.4 s) — exterior ----------
export const P1S31: React.FC<ShotProps> = ({ t, len }) => {
  const drive = kf(t, [[0, 0], [len * 0.6, 700], [len, 900]]);
  const fade = kf(t, [[0, 1], [len * 0.8, 1], [len, 0.4]]);
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 960]]), kf(t, [[0, 680], [len, 660]]), kf(t, [[0, 1.0], [len, 1.15]]))}>
      <GasLot t={t + 290} id="lot31" neon={0.7} />
      {/* old pickup silhouette driving off down Route 99 */}
      <g transform={`translate(${-200 + drive} 760) scale(0.55)`} opacity={fade}>
        <rect x={0} y={-60} width={220} height={60} rx={8} fill="#5A4A34" stroke={INK} strokeWidth={4} />
        <rect x={-30} y={-110} width={120} height={56} rx={8} fill="#6E5A40" stroke={INK} strokeWidth={4} />
        <rect x={-22} y={-102} width={60} height={30} rx={4} fill="#8FB4D8" opacity={0.5} />
        <rect x={150} y={-96} width={70} height={14} fill="#FFE9B0" opacity={0.9} />
        {[30, 130].map((wx) => (
          <circle key={wx} cx={wx} cy={6} r={20} fill="#141018" stroke="#3A3448" strokeWidth={4} />
        ))}
        <polygon points="220,-90 700,-130 700,-50 220,-70" fill="#FFE9B0" opacity={0.08} style={{ mixBlendMode: 'screen' }} />
      </g>
      <Snow t={t} n={130} o={0.9} wind={48} />
    </g>
  );
};

// ---------- P1S32: Caleb alone in the neon red (121.4–126.5 s) ----------
export const P1S32: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(1400, 726, 1.0, { look: -0.4, expr: 'tired', armL: { a: 10, b: -8 }, armR: { a: 12, b: -10 } }) },
    { f: len * 0.6, p: { expr: 'neutral', look: -0.5, headTilt: 3 }, ease: easeInOut },
    { f: len, p: { armR: { a: 18, b: -12 } } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1250], [len, 1200]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 1.4], [len, 1.65]]))}>
      <GasStore t={t + 300} id="gs32" dark={0.3} tubes={1} out={<LotThroughGlass t={t} neon={0.8} />} />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <K.CounterProps t={t} />
      {/* red neon bleeding through the glass onto him */}
      <Glow x={1000} y={500} r={380} o={0.14} kind="red" />
      <rect x={480} y={310} width={840} height={350} fill="#FF3B30" opacity={0.05} style={{ mixBlendMode: 'screen' }} />
    </g>
  );
};

export const p1c3Shots: ShotMap = {
  P1S21, P1S22, P1S23, P1S24, P1S25, P1S26, P1S27, P1S28, P1S29, P1S30, P1S31, P1S32,
};
