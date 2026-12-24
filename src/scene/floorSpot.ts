// Finds a patch of floor that is visible (no furniture in front of it) and in
// shade (not in the sun patch, where the tile is too bright to judge colour).
// Used by the colour check to sample the rendered tile honestly.
import * as THREE from 'three';
import { ROOM, WINDOW, SUN_DIR } from './layout';

export const occluders: THREE.Box3[] = [];

const ray = new THREE.Ray();
const ndc = new THREE.Vector2();
const p = new THREE.Vector3();
const hit = new THREE.Vector3();
const toSun = SUN_DIR.clone().negate();

function floorPoint(camera: THREE.Camera, u: number, v: number): THREE.Vector3 | null {
  ndc.set(u * 2 - 1, -(v * 2 - 1));
  ray.origin.setFromMatrixPosition(camera.matrixWorld);
  ray.direction.set(ndc.x, ndc.y, 0.5).unproject(camera).sub(ray.origin).normalize();
  if (ray.direction.y >= -1e-3) return null;
  const t = -ray.origin.y / ray.direction.y;
  p.copy(ray.origin).addScaledVector(ray.direction, t);
  const m = 0.25;
  if (p.x < ROOM.x0 + m || p.x > ROOM.x1 - m || p.z < ROOM.z0 + m || p.z > ROOM.z1 - m) return null;
  for (const b of occluders) {
    if (ray.intersectBox(b, hit) && hit.distanceTo(ray.origin) < t) return null;
  }
  return p;
}

function inSun(q: THREE.Vector3) {
  // Follow the sun ray back to the window wall; is it inside the window opening?
  const t = (ROOM.z0 - q.z) / toSun.z;
  if (t <= 0) return false;
  const x = q.x + toSun.x * t, y = q.y + toSun.y * t;
  const through = x > WINDOW.x0 && x < WINDOW.x1 && y > WINDOW.y0 && y < WINDOW.y1;
  if (!through) return false;
  const r = new THREE.Ray(q.clone().addScaledVector(toSun, 0.01), toSun);
  return !occluders.some((b) => r.intersectsBox(b));
}

/** Returns the centre of a free floor patch in 0..1 screen coordinates, or null. */
export function pickFloorSpot(camera: THREE.Camera, half: number): { u: number; v: number } | null {
  const us = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8];
  const vs = [0.72, 0.64, 0.8, 0.56, 0.88, 0.5];
  for (const v of vs) for (const u of us) {
    const c = floorPoint(camera, u, v);
    if (!c || inSun(c)) continue;
    const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([a, b]) => {
      const q = floorPoint(camera, u + a * half, v + b * half);
      return q && !inSun(q);
    });
    if (corners) return { u, v };
  }
  return null;
}
