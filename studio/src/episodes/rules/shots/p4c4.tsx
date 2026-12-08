import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p4c4 — the cliffhanger. P4S29–P4S37.
// The rules are "over" (Tuesday 6:55 AM at the gate): thầy Hùng nods Minh through, Minh breathes
// easy — then Tùng sprints in waving a bánh mì kẹp thịt, and the sandwich itself VÉO!s into the
// trash can. Both boys freeze and slowly look up at the PA speaker on the flagpole: the red
// signal light blinks and the principal's voice booms — episode ends hanging.
//
// DESIGN NOTE
// Set: Gate (sky 'morning', open=1) — wall + gate doors, guard post left (x≈160–380),
// flagpole + PA horn + red signal light at x=1560 (horn mouth ≈ world (1560,190)),
// trash can at (1360,830) with rim ≈ (1360,676). Ground line for actors ≈ y 860–880.
// Depth layers: Gate bg → props (sandwich, milk carton, notebook) → actors → GateFg grass.
// Blocking: THAY guard post (340,815); MINH mid-left (780,860) holding milk carton;
// TUNG enters from off-screen right, stops at (980,860) facing left toward Minh.
// Sandwich arc: Tùng hand → trash can (1360,676), passing right of both boys.
// Camera: motivated only — push on the nod, drift on the breath, pan with the runner,
// push on the raised sandwich, whip-pan follow the flying bánh, tilt up with the gaze,
// final slow push on the speaker.
// Keyframe budget: every shot ≥3 moving elements (pose keys, prop arcs, camera drift,
// blink, particles).

const {
  Gate, BanhMi, MilkCarton, Say, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut,
  backOut, poseAt, faceAt, walkPose, handWorld, idle,
  MINH, TUNG, THAY, INK, Hero,
} = K;

const GY = 880; // ground y for standing actors

// ---------- P4S29: thầy Hùng khẽ gật đầu ----------
// Medium on THAY at the guard post. One slow nod (down-up), notebook in left hand,
// gaze tracking Minh off-screen right. Camera: gentle push-in.
export const P4S29: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: idle(340, GY - 133, 0.95, { yaw: 0.35, look: 0.45, armL: { a: 25, b: -35 }, armR: { a: 10, b: -8 } }) },
    { f: 22, p: { headTilt: 12, yaw: 0.42 } },
    { f: 44, p: { headTilt: -3, yaw: 0.4 } },
    { f: len, p: { headTilt: 0 } },
  ]);
  const full = { ...pose, ...faceAt(t, [[0, 'neutral'], [len * 0.5, 'happy'], [len, 'neutral']]) };
  const hp = handWorld(full, 'L');
  return (
    <g transform={camT(kf(t, [[0, 450], [len, 445]]), kf(t, [[0, 650], [len, 645]]), kf(t, [[0, 1.15], [len, 1.25]]))}>
      <Gate t={t} id="gt29" open={1} />
      <Hero look={THAY} pose={full} rimId="rimL" shadow={0.5} />
      {/* notebook in hand */}
      <g transform={`translate(${hp.x - 14} ${hp.y + 26}) rotate(-14)`}>
        <rect x={-26} y={-18} width={52} height={36} rx={4} fill="#6E5238" stroke={INK} strokeWidth={4} />
        <rect x={-20} y={-12} width={40} height={24} rx={2} fill={K.PAPER} stroke={INK} strokeWidth={2.5} />
        <line x1={-14} y1={-6} x2={14} y2={-6} stroke="#8A93AE" strokeWidth={3} />
        <line x1={-14} y1={0} x2={10} y2={0} stroke="#8A93AE" strokeWidth={3} />
      </g>
    </g>
  );
};

// ---------- P4S30: Minh thở phào ----------
// Medium on MINH: relieved breath (chest rise/fall), milk carton in left hand,
// small exhale puff. Camera: slow drift-in.
export const P4S30: React.FC<ShotProps> = ({ t, len }) => {
  const breath = Math.sin(t * 0.16) * 3 * clamp((t - 8) / 20);
  const pose = poseAt(t, [
    { f: 0, p: idle(780, 740, 1.0, { yaw: 0.3, look: 0.4, armL: { a: 30, b: -40 }, armR: { a: 10, b: -8 } }) },
    { f: len * 0.5, p: { yaw: 0.42, look: 0.55 } },
    { f: len, p: { headTilt: 4 } },
  ]);
  const full = { ...pose, y: pose.y + breath, ...faceAt(t, [[0, 'neutral'], [len * 0.35, 'happy'], [len, 'happy']]) };
  const hp = handWorld(full, 'L');
  const ex = t > len * 0.55 ? clamp((t - len * 0.55) / 20) : 0;
  return (
    <g transform={camT(kf(t, [[0, 830], [len, 800]]), kf(t, [[0, 620], [len, 605]]), kf(t, [[0, 1.1], [len, 1.2]]))}>
      <Gate t={t} id="gt30" open={1} />
      <Hero look={MINH} pose={full} rimId="rimR" shadow={0.5} />
      <g transform={`translate(${hp.x - 16} ${hp.y + 20}) rotate(-18)`}>
        <MilkCarton x={0} y={0} s={0.8} />
      </g>
      {ex > 0 ? (
        <circle cx={full.x + 80} cy={full.y - 170 - ex * 26} r={10 + ex * 14} fill="#FFFFFF" opacity={(1 - ex) * 0.35} />
      ) : null}
    </g>
  );
};

// ---------- P4S31: "Cuối cùng cũng hết phép rồi." + Tùng chạy tới ----------
// Wide two-shot: MINH relaxed left-of-centre, Tùng sprints in from off-screen right
// during the last third. Camera: slow pan right following the runner.
export const P4S31: React.FC<ShotProps> = ({ t, len }) => {
  const enter = easeIn(clamp((t - 78) / 58));
  const tx = lerp(2050, 1000, enter);
  const tung = walkPose(tx, (Math.abs(tx - 2050) / (115 * 0.95)) * Math.PI, GY, 0.95, { yaw: -0.3, look: -0.5 }, -1);
  const minh = poseAt(t, [
    { f: 0, p: idle(780, 740, 1.0, { yaw: 0.45, look: 0.6, armL: { a: 30, b: -40 }, armR: { a: 8, b: -8 } }) },
    { f: len, p: { yaw: 0.5, look: 0.7, headTilt: 3 } },
  ]);
  const fullMinh = { ...minh, ...faceAt(t, [[0, 'happy'], [len * 0.6, 'neutral'], [len, 'neutral']]) };
  const hp = handWorld(fullMinh, 'L');
  return (
    <g transform={camT(kf(t, [[0, 1150], [len, 1210]]), 640, kf(t, [[0, 0.95], [len, 1.0]]))}>
      <Gate t={t} id="gt31" open={1} />
      <Hero look={MINH} pose={fullMinh} rimId="rimR" shadow={0.5} />
      <g transform={`translate(${hp.x - 16} ${hp.y + 20}) rotate(-18)`}>
        <MilkCarton x={0} y={0} s={0.8} />
      </g>
      {t > 70 ? <Hero look={TUNG} pose={{ ...tung, ...faceAt(t, [[0, 'happy'], [len, 'happy']]) }} rimId="rimL" shadow={0.45} /> : null}
      {/* speed lines behind the runner */}
      {t > 78 && t < 132 ? [0, 1, 2].map((i) => (
        <line key={i} x1={tx - 90 - i * 34} y1={620 + i * 42} x2={tx - 190 - i * 60} y2={620 + i * 42}
          stroke="#FFE9B0" strokeWidth={6} strokeLinecap="round" opacity={0.55 * (1 - (t - 78) / 60)} />
      )) : null}
      <GateFg />
    </g>
  );
};

// ---------- P4S32: Tùng hớn hở giơ cao bánh mì ----------
// Tùng skids to a stop then thrusts the sandwich sky-high, huge grin. Sandwich arcs
// from hand level to above his head. Camera pushes toward the raised sandwich.
export const P4S32: React.FC<ShotProps> = ({ t, len }) => {
  const tung = poseAt(t, [
    { f: 0, p: { ...walkPose(1000, 40, GY, 0.95, { yaw: -0.4, look: -0.6 }, -1), x: 1010 } },
    { f: 30, p: { x: 985, legL: { a: -8, b: 0 }, legR: { a: 8, b: 0 }, yaw: -0.35, look: -0.55 } },
    { f: 55, p: { x: 972, armR: { a: -150, b: -15 }, armL: { a: 15, b: -12 }, headTilt: -4 } },
    { f: len, p: { armR: { a: -155, b: -12 } } },
  ]);
  const hop = t > 35 ? Math.abs(Math.sin((t - 35) * 0.45)) * 10 * clamp(1 - (t - 80) / 25) : 0;
  const tungPose = { ...tung, y: tung.y - hop, ...faceAt(t, [[0, 'happy'], [len, 'smug']]) };
  // sandwich rises from hand to overhead
  const lift = easeOut(backOut(clamp((t - 30) / 26)));
  const miX = lerp(1030, 915, lift) + Math.sin(t * 0.3) * 4;
  const miY = lerp(700, 452, lift);
  const minh = poseAt(t, [
    { f: 0, p: idle(780, 740, 1.0, { yaw: 0.4, look: 0.5, armL: { a: 30, b: -40 }, armR: { a: 10, b: -8 } }) },
    { f: len, p: { yaw: 0.5, look: 0.7, headTilt: 3 } },
  ]);
  const minhPose = { ...minh, ...faceAt(t, [[0, 'neutral'], [len * 0.5, 'happy'], [len, 'happy']]) };
  const hp = handWorld(minhPose, 'L');
  return (
    <g transform={camT(kf(t, [[0, 1050], [len, 1010]]), kf(t, [[0, 620], [len, 560]]), kf(t, [[0, 0.98], [len, 1.1]]))}>
      <Gate t={t} id="gt32" open={1} />
      <Hero look={MINH} pose={minhPose} rimId="rimR" shadow={0.5} />
      <g transform={`translate(${hp.x - 16} ${hp.y + 20}) rotate(-18)`}>
        <MilkCarton x={0} y={0} s={0.8} />
      </g>
      <Hero look={TUNG} pose={tungPose} rimId="rimL" shadow={0.45} />
      <BanhMi x={miX} y={miY} s={0.72} rot={-12 + Math.sin(t * 0.25) * 5} />
      <GateFg />
    </g>
  );
};

// ---------- P4S33: "Ê Minh, / tự do rồi, / ăn miếng không?" ----------
// Tùng offers the sandwich toward Minh — three quick Say beats. Sandwich arcs down
// into the offer position. Camera holds two-shot with slight push.
export const P4S33: React.FC<ShotProps> = ({ t, len }) => {
  const tung = poseAt(t, [
    { f: 0, p: idle(972, 747, 0.95, { facing: -1, yaw: -0.35, look: -0.6, armL: { a: 15, b: -12 }, armR: { a: -150, b: -12 } }) },
    { f: 18, p: { armR: { a: -95, b: -20 }, yaw: -0.45, look: -0.7, headTilt: 3 } },
    { f: len, p: { armR: { a: -88, b: -24 } } },
  ]);
  const tungPose = { ...tung, y: tung.y - Math.abs(Math.sin(t * 0.4)) * 6, ...faceAt(t, [[0, 'happy'], [len * 0.6, 'smug'], [len, 'happy']]) };
  // sandwich: overhead → offer toward Minh
  const offer = easeOut(clamp((t - 10) / 24));
  const miX = lerp(915, 855, offer) + Math.sin(t * 0.35) * 4;
  const miY = lerp(452, 628, offer);
  const minh = poseAt(t, [
    { f: 0, p: idle(780, 740, 1.0, { yaw: 0.4, look: 0.5, armL: { a: 30, b: -40 }, armR: { a: 10, b: -8 } }) },
    { f: len, p: { yaw: 0.5, look: 0.7, headTilt: 3 } },
  ]);
  const minhPose = { ...minh, ...faceAt(t, [[0, 'neutral'], [len * 0.4, 'happy'], [len * 0.85, 'neutral']]) };
  const hp = handWorld(minhPose, 'L');
  const headTop = { x: tungPose.x + tungPose.yaw * 8, y: tungPose.y - 176 * tungPose.scale - 40 };
  return (
    <g transform={camT(kf(t, [[0, 1030], [len, 990]]), kf(t, [[0, 580], [len, 560]]), kf(t, [[0, 1.05], [len, 1.12]]))}>
      <Gate t={t} id="gt33" open={1} />
      <Hero look={MINH} pose={minhPose} rimId="rimR" shadow={0.5} />
      <g transform={`translate(${hp.x - 16} ${hp.y + 20}) rotate(-18)`}>
        <MilkCarton x={0} y={0} s={0.8} />
      </g>
      <Hero look={TUNG} pose={tungPose} rimId="rimL" shadow={0.45} />
      <BanhMi x={miX} y={miY} s={0.72} rot={lerp(-10, 18, offer) + Math.sin(t * 0.3) * 4} />
      {/* Tùng's three quick lines — tail on his head */}
      <Say x={640} y={330} tx={headTop.x} ty={headTop.y} text="Ê Minh!" at={14} until={34} t={t} fs={42} />
      <Say x={700} y={300} tx={headTop.x} ty={headTop.y} text="Tự do rồi!" at={37} until={57} t={t} fs={42} />
      <Say x={780} y={345} tx={headTop.x} ty={headTop.y} text="Ăn miếng không?" at={62} until={86} t={t} fs={40} maxW={480} />
      <GateFg />
    </g>
  );
};

// ---------- P4S34: bánh lên miệng → VÉO! ----------
// Tùng pulls the sandwich back to his own mouth; it trembles, then VÉO! — a star
// burst at the sandwich on the last beat. Camera pushes toward the mouth.
export const P4S34: React.FC<ShotProps> = ({ t, len }) => {
  const tung = poseAt(t, [
    { f: 0, p: idle(972, 747, 0.95, { facing: -1, yaw: -0.35, look: -0.5, armL: { a: 15, b: -12 }, armR: { a: -88, b: -24 } }) },
    { f: 30, p: { armR: { a: -70, b: -38 }, yaw: -0.3, look: -0.4, headTilt: 4 } },
    { f: 56, p: { armR: { a: -62, b: -44 }, headTilt: 6 } },
    { f: 84, p: { armR: { a: -58, b: -46 }, headTilt: 8, ...faceAt(t, [[0, 'happy'], [82, 'shock'], [len, 'shock']]) } },
    { f: len, p: {} },
  ]);
  const tungPose = { ...tung, ...faceAt(t, [[0, 'happy'], [82, 'shock'], [len, 'shock']]) };
  // sandwich: offer → Tùng's mouth, trembling at the end
  const toMouth = easeInOut(clamp((t - 6) / 50));
  let miX = lerp(855, 968, toMouth);
  let miY = lerp(628, 600, toMouth);
  const tremble = t > 60 ? clamp((t - 60) / 22) : 0;
  miX += Math.sin(t * 2.3) * 2.5 * tremble;
  miY += Math.cos(t * 1.9) * 2 * tremble;
  const veo = t > 84 ? backOut(clamp((t - 84) / 10)) : 0;
  const minh = poseAt(t, [
    { f: 0, p: idle(780, 740, 1.0, { yaw: 0.45, look: 0.6, armL: { a: 30, b: -40 }, armR: { a: 10, b: -8 } }) },
    { f: len * 0.7, p: { yaw: 0.55, look: 0.75 } },
    { f: len, p: { headTilt: 5 } },
  ]);
  const minhPose = { ...minh, ...faceAt(t, [[0, 'neutral'], [len * 0.75, 'shock'], [len, 'shock']]) };
  const hp = handWorld(minhPose, 'L');
  return (
    <g transform={camT(kf(t, [[0, 1020], [len, 975]]), kf(t, [[0, 570], [len, 545]]), kf(t, [[0, 1.08], [len, 1.22]]))}>
      <Gate t={t} id="gt34" open={1} />
      <Hero look={MINH} pose={minhPose} rimId="rimR" shadow={0.5} />
      <g transform={`translate(${hp.x - 16} ${hp.y + 20}) rotate(-18)`}>
        <MilkCarton x={0} y={0} s={0.8} />
      </g>
      <Hero look={TUNG} pose={tungPose} rimId="rimL" shadow={0.45} />
      {t < 90 ? <BanhMi x={miX} y={miY} s={0.7} rot={-8 + Math.sin(t * 0.3) * 3} /> : null}
      {/* VÉO! star burst at the sandwich */}
      {veo > 0 ? (
        <g transform={`translate(${miX} ${miY - 60}) scale(${veo})`} opacity={clamp(1 - (t - 94) / 8)}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i / 8) * Math.PI * 2;
            return <line key={i} x1={Math.cos(a) * 22} y1={Math.sin(a) * 22} x2={Math.cos(a) * 46} y2={Math.sin(a) * 46}
              stroke={i % 2 ? '#FF4A3D' : '#FFE9B0'} strokeWidth={7} strokeLinecap="round" />;
          })}
          <text x={0} y={14} textAnchor="middle" fontFamily="'Segoe Print',cursive" fontSize={46} fontWeight={700}
            fill="#FF4A3D" stroke={INK} strokeWidth={6} paintOrder="stroke">VÉO!</text>
        </g>
      ) : null}
      <GateFg />
    </g>
  );
};

// ---------- P4S35: bánh tự bay vào thùng rác ----------
// The sandwich rockets out of Tùng's hand in an arc into the trash can. Camera
// whip-pans right with it, settles on can + frozen boys. Both react in shock.
export const P4S35: React.FC<ShotProps> = ({ t, len }) => {
  // launch right after the cut (the "véo" lands on the seam)
  const u = clamp((t - 4) / 96);
  const ue = easeInOut(u);
  const P0 = { x: 968, y: 600 };
  const C = { x: (P0.x + 1360) / 2, y: Math.min(P0.y, 676) - 300 };
  const P1 = { x: 1360, y: 676 };
  const q = (a: number, b: number, c: number, uu: number) =>
    (1 - uu) * (1 - uu) * a + 2 * (1 - uu) * uu * b + uu * uu * c;
  const miX = q(P0.x, C.x, P1.x, ue);
  const miY = q(P0.y, C.y, P1.y, ue);
  const miRot = ue * 560;
  const landed = ue >= 0.97;
  const landK = landed ? clamp((t - 100) / 16) : 0;
  // frozen boys
  const tung = poseAt(t, [
    { f: 0, p: idle(972, 747, 0.95, { facing: -1, yaw: -0.35, look: -0.3, armL: { a: 15, b: -12 }, armR: { a: -62, b: -44 } }) },
    { f: 8, p: { armR: { a: -115, b: -22 }, headTilt: 7 } },
    { f: len, p: {} },
  ]);
  const tungPose = { ...tung, ...faceAt(t, [[0, 'happy'], [6, 'shock'], [len, 'shock']]) };
  const minh = poseAt(t, [
    { f: 0, p: idle(780, 740, 1.0, { yaw: 0.45, look: 0.6, armL: { a: 30, b: -40 }, armR: { a: 10, b: -8 } }) },
    { f: 12, p: { yaw: 0.7, look: 0.9, headTilt: 6, armR: { a: 30, b: -25 } } },
    { f: len, p: {} },
  ]);
  const minhPose = { ...minh, ...faceAt(t, [[0, 'neutral'], [14, 'shock'], [len, 'shock']]) };
  const hp = handWorld(minhPose, 'L');
  const cx = kf(t, [[0, 1020], [45, 1180], [105, 1340], [len, 1300]]);
  const cy = kf(t, [[0, 575], [105, 645], [len, 625]]);
  const zoom = kf(t, [[0, 1.2], [50, 1.32], [len, 1.18]]);
  return (
    <g transform={camT(cx, cy, zoom)}>
      <Gate t={t} id="gt35" open={1} />
      <Hero look={MINH} pose={minhPose} rimId="rimR" shadow={0.5} />
      <g transform={`translate(${hp.x - 16} ${hp.y + 20}) rotate(-18)`}>
        <MilkCarton x={0} y={0} s={0.8} />
      </g>
      <Hero look={TUNG} pose={tungPose} rimId="rimL" shadow={0.45} />
      {/* sandwich in flight: trail ghosts + speed lines */}
      {!landed && u > 0 ? (
        <g>
          {[0.14, 0.28].map((back, i) => {
            const uu = Math.max(0, ue - back);
            if (uu <= 0) return null;
            const gx = q(P0.x, C.x, P1.x, uu);
            const gy = q(P0.y, C.y, P1.y, uu);
            return <BanhMi key={i} x={gx} y={gy} s={0.55} rot={uu * 560} />;
          })}
          {[0, 1, 2].map((i) => (
            <line key={i} x1={miX - 80 - i * 30} y1={miY - 20 + i * 20} x2={miX - 180 - i * 46} y2={miY - 20 + i * 20}
              stroke="#FFE9B0" strokeWidth={5} strokeLinecap="round" opacity={0.5 * clamp(u * 4)} />
          ))}
          <path d={`M ${P0.x} ${P0.y - 30} Q ${C.x} ${C.y - 40} ${miX} ${miY - 20}`} fill="none"
            stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" opacity={0.22 * clamp(u * 5)} />
        </g>
      ) : null}
      {u > 0 && u < 0.98 ? <BanhMi x={miX} y={miY} s={0.7} rot={miRot} /> : null}
      {/* landing: crumbs + "bịch" pop at the can */}
      {landK > 0 && landK < 1 ? (
        <g transform={`translate(1360 668)`}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = -Math.PI / 2 + (i - 2.5) * 0.5;
            const d = 24 + i * 9 * landK;
            return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d * 0.7 - landK * 26} r={4 + (i % 3)}
              fill={i % 2 ? '#E8B96A' : '#7FA86A'} opacity={1 - landK} />;
          })}
          <g opacity={1 - landK} transform={`scale(${0.4 + backOut(landK) * 0.6})`}>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const a = (i / 6) * Math.PI * 2;
              return <line key={i} x1={Math.cos(a) * 20} y1={Math.sin(a) * 20} x2={Math.cos(a) * 44} y2={Math.sin(a) * 44}
                stroke="#FFE9B0" strokeWidth={6} strokeLinecap="round" />;
            })}
          </g>
        </g>
      ) : null}
      {/* sandwich tail sinking into the can */}
      {landed ? (
        <g transform={`translate(1360 ${676 - landK * 60}) rotate(-30)`} opacity={clamp(1 - landK * 1.5)}>
          <BanhMi x={0} y={0} s={0.55} rot={0} />
        </g>
      ) : null}
      <GateFg />
    </g>
  );
};

// ---------- P4S36: đứng hình → ngước nhìn loa ----------
// Both frozen in shock, then heads slowly tilt up toward the PA speaker on the flagpole.
// Camera pans up-right following their gaze (motivated). Alarm light starts blinking
// as they look up (ramped alarm prop).
export const P4S36: React.FC<ShotProps> = ({ t, len }) => {
  const lookUp = easeInOut(clamp((t - 55) / 85));
  const tung = poseAt(t, [
    { f: 0, p: idle(972, 747, 0.95, { facing: -1, yaw: -0.35, look: 0.1, armL: { a: 15, b: -12 }, armR: { a: -115, b: -22 } }) },
    { f: 55, p: { headTilt: -3, look: 0.2 } },
    { f: len, p: { headTilt: -20, yaw: -0.15, look: 0.4, tilt: -3, armL: { a: 30, b: -20 }, armR: { a: -60, b: -35 } } },
  ]);
  const tungPose = { ...tung, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) };
  const minh = poseAt(t, [
    { f: 0, p: idle(780, 740, 1.0, { yaw: 0.7, look: 0.9, armL: { a: 30, b: -40 }, armR: { a: 30, b: -25 } }) },
    { f: 55, p: { headTilt: -3, look: 0.7 } },
    { f: len, p: { headTilt: -20, yaw: 0.4, look: 0.5, tilt: -2, armL: { a: 35, b: -28 }, armR: { a: 20, b: -15 } } },
  ]);
  const minhPose = { ...minh, ...faceAt(t, [[0, 'shock'], [len, 'shock']]) };
  const hp = handWorld(minhPose, 'L');
  const cx = kf(t, [[0, 1080], [len, 1330]]);
  const cy = kf(t, [[0, 650], [len, 430]]);
  const zoom = kf(t, [[0, 1.0], [len, 1.25]]);
  const alarmRamp = clamp((t - 95) / 25);
  return (
    <g transform={camT(cx, cy, zoom)}>
      <Gate t={t} id="gt36" open={1} alarm={alarmRamp} />
      <Hero look={MINH} pose={minhPose} rimId="rimR" shadow={0.5} />
      <g transform={`translate(${hp.x - 16} ${hp.y + 20}) rotate(-18)`}>
        <MilkCarton x={0} y={0} s={0.8} />
      </g>
      <Hero look={TUNG} pose={tungPose} rimId="rimL" shadow={0.45} />
      {/* faint dotted sight-line from the boys toward the horn as they look up */}
      {lookUp > 0.3 ? (
        <path d={`M 1000 ${660 - lookUp * 60} Q 1250 ${560 - lookUp * 160} 1520 210`} fill="none"
          stroke="#FFE9B0" strokeWidth={4} strokeDasharray="2 16" strokeLinecap="round" opacity={lookUp * 0.4} />
      ) : null}
      <GateFg />
    </g>
  );
};

// ---------- P4S37: đèn đỏ nhấp nháy + giọng hiệu trưởng — cliffhanger ----------
// FINAL SHOT. Slow push on the PA speaker: red signal light blinking (alarm=1),
// sound arcs pulsing from the horn, both boys small below with heads tilted up,
// frozen. Ends hanging — no title card, no answer.
export const P4S37: React.FC<ShotProps> = ({ t, len }) => {
  const settleUp = easeInOut(clamp((t - 8) / 50));
  const headUp = -20 - settleUp * 3;
  const tung = {
    ...idle(972, 747, 0.95, { facing: -1, yaw: -0.15, look: 0.4, headTilt: headUp, tilt: -3, armL: { a: 30, b: -20 }, armR: { a: -60, b: -35 } }),
    ...faceAt(t, [[0, 'shock'], [len * 0.7, 'worried'], [len, 'worried']]),
  };
  const minh = {
    ...idle(780, 740, 1.0, { yaw: 0.4, look: 0.5, headTilt: headUp, tilt: -2, armL: { a: 35, b: -28 }, armR: { a: 20, b: -15 } }),
    ...faceAt(t, [[0, 'shock'], [len * 0.7, 'worried'], [len, 'worried']]),
  };
  const hp = handWorld(minh, 'L');
  const cx = kf(t, [[0, 1300], [len, 1390]]);
  const cy = kf(t, [[0, 470], [len, 385]]);
  const zoom = kf(t, [[0, 1.25], [len, 1.4]]);
  // sound arcs from the horn mouth, pulsing with the blink
  const blink = Math.sin(t * 0.9) > 0 ? 1 : 0.2;
  return (
    <g transform={camT(cx, cy, zoom)}>
      <Gate t={t} id="gt37" open={1} alarm={1} />
      <Hero look={MINH} pose={minh} rimId="rimR" shadow={0.5} />
      <g transform={`translate(${hp.x - 16} ${hp.y + 20}) rotate(-18)`}>
        <MilkCarton x={0} y={0} s={0.8} />
      </g>
      <Hero look={TUNG} pose={tung} rimId="rimL" shadow={0.45} />
      {/* principal's voice: warm arcs radiating left from the horn */}
      {[0, 1, 2].map((i) => {
        const r = 70 + i * 48 + Math.sin(t * 0.9 + i * 1.7) * 8;
        const a0 = Math.PI * 0.62, a1 = Math.PI * 1.18;
        const x0 = 1560 + Math.cos(a0) * r, y0 = 185 + Math.sin(a0) * r;
        const x1 = 1560 + Math.cos(a1) * r, y1 = 185 + Math.sin(a1) * r;
        return (
          <path key={i} d={`M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`}
            fill="none" stroke="#FFD9A0" strokeWidth={7 - i} strokeLinecap="round"
            opacity={blink * (0.5 - i * 0.12)} />
        );
      })}
      {/* red edge pulse synced to the signal light */}
      <rect x={-60} y={-60} width={2040} height={1200} fill="none" stroke="#FF4A3D" strokeWidth={26}
        opacity={blink * 0.1} rx={40} />
      <GateFg />
    </g>
  );
};

// dark grass silhouettes for depth (foreground layer)
const GateFg: React.FC = () => (
  <g opacity={0.85}>
    <g transform="translate(90 1090)">
      <path d="M 0 0 q 8 -52 26 -78 M 26 0 q 4 -44 -12 -66 M -18 0 q -8 -46 -26 -64" stroke="#141126" strokeWidth={10} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={8} rx={130} ry={24} fill="#141126" opacity={0.6} />
    </g>
    <g transform="translate(1840 1100) scale(-1 1)">
      <path d="M 0 0 q 8 -52 26 -78 M 26 0 q 4 -44 -12 -66 M -18 0 q -8 -46 -26 -64" stroke="#141126" strokeWidth={10} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={8} rx={130} ry={24} fill="#141126" opacity={0.6} />
    </g>
  </g>
);

export const p4c4Shots: ShotMap = {
  P4S29, P4S30, P4S31, P4S32, P4S33, P4S34, P4S35, P4S36, P4S37,
};
