import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Hero, basePose, Pose, LOOKS, KitDefs, SetDefs, Classroom2, SchoolDesk2, FONT } from './engine';

// Preview sheet for the Classroom-B set: the room at 'morning' with three cast members at their desks.
// Render it after changing classroom2.tsx:
//   npx remotion still src/index.ts Cls2 out/cls2.png

const P = (o: Partial<Pose>): Pose => ({ ...basePose, ...o });

export const Cls2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#14101C' }}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <KitDefs />
      <SetDefs />
      <Classroom2 t={0} id="cls2prev" time="morning" />
      <SchoolDesk2 x={960} />
      <Hero look={LOOKS.pipHood} pose={P({ x: 880, y: 780, scale: 0.95, yaw: 0.25 })} shadow={0.6} />
      <Hero look={LOOKS.nina} pose={P({ x: 1060, y: 782, scale: 0.92, yaw: -0.3, expr: 'happy' })} shadow={0.6} />
      <Hero look={LOOKS.mo} pose={P({ x: 1240, y: 800, scale: 0.9, yaw: -0.5 })} shadow={0.55} />
      <text x={960} y={1040} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fill="#F6EFE3" letterSpacing={4}>
        CLASSROOM B — MORNING
      </text>
    </svg>
  </AbsoluteFill>
);
