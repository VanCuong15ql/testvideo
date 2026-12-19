import React from 'react';
import { ShotProps, ShotMap, camT } from '../../../engine';

/*
 * Scene 1.2: Căn phòng xa lạ
 * Setting: Một phòng ngủ sang trọng với tường màu kem, rèm lụa, giường lớn và đồ nội thất đắt tiền.
 * Shots P1S32-P1S51
 */

export const p1c2Shots: ShotMap = {};

for (let i = 32; i <= 51; i++) {
  const shotId = `P1S${i}` as keyof ShotMap;
  (p1c2Shots as any)[shotId] = ({ t, len }: ShotProps) => {
    return (
      <g transform={camT(960, 540, 1.0)}>
        <rect x={0} y={0} width={1920} height={1080} fill="#2E2850" />
      </g>
    );
  };
}
