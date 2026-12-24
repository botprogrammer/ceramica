// Checks every room's data, so a mistake in a new room file shows up here and
// not as a broken scene.
import { describe, expect, it } from 'vitest';
import { checkOpenings, wallFrame } from '../../engine/walls';
import { findModel } from '../furniture';
import { findTile } from '../tiles';
import type { Room, Vec3 } from '../types';
import { defaultRoom, findRoom, rooms } from './index';

const inside = (room: Room, [x, , z]: Vec3, margin = 0) =>
  Math.abs(x) <= room.width / 2 - margin && Math.abs(z) <= room.depth / 2 - margin;

const living = rooms.filter((r) => r.place === 'living');

describe('rooms', () => {
  it('come in three sizes, smallest first, and open on Spacious', () => {
    expect(living.map((r) => r.label)).toEqual(['Cosy', 'Spacious', 'Grand']);
    expect(living.map((r) => r.width * r.depth)).toEqual([...living.map((r) => r.width * r.depth)].sort((a, b) => a - b));
    expect(rooms.slice(0, 3)).toEqual(living); // they come first in the row of buttons
    expect(defaultRoom.label).toBe('Spacious');
    expect(new Set(rooms.map((r) => r.id)).size).toBe(rooms.length);
    expect(findRoom('grand')?.label).toBe('Grand');
    expect(findRoom('nope')).toBeUndefined();
  });

  it('have the agreed sizes, with higher ceilings as they grow', () => {
    expect(living.map((r) => [r.width, r.depth])).toEqual([[5.4, 4.8], [7.5, 6], [10, 7.5]]);
    const heights = living.map((r) => r.height);
    expect(heights).toEqual([...heights].sort((a, b) => a - b));
    expect(new Set(heights).size).toBe(3);
  });

  for (const room of rooms) {
    describe(room.label, () => {
      it('has openings that fit their walls', () => {
        expect(checkOpenings(room)).toEqual([]);
      });

      it('places only known models, inside the room, never stretched', () => {
        const ids = new Set<string>();
        for (const p of room.furniture) {
          expect(() => findModel(p.model)).not.toThrow();
          expect(ids.has(p.id), `duplicate id ${p.id}`).toBe(false);
          ids.add(p.id);
          expect(inside(room, p.at), `${p.id} is outside the room`).toBe(true);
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

      it('has downlights on the ceiling inside the room', () => {
        for (const [x, z] of room.downlights) expect(inside(room, [x, 0, z], 0.2)).toBe(true);
      });
    });
  }
});
