import React from 'react';
import { Composition } from 'remotion';
import './engine/fonts';
import { STUDIO } from './studio.config';
import { EPISODES } from './episodes';
import { CastSheet } from './CastSheet';
import { NinaTurns } from './NinaTurns';
import { CastWalk } from './CastWalk';
import { Cls2 } from './Cls2';
import { Thermos3D } from './Thermos3D';
import { Route993D } from './Route993D';
import { Route993DToon } from './cartoon3d/Route993DToon';
import { SeamstressCastSheet } from './cartoon3d/seamstressCast';
import { Seamstress3D, SEAMSTRESS3D_FRAMES } from './cartoon3d/seamstress/Seamstress3D';

// Every episode gets two compositions: <Id> (the film) and <Id>Board (one frame per shot, at its key frame, for the
// storyboard). Cast renders the cast sheet.
//   npx remotion studio src/index.ts --port 3430

export const Root: React.FC = () => {
  const common = { width: STUDIO.width, height: STUDIO.height, fps: STUDIO.fps };
  return (
    <>
      {EPISODES.map((e) => (
        <React.Fragment key={e.id}>
          <Composition id={e.id} component={e.Main} durationInFrames={Math.max(1, e.total)} {...common} fps={e.fps ?? STUDIO.fps} />
          <Composition id={`${e.id}Board`} component={e.Board} durationInFrames={Math.max(1, e.shotCount)} {...common} fps={e.fps ?? STUDIO.fps} />
        </React.Fragment>
      ))}
      <Composition id="Cast" component={CastSheet} durationInFrames={1} {...common} />
      <Composition id="NinaTurns" component={NinaTurns} durationInFrames={1} {...common} />
      <Composition id="CastWalk" component={CastWalk} durationInFrames={1} {...common} />
      <Composition id="Cls2" component={Cls2} durationInFrames={1} {...common} />
      <Composition id="Thermos3D" component={Thermos3D} durationInFrames={360} {...common} />
      <Composition id="Route993D" component={Route993D} durationInFrames={450} {...common} />
      <Composition id="Route993DToon" component={Route993DToon} durationInFrames={450} {...common} />
      <Composition id="SeamstressCast3D" component={SeamstressCastSheet} durationInFrames={1} {...common} />
      <Composition id="Seamstress3D" component={Seamstress3D} durationInFrames={SEAMSTRESS3D_FRAMES} {...common} />
    </>
  );
};
