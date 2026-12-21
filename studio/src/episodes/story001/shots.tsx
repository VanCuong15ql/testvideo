import { ShotMap } from '../../engine';
import { P1S1, P1S2, P1S3, P1S4, P1S5, P1S6, P1S7, P1S8 } from './shots/p1c1';
import { P1S9, P1S10, P1S11, P1S12, P1S13, P1S14, P1S15, P1S16 } from './shots/p1c2';
import {
  P1S17, P1S18, P1S19, P1S20, P1S21, P1S22, P1S23, P1S24, P1S25, P1S26, P1S27, P1S28, P1S29, P1S30, P1S31,
} from './shots/p1c3';

// All scene modules merged; every P{n}S{k} id from episode.json must be present.
export const shots: ShotMap = {
  P1S1, P1S2, P1S3, P1S4, P1S5, P1S6, P1S7, P1S8,
  P1S9, P1S10, P1S11, P1S12, P1S13, P1S14, P1S15, P1S16,
  P1S17, P1S18, P1S19, P1S20, P1S21, P1S22, P1S23, P1S24, P1S25,
  P1S26, P1S27, P1S28, P1S29, P1S30, P1S31,
};
