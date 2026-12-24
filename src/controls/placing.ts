// Where a piece of furniture may stand: wholly inside the walls, and clear of
// every other piece, of the curtains and sills, and of the visitor.
// Pure functions in plan view (x, z): no three.js, no DOM.
import type { Bounds, Footprint, Point } from './collision';

const EPS = 1e-6; // touching is fine; overlapping by more than this is not

/** The footprint's two axes in the room: its own x and its own z. */
function axes(f: Footprint): [Point, Point] {
  const c = Math.cos(f.turn), s = Math.sin(f.turn);
  return [{ x: c, z: -s }, { x: s, z: c }];
}

/** How far the footprint reaches from its centre along a unit direction. */
function reach(f: Footprint, d: Point): number {
  const [ax, az] = axes(f);
  return f.halfW * Math.abs(ax.x * d.x + ax.z * d.z) + f.halfD * Math.abs(az.x * d.x + az.z * d.z);
}

/** Do two footprints overlap? (Two rectangles are apart if some axis of either separates them.) */
export function overlap(a: Footprint, b: Footprint): boolean {
  const dx = b.x - a.x, dz = b.z - a.z;
  for (const d of [...axes(a), ...axes(b)]) {
    if (Math.abs(dx * d.x + dz * d.z) >= reach(a, d) + reach(b, d) - EPS) return false;
  }
  return true;
}

/** Is the footprint wholly inside the walls, keeping `gap` from them? */
export function insideWalls(f: Footprint, w: Bounds, gap: number): boolean {
  const rx = reach(f, { x: 1, z: 0 }), rz = reach(f, { x: 0, z: 1 });
  return f.x - rx >= w.x0 + gap - EPS && f.x + rx <= w.x1 - gap + EPS && f.z - rz >= w.z0 + gap - EPS && f.z + rz <= w.z1 - gap + EPS;
}

/** Everything a piece must keep clear of. */
export type Surroundings = { walls: Bounds; gap: number; obstacles: Footprint[] };

export function fits(f: Footprint, s: Surroundings): boolean {
  return insideWalls(f, s.walls, s.gap) && !s.obstacles.some((o) => overlap(f, o));
}

const apart = (a: Footprint, b: Footprint) => Math.hypot(a.x - b.x, a.z - b.z);

/**
 * Can a piece go from `from` to `to`? It must fit, except that something it
 * already overlaps (chairs the room tucks under a table) may stay overlapped
 * while it draws no closer: so it can always be pulled free, never pushed through.
 */
export function canMove(from: Footprint, to: Footprint, s: Surroundings): boolean {
  if (!insideWalls(to, s.walls, s.gap)) return false;
  return s.obstacles.every((o) => !overlap(to, o) || (overlap(from, o) && apart(to, o) >= apart(from, o) - 1e-9));
}

const shift = (f: Footprint, dx: number, dz: number): Footprint => ({ ...f, x: f.x + dx, z: f.z + dz });

/**
 * Moves the footprint's centre towards `to`, sliding along walls and other
 * pieces instead of stopping dead, in small steps so it never jumps through
 * anything thin.
 */
export function slideTo(f: Footprint, to: Point, s: Surroundings): Footprint {
  const dist = Math.hypot(to.x - f.x, to.z - f.z);
  const steps = Math.max(1, Math.ceil(dist / 0.02));
  const sx = (to.x - f.x) / steps, sz = (to.z - f.z) / steps;
  let p = f;
  for (let i = 0; i < steps; i++) {
    const tries = [shift(p, sx, sz), shift(p, sx, 0), shift(p, 0, sz)];
    const next = tries.find((t) => canMove(p, t, s));
    if (!next) break;
    p = next;
  }
  return p;
}

/**
 * The nearest spot to f, searching outwards in rings up to `within` metres,
 * where it fits (or, given `from`, where a piece now at `from` may move to).
 * Null if there is none: a turn that won't fit, say.
 */
export function nearestFit(f: Footprint, s: Surroundings, within = 0.6, from?: Footprint): Footprint | null {
  const ok = (t: Footprint) => (from ? canMove(from, t, s) : fits(t, s));
  if (ok(f)) return f;
  const ring = 0.04;
  for (let r = ring; r <= within + 1e-9; r += ring) {
    const n = Math.ceil((2 * Math.PI * r) / ring);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI;
      const t = shift(f, r * Math.cos(a), r * Math.sin(a));
      if (ok(t)) return t;
    }
  }
  return null;
}
