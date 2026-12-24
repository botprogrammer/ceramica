// Every room the visitor can pick: the living room's three sizes, smallest first, then
// the others. To add one, write its data
// file in this folder and list it here; the engine needs no change.
import type { Room } from '../types';
import { bathroom } from './bathroom';
import { cosy } from './cosy';
import { spacious } from './spacious';
import { grand } from './grand';
import { kitchen } from './kitchen';

export const rooms: Room[] = [cosy, spacious, grand, bathroom, kitchen];

/** The room that opens first. */
export const defaultRoom = spacious;

export function findRoom(id: string): Room | undefined {
  return rooms.find((r) => r.id === id);
}
