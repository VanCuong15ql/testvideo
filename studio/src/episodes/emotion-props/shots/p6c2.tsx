import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p6c2 — the bathroom reconciliation. P6S9–P6S15 (~65 s).
// "he muttered, spitting toothpaste into the basin." / "I know," I said, rinsing.
// "Are you mad?" / "A little." / "Mostly mad that you were right." He paused,
// wiping his mouth with a towel. "Hey, thanks for not letting me break it in half
// tomorrow, even if you did it like a loudmouth." / "Anytime," I said. "At this school,"

const {
  ME, SAM, Bathroom, Floaty, FloatLabel, Tag,
  Hero, Glow, Dust, camT, kf, clamp, lerp, easeOut, easeIn, easeInOut, backOut, poseAt, faceAt, idle,
  INK, Say, scr, ClickRing, ClickTicks, Twinkle,
} = K;

const ME_B = { x: 860, y: 800, s: 0.85 };
const SAM_B = { x: 1100, y: 800, s: 0.85 };

const bath = (t: number, me: Pose, sam: Pose, id: string, camS = 1.4, camDX = 0, camDY = 0) => {
  const cam = { cx: 980 + camDX, cy: 640 + camDY, s: camS };
  return { cam, camS, camDX, camDY, jsx: (
    <g transform={camT(cam.cx, cam.cy, cam.s)}>
      <Bathroom t={t + 900} id={id} />
      <ellipse cx={980} cy={680} rx={160} ry={34} fill="#6A7488" stroke={INK} strokeWidth={4} />
      <ellipse cx={980} cy={676} rx={140} ry={26} fill="#4A5266" />
      <Hero look={ME} pose={me} rimId="rimR" />
      <Hero look={SAM} pose={sam} rimId="rimL" />
      {/* mirror sheen */}
      <polygon points="600,140 720,140 620,320" fill="#FFFFFF" opacity={0.06} />
    </g>
  ) };
};

const samScr = (cam: { cx: number; cy: number; s: number }): [number, number] => scr(cam.cx, cam.cy, cam.s, SAM_B.x, SAM_B.y - 270);
const meScr = (cam: { cx: number; cy: number; s: number }): [number, number] => scr(cam.cx, cam.cy, cam.s, ME_B.x, ME_B.y - 270);

// ---------- P6S9: "he muttered, spitting toothpaste into the basin." (9–89 f) ----------
// Sam spits foam into basin; muttered line continues.
export const P6S9: React.FC<ShotProps> = ({ t, len }) => {
  const spitK = clamp((t - 40) / 30);
  const p2 = { ...idle(SAM_B.x, SAM_B.y, SAM_B.s, { look: -0.6, headTilt: -8, armL: { a: -85, b: -35 } }), ...faceAt(t, [[0, 'worried'], [60, 'tired']]) };
  const p1 = { ...idle(ME_B.x, ME_B.y, ME_B.s, { look: 0.6, armR: { a: -80, b: -40 } }), ...faceAt(t, [[0, 'neutral']]) };
  const { cam, jsx } = bath(t, p1, p2, 'ep609', 1.5);
  const [sx, sy] = samScr(cam);
  return (
    <>
      {jsx}
      {/* toothpaste spit arc into basin */}
      {spitK > 0 && spitK < 1 ? (
        <g>
          <path d={`M ${SAM_B.x - 60} ${SAM_B.y - 160} Q ${SAM_B.x - 30} ${SAM_B.y - 60} ${SAM_B.x - 10} ${SAM_B.y + 40}`} fill="none" stroke="#BFE6FF" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={SAM_B.x - 60 + spitK * 50 + i * 10} cy={SAM_B.y - 160 + spitK * spitK * 200} r={6 - spitK * 3} fill="#DFF4FF" opacity={0.9 - spitK * 0.4} />
          ))}
        </g>
      ) : null}
      {/* basin foam grows */}
      {spitK > 0.3 ? <ellipse cx={980} cy={676} rx={140 + spitK * 20} ry={26 + spitK * 4} fill="#BFE6FF" opacity={spitK * 0.3} /> : null}
      <Say x={sx - 120} y={sy - 70} tx={sx} ty={sy + 10} text="HE MUTTERED, SPITTING TOOTHPASTE INTO THE BASIN." at={10} until={len - 4} t={t} fs={32} maxW={620} />
    </>
  );
};

// ---------- P6S10: "I know, I said, rinsing my brush." (22–97 f) ----------
// ME's line — rinsing brush under faucet; water arcs.
export const P6S10: React.FC<ShotProps> = ({ t, len }) => {
  const rinseK = clamp((t - 30) / 40);
  const p1 = { ...idle(ME_B.x, ME_B.y, ME_B.s, { look: 0.6, armR: { a: -85, b: -45 }, headTilt: -6 }), ...faceAt(t, [[0, 'neutral'], [50, 'smug']]) };
  const p2 = { ...idle(SAM_B.x, SAM_B.y, SAM_B.s, { look: -0.6 }), ...faceAt(t, [[0, 'tired'], [70, 'worried']]) };
  const { cam, jsx } = bath(t, p1, p2, 'ep610', 1.45);
  const [mx, my] = meScr(cam);
  const [fx, fy] = scr(cam.cx, cam.cy, cam.s, 1120, 640);
  return (
    <>
      {jsx}
      {/* rinsing water arcs */}
      {rinseK > 0 ? [0, 1].map((i) => {
        const pt = (t * 0.3 + i * 25) % 50;
        return pt < 30 ? (
          <path key={i} d={`M ${fx} ${fy - 20} q ${20 + i * 10} ${40 + pt} ${40 + i * 15} ${70 + pt}`} fill="none" stroke="#8FD3FF" strokeWidth={4} strokeLinecap="round" opacity={(1 - pt / 30) * 0.8} />
        ) : null;
      }) : null}
      <Say x={mx + 120} y={my - 60} tx={mx} ty={my + 10} text="I KNOW." at={23} until={66} t={t} fs={38} maxW={400} />
      <Say x={mx + 120} y={my - 140} tx={mx} ty={my - 10} text="I SAID, RINSING MY BRUSH." at={68} until={len - 4} t={t} fs={30} maxW={560} />
    </>
  );
};

// ---------- P6S11: "Are you mad? A little." (20–93 f) ----------
// Quick exchange: Sam asks; ME answers "a little" — smug.
export const P6S11: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = { ...idle(SAM_B.x, SAM_B.y, SAM_B.s, { look: -0.7, headTilt: -6 }), ...faceAt(t, [[0, 'worried'], [50, 'tired']]) };
  const p1 = { ...idle(ME_B.x, ME_B.y, ME_B.s, { look: 0.6 }), ...faceAt(t, [[0, 'smug'], [60, 'smug']]) };
  const { cam, jsx } = bath(t, p1, p2, 'ep611', 1.5);
  const [sx, sy] = samScr(cam);
  const [mx, my] = meScr(cam);
  return (
    <>
      {jsx}
      <Say x={sx - 100} y={sy - 60} tx={sx} ty={sy + 10} text="ARE YOU MAD?" at={21} until={44} t={t} fs={38} maxW={420} />
      <Say x={mx + 110} y={my - 60} tx={mx} ty={my + 10} text="A LITTLE." at={73} until={len - 4} t={t} fs={40} maxW={340} />
      {/* question ping over Sam */}
      <text x={SAM_B.x + 60} y={SAM_B.y - 300} fontSize={46} fill="#8FD3FF" fontWeight={700} fontFamily="monospace" opacity={clamp((t - 21) / 10) * (t > 44 ? 0.4 : 1)}>?</text>
    </>
  );
};

// ---------- P6S12: "Mostly mad that you were right." He paused, (19–106 f) ----------
// Sam's half-smile; ME's grin; pause beat — both still.
export const P6S12: React.FC<ShotProps> = ({ t, len }) => {
  const pauseK = clamp((t - 62) / 44);
  const p2 = poseAt(t, [
    { f: 0, p: { ...idle(SAM_B.x, SAM_B.y, SAM_B.s, { look: -0.5, headTilt: 4 }), ...faceAt(t, [[0, 'worried'], [50, 'neutral']]) } },
    { f: 50, p: { headTilt: 2 } },
    { f: len, p: { headTilt: 0 } },
  ]);
  const p1 = { ...idle(ME_B.x, ME_B.y, ME_B.s, { look: 0.6 }), ...faceAt(t, [[0, 'smug'], [80, 'happy']]) };
  const { cam, jsx } = bath(t, p1, p2, 'ep612', 1.6);
  const [sx, sy] = samScr(cam);
  return (
    <>
      {jsx}
      <Say x={sx - 140} y={sy - 60} tx={sx} ty={sy + 10} text="MOSTLY MAD THAT YOU WERE RIGHT." at={20} until={62} t={t} fs={34} maxW={620} />
      {/* pause indicator — ellipsis dots */}
      {pauseK > 0 ? [0, 1, 2].map((i) => (
        <circle key={i} cx={980 + (i - 1) * 26} cy={300} r={8} fill="#8A93AE" opacity={pauseK * (0.4 + 0.3 * Math.sin(t * 0.3 + i))} />
      )) : null}
    </>
  );
};

// ---------- P6S13: "wiping his mouth with a towel. Hey, thanks for not letting me break it in half tomorrow," (6–157 f) ----------
// Towel wipe + the thanks line (two-part Say).
export const P6S13: React.FC<ShotProps> = ({ t, len }) => {
  const wipeK = clamp((t - 6) / 40);
  const p2 = { ...idle(SAM_B.x, SAM_B.y, SAM_B.s, { look: -0.5, headTilt: -4, armR: { a: -60, b: -70 } }), ...faceAt(t, [[0, 'tired'], [70, 'worried'], [len, 'smug']]) };
  const p1 = { ...idle(ME_B.x, ME_B.y, ME_B.s, { look: 0.6 }), ...faceAt(t, [[0, 'neutral'], [80, 'happy']]) };
  const { cam, jsx } = bath(t, p1, p2, 'ep613', 1.45);
  const [sx, sy] = samScr(cam);
  return (
    <>
      {jsx}
      {/* towel at his mouth */}
      <g transform={`translate(${SAM_B.x - 40 + wipeK * 20} ${SAM_B.y - 190}) rotate(${20 - wipeK * 15})`} opacity={wipeK}>
        <rect x={-50} y={-18} width={100} height={36} rx={10} fill="#7FA8B8" stroke={INK} strokeWidth={3} />
        <line x1={-30} y1={0} x2={30} y2={0} stroke="#5A88A0" strokeWidth={4} />
      </g>
      {/* foam wipe-off particles */}
      {wipeK > 0 ? [0, 1, 2].map((i) => (
        <circle key={i} cx={SAM_B.x - 40 + wipeK * 30 + i * 16} cy={SAM_B.y - 200 + Math.sin(t + i) * 8} r={5} fill="#DFF4FF" opacity={wipeK * 0.7} />
      )) : null}
      <Say x={sx - 130} y={sy - 60} tx={sx} ty={sy + 10} text="HEY, THANKS FOR NOT LETTING ME BREAK IT IN HALF TOMORROW." at={66} until={len - 4} t={t} fs={32} maxW={680} />
    </>
  );
};

// ---------- P6S14: "even if you did it like a loudmouth." (9–73 f) ----------
// "loudmouth" — ME's grin; sound ticks from ME.
export const P6S14: React.FC<ShotProps> = ({ t, len }) => {
  const p2 = { ...idle(SAM_B.x, SAM_B.y, SAM_B.s, { look: -0.5, headTilt: 6 }), ...faceAt(t, [[0, 'worried'], [50, 'smug']]) };
  const p1 = { ...idle(ME_B.x, ME_B.y, ME_B.s, { look: 0.6, headTilt: -4 }), ...faceAt(t, [[0, 'smug'], [60, 'smug']]) };
  const { cam, jsx } = bath(t, p1, p2, 'ep614', 1.6);
  const [mx, my] = meScr(cam);
  return (
    <>
      {jsx}
      {/* loudmouth = ME's mouth emits tick marks */}
      {[0, 1, 2, 3].map((i) => {
        const pt = (t * 0.4 + i * 20) % 60;
        return pt < 30 ? (
          <line key={i} x1={ME_B.x + 50 + pt * 1.5} y1={ME_B.y - 190 + i * 16 - 24} x2={ME_B.x + 80 + pt * 1.5} y2={ME_B.y - 190 + i * 16 - 24} stroke="#FFE9A0" strokeWidth={4} strokeLinecap="round" opacity={(1 - pt / 30) * 0.8} />
        ) : null;
      })}
      <Say x={mx + 120} y={my - 60} tx={mx} ty={my + 10} text="EVEN IF YOU DID IT LIKE A LOUDMOUTH." at={10} until={len - 4} t={t} fs={32} maxW={600} />
      <FloatLabel x={960} y={250} t={t - 50} text="LOUDMOUTH" color="#FFE9A0" size={46} />
    </>
  );
};

// ---------- P6S15: "Anytime, I said. At this school," (53–140 f) ----------
// "Anytime" — easy; "At this school," — narration shifts, props tease next beat.
export const P6S15: React.FC<ShotProps> = ({ t, len }) => {
  const p1 = { ...idle(ME_B.x, ME_B.y, ME_B.s, { look: 0.5 }), ...faceAt(t, [[0, 'smug'], [60, 'happy'], [len, 'neutral']]) };
  const p2 = { ...idle(SAM_B.x, SAM_B.y, SAM_B.s, { look: -0.5, headTilt: 4 }), ...faceAt(t, [[0, 'smug'], [60, 'neutral']]) };
  const { cam, jsx } = bath(t, p1, p2, 'ep615', 1.5);
  const [mx, my] = meScr(cam);
  return (
    <>
      {jsx}
      <Say x={mx + 110} y={my - 60} tx={mx} ty={my + 10} text="ANYTIME." at={54} until={92} t={t} fs={42} maxW={340} />
      {/* "at this school" — prop silhouettes tease: whistle + watch ghost */}
      <g opacity={clamp((t - 111) / 25) * 0.6}>
        <Floaty x={ME_B.x + 140} y={ME_B.y - 300} t={t} s={0.5} ph={2}>
          <WhistleGhost />
        </Floaty>
        <Floaty x={ME_B.x + 220} y={ME_B.y - 340} t={t} s={0.45} ph={1}>
          <WatchGhost />
        </Floaty>
      </g>
      <FloatLabel x={960} y={240} t={t - 90} text="ANYTIME" color="#8FD3FF" size={48} />
      <FloatLabel x={960} y={310} t={t - 20} text="AT THIS SCHOOL…" color="#F6EFDF" size={44} />
    </>
  );
};

const WhistleGhost: React.FC = () => (
  <g>
    <rect x={-30} y={-14} width={60} height={28} rx={12} fill="none" stroke="#C8CCD8" strokeWidth={4} strokeDasharray="8 6" />
    <circle cx={22} cy={0} r={12} fill="none" stroke="#C8CCD8" strokeWidth={4} strokeDasharray="6 5" />
  </g>
);
const WatchGhost: React.FC = () => (
  <g>
    <circle r={26} fill="none" stroke="#FFE9A0" strokeWidth={4} strokeDasharray="8 6" />
    <line x1={0} y1={0} x2={0} y2={-16} stroke="#FFE9A0" strokeWidth={4} strokeLinecap="round" />
    <line x1={0} y1={0} x2={10} y2={6} stroke="#FFE9A0" strokeWidth={4} strokeLinecap="round" />
  </g>
);

export const p6c2Shots: ShotMap = {
  P6S9, P6S10, P6S11, P6S12, P6S13, P6S14, P6S15,
};
