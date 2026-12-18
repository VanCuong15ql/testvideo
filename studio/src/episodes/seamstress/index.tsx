import React from 'react';
import { defineEpisode } from '../../engine';
import timeline from './timeline.json';
import { shots } from './shots';
import type { Timeline } from '../../engine';

// "Seamstress" — June wakes up in Vivian's body and must navigate her new life with an estranged family.
// Chapter 1 prototype, ~335 s, Vietnamese narration + dialogue.
export const seamstress = defineEpisode('Seamstress', {
  timeline: timeline as Timeline,
  shots,
});
