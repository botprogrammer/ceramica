// The finish of a tiled surface, frame by frame. Switching finish glides over about
// 0.4 s (at once with "reduce motion", or when another tile is laid).
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ease } from '../controls/view';
import { finishes } from '../data/finishes';
import type { Cover, Tile } from '../data/types';
import { reducedMotion } from '../reducedMotion';
import { shadowReads, type Quality } from './quality';
import { applyFinish, type LookNow, type TileUniforms } from './tileMaterial';

const GLIDING = ['roughness', 'stoneVariation', 'raisedRoughness', 'mirror', 'softness', 'relief'] as const;

/** Keeps `uniforms` up to date before each frame, and returns the finish as it is right now. */
export function useFinish(uniforms: TileUniforms, { tile, finish }: Cover, quality: Quality) {
  const shown = useRef<LookNow & { tile: Tile }>({ ...finishes[finish], tile });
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
  }, -1);
  return shown;
}
