// Which tiles a room opens with, and which come along when the visitor changes rooms.
import { designOf } from '../data/rooms';
import { findGrout, patterns } from '../data/tileOptions';
import { findTile } from '../data/tiles';
import type { Choice, Cover, Pattern, Room, Start, Surface, Tile } from '../data/types';

/** A tile as it opens: its first finish and size, and its own grout. */
export const asItOpens = (tile: Tile, pattern: Pattern, size = tile.sizesMm[0]): Cover => ({
  tile, finish: tile.finishes[0], laying: { size, pattern, grout: findGrout(tile.grout) },
});

const start = ({ tile, finish, pattern = 'straight' }: Start): Cover => ({ ...asItOpens(findTile(tile), patterns.find((p) => p.id === pattern)!), finish });

/** A room with the tiles it opens with. */
export const opening = (room: Room): Choice => ({ room, floor: start(room.opensWith.floor), wall: room.opensWith.wall && start(room.opensWith.wall) });

/**
 * The same kind of room in another size or design. Another size keeps everything.
 * Another design brings its own tiles, except where the visitor has picked one:
 * people come to see one tile in several rooms, so it must not be taken away.
 */
export function carryOver(from: Choice, room: Room): Choice {
  if (designOf(from.room) === designOf(room)) return { ...from, room };
  const before = opening(from.room), after = opening(room);
  const picked = (s: Surface) => from[s]?.tile !== before[s]?.tile;
  return { room, floor: picked('floor') ? from.floor : after.floor, wall: picked('wall') ? from.wall : after.wall };
}
