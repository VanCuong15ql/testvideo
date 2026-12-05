import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p3c3 — Maya's advice, ME's fear. P3S17–P3S30 (~44 s).
// Cafeteria two-shot continues. Maya: "Then tell him." / "Then stop carrying the watch
// for him… Say what you actually mean, out loud, not the polite version, the real one."
// ME spirals: untouched applesauce, cold pennies stomach, "tattletale little brother."

const {
  ME, MAYA, Cafeteria, CafTable, WatchProp, DandelionProp, Floaty, FloatLabel, Tag,
  Hero, Glow, Dust, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt, idle,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle,
} = K;

const M_P = { x: 700, y: 950, s: 0.95 };
const A_P = { x: 560, y: 930, s: 0.9 };

const meP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'neutral']]): Pose => ({
  ...idle(M_P.x, M_P.y, M_P.s, { look: 0.3, ...extra }),
  ...faceAt(t, expr),
});
const mayaP = (t: number, extra: Partial<Pose> = {}, expr: Parameters<typeof faceAt>[1] = [[0, 'happy']]): Pose => ({
  ...idle(A_P.x, A_P.y, A_P.s, { look: 0.5, ...extra }),
  ...faceAt(t, expr),
});

const TwoShot: React.FC<{ t: number; len: number; me: Pose; maya: Pose; id: string; camS?: number; camDX?: number }> = ({ t, len, me, maya, id, camS = 1.25, camDX = 0 }) => {
  const cam = { cx: kf(t, [[0, 680 + camDX], [len, 660 + camDX]]), cy: kf(t, [[0, 620], [len, 590]]), s: kf(t, [[0, camS], [len, camS * 1.075]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 260} id={id} glow={0.9} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={me} rimId="rimR" />
      <Hero look={MAYA} pose={maya} rimId="rimL" />
      <Floaty x={A_P.x + 30} y={A_P.y - 160} t={t} s={0.7} ph={2}>
        <DandelionProp s={0.9} t={t} />
      </Floaty>
    </g>
  );
};

const meSay = (t: number, camS: number, wx: number, wy: number): [number, number] => scr(670, 605, camS, wx, wy);
const mayaSay = (t: number, camS: number, wx: number, wy: number): [number, number] => scr(670, 605, camS, wx, wy);

// ---------- P3S17: "Then tell him. He won't listen to me." (14–102 f) ----------
// Maya: "Then tell him." / ME: "He won't listen to me."
export const P3S17: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = mayaP(t, { look: -0.55 }, [[0, 'neutral'], [50, 'happy']]);
  const p1 = meP(t, { look: 0.55, headTilt: 6 }, [[0, 'worried']]);
  const camS = 1.3;
  const [ax, ay] = mayaSay(t, camS, A_P.x, A_P.y - 250);
  const [mx, my] = meSay(t, camS, M_P.x, M_P.y - 250);
  return (
    <>
      <TwoShot t={t} len={len} me={p1} maya={p2} id="ep317" camS={camS} />
      <Say x={ax + 40} y={ay - 80} tx={ax} ty={ay + 10} text="THEN TELL HIM." at={15} until={52} t={t} fs={42} maxW={360} />
      <Say x={mx + 60} y={my - 80} tx={mx} ty={my + 10} text="HE WON'T LISTEN TO ME." at={58} until={len - 4} t={t} fs={36} maxW={440} />
    </>
  );
};

// ---------- P3S18: "He thinks telling the truth is quitting." (9–84 f) ----------
// ME's line continues; Maya's dandelion dims slightly (her worry peek).
export const P3S18: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = mayaP(t, { look: -0.5, headTilt: 4 }, [[0, 'happy'], [60, 'worried']]);
  const p1 = meP(t, { look: 0.5, headTilt: 8 }, [[0, 'worried']]);
  const camS = 1.3;
  const [mx, my] = meSay(t, camS, M_P.x, M_P.y - 250);
  return (
    <>
      <TwoShot t={t} len={len} me={p1} maya={p2} id="ep318" camS={camS} />
      <Say x={mx + 50} y={my - 90} tx={mx} ty={my + 10} text="HE THINKS TELLING THE TRUTH IS QUITTING." at={10} until={len - 4} t={t} fs={36} maxW={620} />
    </>
  );
};

// ---------- P3S19: "Then stop carrying the watch for him." (19–91 f) ----------
// Maya's turn — she gestures at ME's ear; his chain watch swings.
export const P3S19: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = mayaP(t, { look: -0.55, armR: { a: -40, b: -60 } }, [[0, 'neutral'], [30, 'happy']]);
  const p1 = meP(t, { look: 0.4, headTilt: -4 }, [[0, 'neutral'], [60, 'worried']]);
  const camS = 1.35;
  const [ax, ay] = mayaSay(t, camS, A_P.x, A_P.y - 250);
  const [ex, ey] = [M_P.x + 45, M_P.y - 200];
  return (
    <>
      <TwoShot t={t} len={len} me={p1} maya={p2} id="ep319" camS={camS} />
      <Floaty x={ex} y={ey + Math.sin(t * 0.15) * 7} t={t} s={0.75} ph={1}>
        <WatchProp kind="chain" s={1} t={t} needle={t * 0.05} />
      </Floaty>
      <Say x={ax + 40} y={ay - 90} tx={ax} ty={ay + 10} text="THEN STOP CARRYING THE WATCH FOR HIM." at={20} until={len - 4} t={t} fs={36} maxW={560} />
    </>
  );
};

// ---------- P3S20: "Maya said simply. In this school," (18–95 f) ----------
// Maya calm; "In this school…" trailing.
export const P3S20: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = mayaP(t, { look: -0.5 }, [[0, 'neutral'], [60, 'smug']]);
  const p1 = meP(t, {}, [[0, 'neutral']]);
  const camS = 1.3;
  const [ax, ay] = mayaSay(t, camS, A_P.x, A_P.y - 250);
  return (
    <>
      <TwoShot t={t} len={len} me={p1} maya={p2} id="ep320" camS={camS} />
      <Say x={ax + 40} y={ay - 90} tx={ax} ty={ay + 10} text="IN THIS SCHOOL…" at={20} until={len - 4} t={t} fs={42} maxW={360} />
    </>
  );
};

// ---------- P3S21: "the prop only stays yours as long as you keep holding the secret inside." (4–109 f) ----------
// THE RULE visualized: chain from ME's ear → Sam's silhouette; links = secrets.
export const P3S21: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.4 }, [[0, 'neutral'], [70, 'worried']]);
  const p2 = mayaP(t, { look: -0.5 }, [[0, 'neutral']]);
  const camS = 1.15;
  const cam = { cx: kf(t, [[0, 800], [len, 850]]), cy: kf(t, [[0, 620], [len, 590]]), s: kf(t, [[0, camS], [len, camS * 1.075]]) };
  const [ex, ey] = scr(cam.cx, cam.cy, cam.s * 1, M_P.x + 45, M_P.y - 200);
  // Sam ghost at right edge
  const samGX = scr(cam.cx, cam.cy, cam.s, 1500, 850);
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 300} id="ep321" glow={0.85} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={MAYA} pose={p2} rimId="rimL" />
      <Floaty x={M_P.x + 45} y={M_P.y - 200} t={t} s={0.75} ph={1}>
        <WatchProp kind="chain" s={1} t={t} />
      </Floaty>
      {/* chain links running to Sam's ghost */}
      <path d={`M ${M_P.x + 30} ${M_P.y - 190} Q ${(M_P.x + 1500) / 2} ${M_P.y - 320} 1490 ${870}`} fill="none" stroke="#B4543F" strokeWidth={5} strokeDasharray="14 8" opacity={0.6} />
      {/* link nodes = secrets */}
      {[0.2, 0.45, 0.7].map((k, i) => {
        const lx = lerp(M_P.x + 30, 1490, k), ly = lerp(M_P.y - 190, 870, k) - Math.sin(k * Math.PI) * 80;
        return <rect key={i} x={lx - 9} y={ly - 9} width={18} height={18} rx={4} transform={`rotate(45 ${lx} ${ly})`} fill="#F2B95C" stroke={INK} strokeWidth={3} opacity={0.9} />;
      })}
      {/* Sam ghost silhouette */}
      <g opacity={0.55} transform="translate(1500 870) scale(0.8)">
        <line x1={0} y1={0} x2={0} y2={-200} stroke={INK} strokeWidth={11} strokeLinecap="round" />
        <circle cx={0} cy={-230} r={28} fill={INK} />
      </g>
      <FloatLabel x={960} y={250} t={t - 70} text="THE PROP STAYS YOURS" color="#F2B95C" size={44} />
      <FloatLabel x={960} y={315} t={t - 30} text="WHILE YOU HOLD THE SECRET" color="#F6EFDF" size={38} />
    </g>
  );
};

// ---------- P3S22: "Say what you actually mean, out loud," (17–81 f) ----------
// Maya emphasizes; dandelion glows.
export const P3S22: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = mayaP(t, { look: -0.55, armR: { a: -50, b: -70 } }, [[0, 'neutral'], [30, 'happy']]);
  const p1 = meP(t, {}, [[0, 'neutral']]);
  const camS = 1.3;
  const [ax, ay] = mayaSay(t, camS, A_P.x, A_P.y - 250);
  return (
    <>
      <TwoShot t={t} len={len} me={p1} maya={p2} id="ep322" camS={camS} />
      <Say x={ax + 40} y={ay - 90} tx={ax} ty={ay + 10} text="SAY WHAT YOU ACTUALLY MEAN," at={18} until={len - 4} t={t} fs={38} maxW={560} />
    </>
  );
};

// ---------- P3S23: "not the polite version, the real one, and see what happens." (6–108 f) ----------
// Two speech-bubble versions: crossed "polite" vs bold "REAL".
export const P3S23: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = mayaP(t, { look: -0.5 }, [[0, 'neutral'], [60, 'happy']]);
  const p1 = meP(t, {}, [[0, 'neutral']]);
  const camS = 1.25;
  const cam = { cx: 670, cy: 600, s: camS };
  const politeK = clamp((t - 20) / 40);
  const realK = clamp((t - 55) / 40);
  return (
    <g transform={camT(kf(t, [[0, 670], [len, 650]]), kf(t, [[0, 610], [len, 585]]), kf(t, [[0, 1.25], [len, 1.35]]))}>
      <Cafeteria t={t + 350} id="ep323" glow={0.9} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={MAYA} pose={p2} rimId="rimL" />
      {/* polite version — greyed, crossed */}
      <g opacity={politeK * 0.6} transform="translate(960 330)">
        <rect x={-260} y={-44} width={520} height={88} rx={24} fill="#8A93AE" stroke={INK} strokeWidth={4} opacity={0.5} />
        <text x={0} y={10} textAnchor="middle" fontSize={32} fill="#F6EFDF" fontWeight={700} fontFamily="'Segoe Print',cursive">“maybe it's fine?”</text>
        {politeK > 0.7 ? <line x1={-220} y1={-24} x2={220} y2={24} stroke="#B4543F" strokeWidth={7} /> : null}
      </g>
      {/* real version — bright */}
      {realK > 0 ? (
        <g opacity={realK} transform="translate(960 430)">
          <rect x={-300} y={-50} width={600} height={100} rx={26} fill="#F2B95C" stroke={INK} strokeWidth={5} />
          <text x={0} y={12} textAnchor="middle" fontSize={36} fill={INK} fontWeight={700} fontFamily="'Segoe Print',cursive">“YOUR WRIST IS BROKEN.”</text>
        </g>
      ) : null}
      <FloatLabel x={960} y={270} t={t - 60} text="THE REAL ONE" color="#F2B95C" size={50} />
      <FloatLabel x={960} y={520} t={t - 20} text="AND SEE WHAT HAPPENS" color="#F6EFDF" size={40} />
    </g>
  );
};

// ---------- P3S24: "I stared down at my untouched applesauce." (17–99 f) ----------
// Insert: applesauce cup, spoon stuck, untouched; ME's shadow over it.
export const P3S24: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.5, headTilt: 10 }, [[0, 'worried']]);
  const cam = { cx: kf(t, [[0, M_P.x + 100], [len, M_P.x + 80]]), cy: kf(t, [[0, M_P.y - 60], [len, M_P.y - 40]]), s: kf(t, [[0, 2.6], [len, 2.75]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 400} id="ep324" glow={0.8} />
      {/* applesauce cup on tray */}
      <g transform={`translate(${M_P.x + 60} ${M_P.y - 10})`}>
        <rect x={-50} y={-46} width={100} height={92} rx={12} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
        <rect x={-42} y={-36} width={84} height={60} rx={8} fill="#E8C86A" stroke="#C9A04A" strokeWidth={3} />
        {/* untouched surface — skin layer intact */}
        <ellipse cx={0} cy={-20} rx={38} ry={12} fill="#F2DCA0" />
        {/* spoon stuck upright, unused */}
        <g transform="translate(30 -50) rotate(12)">
          <rect x={-4} y={-50} width={8} height={90} rx={4} fill="#C8CCD8" stroke={INK} strokeWidth={2.5} />
          <ellipse cx={0} cy={-56} rx={14} ry={18} fill="#C8CCD8" stroke={INK} strokeWidth={3} />
        </g>
        {/* condensation dot — it's been sitting */}
        <circle cx={-24} cy={20} r={4} fill="#BFE6FF" opacity={0.8} />
      </g>
      {/* ME's shadow over the tray */}
      <ellipse cx={M_P.x + 60} cy={M_P.y + 30} rx={140} ry={30} fill="#171327" opacity={0.3} />
      <FloatLabel x={960} y={240} t={t - 50} text="UNTOUCHED APPLESAUCE" color="#E8C86A" size={44} />
    </g>
  );
};

// ---------- P3S25: "My stomach felt like it was... full of cold pennies." (6–98 f) ----------
// Stomach icon: coins (pennies) rattling inside a belly outline.
export const P3S25: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.4, headTilt: 8, armL: { a: -16, b: -20 } }, [[0, 'worried'], [60, 'worried']]);
  const p2 = mayaP(t, { look: -0.4 }, [[0, 'neutral']]);
  const camS = 1.4;
  const cam = { cx: kf(t, [[0, 850], [len, 830]]), cy: kf(t, [[0, 620], [len, 590]]), s: kf(t, [[0, camS], [len, camS * 1.1]]) };
  const [ex, ey] = [M_P.x + 45, M_P.y - 200];
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 450} id="ep325" glow={0.8} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={MAYA} pose={p2} rimId="rimL" />
      <Floaty x={ex} y={ey} t={t} s={0.75} ph={1}>
        <WatchProp kind="chain" s={1} t={t} />
      </Floaty>
      {/* stomach window: coins inside belly */}
      <g transform={`translate(${M_P.x + 30} ${M_P.y - 60})`} opacity={clamp((t - 30) / 20)}>
        <ellipse rx={80} ry={60} fill="#F6EFDF" opacity={0.85} stroke={INK} strokeWidth={4} />
        {/* coins rattling */}
        {[0, 1, 2, 3, 4].map((i) => {
          const rattle = Math.sin(t * 0.9 + i * 2) * 8;
          return <circle key={i} cx={-30 + i * 16} cy={10 + rattle * 0.4} r={9} fill="#C99A4A" stroke={INK} strokeWidth={2.5} opacity={0.9} />;
        })}
        {/* cold tint */}
        <ellipse rx={80} ry={60} fill="#BFE6FF" opacity={0.15} />
      </g>
      {/* rattle sound ticks */}
      <ClickTicks x={M_P.x + 120} y={M_P.y - 80} t={t} n={2} />
      <FloatLabel x={960} y={260} t={t - 40} text="FULL OF COLD PENNIES" color="#C99A4A" size={44} />
    </g>
  );
};

// ---------- P3S26: "If I spoke up in front of half the eighth grade and Coach Rivera," (10–108 f) ----------
// Wide cafeteria; spotlight on ME; crowd silhouettes.
export const P3S26: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.2 }, [[0, 'worried'], [80, 'shock']]);
  const p2 = mayaP(t, { look: -0.5 }, [[0, 'neutral']]);
  const camS = 0.95;
  const cam = { cx: kf(t, [[0, 900], [len, 880]]), cy: kf(t, [[0, 620], [len, 595]]), s: kf(t, [[0, camS], [len, camS * 1.075]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 500} id="ep326" glow={0.8} />
      {/* crowd silhouettes rows */}
      {[0, 1, 2].map((r) =>
        Array.from({ length: 5 }, (_, i) => (
          <g key={`${r}-${i}`} transform={`translate(${500 + i * 280} ${760 + r * 90}) scale(0.55)`} opacity={0.8}>
            <circle cx={0} cy={-140} r={26} fill={INK} />
            <line x1={0} y1={-110} x2={0} y2={40} stroke={INK} strokeWidth={12} strokeLinecap="round" />
          </g>
        )),
      )}
      {/* Coach silhouette far */}
      <g transform="translate(1500 700) scale(0.9)" opacity={0.9}>
        <line x1={0} y1={0} x2={0} y2={-240} stroke={INK} strokeWidth={13} strokeLinecap="round" />
        <circle cx={0} cy={-275} r={30} fill={INK} />
      </g>
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={MAYA} pose={p2} rimId="rimL" />
      {/* spotlight cone on ME */}
      <polygon points={`${M_P.x - 100},${M_P.y - 320} ${M_P.x + 220},${M_P.y - 320} ${M_P.x + 320},${M_P.y + 60} ${M_P.x - 220},${M_P.y + 60}`} fill="#FFE9A0" opacity={0.08 + 0.03 * Math.sin(t * 0.15)} />
      <FloatLabel x={960} y={250} t={t - 60} text="HALF THE EIGHTH GRADE" color="#F6EFDF" size={46} />
      <FloatLabel x={960} y={315} t={t - 30} text="+ COACH RIVERA" color="#FF9E7A" size={42} />
    </g>
  );
};

// ---------- P3S27: "Sam would be furious." (7–54 f) ----------
// Sam's face flashes angry (red-tinted memory); ME flinches.
export const P3S27: React.FC<ShotProps> = ({ t, len }) => {
  const flash = t > 15 && t < 45;
  const p1 = meP(t, { look: 0.4, headTilt: -6 }, [[0, 'worried'], [len, 'shock']]);
  const p2 = mayaP(t, { look: -0.5 }, [[0, 'neutral']]);
  const camS = 1.4;
  const cam = { cx: kf(t, [[0, 750], [len, 720]]), cy: kf(t, [[0, 620], [len, 590]]), s: kf(t, [[0, camS], [len, camS * 1.075]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 550} id="ep327" glow={0.8} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={MAYA} pose={p2} rimId="rimL" />
      {/* Sam's angry face flash */}
      {flash ? (
        <g opacity={clamp((t - 15) / 8) * clamp((45 - t) / 8) * 0.8}>
          <rect x={-200} y={150} width={500} height={300} rx={20} fill="#B4543F" opacity={0.85} />
          <Hero look={K.SAM} pose={{ ...idle(700, 1050, 1.0, { look: -0.5, headTilt: -10 }), ...faceAt(t, [[0, 'shock']]) }} rimId="rimR" />
        </g>
      ) : null}
      {/* anger lines */}
      {flash ? [0, 1, 2].map((i) => (
        <path key={i} d={`M ${1100 + i * 40} ${400 + i * 30} l 30 -30 M ${1140 + i * 40} ${370 + i * 30} l 30 0`} stroke="#FF6A5A" strokeWidth={5} strokeLinecap="round" />
      )) : null}
      <FloatLabel x={960} y={250} t={t - 30} text="SAM WOULD BE FURIOUS" color="#FF6A5A" size={48} />
    </g>
  );
};

// ---------- P3S28: "He might not talk to me for a month." (15–70 f) ----------
// Calendar month grid; Sam's silhouette fades from it.
export const P3S28: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.4 }, [[0, 'worried']]);
  const p2 = mayaP(t, { look: -0.5 }, [[0, 'neutral']]);
  const camS = 1.2;
  const cam = { cx: kf(t, [[0, 750], [len, 720]]), cy: kf(t, [[0, 620], [len, 595]]), s: kf(t, [[0, camS], [len, camS * 1.075]]) };
  const fade = easeInOut(clamp((t - 30) / 40));
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 600} id="ep328" glow={0.8} />
      {/* calendar overlay */}
      <g transform="translate(1250 420)" opacity={0.9}>
        <rect x={-160} y={-110} width={320} height={220} rx={12} fill="#F4EEE0" stroke={INK} strokeWidth={5} />
        <rect x={-160} y={-110} width={320} height={50} rx={12} fill="#8A93AE" />
        <text x={0} y={-74} textAnchor="middle" fontSize={30} fill="#F6EFDF" fontWeight={700} fontFamily="'Segoe Print',cursive">A MONTH</text>
        {Array.from({ length: 28 }, (_, i) => {
          const cx = -120 + (i % 7) * 40, cy = -30 + Math.floor(i / 7) * 34;
          return <rect key={i} x={cx} y={cy} width={30} height={26} rx={4} fill={i === 12 ? '#B4543F' : '#E8E4D8'} stroke={INK} strokeWidth={2} opacity={1 - fade * (i === 12 ? 0 : 0)} />;
        })}
        {/* Sam's X on day 12 fading */}
        {fade < 0.9 ? (
          <g opacity={1 - fade}>
            <line x1={-80} y1={-16} x2={-50} y2={10} stroke="#B4543F" strokeWidth={6} />
            <line x1={-50} y1={-16} x2={-80} y2={10} stroke="#B4543F" strokeWidth={6} />
          </g>
        ) : null}
      </g>
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={MAYA} pose={mayaP(t, { look: -0.5 }, [[0, 'neutral']])} rimId="rimL" />
      <FloatLabel x={960} y={250} t={t - 40} text="NOT TALK TO ME" color="#8A93AE" size={46} />
      <FloatLabel x={960} y={315} t={t - 15} text="FOR A MONTH" color="#F6EFDF" size={46} />
    </g>
  );
};

// ---------- P3S29: "Worse, if I was wrong and his wrist was fine," (23–108 f) ----------
// "WORSE" tag; wrist shown healed (green check) — the opposite fear.
export const P3S29: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.45, headTilt: 8 }, [[0, 'worried']]);
  const p2 = mayaP(t, { look: -0.5 }, [[0, 'neutral']]);
  const camS = 1.3;
  const cam = { cx: kf(t, [[0, 780], [len, 760]]), cy: kf(t, [[0, 620], [len, 590]]), s: kf(t, [[0, camS], [len, camS * 1.075]]) };
  const checkK = easeOut(clamp((t - 60) / 30));
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 650} id="ep329" glow={0.8} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={MAYA} pose={p2} rimId="rimL" />
      {/* healed wrist icon */}
      <g transform={`translate(1150 380)`} opacity={checkK}>
        <rect x={-80} y={-60} width={160} height={120} rx={14} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={0} rx={50} ry={24} fill="#E8B48A" stroke={INK} strokeWidth={4} />
        {/* green check */}
        <path d="M -30 -10 L -8 12 L 32 -20" stroke="#3E7A4A" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Tag x={960} y={310} t={t - 30} text="WORSE" w={160} />
      <FloatLabel x={960} y={380} t={t - 20} text="IF HIS WRIST WAS FINE" color="#8FD3FF" size={40} />
    </g>
  );
};

// ---------- P3S30: "I'd look like a tattletale little brother making a scene." (5–97 f) ----------
// ME imagined as "tattletale": megaphone + pointing finger + kids staring.
export const P3S30: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = meP(t, { look: 0.3, headTilt: -6 }, [[0, 'worried'], [len, 'shock']]);
  const p2 = mayaP(t, { look: -0.5 }, [[0, 'neutral']]);
  const camS = 1.25;
  const cam = { cx: kf(t, [[0, 780], [len, 760]]), cy: kf(t, [[0, 620], [len, 590]]), s: kf(t, [[0, camS], [len, camS * 1.1]]) };
  return (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Cafeteria t={t + 700} id="ep330" glow={0.75} />
      <CafTable x={M_P.x + 60} y={M_P.y + 30} s={0.85} milk={false} />
      <Hero look={ME} pose={p1} rimId="rimR" />
      <Hero look={MAYA} pose={p2} rimId="rimL" />
      {/* tattletale visual: megaphone + pointing hand + staring eyes */}
      <g transform={`translate(${M_P.x + 140} ${M_P.y - 160})`} opacity={0.85}>
        {/* megaphone */}
        <path d="M 0 0 L 60 -24 L 60 24 L 0 0 Z" fill="#F2B95C" stroke={INK} strokeWidth={4} />
        <rect x={-24} y={-10} width={26} height={20} rx={6} fill="#C9A04A" stroke={INK} strokeWidth={4} />
        {/* sound blasts */}
        {[0, 1].map((i) => (
          <path key={i} d={`M ${70 + i * 20} ${-14 + i * 14} q 16 -8 24 0 M ${70 + i * 20} ${14 - i * 14} q 16 8 24 0`} stroke="#F2B95C" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
        ))}
      </g>
      {/* staring eyes from crowd */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${400 + i * 500} 380)`} opacity={0.7}>
          <ellipse rx={26} ry={14} fill="#F6EFDF" stroke={INK} strokeWidth={3} />
          <circle cx={-8} cy={0} r={5} fill={INK} />
          <circle cx={8} cy={0} r={5} fill={INK} />
        </g>
      ))}
      <FloatLabel x={960} y={250} t={t - 50} text="TATTLETALE" color="#F2B95C" size={52} />
      <FloatLabel x={960} y={320} t={t - 20} text="LITTLE BROTHER · MAKING A SCENE" color="#F6EFDF" size={38} />
    </g>
  );
};

export const p3c3Shots: ShotMap = {
  P3S17, P3S18, P3S19, P3S20, P3S21, P3S22, P3S23, P3S24, P3S25, P3S26, P3S27, P3S28, P3S29, P3S30,
};
