import { describe, expect, it } from 'vitest';
import type { Bounds } from './collision';
import { floorUnder, rayToSolid, type Ray, type Solid } from './pick';

const walls: Bounds = { x0: -3, x1: 3, z0: -3, z1: 3 };
const eye = { x: 0, y: 1.5, z: 2 };
const towards = (x: number, y: number, z: number): Ray => {
  const d = { x: x - eye.x, y: y - eye.y, z: z - eye.z };
  const n = Math.hypot(d.x, d.y, d.z);
  return { origin: eye, dir: { x: d.x / n, y: d.y / n, z: d.z / n } };
};
const table: Solid = { foot: { x: 0, z: 0, halfW: 0.6, halfD: 0.3, turn: 0 }, bottom: 0, top: 0.45 };
const vase: Solid = { foot: { x: 0, z: 0, halfW: 0.1, halfD: 0.1, turn: 0 }, bottom: 0.45, top: 0.9 };

describe('the floor under the finger', () => {
  it('is found beside a piece', () => {
    expect(floorUnder(towards(1.2, 0, 0), [table, vase], walls)).toEqual({ x: expect.closeTo(1.2, 5), z: expect.closeTo(0, 5) });
  });

  it('is not found on a piece, or on something standing on it', () => {
    expect(floorUnder(towards(0, 0.45, 0), [table], walls)).toBeNull();
    const pastTheVase = towards(0, 0.7, 0); // over the table, through the vase, to the floor behind
    expect(floorUnder(pastTheVase, [table], walls)).not.toBeNull();
    expect(floorUnder(pastTheVase, [table, vase], walls)).toBeNull();
  });

  it('is found in front of a piece that stands behind it', () => {
    expect(floorUnder(towards(0, 0, 0.8), [table, vase], walls)).not.toBeNull();
  });

  it('is not found on a wall or the ceiling', () => {
    expect(floorUnder(towards(0, 2, -5), [table], walls)).toBeNull();
    expect(floorUnder(towards(0, 1.5, -5), [table], walls)).toBeNull(); // dead level
    expect(floorUnder(towards(0, 0, -8), [], walls)).toBeNull(); // the floor beyond the back wall
  });

  it('respects a turned piece', () => {
    const turned: Solid = { ...table, foot: { ...table.foot, turn: Math.PI / 2 } }; // long side now along z
    expect(rayToSolid(towards(0, 0, -0.55), turned)).not.toBeNull();
    expect(rayToSolid(towards(0.55, 0.2, 0), turned)).toBeNull();
  });
});
