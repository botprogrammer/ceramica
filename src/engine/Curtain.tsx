// A gathered sheer curtain panel: a pleated cloth surface with irregular folds.
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

type Props = { x: number; width: number; top: number; out: number; material: THREE.Material };

function curtainGeometry(seedX: number, width: number, top: number) {
  const bottom = 0.015;
  const g = new THREE.PlaneGeometry(width, top - bottom, 96, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  // A few waves of different length and phase, deeper near the hem, with a
  // slight sideways drift so the folds are not ruler-straight.
  const seed = seedX * 12.9898;
  const r = (k: number) => Math.abs(Math.sin(seed + k * 78.233) * 43758.5453) % 1;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / width + 0.5;
    const v = p.getY(i) / (top - bottom) + 0.5;
    const uu = u + Math.sin(v * 3.1 + r(1) * 6) * 0.015;
    const fold =
      Math.sin(uu * Math.PI * 2 * (3.4 + r(2)) + r(3) * 6) * 0.05 +
      Math.sin(uu * Math.PI * 2 * (6.1 + r(4)) + r(5) * 6) * 0.012 +
      Math.sin(uu * Math.PI * 2 * 1.1 + r(6) * 6) * 0.025;
    const flare = 0.75 + (1 - v) * 0.5; // folds open up towards the floor
    p.setZ(i, fold * flare);
    p.setX(i, p.getX(i) * (0.9 + (1 - v) * 0.12));
  }
  g.translate(0, (top + bottom) / 2, 0);
  g.computeVertexNormals();
  return g;
}

export function Curtain({ x, width, top, out, material }: Props) {
  // The seed is the curtain's position, so each panel folds differently.
  const geometry = useMemo(() => curtainGeometry(x, width, top), [x, width, top]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} position={[x, 0, out]} material={material} />;
}
