import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';
import {
  LuxeBedroom, LuxeMirror, Clock317, LUXE_DOOR, LUXE, stand,
  Hero, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, settle, rnd,
  poseAt, faceAt, travel, shake as camShake,
} from '../../../engine';

// Scene p1c2 — Phân cảnh 1.2: Căn phòng xa lạ (P1S32–P1S51).
// Set: LuxeBedroom (cream walls, silk curtains with one bright slit, big bed, nightstand with the 3:17 AM
// clock, door in the back wall, dresser, tall standing mirror).
// Blocking: June wakes in the bed (left); the door is centre-back; the mirror stands right.
// Keyframes: camera pushes/pans, the clock ticking, knocks on the door, June's eyes and pose, the mirror reveal.

const BED_SIT = { x: 530, y: 632, s: 0.88 };
const BY_BED = stand(LUXE, 0.36, 0.46);
const BY_DOOR = stand(LUXE, 0.52, 0.34);
const BY_MIRROR = stand(LUXE, 0.6, 0.46);
const CLOCK = { x: LUXE.P(0.425, 0.715, 0.1).x - 14, y: LUXE.P(0.425, 0.715, 0.1).y - 12 };

/** Knock pulse: three soft knocks every ~2.4s. */
const knockPulse = (t: number) => {
  const k = t % 72;
  if (k < 8) return Math.sin((k / 8) * Math.PI);
  if (k > 14 && k < 22) return Math.sin(((k - 14) / 8) * Math.PI);
  if (k > 28 && k < 36) return Math.sin(((k - 28) / 8) * Math.PI);
  return 0;
};

/** June's fingers gripping the mattress edge (macro). */
const GripHand: React.FC<{ x: number; y: number; squeeze: number }> = ({ x, y, squeeze }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -80 150 Q -60 60 -20 30 L 130 30 Q 170 70 160 160 Z" fill={K.JUNE.jacket} stroke={K.JUNE.line} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${-34 + i * 34} ${-6 + i * 3}) rotate(${-8 + i * 4 + squeeze * (i - 1.5) * 4})`}>
        <rect x={-15} y={-44} width={30} height={64 + squeeze * 6} rx={14} fill={K.JUNE.skin} stroke={K.JUNE.line} strokeWidth={5} />
        <ellipse cx={0} cy={-46 - squeeze * 3} rx={13} ry={12} fill={K.JUNE.skin} stroke={K.JUNE.line} strokeWidth={5} />
      </g>
    ))}
    <path d="M 96 36 Q 130 44 132 84" stroke={K.JUNE.skin} strokeWidth={26} fill="none" strokeLinecap="round" />
    <path d="M 96 36 Q 130 44 132 84" stroke={K.JUNE.line} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5} />
  </g>
);

// P1S32: "Phân cảnh 1.2 – Căn phòng xa lạ." — wide of the cold perfect bedroom, slow push
export const P1S32: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { ...K.idle(BED_SIT.x, BED_SIT.y, BED_SIT.s, { yaw: -0.15, tilt: 56, blink: 1, armL: { a: 20, b: -18 }, armR: { a: 24, b: -20 } }), life: 0 } },
    { f: len * 0.6, p: { tilt: 58 }, ease: easeOut },
    { f: len, p: { tilt: 55 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 950]]), kf(t, [[0, 556], [len, 545]]), kf(t, [[0, 1.0], [len, 1.07]]))}>
      <LuxeBedroom t={t + 10} veil={0.58} />
      <Hero look={K.JUNE} pose={pose} rimId="rimR" shadow={0.35} />
    </g>
  );
};

// P1S33: "Setting. Một phòng ngủ sang trọng với tường màu kem, rèm" — pan from the bed to the curtained window
export const P1S33: React.FC<ShotProps> = ({ t, len }) => {
  const pose = K.idle(BED_SIT.x, BED_SIT.y, BED_SIT.s, { yaw: -0.15, tilt: 56, blink: 1, armL: { a: 20, b: -18 }, armR: { a: 24, b: -20 }, life: 0 });
  return (
    <g transform={camT(kf(t, [[0, 810], [len * 0.6, 960], [len, 1105]]), kf(t, [[0, 555], [len, 560]]), kf(t, [[0, 1.2], [len, 1.2]]))}>
      <LuxeBedroom t={t + 40} veil={0.56} />
      <Hero look={K.JUNE} pose={pose} rimId="rimR" shadow={0.35} />
    </g>
  );
};

// P1S34: "lụa, giường lớn và đồ nội thất đắt tiền." — pan across bed, nightstand, dresser; mirror glides past
export const P1S34: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 790], [len, 1175]]), kf(t, [[0, 600], [len, 575]]), kf(t, [[0, 1.35], [len, 1.35]]))}>
    <LuxeBedroom t={t + 70} veil={0.55} />
  </g>
);

// P1S35: "Mọi thứ được sắp xếp hoàn hảo, nhưng lạnh lẽo." — wide, cold blue veil, slow drift
export const P1S35: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 975], [len, 960]]), kf(t, [[0, 548], [len, 560]]), kf(t, [[0, 1.06], [len, 1.0]]))}>
    <LuxeBedroom t={t + 100} veil={0.62} lamp={0.55} />
  </g>
);

// P1S36: "Ánh sáng ban đêm chỉ lọt qua khe rèm." — the thin bright slit between the curtains, push in
export const P1S36: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1218], [len, 1218]]), kf(t, [[0, 525], [len, 510]]), kf(t, [[0, 2.0], [len, 2.3]]))}>
    <LuxeBedroom t={t + 130} veil={0.6} lamp={0.6} />
  </g>
);

// P1S37: "Một chiếc đồng hồ điện tử hiện 3 giờ 17 phút AM." — close on the 3:17 AM clock
export const P1S37: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 905], [len, 888]]), kf(t, [[0, 634], [len, 626]]), kf(t, [[0, 2.75], [len, 3.05]]))}>
    <LuxeBedroom t={t + 160} veil={0.52} lamp={0.7} />
    {/* ticking ring pulse */}
    {[0, 1].map((i) => {
      const k = (t * 0.04 + i * 0.5) % 1;
      return <circle key={i} cx={CLOCK.x + 10} cy={CLOCK.y + 6} r={60 + k * 46} fill="none" stroke="#F2A65A" strokeWidth={2.5} opacity={(1 - k) * 0.35} />;
    })}
  </g>
);

// P1S38: "SFX BGM" — clock insert, dust, slow push
export const P1S38: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 900], [len, 878]]), kf(t, [[0, 630], [len, 634]]), kf(t, [[0, 2.9], [len, 3.0]]))}>
    <LuxeBedroom t={t + 190} veil={0.52} lamp={0.7} />
    {[0, 1, 2].map((i) => {
      const k = (t * 0.05 + i * 0.33) % 1;
      return <circle key={i} cx={CLOCK.x + 10} cy={CLOCK.y + 6} r={54 + k * 54} fill="none" stroke="#F2A65A" strokeWidth={2.4} opacity={(1 - k) * 0.3} />;
    })}
  </g>
);

// P1S39: "SFX Tiếng đồng hồ tích tắc" — slide from the clock down to the bed edge
export const P1S39: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 900], [len, 610]]), kf(t, [[0, 634], [len, 660]]), kf(t, [[0, 2.2], [len, 2.2]]))}>
    <LuxeBedroom t={t + 220} veil={0.55} lamp={0.65} />
  </g>
);

// P1S40: "SFX Tiếng trẻ con gọi điện tử. SFX BGM" — the door; Willa whispers through it
export const P1S40: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 1010], [len, 990]]), kf(t, [[0, 570], [len, 555]]), kf(t, [[0, 1.9], [len, 2.05]]))}>
      <LuxeBedroom t={t + 250} veil={0.56} lamp={0.65} knock={knockPulse(t + 20)} />
    </g>
    <K.Bubble
      t={t}
      text="Mommy... Con xin lỗi. Con sẽ không khóc nữa."
      x={560}
      y={215}
      tx={905}
      ty={405}
      at={10}
      until={len + 2}
      fs={38}
      maxW={480}
    />
  </>
);

// P1S41: "SFX Tiếng đồng hồ tích tắc SFX Tiếng đồng hồ tích tắc" — June's hand gripping the bed edge
export const P1S41: React.FC<ShotProps> = ({ t, len }) => {
  const squeeze = easeOut(clamp((t - 40) / 30));
  return (
    <g transform={camT(kf(t, [[0, 560], [len, 545]]), kf(t, [[0, 690], [len, 680]]), kf(t, [[0, 2.15], [len, 2.3]]))}>
      <LuxeBedroom t={t + 280} veil={0.56} lamp={0.65} />
      <GripHand x={512} y={628} squeeze={squeeze} />
    </g>
  );
};

// P1S42: "SFX Tiếng đồng hồ tích tắc" — June in bed, eyes snap open
export const P1S42: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(
    t,
    [
      { f: 0, p: { ...K.idle(BED_SIT.x, BED_SIT.y, BED_SIT.s, { yaw: -0.12, tilt: 58, blink: 1, look: 0, armL: { a: 20, b: -18 }, armR: { a: 24, b: -20 } }), life: 0 } },
      { f: 34, p: { blink: 1, tilt: 58 } },
      { f: 44, p: { blink: 0, look: -0.3, headTilt: -4 }, ease: easeOut },
      { f: len, p: { look: -0.1, headTilt: 2 } },
    ],
    K.idle(BED_SIT.x, BED_SIT.y, BED_SIT.s),
  );
  return (
    <g transform={camT(kf(t, [[0, 570], [len, 560]]), kf(t, [[0, 560], [len, 552]]), kf(t, [[0, 1.72], [len, 1.88]]))}>
      <LuxeBedroom t={t + 310} veil={0.56} lamp={0.65} />
      <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'tired'], [42, 'worried']]) }} rimId="rimL" shadow={0.3} />
    </g>
  );
};

// P1S43: "SFX Tiếng đồng hồ tích tắc SFX Tiếng đồng hồ tích tắc SFX Tiếng đồng" — the mirror shows Vivian's face
export const P1S43: React.FC<ShotProps> = ({ t, len }) => {
  const rev = easeOut(clamp((t - 6) / 40));
  return (
    <g transform={camT(kf(t, [[0, 1258], [len, 1258]]), kf(t, [[0, 660], [len, 632]]), kf(t, [[0, 1.8], [len, 2.0]]))}>
      <LuxeBedroom t={t + 340} veil={0.54} lamp={0.6} reflect={rev * (0.72 + Math.sin(t * 0.12) * 0.08)} />
      {/* a faint cold shimmer around the mirror frame */}
      <circle cx={1259} cy={600} r={280} fill="none" stroke="#A9C6FF" strokeWidth={3} opacity={0.2 * rev} />
    </g>
  );
};

// P1S44: "hồ tích tắc SFX Tiếng đồng hồ tích tắc SFX Tiếng đồng hồ tích tắc SFX Tiếng đồng hồ tích tắc SFX" — June's eyes wide
export const P1S44: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(
    t,
    [
      { f: 0, p: { ...K.idle(BED_SIT.x, BED_SIT.y - 10, BED_SIT.s, { yaw: -0.05, tilt: 42, look: -0.2, armL: { a: 24, b: -20 }, armR: { a: 26, b: -22 } }) } },
      { f: len * 0.5, p: { tilt: 36, headTilt: -3, look: -0.35 }, ease: easeOut },
      { f: len, p: { tilt: 38 } },
    ],
    K.idle(BED_SIT.x, BED_SIT.y - 10, BED_SIT.s),
  );
  return (
    <g transform={camT(kf(t, [[0, 566], [len, 556]]), kf(t, [[0, 528], [len, 520]]), kf(t, [[0, 2.25], [len, 2.5]]))}>
      <LuxeBedroom t={t + 370} veil={0.56} lamp={0.65} />
      <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'shock']]) }} rimId="rimL" shadow={0.3} />
      {/* tiny dread pulse at the temple */}
      {[0, 1].map((i) => {
        const k = (t * 0.05 + i * 0.5) % 1;
        return <circle key={i} cx={BED_SIT.x} cy={430} r={40 + k * 60} fill="none" stroke="#A9C6FF" strokeWidth={2} opacity={(1 - k) * 0.3} />;
      })}
    </g>
  );
};

// P1S45: "Tiếng đồng hồ tích tắc SFX Tiếng đồng hồ tích tắc SFX Tiếng đồng" — the door trembling under soft knocks
export const P1S45: React.FC<ShotProps> = ({ t, len }) => {
  const kp = knockPulse(t + 10);
  const jit = kp * Math.sin(t * 2.4) * 2.4;
  return (
    <g transform={camT(kf(t, [[0, 985], [len, 1012]]) + jit, kf(t, [[0, 580], [len, 560]]), kf(t, [[0, 1.85], [len, 2.05]]))}>
      <LuxeBedroom t={t + 400} veil={0.58} lamp={0.6} knock={kp} />
    </g>
  );
};

// P1S46: "hồ tích tắc June ngồi" — June sits bolt upright in bed
export const P1S46: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(
    t,
    [
      { f: 0, p: { ...K.idle(BED_SIT.x, BED_SIT.y + 24, BED_SIT.s, { yaw: -0.1, tilt: 52, blink: 1, armL: { a: 20, b: -18 }, armR: { a: 24, b: -20 } }), life: 0 } },
      { f: 6, p: { tilt: 44, y: BED_SIT.y + 10, armL: { a: 34, b: -48 } }, ease: easeIn },
      { f: 16, p: { tilt: -4, y: BED_SIT.y - 16, blink: 0, yaw: 0.2, look: 0.5, armL: { a: 30, b: -40 }, armR: { a: 36, b: -44 }, headTilt: 2 }, ease: backOut },
      { f: 30, p: { tilt: 2, y: BED_SIT.y - 8 }, ease: easeInOut },
      { f: len, p: { tilt: 0, yaw: 0.28, look: 0.55 } },
    ],
    K.idle(BED_SIT.x, BED_SIT.y, BED_SIT.s),
  );
  return (
    <g transform={camT(kf(t, [[0, 610], [len, 650]]), kf(t, [[0, 565], [len, 550]]), kf(t, [[0, 1.55], [len, 1.68]]))}>
      <LuxeBedroom t={t + 430} veil={0.56} lamp={0.68} knock={knockPulse(t + 30) * 0.5} />
      <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'tired'], [14, 'shock'], [len * 0.7, 'worried']]) }} rimId="rimL" shadow={0.35} />
    </g>
  );
};

// P1S47: "bật dậy June Ai đấy?" — June in bed, calling out; "Ai đấy?"
export const P1S47: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(
    t,
    [
      { f: 0, p: { ...K.idle(BED_SIT.x, BED_SIT.y - 8, BED_SIT.s, { yaw: 0.35, look: 0.55, tilt: 2, armL: { a: 28, b: -38 }, armR: { a: 34, b: -42 } }) } },
      { f: 44, p: { yaw: 0.45, look: 0.65, headTilt: 4 }, ease: easeOut },
      { f: len, p: { headTilt: 2, armR: { a: 30, b: -36 } } },
    ],
    K.idle(BED_SIT.x, BED_SIT.y - 8, BED_SIT.s),
  );
  return (
    <>
      <g transform={camT(kf(t, [[0, 620], [len, 630]]), kf(t, [[0, 555], [len, 548]]), kf(t, [[0, 1.75], [len, 1.85]]))}>
        <LuxeBedroom t={t + 460} veil={0.56} lamp={0.68} />
        <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [30, 'shock']]) }} rimId="rimL" shadow={0.35} />
      </g>
      <K.Bubble t={t} text="Ai đấy?" x={930} y={190} tx={700} ty={420} at={40} until={len + 2} fs={44} maxW={320} />
    </>
  );
};

// P1S48: "Willa Con là Willa June bước xuống giường" — Willa answers; June climbs out of bed
export const P1S48: React.FC<ShotProps> = ({ t, len }) => {
  const walk = travel(t, 560, 700, { f0: 70, f1: 124, ground: 800, scale: 0.86, facing: 1, extra: { yaw: 0.45, look: 0.5, armL: { a: 24, b: -20 }, armR: { a: 28, b: -22 }, expr: 'worried' } });
  const pose = t < 70 ? poseAt(t, [
    { f: 0, p: { ...K.idle(BED_SIT.x, BED_SIT.y - 8, BED_SIT.s, { yaw: 0.4, look: 0.55, armL: { a: 28, b: -38 }, armR: { a: 34, b: -42 } }) } },
    { f: 60, p: { tilt: 16, yaw: 0.3, armL: { a: 40, b: -50 }, armR: { a: 44, b: -52 } }, ease: easeIn },
  ], K.idle(BED_SIT.x, BED_SIT.y - 8, BED_SIT.s)) : walk;
  return (
    <>
      <g transform={camT(kf(t, [[0, 700], [len, 760]]), kf(t, [[0, 560], [len, 575]]), kf(t, [[0, 1.52], [len, 1.46]]))}>
        <LuxeBedroom t={t + 490} veil={0.56} lamp={0.68} />
        <Hero look={K.JUNE} pose={pose} rimId="rimL" shadow={0.35} />
      </g>
      <K.Bubble t={t} text="Con là Willa." x={470} y={200} tx={860} ty={430} at={14} until={78} fs={44} maxW={360} />
    </>
  );
};

// P1S49: "Chạm vào khuôn mặt mình trong gương June Đây là đâu?" — June touches her face in the mirror
export const P1S49: React.FC<ShotProps> = ({ t, len }) => {
  const reach = easeOut(clamp((t - 20) / 34));
  const pose = poseAt(
    t,
    [
      { f: 0, p: { ...K.idle(BY_MIRROR.x - 210, BY_MIRROR.y, BY_MIRROR.scale, { yaw: 0.72, look: 0.8, armR: { a: 14, b: -10 } }) } },
      { f: 20, p: { yaw: 0.8, look: 0.85 }, ease: easeOut },
      { f: 56, p: { armR: { a: 96, b: 24 }, handR: 'open', headTilt: 4 }, ease: easeOut },
      { f: len, p: { armR: { a: 100, b: 30 }, headTilt: 2 } },
    ],
    K.idle(BY_MIRROR.x - 210, BY_MIRROR.y, BY_MIRROR.scale),
  );
  return (
    <>
      <g transform={camT(kf(t, [[0, 1150], [len, 1180]]), kf(t, [[0, 610], [len, 595]]), kf(t, [[0, 1.55], [len, 1.68]]))}>
        <LuxeBedroom t={t + 520} veil={0.55} lamp={0.68} reflect={0.62} />
        <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [len * 0.66, 'shock']]) }} rimId="rimR" shadow={0.35} />
      </g>
      <K.Bubble t={t} text="Đây là đâu?" x={470} y={190} tx={690} ty={430} at={100} until={len + 2} fs={44} maxW={360} />
    </>
  );
};

// P1S50: "Một tiếng gõ cửa nữa vang lên Willa Con có thể vào không?" — soft knock on the door, Willa asks
export const P1S50: React.FC<ShotProps> = ({ t, len }) => {
  const kp = knockPulse(t + 4);
  const jit = kp * Math.sin(t * 2.4) * 2.2;
  return (
    <>
      <g transform={camT(kf(t, [[0, 1020], [len, 990]]) + jit, kf(t, [[0, 575], [len, 555]]), kf(t, [[0, 1.9], [len, 2.05]]))}>
        <LuxeBedroom t={t + 550} veil={0.56} lamp={0.66} knock={kp} />
      </g>
      <K.Bubble t={t} text="Con có thể vào không?" x={560} y={205} tx={906} ty={410} at={89} until={len + 2} fs={40} maxW={440} />
    </>
  );
};

// P1S51: "Ngoài này lạnh quá June tiến về phía cửa" — Willa's line carries over; June walks to the door
export const P1S51: React.FC<ShotProps> = ({ t, len }) => {
  const pose = travel(t, 760, 965, { f0: 30, f1: 96, ground: 880, scale: 0.9, facing: 1, extra: { yaw: 0.5, look: 0.5, armL: { a: 24, b: -20 }, armR: { a: 28, b: -22 }, expr: 'worried' } });
  return (
    <>
      <g transform={camT(kf(t, [[0, 900], [len, 940]]), kf(t, [[0, 570], [len, 560]]), kf(t, [[0, 1.38], [len, 1.45]]))}>
        <LuxeBedroom t={t + 580} veil={0.56} lamp={0.66} />
        <Hero look={K.JUNE} pose={pose} rimId="rimR" shadow={0.35} />
      </g>
      <K.Bubble t={t} text="Ngoài này lạnh quá." x={470} y={200} tx={890} ty={420} at={-20} until={46} fs={42} maxW={380} />
    </>
  );
};
