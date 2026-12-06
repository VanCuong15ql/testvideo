import React from 'react';
import { ShotMap, ShotProps, Pose } from '../../../engine';
import * as K from './common';

// Scene p5c1 — the storm dies, the truck arrives (P5S1–P5S8, 535.2–569.8 s).
// Design: GasLot exterior. Snow stops mid-fall, black truck glides in with dead engine.
// Depth: sky → lot → truck → pumps → foreground snow. Keyframe budget: snow halt,
// headlight sweep, truck creep, silence pulse, Caleb duck inside.

const {
  GasLot, GasStore, LotThroughGlass, BlackTruck, Snow, NeonOpen, Glow, Dust,
  CALEB, camT, kf, clamp, lerp, easeOut, easeIn, backOut, spring, settle, shake, rnd,
  poseAt, faceAt, idle, walkPose, joints, toWorld, Hero, Tag, Sparkle, DreadPulse,
} = K;

// ---------- P5S1: outside goes deathly quiet ----------
export const P5S1: React.FC<ShotProps> = ({ t, len }) => {
  const snowO = kf(t, [[0, 1], [len, 0.4]]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 620], [len, 600]]), kf(t, [[0, 0.9], [len, 1.1]]))}>
      <GasLot t={t + 810} id="lot501" neon={0.6} dark={0.3} />
      <Snow t={t} n={110} o={snowO} wind={30} />
      {/* falling snow visibly slows/stops */}
      <DreadPulse t={t} o={0.3} />
    </g>
  );
};

// ---------- P5S2–S3: four hours of blizzard — snuffed out ----------
export const P5S2: React.FC<ShotProps> = ({ t, len }) => {
  // storm wall receding: dark clouds + slanted snow streaks
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 560], [len, 540]]), kf(t, [[0, 0.8], [len, 1.0]]))}>
      <GasLot t={t + 820} id="lot502" neon={0.5} dark={0.5} />
      <Snow t={t * 1.8} n={160} o={0.9} wind={90} />
      {/* storm veil closing in from edges */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#0A0C18" opacity={0.25} />
    </g>
  );
};

export const P5S3: React.FC<ShotProps> = ({ t, len }) => {
  // the veil is "pinched" — snow cuts to zero, sky clears to black
  const clear = kf(t, [[0, 0.6], [len * 0.6, 0.6], [len, 0.05]]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 580], [len, 555]]), kf(t, [[0, 0.85], [len, 1.05]]))}>
      <GasLot t={t + 830} id="lot503" neon={0.7} dark={0.25} />
      <Snow t={t} n={80} o={clear} wind={20} />
      {/* the "pinch" — darkness converging */}
      <rect x={-400} y={-400} width={2800} height={1900} fill="#05060E" opacity={0.3 * (1 - clear)} />
    </g>
  );
};

// ---------- P5S4–S6: headlights, black truck, pump 4 ----------
export const P5S4: React.FC<ShotProps> = ({ t, len }) => {
  // two headlight beams sweeping in from the road (left)
  const beamA = kf(t, [[0, -2.2], [len * 0.7, -0.5], [len, -0.5]]);
  const beamB = kf(t, [[0, -2.0], [len * 0.7, -0.3], [len, -0.3]]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 900]]), kf(t, [[0, 560], [len, 540]]), kf(t, [[0, 0.85], [len, 1.05]]))}>
      <GasLot t={t + 840} id="lot504" neon={0.7} dark={0.2} noTruck />
      <Snow t={t * 0.4} n={60} o={0.3} wind={15} />
      {/* headlight cones from off-screen left */}
      <polygon points="-200,700 -200,760 1400,560 1400,640" fill="#FFF6D8" opacity={0.12} />
      <polygon points="-200,760 -200,820 1200,700 1200,780" fill="#FFF6D8" opacity={0.08} />
      {/* truck silhouette emerging */}
      <g transform={`translate(${kf(t, [[0, 500], [len * 0.7, 1150], [len, 1200]])} 780)`} opacity={clamp(t / 20)}>
        <BlackTruck x={0} y={0} s={1.15} lights={1} id="lot504tk" />
      </g>
      <Tag x={960} y={150} t={t} text="HEADLIGHTS" w={280} />
    </g>
  );
};

export const P5S5: React.FC<ShotProps> = ({ t, len }) => {
  const creep = kf(t, [[0, 1180], [len * 0.7, 1120], [len, 1100]]);
  return (
    <g transform={camT(kf(t, [[0, 1000], [len, 960]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.0], [len, 1.25]]))}>
      <GasLot t={t + 850} id="lot505" neon={0.7} dark={0.25} noTruck />
      <Snow t={t * 0.3} n={50} o={0.25} wind={12} />
      <g transform={`translate(${creep} 780)`}>
        <BlackTruck x={0} y={0} s={1.15} lights={1} id="lot505tk" />
      </g>
      {/* headlight pools on the snow */}
      <ellipse cx={760} cy={830} rx={200} ry={26} fill="#FFF6D8" opacity={0.15} />
      <ellipse cx={900} cy={840} rx={160} ry={20} fill="#FFF6D8" opacity={0.1} />
    </g>
  );
};

export const P5S6: React.FC<ShotProps> = ({ t, len }) => {
  // truck settles at pump 4 — engine dead, lights still on
  const settle = kf(t, [[0, 0], [len * 0.3, 4], [len * 0.45, 0], [len, 0]]);
  return (
    <g transform={camT(kf(t, [[0, 1050], [len, 1000]]), kf(t, [[0, 660], [len, 630]]), kf(t, [[0, 1.1], [len, 1.4]]))}>
      <GasLot t={t + 860} id="lot506" neon={0.65} dark={0.3} noTruck />
      <Snow t={t * 0.2} n={40} o={0.2} wind={10} />
      <g transform={`translate(1080 ${780 + settle})`}>
        <BlackTruck x={0} y={0} s={1.1} lights={1} id="lot506tk" />
      </g>
      {/* pump 4 marker */}
      <GasPumpStatic x={1420} y={800} />
      <Tag x={960} y={150} t={t} text="PUMP 4" w={240} />
    </g>
  );
};
const GasPumpStatic: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) scale(0.55)`} opacity={0.9}>
    <rect x={-40} y={-190} width={80} height={196} rx={8} fill="#B03A2E" stroke={K.INK} strokeWidth={5} />
    <rect x={-40} y={-190} width={80} height={60} rx={8} fill="#D8ECFF" opacity={0.4} />
    <rect x={-26} y={-120} width={52} height={40} rx={4} fill="#F4EEE0" stroke={K.INK} strokeWidth={3} />
    <rect x={-30} y={-60} width={60} height={120} rx={6} fill="#8A2E24" stroke={K.INK} strokeWidth={4} />
  </g>
);

// ---------- P5S7: no engine, no tire noise — dead silence ----------
export const P5S7: React.FC<ShotProps> = ({ t, len }) => {
  // extreme stillness: only headlight flicker
  const flick = Math.sin(t * 0.5) > 0.9 ? 0.85 : 1;
  return (
    <g transform={camT(kf(t, [[0, 1080], [len, 1040]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.3], [len, 1.6]]))}>
      <GasLot t={t + 870} id="lot507" neon={0.6} dark={0.35} noTruck />
      {/* only the truck + its lights, everything else frozen */}
      <g transform="translate(1100 780)">
        <BlackTruck x={0} y={0} s={1.1} lights={flick} id="lot507tk" />
      </g>
      <ellipse cx={800} cy={835} rx={220} ry={24} fill="#FFF6D8" opacity={0.1 * flick} />
      <DreadPulse t={t} o={0.55} />
      {/* a single drifting snowflake — time has stopped */}
      <circle cx={960 + Math.sin(t * 0.05) * 60} cy={300 + t * 0.4} r={4} fill="#E8ECF4" opacity={0.5} />
    </g>
  );
};

// ---------- P5S8: Caleb ducks below the glass line ----------
export const P5S8: React.FC<ShotProps> = ({ t, len }) => {
  const duck = kf(t, [[0, 730], [len * 0.6, 780], [len, 800]]);
  const pose = poseAt(t, [
    { f: 0, p: { ...idle(1350, duck, 0.95, { yaw: -0.6, look: 0.8, expr: 'shock', armL: { a: 20, b: -12 }, armR: { a: 25, b: -14 }, headTilt: 8 }), ...faceAt(t, [[0, 'shock']]) } },
    { f: len * 0.5, p: { y: duck + 10, look: 0.85, expr: 'worried' } },
    { f: len, p: { y: duck + 15, look: 0.9 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1250], [len, 1200]]), kf(t, [[0, 640], [len, 615]]), kf(t, [[0, 1.4], [len, 1.7]]))}>
      <GasStore t={t + 880} id="gs508" dark={0.6} tubes={0.4}
        out={
          <g>
            <rect x={480} y={310} width={840} height={350} fill="#0A0E1C" />
            <rect x={480} y={520} width={840} height={140} fill="#4A5578" opacity={0.3} />
            <rect x={480} y={600} width={840} height={60} fill="#1A2038" />
            {/* truck beyond glass */}
            <g transform="translate(880 560) scale(0.5)" opacity={0.8}>
              <BlackTruck x={0} y={0} s={1} lights={1} id="gs508tk" />
            </g>
          </g>
        } />
      <Hero look={CALEB} pose={pose} rimId="rimR" shadow={0} />
      <K.CounterFace />
      <DreadPulse t={t} o={0.4} />
    </g>
  );
};

export const p5c1Shots: ShotMap = { P5S1, P5S2, P5S3, P5S4, P5S5, P5S6, P5S7, P5S8 };
