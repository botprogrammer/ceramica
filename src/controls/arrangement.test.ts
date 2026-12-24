import { describe, expect, it } from 'vitest';
import type { Room } from '../data/types';
import { Arrangement, footprintOf, type Shape } from './arrangement';
import { overlap } from './placing';

// A small room with a window (and its curtains) in the back wall.
const room: Room = {
  id: 'test', name: 'Test', size: 'Test', width: 6, depth: 5, height: 3, wallThickness: 0.2,
  openings: [{ kind: 'window', wall: 'back', center: 0, width: 1.6, sill: 0.4, head: 2.4, panes: 2, curtains: true }],
  furniture: [
    { id: 'sofa', model: 'sofa', at: [1.5, 0, -1.8] },
    { id: 'pillows', model: 'pillows', at: [1.5, 0.43, -1.95], on: 'sofa' },
    { id: 'table', model: 'coffee-table', at: [1.5, 0, -0.5], turn: 90 },
    { id: 'art', model: 'picture-frame', at: [0, 1.7, -2.49] },
  ],
  downlights: [],
  colors: { wall: '#fff', ceiling: '#fff', wood: '#fff', brass: '#fff', trim: '#fff', sheer: '#fff' },
  sun: { direction: [0, -1, 0], target: [0, 0, 0] },
  viewTurn: 0,
  camera: { eye: [0, 1.5, 2], lookAt: [0, 1, 0], portrait: { eye: [0, 1.5, 2], lookAt: [0, 1, 0] } },
};

const sofa: Shape = { cx: 0, cz: 0, halfW: 1.0, halfD: 0.45, height: 0.85 };
const table: Shape = { cx: 0, cz: 0, halfW: 0.6, halfD: 0.3, height: 0.4 };

function make() {
  const a = new Arrangement(room);
  a.setShapes(new Map([['sofa', sofa], ['table', table]]));
  a.viewer = { x: -2, z: 2, yaw: 0 };
  return a;
}

describe('arrangement', () => {
  it('moves only what stands on the floor', () => {
    expect(make().pieces).toEqual(['sofa', 'table']); // the cushions ride on the sofa; the picture stays on the wall
  });

  it('moves a piece, but never into another piece or a wall', () => {
    const a = make();
    a.moveTo('table', -1, -0.5);
    expect(a.pose('table')).toMatchObject({ x: expect.closeTo(-1, 5), z: expect.closeTo(-0.5, 5) });
    a.moveTo('table', 1.5, -1.8); // onto the sofa
    expect(overlap(a.footprint('table')!, a.footprint('sofa')!)).toBe(false);
    a.moveTo('table', 9, 9); // through the corner
    expect(a.allFit()).toBe(true);
  });

  it('keeps furniture off the visitor and out of the curtains', () => {
    const a = make();
    a.moveTo('table', -2, 2);
    const t = a.footprint('table')!;
    expect(Math.hypot(t.x + 2, t.z - 2)).toBeGreaterThan(0.3);
    a.moveTo('sofa', 0, -9); // right up to the window
    expect(a.pose('sofa')!.z).toBeGreaterThan(-2.5 + 0.24 + 0.45 - 1e-3); // stops at the curtains
  });

  it('turns in steps, and refuses a turn that cannot fit', () => {
    const a = make();
    expect(a.turn('table', 1)).toBe(true);
    expect(a.pose('table')!.turn).toBeCloseTo(Math.PI / 2 + Math.PI / 12, 5);
    // A room barely wider than the sofa: turning it would push a corner into a wall.
    const tight = new Arrangement({ ...room, width: 2.1, depth: 1.2, openings: [], furniture: [{ id: 'sofa', model: 'sofa', at: [0, 0, 0] }] });
    tight.setShapes(new Map([['sofa', sofa]]));
    tight.viewer = { x: 0, z: 3, yaw: 0 };
    expect(tight.turn('sofa', 1)).toBe(false);
    expect(tight.isHome('sofa')).toBe(true);
  });

  it('puts one piece back, or the whole room', () => {
    const a = make();
    a.moveTo('table', -1, 0.5);
    a.turn('table', 1);
    a.moveTo('sofa', 0.5, -1.8);
    expect(a.getStatus().anyMoved).toBe(true);
    a.select('table');
    expect(a.getStatus()).toMatchObject({ selected: 'table', label: 'Coffee table', selectedMoved: true });
    a.reset('table');
    expect(a.isHome('table')).toBe(true);
    expect(a.getStatus().selectedMoved).toBe(false);
    expect(a.getStatus().anyMoved).toBe(true); // the sofa is still moved
    a.resetAll();
    expect(a.isHome('sofa')).toBe(true);
    expect(a.getStatus().anyMoved).toBe(false);
  });

  it('counts a full circle as not turned, and turns back the short way', () => {
    // On open floor, so turning never nudges it.
    const a = new Arrangement({ ...room, openings: [], furniture: [{ id: 'table', model: 'coffee-table', at: [0, 0, 0], turn: 90 }] });
    a.setShapes(new Map([['table', table]]));
    a.viewer = { x: 2, z: 2, yaw: 0 };
    for (let i = 0; i < 24; i++) expect(a.turn('table', 1)).toBe(true);
    expect(a.isHome('table')).toBe(true);
    const circle = a.pose('table')!.turn;
    a.turn('table', -1);
    expect(a.isHome('table')).toBe(false);
    a.reset('table');
    expect(a.pose('table')!.turn).toBeCloseTo(circle, 5); // 15° on, not 345° back
    a.turn('table', 1);
    a.resetAll();
    expect(a.pose('table')!.turn).toBeCloseTo(circle, 5);
    expect(a.getStatus().anyMoved).toBe(false);
  });

  it('puts a piece back as near as it fits when its place is taken', () => {
    const a = make();
    a.moveTo('table', -1, 0.5);
    a.moveTo('sofa', 1.5, -0.3); // now where the table stood
    a.reset('table');
    expect(overlap(a.footprint('table')!, a.footprint('sofa')!)).toBe(false);
  });

  it('lets a chair the room tucks under a table be pulled out, never pushed through', () => {
    const dining = new Arrangement({
      ...room,
      openings: [],
      furniture: [
        { id: 'table', model: 'bistro-table', at: [0, 0, 0] },
        { id: 'chair', model: 'dining-chair', at: [0, 0, -0.5] }, // half under the table
      ],
    });
    dining.setShapes(new Map([['table', { cx: 0, cz: 0, halfW: 0.35, halfD: 0.35, height: 0.75 }], ['chair', { cx: 0, cz: 0, halfW: 0.22, halfD: 0.25, height: 0.9 }]]));
    dining.viewer = { x: 2, z: 2, yaw: 0 };
    expect(dining.allFit()).toBe(true); // the room's own layout is fine

    dining.moveTo('table', 0, -1); // the table into the chair
    expect(dining.pose('table')!.z).toBeCloseTo(0, 5);
    dining.moveTo('table', 1.5, 0); // the table away from it: fine
    expect(dining.pose('table')!.x).toBeCloseTo(1.5, 5);
    dining.moveTo('table', 0, 0); // ... but not back into it by hand
    expect(overlap(dining.footprint('table')!, dining.footprint('chair')!)).toBe(false);
    dining.reset('table'); // Reset puts it exactly back, chair and all
    expect(dining.isHome('table')).toBe(true);
    expect(dining.allFit()).toBe(true);
  });

  it('tells its listeners only when what the buttons show changes', () => {
    const a = make();
    let calls = 0;
    const stop = a.subscribe(() => calls++);
    a.select('sofa');
    expect(calls).toBe(1);
    a.moveTo('sofa', 1.4, -1.8);
    a.moveTo('sofa', 1.3, -1.8); // still "moved": nothing new to show
    expect(calls).toBe(2);
    a.selectNext(1);
    expect(a.selected).toBe('table');
    a.selectNext(1);
    expect(a.selected).toBe('sofa'); // wraps round
    stop();
    a.select(null);
    expect(calls).toBe(4);
  });

  it('places the footprint by the model origin and its offset, turned', () => {
    const f = footprintOf({ cx: 0.5, cz: 0, halfW: 1, halfD: 1, height: 1 }, { x: 0, z: 0, turn: Math.PI / 2 });
    expect(f.x).toBeCloseTo(0, 5);
    expect(f.z).toBeCloseTo(-0.5, 5); // turned anticlockwise, +x points to -z
  });
});
