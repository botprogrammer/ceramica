// Design 4, Coastal: every room in every size, in the same order as the main list.
import type { Room } from '../../types';
import { livingCosyCoastal } from './living-cosy';
import { livingGrandCoastal } from './living-grand';
import { livingSpaciousCoastal } from './living-spacious';

export const coastalRooms: Room[] = [
  livingCosyCoastal, livingSpaciousCoastal, livingGrandCoastal,
];
