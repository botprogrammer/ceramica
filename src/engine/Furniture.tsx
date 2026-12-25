// Places the room's furniture, as listed in its data file. Each placement is a
// light copy (clone) of a loaded model: copies share geometry and materials, so
// two armchairs cost little more than one.
//
// A new room is put together one model at a time, one a frame. Drawing a model for
// the first time is slow (its pictures go to the graphics chip and its shaders are
// built), and doing it all in one frame froze the page. The loader covers this.
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { findModel } from '../data/furniture';
import type { Placement, Room } from '../data/types';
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

/**
 * Frees the models of the room the visitor has left, except those the new room uses too:
 * their shapes and pictures before the new ones arrive, so the graphics memory never
 * holds two rooms. Their materials wait until the new room is ready: shaders are shared,
 * and would otherwise be thrown away and built again.
 */
function useFreeOldModels(models: Map<string, THREE.Object3D>, ready: boolean) {
  const before = useRef(models);
  const materials = useRef(new Set<THREE.Material>());
  useLayoutEffect(() => {
    for (const [id, root] of before.current) {
      if (models.has(id)) continue;
      root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        (o.geometry as THREE.BufferGeometry).dispose();
        for (const m of [o.material].flat() as THREE.Material[]) { // one material, or a list
          for (const value of Object.values(m)) if (value instanceof THREE.Texture) value.dispose();
          materials.current.add(m);
        }
      });
    }
    before.current = models;
  }, [models]);
  useEffect(() => {
    if (!ready) return;
    materials.current.forEach((m) => m.dispose());
    materials.current.clear();
  }, [ready]);
}

type Props = {
  room: Room;
  models: Map<string, THREE.Object3D>;
  /** The room is lit and smooth. */
  ready: boolean;
  onLayout: (layout: FurnitureLayout) => void;
  /** Called as models are put in place; `done` === `total` at the end. */
  onBuild: (done: number, total: number) => void;
};

export function Furniture({ room, models, ready, onLayout, onBuild }: Props) {
  const items = useMemo(() => room.furniture.map((p) => ({ p, object: place(p, models) })), [room, models]);
  useFreeOldModels(models, ready);

  // Everything starts hidden. Each frame shows all copies of one more model.
  const waiting = useRef<string[]>([]);
  useLayoutEffect(() => {
    items.forEach(({ object }) => { object.visible = false; });
    waiting.current = [...new Set(items.map(({ p }) => p.model))];
  }, [items]);
  useFrame(() => {
    const next = waiting.current.shift();
    if (!next) return;
    for (const { p, object } of items) if (p.model === next) object.visible = true;
    const total = new Set(items.map(({ p }) => p.model)).size;
    onBuild(total - waiting.current.length, total);
  }, -3); // before anything is drawn

  useEffect(() => {
    const pieces = items.filter(({ p }) => !findModel(p.model).scenery); // not the view outside
    const solids = pieces.map(({ p, object }) => solidOf(p, object));
    onLayout({
      footprints: solids.filter((_, i) => pieces[i].p.at[1] < ON_FLOOR && !pieces[i].p.on).map((s) => s.foot),
      solids,
      boxes: pieces.map(({ object }) => new THREE.Box3().setFromObject(object)),
    });
  }, [items, onLayout]);

  return (
    <group>
      {items.map(({ p, object }) => <primitive key={p.id} object={object} />)}
    </group>
  );
}
