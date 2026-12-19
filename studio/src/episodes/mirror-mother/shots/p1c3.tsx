import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';
import {
  MirrorHall, MIRH, HALL_DOOR, HALL_KIDS, hallTowel, stand,
  Hero, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, settle, rnd, spring,
  poseAt, faceAt, travel, shake as camShake,
} from '../../../engine';

// Scene p1c3 — Phân cảnh 1.3: Đứa trẻ trên hành lang (P1S52–P1S77).
// Set: MirrorHall (wide cold hallway, wood floor, one ceiling light on, thin kitchen towel on the floor,
// lit bedroom door on the left, big empty kids' room far right).
// Blocking: Willa sits curled by the bedroom door at WILLA_SIT; June comes out of the door at P1S58 and
// stands in front of her (JUNE_HALL), kneels for the dialogue (JUNE_KNEEL).
// Keyframes: motivated pushes/pans, Willa's small movements, June kneeling + jacket, the memory flash.

const WILLA_SIT = { x: 638, y: 744, s: 0.64 };
const JUNE_HALL = stand(MIRH, 0.46, 0.3);
const JUNE_KNEEL = { x: 800, y: 792, s: JUNE_HALL.scale };

const willaSeated = (t: number, keys: Parameters<typeof poseAt>[1]): Pose =>
  poseAt(t, keys, K.idle(WILLA_SIT.x, WILLA_SIT.y, WILLA_SIT.s, {
    yaw: 0.38, look: 0.4, legL: { a: 82, b: 104 }, legR: { a: 78, b: 108 },
    armL: { a: 52, b: -96 }, armR: { a: 58, b: -100 }, expr: 'worried',
  }));

const juneStanding = (t: number, keys: Parameters<typeof poseAt>[1]): Pose =>
  poseAt(t, keys, K.idle(JUNE_HALL.x, JUNE_HALL.y, JUNE_HALL.scale, { yaw: -0.42, look: -0.5, armL: { a: 14, b: -12 }, armR: { a: 18, b: -14 }, expr: 'worried' }));

const juneKneeling = (t: number, keys: Parameters<typeof poseAt>[1]): Pose =>
  poseAt(t, keys, K.idle(JUNE_KNEEL.x, JUNE_KNEEL.y, JUNE_KNEEL.s, {
    yaw: -0.5, look: -0.55, legL: { a: 66, b: 118 }, legR: { a: 66, b: 118 },
    armL: { a: 34, b: -44 }, armR: { a: 38, b: -46 }, expr: 'worried',
  }));

/** June's jacket draped over Willa's shoulders. */
const JacketOnWilla: React.FC<{ x: number; y: number; s: number; p: number }> = ({ x, y, s, p }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp(p * 1.6)}>
    <path d={`M -62 -168 Q -104 -140 -96 -58 L -58 -44 L 52 -46 L 92 -70 Q 98 -146 56 -170 Q 0 -192 -62 -168 Z`} fill={K.JUNE.jacket} stroke={K.JUNE.line} strokeWidth={5} />
    <path d={`M -62 -168 Q -30 -150 0 -152 Q 34 -150 56 -170 Q 0 -190 -62 -168 Z`} fill={K.JUNE.jacketShade} opacity={0.7} />
    <path d="M -84 -90 L -60 -80 M 80 -96 L 54 -84" stroke={K.JUNE.accent} strokeWidth={5} strokeLinecap="round" />
  </g>
);

// P1S52: "Phân cảnh 1.3 – Đứa trẻ trên hành lang" — wide hall, door light, Willa small by the door
export const P1S52: React.FC<ShotProps> = ({ t, len }) => {
  const pose = willaSeated(t, [
    { f: 0, p: { headTilt: 6, yaw: 0.3 } },
    { f: len * 0.6, p: { headTilt: 10, yaw: 0.36 }, ease: easeOut },
    { f: len, p: { headTilt: 8 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 915]]), kf(t, [[0, 540], [len, 575]]), kf(t, [[0, 1.0], [len, 1.12]]))}>
      <MirrorHall t={t + 10} veil={0.5} />
      <Hero look={K.WILLA} pose={pose} rimId="rimR" shadow={0.4} />
    </g>
  );
};

// P1S53: "Setting Hành lang rộng Sàn gỗ lạnh" — pan across the hall
export const P1S53: React.FC<ShotProps> = ({ t, len }) => {
  const pose = willaSeated(t, [
    { f: 0, p: { headTilt: 8 } },
    { f: len, p: { headTilt: 4, yaw: 0.3 }, ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 890], [len, 1080]]), kf(t, [[0, 548], [len, 560]]), kf(t, [[0, 1.2], [len, 1.2]]))}>
      <MirrorHall t={t + 40} veil={0.5} />
      <Hero look={K.WILLA} pose={pose} rimId="rimR" shadow={0.4} />
    </g>
  );
};

// P1S54: "Đèn trần chỉ bật một nửa Một chiếc khăn bếp mỏng nằm trên sàn" — tilt down from the lights to the towel
export const P1S54: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 930], [len, 800]]), kf(t, [[0, 470], [len, 690]]), kf(t, [[0, 1.5], [len, 1.5]]))}>
    <MirrorHall t={t + 70} veil={0.46} />
  </g>
);

// P1S55: "Willa ngồi co ro cạnh cánh cửa phòng ngủ" — medium on Willa by the door, slow push
export const P1S55: React.FC<ShotProps> = ({ t, len }) => {
  const pose = willaSeated(t, [
    { f: 0, p: { yaw: 0.32, headTilt: 8 } },
    { f: len * 0.6, p: { yaw: 0.4, headTilt: 12, look: 0.3 }, ease: easeOut },
    { f: len, p: { headTilt: 9 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 760], [len, 720]]), kf(t, [[0, 590], [len, 576]]), kf(t, [[0, 1.42], [len, 1.6]]))}>
      <MirrorHall t={t + 100} veil={0.48} />
      <Hero look={K.WILLA} pose={pose} rimId="rimR" shadow={0.45} />
    </g>
  );
};

// P1S56: "Cô bé mặc đồ ngủ cũ Chân trần Mái tóc rối" — closer on bare feet, thin old pyjamas, messy hair
export const P1S56: React.FC<ShotProps> = ({ t, len }) => {
  const fidget = Math.sin(t * 0.08) * 2;
  const pose = willaSeated(t, [
    { f: 0, p: { yaw: 0.42, headTilt: 10, look: 0.35 } },
    { f: len * 0.5, p: { headTilt: 14, look: 0.5, sway: 0.4 }, ease: easeOut },
    { f: len, p: { headTilt: 11, look: 0.4 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 700], [len, 690]]), kf(t, [[0, 600], [len, 592]]), kf(t, [[0, 1.72], [len, 1.9]]))}>
      <MirrorHall t={t + 130} veil={0.48} />
      <Hero look={K.WILLA} pose={{ ...pose, headTilt: pose.headTilt + fidget * 0.3 }} rimId="rimR" shadow={0.45} />
    </g>
  );
};

// P1S57: "Đằng xa là một căn phòng trẻ em rộng lớn Nhưng gần như không có dấu hiệu được sử dụng" — push toward the empty kids' room
export const P1S57: React.FC<ShotProps> = ({ t, len }) => {
  const pose = willaSeated(t, [
    { f: 0, p: { yaw: 0.4, headTilt: 8 } },
    { f: len, p: { yaw: 0.4, headTilt: 10, look: 0.3 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1080], [len, 1240]]), kf(t, [[0, 560], [len, 565]]), kf(t, [[0, 1.35], [len, 1.7]]))}>
      <MirrorHall t={t + 160} veil={0.5} />
      <Hero look={K.WILLA} pose={pose} rimId="rimR" shadow={0.35} />
    </g>
  );
};

// P1S58: "SFX BGM SFX Tiếng cửa mở" — the bedroom door opens and June steps out
export const P1S58: React.FC<ShotProps> = ({ t, len }) => {
  const open = easeOut(clamp(t / 40));
  const pose = travel(t, 640, 850, { f0: 34, f1: 118, ground: 850, scale: JUNE_HALL.scale, facing: 1, extra: { yaw: 0.35, look: 0.35, armL: { a: 16, b: -14 }, armR: { a: 20, b: -16 }, expr: 'worried' } });
  const wpose = willaSeated(t, [
    { f: 0, p: { headTilt: 8, look: 0.2 } },
    { f: 80, p: { yaw: 0.2, look: 0.3, headTilt: 4 }, ease: easeOut },
    { f: len, p: { headTilt: 6 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 730], [len, 800]]), kf(t, [[0, 585], [len, 570]]), kf(t, [[0, 1.5], [len, 1.62]]))}>
      <MirrorHall t={t + 200} veil={0.46} open={0.35 + open * 0.65} />
      <Hero look={K.WILLA} pose={wpose} rimId="rimR" shadow={0.45} />
      <Hero look={K.JUNE} pose={pose} rimId="rimR" shadow={0.45} />
    </g>
  );
};

// P1S59: "SFX Tiếng chân trẻ con ngột chuyển trên sàn gỗ" — floor level: Willa's cold bare feet shift
export const P1S59: React.FC<ShotProps> = ({ t, len }) => {
  const shift = easeInOut(clamp((t - 30) / 40));
  const pose = willaSeated(t, [
    { f: 0, p: { legL: { a: 82, b: 104 }, legR: { a: 78, b: 108 } } },
    { f: 30, p: { legR: { a: 78, b: 108 }, legL: { a: 82, b: 104 } } },
    { f: 62, p: { legL: { a: 84, b: 92 }, legR: { a: 80, b: 96 } }, ease: easeOut },
    { f: len, p: { legL: { a: 84, b: 94 }, legR: { a: 80, b: 98 } } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 650], [len, 672]]), kf(t, [[0, 748], [len, 752]]), kf(t, [[0, 1.7], [len, 1.8]]))}>
      <MirrorHall t={t + 230} veil={0.48} />
      <Hero look={K.WILLA} pose={pose} rimId="rimR" shadow={0.5} />
      <Hero look={K.JUNE} pose={juneStanding(t, [{ f: 0, p: {} }])} rimId="rimR" shadow={0} />
      {/* soft dust puff + faint scuff mark near her feet */}
      <ellipse cx={690} cy={806} rx={26 + shift * 10} ry={7} fill="#E8DCC6" opacity={0.16 + shift * 0.08} />
    </g>
  );
};

// P1S60: "BGM SFX Piano đơn giản Một nốt lập lại Tạo cảm giác" — wide: June stands before the seated child
export const P1S60: React.FC<ShotProps> = ({ t, len }) => {
  const jp = juneStanding(t, [
    { f: 0, p: { yaw: -0.42, look: -0.5, armL: { a: 14, b: -12 }, armR: { a: 18, b: -14 } } },
    { f: len * 0.55, p: { yaw: -0.5, look: -0.55, headTilt: -4, armL: { a: 20, b: -18 } }, ease: easeOut },
    { f: len, p: { headTilt: -2 } },
  ]);
  const wp = willaSeated(t, [
    { f: 0, p: { headTilt: 8 } },
    { f: len * 0.6, p: { headTilt: 12, look: 0.25 }, ease: easeOut },
    { f: len, p: { headTilt: 9 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 875]]), kf(t, [[0, 540], [len, 585]]), kf(t, [[0, 1.0], [len, 1.18]]))}>
      <MirrorHall t={t + 260} veil={0.46} open={1} />
      <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0.45} />
      <Hero look={K.JUNE} pose={{ ...jp, ...faceAt(t, [[0, 'worried'], [len * 0.6, 'tired']]) }} rimId="rimR" shadow={0.45} />
    </g>
  );
};

// P1S61: "nghẹn ngào Visual" — short close on Willa looking down
export const P1S61: React.FC<ShotProps> = ({ t, len }) => {
  const wp = willaSeated(t, [
    { f: 0, p: { yaw: 0.3, headTilt: 12, look: 0.2 } },
    { f: len, p: { yaw: 0.28, headTilt: 16, look: 0.1 }, ease: easeOut },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 680], [len, 676]]), kf(t, [[0, 650], [len, 644]]), kf(t, [[0, 2.2], [len, 2.35]]))}>
      <MirrorHall t={t + 290} veil={0.48} open={1} />
      <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0.4} />
      <Hero look={K.JUNE} pose={juneStanding(t, [{ f: 0, p: {} }])} rimId="rimR" shadow={0} />
    </g>
  );
};

// P1S62: "Góc máy thấp Ngang tầm mắt Willa" — low camera at Willa's eye level, looking up at June
export const P1S62: React.FC<ShotProps> = ({ t, len }) => {
  const jp = juneStanding(t, [
    { f: 0, p: { yaw: -0.45, look: -0.5, headTilt: -6 } },
    { f: len * 0.6, p: { yaw: -0.5, look: -0.55, headTilt: -10, tilt: -2 }, ease: easeOut },
    { f: len, p: { headTilt: -8 } },
  ]);
  const wp = willaSeated(t, [{ f: 0, p: { yaw: 0.3, headTilt: 4, look: 0.6 } }]);
  return (
    <g transform={camT(kf(t, [[0, 800], [len, 815]]), kf(t, [[0, 700], [len, 694]]), kf(t, [[0, 1.5], [len, 1.6]]))}>
      <MirrorHall t={t + 310} veil={0.46} open={1} />
      <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0.4} />
      <Hero look={K.JUNE} pose={{ ...jp, ...faceAt(t, [[0, 'worried']]) }} rimId="rimR" shadow={0.4} />
    </g>
  );
};

// P1S63: "Cận bàn chân đỏ lạnh Cận chiếc khăn bếp dùng làm chăn" — macro: red cold feet, then the thin towel
export const P1S63: React.FC<ShotProps> = ({ t, len }) => {
  const wp = willaSeated(t, [
    { f: 0, p: { legL: { a: 82, b: 100 }, legR: { a: 78, b: 104 } } },
    { f: len * 0.5, p: { legL: { a: 82, b: 90 }, legR: { a: 78, b: 94 } }, ease: easeOut },
    { f: len, p: { legL: { a: 82, b: 100 }, legR: { a: 78, b: 104 } } },
  ]);
  const jp = juneStanding(t, [{ f: 0, p: {} }]);
  const towel = hallTowel();
  return (
    <g transform={camT(kf(t, [[0, 620], [len, 680]]), kf(t, [[0, 778], [len, 778]]), kf(t, [[0, 2.05], [len, 2.2]]))}>
      <MirrorHall t={t + 340} veil={0.44} open={1} />
      <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0.45} />
      <Hero look={K.JUNE} pose={jp} rimId="rimR" shadow={0} />
      {/* cold red glow on the feet and the towel */}
      <ellipse cx={towel.x} cy={towel.y - 6} rx={74} ry={16} fill="#C84A4A" opacity={0.12} />
    </g>
  );
};

// P1S64: "Gương mặt June thay đổi từ bối rối sang đau xót" — June's face: confused -> heartbroken
export const P1S64: React.FC<ShotProps> = ({ t, len }) => {
  const jp = juneStanding(t, [
    { f: 0, p: { yaw: -0.38, look: -0.5, headTilt: -2 } },
    { f: len * 0.5, p: { yaw: -0.44, look: -0.55, headTilt: -4 }, ease: easeOut },
    { f: len, p: { headTilt: -2 } },
  ]);
  const wp = willaSeated(t, [{ f: 0, p: {} }]);
  return (
    <g transform={camT(kf(t, [[0, 862], [len, 850]]), kf(t, [[0, 555], [len, 548]]), kf(t, [[0, 1.85], [len, 2.0]]))}>
      <MirrorHall t={t + 370} veil={0.48} open={1} />
      <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0} />
      <Hero look={K.JUNE} pose={{ ...jp, ...faceAt(t, [[0, 'worried'], [len * 0.55, 'tired']]) }} rimId="rimR" shadow={0.35} />
    </g>
  );
};

// P1S65: "Context June Con làm gì ở đây?" — June kneels down to Willa; "Con làm gì ở đây?"
export const P1S65: React.FC<ShotProps> = ({ t, len }) => {
  const kn = easeInOut(clamp((t - 6) / 38));
  const jp = poseAt(t, [
    { f: 0, p: { x: JUNE_HALL.x, y: JUNE_HALL.y, yaw: -0.42, legL: { a: 8, b: 0 }, legR: { a: 10, b: 0 }, armL: { a: 14, b: -12 }, armR: { a: 18, b: -14 } } },
    { f: 44, p: { x: JUNE_KNEEL.x, y: JUNE_KNEEL.y, yaw: -0.5, legL: { a: 66, b: 118 }, legR: { a: 66, b: 118 }, armL: { a: 34, b: -44 }, armR: { a: 38, b: -46 } }, ease: easeInOut },
    { f: len, p: { headTilt: -4, armR: { a: 42, b: -50 } } },
  ], K.idle(JUNE_HALL.x, JUNE_HALL.y, JUNE_HALL.scale, { yaw: -0.42, legL: { a: 8, b: 0 }, legR: { a: 10, b: 0 }, armL: { a: 14, b: -12 }, armR: { a: 18, b: -14 } }));
  const wp = willaSeated(t, [
    { f: 0, p: { headTilt: 8, look: 0.35 } },
    { f: 44, p: { yaw: 0.3, look: 0.55, headTilt: 4, expr: 'worried' }, ease: easeOut },
    { f: len, p: { headTilt: 2 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 800], [len, 800]]), kf(t, [[0, 570], [len, 600]]), kf(t, [[0, 1.5], [len, 1.55]]))}>
        <MirrorHall t={t + 400} veil={0.46} open={1} />
        <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0.45} />
        <Hero look={K.JUNE} pose={{ ...jp, ...faceAt(t, [[0, 'worried']]) }} rimId="rimL" shadow={0.45} />
      </g>
      <K.Bubble t={t} text="Con làm gì ở đây?" x={1090} y={190} tx={860} ty={430} at={67} until={len + 2} fs={42} maxW={400} />
    </>
  );
};

// P1S66: "Willa cuối đầu Con ngủ ở đây ạ June" — Willa lowers her head; "Con ngủ ở đây ạ."
export const P1S66: React.FC<ShotProps> = ({ t, len }) => {
  const wp = willaSeated(t, [
    { f: 0, p: { yaw: 0.34, headTilt: 4, look: 0.5 } },
    { f: 34, p: { headTilt: 18, look: 0.1, yaw: 0.3 }, ease: easeInOut },
    { f: len, p: { headTilt: 20, look: 0.05 } },
  ]);
  const jp = juneKneeling(t, [
    { f: 0, p: { headTilt: -4 } },
    { f: len * 0.6, p: { headTilt: 2, yaw: -0.54 }, ease: easeOut },
    { f: len, p: { headTilt: 0 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 760], [len, 740]]), kf(t, [[0, 600], [len, 588]]), kf(t, [[0, 1.6], [len, 1.72]]))}>
        <MirrorHall t={t + 430} veil={0.46} open={1} />
        <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0.45} />
        <Hero look={K.JUNE} pose={{ ...jp, ...faceAt(t, [[0, 'worried'], [len * 0.6, 'tired']]) }} rimId="rimL" shadow={0.45} />
      </g>
      <K.Bubble t={t} text="Con ngủ ở đây ạ." x={430} y={200} tx={620} ty={520} at={43} until={96} fs={42} maxW={460} />
    </>
  );
};

// P1S67: "Suốt đêm sao? Willa Con đã nằm im" — June: "Suốt đêm sao?"; Willa: "Con đã nằm im."
export const P1S67: React.FC<ShotProps> = ({ t, len }) => {
  const wp = willaSeated(t, [
    { f: 0, p: { yaw: 0.3, headTilt: 18, look: 0.1 } },
    { f: 70, p: { headTilt: 8, look: 0.45, yaw: 0.34 }, ease: easeOut },
    { f: len, p: { headTilt: 6 } },
  ]);
  const jp = juneKneeling(t, [
    { f: 0, p: { headTilt: 0 } },
    { f: 20, p: { headTilt: -5, yaw: -0.54 }, ease: easeOut },
    { f: len, p: { headTilt: -2 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 745], [len, 770]]), kf(t, [[0, 595], [len, 585]]), kf(t, [[0, 1.62], [len, 1.7]]))}>
        <MirrorHall t={t + 460} veil={0.46} open={1} />
        <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0.45} />
        <Hero look={K.JUNE} pose={{ ...jp, ...faceAt(t, [[0, 'tired']]) }} rimId="rimL" shadow={0.45} />
      </g>
      <K.Bubble t={t} text="Suốt đêm sao?" x={1130} y={185} tx={880} ty={445} at={18} until={66} fs={42} maxW={360} />
      <K.Bubble t={t} text="Con đã nằm im." x={420} y={195} tx={610} ty={520} at={81} until={len + 2} fs={42} maxW={360} />
    </>
  );
};

// P1S68: "Con không làm ồn June quỳ xú Con tên gì?" — Willa: "Con không làm ồn."; June: "Con tên gì?"
export const P1S68: React.FC<ShotProps> = ({ t, len }) => {
  const wp = willaSeated(t, [
    { f: 0, p: { yaw: 0.3, headTilt: 8, look: 0.4 } },
    { f: 60, p: { headTilt: 14, look: 0.2 }, ease: easeOut },
    { f: len, p: { headTilt: 12 } },
  ]);
  const jp = juneKneeling(t, [
    { f: 0, p: { headTilt: -2 } },
    { f: 60, p: { headTilt: -6, yaw: -0.52, tilt: -2 }, ease: easeOut },
    { f: len, p: { headTilt: -2 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 770], [len, 745]]), kf(t, [[0, 588], [len, 598]]), kf(t, [[0, 1.7], [len, 1.62]]))}>
        <MirrorHall t={t + 490} veil={0.46} open={1} />
        <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0.45} />
        <Hero look={K.JUNE} pose={{ ...jp, ...faceAt(t, [[0, 'tired'], [len * 0.66, 'worried']]) }} rimId="rimL" shadow={0.45} />
      </g>
      <K.Bubble t={t} text="Con không làm ồn." x={420} y={195} tx={610} ty={520} at={18} until={70} fs={42} maxW={340} />
      <K.Bubble t={t} text="Con tên gì?" x={1130} y={185} tx={880} ty={445} at={88} until={len + 2} fs={42} maxW={340} />
    </>
  );
};

// P1S69: "Willa Willa Mommy lại quên tên con rồi à?" — Willa looks up: "Willa. Mommy lại quên tên con rồi ạ?"
export const P1S69: React.FC<ShotProps> = ({ t, len }) => {
  const wp = willaSeated(t, [
    { f: 0, p: { yaw: 0.32, headTilt: 14, look: 0.15 } },
    { f: 36, p: { yaw: 0.36, headTilt: 2, look: 0.6, expr: 'worried' }, ease: easeOut },
    { f: len * 0.7, p: { headTilt: 5, tilt: 3 }, ease: easeInOut },
    { f: len, p: { headTilt: 3 } },
  ]);
  const jp = juneKneeling(t, [
    { f: 0, p: { headTilt: -2 } },
    { f: len * 0.5, p: { headTilt: -6, yaw: -0.54 }, ease: easeOut },
    { f: len, p: { headTilt: -3 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 670], [len, 660]]), kf(t, [[0, 640], [len, 630]]), kf(t, [[0, 2.1], [len, 2.25]]))}>
        <MirrorHall t={t + 520} veil={0.46} open={1} />
        <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0.4} />
        <Hero look={K.JUNE} pose={jp} rimId="rimL" shadow={0} />
      </g>
      <K.Bubble t={t} text="Willa. Mommy lại quên tên con rồi ạ?" x={470} y={190} tx={620} ty={460} at={39} until={len + 2} fs={38} maxW={400} />
    </>
  );
};

// P1S70: "June không nói nên lời" — June, speechless, eyes glistening
export const P1S70: React.FC<ShotProps> = ({ t, len }) => {
  const jp = juneKneeling(t, [
    { f: 0, p: { headTilt: -3 } },
    { f: len * 0.5, p: { headTilt: 2, tilt: 1 }, ease: easeOut },
    { f: len, p: { headTilt: 0 } },
  ]);
  const wp = willaSeated(t, [{ f: 0, p: { yaw: 0.34, headTilt: 4, look: 0.6 } }]);
  return (
    <g transform={camT(kf(t, [[0, 850], [len, 838]]), kf(t, [[0, 580], [len, 574]]), kf(t, [[0, 2.0], [len, 2.15]]))}>
      <MirrorHall t={t + 550} veil={0.48} open={1} />
      <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0} />
      <Hero look={K.JUNE} pose={{ ...jp, ...faceAt(t, [[0, 'tired'], [len * 0.4, 'worried']]) }} rimId="rimL" shadow={0.35} />
      {/* glint of a held-back tear */}
      <circle cx={820} cy={560} r={3.5} fill="#BFE2FF" opacity={0.5 + Math.sin(t * 0.2) * 0.2} />
    </g>
  );
};

// P1S71: "Còn có lạnh không? Willa" — June: "Con có lạnh không?"
export const P1S71: React.FC<ShotProps> = ({ t, len }) => {
  const jp = juneKneeling(t, [
    { f: 0, p: { headTilt: -2 } },
    { f: 40, p: { headTilt: -6, yaw: -0.54, armR: { a: 44, b: -52 } }, ease: easeOut },
    { f: len, p: { headTilt: -4 } },
  ]);
  const wp = willaSeated(t, [
    { f: 0, p: { yaw: 0.34, headTilt: 4, look: 0.6 } },
    { f: 60, p: { yaw: 0.3, headTilt: 10, look: 0.3 }, ease: easeInOut },
    { f: len, p: { headTilt: 8 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 760], [len, 775]]), kf(t, [[0, 590], [len, 584]]), kf(t, [[0, 1.65], [len, 1.58]]))}>
        <MirrorHall t={t + 580} veil={0.46} open={1} />
        <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0.45} />
        <Hero look={K.JUNE} pose={{ ...jp, ...faceAt(t, [[0, 'worried']]) }} rimId="rimL" shadow={0.45} />
      </g>
      <K.Bubble t={t} text="Con có lạnh không?" x={1120} y={185} tx={870} ty={445} at={45} until={100} fs={42} maxW={400} />
    </>
  );
};

// P1S72: "Không sao đâu ạ Con quen rồi" — Willa: "Không sao đâu ạ. Con quen rồi."
export const P1S72: React.FC<ShotProps> = ({ t, len }) => {
  const wp = willaSeated(t, [
    { f: 0, p: { yaw: 0.32, headTilt: 8, look: 0.4 } },
    { f: 16, p: { yaw: 0.34, headTilt: 3, look: 0.6 }, ease: easeOut },
    { f: len, p: { headTilt: 5 } },
  ]);
  const jp = juneKneeling(t, [{ f: 0, p: { headTilt: -4 } }, { f: len, p: { headTilt: -2 } }]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 660], [len, 670]]), kf(t, [[0, 640], [len, 634]]), kf(t, [[0, 2.1], [len, 2.2]]))}>
        <MirrorHall t={t + 610} veil={0.46} open={1} />
        <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0.4} />
        <Hero look={K.JUNE} pose={jp} rimId="rimL" shadow={0} />
      </g>
      <K.Bubble t={t} text="Không sao đâu ạ. Con quen rồi." x={470} y={190} tx={620} ty={460} at={17} until={len + 2} fs={40} maxW={400} />
    </>
  );
};

// P1S73: "June cởi áo khoác ngoài Nhẹ nhàng phủ lên vai đứa trẻ" — June takes off her jacket and drapes it on Willa
export const P1S73: React.FC<ShotProps> = ({ t, len }) => {
  const off = easeInOut(clamp((t - 30) / 40));
  const cover = easeInOut(clamp((t - 78) / 34));
  const jp = juneKneeling(t, [
    { f: 0, p: { headTilt: -2, armL: { a: 34, b: -44 }, armR: { a: 38, b: -46 } } },
    { f: 30, p: { armL: { a: 56, b: -86 }, armR: { a: 62, b: -90 }, headTilt: 4 }, ease: easeInOut },
    { f: 72, p: { armL: { a: 34, b: -50 }, armR: { a: 78, b: -64 }, yaw: -0.58, tilt: -4 }, ease: easeInOut },
    { f: 112, p: { armL: { a: 40, b: -54 }, armR: { a: 84, b: -58 }, tilt: -6 }, ease: easeOut },
    { f: len, p: { armR: { a: 80, b: -54 }, tilt: -4 } },
  ]);
  const wp = willaSeated(t, [
    { f: 0, p: { yaw: 0.32, headTilt: 8 } },
    { f: 80, p: { yaw: 0.34, headTilt: 3, look: 0.55 }, ease: easeOut },
    { f: len, p: { headTilt: 5 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 775], [len, 760]]), kf(t, [[0, 590], [len, 596]]), kf(t, [[0, 1.66], [len, 1.76]]))}>
      <MirrorHall t={t + 640} veil={0.46} open={1} />
      <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0.45} />
      {/* the jacket is in June's hands as she takes it off, then settles on Willa's shoulders */}
      <Hero look={K.JUNE} pose={{ ...jp, ...faceAt(t, [[0, 'worried']]) }} rimId="rimL" shadow={0.45} />
      <JacketOnWilla x={WILLA_SIT.x - 8} y={WILLA_SIT.y + 40} s={WILLA_SIT.s * 0.94} p={cover} />
    </g>
  );
};

// P1S74: "Ngay lúc cô định ôm Willa Ký ức của Vivian bất ngờ xuất hiện" — June leans in to hold her; the memory hits
export const P1S74: React.FC<ShotProps> = ({ t, len }) => {
  const lean = easeInOut(clamp((t - 8) / 44));
  const hit = easeOut(clamp((t - 86) / 16));
  const jp = poseAt(t, [
    { f: 0, p: K.idle(JUNE_KNEEL.x, JUNE_KNEEL.y, JUNE_KNEEL.s, { yaw: -0.5, look: -0.55, legL: { a: 66, b: 118 }, legR: { a: 66, b: 118 }, armL: { a: 40, b: -54 }, armR: { a: 80, b: -54 }, tilt: -4 }) },
    { f: 52, p: { x: JUNE_KNEEL.x - 36, y: JUNE_KNEEL.y + 4, tilt: -18, yaw: -0.62, armL: { a: 74, b: -72 }, armR: { a: 86, b: -80 }, headTilt: 6 }, ease: easeInOut },
    { f: len, p: { tilt: -20, headTilt: 10 } },
  ], K.idle(JUNE_KNEEL.x, JUNE_KNEEL.y, JUNE_KNEEL.s));
  const wp = willaSeated(t, [
    { f: 0, p: { yaw: 0.34, headTilt: 5, look: 0.55 } },
    { f: 60, p: { yaw: 0.3, headTilt: 10, look: 0.3 }, ease: easeInOut },
    { f: len, p: { headTilt: 8 } },
  ]);
  const sh = camShake(t, 86, 16, 8 + hit * 8);
  return (
    <>
      <g transform={camT(kf(t, [[0, 772], [len, 760]]) + sh.x, kf(t, [[0, 596], [len, 586]]) + sh.y * 0.5, kf(t, [[0, 1.72], [len, 1.84]]))}>
        <MirrorHall t={t + 670} veil={0.46} open={1} />
        <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0.45} />
        <Hero look={K.JUNE} pose={{ ...jp, ...faceAt(t, [[0, 'worried'], [86, 'shock']]) }} rimId="rimL" shadow={0.45} />
        <JacketOnWilla x={WILLA_SIT.x - 8} y={WILLA_SIT.y + 40} s={WILLA_SIT.s * 0.94} p={1} />
      </g>
      {/* white flash into the memory */}
      <rect x={0} y={0} width={1920} height={1080} fill="#F4E8D8" opacity={clamp((t - 86) / 14) * 0.85} />
      <rect x={0} y={0} width={1920} height={1080} fill="#8A2A2A" opacity={hit * 0.18} />
    </>
  );
};

// P1S75: "Một tiếng quát. Một tiếng khóc. Một cánh cửa khóa chặt." — the memory montage in sepia/red
export const P1S75: React.FC<ShotProps> = ({ t, len }) => {
  const third = len / 3;
  const seg = t < third ? 0 : t < third * 2 ? 1 : 2;
  const k = seg === 0 ? t / third : seg === 1 ? (t - third) / third : (t - third * 2) / third;
  return (
    <>
      <g transform={camT(kf(t, [[0, 960], [len, 975]]), kf(t, [[0, 555], [len, 545]]), kf(t, [[0, 1.1], [len, 1.16]]))}>
        <MirrorHall t={t + 700} veil={0.62} open={0.4} />
        {seg === 0 ? (
          /* a shout: a tall dark figure looming, jagged sound lines */
          <g transform="translate(960 560)">
            <circle cx={0} cy={-70} r={300} fill="#F2C890" opacity={0.22} />
            <path d="M -120 260 Q -150 40 -80 -120 Q -40 -180 0 -188 Q 46 -180 80 -120 Q 150 40 120 260 Z" fill="#2A1C26" stroke="#F2C890" strokeWidth={5} />
            <ellipse cx={0} cy={-250} rx={78} ry={88} fill="#161018" />
            <path d="M -34 -238 L 34 -238 L 20 -186 L -20 -186 Z" fill="#7A1E1E" />
            {[0, 1, 2, 3, 4].map((i) => {
              const a = -0.7 + i * 0.35;
              const r0 = 170 + k * 40;
              const r1 = 250 + k * 60 + i * 10;
              return <line key={i} x1={Math.cos(a) * r0} y1={-250 + Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={-250 + Math.sin(a) * r1} stroke="#E8C8A8" strokeWidth={7} strokeLinecap="round" opacity={0.7 * (1 - k * 0.5)} />;
            })}
          </g>
        ) : seg === 1 ? (
          /* a sob: a small crumpled child silhouette, tears */
          <g transform="translate(960 660)">
            <circle cx={0} cy={-60} r={300} fill="#F2C890" opacity={0.26} />
            <path d="M -96 180 Q -110 40 -42 -10 Q 0 -34 42 -10 Q 110 40 96 180 Z" fill="#2E202A" stroke="#F2C890" strokeWidth={5} />
            <ellipse cx={0} cy={-70} rx={56} ry={62} fill="#1C1420" />
            <path d="M -26 -92 Q 0 -118 26 -92" stroke="#3A2A3A" strokeWidth={6} fill="none" />
            {[0, 1].map((i) => {
              const ty = -40 + ((k * 80 + i * 40) % 80);
              return <circle key={i} cx={-18 + i * 36} cy={ty} r={7} fill="#BFE2FF" opacity={0.7} />;
            })}
            <path d={`M -70 ${-20 + Math.sin(t * 0.5) * 4} q 18 -16 36 0 M 34 ${-20 + Math.sin(t * 0.5 + 1) * 4} q 18 -16 36 0`} stroke="#5A4050" strokeWidth={7} fill="none" strokeLinecap="round" />
          </g>
        ) : (
          /* a locked door: heavy door and a turning key, dark */
          <g transform="translate(960 560)">
            <circle cx={0} cy={0} r={340} fill="#F2C890" opacity={0.2} />
            <rect x={-190} y={-250} width={380} height={480} fill="#3A2A36" stroke="#1A141E" strokeWidth={14} />
            <rect x={-160} y={-220} width={320} height={190} fill="#3A2A36" />
            <rect x={-160} y={-10} width={320} height={210} fill="#3A2A36" />
            <circle cx={112} cy={40} r={22} fill="#141018" />
            <g transform={`rotate(${-40 + k * 70} 150 40)`}>
              <rect x={144} y={30} width={70} height={18} rx={8} fill="#C9A15A" />
              <circle cx={150} cy={40} r={18} fill="none" stroke="#C9A15A" strokeWidth={8} />
            </g>
            {[0, 1, 2].map((i) => (
              <rect key={i} x={-250 - i * 12} y={-270 - i * 10} width={500 + i * 24} height={500 + i * 20} fill="none" stroke="#161018" strokeWidth={8} opacity={0.25 - i * 0.07} />
            ))}
          </g>
        )}
      </g>
      {/* sepia + red grade over the memory */}
      <rect x={0} y={0} width={1920} height={1080} fill="#5A2A2A" opacity={0.2} style={{ mixBlendMode: 'multiply' }} />
      <rect x={0} y={0} width={1920} height={1080} fill="#7A3A2A" opacity={0.18} style={{ mixBlendMode: 'screen' }} />
      <rect x={0} y={0} width={1920} height={1080} fill="none" stroke="#0B0912" strokeWidth={240} opacity={0.42} />
    </>
  );
};

// P1S76: "June nhắm mắt" — back in the hall: June shuts her eyes
export const P1S76: React.FC<ShotProps> = ({ t, len }) => {
  const close = easeOut(clamp((t - 12) / 14));
  const jp = poseAt(t, [
    { f: 0, p: { ...K.idle(JUNE_KNEEL.x, JUNE_KNEEL.y, JUNE_KNEEL.s, { yaw: -0.5, look: -0.55, legL: { a: 66, b: 118 }, legR: { a: 66, b: 118 }, armL: { a: 40, b: -54 }, armR: { a: 80, b: -54 }, tilt: -4, headTilt: 6 }) } },
    { f: len * 0.5, p: { headTilt: 12, tilt: -8, blink: close }, ease: easeOut },
    { f: len, p: { blink: 1, headTilt: 10 } },
  ], K.idle(JUNE_KNEEL.x, JUNE_KNEEL.y, JUNE_KNEEL.s));
  const wp = willaSeated(t, [{ f: 0, p: { yaw: 0.3, headTilt: 8, look: 0.3 } }]);
  return (
    <g transform={camT(kf(t, [[0, 850], [len, 842]]), kf(t, [[0, 572], [len, 566]]), kf(t, [[0, 2.05], [len, 2.18]]))}>
      <MirrorHall t={t + 760} veil={0.48} open={1} />
      <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0} />
      <Hero look={K.JUNE} pose={{ ...jp, ...faceAt(t, [[0, 'tired']]) }} rimId="rimL" shadow={0.35} />
      <rect x={0} y={0} width={1920} height={1080} fill="#0B0912" opacity={clamp(t / 18) * 0.12} />
    </g>
  );
};

// P1S77: "June thì thầm Trời ơi" — June whispers "Trời ơi..." holding Willa
export const P1S77: React.FC<ShotProps> = ({ t, len }) => {
  const jp = juneKneeling(t, [
    { f: 0, p: { headTilt: 8, tilt: -8, armL: { a: 48, b: -60 }, armR: { a: 82, b: -60 } } },
    { f: len * 0.5, p: { headTilt: 12, tilt: -10 }, ease: easeOut },
    { f: len, p: { headTilt: 10 } },
  ]);
  const wp = willaSeated(t, [
    { f: 0, p: { yaw: 0.32, headTilt: 8 } },
    { f: len * 0.6, p: { headTilt: 4, look: 0.5 }, ease: easeOut },
    { f: len, p: { headTilt: 6 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 770], [len, 758]]), kf(t, [[0, 596], [len, 588]]), kf(t, [[0, 1.72], [len, 1.84]]))}>
        <MirrorHall t={t + 790} veil={0.48} open={1} />
        <Hero look={K.WILLA} pose={wp} rimId="rimR" shadow={0.45} />
        <Hero look={K.JUNE} pose={{ ...jp, ...faceAt(t, [[0, 'tired'], [len * 0.4, 'worried']]) }} rimId="rimL" shadow={0.45} />
        <JacketOnWilla x={WILLA_SIT.x - 8} y={WILLA_SIT.y + 40} s={WILLA_SIT.s * 0.94} p={1} />
      </g>
      <K.Bubble t={t} text="Trời ơi..." x={1110} y={210} tx={858} ty={470} at={69} until={len + 4} fs={42} maxW={280} />
    </>
  );
};
