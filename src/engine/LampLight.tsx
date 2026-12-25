// Evening: the sun and the sky are gone, and the lamps are on.
//  - Every ceiling light is a warm spotlight, wide and soft at its edge, so its light
//    lies in pools on the floor and in arches on the walls.
//  - Lamps among the furniture (`lamp` in data/furniture.ts) glow and light what is near them.
// Daylight is in Lights.tsx; bounce light, for both, in BounceLight.tsx.
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { findModel } from '../data/furniture';
import type { Room } from '../data/types';
import type { RoomLight } from './daylight';
import type { Quality } from './quality';
import type { RoomMaterials } from './roomMaterials';

const POWER = 1.3; // candela of a ceiling light, for each square metre it has to light
const HALF_ANGLE = 1.08; // radians
const LENS = 14; // how bright a ceiling light looks when you look into it

function spotlight(room: Room, color: string, brightness: number, [x, z]: [number, number]) {
  const area = (room.width * room.depth) / room.downlights.length;
  const light = new THREE.SpotLight(color, POWER * area * brightness, 0, HALF_ANGLE, 1, 2);
  light.position.set(x, room.height - 0.02, z);
  light.target.position.set(x, 0, z);
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.camera.near = 0.1;
  light.shadow.camera.far = room.height + 4;
  light.shadow.bias = -0.0006;
  light.shadow.normalBias = 0.02;
  light.shadow.radius = 5;
  return light;
}

type Props = { room: Room; light: RoomLight; m: RoomMaterials; models: Map<string, THREE.Object3D>; quality: Quality };

export function LampLight({ room, light: { exposure, lamps: strength, lampColor }, m, models, quality }: Props) {
  const spots = useMemo(() => room.downlights.map((at) => spotlight(room, lampColor, exposure * strength, at)), [room, lampColor, exposure, strength]);
  const lamps = useMemo(() => room.furniture.flatMap((p) => {
    const { lamp } = findModel(p.model);
    if (!lamp) return [];
    const k = p.scale ?? 1;
    const at = new THREE.Vector3(...lamp.at).multiplyScalar(k).applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(p.turn ?? 0));
    const light = new THREE.PointLight(lamp.color, lamp.power, 0, 2);
    light.position.set(...p.at).add(at);
    return [light];
  }), [room]);
  useEffect(() => () => [...spots, ...lamps].forEach((l) => l.dispose()), [spots, lamps]);

  // Soft shadows cost a few more texture reads for each light; in light mode only every third light has them.
  useEffect(() => {
    spots.forEach((l, i) => { l.castShadow = quality === 'high' || i % 3 === 0; });
  }, [spots, quality]);

  // What glows: the ceiling lights' lenses and the lamps' glass. Not the curtains, which only the sun lights from behind.
  useEffect(() => {
    const undo: (() => void)[] = [];
    const glow = (x: THREE.MeshStandardMaterial, brightness: number) => {
      const day = x.emissiveIntensity;
      x.emissiveIntensity = brightness;
      undo.push(() => { x.emissiveIntensity = day; });
    };
    glow(m.lens, LENS);
    glow(m.sheer, 0);
    for (const id of new Set(room.furniture.map((p) => p.model))) {
      const { lamp, changes } = findModel(id);
      const paper = changes?.find((c) => c.daylight !== undefined)?.match; // lit from behind by day, dark in the evening unless it is a lamp
      if (!lamp?.glass && !paper) continue;
      models.get(id)?.traverse((o) => {
        if (!(o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial)) return;
        if (lamp?.glass && o.material.name.includes(lamp.glass)) glow(o.material, lamp.glow ?? 1);
        else if (paper && o.material.name.includes(paper)) glow(o.material, 0);
      });
    }
    return () => undo.forEach((f) => f());
  }, [room, m, models]);

  return (
    <>
      {spots.map((l, i) => <group key={i}><primitive object={l} /><primitive object={l.target} /></group>)}
      {lamps.map((l, i) => <primitive key={i} object={l} />)}
    </>
  );
}
