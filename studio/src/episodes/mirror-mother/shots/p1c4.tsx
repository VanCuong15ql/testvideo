import React from 'react';
import { ShotProps, ShotMap, camT } from '../../../engine';

/*
 * Scene 1.4: Người cha xuất hiện
 * Setting: Cuối hành lang, cửa phòng làm việc bật mở.
 * Shots P2S1-P2S32
 */

export const p1c4Shots: ShotMap = {};

for (let i = 1; i <= 32; i++) {
  const shotId = `P2S${i}` as keyof ShotMap;
  (p1c4Shots as any)[shotId] = ({ t, len }: ShotProps) => {
    return (
      <g transform={camT(960, 540, 1.0)}>
        <rect x={0} y={0} width={1920} height={1080} fill="#2B2F3A" />
      </g>
    );
  };
}
