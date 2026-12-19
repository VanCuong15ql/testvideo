import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';
import {
  SewingStudio, SewTable, sewTop, SEW, SEW_JUNE_PHOTO, stand,
  Hero, Glow, camT, kf, clamp, lerp, easeOut, easeIn, backOut, settle,
  poseAt, faceAt, shake as camShake,
} from '../../../engine';

// Scene p1c1 — Phân cảnh 1.1: Xưởng may lúc nửa đêm (P1S1–P1S31).
// Set: SewingStudio (snowy window, work table + old sewing machine, fabric scraps, thread spools,
// sketches, thank-you wedding photos, young June's photo, wedding dress on the mannequin, pendant lamp).
// Blocking: June sits behind the work table at SEAT; the dress stands right at SEW_MANNEQUIN.
// Keyframes: motivated camera push/pan + June's acting + machine/cloth/scissors/phone motion.

const SEAT = stand(SEW, 0.30, 0.22);
const JUNE_STAND = stand(SEW, 0.30, 0.245);
const SEAT_POSE = { x: SEAT.x, y: SEAT.y, scale: SEAT.scale, yaw: 0.38, look: 0.55, legL: { a: 80, b: 58 }, legR: { a: 80, b: 58 } };

const seated = (t: number, keys: Parameters<typeof poseAt>[1]): Pose =>
  poseAt(t, keys, { ...K.idle(SEAT.x, SEAT.y, SEAT.scale, SEAT_POSE) });

/** June's hand + sleeve reaching in from the side (macro inserts). */
const Sleeve: React.FC<{ x: number; y: number; s?: number; rot?: number; dx?: number }> = ({ x, y, s = 1, rot = 0, dx = 0 }) => (
  <g transform={`translate(${x + dx} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -420 20 L -120 -30 L -60 66 L -400 120 Z" fill={K.JUNE.jacket} stroke={K.JUNE.line} strokeWidth={6} />
    <path d="M -420 20 L -120 -30 L -104 -2 L -410 54 Z" fill={K.JUNE.jacketShade} opacity={0.6} />
    <ellipse cx={-10} cy={22} rx={72} ry={54} fill={K.JUNE.skin} stroke={K.JUNE.line} strokeWidth={6} />
    <path d="M -50 0 Q 10 -14 56 16" stroke={K.JUNE.skinShade} strokeWidth={4} fill="none" opacity={0.7} />
  </g>
);

/** Scissors held / falling, in world coordinates. */
const Scissors: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -42 0 L 40 -16 L 44 -6 L -38 8 Z" fill="#D4D4E2" stroke={K.SEW_LINE} strokeWidth={4} />
    <path d="M -42 0 L 40 16 L 44 6 L -38 -8 Z" fill="#AAAABE" stroke={K.SEW_LINE} strokeWidth={4} />
    <ellipse cx={-56} cy={-16} rx={18} ry={11} fill="none" stroke="#C9A15A" strokeWidth={6} transform="rotate(-20 -56 -16)" />
    <ellipse cx={-56} cy={16} rx={18} ry={11} fill="none" stroke="#C9A15A" strokeWidth={6} transform="rotate(20 -56 16)" />
    <circle cx={-42} cy={0} r={5} fill="#7A6A4A" />
  </g>
);

// P1S1: fade from black over the studio wide — "Chương bộ. Người mẹ trong gương."
export const P1S1: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 960], [len, 956]]), kf(t, [[0, 560], [len, 548]]), kf(t, [[0, 1.0], [len, 1.05]]))}>
      <SewingStudio t={t + 12} veil={0.55} />
      <SewTable t={t + 12} />
    </g>
    <rect x={0} y={0} width={1920} height={1080} fill="#0B0912" opacity={1 - clamp((t - 2) / 22)} />
  </>
);

// P1S2: "Hồi một. Một đêm lạnh." — the cold studio wide, snow falling, pendant swaying
export const P1S2: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 960], [len, 978]]), kf(t, [[0, 540], [len, 566]]), kf(t, [[0, 1.0], [len, 1.08]]))}>
    <SewingStudio t={t + 40} veil={0.58} lamp={0.9} />
    <SewTable t={t + 40} />
  </g>
);

// P1S3: "Phân cảnh 1.1 – Xưởng may lúc nửa đêm." — pan from the snowy window across the room
export const P1S3: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 790], [len * 0.6, 900], [len, 980]]), kf(t, [[0, 520], [len, 556]]), kf(t, [[0, 1.45], [len, 1.08]]))}>
    <SewingStudio t={t + 60} veil={0.56} lamp={0.95} />
    <SewTable t={t + 60} />
  </g>
);

// P1S4: "Setting. Một xưởng may nhỏ nằm trong con phố cũ." — establishing wide, slow drift
export const P1S4: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 985], [len, 950]]), kf(t, [[0, 560], [len, 540]]), kf(t, [[0, 1.0], [len, 1.06]]))}>
    <SewingStudio t={t + 90} veil={0.52} />
    <SewTable t={t + 90} />
  </g>
);

// P1S5: "Bên ngoài cửa kính, tuyết rơi liên tục." — close on the snowy window, slow push
export const P1S5: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 760], [len, 782]]), kf(t, [[0, 470], [len, 460]]), kf(t, [[0, 1.85], [len, 2.1]]))}>
    <SewingStudio t={t + 120} veil={0.42} lamp={0.85} />
  </g>
);

// P1S6: "Ánh đèn vàng yếu ớt chiếu xuống bàn may đầy vải vụn, kéo, thước dây," — table insert pan
export const P1S6: React.FC<ShotProps> = ({ t, len }) => {
  const flick = 0.85 + Math.sin(t * 0.7) * 0.06 + Math.sin(t * 1.9) * 0.04;
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 1030]]), kf(t, [[0, 742], [len, 770]]), kf(t, [[0, 1.95], [len, 2.05]]))}>
      <SewingStudio t={t + 150} veil={0.4} lamp={flick} />
      <SewTable t={t + 150} />
    </g>
  );
};

// P1S7: "cuộn chỉ và những bảng phác thảo." — close on thread spools and sketches
export const P1S7: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 640], [len, 620]]), kf(t, [[0, 742], [len, 738]]), kf(t, [[0, 2.6], [len, 2.8]]))}>
    <SewingStudio t={t + 180} veil={0.4} />
    <SewTable t={t + 180} />
  </g>
);

// P1S8: "Một chiếc váy cưới màu trắng được đặt trên ma-nô-canh." — the dress, slow push
export const P1S8: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1320], [len, 1310]]), kf(t, [[0, 650], [len, 610]]), kf(t, [[0, 1.7], [len, 1.85]]))}>
    <SewingStudio t={t + 200} veil={0.46} lamp={0.9} />
  </g>
);

// P1S9: "Chiếc máy may cũ rung lên theo nhịp chân của người thợ." — machine running close-up
export const P1S9: React.FC<ShotProps> = ({ t, len }) => {
  const run = clamp((t - 4) / 10);
  const vib = run * Math.sin(t * 2.2) * 2.2;
  return (
    <g transform={camT(kf(t, [[0, 990], [len, 1000]]), kf(t, [[0, 755], [len, 745]]), kf(t, [[0, 2.2], [len, 2.35]]))}>
      <g transform={`translate(${vib * 0.6} ${vib * 0.4})`}>
        <SewingStudio t={t + 230} veil={0.38} />
        <SewTable t={t + 230} run={run} />
      </g>
      <Sleeve x={760} y={800} s={0.42} rot={-14} dx={run * 8} />
    </g>
  );
};

// P1S10: "Không gian mang cảm giác cô độc nhưng ấm áp, như một nơi trú ẩn của người phụ nữ" — wide, June sewing
export const P1S10: React.FC<ShotProps> = ({ t, len }) => {
  const pose = seated(t, [
    { f: 0, p: { armL: { a: 36, b: -46 }, armR: { a: 50, b: -56 }, headTilt: 2 } },
    { f: len * 0.5, p: { armR: { a: 56, b: -62 }, headTilt: 5 }, ease: easeOut },
    { f: len, p: { armR: { a: 50, b: -56 }, headTilt: 2 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 950], [len, 975]]), kf(t, [[0, 560], [len, 600]]), kf(t, [[0, 1.0], [len, 1.14]]))}>
      <SewingStudio t={t + 260} veil={0.5} />
      <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'tired'], [len * 0.6, 'neutral']]) }} rimId="rimR" shadow={0.5} />
      <SewTable t={t + 260} run={1} />
    </g>
  );
};

// P1S11: "đã dành cả đời để tạo ra vẻ đẹp cho người khác." — medium on June at the machine
export const P1S11: React.FC<ShotProps> = ({ t, len }) => {
  const pose = seated(t, [
    { f: 0, p: { yaw: 0.42, look: 0.6, armL: { a: 38, b: -48 }, armR: { a: 52, b: -58 } } },
    { f: len * 0.6, p: { headTilt: 4, look: 0.5 }, ease: easeOut },
    { f: len, p: { headTilt: 1 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 760], [len, 780]]), kf(t, [[0, 565], [len, 550]]), kf(t, [[0, 1.5], [len, 1.68]]))}>
      <SewingStudio t={t + 290} veil={0.48} />
      <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0.4} />
      <SewTable t={t + 290} run={1} />
    </g>
  );
};

// P1S12: "SFX xét BGM. SFX." — macro of the needle and the white seam
export const P1S12: React.FC<ShotProps> = ({ t, len }) => {
  const m = sewTop(0.5, 0.48);
  const needle = Math.sin(t * 2.2) * 6;
  return (
    <g transform={camT(kf(t, [[0, m.x - 40], [len, m.x + 26]]), kf(t, [[0, m.y - 14], [len, m.y - 2]]), kf(t, [[0, 2.8], [len, 3.0]]))}>
      <SewingStudio t={t + 310} veil={0.36} />
      <SewTable t={t + 310} run={1} />
      <line x1={m.x - 10} y1={m.y - 96} x2={m.x - 10} y2={m.y - 20 + needle} stroke="#D8D8E8" strokeWidth={4} />
      <line x1={m.x - 10} y1={m.y - 20 + needle} x2={m.x - 10} y2={m.y + 12} stroke="#F4F4FF" strokeWidth={2.4} opacity={0.8} />
    </g>
  );
};

// P1S13: "Tiếng máy may chạy đều. SFX." — handwheel and belt, steady rhythm
export const P1S13: React.FC<ShotProps> = ({ t, len }) => {
  const m = sewTop(0.5, 0.48);
  return (
    <g transform={camT(kf(t, [[0, m.x + 70], [len, m.x + 40]]), kf(t, [[0, m.y - 40], [len, m.y - 26]]), kf(t, [[0, 2.5], [len, 2.65]]))}>
      <SewingStudio t={t + 340} veil={0.36} />
      <SewTable t={t + 340} run={1} />
    </g>
  );
};

// P1S14: "Tiếng gió rít ngoài cửa." — wind outside the glass, snow flying sideways
export const P1S14: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 795], [len, 750]]), kf(t, [[0, 465], [len, 475]]), kf(t, [[0, 2.0], [len, 1.9]]))}>
    <SewingStudio t={t * 2.2 + 360} veil={0.42} lamp={0.85} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M ${610 + i * 70} ${430 + i * 40} q 40 -14 80 0`} stroke="#DCE9F2" strokeWidth={3} fill="none" opacity={0.25} strokeLinecap="round" />
    ))}
  </g>
);

// P1S15: "Tiếng kim loại của chiếc kéo chạm xuống bàn." — scissors landing on the table, settle wobble
export const P1S15: React.FC<ShotProps> = ({ t, len }) => {
  const s = sewTop(0.24, 0.6);
  const drop = clamp(t / 10);
  const y = lerp(s.y - 70, s.y, easeOut(drop)) + settle(t - 10, 6, 1.8, 7);
  const rot = lerp(-48, -24, easeOut(drop)) + settle(t - 10, 5, 1.6, 6);
  return (
    <g transform={camT(kf(t, [[0, s.x + 26], [len, s.x]]), kf(t, [[0, s.y - 20], [len, s.y - 34]]), kf(t, [[0, 2.65], [len, 2.8]]))}>
      <SewingStudio t={t + 390} veil={0.38} />
      <SewTable t={t + 390} scissors={false} />
      <Scissors x={s.x} y={y} s={1.05} rot={rot} />
    </g>
  );
};

// P1S16: "BGM. Piano chậm, độc tấu." — the studio wide from a lower angle, dust in the lamp beam
export const P1S16: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 930], [len, 990]]), kf(t, [[0, 600], [len, 580]]), kf(t, [[0, 1.22], [len, 1.12]]))}>
    <SewingStudio t={t + 420} veil={0.54} />
    <SewTable t={t + 420} run={0} />
  </g>
);

// P1S17: "Giai điệu buồn. Nhưng dịu dàng." — June in profile, warm lamp, tired but gentle
export const P1S17: React.FC<ShotProps> = ({ t, len }) => {
  const pose = seated(t, [
    { f: 0, p: { yaw: 0.55, look: 0.65, headTilt: 3, armL: { a: 30, b: -40 }, armR: { a: 46, b: -52 } } },
    { f: len * 0.55, p: { yaw: 0.5, look: 0.55, headTilt: 6 }, ease: easeIn },
    { f: len, p: { headTilt: 2, look: 0.5 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 760], [len, 790]]), kf(t, [[0, 545], [len, 535]]), kf(t, [[0, 1.55], [len, 1.72]]))}>
      <SewingStudio t={t + 450} veil={0.5} />
      <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'tired']]) }} rimId="rimR" shadow={0.45} />
      <SewTable t={t + 450} run={0} />
    </g>
  );
};

// P1S18: "Cận cảnh đôi tay June khâu đường chỉ cuối cùng." — hands stitching macro
export const P1S18: React.FC<ShotProps> = ({ t, len }) => {
  const m = sewTop(0.5, 0.48);
  const pull = easeOut(clamp((t - 20) / 26));
  return (
    <g transform={camT(kf(t, [[0, m.x - 10], [len, m.x + 16]]), kf(t, [[0, m.y + 10], [len, m.y + 2]]), kf(t, [[0, 2.9], [len, 3.05]]))}>
      <SewingStudio t={t + 480} veil={0.36} />
      <SewTable t={t + 480} scissors={false} />
      <Sleeve x={m.x - 34} y={m.y - 22} s={0.52} rot={-22} dx={pull * 26} />
      <Sleeve x={m.x + 64} y={m.y + 4} s={0.46} rot={4} dx={-pull * 24} />
      {/* last thread pulled through */}
      <path d={`M ${m.x - 10} ${m.y + 2} Q ${m.x + 14 + pull * 22} ${m.y - 8} ${m.x + 34 + pull * 34} ${m.y + 4}`} stroke="#E8D8B8" strokeWidth={2.6} fill="none" />
      <circle cx={m.x - 10} cy={m.y + 2} r={4} fill="#FFF3D6" />
    </g>
  );
};

// P1S19: "Cận cảnh những đầu ngón tay có nhiều vết kim đâm." — fingertip macro, tiny red pin marks
export const P1S19: React.FC<ShotProps> = ({ t, len }) => {
  const m = sewTop(0.5, 0.48);
  const tremble = Math.sin(t * 0.5) * 1.2;
  return (
    <g transform={camT(kf(t, [[0, m.x - 4], [len, m.x + 4]]), kf(t, [[0, m.y - 8], [len, m.y - 12]]), kf(t, [[0, 3.4], [len, 3.7]]))}>
      <SewingStudio t={t + 510} veil={0.34} />
      <g transform={`translate(${m.x} ${m.y - 6 + tremble})`}>
        {/* two fingertips entering from the left, pin marks scattered */}
        <ellipse cx={-70} cy={-16} rx={92} ry={40} fill={K.JUNE.skin} stroke={K.JUNE.line} strokeWidth={6} transform="rotate(-10 -70 -16)" />
        <ellipse cx={-46} cy={42} rx={76} ry={34} fill={K.JUNE.skinShade} stroke={K.JUNE.line} strokeWidth={6} transform="rotate(8 -46 42)" />
        {[[-40, -24], [-18, -6], [-74, 8], [-56, 44], [-28, 32], [-98, -28], [-84, 38], [-12, -34]].map(([px, py], i) => (
          <circle key={i} cx={px} cy={py} r={2.6} fill="#C84A5A" opacity={0.85} />
        ))}
        {[[-22, 28], [-70, -30], [-98, 12]].map(([px, py], i) => (
          <path key={i} d={`M ${px - 4} ${py} l 8 -3`} stroke="#A83A4A" strokeWidth={2} opacity={0.7} />
        ))}
      </g>
    </g>
  );
};

// P1S20: "Máy quay lướt qua những bức ảnh cưới mà khách hàng từng gửi cảm ơn." — pan across photo row
export const P1S20: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 1352], [len, 1082]]), kf(t, [[0, 388], [len, 384]]), kf(t, [[0, 2.0], [len, 2.05]]))}>
    <SewingStudio t={t + 540} veil={0.42} lamp={0.85} />
  </g>
);

// P1S21: "Một bức ảnh nhỏ của June thời trẻ, chụp trước một căn nhà chăm sóc trẻ em." — push in on her photo
export const P1S21: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 545], [len, SEW_JUNE_PHOTO.x + 2]]), kf(t, [[0, 432], [len, SEW_JUNE_PHOTO.y - 4]]), kf(t, [[0, 2.3], [len, 2.9]]))}>
    <SewingStudio t={t + 570} veil={0.42} lamp={0.8} />
  </g>
);

// P1S22: "Context. June. Đọc thoại." — over June's shoulder toward the dress
export const P1S22: React.FC<ShotProps> = ({ t, len }) => {
  const pose = seated(t, [
    { f: 0, p: { yaw: 0.6, look: 0.75, headTilt: 2 } },
    { f: len * 0.6, p: { headTilt: 4, look: 0.8 }, ease: easeOut },
    { f: len, p: { headTilt: 2 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1010], [len, 1050]]), kf(t, [[0, 575], [len, 555]]), kf(t, [[0, 1.42], [len, 1.55]]))}>
      <SewingStudio t={t + 600} veil={0.48} />
      <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0.4} />
      <SewTable t={t + 600} run={0} />
    </g>
  );
};

// P1S23: June (V.O.) "Người ta thường nói váy cưới phải thật hoàn hảo."
export const P1S23: React.FC<ShotProps> = ({ t, len }) => {
  const pose = seated(t, [
    { f: 0, p: { yaw: 0.5, look: 0.6, armL: { a: 32, b: -44 }, armR: { a: 46, b: -54 } } },
    { f: len * 0.5, p: { headTilt: 3, look: 0.7 }, ease: easeOut },
    { f: len, p: { headTilt: 1 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 800], [len, 830]]), kf(t, [[0, 560], [len, 545]]), kf(t, [[0, 1.48], [len, 1.62]]))}>
        <SewingStudio t={t + 630} veil={0.48} />
        <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0.4} />
        <SewTable t={t + 630} run={0} />
      </g>
      <K.Bubble t={t} text="Người ta thường nói váy cưới phải thật hoàn hảo." x={500} y={205} tx={640} ty={445} at={17} until={len + 4} fs={40} maxW={600} />
    </>
  );
};

// P1S24: "Đường chỉ không được lệch, vải không được nhăn." — close on the dress bodice and seams
export const P1S24: React.FC<ShotProps> = ({ t, len }) => (
  <>
    <g transform={camT(kf(t, [[0, 1320], [len, 1330]]), kf(t, [[0, 670], [len, 640]]), kf(t, [[0, 1.95], [len, 2.1]]))}>
      <SewingStudio t={t + 660} veil={0.46} lamp={0.9} />
    </g>
    <K.Bubble t={t} text="Đường chỉ không được lệch, vải không được nhăn." x={560} y={200} tx={900} ty={430} at={19} until={len + 4} fs={40} maxW={560} />
  </>
);

// P1S25: "Chẳng có chỗ nào được phép sai. June nhìn chiếc váy." — June's profile watching the dress
export const P1S25: React.FC<ShotProps> = ({ t, len }) => {
  const pose = seated(t, [
    { f: 0, p: { yaw: 0.62, look: 0.8, armL: { a: 30, b: -40 }, armR: { a: 42, b: -48 } } },
    { f: len * 0.6, p: { yaw: 0.72, look: 0.88, headTilt: 3 }, ease: easeOut },
    { f: len, p: { headTilt: 1 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 820], [len, 850]]), kf(t, [[0, 555], [len, 540]]), kf(t, [[0, 1.52], [len, 1.68]]))}>
        <SewingStudio t={t + 690} veil={0.48} />
        <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0.4} />
        <SewTable t={t + 690} run={0} />
      </g>
      <K.Bubble t={t} text="Chẳng có chỗ nào được phép sai." x={470} y={205} tx={630} ty={440} at={15} until={62} fs={40} maxW={540} />
    </>
  );
};

// P1S26: "Nhưng có lẽ chẳng ai cần một cuộc đời hoàn hảo." — reverse: June lit by the warm pendant
export const P1S26: React.FC<ShotProps> = ({ t, len }) => {
  const pose = seated(t, [
    { f: 0, p: { yaw: 0.3, look: 0.3, armL: { a: 34, b: -46 }, armR: { a: 50, b: -58 } } },
    { f: len * 0.55, p: { headTilt: 4, look: 0.4 }, ease: easeOut },
    { f: len, p: { headTilt: 1 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 850], [len, 800]]), kf(t, [[0, 550], [len, 565]]), kf(t, [[0, 1.66], [len, 1.52]]))}>
        <SewingStudio t={t + 720} veil={0.5} />
        <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [len * 0.5, 'neutral']]) }} rimId="rimR" shadow={0.45} />
        <SewTable t={t + 720} run={0} />
      </g>
      <K.Bubble t={t} text="Nhưng có lẽ chẳng ai cần một cuộc đời hoàn hảo." x={450} y={200} tx={610} ty={440} at={21} until={len + 4} fs={40} maxW={540} />
    </>
  );
};

// P1S27: "Người ta chỉ cần một nơi để trở về." — wide two-shot: June + the dress in warm light
export const P1S27: React.FC<ShotProps> = ({ t, len }) => {
  const pose = seated(t, [
    { f: 0, p: { yaw: 0.55, look: 0.75 } },
    { f: len * 0.6, p: { yaw: 0.6, look: 0.82, headTilt: 3 }, ease: easeOut },
    { f: len, p: { headTilt: 1 } },
  ]);
  return (
    <>
      <g transform={camT(kf(t, [[0, 1030], [len, 1080]]), kf(t, [[0, 575], [len, 555]]), kf(t, [[0, 1.16], [len, 1.26]]))}>
        <SewingStudio t={t + 750} veil={0.48} />
        <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} rimId="rimR" shadow={0.45} />
        <SewTable t={t + 750} run={0} />
      </g>
      <K.Bubble t={t} text="Người ta chỉ cần một nơi để trở về." x={500} y={190} tx={600} ty={430} at={31} until={len + 2} fs={42} maxW={520} />
    </>
  );
};

// P1S28: "Điện thoại rung. June nhìn đồng hồ." — phone buzzing on the table, June turns; wall clock insert feel
export const P1S28: React.FC<ShotProps> = ({ t, len }) => {
  const ph = sewTop(0.68, 0.62);
  const buzz = Math.sin(t * 2.8) * 4 * clamp(1 - t / (len * 0.7));
  const pose = seated(t, [
    { f: 0, p: { yaw: 0.3, look: 0.35, armL: { a: 32, b: -42 }, armR: { a: 44, b: -52 } } },
    { f: len * 0.4, p: { yaw: 0.55, look: 0.72, headTilt: 4 }, ease: easeOut },
    { f: len, p: { look: 0.6, headTilt: 2 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 880], [len, 960]]), kf(t, [[0, 700], [len, 620]]), kf(t, [[0, 1.9], [len, 1.62]]))}>
      <SewingStudio t={t + 780} veil={0.44} />
      <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'tired'], [len * 0.45, 'worried']]) }} rimId="rimR" shadow={0.4} />
      <SewTable t={t + 780} run={0} />
      {/* phone on the table, glowing and buzzing */}
      <g transform={`translate(${ph.x + buzz} ${ph.y - 6}) rotate(-8)`}>
        <ellipse cx={0} cy={6} rx={44} ry={10} fill="#000" opacity={0.35} />
        <rect x={-40} y={-72} width={80} height={144} rx={12} fill="#1E1A2C" stroke={K.INK} strokeWidth={4} />
        <rect x={-32} y={-60} width={64} height={120} rx={7} fill="#6FA8E0" opacity={0.9} />
        <path d="M -18 -28 q 18 -14 36 0 M -12 -14 q 12 -9 24 0" stroke="#F4F8FF" strokeWidth={4} fill="none" strokeLinecap="round" />
        <Glow x={0} y={-6} r={150} kind="cool" o={0.4} />
      </g>
    </g>
  );
};

// P1S29: "Cô đã làm việc suốt đêm. Cô định đứng dậy lấy nước, thì đột nhiên ôm ngực." — June rises, grabs her chest
export const P1S29: React.FC<ShotProps> = ({ t, len }) => {
  const rise = easeOut(clamp((t - 24) / 24));
  const clutch = easeOut(clamp((t - 70) / 14));
  const hit = camShake(t, 72, 10, 7);
  const pose = poseAt(
    t,
    [
      { f: 0, p: { yaw: 0.42, look: 0.5, legL: { a: 78, b: 56 }, legR: { a: 78, b: 56 }, armL: { a: 32, b: -44 }, armR: { a: 46, b: -54 } } },
      { f: 26, p: { y: SEAT.y - 34, yaw: 0.3, legL: { a: 40, b: 24 }, legR: { a: 44, b: 26 }, tilt: 4 }, ease: easeOut },
      { f: 48, p: { y: JUNE_STAND.y, yaw: 0.26, legL: { a: 4, b: 0 }, legR: { a: 8, b: 0 }, tilt: 0 }, ease: easeOut },
      { f: 70, p: { armL: { a: 66, b: -108 }, armR: { a: 70, b: -112 }, tilt: 8, headTilt: 8, expr: 'shock' }, ease: backOut },
      { f: 86, p: { tilt: 14, headTilt: 12, expr: 'shock', armL: { a: 70, b: -116 }, armR: { a: 74, b: -120 } }, ease: easeOut },
      { f: len, p: { tilt: 22, headTilt: 14, legL: { a: 14, b: 10 }, legR: { a: 18, b: 12 } } },
    ],
    { ...K.idle(JUNE_STAND.x, JUNE_STAND.y, JUNE_STAND.scale, { yaw: 0.4, look: 0.5, legL: { a: 78, b: 56 }, legR: { a: 78, b: 56 } }) },
  );
  // the harness pose swaps to the standing hip height as she rises
  const px = lerp(SEAT.x, JUNE_STAND.x, rise);
  const py = pose.y + (SEAT.y - JUNE_STAND.y) * 0;
  return (
    <g transform={camT(kf(t, [[0, 830], [len, 880]]) + hit.x, kf(t, [[0, 580], [len, 560]]) + hit.y * 0.6, kf(t, [[0, 1.45], [len, 1.62]]))}>
      <SewingStudio t={t + 810} veil={0.46} />
      <Hero look={K.JUNE} pose={{ ...pose, x: px, y: py, ...faceAt(t, [[0, 'tired'], [68, 'shock']]) }} rimId="rimR" shadow={0.45} />
      <SewTable t={t + 810} run={0} scissors={clutch < 0.6} />
      {/* pain flash lines at the chest */}
      {clutch > 0 ? (
        <g opacity={clutch * 0.85} transform={`translate(${px + 26} ${py - 96 * JUNE_STAND.scale})`}>
          {[-40, -16, 12, 36].map((a, i) => (
            <line key={i} x1={a * 0.4} y1={-30 - i * 3} x2={a} y2={-78 - i * 8} stroke="#FF8A7A" strokeWidth={5} strokeLinecap="round" />
          ))}
        </g>
      ) : null}
    </g>
  );
};

// P1S30: "Chiếc kéo rơi xuống sàn. June ngã cạnh bàn máy." — scissors fall; June collapses beside the table
export const P1S30: React.FC<ShotProps> = ({ t, len }) => {
  const sc0 = sewTop(0.24, 0.6);
  const fall = clamp((t - 4) / 24);
  const onFloor = { x: 560, y: 900 };
  const sx = lerp(sc0.x, onFloor.x, easeIn(fall));
  const sy = lerp(sc0.y, onFloor.y, easeIn(fall));
  const srot = lerp(-24, 210, easeIn(fall));
  const hit = camShake(t, 28, 10, 9);
  const drop = easeIn(clamp((t - 40) / 44));
  const pose = poseAt(
    t,
    [
      { f: 0, p: { ...K.idle(JUNE_STAND.x, JUNE_STAND.y - 6, JUNE_STAND.scale, { yaw: 0.3, tilt: 16, headTilt: 10, expr: 'shock', armL: { a: 70, b: -116 }, armR: { a: 74, b: -120 }, legL: { a: 12, b: 8 }, legR: { a: 16, b: 10 } }) } },
      { f: 40, p: { tilt: 26, y: JUNE_STAND.y + 6 }, ease: easeIn },
      { f: 84, p: { x: JUNE_STAND.x - 90, y: 742, tilt: 82, spin: 0, headTilt: 30, legL: { a: 60, b: 30 }, legR: { a: 70, b: 40 }, armL: { a: 40, b: -30 }, armR: { a: 30, b: -20 } }, ease: easeIn },
      { f: len, p: { tilt: 84, headTilt: 34 } },
    ],
    K.idle(JUNE_STAND.x, JUNE_STAND.y, JUNE_STAND.scale),
  );
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 870]]) + hit.x, kf(t, [[0, 590], [len, 620]]) + hit.y * 0.5, kf(t, [[0, 1.28], [len, 1.38]]))}>
      <SewingStudio t={t + 840} veil={0.48} />
      <Hero look={K.JUNE} pose={{ ...pose, ...faceAt(t, [[0, 'shock'], [len * 0.7, 'tired']]) }} rimId="rimR" shadow={0.45} />
      <SewTable t={t + 840} run={0} scissors={false} />
      <Scissors x={sx} y={sy} s={1.15} rot={srot} />
      {fall >= 1 ? <ellipse cx={onFloor.x + 10} cy={onFloor.y + 8} rx={54} ry={9} fill="#000" opacity={0.35} /> : null}
    </g>
  );
};

// P1S31: "Màn hình điện thoại sáng lên. Cô gọi đến không được trả lời. Cắt đen."
export const P1S31: React.FC<ShotProps> = ({ t, len }) => {
  const ph = sewTop(0.68, 0.62);
  const flick = 0.75 + Math.sin(t * 0.5) * 0.12;
  return (
    <>
      <g transform={camT(kf(t, [[0, ph.x - 10], [len, ph.x + 6]]), kf(t, [[0, ph.y - 18], [len, ph.y - 34]]), kf(t, [[0, 2.0], [len, 2.35]]))}>
        <SewingStudio t={t + 870} veil={0.5} lamp={0.7} />
        <SewTable t={t + 870} run={0} scissors={false} />
        {/* fallen phone on the table, screen blaring, unanswered */}
        <g transform={`translate(${ph.x} ${ph.y - 8}) rotate(-14)`}>
          <rect x={-60} y={-108} width={120} height={216} rx={18} fill="#1E1A2C" stroke={K.INK} strokeWidth={5} />
          <rect x={-50} y={-92} width={100} height={184} rx={10} fill="#8FC4F2" opacity={flick} />
          <rect x={-50} y={-92} width={100} height={184} rx={10} fill="#FFFFFF" opacity={0.25 * flick} />
          {/* ringing wave arcs */}
          {[0, 1, 2].map((i) => {
            const k = (t * 0.06 + i * 0.33) % 1;
            return <circle key={i} cx={0} cy={-20} r={36 + k * 76} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={(1 - k) * 0.5} />;
          })}
          <text x={0} y={-24} textAnchor="middle" fontFamily="'Segoe Print','Comic Sans MS',cursive" fontSize={22} fontWeight={700} fill="#1A2238">Cuộc gọi</text>
          <text x={0} y={4} textAnchor="middle" fontFamily="'Segoe Print','Comic Sans MS',cursive" fontSize={22} fontWeight={700} fill="#1A2238">nhỡ</text>
          <circle cx={0} cy={46} r={18} fill="#D84A5A" />
          <path d="M -7 46 l 14 0" stroke="#FFF" strokeWidth={4} strokeLinecap="round" />
          <Glow x={0} y={-10} r={260} kind="cool" o={0.5 * flick} />
        </g>
      </g>
      {/* fade to black: "Cắt đen." */}
      <rect x={0} y={0} width={1920} height={1080} fill="#08060E" opacity={clamp((t - (len - 26)) / 22)} />
    </>
  );
};
