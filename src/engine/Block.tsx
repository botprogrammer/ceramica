import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

type Props = {
  /** Corners of the box: [x, y, z] lowest and highest. */
  min: [number, number, number];
  max: [number, number, number];
  material: THREE.Material;
  castShadow?: boolean;
};

/**
 * A box whose picture lies on every side at true scale, one repeat every `size` metres. It is measured
 * from the frame the box stands in, so neighbouring boxes join without a seam. The picture's top is up.
 */
function boxAtScale([x0, y0, z0]: Props['min'], [x1, y1, z1]: Props['max'], size: number) {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const { position: p, normal: n, uv } = g.attributes;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, x / size, z / size); // top and bottom
    else if (Math.abs(n.getX(i)) > 0.5) uv.setXY(i, z / size, -y / size); // the ends
    else uv.setXY(i, x / size, -y / size); // glTF pictures run downwards
  }
  return g;
}

/** The same plain box, wrapped in a picture (see `skins` in data/types.ts). The material belongs to a loaded model, so it isn't freed here. */
export function SkinnedBlock({ min, max, material, size }: Props & { size: number }) {
  const [x0, y0, z0] = min, [x1, y1, z1] = max;
  const geometry = useMemo(() => boxAtScale([x0, y0, z0], [x1, y1, z1], size), [x0, y0, z0, x1, y1, z1, size]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} material={material} castShadow receiveShadow />;
}

/** A plain box given by two corners: walls, frames, skirting. */
export function Block({ min, max, material, castShadow = true }: Props) {
  return (
    <mesh
      position={[(max[0] + min[0]) / 2, (max[1] + min[1]) / 2, (max[2] + min[2]) / 2]}
      material={material}
      castShadow={castShadow}
      receiveShadow
    >
      <boxGeometry args={[max[0] - min[0], max[1] - min[1], max[2] - min[2]]} />
    </mesh>
  );
}
