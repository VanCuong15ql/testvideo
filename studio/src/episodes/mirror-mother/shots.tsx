import { ShotMap } from '../../engine';
import * as p1c1 from './shots/p1c1';
import * as p1c2 from './shots/p1c2';
import * as p1c3 from './shots/p1c3';
import { p1c4Shots } from './shots/p1c4';
import { p1c5Shots } from './shots/p1c5';

export const shots: ShotMap = {
  ...(p1c1 as unknown as ShotMap),
  ...(p1c2 as unknown as ShotMap),
  ...(p1c3 as unknown as ShotMap),
  ...p1c4Shots,
  ...p1c5Shots,
};
