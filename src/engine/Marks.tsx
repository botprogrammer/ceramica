// Marks on the floor that answer the visitor:
//  - a ring where they are walking to, which fades as they arrive;
//  - a faint ring under the mouse, where a click would walk to.
// Each is a green line with a soft white edge, so it shows on light tiles,
// dark tiles, and the bright reflection of a window.
// They live on their own layer, which only the visitor's eye sees: never the
// floor's mirror image, the shadow map or the bounce-light capture.
import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Marks as MarkState } from '../controls/CameraRig';
import { ease } from '../controls/view';
import { reducedMotion } from '../reducedMotion';

const LAYER = 1;
const LIFT = 0.004; // metres above the floor, so the marks never flicker into it

/** A ring lying flat on the floor: a green line over a wider, soft white edge. */
function ring() {
  const flat = (inner: number, outer: number, color: string) => {
    const geometry = new THREE.RingGeometry(inner, outer, 64);
    geometry.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, opacity: 0 }));
    mesh.layers.set(LAYER);
    mesh.renderOrder = 1;
    return mesh;
  };
  const edge = flat(0.13, 0.2, '#ffffff'), line = flat(0.15, 0.18, '#1d4535');
  const group = new THREE.Group();
  group.add(edge, line);
  group.visible = false;
  return {
    group,
    /** Sets how strongly it shows (0..1): the line nearly solid, its edge soft. */
    show(o: number) {
      edge.material.opacity = 0.45 * o;
      line.material.opacity = 0.9 * o;
      group.visible = o > 0.005;
    },
    dispose() {
      for (const mesh of [edge, line]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    },
  };
}

export function Marks({ marks }: { marks: MarkState }) {
  const camera = useThree((s) => s.camera);
  const walk = useMemo(() => ring(), []);
  const hover = useMemo(() => ring(), []);
  const fade = useMemo(() => ({ walk: 0, hover: 0 }), []);

  useEffect(() => {
    camera.layers.enable(LAYER);
  }, [camera]);
  useEffect(() => () => { walk.dispose(); hover.dispose(); }, [walk, hover]);

  useFrame((_, dt) => {
    const rate = reducedMotion() ? Infinity : 10;
    // The walk ring stays where it was put while it fades out.
    if (marks.walkTo) walk.group.position.set(marks.walkTo.x, LIFT, marks.walkTo.z);
    fade.walk = ease(fade.walk, marks.walkTo ? 1 : 0, dt, marks.walkTo ? rate : rate * 0.5);
    walk.show(fade.walk);
    // Grows slightly as it appears.
    walk.group.scale.setScalar(0.85 + 0.15 * fade.walk);

    if (marks.hover) hover.group.position.set(marks.hover.x, LIFT, marks.hover.z);
    fade.hover = ease(fade.hover, marks.hover && !marks.walkTo ? 0.75 : 0, dt, rate * 1.5);
    hover.show(fade.hover);
  });

  return (
    <>
      <primitive object={walk.group} />
      <primitive object={hover.group} />
    </>
  );
}
