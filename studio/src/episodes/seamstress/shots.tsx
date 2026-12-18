import { ShotMap } from '../../engine';
import { p1c1Shots } from './shots/p1c1';
import { p1c2Shots } from './shots/p1c2';
import { p1c3Shots } from './shots/p1c3';

export const shots: ShotMap = {
  ...p1c1Shots,
  ...p1c2Shots,
  ...p1c3Shots,
};
