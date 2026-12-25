// Daylight. The room is closed: light comes only through its windows and doors.
//  - The sun (a directional light with soft shadow maps) makes a sharp-edged
//    patch of sunlight on the floor, with the window bars in it.
//  - Each opening is also an area light: soft light from the sky.
// Bounce light (light reflected around the room) is in BounceLight.tsx.
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import type { Room } from '../data/types';
import type { RoomLight } from './daylight';
import { wallFrame, wallToRoom } from './walls';

RectAreaLightUniformsLib.init();

const SKY_LIGHT = 7.0; // brightness of the sky seen through an opening

// Plain white, not the windows' faint blue: a room tiled all over has no cream walls to
// warm the light, and white marble must still read neutral.
function skylight({ x, z, width, depth }: NonNullable<Room['skylight']>, room: Room, exposure: number) {
  const light = new THREE.RectAreaLight('#f7f7f7', SKY_LIGHT * exposure, width, depth);
  light.position.set(x, room.height - 0.01, z);
  light.lookAt(x, 0, z);
  return light;
}

export function Lights({ room, light: { exposure, sun: sunny, sunColor, sky: skyShare, fill } }: { room: Room; light: RoomLight }) {
  const sun = useMemo(() => {
    const light = new THREE.DirectionalLight(sunColor, 7.5 * exposure * sunny);
    const dir = new THREE.Vector3(...room.sun.direction).normalize();
    light.target.position.set(...room.sun.target);
    light.position.copy(light.target.position).addScaledVector(dir, -12);
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    light.shadow.bias = -0.0004;
    light.shadow.normalBias = 0.02;
    light.shadow.radius = 3;
    // The shadow map covers the room; bigger rooms spread the same map wider.
    const extent = Math.max(4.5, 0.8 * Math.max(room.width, room.depth));
    Object.assign(light.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent, near: 2, far: 24 });
    light.shadow.camera.updateProjectionMatrix();
    return light;
  }, [room, exposure, sunny, sunColor]);

  const sky = useMemo(() => [...room.openings.map((o) => {
    const f = wallFrame(room, o.wall);
    const light = new THREE.RectAreaLight('#f4f6fb', SKY_LIGHT * exposure * skyShare, o.width, o.head - o.sill);
    const at = wallToRoom(f, o.center, -0.02);
    const inward = wallToRoom(f, o.center, 1);
    light.position.set(at.x, (o.sill + o.head) / 2, at.z);
    light.lookAt(inward.x, (o.sill + o.head) / 2, inward.z);
    return light;
  }), ...(room.skylight ? [skylight(room.skylight, room, exposure)] : [])], [room, exposure, skyShare]);

  useEffect(() => () => {
    sun.dispose();
    sky.forEach((l) => l.dispose());
  }, [sun, sky]);

  return (
    <>
      <primitive object={sun} />
      <primitive object={sun.target} />
      {sky.map((l, i) => <primitive key={i} object={l} />)}
      {fill > 0 && <ambientLight color="#f5f7fc" intensity={fill} />}
    </>
  );
}
