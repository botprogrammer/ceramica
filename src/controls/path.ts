// A walking route around the furniture, for "tap the floor to walk there".
// The floor is cut into small squares; a search (A*) finds the shortest chain
// of free squares, and the corners that aren't needed are then dropped, so the
// walk is a few straight lines. Pure functions, no three.js.
import { isFree, pushOut, type Bounds, type Footprint, type Point } from './collision';

const CELL = 0.1; // metres

/** Is the straight line from a to b clear for a body of radius r? */
export function clearLine(a: Point, b: Point, r: number, walls: Bounds, boxes: Footprint[]): boolean {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (CELL / 2)));
  for (let i = 1; i <= n; i++) {
    if (!isFree({ x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n }, r, walls, boxes)) return false;
  }
  return true;
}

/**
 * The route from `from` to (as near as a body of radius r can stand to) `to`:
 * the points to walk through, ending at the stop point. Null if there is no way there.
 */
export function findPath(from: Point, to: Point, r: number, walls: Bounds, boxes: Footprint[]): Point[] | null {
  const goal = pushOut(to, r, walls, boxes);
  if (clearLine(from, goal, r, walls, boxes)) return [goal];

  const nx = Math.ceil((walls.x1 - walls.x0) / CELL), nz = Math.ceil((walls.z1 - walls.z0) / CELL);
  const centre = (i: number): Point => ({ x: walls.x0 + ((i % nx) + 0.5) * CELL, z: walls.z0 + (Math.floor(i / nx) + 0.5) * CELL });
  const cellOf = (p: Point) => {
    const cx = Math.min(nx - 1, Math.max(0, Math.floor((p.x - walls.x0) / CELL)));
    const cz = Math.min(nz - 1, Math.max(0, Math.floor((p.z - walls.z0) / CELL)));
    return cz * nx + cx;
  };
  const start = cellOf(from), end = cellOf(goal);
  if (start === end) return [goal];
  const free = new Uint8Array(nx * nz);
  for (let i = 0; i < free.length; i++) free[i] = isFree(centre(i), r, walls, boxes) ? 1 : 0;
  free[start] = 1;
  free[end] = 1;

  // A*: always grow the open square with the lowest (distance so far + straight distance left).
  const cost = new Float64Array(nx * nz).fill(Infinity);
  const came = new Int32Array(nx * nz).fill(-1);
  const done = new Uint8Array(nx * nz);
  const left = (i: number) => {
    const dx = Math.abs((i % nx) - (end % nx)), dz = Math.abs(Math.floor(i / nx) - Math.floor(end / nx));
    return Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz);
  };
  const open = [start];
  cost[start] = 0;
  while (open.length) {
    let k = 0;
    for (let j = 1; j < open.length; j++) if (cost[open[j]] + left(open[j]) < cost[open[k]] + left(open[k])) k = j;
    const i = open[k];
    open[k] = open[open.length - 1];
    open.pop();
    if (i === end) break;
    if (done[i]) continue;
    done[i] = 1;
    const x = i % nx, z = Math.floor(i / nx);
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const ax = x + dx, az = z + dz;
        if ((!dx && !dz) || ax < 0 || az < 0 || ax >= nx || az >= nz) continue;
        const j = az * nx + ax;
        // No cutting corners: a diagonal step needs both squares beside it free.
        if (!free[j] || done[j] || (dx && dz && (!free[z * nx + ax] || !free[az * nx + x]))) continue;
        const c = cost[i] + (dx && dz ? Math.SQRT2 : 1);
        if (c < cost[j]) {
          cost[j] = c;
          came[j] = i;
          open.push(j);
        }
      }
    }
  }
  if (came[end] === -1) return null;

  // The squares walked through, start to end, with the exact start and stop points.
  const cells: Point[] = [];
  for (let i = came[end]; i !== start && i !== -1; i = came[i]) cells.unshift(centre(i));
  const points = [from, ...cells, goal];
  // Keep only the corners: from each point, go straight to the furthest one in clear view.
  const route: Point[] = [];
  for (let i = 0; i < points.length - 1;) {
    let j = points.length - 1;
    while (j > i + 1 && !clearLine(points[i], points[j], r, walls, boxes)) j--;
    route.push(points[j]);
    i = j;
  }
  return route;
}

/** The furthest point of the straight line from `from` to `to` that can be reached before something blocks it. */
export function straightUntilBlocked(from: Point, to: Point, r: number, walls: Bounds, boxes: Footprint[]): Point {
  const n = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / (CELL / 2)));
  let at = from;
  for (let i = 1; i <= n; i++) {
    const p = { x: from.x + ((to.x - from.x) * i) / n, z: from.z + ((to.z - from.z) * i) / n };
    if (!isFree(p, r, walls, boxes)) break;
    at = p;
  }
  return at;
}

/** Is every stretch of a route walked from `from` clear? (Furniture may have moved since it was found.) */
export function routeClear(from: Point, route: Point[], r: number, walls: Bounds, boxes: Footprint[]): boolean {
  return route.every((p, i) => clearLine(i ? route[i - 1] : from, p, r, walls, boxes));
}

/** Length of a route walked from `from`. */
export function routeLength(from: Point, route: Point[]): number {
  let at = from, d = 0;
  for (const p of route) {
    d += Math.hypot(p.x - at.x, p.z - at.z);
    at = p;
  }
  return d;
}

/** The point `distance` metres along a route walked from `from` (its end, if the route is shorter). */
export function pointAlong(from: Point, route: Point[], distance: number): Point {
  let at = from, left = Math.max(0, distance);
  for (const p of route) {
    const d = Math.hypot(p.x - at.x, p.z - at.z);
    if (left <= d && d > 0) return { x: at.x + ((p.x - at.x) * left) / d, z: at.z + ((p.z - at.z) * left) / d };
    left -= d;
    at = p;
  }
  return at;
}
