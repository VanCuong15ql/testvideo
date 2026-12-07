import React from 'react';
import { defineEpisode } from '../../engine';
import timeline from './timeline.json';
import { shots } from './shots';
import type { Timeline } from '../../engine';

// Rig check — ONE character (Pip) running through every expression, both walk directions,
// arm gestures and facing modes, so elbow/arm fixes can be reviewed frame by frame.
// Silent, ~20 s, GasLot night background.
export const rigcheck = defineEpisode('RigCheck', {
  timeline: timeline as Timeline,
  shots,
});
