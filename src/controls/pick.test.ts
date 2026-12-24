import { describe, expect, it } from 'vitest';
import type { Bounds } from './collision';
import { pick, rayToLevel, rayToSolid, type Ray, type Solid } from './pick';

const walls: Bounds = { x0: -3, x1: 3, z0: -3, z1: 3 };
const eye = { x: 0, y: 1.5, z: 2 };
const towards = (x: number, y: number, z: number): Ray => {
  const d = { x: x - eye.x, y: y - eye.y, z: z - eye.z };
  const n = Math.hypot(d.x, d.y, d.z);
  return { origin: eye, dir: { x: d.x / n, y: d.y / n, z: d.z / n } };
};
const table: Solid = { id: 'table', foot: { x: 0, z: 0, halfW: 0.6, halfD: 0.3, turn: 0 }, height: 0.45 };
const chair: Solid = { id: 'chair', foot: { x: 0, z: -1, halfW: 0.4, halfD: 0.4, turn: 0.5 }, height: 0.9 };

describe('picking', () => {
  it('finds the piece under the finger, at its top', () => {
    const p = pick(towards(0, 0.45, 0), [table, chair], walls);
    expect(p.kind).toBe('piece');
    if (p.kind === 'piece') {
      expect(p.id).toBe('table');
      expect(p.at.y).toBeCloseTo(0.45, 5);
    }
  });

  it('picks the nearer of two pieces in line', () => {
    // Low and level, along the room: through the table first, then the chair behind it.
    const low: Ray = { origin: { x: 0, y: 0.3, z: 2 }, dir: { x: 0, y: 0, z: -1 } };
    expect(rayToSolid(low, chair)).not.toBeNull();
    const p = pick(low, [chair, table], walls);
    expect(p.kind === 'piece' && p.id).toBe('table');
  });

  it('finds the floor beside a piece', () => {
    const p = pick(towards(1.2, 0, 0), [table, chair], walls);
    expect(p).toEqual({ kind: 'floor', at: { x: expect.closeTo(1.2, 5), z: expect.closeTo(0, 5) } });
  });

  it('finds neither looking at a wall or the ceiling', () => {
    expect(pick(towards(0, 2, -5), [table], walls).kind).toBe('none');
    expect(pick(towards(0, 0, -8), [table], walls).kind).toBe('none'); // the floor beyond the back wall
  });

  it('respects a turned piece', () => {
    const turned: Solid = { ...table, foot: { ...table.foot, turn: Math.PI / 2 } }; // long side now along z
    expect(rayToSolid(towards(0, 0, -0.55), turned)).not.toBeNull();
    expect(rayToSolid(towards(0.55, 0.2, 0), turned)).toBeNull();
  });

  it('meets a level plane only in front of the eye', () => {
    expect(rayToLevel(towards(0, 0, 0), 0)).toBeGreaterThan(0);
    expect(rayToLevel(towards(0, 3, 0), 0)).toBeNull();
  });
});
