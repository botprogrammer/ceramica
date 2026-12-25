// Which spot on the floor is under the finger, if any: not when a piece of
// furniture, a wall or the ceiling is in the way. Pure maths on a ray from the
// eye, no three.js. Each piece counts as an upright box round its model.
import type { Bounds, Footprint, Point } from './collision';

export type Vec = { x: number; y: number; z: number };
export type Ray = { origin: Vec; dir: Vec };
/** A piece of furniture as an upright box: its footprint, and the heights it starts and ends at. */
export type Solid = { foot: Footprint; bottom: number; top: number };

/** Distance along the ray to a box, or null if it misses (slab test in the box's own frame). */
export function rayToSolid(ray: Ray, s: Solid): number | null {
  const { foot } = s;
  const c = Math.cos(foot.turn), sn = Math.sin(foot.turn);
  const ox = ray.origin.x - foot.x, oz = ray.origin.z - foot.z;
  // Into the box's frame (undo its turn), as collision.ts does.
  const o = [c * ox - sn * oz, ray.origin.y, sn * ox + c * oz];
  const d = [c * ray.dir.x - sn * ray.dir.z, ray.dir.y, sn * ray.dir.x + c * ray.dir.z];
  const lo = [-foot.halfW, s.bottom, -foot.halfD], hi = [foot.halfW, s.top, foot.halfD];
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

/** The floor point the ray lands on, or null if something is in front of it or it lands outside the walls. */
export function floorUnder(ray: Ray, solids: Solid[], walls: Bounds): Point | null {
  if (ray.dir.y > -1e-9) return null; // level or looking up: never reaches the floor
  const t = -ray.origin.y / ray.dir.y;
  const x = ray.origin.x + ray.dir.x * t, z = ray.origin.z + ray.dir.z * t;
  if (x <= walls.x0 || x >= walls.x1 || z <= walls.z0 || z >= walls.z1) return null;
  const blocked = solids.some((s) => {
    const hit = rayToSolid(ray, s);
    return hit !== null && hit <= t;
  });
  return blocked ? null : { x, z };
}
