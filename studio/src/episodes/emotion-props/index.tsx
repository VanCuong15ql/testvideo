import React from 'react';
import { defineEpisode } from '../../engine';
import timeline from './timeline.json';
import { shots } from './shots';
import type { Timeline } from '../../engine';

// "What if bottled-up emotions leaked out as floating props at this school?" —
// 191 shots, ~663 s, English narration + dialogue (user-captioned SRT timings).
export const emotionProps = defineEpisode('Emotion-Props', {
  timeline: timeline as Timeline,
  shots,
});
