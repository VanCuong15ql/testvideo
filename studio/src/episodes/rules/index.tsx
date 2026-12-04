import React from 'react';
import { defineEpisode } from '../../engine';
import timeline from './timeline.json';
import { shots } from './shots';
import type { Timeline } from '../../engine';

// "Nếu Mọi Nội Quy Trường Học Đều Thành Luật Vật Lý Thì Sao?" — school rules become physics.
// Pages 1-4, ~516 s, Vietnamese narration + dialogue (user-captioned SRT timings).
export const rules = defineEpisode('Rules', {
  timeline: timeline as Timeline,
  shots,
});
