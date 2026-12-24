// Marks on the floor that answer the visitor:
//  - a ring where they are walking to, which fades as they arrive;
//  - a faint ring under the mouse, where a click would walk to;
//  - an outline round the selected piece of furniture, which moves with it.
// Each is a green line (the app's colour for "selected") with a soft white
// edge, so it shows on light tiles, dark tiles, and the bright reflection of a window.
// They live on their own layer, which only the visitor's eye sees: never the
// floor's mirror image, the shadow map or the bounce-light capture.
import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Arrangement, Shape } from '../controls/arrangement';
import type { Marks as MarkState } from '../controls/CameraRig';
import { ease } from '../controls/view';
import { reducedMotion } from '../reducedMotion';

const LAYER = 1;
const LIFT = 0.004; // metres above the floor, so the marks never flicker into it

function material(color: string) {
  return new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, opacity: 0 });
}

/** A mark: a green line over a wider, soft white edge, lying flat on the floor. */
function mark(line: THREE.BufferGeometry, edge: THREE.BufferGeometry) {
  const group = new THREE.Group();
  for (const [geometry, color] of [[edge, '#ffffff'], [line, '#1d4535']] as const) {
    geometry.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geometry, material(color));
    mesh.layers.set(LAYER);
    mesh.renderOrder = 1;
    group.add(mesh);
  }
  group.position.y = LIFT;
  group.visible = false;
  return group;
}

/** Sets a mark's strength: the line nearly solid, its edge soft. */
function setOpacity(group: THREE.Group, o: number) {
  const [edge, line] = group.children;
  if (edge instanceof THREE.Mesh && edge.material instanceof THREE.MeshBasicMaterial) edge.material.opacity = 0.45 * o;
  if (line instanceof THREE.Mesh && line.material instanceof THREE.MeshBasicMaterial) line.material.opacity = 0.9 * o;
  group.visible = o > 0.005;
}

function dispose(group: THREE.Group) {
  for (const c of group.children) {
    if (c instanceof THREE.Mesh) {
      c.geometry.dispose();
      if (c.material instanceof THREE.Material) c.material.dispose();
    }
  }
}

const ring = () => mark(new THREE.RingGeometry(0.15, 0.18, 64), new THREE.RingGeometry(0.13, 0.2, 64));

/** A flat rounded-rectangle frame, outer half-size (w, d), line width `width`. */
function frame(w: number, d: number, width: number) {
  const rounded = (hw: number, hd: number, r: number) => {
    const p = new THREE.Path();
    p.moveTo(-hw + r, -hd);
    p.lineTo(hw - r, -hd);
    p.quadraticCurveTo(hw, -hd, hw, -hd + r);
    p.lineTo(hw, hd - r);
    p.quadraticCurveTo(hw, hd, hw - r, hd);
    p.lineTo(-hw + r, hd);
    p.quadraticCurveTo(-hw, hd, -hw, hd - r);
    p.lineTo(-hw, -hd + r);
    p.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
    return p;
  };
  const r = Math.min(0.1, w, d);
  const outer = new THREE.Shape(rounded(w, d, r).getPoints(6));
  outer.holes.push(rounded(w - width, d - width, Math.max(0.01, r - width)));
  return new THREE.ShapeGeometry(outer, 6);
}

function outline(s: Shape) {
  const m = 0.07; // clear of the piece
  const group = mark(frame(s.halfW + m, s.halfD + m, 0.022), frame(s.halfW + m + 0.018, s.halfD + m + 0.018, 0.058));
  // The frame is drawn in the piece's own frame, around its centre.
  for (const c of group.children) c.position.set(s.cx, 0, s.cz);
  return group;
}

type Props = { marks: MarkState; arrangement: Arrangement };

export function Marks({ marks, arrangement }: Props) {
  const { camera, scene } = useThree();
  const walk = useMemo(() => ring(), []);
  const hover = useMemo(() => ring(), []);
  const status = useSyncExternalStore(arrangement.subscribe, arrangement.getStatus);
  const selected = status.selected;
  const shape = selected ? arrangement.shape(selected) : undefined;
  const box = useMemo(() => (shape ? outline(shape) : null), [shape]);
  const fade = useMemo(() => ({ walk: 0, hover: 0, box: 0 }), []);

  useEffect(() => {
    camera.layers.enable(LAYER);
  }, [camera]);
  useEffect(() => () => { dispose(walk); dispose(hover); }, [walk, hover]);
  useEffect(() => () => { if (box) dispose(box); }, [box]);

  useFrame((_, dt) => {
    const rate = reducedMotion() ? Infinity : 10;
    // The walk ring stays where it was put while it fades out.
    if (marks.walkTo) walk.position.set(marks.walkTo.x, LIFT, marks.walkTo.z);
    fade.walk = ease(fade.walk, marks.walkTo ? 1 : 0, dt, marks.walkTo ? rate : rate * 0.5);
    setOpacity(walk, fade.walk);
    // Grows slightly as it appears.
    walk.scale.setScalar(0.85 + 0.15 * fade.walk);

    if (marks.hover) hover.position.set(marks.hover.x, LIFT, marks.hover.z);
    fade.hover = ease(fade.hover, marks.hover && !marks.walkTo ? 0.75 : 0, dt, rate * 1.5);
    setOpacity(hover, fade.hover);

    if (box && selected) {
      // Follows the piece as it glides.
      const piece = scene.getObjectByName(selected);
      if (piece) {
        box.position.set(piece.position.x, LIFT, piece.position.z);
        box.rotation.y = piece.rotation.y;
      }
      fade.box = ease(fade.box, 1, dt, rate);
      setOpacity(box, fade.box);
    } else {
      fade.box = 0;
    }
  });

  return (
    <>
      <primitive object={walk} />
      <primitive object={hover} />
      {box && <primitive object={box} />}
    </>
  );
}
