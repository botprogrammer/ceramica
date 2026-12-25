import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { Niche, Opening } from '../data/types';
import { cove, plasterWall } from './plaster';

const door: Opening = { kind: 'door', wall: 'back', center: -1, width: 2, sill: 0, head: 2.4, panes: 3, curtains: true };
const niche: Niche = { wall: 'back', center: 1.7, width: 1, sill: 0.5, head: 2.25, depth: 0.28, arch: true };
const wall = plasterWall(3, 3, 0.36, 0.045, [door], [niche]);
const mesh = new THREE.Mesh(wall, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
/** Does a straight line into the wall, from inside the room, meet plaster? */
const solid = (x: number, y: number) => new THREE.Raycaster(new THREE.Vector3(x, y, 1), new THREE.Vector3(0, 0, -1)).intersectObject(mesh).length > 0;

describe('plasterWall', () => {
  it('has its face exactly on the wall line, and its thickness behind it', () => {
    wall.computeBoundingBox();
    expect(wall.boundingBox!.max.z).toBeCloseTo(0);
    expect(wall.boundingBox!.min.z).toBeCloseTo(-0.36);
  });
  it('is open at the door, down to the floor, and in the niche', () => {
    expect(solid(-1, 0.02)).toBe(false);
    expect(solid(-1, 2.35)).toBe(false);
    expect(solid(1.7, 1)).toBe(false);
  });
  it('is closed beside, above and below them', () => {
    expect([solid(0.5, 1), solid(-1, 2.5), solid(1.7, 0.3), solid(2.9, 2.9)]).toEqual([true, true, true, true]);
  });
  it('rounds the top of an arch', () => {
    expect(solid(1.7, 2.2)).toBe(false);
    expect(solid(2.15, 2.2)).toBe(true); // the corner a square top would have
  });
  it('keeps windows and doors their full width in the middle of the wall', () => {
    expect(solid(-1.98, 1)).toBe(false);
    expect(solid(-2.06, 1)).toBe(true);
  });
});

describe('cove', () => {
  it('touches the ceiling and the wall, and faces the room', () => {
    const g = cove(4, 0.06);
    g.computeBoundingBox();
    expect(g.boundingBox!.min.toArray().map((n) => +n.toFixed(4))).toEqual([-2, -0.06, 0]);
    expect(g.boundingBox!.max.toArray().map((n) => Math.abs(+n.toFixed(4)))).toEqual([2, 0, 0.06]);
    // Its triangles face the way its normals point: down and out.
    const p = g.attributes.position, i = g.index!;
    const [a, b, c] = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(p, i.getX(k)));
    const face = b.sub(a).cross(c.sub(a));
    expect(face.y < 0 && face.z > 0).toBe(true);
  });
});
