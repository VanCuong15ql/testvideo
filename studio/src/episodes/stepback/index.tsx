import React from 'react';
import { defineEpisode } from '../../engine';
import timeline from './timeline.json';
import { shots } from './shots';
import type { Timeline } from '../../engine';

// "Never Take a Step Backward" — one rule at Northbridge High: step back and the
// whole day rewinds to 7:00 AM. Leo learns to choose people over perfection.
// Pages 1-4, ~469 s, English narration + dialogue.
export const stepback = defineEpisode('Stepback', {
  timeline: timeline as Timeline,
  shots,
});
