import React from 'react';
import { defineEpisode } from '../../engine';
import timeline from './timeline.json';
import { shots } from './shots';
import type { Timeline } from '../../engine';

// Fake-3D demo — the 2D pipeline faking depth: multiplane parallax (each depth layer gets
// its own zoom factor off a shared camera anchor), dolly/pan moves, rim-lit characters with
// contact shadows, and blurred foreground occluders. Silent, ~15 s, no story.
export const fake3d = defineEpisode('Fake3D', {
  timeline: timeline as Timeline,
  shots,
});
