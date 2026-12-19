import React from 'react';
import { defineEpisode } from '../../engine';
import timeline from './timeline.json';
import { shots } from './shots';
import type { Timeline } from '../../engine';

// "Mirror-Mother" — Chương 1: Người Mẹ Trong Gương
// Page 1-2, ~503 s, Vietnamese narration + dialogue.
export const MirrorMother = defineEpisode('Mirror-Mother', {
  timeline: timeline as Timeline,
  shots,
});
