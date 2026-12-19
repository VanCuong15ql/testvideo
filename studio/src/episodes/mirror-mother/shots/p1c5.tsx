import React from 'react';
import { ShotProps, ShotMap, camT } from '../../../engine';

/*
 * Scene 1.5: Cánh cửa đóng lại
 * Setting: Phòng ngủ của June. Đêm vẫn chưa kết thúc.
 * Shots P2S33-P2S51
 */

export const p1c5Shots: ShotMap = {};

for (let i = 33; i <= 51; i++) {
  const shotId = `P2S${i}` as keyof ShotMap;
  (p1c5Shots as any)[shotId] = ({ t, len }: ShotProps) => {
    return (
      <g transform={camT(960, 540, 1.0)}>
        <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      </g>
    );
  };
}
