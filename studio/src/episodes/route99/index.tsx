import React from 'react';
import { defineEpisode } from '../../engine';
import timeline from './timeline.json';
import { shots } from './shots';
import type { Timeline } from '../../engine';

// "Nếu Trạm Xăng Route 99 Đêm Tuyết Có Quy Tắc Thật Thì Sao?" — gas-station night shift,
// doctored rulebook, mimic at the glass, Arthur Pendleton twist. Pages 1-7, ~902 s,
// Vietnamese narration + dialogue (user-captioned SRT timings).
export const route99 = defineEpisode('Route99', {
  timeline: timeline as Timeline,
  shots,
});
