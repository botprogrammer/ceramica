// Design 2, Japandi: every room of it.
import type { Room } from '../../types';
import { livingCosyJapandi } from './living-cosy';
import { livingGrandJapandi } from './living-grand';
import { livingSpaciousJapandi } from './living-spacious';

export const japandiRooms: Room[] = [livingCosyJapandi, livingSpaciousJapandi, livingGrandJapandi];
