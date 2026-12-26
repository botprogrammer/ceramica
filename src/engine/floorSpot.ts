// Finds a patch of floor for the colour check that is visible (no furniture in
// front of it) and shows the tile's own colour: not in the sun patch, where it
// is too bright to judge, and not where a shiny tile mirrors a window, which
// would measure the green of the garden instead.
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
  const margin = 0.15;
  if (Math.abs(p.x) > room.width / 2 - margin || Math.abs(p.z) > room.depth / 2 - margin) return null;
  for (const b of boxes) if (ray.intersectBox(b, hit) && hit.distanceTo(ray.origin) < t) return null;
  return p;
}

/** Does a straight line from this floor point, along `dir`, go out through one of the openings? */
function reachesOpening(q: THREE.Vector3, dir: THREE.Vector3, room: Room, boxes: THREE.Box3[]): boolean {
  for (const o of room.openings) {
    const f = wallFrame(room, o.wall);
    // How fast the line approaches the wall (its "out" coordinate falls to 0).
    const a = roomToWall(f, q.x, q.z);
    const b = roomToWall(f, q.x + dir.x, q.z + dir.z);
    const rate = b.out - a.out;
    if (rate >= 0) continue; // it goes away from this wall
    const t = -a.out / rate;
    const along = a.along + (b.along - a.along) * t;
    const y = q.y + dir.y * t;
    if (Math.abs(along - o.center) < o.width / 2 && y > o.sill && y < o.head) {
      const r = new THREE.Ray(q.clone().addScaledVector(dir, 0.01), dir);
      if (!boxes.some((box) => r.intersectsBox(box))) return true;
    }
  }
  return false;
}

/** Sizes to try, as a part of the picture's shorter side. A small room shows little open floor at once. */
const SIZES = [0.16, 0.1, 0.06, 0.04];

/** A free square of floor on a picture of `width` × `height` pixels: its centre and its side, or null. */
export function pickFloorSpot(camera: THREE.Camera, width: number, height: number, room: Room, boxes: THREE.Box3[]): { x: number; y: number; size: number } | null {
  const toSun = new THREE.Vector3(...room.sun.direction).normalize().negate();
  const eye = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld);
  const inSun = (q: THREE.Vector3) => reachesOpening(q, toSun, room, boxes);
  const mirrorsWindow = (q: THREE.Vector3) => {
    const d = q.clone().sub(eye).normalize();
    d.y = -d.y; // the way light bounces off the floor
    return reachesOpening(q, d, room, boxes);
  };

  // From the middle outwards.
  const us = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9, 0.05, 0.95];
  const vs = [0.72, 0.64, 0.8, 0.56, 0.88, 0.5, 0.94];
  // Without sun and reflections if there is such a patch in view; otherwise at least without sun.
  for (const spoilt of [(q: THREE.Vector3) => inSun(q) || mirrorsWindow(q), inSun]) {
    for (const part of SIZES) {
      const size = Math.min(width, height) * part;
      for (const v of vs) for (const u of us) {
        const clear = [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]].every(([a, b]) => {
          const q = floorPoint(camera, u + (a * size) / 2 / width, v + (b * size) / 2 / height, room, boxes);
          return q !== null && !spoilt(q);
        });
        if (clear) return { x: u * width, y: v * height, size };
      }
    }
  }
  return null;
}
