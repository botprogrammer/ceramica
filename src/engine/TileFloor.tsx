// The tiled floor, with a real mirror image of the room for finishes that shine.
// Switching finish glides over about 0.4 s (at once with "reduce motion").
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { finishes } from '../data/finishes';
import type { Finish, Laying, Room, Tile } from '../data/types';
import { reducedMotion } from '../reducedMotion';
import { tileGrid } from '../tiles/layout';
import { ease } from '../controls/view';
import { applyFinish, createTileMaterial, layRelief, layTile, type LookNow, type ReliefMaps } from './tileMaterial';
import { PlanarReflection } from './PlanarReflection';
import { shadowReads, type Quality } from './quality';

type Props = { room: Room; tile: Tile; laying: Laying; atlas: THREE.Texture; relief: ReliefMaps | null; finish: Finish; quality: Quality };

const GLIDING = ['roughness', 'stoneVariation', 'raisedRoughness', 'mirror', 'softness', 'relief'] as const;

export function TileFloor({ room, tile, laying, atlas, relief, finish, quality }: Props) {
  const { gl, scene, camera, size } = useThree();
  const floor = useRef<THREE.Mesh>(null);
  const shown = useRef<LookNow & { tile: Tile }>({ ...finishes[finish], tile }); // the finish on screen, part-way while it glides

  const { material, uniforms } = useMemo(() => createTileMaterial(), []);
  const mirror = useMemo(() => new PlanarReflection(0), []);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => () => mirror.dispose(), [mirror]);

  // Lay the tile. When it goes away, its pictures leave the graphics memory;
  // three.js uploads them again if the visitor comes back to it.
  useLayoutEffect(() => layTile(uniforms, tile, tileGrid(tile, laying, room), laying.grout, atlas), [uniforms, tile, laying, room, atlas]);
  useLayoutEffect(() => layRelief(uniforms, tile, laying.size, relief), [uniforms, tile, laying, relief]);
  useEffect(() => () => atlas.dispose(), [atlas]);
  useEffect(() => () => {
    relief?.heights.dispose();
    relief?.roughness?.dispose();
  }, [relief]);

  useFrame((_, dt) => {
    const now = shown.current, goal = finishes[finish];
    const atOnce = reducedMotion() || now.tile !== tile; // a new tile arrives in its own finish
    now.tile = tile;
    for (const k of GLIDING) {
      const next = atOnce ? goal[k] : ease(now[k], goal[k], dt, 9);
      now[k] = Math.abs(goal[k] - next) < 0.002 ? goal[k] : next;
    }
    applyFinish(uniforms, now);
    uniforms.uShadowReads.value = shadowReads(quality);
    if (now.mirror > 0.001 && floor.current) {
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
