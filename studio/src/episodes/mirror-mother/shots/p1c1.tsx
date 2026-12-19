import React from 'react';
import { ShotProps, ShotMap, camT, poseAt, faceAt, Hero, easeOut, kf } from '../../../engine';
import { LOOKS } from '../../../engine/rig';

/*
 * Scene 1.1: Xưởng may lúc nửa đêm
 * Setting: Một xưởng may nhỏ nằm trong con phố cũ. Bên ngoài cửa kính, tuyết rơi liên tục.
 * June Carter vẫn đang cầm cùi sửa chiếc váy cuối cùng của ngày.
 * Shots P1S1-P1S31
 */

const SEWING_ROOM = { x: 960, y: 700, zoom: 1.0 };

export const p1c1Shots: ShotMap = {
  P1S1: ({ t, len }: ShotProps) => {
    // Title card: Chapter 1 - Người mẹ trong gương
    return (
      <g transform={camT(960, 540, 1.0)}>
        <rect x={0} y={0} width={1920} height={1080} fill="#14101E" opacity={1 - t / 14} />
      </g>
    );
  },

  P1S2: ({ t, len }: ShotProps) => {
    // Establishing wide: đêm lạnh, tuyết rơi
    return (
      <g transform={camT(kf(t, [[0, 960], [len, 960]]), kf(t, [[0, 540], [len, 540]]), 0.85)}>
        {/* Night sky with snow */}
        <rect x={0} y={0} width={1920} height={1080} fill="#221D3C" />
        {/* Snow overlay */}
        <rect x={0} y={0} width={1920} height={1080} fill="#EFE2CC" opacity={0.3} />
      </g>
    );
  },

  P1S3: ({ t, len }: ShotProps) => {
    // Wide shot: xưởng may nhỏ
    return (
      <g transform={camT(960, 600, 0.9)}>
        <rect x={0} y={0} width={1920} height={1080} fill="#3A3446" />
        {/* Sewing room silhouette */}
        <rect x={400} y={400} width={1120} height={600} fill="#2E2850" />
      </g>
    );
  },

  P1S4: ({ t, len }: ShotProps) => {
    // Medium shot: June tại bàn may
    const pose = poseAt(t, [
      { f: 0, p: { x: 900, y: 750, scale: 1.0, yaw: 0.2, armR: { a: 70, b: 30 } } },
      { f: len, p: { armR: { a: 60, b: 40 } } },
    ]);
    return (
      <g transform={camT(960, 650, 1.4)}>
        <rect x={0} y={0} width={1920} height={1080} fill="#3A3446" />
        <Hero look={LOOKS.june} pose={{ ...pose, expr: 'neutral' }} rimId="rimR" shadow={0} />
      </g>
    );
  },

  P1S5: ({ t, len }: ShotProps) => {
    // Close-up: đôi tay June khâu
    return (
      <g transform={camT(960, 700, 2.5)}>
        <rect x={0} y={0} width={1920} height={1080} fill="#3A3446" />
        {/* Hand insert placeholder */}
      </g>
    );
  },

  // P1S6-P1S31: More shots following the script...
  // For now, creating basic placeholders for the remaining shots
};

// Add remaining shots as placeholders
for (let i = 6; i <= 31; i++) {
  const shotId = `P1S${i}` as keyof ShotMap;
  (p1c1Shots as any)[shotId] = ({ t, len }: ShotProps) => {
    return (
      <g transform={camT(960, 540, 1.0)}>
        <rect x={0} y={0} width={1920} height={1080} fill="#14101E" />
      </g>
    );
  };
}
