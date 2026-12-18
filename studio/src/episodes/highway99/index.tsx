import { defineEpisode } from '../../engine';
import timeline from './timeline.json';
import { shots } from './shots';
import type { Timeline } from '../../engine';

// "Xa Lộ 99 – Những Quy Tắc Đã Bị Sửa Đổi" (highway99): 7 pages, 214 shots, ~949.4s,
// Vietnamese narration + dialogue timed from word-level user SRT cues.
export const highway99 = defineEpisode('Highway99', {
  timeline: timeline as Timeline,
  shots,
});
