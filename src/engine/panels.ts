// Panel mouldings: where they go on a wall, and their shape. Pure functions, unit tested.
import type { Opening } from '../data/types';
import { wallPieces } from './walls';

/** A rectangle on a wall, in the wall's own frame (see walls.ts). */
export type Panel = { a0: number; a1: number; y0: number; y1: number };

const ROWS = { skirting: 0.22, dado: 0.8, gap: 0.1, ceiling: 0.24 }; // metres; a low row of panels under a tall one
const WIDTH = 0.95, GAP = 0.11; // about how wide a panel is, and the wall left between two

/** The moulding, seen from its end: [in from the panel's edge, out of the wall], from the outside inwards. */
const PROFILE: [number, number][] = [[0, 0], [0, 0.007], [0.005, 0.013], [0.012, 0.013], [0.016, 0.008], [0.023, 0.007], [0.028, 0.002], [0.028, 0]];

/** Panels for every stretch of wall between its windows and doors, all about as wide, in two rows. */
export function panelsOn(length: number, height: number, openings: Opening[]): Panel[] {
  return wallPieces(-length / 2, length / 2, height, openings)
    .filter((p) => p.y0 === 0 && p.y1 === height && p.a1 - p.a0 > 0.5)
    .flatMap(({ a0, a1 }) => {
      const n = Math.max(1, Math.round((a1 - a0 - GAP) / (WIDTH + GAP)));
      const w = (a1 - a0 - GAP * (n + 1)) / n;
      return Array.from({ length: n }, (_, i) => a0 + GAP + i * (w + GAP)).flatMap((l) => [
        { a0: l, a1: l + w, y0: ROWS.skirting, y1: ROWS.dado },
        { a0: l, a1: l + w, y0: ROWS.dado + ROWS.gap, y1: height - ROWS.ceiling },
      ]);
    });
}

/** The mouldings round some panels as triangles: corners and normals, [along, up, out] each. */
export function mouldingTriangles(panels: Panel[]): { positions: number[]; normals: number[] } {
  const positions: number[] = [], normals: number[] = [];
  for (const { a0, a1, y0, y1 } of panels) {
    // The four sides, anticlockwise; the inward direction of each is to its left. Mitred at the corners.
    const corners = [[a0, y0, 1, 1], [a1, y0, -1, 1], [a1, y1, -1, -1], [a0, y1, 1, -1]];
    corners.forEach(([ax, ay, asx, asy], i) => {
      const [bx, by, bsx, bsy] = corners[(i + 1) % 4];
      const long = Math.hypot(bx - ax, by - ay);
      const inX = -(by - ay) / long, inY = (bx - ax) / long;
      for (let k = 0; k + 1 < PROFILE.length; k++) {
        const [d0, o0] = PROFILE[k], [d1, o1] = PROFILE[k + 1];
        const a = [ax + asx * d0, ay + asy * d0, o0], b = [bx + bsx * d0, by + bsy * d0, o0];
        const c = [bx + bsx * d1, by + bsy * d1, o1], d = [ax + asx * d1, ay + asy * d1, o1];
        const step = Math.hypot(d1 - d0, o1 - o0);
        const n = [(-(o1 - o0) / step) * inX, (-(o1 - o0) / step) * inY, (d1 - d0) / step];
        for (const p of [a, b, c, a, c, d]) {
          positions.push(...p);
          normals.push(...n);
        }
      }
    });
  }
  return { positions, normals };
}
