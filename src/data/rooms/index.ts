// Every room the visitor can pick, smallest first. To add one, write its data
// file in this folder and list it here; the engine needs no change.
import type { Room } from '../types';
import { cosy } from './cosy';
import { spacious } from './spacious';
import { grand } from './grand';

export const rooms: Room[] = [cosy, spacious, grand];

/** The room that opens first. */
export const defaultRoom = spacious;

export function findRoom(id: string): Room | undefined {
  return rooms.find((r) => r.id === id);
}
