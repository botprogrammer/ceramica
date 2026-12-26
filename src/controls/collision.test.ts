import { describe, expect, it } from 'vitest';
import { glide, isFree, pushOut, slide, type Bounds, type Footprint } from './collision';

const room: Bounds = { x0: -2.7, x1: 2.7, z0: -2.4, z1: 2.4 };
const r = 0.25;
const table: Footprint = { x: 0, z: 0, halfW: 0.6, halfD: 0.3, turn: 0 };

describe('walls', () => {
  it('stops at a wall, keeping the body radius from it', () => {
    const p = slide({ x: 0, z: 0 }, { x: 5, z: 0 }, r, room, []);
    expect(p.x).toBeCloseTo(2.7 - r);
  });

  it('slides along a wall when walking into it at an angle', () => {
    const p = slide({ x: 2.0, z: 0 }, { x: 3.0, z: 1.0 }, r, room, []);
    expect(p.x).toBeCloseTo(2.7 - r);
    expect(p.z).toBeCloseTo(1.0); // the part along the wall is kept
  });

  it('keeps out of corners', () => {
    const p = pushOut({ x: 10, z: -10 }, r, room, []);
    expect(p).toEqual({ x: 2.7 - r, z: -2.4 + r });
  });
});

describe('furniture', () => {
  it('cannot walk through a table, even with one big step', () => {
    const p = slide({ x: 0, z: 1.5 }, { x: 0, z: -1.5 }, r, room, [table]);
    expect(p.z).toBeGreaterThanOrEqual(table.halfD + r - 1e-6);
  });

  it('slides around the side of a table', () => {
    const p = slide({ x: 0.5, z: 1.0 }, { x: 1.5, z: 0.0 }, r, room, [table]);
    expect(isFree(p, r, room, [table])).toBe(true);
    expect(p.x).toBeGreaterThan(0.85); // went round the end of the table
  });

  it('respects a turned piece of furniture', () => {
    const turned: Footprint = { ...table, turn: Math.PI / 2 }; // long side now along z
    expect(isFree({ x: 0, z: 0.7 }, r, room, [turned])).toBe(false);
    expect(isFree({ x: 0.7, z: 0 }, r, room, [turned])).toBe(true);
  });

  it('leaves a piece of furniture by the nearest side if dropped inside it', () => {
    const p = pushOut({ x: 0.2, z: 0.05 }, r, room, [table]);
    expect(p.x).toBeCloseTo(0.2);
    expect(p.z).toBeCloseTo(table.halfD + r);
  });

  it('finds a free spot between two pieces of furniture', () => {
    const a: Footprint = { x: -0.5, z: 0, halfW: 0.3, halfD: 0.3, turn: 0 };
    const b: Footprint = { x: 0.6, z: 0, halfW: 0.3, halfD: 0.3, turn: 0 };
    const p = pushOut({ x: 0.0, z: 0 }, 0.2, room, [a, b]);
    expect(isFree(p, 0.2, room, [a, b])).toBe(true);
  });
});

describe('gliding after quick steps', () => {
  it('goes round a corner instead of cutting it, and arrives', () => {
    // The visitor steered from the front of the table to its right side.
    let p = { x: 0.2, z: table.halfD + r };
    const goal = { x: table.halfW + r, z: -0.2 };
    for (let i = 0; i < 200; i++) {
      p = glide(p, { x: p.x + (goal.x - p.x) * 0.1, z: p.z + (goal.z - p.z) * 0.1 }, r, room, [table]).at;
      expect(isFree(p, r - 1e-6, room, [table])).toBe(true);
    }
    expect(Math.hypot(p.x - goal.x, p.z - goal.z)).toBeLessThan(0.01);
  });

  it('says so when the goal is straight behind the furniture', () => {
    const p = { x: 0, z: table.halfD + r };
    const { at, blocked } = glide(p, { x: 0, z: 0.4 }, r, room, [table]);
    expect(blocked).toBe(true);
    expect(at.z).toBeCloseTo(p.z);
  });

  it('is not blocked in the open, or standing still', () => {
    expect(glide({ x: 0, z: 2 }, { x: 0.1, z: 2 }, r, room, [table])).toEqual({ at: { x: 0.1, z: 2 }, blocked: false });
    expect(glide({ x: 0, z: 2 }, { x: 0, z: 2 }, r, room, [table]).blocked).toBe(false);
  });
});
