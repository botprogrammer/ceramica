// The tiled floor, with a real mirror image of the room for finishes that shine.
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Cover, Room } from '../data/types';
import { tileGrid } from '../tiles/layout';
import { layRelief, layTile, newTileUniforms, tileMaterial, type ReliefMaps } from './tileMaterial';
import { PlanarReflection } from './PlanarReflection';
import type { Quality } from './quality';
import { useFinish } from './useFinish';

/** Draws the floor's mirror image as seen by a camera. */
export type DrawMirror = (from: THREE.PerspectiveCamera) => void;

type Props = { room: Room; cover: Cover; atlas: THREE.Texture; relief: ReliefMaps | null; quality: Quality };

export function TileFloor({ room, cover, atlas, relief, quality }: Props) {
  const { gl, scene, camera, size } = useThree();
  const floor = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(() => newTileUniforms(), []);
  const material = useMemo(() => tileMaterial(uniforms, 'plane'), [uniforms]);
  const mirror = useMemo(() => new PlanarReflection(new THREE.Vector3(), new THREE.Vector3(0, 1, 0), true), []);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => () => mirror.dispose(), [mirror]);

  const { tile, laying } = cover;
  useLayoutEffect(() => layTile(uniforms, tile, tileGrid(tile, laying, room), laying.grout, atlas), [uniforms, tile, laying, room, atlas]);
  useLayoutEffect(() => layRelief(uniforms, tile, laying.size, relief), [uniforms, tile, laying, relief]);

  useLayoutEffect(() => { uniforms.uMirrorOnly.value = room.daylight ? 1 : 0; }, [uniforms, room]);

  const look = useFinish(uniforms, cover, quality);
  const drawMirror: DrawMirror = (from) => {
    if (look.current.mirror <= 0.001 || !floor.current) return;
    // The mirror image is drawn smaller than the screen; the glaze blurs it slightly anyway.
    const k = (quality === 'high' ? 0.6 : 0.45) * gl.getPixelRatio();
    mirror.setSize(Math.round(size.width * k), Math.round(size.height * k));
    mirror.render(gl, scene, from, [floor.current]);
    uniforms.uRefl.value = mirror.target.texture;
    uniforms.uReflMatrix.value.copy(mirror.matrix);
    uniforms.uReflLod.value = mirror.maxLod;
  };
  useFrame(() => drawMirror(camera as THREE.PerspectiveCamera), -1);
  useEffect(() => {
    if (floor.current) floor.current.userData.drawMirror = drawMirror; // for BounceLight.tsx
  });

  return (
    <mesh ref={floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={material} name="floor">
      <planeGeometry args={[room.width, room.depth]} />
    </mesh>
  );
}
