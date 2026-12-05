import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p5c2 — the wrist reveal. P5S11–P5S22 (~33 s).
// "Let me see your right hand, Sam." / Sam hesitates — long moment — then slowly
// pulls his hand out of the sleeve. Wrist swollen 2×, purple and puffy.
// Coach's own low whistle. "That's not a gym… A gym. Nurse's office. Now.
// And you're still traveling with the team tomorrow. As assistant coach. On the clipboard."

const {
  ME, SAM, COACH, Cafeteria, CafTable, WatchProp, WhistleProp, Floaty, FloatLabel, Tag,
  Hero, Glow, Dust, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt, idle, walkPose,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle,
} = K;

const M_P = { x: 700, y: 980, s: 0.95 };
const SAM_P = { x: 1420, y: 880, s: 0.95 };
const COACH_P = { x: 1560, y: 800, s: 1.05 };

const meP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(M_P.x, M_P.y, M_P.s, { look: 0.6, ...extra }),
  ...faceAt(t, expr),
});
const samP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(SAM_P.x, SAM_P.y, SAM_P.s, { look: -0.4, ...extra }),
  ...faceAt(t, expr),
});
const coachP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(COACH_P.x, COACH_P.y, COACH_P.s, { look: -0.5, ...extra }),
  ...faceAt(t, expr),
});

const ThreeShot: React.FC<{ t: number; len: number; me: Pose; sam: Pose; coach: Pose; id: string; camS?: number; camDX?: number; camDY?: number }> = ({ t, len, me, sam, coach, id, camS = 1.05, camDX = 0, camDY = 0 }) => {
  const cam = { cx: kf(t, [[0, 1120 + camDX], [len, 1100 + camDX]]), cy: kf(t, [[0, 610 + camDY], [len, 580 + camDY]]), s: kf(t, [[0, camS], [len, camS * 1.05]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 700} id={id} glow={0.75} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      <Hero look={ME} pose={me} rimId="rimR" />
      <Hero look={SAM} pose={sam} rimId="rimL" />
      <Hero look={COACH} pose={coach} rimId="rimL" />
      <Floaty x={SAM_P.x - 50} y={SAM_P.y - 230} t={t} s={0.7} ph={2}>
        <WhistleProp s={1} t={t} />
      </Floaty>
    </g>
  );
};

const samScr = (camS: number, camDX = 0, camDY = 0): [number, number] => scr(1115 + camDX, 595 + camDY, camS, SAM_P.x, SAM_P.y - 260);
const coachScr = (camS: number, camDX = 0, camDY = 0): [number, number] => scr(1115 + camDX, 595 + camDY, camS, COACH_P.x, COACH_P.y - 260);

// ---------- P5S11: "Coach Rivera said gently." (7–59 f) ----------
// Coach repeats the line gently — soft bubble.
export const P5S11: React.FC<ShotProps> = ({ t, len }) => {
  const p3 = coachP(t, { armL: { a: -40, b: -55 } }, [[0, 'neutral'], [30, 'happy']]);
  const p2 = samP(t, {}, [[0, 'worried']]);
  const p1 = meP(t, {}, [[0, 'worried']]);
  const camS = 1.2;
  const [cx2, cy2] = coachScr(camS);
  return (
    <>
      <ThreeShot t={t} len={len} me={p1} sam={p2} coach={p3} id="ep511" camS={camS} />
      <Say x={cx2 + 70} y={cy2 - 90} tx={cx2} ty={cy2 + 10} text="LET ME SEE YOUR RIGHT HAND, SAM." at={8} until={len - 4} t={t} fs={36} maxW={560} />
    </>
  );
};

// ---------- P5S12: "Sam hesitated. For a long moment, I thought he was going to walk out." (22–128 f) ----------
// Sam frozen; weight shift toward exit; ME's hand clenches.
export const P5S12: React.FC<ShotProps> = ({ t, len }) => {
  const shiftK = easeInOut(clamp((t - 53) / 60));
  const p2 = samP(t, { look: -0.6, headTilt: 6, x: SAM_P.x - shiftK * 30, y: SAM_P.y + shiftK * 10 }, [[0, 'tired'], [80, 'worried']]);
  const p3 = coachP(t, {}, [[0, 'neutral'], [80, 'neutral']]);
  const p1 = meP(t, { armR: { a: -30, b: -50 }, look: 0.6 }, [[0, 'worried']]);
  const camS = 1.15;
  const cam = { cx: 1120, cy: 610, s: camS };
  return (
    <>
    <ThreeShot t={t} len={len} me={p1} sam={p2} coach={p3} id="ep512" camS={camS} />
    {/* exit arrow — Sam drifting that way */}
    {shiftK > 0.3 ? (
      <g transform="translate(1750 700)" opacity={shiftK * 0.7}>
        <line x1={-60} y1={0} x2={60} y2={0} stroke="#8A93AE" strokeWidth={6} strokeLinecap="round" markerEnd="url(#exitArr)" />
        <defs><marker id="exitArr" markerWidth="12" markerHeight="12" refX="10" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 Z" fill="#8A93AE" /></marker></defs>
      </g>
    ) : null}
    {/* long moment = clock ticks */}
    {[0, 1, 2].map((i) => {
      const kt = (t * 0.4 + i * 30) % 90;
      return kt < 40 ? <circle key={i} cx={SAM_P.x - 80 + i * 60} cy={SAM_P.y - 320} r={10 + kt * 0.5} fill="none" stroke="#8A93AE" strokeWidth={3} opacity={(1 - kt / 40) * 0.6} /> : null;
    })}
    <FloatLabel x={960} y={250} t={t - 90} text="LONG MOMENT" color="#8A93AE" size={50} />
    <FloatLabel x={960} y={320} t={t - 40} text="WALK OUT?" color="#F6EFDF" size={40} />
    </>
  );
};

// ---------- P5S13: "Then, slowly," (9–49 f) ----------
// The word "slowly" — Sam's hand begins to move in extreme slow-mo.
export const P5S13: React.FC<ShotProps> = ({ t, len }) => {
  const slowK = easeInOut(clamp((t - 28) / 20));
  const p2 = samP(t, { armR: { a: -15 - slowK * 40, b: -30 - slowK * 30 }, look: -0.4 }, [[0, 'tired'], [len, 'worried']]);
  const p3 = coachP(t, {}, [[0, 'neutral']]);
  const p1 = meP(t, {}, [[0, 'worried']]);
  const camS = 1.3;
  const cam = { cx: 1180, cy: 600, s: camS };
  return (
    <>
    <ThreeShot t={t} len={len} me={p1} sam={p2} coach={p3} id="ep513" camS={camS} camDX={80} />
    {/* slow-mo streaks */}
    <g stroke="#8A93AE" strokeWidth={4} strokeLinecap="round" opacity={0.6}>
      {[0, 1, 2].map((i) => (
        <line key={i} x1={SAM_P.x - 160 - i * 40} y1={SAM_P.y - 200 - i * 30} x2={SAM_P.x - 260 - i * 60} y2={SAM_P.y - 200 - i * 30} strokeDasharray="10 8" />
      ))}
    </g>
    <FloatLabel x={960} y={250} t={t - 20} text="SLOWLY" color="#8A93AE" size={60} />
    </>
  );
};

// ---------- P5S14: "he pulled his right hand out of his jacket sleeve." (7–71 f) ----------
// THE reveal: sleeve slides down, hand emerges — still swollen.
export const P5S14: React.FC<ShotProps> = ({ t, len }) => {
  const pullK = easeInOut(clamp((t - 7) / 55));
  const p2 = samP(t, { look: -0.4, headTilt: 4, armR: { a: -60 - pullK * 20, b: -40 - pullK * 30 } }, [[0, 'tired'], [len, 'worried']]);
  const p3 = coachP(t, {}, [[0, 'neutral'], [60, 'shock']]);
  const p1 = meP(t, {}, [[0, 'worried'], [60, 'shock']]);
  const camS = 1.5;
  const cam = { cx: kf(t, [[0, 1150], [len, 1180]]), cy: kf(t, [[0, 620], [len, 580]]), s: kf(t, [[0, camS], [len, camS * 1.1]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 750} id="ep514" glow={0.7} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      <Hero look={COACH} pose={p3} rimId="rimL" />
      {/* sleeve sliding down — reveal */}
      <g transform={`translate(${SAM_P.x - 30} ${SAM_P.y - 140})`}>
        {/* sleeve */}
        <path d={`M -30 -60 L 30 -60 L 40 40 L -40 40 Z`} fill="#2A2450" stroke={INK} strokeWidth={4} transform={`translate(${pullK * 50} ${pullK * 30}) rotate(${pullK * 15})`} />
        {/* hand emerging — swollen */}
        <g transform={`translate(${-pullK * 60} ${pullK * 20}) scale(${1 + pullK * 0.3})`} opacity={pullK}>
          <ellipse rx={38} ry={46} fill="#B45A7A" stroke={INK} strokeWidth={5} />
          {/* swelling bulge at wrist */}
          <ellipse cx={0} cy={-30} rx={50} ry={34} fill="#8A3A5A" opacity={0.8} />
          {/* knuckle bumps */}
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={-18 + i * 14} cy={-52} r={9} fill="#C96F8A" stroke={INK} strokeWidth={2.5} />
          ))}
        </g>
      </g>
      {/* reveal spotlight */}
      {pullK > 0.5 ? <Glow x={SAM_P.x - 30} y={SAM_P.y - 160} r={90} o={0.4} kind="red" /> : null}
      <FloatLabel x={960} y={230} t={t - 50} text="RIGHT HAND OUT" color="#FF9E7A" size={52} />
      <ClickRing x={SAM_P.x - 30} y={SAM_P.y - 160} t={t > 60 ? (t - 60) * 0.8 : -99} color="#FF9E7A" />
    </g>
  );
};

// ---------- P5S15: "His wrist was swollen twice its normal size," (14–99 f) ----------
// Macro on wrist: compare normal vs swollen 2×; measurement arrows.
export const P5S15: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = samP(t, { look: -0.4 }, [[0, 'tired'], [len, 'worried']]);
  const cam = { cx: kf(t, [[0, SAM_P.x - 80], [len, SAM_P.x - 60]]), cy: kf(t, [[0, SAM_P.y - 160], [len, SAM_P.y - 130]]), s: kf(t, [[0, 2.8], [len, 3]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 780} id="ep515" glow={0.65} />
      {/* Sam's arm edge */}
      <Hero look={SAM} pose={{ ...p2, x: SAM_P.x - 140, y: SAM_P.y + 100, scale: 1.6, armR: { a: -60, b: -40 } }} rimId="rimL" />
      {/* swollen wrist macro */}
      <g transform={`translate(${SAM_P.x - 60} ${SAM_P.y - 140})`}>
        <ellipse rx={60} ry={70} fill="#B45A7A" stroke={INK} strokeWidth={6} />
        <ellipse cx={0} cy={-35} rx={78} ry={46} fill="#8A3A5A" opacity={0.85} />
        {/* measurement: 2× */}
        <g transform="translate(110 -10)">
          <line x1={0} y1={-40} x2={0} y2={40} stroke="#FFE9A0" strokeWidth={4} />
          <line x1={-16} y1={-40} x2={16} y2={-40} stroke="#FFE9A0" strokeWidth={4} />
          <line x1={-16} y1={40} x2={16} y2={40} stroke="#FFE9A0" strokeWidth={4} />
          <text x={0} y={70} textAnchor="middle" fontSize={26} fill="#FFE9A0" fontWeight={700} fontFamily="monospace">2×</text>
        </g>
        {/* normal wrist ghost */}
        <ellipse cx={-140} cy={0} rx={30} ry={36} fill="#E8B48A" stroke={INK} strokeWidth={3} opacity={0.5} />
        <text x={-140} y={70} textAnchor="middle" fontSize={20} fill="#8A93AE" fontFamily="monospace">1×</text>
      </g>
      <FloatLabel x={960} y={220} t={t - 70} text="SWOLLEN 2×" color="#FF9E7A" size={54} />
    </g>
  );
};

// ---------- P5S16: "purple and puffy around the joint." (7–59 f) ----------
// Color pop: purple puffy ring around joint; puff circles.
export const P5S16: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = samP(t, { look: -0.5, headTilt: 6 }, [[0, 'tired'], [40, 'worried']]);
  const p3 = coachP(t, {}, [[0, 'shock']]);
  const cam = { cx: kf(t, [[0, 1150], [len, 1120]]), cy: kf(t, [[0, 610], [len, 580]]), s: kf(t, [[0, 1.4], [len, 1.55]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 810} id="ep516" glow={0.65} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      <Hero look={ME} pose={{ ...meP(t, {}, [[0, 'shock']]), x: M_P.x - 300, y: M_P.y + 50, scale: 0.9 }} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      <Hero look={COACH} pose={p3} rimId="rimL" />
      {/* purple puffy ring */}
      <g transform={`translate(${SAM_P.x - 30} ${SAM_P.y - 150})`}>
        <ellipse rx={70} ry={80} fill="none" stroke="#8A5AA8" strokeWidth={12} opacity={0.8} />
        {/* puffs */}
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2;
          return <circle key={i} cx={Math.cos(a) * 85} cy={Math.sin(a) * 95} r={14 + Math.sin(t * 0.3 + i) * 4} fill="#B48AC8" stroke={INK} strokeWidth={3} opacity={0.9} />;
        })}
        {/* joint center */}
        <circle r={20} fill="#6A3A7A" stroke={INK} strokeWidth={4} />
      </g>
      <FloatLabel x={960} y={230} t={t - 50} text="PURPLE · PUFFY" color="#B48AC8" size={54} />
      {/* color key dots */}
      <g transform="translate(1250 330)">
        <circle r={18} fill="#B45A7A" stroke={INK} strokeWidth={3} />
        <circle cx={50} cy={0} r={18} fill="#8A5AA8" stroke={INK} strokeWidth={3} />
        <text x={110} y={6} fontSize={22} fill="#F6EFDF" fontFamily="monospace">SWOLLEN</text>
      </g>
    </g>
  );
};

// ---------- P5S17: "Coach Rivera let out a long, low whistle of his own." (13–98 f) ----------
// Coach whistles — sound arcs from his mouth; his own WhistleProp appears briefly.
export const P5S17: React.FC<ShotProps> = ({ t, len }) => {
  const whistleK = clamp((t - 13) / 40);
  const p3 = coachP(t, { look: -0.4, headTilt: -4, armL: { a: -55, b: -70 }, armR: { a: 55, b: 70 } }, [[0, 'neutral'], [40, 'happy']]);
  const p2 = samP(t, { look: -0.5 }, [[0, 'worried']]);
  const p1 = meP(t, {}, [[0, 'worried']]);
  const camS = 1.3;
  const cam = { cx: 1150, cy: 600, s: camS };
  const [cx2, cy2] = coachScr(camS, 60);
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 840} id="ep517" glow={0.7} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      <Hero look={COACH} pose={p3} rimId="rimL" />
      {/* coach's whistle arcs */}
      {whistleK > 0 ? [0, 1, 2].map((i) => {
        const ph = (t * 0.5 + i * 25) % 80;
        return ph < 50 ? (
          <path key={i} d={`M ${cx2 - 40} ${cy2 + 20} q -${40 + ph} ${-10 - i * 8} -${80 + ph * 1.5} ${-20 - i * 10}`} fill="none" stroke="#FFE9A0" strokeWidth={5} strokeLinecap="round" opacity={(1 - ph / 50) * 0.8} />
        ) : null;
      }) : null}
      {/* coach's own tiny whistle prop */}
      <Floaty x={COACH_P.x - 60} y={COACH_P.y - 240} t={t} s={0.5} ph={3}>
        <WhistleProp s={0.8} t={t} spin={t * 0.1} />
      </Floaty>
      {/* Sam's whistle still waiting */}
      <Floaty x={SAM_P.x - 50} y={SAM_P.y - 230} t={t} s={0.7} ph={2}>
        <WhistleProp s={1} t={t} />
      </Floaty>
      <FloatLabel x={960} y={240} t={t - 60} text="COACH'S OWN WHISTLE" color="#FFE9A0" size={46} />
    </g>
  );
};

// ---------- P5S18: "Yeah, that's not a gym. A gym." (10–80 f) ----------
// Coach's punchline — Say bubble, dry delivery.
export const P5S18: React.FC<ShotProps> = ({ t, len }) => {
  const p3 = coachP(t, { look: -0.4 }, [[0, 'neutral'], [50, 'smug']]);
  const p2 = samP(t, { look: -0.5, headTilt: 8 }, [[0, 'worried'], [60, 'oops']]);
  const p1 = meP(t, {}, [[0, 'worried']]);
  const camS = 1.35;
  const cam = { cx: 1150, cy: 600, s: camS };
  const [cx2, cy2] = coachScr(camS, 40);
  return (
    <>
      <ThreeShot t={t} len={len} me={p1} sam={p2} coach={p3} id="ep518" camS={camS} camDX={40} />
      <Say x={cx2 + 90} y={cy2 - 100} tx={cx2} ty={cy2 + 10} text="YEAH, THAT'S NOT A GYM." at={12} until={76} t={t} fs={40} maxW={560} />
      {/* gym bag icon crossed → nurse icon */}
      <g transform="translate(1350 320)" opacity={0.9}>
        <rect x={-60} y={-40} width={120} height={80} rx={10} fill="#F2B95C" stroke={INK} strokeWidth={4} />
        <text x={0} y={12} textAnchor="middle" fontSize={30} fill={INK} fontWeight={700}>GYM</text>
        <line x1={-40} y1={-20} x2={40} y2={20} stroke="#B4543F" strokeWidth={7} />
      </g>
    </>
  );
};

// ---------- P5S19: "Nurse's office. Now." (25–65 f) ----------
// Red cross + arrow to door; urgent.
export const P5S19: React.FC<ShotProps> = ({ t, len }) => {
  const p3 = coachP(t, { look: -0.4, armR: { a: -60, b: -50 } }, [[0, 'neutral']]);
  const p2 = samP(t, {}, [[0, 'worried']]);
  const p1 = meP(t, {}, [[0, 'worried']]);
  const camS = 1.4;
  const cam = { cx: 1150, cy: 600, s: camS };
  const [cx2, cy2] = coachScr(camS, 40);
  const [dx, dy] = scr(cam.cx, cam.cy, cam.s, 1750, 500);
  return (
    <>
      <ThreeShot t={t} len={len} me={p1} sam={p2} coach={p3} id="ep519" camS={camS} camDX={40} />
      <Say x={cx2 + 60} y={cy2 - 80} tx={cx2} ty={cy2 + 10} text="NURSE'S OFFICE. NOW." at={26} until={len - 4} t={t} fs={40} maxW={460} />
      {/* red cross + arrow to exit */}
      <g transform={`translate(${dx} ${dy})`} opacity={clamp((t - 30) / 15)}>
        <rect x={-50} y={-50} width={100} height={100} rx={16} fill="#B4543F" stroke={INK} strokeWidth={5} />
        <rect x={-14} y={-34} width={28} height={68} fill="#F6EFDF" />
        <rect x={-34} y={-14} width={68} height={28} fill="#F6EFDF" />
      </g>
      <path d={`M ${dx - 80} ${dy + 80} Q ${(dx + 1700) / 2} ${dy + 140} 1700 ${dy - 20}`} fill="none" stroke="#B4543F" strokeWidth={6} strokeDasharray="14 10" markerEnd="url(#nurseArr)" opacity={0.8} />
      <defs><marker id="nurseArr" markerWidth="12" markerHeight="12" refX="10" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 Z" fill="#B4543F" /></marker></defs>
    </>
  );
};

// ---------- P5S20: "And you're still traveling with the team tomorrow." (41–109 f) ----------
// Coach softens — clipboard appears; team bus/travel icon.
export const P5S20: React.FC<ShotProps> = ({ t, len }) => {
  const softK = easeOut(clamp((t - 41) / 40));
  const p3 = coachP(t, { look: -0.3, armL: { a: -45 * softK, b: -60 } }, [[0, 'neutral'], [60, 'happy']]);
  const p2 = samP(t, { look: -0.4 }, [[0, 'worried'], [80, 'neutral']]);
  const p1 = meP(t, {}, [[0, 'worried']]);
  const camS = 1.3;
  const cam = { cx: 1150, cy: 605, s: camS };
  const [cx2, cy2] = coachScr(camS, 40);
  return (
    <>
      <ThreeShot t={t} len={len} me={p1} sam={p2} coach={p3} id="ep520" camS={camS} camDX={40} camDY={5} />
      {/* clipboard materializes in coach's hand */}
      <g transform={`translate(${COACH_P.x - 90} ${COACH_P.y - 120}) rotate(-8)`} opacity={softK}>
        <rect x={-40} y={-56} width={80} height={110} rx={8} fill="#8A6A3A" stroke={INK} strokeWidth={4} />
        <rect x={-32} y={-44} width={64} height={86} rx={4} fill="#F4EEE0" />
        {[0, 1, 2, 3].map((i) => <line key={i} x1={-24} y1={-30 + i * 20} x2={24} y2={-30 + i * 20} stroke="#8A93AE" strokeWidth={4} />)}
        <rect x={-16} y={-66} width={32} height={14} rx={4} fill="#5A4A2A" />
      </g>
      <Say x={cx2 + 80} y={cy2 - 90} tx={cx2} ty={cy2 + 10} text="AND YOU'RE STILL TRAVELING WITH THE TEAM TOMORROW." at={42} until={len - 4} t={t} fs={34} maxW={640} />
      <FloatLabel x={960} y={250} t={t - 60} text="STILL TRAVELING" color="#8FD3FF" size={48} />
    </>
  );
};

// ---------- P5S21: "As assistant coach. On the clipboard." (25–94 f) ----------
// Clipboard close-up: "ASSISTANT COACH" written on it.
export const P5S21: React.FC<ShotProps> = ({ t, len }) => {
  const writeK = clamp((t - 25) / 50);
  const p3 = coachP(t, {}, [[0, 'happy']]);
  const p2 = samP(t, { look: -0.3 }, [[0, 'neutral'], [60, 'worried']]);
  const p1 = meP(t, {}, [[0, 'neutral']]);
  const cam = { cx: kf(t, [[0, 1200], [len, 1180]]), cy: kf(t, [[0, 600], [len, 570]]), s: kf(t, [[0, 1.6], [len, 1.75]]) };
  const [bx, by] = scr(cam.cx, cam.cy, cam.s, COACH_P.x - 90, COACH_P.y - 120);
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 880} id="ep521" glow={0.75} />
      <CafTable x={SAM_P.x - 80} y={SAM_P.y + 30} s={0.8} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={SAM} pose={p2} rimId="rimL" />
      <Hero look={COACH} pose={p3} rimId="rimL" />
      {/* clipboard big */}
      <g transform={`translate(${COACH_P.x - 90} ${COACH_P.y - 120}) rotate(-8)`}>
        <rect x={-50} y={-70} width={100} height={140} rx={10} fill="#8A6A3A" stroke={INK} strokeWidth={5} />
        <rect x={-42} y={-56} width={84} height={112} rx={5} fill="#F4EEE0" />
        <text x={0} y={-20} textAnchor="middle" fontSize={20} fill={INK} fontWeight={700} fontFamily="'Segoe Print',cursive">ASSISTANT</text>
        <text x={0} y={8} textAnchor="middle" fontSize={20} fill={INK} fontWeight={700} fontFamily="'Segoe Print',cursive">COACH</text>
        {[0, 1, 2].map((i) => <line key={i} x1={-32} y1={30 + i * 18} x2={32} y2={30 + i * 18} stroke="#8A93AE" strokeWidth={4} />)}
        {/* write-in animation on first line */}
        <rect x={-32} y={26} width={64 * writeK} height={14} rx={3} fill="#C9BFA8" opacity={0.6} />
      </g>
      <FloatLabel x={960} y={240} t={t - 50} text="ON THE CLIPBOARD" color="#F2B95C" size={48} />
      <Twinkle x={bx + 30} y={by - 10} t={t} s={0.7} color="#F2B95C" />
    </g>
  );
};

// ---------- P5S22: "Someone has to keep the bench from losing their minds." (24–88 f) ----------
// Coach's joke lands; bench silhouettes react (tiny).
export const P5S22: React.FC<ShotProps> = ({ t, len }) => {
  const p3 = coachP(t, { look: -0.3 }, [[0, 'neutral'], [40, 'smug']]);
  const p2 = samP(t, { look: -0.3, headTilt: 4 }, [[0, 'neutral'], [60, 'worried']]);
  const p1 = meP(t, {}, [[0, 'neutral']]);
  const camS = 1.25;
  const cam = { cx: 1130, cy: 605, s: camS };
  const [cx2, cy2] = coachScr(camS, 30);
  return (
    <>
      <ThreeShot t={t} len={len} me={p1} sam={p2} coach={p3} id="ep522" camS={camS} camDX={30} />
      <Say x={cx2 + 90} y={cy2 - 100} tx={cx2} ty={cy2 + 10} text="SOMEONE HAS TO KEEP THE BENCH FROM LOSING THEIR MINDS." at={25} until={len - 4} t={t} fs={34} maxW={640} />
      {/* bench ghosts reacting */}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${1050 + i * 120} ${820}) scale(0.5)`} opacity={0.5}>
          <line x1={0} y1={0} x2={0} y2={-160} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <circle cx={0} cy={-185} r={22} fill={INK} />
        </g>
      ))}
      <FloatLabel x={960} y={250} t={t - 60} text="KEEP THE BENCH CALM" color="#F6EFDF" size={42} />
    </>
  );
};

export const p5c2Shots: ShotMap = {
  P5S11, P5S12, P5S13, P5S14, P5S15, P5S16, P5S17, P5S18, P5S19, P5S20, P5S21, P5S22,
};
