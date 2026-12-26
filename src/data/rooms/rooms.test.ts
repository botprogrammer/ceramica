// Checks every room's data, so a mistake in a new room file shows up here and
// not as a broken scene.
import { describe, expect, it } from 'vitest';
import { checkOpenings, roomToWall, wallFrame } from '../../engine/walls';
import { findModel } from '../furniture';
import { findTile } from '../tiles';
import type { Room, Vec3 } from '../types';
import { defaultRoom, findRoom, otherDesigns, placeName, places, roomOf, rooms, sizes } from './index';

const inside = (room: Room, [x, , z]: Vec3, margin = 0) =>
  Math.abs(x) <= room.width / 2 - margin && Math.abs(z) <= room.depth / 2 - margin;

/** Standing in a hollow of the wall, at the wall's face or behind it. */
const inNiche = (room: Room, [x, y, z]: Vec3) => (room.niches ?? []).some((n) => {
  const { along, out } = roomToWall(wallFrame(room, n.wall), x, z);
  return Math.abs(along - n.center) < n.width / 2 && out <= 0 && out > -n.depth && y >= n.sill && y < n.head;
});

describe('rooms', () => {
  it('are four kinds, each in three sizes, and open on the spacious living room', () => {
    expect(rooms.map((r) => r.id)).toEqual(places.flatMap((p) => sizes.map((s) => `${p.id}-${s.id}`)));
    for (const r of rooms) expect(roomOf(r.place, r.size)).toBe(r);
    expect(rooms).toHaveLength(12);
    expect(defaultRoom.id).toBe('living-spacious');
    expect(placeName(defaultRoom)).toBe('Living room');
    expect(findRoom('bedroom-grand')?.size).toBe('grand');
    expect(findRoom('nope')).toBeUndefined();
  });

  for (const { id, name } of places) {
    it(`${name}: every size is larger than the one before, under a ceiling at least as high`, () => {
      const three = sizes.map((s) => roomOf(id, s.id));
      const areas = three.map((r) => r.width * r.depth), heights = three.map((r) => r.height);
      expect(areas[1] > areas[0] * 1.2 && areas[2] > areas[1] * 1.2).toBe(true);
      expect(heights[1] >= heights[0] && heights[2] >= heights[1]).toBe(true);
    });
  }

  it('keep the living room in its agreed sizes', () => {
    expect(sizes.map((s) => roomOf('living', s.id)).map((r) => [r.width, r.depth])).toEqual([[5.4, 4.8], [7.5, 6], [10, 7.5]]);
  });

  it('of the other designs are as big as their Warm Modern room, and only their own address opens them', () => {
    const all = [...rooms, ...otherDesigns];
    expect(new Set(all.map((r) => r.id)).size).toBe(all.length);
    for (const r of otherDesigns) {
      expect(r.id).toBe(`${r.place}-${r.size}-${r.design}`);
      expect(findRoom(r.id)).toBe(r);
      const same = roomOf(r.place, r.size);
      expect([r.width, r.depth, r.height]).toEqual([same.width, same.depth, same.height]);
    }
  });

  for (const room of [...rooms, ...otherDesigns]) {
    describe(room.id, () => {
      it('takes its wall pictures from models that come with its furniture', () => {
        for (const skin of Object.values(room.skins ?? {})) expect(room.furniture.map((p) => p.model)).toContain(skin.model);
      });

      it('has openings that fit their walls', () => {
        expect(checkOpenings(room)).toEqual([]);
      });

      it('places only known models, inside the room, never stretched', () => {
        const ids = new Set<string>();
        for (const p of room.furniture) {
          expect(() => findModel(p.model)).not.toThrow();
          expect(ids.has(p.id), `duplicate id ${p.id}`).toBe(false);
          ids.add(p.id);
          expect(inside(room, p.at) || inNiche(room, p.at), `${p.id} is outside the room`).toBe(true);
          if (p.on) expect(room.furniture.some((q) => q.id === p.on), `${p.id} stands on a missing piece`).toBe(true);
          // Only small decor may be resized (never furniture), and never far from its true size.
          if (p.scale !== undefined) expect(p.scale >= 0.5 && p.scale <= 1.7, `${p.id} scale ${p.scale}`).toBe(true);
        }
      });

      it('starts both cameras inside the room, clear of the walls, looking into the room', () => {
        // (Clear of the furniture too: the browser tests check that, as it needs the models' sizes.)
        for (const view of [room.camera, room.camera.portrait]) {
          expect(inside(room, view.eye, 0.3)).toBe(true);
          expect(view.eye[1]).toBeLessThan(room.height);
          expect(view.lookAt[1]).toBeLessThan(view.eye[1]); // looking a little down, at the floor
        }
      });

      it('has at least one wall to tile, each listed once', () => {
        expect(room.tileWalls.length).toBeGreaterThan(0);
        expect(new Set(room.tileWalls.map((t) => t.wall)).size).toBe(room.tileWalls.length);
      });

      it('opens with tiles from the catalogue, in a finish they are made in', () => {
        for (const start of [room.opensWith.floor, room.opensWith.wall]) if (start) expect(findTile(start.tile).finishes).toContain(start.finish);
      });

      it('has its mirrors on a wall, clear of windows, floor and ceiling', () => {
        for (const m of room.mirrors) {
          expect(m.height - m.radius).toBeGreaterThan(0.5);
          expect(m.height + m.radius).toBeLessThan(room.height);
          expect(Math.abs(m.along) + m.radius).toBeLessThan(wallFrame(room, m.wall).length / 2);
          for (const o of room.openings.filter((x) => x.wall === m.wall)) expect(Math.abs(o.center - m.along)).toBeGreaterThan(o.width / 2 + m.radius);
        }
      });

      it('has no room door in front of a window', () => {
        for (const d of room.furniture.filter((f) => f.model === 'coastal-door')) {
          for (const o of room.openings) if (o.wall === 'front') expect(Math.abs(d.at[0] + o.center)).toBeGreaterThan(o.width / 2 + 0.45); // along the front wall, x runs the other way
        }
      });

      it('has its niches in plaster walls, clear of windows and of the tiles, and not right through', () => {
        const niches = room.niches ?? [];
        if (niches.length) expect(room.plaster).toBeDefined();
        for (const n of niches) {
          expect(n.depth).toBeLessThan(room.wallThickness - 0.02);
          expect(n.head).toBeLessThan(room.height - 0.1);
          expect(Math.abs(n.center) + n.width / 2).toBeLessThan(wallFrame(room, n.wall).length / 2 - 0.1);
          expect(room.tileWalls.map((t) => t.wall)).not.toContain(n.wall);
          for (const o of [...room.openings, ...niches]) if (o !== n && o.wall === n.wall) expect(Math.abs(o.center - n.center)).toBeGreaterThan((o.width + n.width) / 2 + 0.1);
        }
      });

      it('has downlights on the ceiling inside the room', () => {
        for (const [x, z] of room.downlights) expect(inside(room, [x, 0, z], 0.2)).toBe(true);
      });
    });
  }
});
