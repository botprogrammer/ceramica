// Places the room's furniture, as listed in its data file. Each placement is a
// light copy (clone) of a loaded model: copies share geometry and materials, so
// two armchairs cost little more than one.
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { findModel } from '../data/furniture';
import type { Placement } from '../data/types';
import type { Footprint } from '../controls/collision';
import type { Solid } from '../controls/pick';

/** What the rest of the scene needs to know about the furniture. */
export type FurnitureLayout = {
  /** Plan-view rectangles of pieces standing on the floor, for walking. */
  footprints: Footprint[];
  /** Every piece as an upright box, to tell whether a tap is on the floor or on furniture. */
  solids: Solid[];
  /** World boxes of every piece, for line-of-sight tests. */
  boxes: THREE.Box3[];
};

const ON_FLOOR = 0.05; // a piece whose base is this low stands on the floor

function place(p: Placement, models: Map<string, THREE.Object3D>) {
  const source = models.get(p.model);
  if (!source) throw new Error(`Room furniture "${p.id}" uses model "${p.model}", which was not loaded`);
  const object = source.clone();
  object.name = p.id;
  object.position.set(...p.at);
  object.rotation.y = THREE.MathUtils.degToRad(p.turn ?? 0);
  object.scale.setScalar(p.scale ?? 1);
  object.updateMatrixWorld(true);
  return object;
}

/** The piece as an upright box, measured in its own (unturned) frame. */
function solidOf(p: Placement, object: THREE.Object3D): Solid {
  const unturned = object.clone();
  unturned.rotation.y = 0;
  unturned.position.set(0, 0, 0);
  unturned.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(unturned);
  const turn = object.rotation.y;
  // The box centre may be off the model's origin; turn that offset into place.
  const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
  const c = Math.cos(turn), s = Math.sin(turn);
  return {
    foot: {
      x: p.at[0] + c * cx + s * cz,
      z: p.at[2] - s * cx + c * cz,
      halfW: (box.max.x - box.min.x) / 2,
      halfD: (box.max.z - box.min.z) / 2,
      turn,
    },
    bottom: p.at[1] + box.min.y,
    top: p.at[1] + box.max.y,
  };
}

type Props = {
  placements: Placement[];
  models: Map<string, THREE.Object3D>;
  onLayout: (layout: FurnitureLayout) => void;
};

export function Furniture({ placements, models, onLayout }: Props) {
  const items = useMemo(() => placements.map((p) => ({ p, object: place(p, models) })), [placements, models]);

  useEffect(() => {
    const pieces = items.filter(({ p }) => !findModel(p.model).scenery); // not the view outside
    const solids = pieces.map(({ p, object }) => solidOf(p, object));
    onLayout({
      footprints: solids.filter((_, i) => pieces[i].p.at[1] < ON_FLOOR && !pieces[i].p.on).map((s) => s.foot),
      solids,
      boxes: pieces.map(({ object }) => new THREE.Box3().setFromObject(object)),
    });
  }, [items, onLayout]);

  // Clones share the loaded model's geometry and materials, which stay loaded
  // for the whole visit; nothing here needs freeing.
  return (
    <group>
      {items.map(({ p, object }) => <primitive key={p.id} object={object} />)}
    </group>
  );
}
