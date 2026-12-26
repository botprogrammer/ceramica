// Hand-smoothed plaster: how its walls are cut out, rounded and made a little uneven.
// Everything is in the wall's own frame (see walls.ts): x along the wall, y up, z into the room.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Niche, Opening } from '../data/types';

const PAST = 0.1; // how far a wall runs on below the floor and above the ceiling, so its own rounded edge is hidden
const RELIEF = 2.4; // metres of wall in one picture of the relief

type Hole = Pick<Niche, 'center' | 'width' | 'sill' | 'head'> & { arch?: boolean };

/** The outline of a hole, as a path that runs up its left side and down its right side. */
function alongHole(path: THREE.Path, { center, width, sill, head, arch }: Hole, bottom = sill) {
  const l = center - width / 2, r = center + width / 2;
  path.lineTo(l, bottom);
  if (arch) {
    path.lineTo(l, head - width / 2);
    path.absarc(center, head - width / 2, width / 2, Math.PI, 0, true);
  } else {
    path.lineTo(l, head);
    path.lineTo(r, head);
  }
  path.lineTo(r, bottom);
}

/** A wall `thickness` deep, from -reach to reach, with its holes cut out and every edge in the room rounded. */
export function plasterWall(reach: number, height: number, thickness: number, round: number, openings: Opening[], niches: Niche[]): THREE.BufferGeometry {
  const holes: Hole[] = [...openings, ...niches].sort((a, b) => a.center - b.center);
  // Doors reach the floor, so they are notches in the outline; windows are holes in it.
  const shape = new THREE.Shape().moveTo(-reach, -PAST);
  for (const h of holes) if (h.sill < 0.01) alongHole(shape, h, -PAST);
  shape.lineTo(reach, -PAST).lineTo(reach, height + PAST).lineTo(-reach, height + PAST).lineTo(-reach, -PAST);
  for (const h of holes) {
    if (h.sill < 0.01) continue;
    const path = new THREE.Path().moveTo(h.center + h.width / 2, h.sill);
    alongHole(path, h);
    shape.holes.push(path);
  }
  const sharp = new THREE.ExtrudeGeometry(shape, {
    depth: thickness - 2 * round, curveSegments: 24,
    bevelEnabled: true, bevelThickness: round, bevelSize: round, bevelOffset: -round, bevelSegments: 5,
  }).translate(0, 0, round - thickness);
  const smooth = toCreasedNormals(sharp, 0.6);
  sharp.dispose();
  const uv = smooth.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / RELIEF, uv.getY(i) / RELIEF);
  return smooth;
}

/** The hollow fillet where two surfaces meet, `length` long: a quarter circle that touches both. Runs along x; the corner is at y = 0, z = 0. */
export function cove(length: number, radius: number): THREE.BufferGeometry {
  const steps = 8;
  const g = new THREE.PlaneGeometry(length, 1, Math.max(1, Math.round(length)), steps);
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const a = (0.5 - p.getY(i)) * (Math.PI / 2); // 0 = on the ceiling, 90° = on the wall
    p.setY(i, -radius * (1 - Math.cos(a)));
    p.setZ(i, radius * (1 - Math.sin(a)));
    n.setXYZ(i, 0, -Math.cos(a), Math.sin(a));
    uv.setXY(i, p.getX(i) / RELIEF, (a * radius) / RELIEF);
  }
  return g;
}

/** Soft, wide unevenness left by a trowel, as a normal map that repeats. Drawn from numbers, the same every time. */
export function plasterRelief(): THREE.DataTexture {
  const size = 256;
  // Whole waves per picture, so it repeats without a seam: [across, up, height, phase].
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const waves = Array.from({ length: 46 }, () => {
    const f = 2 + Math.floor(random() ** 1.6 * 26), turn = random() * Math.PI;
    const a = Math.round(f * Math.cos(turn)), b = Math.round(f * Math.sin(turn));
    return { a, b, h: 1 / (1 + Math.hypot(a, b)) ** 0.9, phase: random() * Math.PI * 2 };
  });
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let dx = 0, dy = 0;
    for (const { a, b, h, phase } of waves) {
      const slope = Math.cos((2 * Math.PI * (a * x + b * y)) / size + phase) * h;
      dx += slope * a;
      dy += slope * b;
    }
    const v = new THREE.Vector3(-dx * 0.03, -dy * 0.03, 1).normalize();
    data.set([v.x * 127 + 128, v.y * 127 + 128, v.z * 127 + 128, 255], (y * size + x) * 4);
  }
  const t = new THREE.DataTexture(data, size, size);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
