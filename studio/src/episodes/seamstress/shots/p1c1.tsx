import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p1c1 — Xưởng may lúc nửa đêm: June làm việc, ngã xỉu, tỉnh dậy ở phòng khác
// P1S1–P1S13. Sets: Workshop (custom set needed), then Bedroom (Vivian's room).

const { JUNE, VIVIAN, WILLA, SewingMachine, WeddingDress, Scissors, TitleCard, Tag, Glow, camT, kf, clamp, lerp, easeOut, backOut, settle, poseAt, faceAt, walkPose, easeIn, shake, idle, Bedroom, BEDROOM, bedTop, WINDOW, Say, LightVeil, Dust, Foreground } = K;

// ---------- workshop blocking ----------
const WS_JUNE = { x: 960, y: 780, s: 1.0 };
const WS_TABLE = { x: 960, y: 750 };

// P1S1: "Chương 1 / Người mẹ trong gương" — title card over the workshop
export const P1S1: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.0], [len, 1.05]]))}>
      {/* Workshop background placeholder - will need custom set */}
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      <rect x={0} y={0} width={1920} height={1080} fill="#0D0A14" opacity={1 - clamp(t / 14)} />
      <TitleCard t={t} lines={['CHƯƠNG 1', 'NGƯỜI MẸ TRONG GƯƠNG'] as [string, string]} y={150} size={88} />
    </g>
  );
};

// P1S2: "Đêm ấy, tuyết rơi dày trên thành phố" — wide shot of workshop, snow outside window
export const P1S2: React.FC<ShotProps> = ({ t, len }) => {
  const pose = idle(WS_JUNE.x, WS_JUNE.y, WS_JUNE.s, { yaw: 0.3, look: 0.3, armR: { a: 30, b: -20 } });
  return (
    <g transform={camT(960, 540, kf(t, [[0, 0.85], [len, 0.9]]))}>
      {/* Workshop background with window */}
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      {/* Window with snow */}
      <rect x={700} y={200} width={520} height={300} fill="#4A4A6A" stroke={K.INK} strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const sy = 250 + ((t * 0.5 + i * 40) % 400);
        return <circle key={i} cx={750 + i * 70} cy={sy} r={6} fill="#FFFFFF" opacity={0.8} />;
      })}
      <K.Hero look={JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <SewingMachine x={1200} y={750} s={0.8} t={t} />
      <WeddingDress x={700} y={720} s={0.7} />
    </g>
  );
};

// P1S3: "Trong một xưởng may nhỏ nằm ở cuối con phố" — close on June sewing
export const P1S3: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(WS_JUNE.x, WS_JUNE.y, WS_JUNE.s, { yaw: 0.2, look: 0.2, armR: { a: 40, b: -25 } }) },
    { f: len * 0.6, p: { armR: { a: 35, b: -20 } } },
    { f: len, p: { armR: { a: 40, b: -25 } } },
  ]);
  return (
    <g transform={camT(960, 600, kf(t, [[0, 1.8], [len, 2.0]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      <K.Hero look={JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <SewingMachine x={1100} y={750} s={1.2} t={t} />
    </g>
  );
};

// P1S4: "June Carter vẫn đang cầm cùi sửa chiếc váy cuối cùng của ngày" — medium shot, June at the sewing machine
export const P1S4: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(WS_JUNE.x, WS_JUNE.y, WS_JUNE.s, { yaw: -0.2, look: -0.2, armR: { a: 45, b: -30 } }) },
    { f: len * 0.5, p: { armR: { a: 50, b: -35 } } },
    { f: len, p: { armR: { a: 45, b: -30 } } },
  ]);
  return (
    <g transform={camT(960, 620, kf(t, [[0, 1.5], [len, 1.6]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      <K.Hero look={JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [len, 'tired']]) }} rimId="rimR" shadow={0.5} />
      <SewingMachine x={1150} y={720} s={1.0} t={t} />
      <WeddingDress x={750} y={680} s={0.6} />
    </g>
  );
};

// P1S5: "Cô đã làm việc liên tục gần 16 tiếng" — close on June's tired face
export const P1S5: React.FC<ShotProps> = ({ t, len }) => {
  const pose = idle(WS_JUNE.x, WS_JUNE.y, WS_JUNE.s, { yaw: 0, look: 0, headTilt: 4 });
  return (
    <g transform={camT(960, 540, kf(t, [[0, 3.0], [len, 3.2]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      <K.Hero look={JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'tired'], [len, 'tired']]) }} rimId="rimR" shadow={0.5} />
      <Tag x={1400} y={200} t={t + 10} text="16 TIẾNG!" w={160} />
    </g>
  );
};

// P1S6: "June từng nghĩ mình sẽ có một gia đình" — close on wedding photo
export const P1S6: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(900, 540, kf(t, [[0, 2.0], [len, 2.2]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      {/* Wedding photo frame */}
      <rect x={750} y={340} width={300} height={400} rx={8} fill="#8A7A6A" stroke={K.INK} strokeWidth={4} />
      <rect x={770} y={360} width={260} height={360} fill="#F0E8D8" />
      {/* Abstract wedding couple silhouette */}
      <path d="M 850 600 Q 900 550 950 600 L 950 680 L 850 680 Z" fill="#5A4A3A" />
      <circle cx={900} cy={540} r={30} fill="#5A4A3A" />
    </g>
  );
};

// P1S7: "Cô từng nghĩ sẽ có một căn nhà nhỏ" — close on house drawing
export const P1S7: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.8], [len, 2.0]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      {/* Small house drawing */}
      <rect x={800} y={500} width={320} height={280} fill="#D8C8B8" stroke={K.INK} strokeWidth={4} />
      <path d="M 780 500 L 960 380 L 1140 500 Z" fill="#8A6A5A" stroke={K.INK} strokeWidth={4} />
      <rect x={920} y={620} width={60} height={80} fill="#6A5A4A" stroke={K.INK} strokeWidth={3} />
      <rect x={860} y={540} width={60} height={60} fill="#A8C8E8" stroke={K.INK} strokeWidth={3} />
    </g>
  );
};

// P1S8: "và một đứa trẻ có thể gọi cô là mẹ" — close on orphanage photo
export const P1S8: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(920, 540, kf(t, [[0, 2.2], [len, 2.4]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      {/* Orphanage photo */}
      <rect x={700} y={320} width={440} height={440} rx={8} fill="#8A7A6A" stroke={K.INK} strokeWidth={4} />
      <rect x={720} y={340} width={400} height={400} fill="#E8D8C8" />
      {/* Small June silhouette */}
      <circle cx={920} cy={480} r={25} fill="#6A5A4A" />
      <path d="M 880 510 Q 920 490 960 510 L 970 650 L 870 650 Z" fill="#6A5A4A" />
    </g>
  );
};

// P1S9: "Nhưng tuổi thơ trong những gia đình chăm sóc thay thế đã dạy cô một điều khác" — back to June, reflective
export const P1S9: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(WS_JUNE.x, WS_JUNE.y, WS_JUNE.s, { yaw: 0.3, look: 0.3, headTilt: 6 }) },
    { f: len * 0.5, p: { headTilt: 4 } },
    { f: len, p: { headTilt: 6 } },
  ]);
  return (
    <g transform={camT(960, 600, kf(t, [[0, 1.6], [len, 1.8]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      <K.Hero look={JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [len, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <SewingMachine x={1150} y={720} s={1.0} t={t} />
    </g>
  );
};

// P1S10: "Có những người luôn phải học cách rời đi trước khi bị bỏ lại" — close on June's hands (needle pricks)
export const P1S10: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 700, kf(t, [[0, 3.5], [len, 4.0]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      {/* Hands with needle pricks */}
      <g transform="translate(960 750)">
        <ellipse cx={-40} cy={0} rx={35} ry={50} fill={JUNE.skin} stroke={K.INK} strokeWidth={4} />
        <ellipse cx={40} cy={0} rx={35} ry={50} fill={JUNE.skinShade} stroke={K.INK} strokeWidth={4} />
        {/* Prick marks */}
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={-40 + i * 12 - 15} cy={-20 + i * 8} r={2} fill="#8A3A3A" />
        ))}
      </g>
    </g>
  );
};

// P1S11: "Cần đầu bất ngờ ấp đến khi cô vừa hoàn thành đường chỉ cuối cùng" — June finishes, looks up
export const P1S11: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(WS_JUNE.x, WS_JUNE.y, WS_JUNE.s, { yaw: 0.2, look: 0.2, armR: { a: 45, b: -30 } }) },
    { f: len * 0.6, p: { look: 0.6, headTilt: -4 } },
    { f: len, p: { look: 0.8, headTilt: -6 } },
  ]);
  return (
    <g transform={camT(960, 620, kf(t, [[0, 1.5], [len, 1.7]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      <K.Hero look={JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [len * 0.6, 'shock']]) }} rimId="rimR" shadow={0.5} />
      <SewingMachine x={1150} y={720} s={1.0} t={t} />
      <WeddingDress x={750} y={680} s={0.6} />
    </g>
  );
};

// P1S12: "Chỉ kéo rơi xuống sàn, màn hình điện thoại sáng lên rồi tắt" — scissors fall, phone lights up
export const P1S12: React.FC<ShotProps> = ({ t, len }) => {
  const fall = easeIn(clamp(t / (len * 0.4)));
  const scY = lerp(650, 850, fall);
  const scRot = lerp(0, 45, fall);
  const phoneGlow = t > len * 0.5 ? 1 - clamp((t - len * 0.5) / (len * 0.5)) : 0;
  return (
    <g transform={camT(960, 600, kf(t, [[0, 1.6], [len, 1.8]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      <K.Hero look={JUNE} pose={idle(WS_JUNE.x, WS_JUNE.y, WS_JUNE.s, { yaw: 0.3, look: 0.3, armL: { a: 80, b: -60 } })} rimId="rimR" shadow={0.5} />
      <SewingMachine x={1150} y={720} s={1.0} t={t} />
      {/* Falling scissors */}
      <Scissors x={960} y={scY} s={0.8} rot={scRot} />
      {/* Phone on table */}
      <g transform="translate(1100 800)">
        <rect x={-25} y={-45} width={50} height={90} rx={8} fill="#2A2A3A" stroke={K.INK} strokeWidth={3} />
        <rect x={-22} y={-42} width={44} height={70} rx={4} fill="#3A3A4A" />
        {/* Screen glow */}
        <rect x={-20} y={-40} width={40} height={65} rx={3} fill="#FFFFFF" opacity={phoneGlow * 0.9} />
      </g>
    </g>
  );
};

// P1S13: "June ngã xuống cạnh bàn may" — June collapses, cut to black
export const P1S13: React.FC<ShotProps> = ({ t, len }) => {
  const collapse = easeIn(clamp(t / (len * 0.6)));
  const pose = poseAt(t, [
    { f: 0, p: idle(WS_JUNE.x, WS_JUNE.y, WS_JUNE.s, { yaw: 0.3, look: 0.3, tilt: collapse * 30, armL: { a: 60, b: -40 } }) },
    { f: len * 0.5, p: { tilt: 40, y: WS_JUNE.y + collapse * 100 } },
    { f: len, p: { tilt: 45, y: WS_JUNE.y + 80 } },
  ]);
  const fadeOut = 1 - clamp((t - len * 0.5) / (len * 0.5));
  return (
    <g transform={camT(960, 600, kf(t, [[0, 1.5], [len, 1.6]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      <K.Hero look={JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [len * 0.4, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <SewingMachine x={1150} y={720} s={1.0} t={t} />
      {/* Fade to black */}
      <rect x={0} y={0} width={1920} height={1080} fill="#0D0A14" opacity={1 - fadeOut} />
    </g>
  );
};

export const p1c1Shots: ShotMap = {
  P1S1, P1S2, P1S3, P1S4, P1S5, P1S6, P1S7, P1S8, P1S9, P1S10, P1S11, P1S12, P1S13,
};
