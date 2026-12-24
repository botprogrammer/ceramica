// What is under the finger: a piece of furniture, the floor, or neither (a
// wall or the ceiling). Pure maths on a ray from the eye, no three.js.
// Each piece is an upright box: its footprint, from the floor to its top.
import type { Bounds, Footprint, Point } from './collision';

export type Vec = { x: number; y: number; z: number };
export type Ray = { origin: Vec; dir: Vec };
/** A piece of furniture as an upright box: its footprint, from the floor up to `height`. */
export type Solid = { id: string; foot: Footprint; height: number };

export type Pick =
  | { kind: 'piece'; id: string; at: Vec }
  | { kind: 'floor'; at: Point }
  | { kind: 'none' };

/** Distance along the ray to a box, or null if it misses (slab test in the box's own frame). */
export function rayToSolid(ray: Ray, s: Solid): number | null {
  const { foot } = s;
  const c = Math.cos(foot.turn), sn = Math.sin(foot.turn);
  const ox = ray.origin.x - foot.x, oz = ray.origin.z - foot.z;
  // Into the box's frame (undo its turn), as collision.ts does.
  const o = [c * ox - sn * oz, ray.origin.y, sn * ox + c * oz];
  const d = [c * ray.dir.x - sn * ray.dir.z, ray.dir.y, sn * ray.dir.x + c * ray.dir.z];
  const lo = [-foot.halfW, 0, -foot.halfD], hi = [foot.halfW, s.height, foot.halfD];
  let near = 0, far = Infinity;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-12) {
      if (o[i] < lo[i] || o[i] > hi[i]) return null;
      continue;
    }
    let t0 = (lo[i] - o[i]) / d[i], t1 = (hi[i] - o[i]) / d[i];
    if (t0 > t1) [t0, t1] = [t1, t0];
    near = Math.max(near, t0);
    far = Math.min(far, t1);
    if (near > far) return null;
  }
  return near;
}

/** Distance along the ray to the level plane at height y, or null if it never gets there. */
export function rayToLevel(ray: Ray, y: number): number | null {
  if (Math.abs(ray.dir.y) < 1e-9) return null;
  const t = (y - ray.origin.y) / ray.dir.y;
  return t > 0 ? t : null;
}

export const along = (ray: Ray, t: number): Vec => ({
  x: ray.origin.x + ray.dir.x * t,
  y: ray.origin.y + ray.dir.y * t,
  z: ray.origin.z + ray.dir.z * t,
});

/** The nearest piece the ray meets, or else the floor if it lands inside the walls. */
export function pick(ray: Ray, solids: Solid[], walls: Bounds): Pick {
  let best: { id: string; t: number } | null = null;
  for (const s of solids) {
    const t = rayToSolid(ray, s);
    if (t !== null && (!best || t < best.t)) best = { id: s.id, t };
  }
  const tf = rayToLevel(ray, 0);
  if (best && (tf === null || best.t <= tf)) return { kind: 'piece', id: best.id, at: along(ray, best.t) };
  if (tf === null) return { kind: 'none' };
  const p = along(ray, tf);
  const inside = p.x > walls.x0 && p.x < walls.x1 && p.z > walls.z0 && p.z < walls.z1;
  return inside ? { kind: 'floor', at: { x: p.x, z: p.z } } : { kind: 'none' };
}
