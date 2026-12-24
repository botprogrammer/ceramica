// Places the room's furniture, as listed in its data file, and keeps each
// piece where the visitor has arranged it (controls/arrangement.ts), gliding
// there as it moves or turns.
//  - Each placement is a light copy (clone) of a loaded model: copies share
//    geometry and materials, so two armchairs cost little more than one.
//  - Things standing on a piece (a vase on a table) become part of it, so they move with it.
//  - Shadows: the sun's shadow map is drawn again only while something moves.
//    Reflections in the floor and the soft shading where things meet are drawn
//    every frame anyway, so they follow by themselves.
import { useEffect, useMemo, type Ref } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Placement } from '../data/types';
import { standsOnFloor, type Arrangement, type Shape } from '../controls/arrangement';
import { ease } from '../controls/view';
import { reducedMotion } from '../reducedMotion';
import { exposeForTests } from '../testHooks';

const GLIDE = 16; // how quickly a piece catches up with the finger or a button press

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

/**
 * Copies of every placement; things that stand on another piece become its
 * children. Floor pieces start where the visitor left them (when they come
 * back to a room), without gliding there.
 */
function build(placements: Placement[], models: Map<string, THREE.Object3D>, arrangement: Arrangement) {
  const byId = new Map(placements.map((p) => [p.id, place(p, models)]));
  const roots: THREE.Object3D[] = [];
  const moving: { id: string; object: THREE.Object3D }[] = [];
  for (const p of placements) {
    const object = byId.get(p.id)!; // every placement was just built
    const base = p.on ? byId.get(p.on) : undefined;
    if (base) base.attach(object); // keeps where it is in the room, now relative to the piece below
    else roots.push(object);
  }
  for (const p of placements.filter(standsOnFloor)) {
    const object = byId.get(p.id)!;
    const pose = arrangement.pose(p.id);
    if (pose) {
      object.position.set(pose.x, 0, pose.z);
      object.rotation.y = pose.turn;
    }
    moving.push({ id: p.id, object });
  }
  return { roots, byId, moving };
}

/** A piece's size in its own frame, with everything standing on it. */
function measure(object: THREE.Object3D): Shape {
  const unturned = object.clone();
  unturned.position.set(0, 0, 0);
  unturned.rotation.set(0, 0, 0);
  unturned.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(unturned);
  return {
    cx: (box.min.x + box.max.x) / 2,
    cz: (box.min.z + box.max.z) / 2,
    halfW: (box.max.x - box.min.x) / 2,
    halfD: (box.max.z - box.min.z) / 2,
    height: box.max.y,
  };
}

type Props = {
  placements: Placement[];
  models: Map<string, THREE.Object3D>;
  arrangement: Arrangement;
  ref?: Ref<THREE.Group>;
};

export function Furniture({ placements, models, arrangement, ref }: Props) {
  const gl = useThree((s) => s.gl);
  const { roots, byId, moving } = useMemo(() => build(placements, models, arrangement), [placements, models, arrangement]);

  useEffect(() => {
    arrangement.setShapes(new Map(moving.map(({ id, object }) => [id, measure(object)])));
    gl.shadowMap.needsUpdate = true;
  }, [moving, arrangement, gl]);

  // Before the floor's mirror image is drawn (priority -1), so both show the same.
  useFrame((_, dt) => {
    const rate = reducedMotion() ? Infinity : GLIDE;
    let still = true;
    for (const { id, object } of moving) {
      const goal = arrangement.pose(id);
      if (!goal) continue;
      const o = object.position, r = object.rotation;
      if (Math.abs(o.x - goal.x) + Math.abs(o.z - goal.z) + Math.abs(r.y - goal.turn) < 1e-4) {
        if (o.x !== goal.x || o.z !== goal.z || r.y !== goal.turn) { o.x = goal.x; o.z = goal.z; r.y = goal.turn; still = false; }
        continue;
      }
      o.x = ease(o.x, goal.x, dt, rate);
      o.z = ease(o.z, goal.z, dt, rate);
      r.y = ease(r.y, goal.turn, dt, rate);
      still = false;
    }
    if (!still) {
      gl.shadowMap.needsUpdate = true;
      shadowUpdates++;
    }
  }, -3);

  useEffect(() => {
    exposeForTests({
      shadowUpdates: () => shadowUpdates,
      worldOf: (id: string) => {
        const o = byId.get(id);
        if (!o) return null;
        const v = o.getWorldPosition(new THREE.Vector3());
        return { x: v.x, y: v.y, z: v.z };
      },
    });
  }, [byId]);

  // Clones share the loaded model's geometry and materials, which stay loaded
  // for the whole visit; nothing here needs freeing.
  return (
    <group ref={ref}>
      {roots.map((object) => <primitive key={object.name} object={object} />)}
    </group>
  );
}

let shadowUpdates = 0; // for tests: how often moving furniture redrew the shadow map
