// Slim mouldings that divide painted walls into panels, for the rooms that ask for them
// (`panelled` in the room's data). One mesh for the whole room. See panels.ts for the shape.
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { Room, Wall } from '../data/types';
import { mouldingTriangles, panelsOn } from './panels';
import { wallFrame } from './walls';

function mouldings(room: Room, walls: Wall[]) {
  const g = new THREE.BufferGeometry();
  const positions: number[] = [], normals: number[] = [];
  const v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  for (const wall of walls) {
    const f = wallFrame(room, wall);
    const flat = mouldingTriangles(panelsOn(f.length, room.height, room.openings.filter((o) => o.wall === wall)));
    for (let i = 0; i < flat.positions.length; i += 3) {
      v.fromArray(flat.positions, i).applyAxisAngle(up, f.turn);
      positions.push(v.x + f.x, v.y, v.z + f.z);
      v.fromArray(flat.normals, i).applyAxisAngle(up, f.turn);
      normals.push(v.x, v.y, v.z);
    }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return g;
}

/** `tiled`: the room's `tileWalls` wear tiles now, so their mouldings are gone. */
export function Panelling({ room, walls, tiled, material }: { room: Room; walls: Wall[]; tiled: boolean; material: THREE.Material }) {
  const geometry = useMemo(
    () => mouldings(room, tiled ? walls.filter((w) => !room.tileWalls.some((t) => t.wall === w)) : walls),
    [room, walls, tiled],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} material={material} receiveShadow />;
}
