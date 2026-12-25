import { describe, expect, it } from 'vitest';
import { ceilingPieces, checkOpenings, roomToWall, skirtingRuns, tiledPieces, wallFrame, wallPieces, wallToFace, wallToRoom } from './walls';
import { bathroomSpacious as bathroom } from '../data/rooms/bathroom-spacious';
import { livingCosy as livingRoom } from '../data/rooms/living-cosy';
import { livingSpacious as spacious } from '../data/rooms/living-spacious';
import type { Opening } from '../data/types';

const window1: Opening = { kind: 'window', wall: 'back', center: -1.15, width: 1.8, sill: 0.42, head: 2.62, panes: 3, curtains: true };
const door: Opening = { kind: 'door', wall: 'back', center: 1.5, width: 0.9, sill: 0, head: 2.4, panes: 1, curtains: false };

describe('wallToFace', () => {
  it('is the middle of a wall without openings', () => {
    expect(wallToFace(livingRoom, { wall: 'left' }).x).toBeCloseTo(-2.7);
    expect(wallToFace(livingRoom, { wall: 'left' }).z).toBeCloseTo(0);
  });
  it('is the widest clear part of a wall with a window, not the window', () => {
    // Spacious: the window ends at x = -0.05, the wall at 3.75.
    expect(wallToFace(spacious, { wall: 'back' }).x).toBeCloseTo(1.85);
    expect(wallToFace(spacious, { wall: 'back' }).z).toBeCloseTo(-3);
  });
});

describe('tiledPieces', () => {
  it('covers a whole wall round its window', () => {
    const p = tiledPieces(spacious, { wall: 'back' });
    expect(p).toHaveLength(4); // left, below, above, right
    expect(Math.min(...p.map((q) => q.y0))).toBe(0);
  });
  it('starts above a counter and stops where it should', () => {
    const p = tiledPieces(spacious, { wall: 'back', above: 0.9, from: -3.75, to: 1 });
    expect(p).toHaveLength(3); // the strip under the window (sill at 0.42 m) is behind the counter
    expect(Math.min(...p.map((q) => q.y0))).toBe(0.9);
    expect(Math.max(...p.map((q) => q.a1))).toBe(1);
  });
});

describe('ceilingPieces', () => {
  const area = (list: ReturnType<typeof ceilingPieces>) => list.reduce((sum, p) => sum + (p.x1 - p.x0) * (p.z1 - p.z0), 0);
  it('is one piece without a skylight, and leaves exactly the hole for one', () => {
    expect(ceilingPieces(spacious, 0)).toHaveLength(1);
    const s = bathroom.skylight!;
    expect(area(ceilingPieces(bathroom, 0))).toBeCloseTo(bathroom.width * bathroom.depth - s.width * s.depth);
  });
});

describe('wallFrame', () => {
  it('puts each wall on the room edge, facing in', () => {
    for (const wall of ['back', 'left', 'right', 'front'] as const) {
      const f = wallFrame(livingRoom, wall);
      const inside = wallToRoom(f, 0, 1); // 1 m out from the wall's middle
      expect(Math.abs(inside.x) + Math.abs(inside.z)).toBeLessThan(Math.abs(f.x) + Math.abs(f.z));
    }
  });

  it('runs left to right as seen from inside the room', () => {
    // Facing the back wall, right is +x. Facing the left wall (-x), right is -z.
    expect(wallToRoom(wallFrame(livingRoom, 'back'), 1, 0).x).toBeCloseTo(1);
    expect(wallToRoom(wallFrame(livingRoom, 'left'), 1, 0).z).toBeCloseTo(-1);
    expect(wallToRoom(wallFrame(livingRoom, 'right'), 1, 0).z).toBeCloseTo(1);
    expect(wallToRoom(wallFrame(livingRoom, 'front'), 1, 0).x).toBeCloseTo(-1);
  });

  it('converts there and back', () => {
    const f = wallFrame(livingRoom, 'left');
    const p = wallToRoom(f, 0.7, 0.3);
    const w = roomToWall(f, p.x, p.z);
    expect(w.along).toBeCloseTo(0.7);
    expect(w.out).toBeCloseTo(0.3);
  });
});

describe('wallPieces', () => {
  it('leaves the whole wall when there are no openings', () => {
    expect(wallPieces(-3, 3, 3, [])).toEqual([{ a0: -3, a1: 3, y0: 0, y1: 3 }]);
  });

  it('cuts a window: sides full height, a piece below and above', () => {
    const p = wallPieces(-2.92, 2.92, 3, [window1]);
    const round = (v: number) => Math.round(v * 1000) / 1000;
    expect(p.map((q) => [q.a0, q.a1, q.y0, q.y1].map(round))).toEqual([
      [-2.92, -2.05, 0, 3],
      [-2.05, -0.25, 0, 0.42],
      [-2.05, -0.25, 2.62, 3],
      [-0.25, 2.92, 0, 3],
    ]);
  });

  it('leaves nothing below a door', () => {
    const p = wallPieces(-3, 3, 3, [door]);
    expect(p.some((q) => q.a0 === 1.05 && q.y0 === 0 && q.y1 < 3)).toBe(false);
  });

  it('covers the wall area exactly once', () => {
    const p = wallPieces(-3, 3, 3, [window1, door]);
    const area = p.reduce((s, q) => s + (q.a1 - q.a0) * (q.y1 - q.y0), 0);
    const holes = 1.8 * (2.62 - 0.42) + 0.9 * 2.4;
    expect(area).toBeCloseTo(6 * 3 - holes);
  });
});

describe('skirtingRuns', () => {
  it('runs the whole wall under a window, but stops at a door', () => {
    expect(skirtingRuns(5.4, [window1])).toEqual([[-2.7, 2.7]]);
    const runs = skirtingRuns(5.4, [door]).map((r) => r.map((v) => Math.round(v * 1000) / 1000));
    expect(runs).toEqual([[-2.7, 1.05], [1.95, 2.7]]);
  });
});

describe('checkOpenings', () => {
  it('finds nothing wrong with the living room', () => {
    expect(checkOpenings(livingRoom)).toEqual([]);
  });

  it('spots an opening that runs off the wall or overlaps another', () => {
    const bad = { ...livingRoom, openings: [{ ...window1, center: -2.5 }, { ...window1, center: -1.6 }] };
    expect(checkOpenings(bad).length).toBeGreaterThan(0);
  });
});
