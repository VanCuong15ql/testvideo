import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p1c2 — Căn phòng xa lạ & Đứa trẻ trên hành lang: June tỉnh dậy trong phòng Vivian,
// gặp Willa ở hành lang. P1S14–P1S30. Sets: Bedroom (Vivian's), Hallway.

const { JUNE, VIVIAN, WILLA, TitleCard, Tag, Glow, camT, kf, clamp, lerp, easeOut, backOut, settle, poseAt, faceAt, walkPose, easeIn, shake, idle, Bedroom, BEDROOM, bedTop, bedSit, BedDuvet, LAMP, WINDOW, Say, LightVeil, Dust, Foreground, travel } = K;

// ---------- bedroom blocking ----------
const BD_JUNE = { x: 900, y: 780, s: 0.95 };
const BD_DOOR = { x: 1400, y: 760 };

// ---------- hallway blocking ----------
const HL_JUNE = { x: 700, y: 820, s: 1.0 };
const HL_WILLA = { x: 500, y: 860, s: 0.7 };

// P1S14: "Khi mở mắt lần nữa, cô nghe thấy tiếng một đứa trẻ thì thầm ở bên ngoài" — June wakes up in strange bedroom
export const P1S14: React.FC<ShotProps> = ({ t, len }) => {
  const wake = easeOut(clamp(t / (len * 0.4)));
  const pose = poseAt(t, [
    { f: 0, p: idle(BD_JUNE.x, BD_JUNE.y, BD_JUNE.s, { yaw: 0.4, look: 0.4, headTilt: 20 }) },
    { f: len * 0.4, p: { headTilt: 8, look: 0.6 } },
    { f: len, p: { headTilt: 4, look: 0.8 } },
  ]);
  return (
    <g transform={camT(960, 580, kf(t, [[0, 1.2], [len, 1.4]]))}>
      <Bedroom t={t + 60} lamp={0.6} />
      <K.Hero look={VIVIAN} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [len * 0.4, 'worried']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// P1S15: "Mommy, con xin lỗi, con sẽ không khóc nữa" — close on Willa's voice through door
export const P1S15: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(1300, 620, kf(t, [[0, 1.8], [len, 2.0]]))}>
      <Bedroom t={t + 120} lamp={0.4} />
      {/* Door */}
      <rect x={1380} y={380} width={26} height={470} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
      <rect x={1520} y={380} width={26} height={470} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
      <rect x={1380} y={380} width={166} height={26} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
      {/* Speech bubble */}
      <Say x={1650} y={500} tx={1700} ty={480} text="Mommy... con xin lỗi." at={2} until={len} t={t} />
    </g>
  );
};

// P1S16: "June tưởng mình đang mơ" — close on June's confused face
export const P1S16: React.FC<ShotProps> = ({ t, len }) => {
  const pose = idle(BD_JUNE.x, BD_JUNE.y, BD_JUNE.s, { yaw: 0.2, look: 0.4, headTilt: 8 });
  return (
    <g transform={camT(960, 540, kf(t, [[0, 2.5], [len, 2.8]]))}>
      <Bedroom t={t + 140} lamp={0.5} />
      <K.Hero look={VIVIAN} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Tag x={1400} y={200} t={t + 10} text="MƠ?" w={120} />
    </g>
  );
};

// P1S17: "Cô ngồi bật dậy và phát hiện căn phòng xa lạ" — June sits up, looks around
export const P1S17: React.FC<ShotProps> = ({ t, len }) => {
  const sitUp = easeOut(clamp(t / (len * 0.5)));
  const pose = poseAt(t, [
    { f: 0, p: idle(BD_JUNE.x, BD_JUNE.y, BD_JUNE.s, { yaw: 0.5, look: 0.5, headTilt: 12 }) },
    { f: len * 0.5, p: { headTilt: 4, look: -0.3 } },
    { f: len, p: { headTilt: 2, look: -0.5 } },
  ]);
  return (
    <g transform={camT(960, 580, kf(t, [[0, 1.3], [len, 1.5]]))}>
      <Bedroom t={t + 160} lamp={0.5} />
      <K.Hero look={VIVIAN} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// P1S18: "những bức tường phủ giấy dán đắt tiền, và một chiếc gương lớn" — camera pans to mirror
export const P1S18: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(kf(t, [[0, 1200], [len, 1100]]), 540, kf(t, [[0, 1.0], [len, 1.2]]))}>
      <Bedroom t={t + 180} lamp={0.4} />
      {/* Large mirror */}
      <rect x={900} y={280} width={400} height={520} rx={10} fill="#C8B8A8" stroke={K.INK} strokeWidth={6} />
      <rect x={920} y={300} width={360} height={480} fill="#D8C8B8" />
    </g>
  );
};

// P1S19: "Người phụ nữ trong gương không phải cô" — close on mirror reflection
export const P1S19: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(1100, 540, kf(t, [[0, 2.5], [len, 3.0]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      {/* Mirror frame */}
      <rect x={700} y={240} width={800} height={600} rx={10} fill="#C8B8A8" stroke={K.INK} strokeWidth={6} />
      <rect x={720} y={260} width={760} height={560} fill="#D8C8B8" />
      {/* Vivian's reflection (silhouette) */}
      <circle cx={1100} cy={420} r={60} fill={VIVIAN.hair} />
      <path d="M 980 480 Q 1100 440 1220 480 L 1230 780 L 970 780 Z" fill={VIVIAN.jacket} />
    </g>
  );
};

// P1S20: "Đó là một gương mặt trẻ trung, xinh đẹp, với mái tóc vàng được chăm sóc hoàn hảo" — full face shot of Vivian
export const P1S20: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(1100, 540, kf(t, [[0, 3.5], [len, 4.0]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      {/* Vivian's face close-up */}
      <circle cx={1100} cy={480} r={120} fill={VIVIAN.skin} stroke={K.INK} strokeWidth={4} />
      {/* Hair */}
      <path d="M 950 420 Q 1100 300 1250 420 L 1250 500 Q 1100 450 950 500 Z" fill={VIVIAN.hair} stroke={K.INK} strokeWidth={3} />
      {/* Eyes */}
      <ellipse cx={1040} cy={480} rx={18} ry={12} fill="#FFFFFF" stroke={K.INK} strokeWidth={2} />
      <ellipse cx={1160} cy={480} rx={18} ry={12} fill="#FFFFFF" stroke={K.INK} strokeWidth={2} />
      <circle cx={1040} cy={480} r={6} fill={VIVIAN.hair} />
      <circle cx={1160} cy={480} r={6} fill={VIVIAN.hair} />
    </g>
  );
};

// P1S21: "Một cánh cửa nằm phía trước khẽ rung lên" — back to door, Willa knocking
export const P1S21: React.FC<ShotProps> = ({ t, len }) => {
  const knock = t > len * 0.3 ? Math.sin((t - len * 0.3) * 2) * 3 * (1 - (t - len * 0.3) / (len * 0.7)) : 0;
  return (
    <g transform={camT(1450, 620, kf(t, [[0, 1.4], [len, 1.6]]))}>
      <Bedroom t={t + 200} lamp={0.4} />
      {/* Door with knock animation */}
      <g transform={`translate(${knock} 0)`}>
        <rect x={1380} y={380} width={26} height={470} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
        <rect x={1520} y={380} width={26} height={470} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
        <rect x={1380} y={380} width={166} height={26} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
      </g>
    </g>
  );
};

// P1S22: "Mommy, con có thể vào không? Ngoài này lạnh quá" — Willa's voice again
export const P1S22: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(1450, 620, kf(t, [[0, 1.5], [len, 1.7]]))}>
      <Bedroom t={t + 220} lamp={0.4} />
      <rect x={1380} y={380} width={26} height={470} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
      <rect x={1520} y={380} width={26} height={470} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
      <rect x={1380} y={380} width={166} height={26} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
      <Say x={1650} y={500} tx={1700} ty={480} text="Con có thể vào không?" at={2} until={len} t={t} />
    </g>
  );
};

// P1S23: "June mở cửa" — June walks to door
export const P1S23: React.FC<ShotProps> = ({ t, len }) => {
  const walk = travel(t, BD_JUNE.x, BD_DOOR.x - 100, { f0: 0, f1: len * 0.8, ground: 780, scale: 0.95, facing: 1 });
  return (
    <g transform={camT(1200, 580, kf(t, [[0, 1.2], [len, 1.4]]))}>
      <Bedroom t={t + 240} lamp={0.4} />
      <K.Hero look={VIVIAN} pose={{ ...walk, ...faceAt(t, [[0, 'worried'], [len, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <rect x={1380} y={380} width={26} height={470} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
      <rect x={1520} y={380} width={26} height={470} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
      <rect x={1380} y={380} width={166} height={26} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
    </g>
  );
};

// P1S24: "mặc bộ đồ ngủ mỏng, và ôm một chiếc khăn bếp cũ" — Willa revealed in hallway
export const P1S24: React.FC<ShotProps> = ({ t, len }) => {
  const willaPose = idle(HL_WILLA.x, HL_WILLA.y, HL_WILLA.s, { yaw: 0.3, look: 0.3, armL: { a: 40, b: -30 } });
  return (
    <g transform={camT(600, 640, kf(t, [[0, 1.3], [len, 1.5]]))}>
      {/* Hallway background placeholder */}
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      {/* Floor */}
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={WILLA} pose={{ ...willaPose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      {/* Kitchen towel */}
      <rect x={HL_WILLA.x - 30} y={HL_WILLA.y - 60} width={50} height={70} rx={4} fill="#8A7A6A" stroke={K.INK} strokeWidth={3} />
    </g>
  );
};

// P1S25: "Bàn chân cô bé đỏ ứng vì lạnh" — close on Willa's feet
export const P1S25: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(500, 860, kf(t, [[0, 3.0], [len, 3.5]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      {/* Cold red feet */}
      <ellipse cx={480} cy={950} rx={25} ry={15} fill="#E89A8A" stroke={K.INK} strokeWidth={3} />
      <ellipse cx={530} cy={950} rx={25} ry={15} fill="#E89A8A" stroke={K.INK} strokeWidth={3} />
    </g>
  );
};

// P1S26: "Cô bé đỏ ứng vì lạnh. June quỳ xuống. Con tên gì?" — June kneels down
export const P1S26: React.FC<ShotProps> = ({ t, len }) => {
  const junePose = poseAt(t, [
    { f: 0, p: idle(HL_JUNE.x, HL_JUNE.y, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 0 }) },
    { f: len * 0.5, p: { tilt: 30, y: HL_JUNE.y + 60 } },
    { f: len, p: { tilt: 35, y: HL_JUNE.y + 60 } },
  ]);
  const willaPose = idle(HL_WILLA.x, HL_WILLA.y, HL_WILLA.s, { yaw: 0.3, look: 0.3 });
  return (
    <g transform={camT(600, 640, kf(t, [[0, 1.2], [len, 1.4]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...junePose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={WILLA} pose={{ ...willaPose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Say x={700} y={400} tx={650} ty={480} text="Con tên gì?" at={4} until={len} t={t} />
    </g>
  );
};

// P1S27: "Cô bé cúi đầu. Willa, mommy lại quên tên con rồi ạ" — Willa responds
export const P1S27: React.FC<ShotProps> = ({ t, len }) => {
  const willaPose = poseAt(t, [
    { f: 0, p: idle(HL_WILLA.x, HL_WILLA.y, HL_WILLA.s, { yaw: 0.3, look: 0.3, headTilt: 10 }) },
    { f: len, p: { headTilt: 12 } },
  ]);
  const junePose = idle(HL_JUNE.x, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 35 });
  return (
    <g transform={camT(550, 620, kf(t, [[0, 1.3], [len, 1.5]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...junePose, ...faceAt(t, [[0, 'worried'], [len, 'shock']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={WILLA} pose={{ ...willaPose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Say x={450} y={350} tx={500} ty={480} text="Willa..." at={2} until={len} t={t} />
    </g>
  );
};

// P1S28: "June cảm thấy tim mình thắt lại" — close on June's pained expression
export const P1S28: React.FC<ShotProps> = ({ t, len }) => {
  const pose = idle(HL_JUNE.x, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 35, headTilt: 8 });
  return (
    <g transform={camT(700, 580, kf(t, [[0, 2.0], [len, 2.3]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <K.Hero look={VIVIAN} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// P1S29: "bằng sự chấp nhận. Như thế việc bị mẹ quên tên đã trở thành một thói quen" — flashback style
export const P1S29: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.0], [len, 1.1]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      {/* Sepia overlay for flashback */}
      <rect x={0} y={0} width={1920} height={1080} fill="#C8A868" opacity={0.3} />
      {/* Vivian yelling at Willa (silhouette) */}
      <circle cx={700} cy={450} r={50} fill={VIVIAN.hair} />
      <path d="M 600 500 Q 700 460 800 500 L 810 700 L 590 700 Z" fill={VIVIAN.jacket} />
      <circle cx={1200} cy={600} r={35} fill={WILLA.hair} />
      <path d="M 1140 630 Q 1200 610 1260 630 L 1265 750 L 1135 750 Z" fill={WILLA.jacket} />
    </g>
  );
};

// P1S30: "June ôm lấy cô bé" — June reaches to hug Willa
export const P1S30: React.FC<ShotProps> = ({ t, len }) => {
  const reach = easeOut(clamp(t / (len * 0.5)));
  const junePose = poseAt(t, [
    { f: 0, p: idle(HL_JUNE.x, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 35, armL: { a: 20, b: -10 } }) },
    { f: len * 0.5, p: { armL: { a: 60, b: -40 } } },
    { f: len, p: { armL: { a: 65, b: -42 } } },
  ]);
  const willaPose = idle(HL_WILLA.x, HL_WILLA.y, HL_WILLA.s, { yaw: 0.3, look: 0.3 });
  return (
    <g transform={camT(600, 640, kf(t, [[0, 1.2], [len, 1.4]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...junePose, ...faceAt(t, [[0, 'worried'], [len, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={WILLA} pose={{ ...willaPose, ...faceAt(t, [[0, 'worried'], [len, 'shock']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

export const p1c2Shots: ShotMap = {
  P1S14, P1S15, P1S16, P1S17, P1S18, P1S19, P1S20, P1S21, P1S22, P1S23, P1S24, P1S25, P1S26, P1S27, P1S28, P1S29, P1S30,
};
