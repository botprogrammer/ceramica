// The materials the room's architecture is built from, in the room's colours.
// Freed again when the room is removed.
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { Room } from '../data/types';
import { plasterRelief } from './plaster';

export type RoomMaterials = ReturnType<typeof createRoomMaterials>;

function createRoomMaterials(c: Room['colors'], plaster: boolean) {
  return {
    wall: new THREE.MeshStandardMaterial({
      name: 'wall', color: c.wall, roughness: 0.93, metalness: 0,
      ...(plaster && { normalMap: plasterRelief(), normalScale: new THREE.Vector2(0.2, 0.2) }),
    }),
    ceiling: new THREE.MeshStandardMaterial({ name: 'ceiling', color: c.ceiling, roughness: 0.95 }),
    wood: new THREE.MeshStandardMaterial({ name: 'wood', color: c.wood, roughness: 0.5 }),
    brass: new THREE.MeshStandardMaterial({ name: 'brass', color: c.brass, roughness: 0.28, metalness: 1 }),
    trim: new THREE.MeshStandardMaterial({ name: 'trim', color: c.trim, roughness: 0.6 }),
    glass: new THREE.MeshPhysicalMaterial({ name: 'glass', color: '#ffffff', roughness: 0.02, metalness: 0, transparent: true, opacity: 0.08, depthWrite: false }),
    sheer: new THREE.MeshStandardMaterial({
      name: 'sheer', color: c.sheer, roughness: 1, transparent: true, opacity: 0.62, side: THREE.DoubleSide,
      emissive: '#fff8ec', emissiveIntensity: 0.3, depthWrite: false,
    }),
    // Ceiling light lenses: off in daylight, so only a faint glow.
    lens: new THREE.MeshStandardMaterial({ name: 'lens', color: '#f2efe8', roughness: 0.5, emissive: '#fff6e6', emissiveIntensity: 0.08 }),
  };
}

export function useRoomMaterials(room: Room): RoomMaterials {
  const plaster = !!room.plaster;
  const m = useMemo(() => createRoomMaterials(room.colors, plaster), [room.colors, plaster]);
  useEffect(() => () => {
    m.wall.normalMap?.dispose();
    Object.values(m).forEach((x) => x.dispose());
  }, [m]);
  return m;
}
