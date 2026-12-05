import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p3c1 — Thursday classroom. P3S1–P3S7 (~30 s).
// The watch has grown: kind 'chain' — dangling chain pulls at the air beside ME's ear.
// Head turns toward the wall clock → chain swings, taps his cheek. Then the "rule
// claims my worry" beat: the chain tightens and the watch face shows HIS fear (marble inside?).

const {
  ME, Classroom, WatchProp, Floaty, FloatLabel, Tag, Hero, Glow, Dust,
  camT, kf, clamp, lerp, easeOut, easeInOut, backOut, poseAt, faceAt, idle,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle,
} = K;

const POS = { x: 920, y: 960, s: 0.95 };
const me = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(POS.x, POS.y, POS.s, { look: 0.2, ...extra }),
  ...faceAt(t, expr),
});
const earR = (p: Pose): [number, number] => [p.x + p.look * 14 * p.scale + 36, p.y - 196 * p.scale];

// ---------- P3S1: "By Thursday afternoon at school," (17–63 f) ----------
// Clock insert: THURSDAY; classroom wide.
export const P3S1: React.FC<ShotProps> = ({ t, len }) => (
  <g transform={camT(kf(t, [[0, 960], [len, 955]]), kf(t, [[0, 600], [len, 590]]), kf(t, [[0, 0.925], [len, 0.925]]))}>
    <Classroom t={t + 300} id="ep301" time="day" />
    <Hero look={ME} pose={me(t)} rimId="rimR" />
    {/* wall clock insert */}
    <g transform="translate(1500 340)">
      <circle r={52} fill="#F4EEE0" stroke={INK} strokeWidth={5} />
      <text x={0} y={-66} textAnchor="middle" fontSize={26} fill="#B4543F" fontWeight={700} fontFamily="'Segoe Print',cursive">THU</text>
      <line x1={0} y1={6} x2={0} y2={-30} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <line x1={0} y1={6} x2={20} y2={10} stroke="#B4543F" strokeWidth={4} strokeLinecap="round" />
      <circle r={4} fill={INK} />
    </g>
    <FloatLabel x={960} y={260} t={t - 10} text="THURSDAY AFTERNOON" color="#F6EFDF" size={50} />
    <Dust t={t} seed={101} x0={600} y0={460} w={760} h={440} n={14} o={0.3} />
  </g>
);

// ---------- P3S2: "my walnut-sized silver watch had turned into a heavy antique pocket watch with a dangling chain pulling at the air beside my ear." (8–279 f) ----------
// Watch morph: walnut → chain kind; chain swings and pulls; ME's head tilts with it.
export const P3S2: React.FC<ShotProps> = ({ t, len }) => {
  const morph = easeInOut(clamp((t - 20) / 100));
  const pull = easeOut(clamp((t - 140) / 80));
  const kind = morph < 0.5 ? 'walnut' : 'chain';
  const p = me(t, { headTilt: -6 * pull, look: 0.35 }, [[0, 'neutral'], [120, 'worried']]);
  const [ex, ey] = earR(p);
  const swing = Math.sin(t * 0.13) * 12 * pull;
  return (
    <g transform={camT(kf(t, [[0, 920], [len, 900]]), kf(t, [[0, 610], [len, 570]]), kf(t, [[0, 1.65], [len, 1.65]]))}>
      <Classroom t={t + 400} id="ep302" time="day" />
      <Hero look={ME} pose={p} rimId="rimR" />
      <Floaty x={ex} y={ey + swing * 0.4} t={t} s={1.0} ph={1}>
        <Glow x={0} y={0} r={55 + pull * 20} o={0.3 + pull * 0.2} kind="cool" />
        <g transform={`rotate(${swing * 0.5})`}>
          <WatchProp kind={kind} s={1.1} t={t} needle={t * 0.025} />
        </g>
      </Floaty>
      {/* chain tail pulling air */}
      {pull > 0.4 ? (
        <path d={`M ${ex - 20} ${ey + 30} q -50 ${30 + swing} -110 ${20 + swing * 1.4}`} fill="none" stroke="#B8BCC8" strokeWidth={4} strokeDasharray="10 6" opacity={0.7} />
      ) : null}
      {/* weight arrows */}
      {pull > 0.5 ? [0, 1].map((i) => (
        <line key={i} x1={ex - 80 - i * 24} y1={ey - 90} x2={ex - 80 - i * 24} y2={ey - 40} stroke="#8A93AE" strokeWidth={4} strokeLinecap="round" opacity={0.7} markerEnd="url(#pullArr)" />
      )) : null}
      <defs><marker id="pullArr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#8A93AE" /></marker></defs>
      <FloatLabel x={960} y={270} t={t - 120} text="POCKET WATCH + CHAIN" color="#C8CCD8" size={44} />
    </g>
  );
};

// ---------- P3S3: "Every time I turned my head toward the clock on the classroom wall," (20–123 f) ----------
// ME glances right at wall clock; chain whips.
export const P3S3: React.FC<ShotProps> = ({ t, len }) => {
  const turnK = easeInOut(clamp((t - 20) / 50));
  const p = me(t, { look: -0.5 * turnK + 0.2 * (1 - turnK), headTilt: -4 * turnK }, [[0, 'neutral'], [80, 'worried']]);
  const [ex, ey] = earR(p);
  const whip = Math.sin(clamp((t - 70) / 40) * Math.PI) * 18;
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 940]]), kf(t, [[0, 600], [len, 570]]), kf(t, [[0, 1.65], [len, 1.65]]))}>
      <Classroom t={t + 500} id="ep303" time="day" />
      {/* wall clock on right */}
      <g transform="translate(1450 340)">
        <circle r={48} fill="#F4EEE0" stroke={INK} strokeWidth={5} />
        <line x1={0} y1={4} x2={0} y2={-26} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <line x1={0} y1={4} x2={18} y2={8} stroke="#B4543F" strokeWidth={4} strokeLinecap="round" />
        <circle r={4} fill={INK} />
      </g>
      <Hero look={ME} pose={p} rimId="rimR" />
      <Floaty x={ex + whip} y={ey + Math.abs(whip) * 0.3} t={t} s={1.05} ph={1}>
        <WatchProp kind="chain" s={1} t={t} needle={t * 0.03} />
      </Floaty>
      {/* head-turn arc */}
      <path d={`M ${POS.x + 40} ${POS.y - 240} q 60 -30 110 -10`} fill="none" stroke="#8FD3FF" strokeWidth={4} strokeDasharray="8 8" opacity={turnK * 0.7} markerEnd="url(#turnArr)" />
      <defs><marker id="turnArr" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6 Z" fill="#8FD3FF" /></marker></defs>
      <FloatLabel x={960} y={270} t={t - 60} text="HEAD TURN" color="#8FD3FF" size={44} />
    </g>
  );
};

// ---------- P3S4: "the chain swung and tapped against my cheek." (6–98 f) ----------
// Close: chain end taps cheek; small tap ring + flinch.
export const P3S4: React.FC<ShotProps> = ({ t, len }) => {
  const taps = [40, 75];
  const lastTap = taps.filter((c) => t >= c).pop() ?? -99;
  const flinch = t - lastTap < 10 ? Math.sin((t - lastTap) * 1.3) * 4 * (1 - (t - lastTap) / 10) : 0;
  const p = me(t, { look: 0.4, headTilt: 5 }, [[0, 'worried'], [80, 'oops']]);
  const [ex, ey] = earR(p);
  const swing = Math.sin(t * 0.2) * 22;
  const tapX = ex + 30 + swing * 0.4;
  const tapY = ey + 40 + Math.abs(swing) * 0.2;
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 870]]), kf(t, [[0, 610], [len, 570]]), kf(t, [[0, 2.4], [len, 2.4]]))}>
      <Classroom t={t + 600} id="ep304" time="day" />
      <Hero look={ME} pose={{ ...p, x: POS.x + flinch }} rimId="rimR" />
      {/* chain whipping across to cheek */}
      <path d={`M ${ex} ${ey} Q ${(ex + tapX) / 2} ${ey + 60} ${tapX} ${tapY}`} fill="none" stroke="#B8BCC8" strokeWidth={6} strokeLinecap="round" />
      {taps.map((c, i) => (t >= c && t < c + 16 ? <ClickRing key={i} x={tapX} y={tapY} t={t - c} ph={i * 0.4} color="#C8CCD8" /> : null))}
      <Floaty x={ex} y={ey} t={t} s={1.2} ph={1}>
        <WatchProp kind="chain" s={1} t={t} />
      </Floaty>
      <FloatLabel x={960} y={230} t={t - 40} text="CHAIN TAP" color="#C8CCD8" size={46} />
      <ClickTicks x={tapX + 50} y={tapY - 10} t={t} n={2} />
    </g>
  );
};

// ---------- P3S5: "I wasn't the one who broke my wrist. Yet, because I was carrying Sam's secret," (24–172 f) ----------
// Split screen feel: left = Sam's wrist (flashback), right = ME + chain watch.
export const P3S5: React.FC<ShotProps> = ({ t, len }) => {
  const p = me(t, { look: 0.2 }, [[0, 'neutral'], [100, 'worried']]);
  const [ex, ey] = earR(p);
  const cam = { cx: kf(t, [[0, 960], [len, 940]]), cy: kf(t, [[0, 610], [len, 580]]), s: kf(t, [[0, 1.15], [len, 1.15]]) };
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 940]]), kf(t, [[0, 610], [len, 580]]), kf(t, [[0, 1.15], [len, 1.15]]))}>
      <Classroom t={t + 700} id="ep305" time="day" />
      <Hero look={ME} pose={p} rimId="rimR" />
      <Floaty x={ex} y={ey} t={t} s={0.95} ph={1}>
        <WatchProp kind="chain" s={1} t={t} needle={t * 0.04} />
      </Floaty>
      {/* inset: Sam's wrist flashback */}
      {t > 60 ? (
        <g opacity={clamp((t - 60) / 20) * clamp((len - t) / 20)}>
          <rect x={250} y={380} width={400} height={240} rx={14} fill="#F6EFDF" stroke={INK} strokeWidth={5} />
          <text x={450} y={425} textAnchor="middle" fontSize={26} fill={INK} fontWeight={700} fontFamily="'Segoe Print',cursive">NOT MY WRIST</text>
          {/* bandaged wrist */}
          <g transform="translate(450 520)">
            <ellipse rx={90} ry={40} fill="#E8B48A" stroke={INK} strokeWidth={5} />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={-80 + i * 40} y={-34} width={30} height={68} rx={6} fill="#F4EEE0" stroke={INK} strokeWidth={3} />
            ))}
            <circle cx={70} cy={0} r={12} fill="#C9BFA8" stroke={INK} strokeWidth={3} />
          </g>
        </g>
      ) : null}
      <FloatLabel x={960} y={270} t={t - 100} text="SAM'S SECRET" color="#FF9E7A" size={48} />
      {/* chain tightening */}
      <path d={`M ${ex - 30} ${ey + 20} q -40 40 -20 90`} fill="none" stroke="#B4543F" strokeWidth={4} opacity={0.6 + 0.3 * Math.sin(t * 0.2)} />
    </g>
  );
};

// ---------- P3S6: "and my own quiet terror that he'd get hurt worse if he played tomorrow," (6–130 f) ----------
// ME's worry visualized: thought bubble with Sam falling (small); chain watch glows red.
export const P3S6: React.FC<ShotProps> = ({ t, len }) => {
  const p = me(t, { look: 0.3, headTilt: 6 }, [[0, 'worried'], [90, 'worried']]);
  const [ex, ey] = earR(p);
  const thinkK = easeOut(clamp((t - 40) / 50));
  return (
    <g transform={camT(kf(t, [[0, 920], [len, 900]]), kf(t, [[0, 600], [len, 570]]), kf(t, [[0, 1.5], [len, 1.5]]))}>
      <Classroom t={t + 800} id="ep306" time="day" />
      <Hero look={ME} pose={p} rimId="rimR" />
      <Floaty x={ex} y={ey} t={t} s={0.95} ph={1}>
        <Glow x={0} y={0} r={50} o={0.4} kind="red" />
        <WatchProp kind="chain" s={1} t={t} needle={t * 0.05} />
      </Floaty>
      {/* thought bubble: Sam falling */}
      {thinkK > 0 ? (
        <g opacity={thinkK}>
          <ellipse cx={1250} cy={420} rx={180} ry={110} fill="#F6EFDF" opacity={0.9} />
          <circle cx={1130} cy={520} r={20} fill="#F6EFDF" />
          <circle cx={1080} cy={560} r={12} fill="#F6EFDF" />
          {/* mini Sam tumbling */}
          <g transform={`translate(1250 400) rotate(${t * 8}) scale(0.5)`}>
            <line x1={0} y1={0} x2={0} y2={-140} stroke={INK} strokeWidth={9} strokeLinecap="round" />
            <circle cx={0} cy={-165} r={22} fill="#8FD3FF" stroke={INK} strokeWidth={4} />
            <line x1={-16} y1={-120} x2={-50} y2={-80} stroke={INK} strokeWidth={7} strokeLinecap="round" />
            <line x1={16} y1={-120} x2={50} y2={-80} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          </g>
          {/* crack */}
          <path d="M 1330 340 l -20 30 l 16 26 l -22 30" stroke="#B4543F" strokeWidth={5} fill="none" />
        </g>
      ) : null}
      <FloatLabel x={960} y={270} t={t - 70} text="QUIET TERROR" color="#FF9E7A" size={48} />
      <FloatLabel x={960} y={340} t={t - 30} text="IF HE PLAYS TOMORROW" color="#F6EFDF" size={38} />
    </g>
  );
};

// ---------- P3S7: "the rule had claimed my worry as its own." (10–103 f) ----------
// The watch face fills with the marble (fear); ME realizes it's HIS prop now.
export const P3S7: React.FC<ShotProps> = ({ t, len }) => {
  const claim = easeInOut(clamp((t - 10) / 60));
  const p = me(t, { look: 0.4, headTilt: 8 }, [[0, 'neutral'], [70, 'shock']]);
  const [ex, ey] = earR(p);
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 860]]), kf(t, [[0, 610], [len, 560]]), kf(t, [[0, 1.85], [len, 1.85]]))}>
      <Classroom t={t + 900} id="ep307" time="day" />
      <Hero look={ME} pose={p} rimId="rimR" />
      <Floaty x={ex} y={ey} t={t} s={1.15} ph={1}>
        <WatchProp kind="chain" s={1.1} t={t} open={claim} />
        {/* marble inside the open lid */}
        {claim > 0.5 ? (
          <g transform="translate(0 -60) scale(0.8)">
            <K.MarbleProp s={1} t={t} clink={claim} />
          </g>
        ) : null}
      </Floaty>
      <ClickRing x={ex} y={ey} t={t > 70 ? (t - 70) * 0.7 : -99} color="#FF9E7A" />
      <FloatLabel x={960} y={260} t={t - 60} text="THE RULE CLAIMED IT" color="#FF9E7A" size={48} />
      <Tag x={960} y={330} t={t - 20} text="MY WORRY" w={220} />
    </g>
  );
};

export const p3c1Shots: ShotMap = {
  P3S1, P3S2, P3S3, P3S4, P3S5, P3S6, P3S7,
};
