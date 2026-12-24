import * as THREE from 'three';

type Props = {
  /** Corners of the box: [x, y, z] lowest and highest. */
  min: [number, number, number];
  max: [number, number, number];
  material: THREE.Material;
  castShadow?: boolean;
};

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
