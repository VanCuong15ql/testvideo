import React from 'react';
import { ShotProps, ShotMap, camT } from '../../../engine';

/*
 * Scene 1.3: Đứa trẻ trên hành lang
 * Setting: Hành lang rộng, sàn gỗ lạnh, đèn trần chỉ bật một nửa.
 * Shots P1S52-P1S77
 */

export const p1c3Shots: ShotMap = {};

for (let i = 52; i <= 77; i++) {
  const shotId = `P1S${i}` as keyof ShotMap;
  (p1c3Shots as any)[shotId] = ({ t, len }: ShotProps) => {
    return (
      <g transform={camT(960, 540, 1.0)}>
        <rect x={0} y={0} width={1920} height={1080} fill="#3A3446" />
      </g>
    );
  };
}
