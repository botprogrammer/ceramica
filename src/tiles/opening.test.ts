import { describe, expect, it } from 'vitest';
import { roomOf } from '../data/rooms';
import { findTile, tiles } from '../data/tiles';
import { patterns } from '../data/tileOptions';
import type { Room } from '../data/types';
import { asItOpens, carryOver, opening } from './opening';

const cosy = roomOf('living', 'cosy'), grand = roomOf('living', 'grand');
/** The same rooms in another design, which opens with Travertine. */
const other = (room: Room): Room => ({ ...room, id: `${room.id}-japandi`, design: 'japandi', opensWith: { floor: { tile: 'travertine', finish: 'textured' }, wall: null } });
const travertine = findTile('travertine'), marble = tiles[0];

describe('opening', () => {
  it('uses the tiles and finishes in the room’s data', () => {
    const { floor, wall } = opening(roomOf('bathroom', 'grand'));
    expect([floor.tile.id, floor.finish, wall?.tile.id, wall?.finish]).toEqual(['statuario-bianco', 'satin', 'statuario-bianco', 'glossy']);
    expect(opening(cosy).wall).toBeNull();
  });
});

describe('carryOver', () => {
  it('keeps everything in another size of the same design', () => {
    const from = { ...opening(cosy), wall: asItOpens(travertine, patterns[1]) };
    from.floor = { ...from.floor, finish: 'matt' };
    expect(carryOver(from, grand)).toEqual({ ...from, room: grand });
  });

  it('gives another design its own tiles', () => {
    expect(carryOver(opening(cosy), other(cosy)).floor.tile).toBe(travertine);
    expect(carryOver(opening(other(cosy)), cosy).floor.tile).toBe(marble);
  });

  it('takes a tile the visitor picked along, on the floor or the wall', () => {
    const mine = asItOpens(travertine, patterns[1]);
    const next = carryOver({ ...opening(cosy), wall: mine }, other(grand));
    expect(next.wall).toBe(mine); // picked
    expect(next.floor.tile).toBe(travertine); // the design's own
    const back = carryOver({ ...opening(other(cosy)), floor: asItOpens(marble, patterns[0]) }, other(cosy));
    expect(back.floor.tile).toBe(marble);
  });

  it('keeps a wall the visitor painted', () => {
    const bath = roomOf('bathroom', 'cosy');
    const japandi: Room = { ...bath, design: 'japandi' };
    expect(carryOver({ ...opening(bath), wall: null }, japandi).wall).toBeNull();
    expect(carryOver(opening(bath), japandi).wall).not.toBeNull();
  });
});
