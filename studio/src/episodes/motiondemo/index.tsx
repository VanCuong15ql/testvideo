import React from 'react';
import { defineEpisode } from '../../engine';
import timeline from './timeline.json';
import { shots } from './shots';
import type { Timeline } from '../../engine';

// Motion demo — reuses route99 gas-station shots to preview the engine life layer
// (procedural breathing/blinks on every Hero) and travel() locomotion, without
// rendering the full ~15-minute episode. Silent.
export const motiondemo = defineEpisode('MotionDemo', {
  timeline: timeline as Timeline,
  shots,
});
