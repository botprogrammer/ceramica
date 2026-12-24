// The tiled floor, with a real mirror image of the room for glossy tiles.
// Switching finish glides over about 0.4 s (at once with "reduce motion").
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Finish, Room, Tile } from '../data/types';
import { reducedMotion } from '../reducedMotion';
import { tileGrid } from '../tiles/layout';
import { ease } from '../controls/view';
import { createTileMaterial } from './tileMaterial';
import { PlanarReflection } from './PlanarReflection';
import type { Quality } from './quality';

type Props = { room: Room; tile: Tile; atlas: THREE.Texture; finish: Finish; quality: Quality };

export function TileFloor({ room, tile, atlas, finish, quality }: Props) {
  const { gl, scene, camera, size } = useThree();
  const floor = useRef<THREE.Mesh>(null);
  const gloss = finish === 'glossy' ? 1 : 0;
  const shown = useRef(gloss);

  const { material, uniforms } = useMemo(() => createTileMaterial(atlas, tile, tileGrid(tile, room)), [atlas, tile, room]);
  const mirror = useMemo(() => new PlanarReflection(0), []);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => () => mirror.dispose(), [mirror]);

  useFrame((_, dt) => {
    shown.current = reducedMotion() ? gloss : ease(shown.current, gloss, dt, 9);
    if (Math.abs(gloss - shown.current) < 0.002) shown.current = gloss;
    uniforms.uGloss.value = shown.current;
    uniforms.uReflOn.value = shown.current;
    if (shown.current > 0.001 && floor.current) {
      // The mirror image is drawn smaller than the screen; the glaze blurs it slightly anyway.
      const k = (quality === 'high' ? 0.6 : 0.45) * gl.getPixelRatio();
      mirror.setSize(Math.round(size.width * k), Math.round(size.height * k));
      mirror.render(gl, scene, camera as THREE.PerspectiveCamera, [floor.current]);
      uniforms.uRefl.value = mirror.target.texture;
      uniforms.uReflMatrix.value.copy(mirror.matrix);
      uniforms.uReflLod.value = mirror.maxLod;
    }
  }, -1);

  return (
    <mesh ref={floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={material} name="floor">
      <planeGeometry args={[room.width, room.depth]} />
    </mesh>
  );
}
