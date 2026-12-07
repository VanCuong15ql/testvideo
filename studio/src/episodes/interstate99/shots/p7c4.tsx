import React from 'react';
import { ShotMap, ShotProps } from '../../../engine';
import * as K from './common';

// Scene p7c4 — ARTHUR'S SCAPEGOAT LOOP & FINAL CRIMSON NAME TWIST (P7S25–P7S28).
// Design: Flashback of Arthur handing the keys over, then slow zoom-in on the ledger in morning
// sunlight with floating dust: the old keeper's blue ink fades and crimson-red "Caleb Vance" surfaces.
// Closes on dark fade (#14101E) with zero end-card text.
// FAKE-3D: store beats StoreStack; sunbeam/dust ride charZ planes; ledger inserts flat.
// Keyframe budget: >=3 independent movers per shot (slow cam moves, floating sunbeam dust, ink crossfade, end fade).

const {
  CALEB, ARTHUR, camT, kf, clamp, easeOut, poseAt, faceAt, idle, Hero,
  Glow, Dust, FONT, DreadPulse,
  StoreStack, DG, charZ, feetY,
} = K;

export const P7S27: React.FC<ShotProps> = ({ t, len }) => {
  const arthur = { ...idle(1040, 800, 0.96, { yaw: 0.5, look: 0.5, expr: 'smug', armR: { a: 46, b: -34 } }), ...faceAt(t, [[0, 'smug']]) };
  const caleb = { ...idle(1340, 790, 0.96, { yaw: -0.45, look: -0.6, expr: 'neutral', armL: { a: 36, b: -32 } }), ...faceAt(t, [[0, 'neutral']]) };
  const cam = { cx: 1180, cy: 560, s: kf(t, [[0, 1.32], [len, 1.48]]) };
  return (
    <StoreStack t={t + 2600} cam={cam} id="h7s27" dark={0.28} tubes={0.8} neon={0}
      out={<K.LotThroughGlass t={t} neon={0.9} />}
      chars={[
        <Hero key="a" look={ARTHUR} pose={arthur} rimId="rimRed" shadow={0} />,
        <Hero key="k" look={CALEB} pose={caleb} rimId="rimL" shadow={0} />,
      ]}
      charFeet={[feetY(arthur), feetY(caleb)]} />
  );
};

export const P7S28: React.FC<ShotProps> = ({ t, len }) => {
  const caleb = { ...idle(1340, 790, 1.04, { yaw: -0.35, look: -0.5, expr: 'shock' }), ...faceAt(t, [[0, 'shock']]) };
  const cam = { cx: 1340, cy: 550, s: kf(t, [[0, 1.75], [len, 1.92]]) };
  return (
    <StoreStack t={t + 2615} cam={cam} id="h7s28" dark={0.25} tubes={0.5} neon={0}
      out={<K.LotThroughGlass t={t} dawn />}
      chars={<Hero look={CALEB} pose={caleb} rimId="rimR" shadow={0} />}
      charFeet={[feetY(caleb)]} />
  );
};

export const P7S29: React.FC<ShotProps> = ({ t, len }) => {
  const cam = { cx: kf(t, [[0, 1280], [len, 1420]]), cy: kf(t, [[0, 560], [len, 620]]), s: kf(t, [[0, 1.35], [len, 1.75]]) };
  return (
    <StoreStack t={t + 2630} cam={cam} id="h7s29" dark={0.18} tubes={0.4} neon={0}
      out={<K.LotThroughGlass t={t} dawn />}
      chars={null}
      air={[
        <polygon key="beam" points="900,320 1560,640 1320,840 620,460" fill="#FFE9B0" opacity={0.12} style={{ mixBlendMode: 'screen' }} />,
        <Dust key="d" t={t} seed={311} x0={1100} y0={420} w={600} h={340} n={24} o={0.32} />,
      ]} />
  );
};

export const P7S30: React.FC<ShotProps> = ({ t, len }) => {
  const fade = clamp(t / Math.max(1, len));
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.65], [len, 1.92]]))}>
      <rect x={-400} y={-400} width={2800} height={1900} fill="#362A20" />
      <rect x={400} y={240} width={1120} height={600} rx={12} fill="#E8DCC0" stroke="#0D0A14" strokeWidth={6} />
      <text x={960} y={370} textAnchor="middle" fontFamily={FONT.hand} fontSize={36} fontWeight={700} fill="#2B4A7A">
        CURRENT STATION ATTENDANT
      </text>
      <text x={960} y={500} textAnchor="middle" fontFamily={FONT.hand} fontSize={54} fontWeight={700} fill="#2B4A7A" opacity={1 - fade * 0.85}>
        Arthur Pendelton
      </text>
      <text x={960} y={500} textAnchor="middle" fontFamily={FONT.hand} fontSize={56} fontWeight={700} fill="#8E1A1A" opacity={fade * 0.45}>
        Caleb Vance
      </text>
      <Glow x={960} y={480} r={380} o={0.22} />
      <Dust t={t} seed={321} x0={520} y0={280} w={880} h={520} n={22} o={0.26} />
    </g>
  );
};

export const P7S31: React.FC<ShotProps> = ({ t, len }) => {
  const k = clamp(t / Math.max(1, len));
  return (
    <>
      <g transform={camT(960, 520, kf(t, [[0, 1.92], [len, 2.22]]))}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#32261C" />
        <rect x={400} y={240} width={1120} height={600} rx={12} fill="#E8DCC0" stroke="#0D0A14" strokeWidth={6} />
        <text x={960} y={370} textAnchor="middle" fontFamily={FONT.hand} fontSize={36} fontWeight={700} fill="#2B4A7A">
          CURRENT STATION ATTENDANT
        </text>
        <text x={960} y={500} textAnchor="middle" fontFamily={FONT.hand} fontSize={54} fontWeight={700} fill="#2B4A7A" opacity={0.15 * (1 - k)}>
          Arthur Pendelton
        </text>
        <text x={960} y={500} textAnchor="middle" fontFamily={FONT.hand} fontSize={58} fontWeight={700} fill="#8E1A1A" opacity={0.45 + 0.55 * k}>
          Caleb Vance
        </text>
        <Glow x={960} y={490} r={320} o={0.24} kind="red" />
        <Dust t={t} seed={331} x0={520} y0={280} w={880} h={520} n={22} o={0.26} />
      </g>
      <DreadPulse t={t} o={0.22} />
    </>
  );
};

export const P7S32: React.FC<ShotProps> = ({ t, len }) => {
  const endK = clamp((t - Math.max(18, len - 45)) / 42);
  return (
    <>
      <g transform={camT(960, 500, kf(t, [[0, 2.22], [len, 2.55]]))}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#261C16" />
        <rect x={400} y={240} width={1120} height={600} rx={12} fill="#E8DCC0" stroke="#0D0A14" strokeWidth={6} />
        <text x={960} y={370} textAnchor="middle" fontFamily={FONT.hand} fontSize={36} fontWeight={700} fill="#2B4A7A">
          CURRENT STATION ATTENDANT
        </text>
        <text x={960} y={510} textAnchor="middle" fontFamily={FONT.hand} fontSize={64} fontWeight={700} fill="#8E1A1A">
          Caleb Vance
        </text>
        <line x1={680} y1={536} x2={1240} y2={536} stroke="#8E1A1A" strokeWidth={5} />
        <Glow x={960} y={500} r={280} o={0.28} kind="red" />
        <Dust t={t} seed={341} x0={540} y0={280} w={840} h={500} n={20} o={0.24} />
      </g>
      <rect x={0} y={0} width={1920} height={1080} fill="#14101E" opacity={endK * 0.92} />
    </>
  );
};

export const p7c4Shots: ShotMap = { P7S25: P7S29, P7S26: P7S30, P7S27: P7S31, P7S28: P7S32 };
