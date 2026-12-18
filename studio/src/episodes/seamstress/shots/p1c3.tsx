import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p1c3 — Owen xuất hiện và ký ức Vivian: Willa freezes, Owen appears,
// June gets Vivian's memories. P1S31–P1S52. Sets: Hallway, Bedroom.

const { JUNE, VIVIAN, WILLA, OWEN, TitleCard, Tag, Glow, camT, kf, clamp, lerp, easeOut, backOut, settle, poseAt, faceAt, walkPose, easeIn, shake, idle, Say, LightVeil, Dust, Foreground, travel } = K;

// ---------- blocking ----------
const HL_JUNE = { x: 700, y: 820, s: 1.0 };
const HL_WILLA = { x: 500, y: 860, s: 0.7 };
const HL_OWEN = { x: 1200, y: 780, s: 1.0 };

// P1S31: "Con xin lỗi, con sẽ không làm bẩn áo mẹ đâu" — Willa flinches
export const P1S31: React.FC<ShotProps> = ({ t, len }) => {
  const flinch = t < len * 0.3 ? Math.sin(t * 0.8) * 4 : 0;
  const willaPose = poseAt(t, [
    { f: 0, p: idle(HL_WILLA.x, HL_WILLA.y, HL_WILLA.s, { yaw: 0.3, look: 0.3, headTilt: 10 }) },
    { f: len * 0.3, p: { headTilt: 15, y: HL_WILLA.y + flinch } },
    { f: len, p: { headTilt: 12 } },
  ]);
  const junePose = idle(HL_JUNE.x, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 35, armL: { a: 65, b: -42 } });
  return (
    <g transform={camT(550, 620, kf(t, [[0, 1.3], [len, 1.5]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...junePose, ...faceAt(t, [[0, 'neutral'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={WILLA} pose={{ ...willaPose, ...faceAt(t, [[0, 'shock'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Say x={450} y={320} tx={500} ty={480} text="Con xin lỗi..." at={1} until={len} t={t} />
    </g>
  );
};

// P1S32: "June buông lỏng vòng tay, nhìn cô bé thật lâu" — June steps back
export const P1S32: React.FC<ShotProps> = ({ t, len }) => {
  const stepBack = easeOut(clamp(t / (len * 0.5)));
  const junePose = poseAt(t, [
    { f: 0, p: idle(HL_JUNE.x, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 35, armL: { a: 65, b: -42 } }) },
    { f: len * 0.5, p: { x: HL_JUNE.x - 40, armL: { a: 30, b: -20 }, tilt: 20 } },
    { f: len, p: { x: HL_JUNE.x - 40, armL: { a: 25, b: -15 }, tilt: 15 } },
  ]);
  const willaPose = idle(HL_WILLA.x, HL_WILLA.y, HL_WILLA.s, { yaw: 0.3, look: 0.3, headTilt: 12 });
  return (
    <g transform={camT(600, 640, kf(t, [[0, 1.2], [len, 1.4]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...junePose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={WILLA} pose={{ ...willaPose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// P1S33: "Con không có lỗi. Cần xin lỗi vì đột ôm" — June speaks
export const P1S33: React.FC<ShotProps> = ({ t, len }) => {
  const junePose = idle(HL_JUNE.x - 40, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 15 });
  const willaPose = idle(HL_WILLA.x, HL_WILLA.y, HL_WILLA.s, { yaw: 0.3, look: 0.3, headTilt: 12 });
  return (
    <g transform={camT(550, 620, kf(t, [[0, 1.3], [len, 1.5]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...junePose, ...faceAt(t, [[0, 'worried'], [len, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={WILLA} pose={{ ...willaPose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Say x={750} y={380} tx={700} ty={480} text="Con không có lỗi." at={2} until={len} t={t} />
    </g>
  );
};

// P1S34: "Ngay lúc đó, cánh cửa cuối hành lang bật mở" — Door opens, Owen appears
export const P1S34: React.FC<ShotProps> = ({ t, len }) => {
  const doorOpen = easeOut(clamp(t / (len * 0.4)));
  return (
    <g transform={camT(1100, 580, kf(t, [[0, 1.2], [len, 1.4]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      {/* Door opening */}
      <g transform={`rotate(${-90 * doorOpen} 1400 615)`}>
        <rect x={1380} y={380} width={26} height={470} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
        <rect x={1520} y={380} width={26} height={470} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
        <rect x={1380} y={380} width={166} height={26} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
      </g>
      {/* Owen silhouette in doorway */}
      {doorOpen > 0.5 ? (
        <K.Hero look={OWEN} pose={idle(1400, 780, 1.0, { yaw: -0.3, look: -0.3 })} rimId="rimR" shadow={0.5} />
      ) : null}
    </g>
  );
};

// P1S35: "Owen Hale xuất hiện, gương mặt đầy mệt mỏi" — Owen close-up
export const P1S35: React.FC<ShotProps> = ({ t, len }) => {
  const pose = idle(1400, 780, 1.0, { yaw: -0.3, look: -0.3, headTilt: 6 });
  return (
    <g transform={camT(1400, 580, kf(t, [[0, 1.8], [len, 2.0]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={OWEN} pose={{ ...pose, ...faceAt(t, [[0, 'tired'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// P1S36: "Anh nhìn thấy vợ đang ôm con gái và lập tức bước tới" — Owen approaches
export const P1S36: React.FC<ShotProps> = ({ t, len }) => {
  const owenWalk = travel(t, 1400, 1100, { f0: 0, f1: len * 0.8, ground: 780, scale: 1.0, facing: -1 });
  const junePose = idle(HL_JUNE.x - 40, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 15 });
  const willaPose = idle(HL_WILLA.x, HL_WILLA.y, HL_WILLA.s, { yaw: 0.3, look: 0.3, headTilt: 12 });
  return (
    <g transform={camT(800, 640, kf(t, [[0, 1.1], [len, 1.3]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...junePose, ...faceAt(t, [[0, 'worried'], [len, 'shock']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={WILLA} pose={{ ...willaPose, ...faceAt(t, [[0, 'worried'], [len, 'shock']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={OWEN} pose={{ ...owenWalk, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// P1S37: "Vivian, tránh xa con bé" — Owen speaks angrily
export const P1S37: React.FC<ShotProps> = ({ t, len }) => {
  const owenPose = idle(1100, 780, 1.0, { yaw: -0.3, look: -0.3, headTilt: 8 });
  const junePose = idle(HL_JUNE.x - 40, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 15 });
  const willaPose = idle(HL_WILLA.x, HL_WILLA.y, HL_WILLA.s, { yaw: 0.3, look: 0.3, headTilt: 12 });
  return (
    <g transform={camT(800, 640, kf(t, [[0, 1.2], [len, 1.4]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...junePose, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={WILLA} pose={{ ...willaPose, ...faceAt(t, [[0, 'shock'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={OWEN} pose={{ ...owenPose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Say x={1000} y={350} tx={1050} ty={480} text="Vivian! Tránh xa con bé!" at={2} until={len} t={t} />
    </g>
  );
};

// P1S38: "Trong đầu cô bỗng xuất hiện hàng loạt ký ức không thuộc về mình" — June gets Vivian's memories
export const P1S38: React.FC<ShotProps> = ({ t, len }) => {
  const pose = idle(HL_JUNE.x - 40, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 15, headTilt: 12 });
  return (
    <g transform={camT(700, 580, kf(t, [[0, 1.8], [len, 2.2]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) }} rimId="rimR" shadow={0.5} />
      {/* Memory flash effect */}
      <rect x={0} y={0} width={1920} height={1080} fill="#FFFFFF" opacity={0.3 * Math.sin(t * 0.5)} />
    </g>
  );
};

// P1S39: "Một người phụ nữ tên Vivian Hale. Một người chồng tên Owen" — flashback
export const P1S39: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.0], [len, 1.1]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      {/* Sepia overlay */}
      <rect x={0} y={0} width={1920} height={1080} fill="#C8A868" opacity={0.3} />
      {/* Vivian yelling */}
      <circle cx={700} cy={450} r={50} fill={VIVIAN.hair} />
      <path d="M 600 500 Q 700 460 800 500 L 810 700 L 590 700 Z" fill={VIVIAN.jacket} />
      {/* Owen watching */}
      <circle cx={1200} cy={480} r={55} fill={OWEN.hair} />
      <path d="M 1090 530 Q 1200 490 1310 530 L 1320 750 L 1080 750 Z" fill={OWEN.jacket} />
    </g>
  );
};

// P1S40: "Một cô con gái tên Willa. Những tiếng quát tháo, những bữa ăn lạnh lẽo" — more flashback
export const P1S40: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.0], [len, 1.1]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      <rect x={0} y={0} width={1920} height={1080} fill="#C8A868" opacity={0.3} />
      {/* Willa crying alone */}
      <circle cx={960} cy={600} r={35} fill={WILLA.hair} />
      <path d="M 890 630 Q 960 600 1030 630 L 1040 780 L 880 780 Z" fill={WILLA.jacket} />
      {/* Vivian in background, cold */}
      <circle cx={700} cy={400} r={45} fill={VIVIAN.hair} />
      <path d="M 620 440 Q 700 410 780 440 L 790 600 L 610 600 Z" fill={VIVIAN.jacket} />
    </g>
  );
};

// P1S41: "lần đóng cửa, những lời chê bai về ngoại hình của đứa trẻ" — flashback
export const P1S41: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.0], [len, 1.1]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      <rect x={0} y={0} width={1920} height={1080} fill="#C8A868" opacity={0.3} />
      {/* Vivian pointing at Willa */}
      <circle cx={700} cy={420} r={50} fill={VIVIAN.hair} />
      <path d="M 600 460 Q 700 420 800 460 L 810 660 L 590 660 Z" fill={VIVIAN.jacket} />
      {/* Pointing arm */}
      <line x1={780} y1={500} x2={920} y2={580} stroke={VIVIAN.skin} strokeWidth={20} strokeLinecap="round" />
      {/* Willa looking down */}
      <circle cx={960} cy={620} r={35} fill={WILLA.hair} />
      <path d="M 890 650 Q 960 620 1030 650 L 1040 800 L 880 800 Z" fill={WILLA.jacket} />
    </g>
  );
};

// P1S42: "Và một ký ức khiến cô lạnh sống lưng" — dark memory
export const P1S42: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.0], [len, 1.1]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#1A1414" />
      {/* Willa outside locked door */}
      <circle cx={960} cy={600} r={35} fill={WILLA.hair} />
      <path d="M 890 630 Q 960 600 1030 630 L 1040 780 L 880 780 Z" fill={WILLA.jacket} />
      {/* Locked door */}
      <rect x={1100} y={350} width={80} height={300} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
      <circle cx={1140} cy={500} r={8} fill="#2A1E18" />
    </g>
  );
};

// P1S43: "Willa đã từng đứng ngoài cửa phòng mẹ suốt một đêm" — same scene, darker
export const P1S43: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.0], [len, 1.1]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#1A1414" />
      <circle cx={960} cy={600} r={35} fill={WILLA.hair} />
      <path d="M 890 630 Q 960 600 1030 630 L 1040 780 L 880 780 Z" fill={WILLA.jacket} />
      <rect x={1100} y={350} width={80} height={300} fill="#3A2E28" stroke={K.INK} strokeWidth={4} />
      <circle cx={1140} cy={500} r={8} fill="#2A1E18" />
      {/* Tear drop */}
      <ellipse cx={980} cy={580} rx={4} ry={8} fill="#8A9AC8" opacity={0.8} />
    </g>
  );
};

// P1S44: "Khóc đến khản giọng. Vivian chỉ tăng âm lượng nhạc để không phải nghe" — Vivian with headphones
export const P1S44: React.FC<ShotProps> = ({ t, len }) => {
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.0], [len, 1.1]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      <rect x={0} y={0} width={1920} height={1080} fill="#C8A868" opacity={0.3} />
      {/* Vivian with headphones */}
      <circle cx={700} cy={420} r={50} fill={VIVIAN.hair} />
      <path d="M 600 460 Q 700 420 800 460 L 810 660 L 590 660 Z" fill={VIVIAN.jacket} />
      {/* Headphones */}
      <ellipse cx={660} cy={420} rx={15} ry={20} fill="#2A2A3A" stroke={K.INK} strokeWidth={3} />
      <ellipse cx={740} cy={420} rx={15} ry={20} fill="#2A2A3A" stroke={K.INK} strokeWidth={3} />
      <path d="M 660 400 Q 700 380 740 400" fill="none" stroke="#2A2A3A" strokeWidth={8} />
    </g>
  );
};

// P1S45: "June nhìn đứa trẻ trước mặt. Cô hiểu mình không chỉ đang sống trong một thân xác mới" — back to present
export const P1S45: React.FC<ShotProps> = ({ t, len }) => {
  const pose = idle(HL_JUNE.x - 40, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 15, headTilt: 8 });
  const willaPose = idle(HL_WILLA.x, HL_WILLA.y, HL_WILLA.s, { yaw: 0.3, look: 0.3, headTilt: 12 });
  return (
    <g transform={camT(600, 640, kf(t, [[0, 1.2], [len, 1.4]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={WILLA} pose={{ ...willaPose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// P1S46: "Cô đang sống trong cuộc đời của một người đã làm tổn thương một đứa trẻ" — realization
export const P1S46: React.FC<ShotProps> = ({ t, len }) => {
  const pose = idle(HL_JUNE.x - 40, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 15, headTilt: 10 });
  return (
    <g transform={camT(700, 580, kf(t, [[0, 1.8], [len, 2.0]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// P1S47: "Đến mức cô bé không còn biết cách sinh được yêu thương" — close on Willa
export const P1S47: React.FC<ShotProps> = ({ t, len }) => {
  const willaPose = idle(HL_WILLA.x, HL_WILLA.y, HL_WILLA.s, { yaw: 0.3, look: 0.3, headTilt: 12 });
  return (
    <g transform={camT(500, 640, kf(t, [[0, 1.8], [len, 2.0]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={WILLA} pose={{ ...willaPose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// P1S48: "Owen kéo Willa ra phía sau. Tôi đã nói với em rồi" — Owen pulls Willa back
export const P1S48: React.FC<ShotProps> = ({ t, len }) => {
  const pull = easeOut(clamp(t / (len * 0.5)));
  const owenPose = idle(1100, 780, 1.0, { yaw: -0.3, look: -0.3, armL: { a: 50, b: -30 } });
  const willaX = lerp(HL_WILLA.x, HL_WILLA.x + 80, pull);
  const willaPose = idle(willaX, HL_WILLA.y, HL_WILLA.s, { yaw: 0.3, look: 0.3, headTilt: 12 });
  const junePose = idle(HL_JUNE.x - 40, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 15 });
  return (
    <g transform={camT(850, 640, kf(t, [[0, 1.1], [len, 1.3]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...junePose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={WILLA} pose={{ ...willaPose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={OWEN} pose={{ ...owenPose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Say x={1050} y={350} tx={1100} ty={480} text="Tôi đã nói với em rồi." at={3} until={len} t={t} />
    </g>
  );
};

// P1S49: "Tôi sẽ không để chuyện này tiếp diễn. June không phản kháng" — Owen continues
export const P1S49: React.FC<ShotProps> = ({ t, len }) => {
  const owenPose = idle(1100, 780, 1.0, { yaw: -0.3, look: -0.3, headTilt: 6 });
  const willaPose = idle(HL_WILLA.x + 80, HL_WILLA.y, HL_WILLA.s, { yaw: 0.3, look: 0.3, headTilt: 12 });
  const junePose = idle(HL_JUNE.x - 40, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 15 });
  return (
    <g transform={camT(850, 640, kf(t, [[0, 1.2], [len, 1.4]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...junePose, ...faceAt(t, [[0, 'worried'], [len, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={WILLA} pose={{ ...willaPose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={OWEN} pose={{ ...owenPose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Say x={1050} y={350} tx={1100} ty={480} text="Tôi sẽ không để chuyện này tiếp diễn." at={4} until={len} t={t} />
    </g>
  );
};

// P1S50: "Cô chỉ nhẹ nhàng nói. Anh nói đúng. Con bé không đáng phải chịu thêm chuyện gì nữa" — June responds
export const P1S50: React.FC<ShotProps> = ({ t, len }) => {
  const junePose = idle(HL_JUNE.x - 40, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 15, headTilt: 4 });
  const owenPose = idle(1100, 780, 1.0, { yaw: -0.3, look: -0.3, headTilt: 6 });
  const willaPose = idle(HL_WILLA.x + 80, HL_WILLA.y, HL_WILLA.s, { yaw: 0.3, look: 0.3, headTilt: 12 });
  return (
    <g transform={camT(750, 640, kf(t, [[0, 1.2], [len, 1.4]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...junePose, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={WILLA} pose={{ ...willaPose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <K.Hero look={OWEN} pose={{ ...owenPose, ...faceAt(t, [[0, 'worried'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
      <Say x={850} y={380} tx={800} ty={480} text="Anh nói đúng." at={2} until={len} t={t} />
    </g>
  );
};

// P1S51: "Owen đứng im. Anh không biết nên phản ứng thế nào" — Owen surprised
export const P1S51: React.FC<ShotProps> = ({ t, len }) => {
  const owenPose = idle(1100, 780, 1.0, { yaw: -0.3, look: -0.3, headTilt: 6 });
  return (
    <g transform={camT(1100, 580, kf(t, [[0, 1.8], [len, 2.0]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={OWEN} pose={{ ...owenPose, ...faceAt(t, [[0, 'worried'], [len * 0.5, 'shock'], [len, 'worried']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

// P1S52: "Người phụ nữ trước mặt anh chưa từng nhận sai" — close on June
export const P1S52: React.FC<ShotProps> = ({ t, len }) => {
  const junePose = idle(HL_JUNE.x - 40, HL_JUNE.y + 60, HL_JUNE.s, { yaw: 0.4, look: 0.4, tilt: 15, headTilt: 4 });
  return (
    <g transform={camT(700, 580, kf(t, [[0, 2.0], [len, 2.3]]))}>
      <rect x={0} y={0} width={1920} height={1080} fill="#3A2E28" />
      <rect x={0} y={800} width={1920} height={280} fill="#5A4A3A" />
      <K.Hero look={VIVIAN} pose={{ ...junePose, ...faceAt(t, [[0, 'neutral'], [len, 'neutral']]) }} rimId="rimR" shadow={0.5} />
    </g>
  );
};

export const p1c3Shots: ShotMap = {
  P1S31, P1S32, P1S33, P1S34, P1S35, P1S36, P1S37, P1S38, P1S39, P1S40, P1S41, P1S42, P1S43, P1S44, P1S45, P1S46, P1S47, P1S48, P1S49, P1S50, P1S51, P1S52,
};
