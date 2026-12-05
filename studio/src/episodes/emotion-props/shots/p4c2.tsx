import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p4c2 — the shout. P4S13–P4S21 (~24 s).
// "Sam!" → "Stop pretending your wrist doesn't hurt!" — half the table turns,
// kids snicker, Sam freezes back-to-camera. ME unloads: two days no right hand,
// scared of losing spot, more scared of letting everyone down.

const {
  ME, SAM, MAYA, Cafeteria, CafTable, WatchProp, Floaty, FloatLabel, Tag,
  Hero, Glow, Dust, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt, idle,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle,
} = K;

const M_P = { x: 700, y: 980, s: 0.95 };
const SAM_P = { x: 1420, y: 880, s: 0.95 };
const A_P = { x: 560, y: 950, s: 0.9 };

const meP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(M_P.x, M_P.y, M_P.s, { look: 0.6, ...extra }),
  ...faceAt(t, expr),
});
const samP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(SAM_P.x, SAM_P.y, SAM_P.s, { look: -0.5, ...extra }),
  ...faceAt(t, expr),
});
const mayaP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'worried']]): Pose => ({
  ...idle(A_P.x, A_P.y, A_P.s, { look: 0.5, ...extra }),
  ...faceAt(t, expr),
});

const Wide: React.FC<{ t: number; len: number; me: Pose; sam: Pose; maya?: Pose; id: string; camS?: number; camDY?: number }> = ({ t, len, me, sam, maya, id, camS = 0.95, camDY = 0 }) => {
  const cam = { cx: kf(t, [[0, 1020], [len, 1010]]), cy: kf(t, [[0, 620 + camDY], [len, 590 + camDY]]), s: kf(t, [[0, camS], [len, camS * 1.1]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 350} id={id} glow={0.85} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      {maya ? <Hero look={MAYA} pose={maya} rimId="rimL" /> : null}
      <Hero look={ME} pose={me} rimId="rimR" />
      <Hero look={SAM} pose={sam} rimId="rimL" />
      {/* crowd heads turning */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${450 + i * 330} ${860 + (i % 2) * 60}) scale(0.5)`} opacity={0.7}>
          <circle cx={0} cy={-150} r={24} fill={INK} />
          <line x1={0} y1={-120} x2={0} y2={50} stroke={INK} strokeWidth={11} strokeLinecap="round" />
        </g>
      ))}
      {/* ME's watch heavy */}
      <Floaty x={M_P.x + 45} y={M_P.y - 220} t={t} s={0.7} ph={1}>
        <WatchProp kind="chain" s={1} t={t} needle={t * 0.1} />
      </Floaty>
    </g>
  );
};

const meScr = (camS: number, camDY: number): [number, number] => scr(1015, 605 + camDY, camS, M_P.x, M_P.y - 260);
const samScr = (camS: number, camDY: number): [number, number] => scr(1015, 605 + camDY, camS, SAM_P.x, SAM_P.y - 260);

// ---------- P4S13: "Sam!" (25–40 f) ----------
// Just the name — shock insert on ME's face + Sam's back stiffens.
export const P4S13: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.7, headTilt: -4 }, [[0, 'shock']]);
  const p2 = samP(t, {}, [[0, 'tired']]);
  const camS = 1.6;
  const cam = { cx: 950, cy: 600, s: camS };
  const [mx, my] = meScr(camS, 0);
  return (
    <>
      <Wide t={t} len={len} me={p1} sam={p2} id="ep413" camS={camS} />
      {/* huge "SAM!" text impact */}
      {t > 26 && t < 60 ? (
        <text x={960} y={400} textAnchor="middle" fontSize={110} fill="#FF6A5A" fontWeight={800} fontFamily="'Segoe Print',cursive" opacity={clamp((t - 26) / 6) * clamp((60 - t) / 10)} stroke={INK} strokeWidth={6}>SAM!</text>
      ) : null}
      <Say x={mx - 80} y={my - 90} tx={mx} ty={my + 10} text="SAM!" at={26} until={len - 2} t={t} fs={52} maxW={260} />
      {/* impact starburst */}
      {t > 27 && t < 45 ? (
        <g transform="translate(960 500) scale(0.6)" opacity={clamp((t - 27) / 6) * (1 - clamp((t - 40) / 8))}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <line key={i} x1={Math.cos(a) * 60} y1={Math.sin(a) * 60} x2={Math.cos(a) * 110} y2={Math.sin(a) * 110} stroke="#FF6A5A" strokeWidth={8} strokeLinecap="round" />;
          })}
        </g>
      ) : null}
    </>
  );
};

// ---------- P4S14: "Stop pretending your wrist doesn't hurt!" (27–76 f) ----------
// The full shout — big Say bubble; Sam's shoulders lock.
export const P4S14: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.65, headTilt: 6 }, [[0, 'shock'], [50, 'worried']]);
  const p2 = samP(t, { headTilt: -8, look: -0.6 }, [[0, 'shock']]);
  const camS = 1.1;
  const cam = { cx: 1000, cy: 610, s: camS };
  const [mx, my] = meScr(camS, 0);
  return (
    <>
      <Wide t={t} len={len} me={p1} sam={p2} id="ep414" camS={camS} />
      <Say x={mx - 120} y={my - 110} tx={mx} ty={my + 10} text="STOP PRETENDING YOUR WRIST DOESN'T HURT!" at={28} until={len - 4} t={t} fs={40} maxW={700} />
      {/* Sam shoulder lock lines */}
      <g stroke="#8A93AE" strokeWidth={4} opacity={0.8}>
        <line x1={SAM_P.x - 80} y1={SAM_P.y - 240} x2={SAM_P.x - 110} y2={SAM_P.y - 200} />
        <line x1={SAM_P.x + 80} y1={SAM_P.y - 240} x2={SAM_P.x + 110} y2={SAM_P.y - 200} />
      </g>
      <FloatLabel x={960} y={260} t={t - 60} text="THE SHOUT" color="#FF6A5A" size={52} />
    </>
  );
};

// ---------- P4S15: "Half the table turned around." (11–54 f) ----------
// Crowd heads snap toward ME+Sam; rotation arcs.
export const P4S15: React.FC<ShotProps> = ({ t, len }) => {
  const snap = easeOut(clamp((t - 11) / 25));
  const p1 = meP(t, {}, [[0, 'shock'], [40, 'worried']]);
  const p2 = samP(t, {}, [[0, 'shock']]);
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 1030]]), kf(t, [[0, 620], [len, 590]]), kf(t, [[0, 1.0], [len, 1.2]]))}>
      <Cafeteria t={t + 400} id="ep415" glow={0.85} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      {/* crowd turning — heads rotate toward center */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const cx = 400 + i * 240, cy = 850 + (i % 2) * 80;
        const dir = cx < 1000 ? 1 : -1;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) rotate(${dir * snap * 40}) scale(0.55)`} opacity={0.75}>
            <circle cx={0} cy={-150} r={24} fill={INK} />
            <line x1={0} y1={-120} x2={0} y2={50} stroke={INK} strokeWidth={11} strokeLinecap="round" />
          </g>
        );
      })}
      {/* turn arcs */}
      {snap > 0.3 && snap < 0.9 ? [0, 1].map((i) => (
        <path key={i} d={`M ${600 + i * 600} ${750} q ${i ? -60 : 60} -30 ${i ? -90 : 90} 0`} fill="none" stroke="#8FD3FF" strokeWidth={4} strokeDasharray="8 8" opacity={0.6} />
      )) : null}
      <FloatLabel x={960} y={270} t={t - 30} text="HALF THE TABLE TURNED" color="#8FD3FF" size={46} />
    </g>
  );
};

// ---------- P4S16: "A few kids snickered. Sam froze," (15–103 f) ----------
// Snicker lines from crowd; Sam stops mid-motion.
export const P4S16: React.FC<ShotProps> = ({ t, len }) => {
  const freezeK = clamp((t - 79) / 15);
  const p2 = poseAt(t, [
    { f: 0, p: samP(0, {}, [[0, 'shock']]) },
    { f: 80, p: { y: SAM_P.y - 10 * freezeK, headTilt: 4 } },
    { f: len, p: {} },
  ]);
  const pp2 = { ...p2, ...faceAt(t, [[0, 'shock'], [80, 'worried'], [len, 'tired']]) };
  const p1 = meP(t, {}, [[0, 'worried']]);
  const p3 = mayaP(t, {}, [[0, 'worried']]);
  return (
    <g transform={camT(kf(t, [[0, 1020], [len, 1000]]), kf(t, [[0, 615], [len, 590]]), kf(t, [[0, 1.0], [len, 1.2]]))}>
      <Cafeteria t={t + 430} id="ep416" glow={0.8} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      <Hero look={MAYA} pose={p3} rimId="rimL" />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={pp2} rimId="rimL" />
      {/* snicker arcs */}
      {[0, 1, 2].map((i) => {
        const sk = Math.sin(t * 0.7 + i * 2) > 0.3;
        return sk ? (
          <path key={i} d={`M ${500 + i * 420} ${800 + (i % 2) * 60} q 14 -18 28 0 M ${540 + i * 420} ${790 + (i % 2) * 60} q 14 -18 28 0`} stroke="#8A93AE" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
        ) : null;
      })}
      {/* freeze frame lines on Sam */}
      {freezeK > 0.5 ? (
        <g opacity={freezeK}>
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={SAM_P.x - 100 + i * 70} y1={SAM_P.y - 340} x2={SAM_P.x - 130 + i * 70} y2={SAM_P.y - 300} stroke="#8A93AE" strokeWidth={4} strokeLinecap="round" />
          ))}
        </g>
      ) : null}
      <FloatLabel x={960} y={270} t={t - 80} text="SNICKERED · FROZE" color="#8A93AE" size={46} />
    </g>
  );
};

// ---------- P4S17: "his back to me, his shoulders stiffening like boards." (10–102 f) ----------
// Sam's BACK view — back=1 pose; shoulders rigid planks.
export const P4S17: React.FC<ShotProps> = ({ t, len }) => {
  const stiff = easeInOut(clamp((t - 39) / 50));
  const p2 = { ...idle(SAM_P.x, SAM_P.y, SAM_P.s * 1.2, { back: 1, look: 0, headTilt: 4, y: SAM_P.y + 30, x: SAM_P.x - 60 }), ...faceAt(t, [[0, 'neutral'], [len, 'worried']]) };
  const cam = { cx: kf(t, [[0, SAM_P.x - 60], [len, SAM_P.x - 100]]), cy: kf(t, [[0, SAM_P.y - 160], [len, SAM_P.y - 140]]), s: kf(t, [[0, 1.9], [len, 2.2]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 460} id="ep417" glow={0.75} />
      <Hero look={SAM} pose={p2} rimId="rimR" />
      {/* shoulder planks */}
      <g opacity={stiff}>
        <rect x={SAM_P.x - 110} y={SAM_P.y - 250} width={220} height={30} rx={8} fill="#3A3468" stroke={INK} strokeWidth={4} transform={`rotate(${Math.sin(t * 0.1) * 2} ${SAM_P.x} ${SAM_P.y - 235})`} />
        <rect x={SAM_P.x - 100} y={SAM_P.y - 210} width={200} height={26} rx={8} fill="#443D70" stroke={INK} strokeWidth={4} />
      </g>
      {/* stiffness lines */}
      {[0, 1, 2].map((i) => (
        <line key={i} x1={SAM_P.x - 90 + i * 90} y1={SAM_P.y - 300} x2={SAM_P.x - 90 + i * 90} y2={SAM_P.y - 260} stroke="#8A93AE" strokeWidth={4} strokeLinecap="round" opacity={stiff * 0.8} />
      ))}
      <FloatLabel x={960} y={240} t={t - 60} text="SHOULDERS LIKE BOARDS" color="#8A93AE" size={46} />
    </g>
  );
};

// ---------- P4S18: "Sam. I took a breath, my heart hammering against my ribs." (14–116 f) ----------
// ME close-up: breath in (chest expands), heart pound lines.
export const P4S18: React.FC<ShotProps> = ({ t, len }) => {
  const breath = Math.sin(clamp((t - 14) / 60) * Math.PI);
  const pound = t > 40 ? Math.sin(t * 0.5) * 4 : 0;
  const p1 = meP(t, { look: 0.6, headTilt: 2, y: M_P.y - breath * 8 }, [[0, 'worried'], [50, 'shock'], [len, 'worried']]);
  const p2 = samP(t, {}, [[0, 'tired']]);
  const camS = 1.7;
  const cam = { cx: kf(t, [[0, 800], [len, 790]]), cy: kf(t, [[0, 610 + pound], [len, 580]]), s: kf(t, [[0, camS], [len, camS * 1.2]]) };
  const [mx, my] = meScr(camS, 0);
  return (
    <>
      <Wide t={t} len={len} me={p1} sam={p2} id="ep418" camS={camS} camDY={0} />
      {/* heart pounding lines on chest */}
      {t > 40 ? [0, 1, 2].map((i) => {
        const ph = (t * 0.6 + i * 20) % 60;
        return ph < 30 ? (
          <g key={i} transform={`translate(${M_P.x - 20} ${M_P.y - 120 + i * 20}) scale(${1 + ph / 60})`} opacity={(1 - ph / 30) * 0.7}>
            <path d="M 0 10 C -20 -10 -10 -30 0 -18 C 10 -30 20 -10 0 10 Z" fill="#FF6A5A" />
          </g>
        ) : null;
      }) : null}
      <Say x={mx - 100} y={my - 100} tx={mx} ty={my + 10} text="SAM." at={15} until={40} t={t} fs={48} maxW={240} />
      <FloatLabel x={960} y={240} t={t - 80} text="HEART HAMMERING" color="#FF6A5A" size={44} />
    </>
  );
};

// ---------- P4S19: "You haven't used your right hand in two days." (9–68 f) ----------
// ME's line; calendar "2 DAYS" + crossed right-hand icon.
export const P4S19: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.65 }, [[0, 'worried'], [50, 'shock']]);
  const p2 = samP(t, {}, [[0, 'tired']]);
  const camS = 1.3;
  const cam = { cx: 1000, cy: 610, s: camS };
  const [mx, my] = meScr(camS, 0);
  return (
    <>
      <Wide t={t} len={len} me={p1} sam={p2} id="ep419" camS={camS} />
      {/* 2-days calendar */}
      <g transform="translate(1350 380)" opacity={0.9}>
        <rect x={-90} y={-60} width={180} height={120} rx={10} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
        <text x={0} y={-22} textAnchor="middle" fontSize={34} fill="#B4543F" fontWeight={700} fontFamily="monospace">2 DAYS</text>
        {/* right hand icon crossed */}
        <g transform="translate(0 30)">
          <ellipse rx={26} ry={18} fill="#E8B48A" stroke={INK} strokeWidth={3} />
          <line x1={-30} y1={-20} x2={30} y2={20} stroke="#B4543F" strokeWidth={6} strokeLinecap="round" />
        </g>
      </g>
      <Say x={mx + 80} y={my - 90} tx={mx} ty={my + 10} text="YOU HAVEN'T USED YOUR RIGHT HAND IN TWO DAYS." at={10} until={len - 4} t={t} fs={34} maxW={640} />
    </>
  );
};

// ---------- P4S20: "You're scared that if you tell Coach, you'll lose your spot." (6–81 f) ----------
// "scared" visual: Sam's spot on team = chair that fades.
export const P4S20: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.6 }, [[0, 'worried']]);
  const p2 = samP(t, {}, [[0, 'tired']]);
  const camS = 1.3;
  const cam = { cx: 1000, cy: 610, s: camS };
  const [mx, my] = meScr(camS, 0);
  const spotFade = easeInOut(clamp((t - 50) / 30));
  return (
    <>
      <Wide t={t} len={len} me={p1} sam={p2} id="ep420" camS={camS} />
      {/* team spot — jersey number fading */}
      <g transform="translate(1250 400)" opacity={1 - spotFade * 0.7}>
        <rect x={-70} y={-50} width={140} height={100} rx={10} fill="#F2B95C" stroke={INK} strokeWidth={4} />
        <text x={0} y={18} textAnchor="middle" fontSize={44} fill={INK} fontWeight={700} fontFamily="monospace">#23</text>
        {spotFade > 0.5 ? <line x1={-50} y1={-30} x2={50} y2={30} stroke="#B4543F" strokeWidth={6} /> : null}
      </g>
      <Say x={mx + 90} y={my - 100} tx={mx} ty={my + 10} text="YOU'RE SCARED THAT IF YOU TELL COACH, YOU'LL LOSE YOUR SPOT." at={7} until={len - 4} t={t} fs={34} maxW={640} />
    </>
  );
};

// ---------- P4S21: "And you're more scared of letting everyone down than hurting yourself." (9–84 f) ----------
// Scale visual: "letting down" weight > "hurting" weight; two pans.
export const P4S21: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.6, headTilt: 4 }, [[0, 'worried'], [60, 'shock']]);
  const p2 = samP(t, {}, [[0, 'tired']]);
  const camS = 1.3;
  const cam = { cx: 1000, cy: 610, s: camS };
  const [mx, my] = meScr(camS, 0);
  const tiltK = easeInOut(clamp((t - 40) / 40));
  return (
    <>
      <Wide t={t} len={len} me={p1} sam={p2} id="ep421" camS={camS} />
      {/* balance scale */}
      <g transform={`translate(1350 400) rotate(${tiltK * 12})`} opacity={0.9}>
        <line x1={0} y1={-60} x2={0} y2={60} stroke={INK} strokeWidth={6} />
        <line x1={-110} y1={-60} x2={110} y2={-60} stroke={INK} strokeWidth={6} />
        {/* left pan: letting down (heavy) */}
        <g transform="translate(-110 -60)">
          <path d="M 0 0 L -30 40 L 30 40 Z" fill="#8A93AE" stroke={INK} strokeWidth={4} />
          <text x={0} y={30} textAnchor="middle" fontSize={18} fill={INK} fontWeight={700}>TEAM</text>
        </g>
        {/* right pan: hurting (light) */}
        <g transform="translate(110 -60)">
          <path d="M 0 0 L -30 40 L 30 40 Z" fill="#BFE6FF" stroke={INK} strokeWidth={4} />
          <text x={0} y={30} textAnchor="middle" fontSize={18} fill={INK} fontWeight={700}>PAIN</text>
        </g>
      </g>
      <Say x={mx + 80} y={my - 100} tx={mx} ty={my + 10} text="YOU'RE MORE SCARED OF LETTING EVERYONE DOWN THAN HURTING YOURSELF." at={10} until={len - 4} t={t} fs={32} maxW={680} />
    </>
  );
};

export const p4c2Shots: ShotMap = {
  P4S13, P4S14, P4S15, P4S16, P4S17, P4S18, P4S19, P4S20, P4S21,
};
