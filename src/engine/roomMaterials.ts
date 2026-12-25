// The materials the room's architecture is built from, in the room's colours.
// Freed again when the room is removed.
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { Room } from '../data/types';
import { plasterRelief } from './plaster';

export type RoomMaterials = ReturnType<typeof createRoomMaterials>;

/** A wall finished by hand: soft clouds and long trowel strokes, a few percent lighter or darker, true to scale on every wall. */
function byTrowel(m: THREE.MeshStandardMaterial) {
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCloudy;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCloudy = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vCloudy;
        float cloudyHash(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
        float cloudyNoise(vec3 p) {
          vec3 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          vec2 o = vec2(0.0, 1.0);
          return mix(
            mix(mix(cloudyHash(i), cloudyHash(i + o.yxx), f.x), mix(cloudyHash(i + o.xyx), cloudyHash(i + o.yyx), f.x), f.y),
            mix(mix(cloudyHash(i + o.xxy), cloudyHash(i + o.yxy), f.x), mix(cloudyHash(i + o.xyy), cloudyHash(i + o.yyy), f.x), f.y), f.z);
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float clouds = cloudyNoise(vCloudy * 1.7) + 0.5 * cloudyNoise(vCloudy * 4.3);
        float strokes = cloudyNoise(vec3(vCloudy.x + vCloudy.z, vCloudy.y * 5.0 + vCloudy.x, vCloudy.z) * 5.0);
        diffuseColor.rgb *= 1.0 + 0.075 * (clouds - 0.75) + 0.045 * (strokes - 0.5);`);
  };
  return m;
}

function createRoomMaterials(c: Room['colors'], cloudy: boolean, plaster: boolean) {
  const wall = new THREE.MeshStandardMaterial({
    name: 'wall', color: c.wall, roughness: 0.93, metalness: 0,
    ...(plaster && { normalMap: plasterRelief(), normalScale: new THREE.Vector2(0.2, 0.2) }),
  });
  return {
    wall: cloudy ? byTrowel(wall) : wall,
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
  const cloudy = !!room.cloudy, plaster = !!room.plaster;
  const m = useMemo(() => createRoomMaterials(room.colors, cloudy, plaster), [room.colors, cloudy, plaster]);
  useEffect(() => () => {
    m.wall.normalMap?.dispose();
    Object.values(m).forEach((x) => x.dispose());
  }, [m]);
  return m;
}
