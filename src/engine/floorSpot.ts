// Finds a patch of floor for the colour check that is visible (no furniture in
// front of it) and in shade (not in the sun patch, where the tile is too
// bright to judge its colour).
import * as THREE from 'three';
import type { Room } from '../data/types';
import { roomToWall, wallFrame } from './walls';

const ray = new THREE.Ray();
const hit = new THREE.Vector3();

function floorPoint(camera: THREE.Camera, u: number, v: number, room: Room, boxes: THREE.Box3[]): THREE.Vector3 | null {
  ray.origin.setFromMatrixPosition(camera.matrixWorld);
  ray.direction.set(u * 2 - 1, 1 - v * 2, 0.5).unproject(camera).sub(ray.origin).normalize();
  if (ray.direction.y >= -1e-3) return null;
  const t = -ray.origin.y / ray.direction.y;
  const p = ray.origin.clone().addScaledVector(ray.direction, t);
  const margin = 0.25;
  if (Math.abs(p.x) > room.width / 2 - margin || Math.abs(p.z) > room.depth / 2 - margin) return null;
  for (const b of boxes) if (ray.intersectBox(b, hit) && hit.distanceTo(ray.origin) < t) return null;
  return p;
}

/** Is this floor point lit by the sun through one of the openings? */
function inSun(q: THREE.Vector3, room: Room, boxes: THREE.Box3[]): boolean {
  const toSun = new THREE.Vector3(...room.sun.direction).normalize().negate();
  for (const o of room.openings) {
    const f = wallFrame(room, o.wall);
    // How fast the sun ray approaches the wall (its "out" coordinate falls to 0).
    const a = roomToWall(f, q.x, q.z);
    const b = roomToWall(f, q.x + toSun.x, q.z + toSun.z);
    const rate = b.out - a.out;
    if (rate >= 0) continue; // the sun ray goes away from this wall
    const t = -a.out / rate;
    const along = a.along + (b.along - a.along) * t;
    const y = q.y + toSun.y * t;
    if (Math.abs(along - o.center) < o.width / 2 && y > o.sill && y < o.head) {
      const r = new THREE.Ray(q.clone().addScaledVector(toSun, 0.01), toSun);
      if (!boxes.some((box) => r.intersectsBox(box))) return true;
    }
  }
  return false;
}

/** The centre of a free floor patch in 0..1 screen coordinates, or null. */
export function pickFloorSpot(camera: THREE.Camera, half: number, room: Room, boxes: THREE.Box3[]): { u: number; v: number } | null {
  const us = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8];
  const vs = [0.72, 0.64, 0.8, 0.56, 0.88, 0.5];
  for (const v of vs) for (const u of us) {
    const c = floorPoint(camera, u, v, room, boxes);
    if (!c || inSun(c, room, boxes)) continue;
    const clear = [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([a, b]) => {
      const q = floorPoint(camera, u + a * half, v + b * half, room, boxes);
      return q !== null && !inSun(q, room, boxes);
    });
    if (clear) return { u, v };
  }
  return null;
}
