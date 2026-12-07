import { defineEpisode } from '../../engine';
import timeline from './timeline.json';
import { shots } from './shots';
import type { Timeline } from '../../engine';

// "Interstate 99 – The Rules Were Changed" (interstate99): 7 pages, 216 shots, ~927s,
// English narration + dialogue timed from user SRT cues.
export const interstate99 = defineEpisode('Interstate99', {
  timeline: timeline as Timeline,
  shots,
});
