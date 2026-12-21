import React from 'react';
import { defineEpisode } from '../../engine';
import timeline from './timeline.json';
import { shots } from './shots';
import type { Timeline } from '../../engine';

// "Bà nội bí mật huấn luyện cháu" — page 1 preview: hospital birth, yarn-ball years, the stone well.
// ~132 s, Vietnamese narration + dialogue. SFX/music added in episode.json `sound`.
export const story001 = defineEpisode('Story001', {
  timeline: timeline as Timeline,
  shots,
});
