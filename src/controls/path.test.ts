import { describe, expect, it } from 'vitest';
import { isFree, type Bounds, type Footprint, type Point } from './collision';
import { clearLine, findPath, pointAlong, routeClear, routeLength, straightUntilBlocked } from './path';

const walls: Bounds = { x0: -3.75, x1: 3.75, z0: -3, z1: 3 };
const r = 0.3;
const sofa: Footprint = { x: 0, z: 0, halfW: 1.2, halfD: 0.5, turn: 0 };

/** Every stretch of the route is clear, and it ends where asked. */
function walkable(from: Point, route: Point[], boxes: Footprint[]) {
  let at = from;
  for (const p of route) {
    expect(clearLine(at, p, r, walls, boxes)).toBe(true);
    at = p;
  }
}

describe('walking routes', () => {
  it('goes straight when nothing is in the way', () => {
    expect(findPath({ x: -2, z: 2 }, { x: 2, z: 2 }, r, walls, [sofa])).toEqual([{ x: 2, z: 2 }]);
  });

  it('goes round a sofa to reach the floor behind it', () => {
    const from = { x: 0, z: 2 }, to = { x: 0, z: -2 };
    const route = findPath(from, to, r, walls, [sofa]);
    expect(route).not.toBeNull();
    walkable(from, route!, [sofa]);
    expect(route!.at(-1)).toEqual(to);
    // A few straight lines, not a staircase of small squares, and not much longer than needed.
    expect(route!.length).toBeLessThanOrEqual(4);
    expect(routeLength(from, route!)).toBeLessThan(6);
  });

  it('stops short of a wall or a piece, not inside it', () => {
    const route = findPath({ x: 0, z: 2 }, { x: 0, z: -2.99 }, r, walls, [sofa])!;
    expect(isFree(route.at(-1)!, r, walls, [sofa])).toBe(true);
    expect(route.at(-1)!.z).toBeCloseTo(-3 + r, 5);
  });

  it('finds no route into a closed-off corner', () => {
    // Two long pieces close off the back-left corner, leaving room to stand inside but no way in.
    const a: Footprint = { x: -2.5, z: -2.3, halfW: 0.1, halfD: 0.7, turn: 0 };
    const b: Footprint = { x: -3.075, z: -1.7, halfW: 0.675, halfD: 0.1, turn: 0 };
    const inside = { x: -3.2, z: -2.4 };
    expect(isFree(inside, r, walls, [a, b])).toBe(true);
    expect(findPath({ x: 0, z: 2 }, inside, r, walls, [a, b])).toBeNull();
    // So walk straight towards it and stop in front of what is in the way.
    const from = { x: 0, z: 2 };
    const stop = straightUntilBlocked(from, inside, r, walls, [a, b]);
    expect(clearLine(from, stop, r, walls, [a, b])).toBe(true);
    expect(routeLength(from, [stop])).toBeGreaterThan(3);
  });

  it('notices when a piece has been put down on the route', () => {
    const from = { x: -2, z: 2 }, route = [{ x: 2, z: 2 }, { x: 2, z: -2 }];
    expect(routeClear(from, route, r, walls, [sofa])).toBe(true);
    expect(routeClear(from, route, r, walls, [sofa, { ...sofa, x: 2, z: -1 }])).toBe(false);
  });
});

describe('points along a route', () => {
  it('walks the corners in order and stops at the end', () => {
    const route = [{ x: 1, z: 0 }, { x: 1, z: 1 }];
    expect(pointAlong({ x: 0, z: 0 }, route, 0.5)).toEqual({ x: 0.5, z: 0 });
    expect(pointAlong({ x: 0, z: 0 }, route, 1.5)).toEqual({ x: 1, z: 0.5 });
    expect(pointAlong({ x: 0, z: 0 }, route, 9)).toEqual({ x: 1, z: 1 });
    expect(routeLength({ x: 0, z: 0 }, route)).toBe(2);
  });
});
