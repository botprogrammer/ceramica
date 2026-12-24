import { describe, expect, it } from 'vitest';
import type { Bounds, Footprint } from './collision';
import { fits, insideWalls, nearestFit, overlap, slideTo, type Surroundings } from './placing';

const walls: Bounds = { x0: -3, x1: 3, z0: -2.5, z1: 2.5 };
const sofa: Footprint = { x: 0, z: 0, halfW: 1, halfD: 0.45, turn: 0 };
const table: Footprint = { x: 0, z: 1.5, halfW: 0.6, halfD: 0.3, turn: 0 };
const around = (...obstacles: Footprint[]): Surroundings => ({ walls, gap: 0.02, obstacles });

describe('overlap', () => {
  it('sees two boxes that share space, and not two that only touch', () => {
    expect(overlap(sofa, { ...table, z: 0.5 })).toBe(true);
    expect(overlap(sofa, { ...table, z: 0.75 })).toBe(false); // edges meet exactly
    expect(overlap(sofa, table)).toBe(false);
  });

  it('uses the true turned shape, not a box around it', () => {
    // A long thin piece turned 45° across the sofa's corner: its bounding square overlaps the sofa, the piece does not.
    const plank: Footprint = { x: 1.3, z: 0.75, halfW: 0.6, halfD: 0.025, turn: Math.PI / 4 };
    expect(overlap(sofa, plank)).toBe(false);
    // Turned the other way, it points into the sofa.
    expect(overlap(sofa, { ...plank, turn: -Math.PI / 4 })).toBe(true);
  });
});

describe('walls', () => {
  it('keeps the whole turned footprint inside, with the gap', () => {
    expect(insideWalls({ ...sofa, x: 1.98 }, walls, 0.02)).toBe(true);
    expect(insideWalls({ ...sofa, x: 1.99 }, walls, 0.02)).toBe(false);
    // Turned 90°, the sofa is 2 m deep in z, which the 5 m room still fits.
    expect(insideWalls({ ...sofa, turn: Math.PI / 2, z: 1.48 }, walls, 0.02)).toBe(true);
    expect(insideWalls({ ...sofa, turn: Math.PI / 2, z: 1.6 }, walls, 0.02)).toBe(false);
  });
});

describe('sliding', () => {
  it('stops at a wall instead of going through it', () => {
    const got = slideTo(sofa, { x: 10, z: 0 }, around());
    expect(got.x).toBeCloseTo(3 - 0.02 - 1, 1);
    expect(fits(got, around())).toBe(true);
  });

  it('stops at another piece, and slides along it', () => {
    const got = slideTo(table, { x: 0.6, z: -1.5 }, around(sofa));
    expect(got.z).toBeGreaterThanOrEqual(0.45 + 0.3 - 1e-6); // never into the sofa
    expect(got.x).toBeCloseTo(0.6, 1); // the sideways part of the move is kept
  });

  it('never jumps through something thin, even in one big move', () => {
    const wall: Footprint = { x: 0, z: 0, halfW: 3, halfD: 0.01, turn: 0 };
    const got = slideTo(table, { x: 0, z: -1.5 }, around(wall));
    expect(got.z).toBeGreaterThan(0);
  });

  it('can pull free of something it already overlaps, but not push through it', () => {
    // Like a chair the room tucks under a table.
    const tucked = { ...table, z: 0.5 };
    expect(slideTo(tucked, { x: 0, z: 2 }, around(sofa)).z).toBeCloseTo(2, 5);
    expect(slideTo(tucked, { x: 0, z: -2 }, around(sofa)).z).toBeCloseTo(0.5, 5);
  });
});

describe('nearest fit', () => {
  it('nudges a piece just clear of what it touches', () => {
    const got = nearestFit({ ...table, z: 0.7 }, around(sofa));
    expect(got).not.toBeNull();
    expect(fits(got!, around(sofa))).toBe(true);
    expect(Math.hypot(got!.x - 0, got!.z - 0.7)).toBeLessThan(0.1);
  });

  it('gives up when there is no room near by', () => {
    const tiny: Bounds = { x0: -0.5, x1: 0.5, z0: -0.5, z1: 0.5 };
    expect(nearestFit(sofa, { walls: tiny, gap: 0, obstacles: [] })).toBeNull();
  });
});
