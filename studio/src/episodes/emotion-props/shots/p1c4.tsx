import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p1c4 — Mr. Gable the janitor. P1S24–P1S31 (~32 s).
// Set: Hallway (dusk), supply closet door ajar, Gable leaning on a mop.
// His props: PadlockProp (guilt) + PlaneProp (quiet regrets) drifting behind his cap.
// P1S29–30: panicked student drops milk carton → Gable: "Careful, kid." (Say bubble)
// P1S31: shovel-not-broom tag.

const {
  ME, GABLE, Hallway, HallForeground, PadlockProp, PlaneProp, CartonProp, Floaty, FloatLabel, Tag,
  Hero, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt, idle, walkPose,
  INK, Say, scr, headTop, ClickRing, ClickTicks, Dust, Glow, Sparkle,
} = K;

const G = { x: 1180, y: 990, s: 1.05 };

const gable = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(G.x, G.y, G.s, { look: -0.3, ...extra }),
  ...faceAt(t, expr),
});

/** Mop Gable leans on — drawn in world space, top at his hands. */
const Mop: React.FC<{ x: number; y: number; t: number; lean?: number }> = ({ x, y, t, lean = 0.12 }) => (
  <g transform={`translate(${x} ${y}) rotate(${lean * 57.3})`}>
    <line x1={0} y1={0} x2={0} y2={-300} stroke="#8A6A3A" strokeWidth={9} strokeLinecap="round" />
    <rect x={-14} y={-330} width={28} height={60} rx={8} fill="#C9A06A" stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M ${-14 + i * 9} -270 q ${-4 + i} 20 ${2 - i} 46`} stroke="#F4EEE0" strokeWidth={5} fill="none" strokeLinecap="round" />
    ))}
  </g>
);

// ---------- P1S24: "Even the school janitor, Mr. Gable," (16–89 f) ----------
// Slow push on Gable by the supply closet; padlock already bobbing.
export const P1S24: React.FC<ShotProps> = ({ t, len }) => {
  const p = gable(t, { armL: { a: 18, b: -14 } }, [[0, 'neutral'], [60, 'smug']]);
  const [px, py] = [G.x - 60, G.y - 300];
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 1060]]), kf(t, [[0, 640], [len, 600]]), kf(t, [[0, 1.15], [len, 1.15]]))}>
      <Hallway t={t + 1400} id="ep24" clock={false} glow={0.8} />
      {/* supply closet */}
      <g transform={`translate(${G.x + 190} ${G.y - 60})`}>
        <rect x={-80} y={-320} width={160} height={330} fill="#2A2450" stroke={INK} strokeWidth={5} />
        <rect x={-64} y={-300} width={128} height={12} rx={4} fill="#4A4480" />
        <text x={0} y={-270} textAnchor="middle" fontSize={26} fill="#8B7BB8" fontFamily="monospace">SUPPLIES</text>
        <rect x={-56} y={-250} width={112} height={180} rx={6} fill="#221D3C" stroke="#4A4480" strokeWidth={3} />
        {/* mop bucket */}
        <path d="M -30 10 L 30 10 L 22 60 L -22 60 Z" fill="#8A93AE" stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={10} rx={30} ry={8} fill="#6A7390" />
      </g>
      <Mop x={G.x + 60} y={G.y + 40} t={t} />
      <Hero look={GABLE} pose={p} rimId="rimR" />
      <Floaty x={px + Math.sin(t * 0.1) * 8} y={py + Math.cos(t * 0.13) * 7} t={t} s={0.8} ph={1}>
        <PadlockProp s={1} t={t} />
      </Floaty>
      <FloatLabel x={960} y={310} t={t - 30} text="MR. GABLE" color="#F6EFDF" size={48} />
      <Dust t={t} seed={66} x0={700} y0={500} w={800} h={420} n={16} o={0.35} />
    </g>
  );
};

// ---------- P1S25: "has a permanent collection of floating oddities bobbing around his flannel cap." (5–153 f) ----------
// Wide: three props orbit his cap — padlock, plane, plus a stray marble.
export const P1S25: React.FC<ShotProps> = ({ t, len }) => {
  const p = gable(t, {}, [[0, 'neutral'], [90, 'smug']]);
  const orbs: [number, number, number][] = [
    [G.x - 120, G.y - 330, 0], [G.x + 110, G.y - 360, 2.1], [G.x + 40, G.y - 420, 4.2],
  ];
  return (
    <g transform={camT(kf(t, [[0, 1050], [len, 1100]]), kf(t, [[0, 610], [len, 570]]), kf(t, [[0, 1.075], [len, 1.075]]))}>
      <Hallway t={t + 1500} id="ep25" clock={false} glow={0.75} />
      <Mop x={G.x + 60} y={G.y + 40} t={t} />
      <Hero look={GABLE} pose={p} rimId="rimR" />
      {orbs.map(([ox, oy, ph], i) => {
        const a = t * 0.07 + ph;
        const x = ox + Math.cos(a) * 46, y = oy + Math.sin(a * 1.3) * 26;
        return (
          <Floaty key={i} x={x} y={y} t={t} s={0.62} ph={i}>
            {i === 0 ? <PadlockProp s={1} t={t} /> : i === 1 ? <PlaneProp s={1} t={t} /> : <K.MarbleProp s={1} t={t} />}
          </Floaty>
        );
      })}
      <FloatLabel x={960} y={290} t={t - 50} text="ODDITIES" color="#F2B95C" size={52} />
      {/* orbit rings */}
      <ellipse cx={G.x} cy={G.y - 360} rx={150} ry={80} fill="none" stroke="#8FD3FF" strokeWidth={2} strokeDasharray="8 10" opacity={0.3} />
    </g>
  );
};

// ---------- P1S26: "Because he sweeps up everyone's forgotten excuses and quiet regrets after the final bell," (23–171 f) ----------
// Golden-hour light; dust of regrets sparkles; Gable sweeps (mop rocks).
export const P1S26: React.FC<ShotProps> = ({ t, len }) => {
  const p = gable(t, { armL: { a: 24 + Math.sin(t * 0.25) * 6, b: -30 } }, [[0, 'neutral'], [80, 'smug']]);
  const [px, py] = [G.x - 60, G.y - 300];
  const sweep = Math.sin(t * 0.22) * 10;
  return (
    <g transform={camT(kf(t, [[0, 1020], [len, 990]]), kf(t, [[0, 630], [len, 585]]), kf(t, [[0, 1.2], [len, 1.2]]))}>
      <Hallway t={t + 1600} id="ep26" clock={false} glow={1.4} />
      {/* warm shaft from window */}
      <polygon points="1560,380 1780,345 2100,1080 1300,1080" fill="#F2B95C" opacity={0.12} />
      <g transform={`translate(${G.x - 40 + sweep} ${G.y + 40}) rotate(${0.12 * 57.3 + sweep * 0.3})`}>
        <line x1={0} y1={0} x2={0} y2={-300} stroke="#8A6A3A" strokeWidth={9} strokeLinecap="round" />
        <rect x={-14} y={-330} width={28} height={60} rx={8} fill="#C9A06A" stroke={INK} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M ${-14 + i * 9} -270 q ${-4 + i} 20 ${2 - i} 46`} stroke="#F4EEE0" strokeWidth={5} fill="none" strokeLinecap="round" />
        ))}
      </g>
      <Hero look={GABLE} pose={p} rimId="rimR" />
      <Floaty x={px} y={py} t={t} s={0.8} ph={2}>
        <PadlockProp s={1} t={t} />
      </Floaty>
      <Floaty x={px + 90} y={py - 60} t={t} s={0.6} ph={4}>
        <PlaneProp s={1} t={t} />
      </Floaty>
      {/* regret dust motes */}
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={900 + i * 120 + Math.sin(t * 0.1 + i) * 20} cy={850 - ((t * 1.5 + i * 90) % 260)} r={3} fill="#FFE9A0" opacity={0.5} />
      ))}
      <FloatLabel x={960} y={300} t={t - 60} text="AFTER THE FINAL BELL" color="#F2B95C" size={46} />
    </g>
  );
};

// ---------- P1S27: "a miniature brass padlock and a tiny," (6–104 f) ----------
// Close-up on the padlock prop; it clicks shut on a beat.
export const P1S27: React.FC<ShotProps> = ({ t, len }) => {
  const shut = easeOut(clamp((t - 50) / 15));
  return (
    <g transform={camT(kf(t, [[0, 1040], [len, 1080]]), kf(t, [[0, 660], [len, 680]]), kf(t, [[0, 3.15], [len, 3.15]]))}>
      <Hallway t={t + 1700} id="ep27" clock={false} glow={0.7} />
      {/* Gable's cap edge bottom of frame */}
      <ellipse cx={1180} cy={990 - 60} rx={120} ry={40} fill="#7A4A2A" stroke={INK} strokeWidth={5} />
      <Floaty x={1180 - 80} y={990 - 340} t={t} s={1.5} ph={1}>
        <PadlockProp s={1.2} t={t} rot={shut * 30} />
      </Floaty>
      {t > 50 && t < 80 ? <ClickRing x={1180 - 80} y={990 - 340} t={t - 50} color="#F2B95C" /> : null}
      <ClickTicks x={1180 - 20} y={990 - 350} t={t} n={2} />
      <Tag x={1180 - 260} y={990 - 460} t={t - 40} text="PADLOCK" w={140} />
    </g>
  );
};

// ---------- P1S28: "folded paper airplane drift lazily behind his left ear." (3–106 f) ----------
// Plane loops lazily behind his ear.
export const P1S28: React.FC<ShotProps> = ({ t, len }) => {
  const p = gable(t, {}, [[0, 'neutral'], [70, 'smug']]);
  const a = t * 0.05;
  const px = G.x - 110 + Math.cos(a) * 30, py = G.y - 320 + Math.sin(a * 1.6) * 22;
  return (
    <g transform={camT(kf(t, [[0, 1060], [len, 1100]]), kf(t, [[0, 600], [len, 570]]), kf(t, [[0, 1.4], [len, 1.4]]))}>
      <Hallway t={t + 1800} id="ep28" clock={false} glow={0.75} />
      <Mop x={G.x + 60} y={G.y + 40} t={t} />
      <Hero look={GABLE} pose={p} rimId="rimR" />
      <Floaty x={px} y={py} t={t} s={0.75} ph={3}>
        <PlaneProp s={1} t={t} rot={Math.sin(a) * 20} />
      </Floaty>
      {/* lazy drift trail */}
      <path d={`M ${px - 60} ${py + 20} q 30 14 60 4`} fill="none" stroke="#8FD3FF" strokeWidth={3} strokeDasharray="6 8" opacity={0.4} />
      <FloatLabel x={960} y={290} t={t - 40} text="QUIET REGRETS" color="#8FD3FF" size={46} />
    </g>
  );
};

// ---------- P1S29: "When a student drops a milk carton and panics, Mr. Gable just leans on his mop and says," (17–167 f) ----------
// Kid (ME small) at left drops CartonProp; it bounces; Gable doesn't move.
export const P1S29: React.FC<ShotProps> = ({ t, len }) => {
  const dropK = easeIn(clamp((t - 17) / 18));
  const p = gable(t, {}, [[0, 'neutral'], [100, 'smug']]);
  const kidY = 1030;
  const [cx, cy] = [620 + 30 * dropK, lerp(700, 980, dropK * dropK)];
  const cam = { cx: kf(t, [[0, 900], [len, 920]]), cy: kf(t, [[0, 620], [len, 600]]), s: kf(t, [[0, 1.175], [len, 1.175]]) };
  const [gx, gy] = scr(cam.cx, cam.cy, cam.s, G.x, G.y - 260);
  return (
    <>
      <g transform={camT(kf(t, [[0, 900], [len, 920]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 1.175], [len, 1.175]]))}>
        <Hallway t={t + 1900} id="ep29" clock={false} door="shut" glow={0.85} />
        <Mop x={G.x + 60} y={G.y + 40} t={t} />
        <Hero look={GABLE} pose={p} rimId="rimR" />
        <Floaty x={G.x - 80} y={G.y - 340} t={t} s={0.8} ph={1}>
          <PadlockProp s={1} t={t} />
        </Floaty>
        {/* panicked kid */}
        <Hero look={ME} pose={poseAt(t, [
          { f: 0, p: idle(620, kidY, 0.95, { look: 0.7 }) },
          { f: 20, p: { look: 0.8, headTilt: -10, armR: { a: -60, b: -80 } } },
          { f: len, p: { look: 0.7, headTilt: -12, armR: { a: -55, b: -75 } } },
        ])} rimId="rimL" />
        {/* milk carton mid-drop */}
        <g transform={`translate(${cx} ${cy}) rotate(${dropK * 200})`} opacity={clamp((t - 15) / 8)}>
          <CartonProp s={0.9} rot={0} />
        </g>
        {/* splash puddle */}
        {dropK > 0.9 ? <ellipse cx={650} cy={992} rx={30 + (dropK - 0.9) * 200} ry={8} fill="#BFE6FF" opacity={0.5} /> : null}
      </g>
      <Say x={gx + 260} y={gy - 60} tx={gx + 40} ty={gy + 10} text="CAREFUL, KID." at={95} until={len - 4} t={t} fs={38} maxW={360} />
      <FloatLabel x={960} y={290} t={t - 20} text="MILK CARTON INCIDENT" color="#F6EFDF" size={40} />
    </>
  );
};

// ---------- P1S30: "careful, kid." (9–48 f) ----------
// Tight two-shot: Gable's flat delivery; kid frozen.
export const P1S30: React.FC<ShotProps> = ({ t, len }) => {
  const p = gable(t, { look: 0.15 }, [[0, 'neutral'], [20, 'smug']]);
  const kid = poseAt(t, [
    { f: 0, p: idle(760, 1030, 0.95, { look: 0.5, headTilt: -12 }) },
    { f: len, p: { look: 0.55, headTilt: -10 } },
  ]);
  const cam = { cx: kf(t, [[0, 960], [len, 970]]), cy: kf(t, [[0, 640], [len, 615]]), s: kf(t, [[0, 1.425], [len, 1.425]]) };
  const [gx, gy] = scr(cam.cx, cam.cy, cam.s, G.x, G.y - 280);
  return (
    <>
      <g transform={camT(kf(t, [[0, 960], [len, 970]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.425], [len, 1.425]]))}>
        <Hallway t={t + 2000} id="ep30" clock={false} glow={0.8} />
        <Mop x={G.x + 60} y={G.y + 40} t={t} />
        <Hero look={GABLE} pose={p} rimId="rimR" />
        <Hero look={ME} pose={{ ...kid, ...faceAt(t, [[0, 'shock'], [len, 'worried']]) }} rimId="rimL" />
        <Floaty x={G.x - 80} y={G.y - 340} t={t} s={0.75} ph={1}>
          <PadlockProp s={1} t={t} />
        </Floaty>
      </g>
      <Say x={gx + 300} y={gy - 70} tx={gx + 60} ty={gy - 10} text="CAREFUL, KID." at={9} until={len - 2} t={t} fs={42} maxW={380} />
    </>
  );
};

// ---------- P1S31: "Drop enough guilt on that linoleum and I'll need a shovel, not a broom." (5–128 f) ----------
// Punchline: a shovel materializes beside the mop with a clang; Gable deadpan.
export const P1S31: React.FC<ShotProps> = ({ t, len }) => {
  const p = gable(t, { look: 0.2 }, [[0, 'neutral'], [60, 'smug']]);
  const shovelK = easeOut(clamp((t - 70) / 20));
  const clang = t > 70 && t < 95;
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 960]]), kf(t, [[0, 630], [len, 590]]), kf(t, [[0, 1.35], [len, 1.35]]))}>
      <Hallway t={t + 2100} id="ep31" clock={false} glow={0.75} />
      <Mop x={G.x + 60} y={G.y + 40} t={t} />
      <Hero look={GABLE} pose={p} rimId="rimR" />
      {/* shovel slides in */}
      <g transform={`translate(${G.x - 180 - (1 - shovelK) * 200} ${G.y - 20}) rotate(18)`} opacity={shovelK}>
        <line x1={0} y1={0} x2={0} y2={-260} stroke="#8A6A3A" strokeWidth={10} strokeLinecap="round" />
        <path d="M -30 -290 L 30 -290 L 20 -220 L -20 -220 Z" fill="#9AA3B8" stroke={INK} strokeWidth={5} />
      </g>
      {clang ? <ClickRing x={G.x - 260} y={G.y - 260} t={t - 70} color="#C9D2E8" /> : null}
      <Floaty x={G.x - 80} y={G.y - 340} t={t} s={0.8} ph={1}>
        <PadlockProp s={1} t={t} />
      </Floaty>
      <FloatLabel x={960} y={300} t={t - 50} text="SHOVEL > BROOM" color="#F6EFDF" size={50} />
      <Tag x={960} y={390} t={t - 15} text="NOT A BROOM" w={220} />
    </g>
  );
};

export const p1c4Shots: ShotMap = {
  P1S24, P1S25, P1S26, P1S27, P1S28, P1S29, P1S30, P1S31,
};
