// The visitor's eye: where they stand, which way they look, and how that
// changes. Pointer input is sorted out in Gestures.tsx, which steers the eye
// through `steer`; the keys are read here:
//   ← → turn; ↑ ↓ W S forward and back; A D sideways.
// Movement eases smoothly (so reflections glide), and the visitor can't pass
// through walls or furniture (collision.ts). Tapping the floor walks there
// along a route round the furniture (path.ts), with a ring on the floor.
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Room } from '../data/types';
import { reducedMotion } from '../reducedMotion';
import { exposeForTests } from '../testHooks';
import { glide, roomBounds, slide, type Footprint, type Point } from './collision';
import { findPath, pointAlong, routeLength, straightUntilBlocked } from './path';
import { anglesBetween, dragLook, ease, lookDirection, stepFrom, turnBetween, verticalFov, type Limits } from './view';

const BODY = 0.3; // metres: how close the viewer may come to walls and furniture
const TURN_SPEED = 1.0; // radians per second for ← →
const WALK_SPEED = 1.1; // metres per second for ↑ ↓ W S A D
const GLIDE = 5; // how quickly the view catches up with input
const MOVE_KEYS = new Set(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd']);
// You can turn all the way round; looking up and down stays within reason.
const LIMITS: Limits = { yaw: [-Infinity, Infinity], pitch: [-0.55, 0.3] };

const IN_VIEW = 0.2; // radians: something this close to the middle of the view needs no turn
const FACING_PITCH = -0.1; // looking almost level, to see a wall rather than the floor

/** How the rest of the app steers the eye. */
export type Steering = {
  /** A drag of (dx, dy) screen pixels: the room follows it. */
  look: (dx: number, dy: number) => void;
  /** Step right / back (metres), relative to where you face. */
  move: (right: number, back: number) => void;
  /** Walk to a point on the floor, round the furniture. */
  walkTo: (p: Point) => void;
  /** Turn towards the nearest of these spots, unless one is already well in view. */
  face: (spots: Point[]) => void;
};

/** The marks on the floor that answer input (drawn by engine/Marks.tsx). */
export type Marks = {
  /** Where a click on the floor would walk to (mouse only). */
  hover: Point | null;
  /** Where the visitor is walking to. */
  walkTo: Point | null;
};

/** Keys typed into a text field are not for the camera. Buttons don't use arrows. */
function isTyping(t: EventTarget | null) {
  if (t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement) return true;
  if (t instanceof HTMLElement && t.isContentEditable) return true;
  return t instanceof HTMLInputElement && !['radio', 'checkbox', 'button', 'range'].includes(t.type);
}

type Props = { room: Room; footprints: Footprint[]; steer: RefObject<Steering | null>; marks: Marks };

export function CameraRig({ room, footprints, steer, marks }: Props) {
  const { camera, size } = useThree();
  // Upright phones start from the room's portrait view (further back, looking lower).
  // Turning the phone later keeps you where you are.
  const [startView] = useState(() => (size.width < size.height ? room.camera.portrait : room.camera));
  const start = anglesBetween(startView.eye, startView.lookAt);

  // Where the input wants to be (goal) and where the camera is now (shown).
  const initial = { x: startView.eye[0], z: startView.eye[2], yaw: start.yaw, pitch: start.pitch };
  const goal = useRef(initial);
  const shown = useRef({ ...initial });
  const keys = useRef(new Set<string>());
  // A walk to a tapped spot: where it began, the corners to pass, its length, and how long it takes.
  const walk = useRef<{ from: Point; route: Point[]; length: number; time: number; duration: number } | null>(null);
  const live = useRef({ size, footprints });
  useEffect(() => {
    live.current = { size, footprints };
  });

  const walls = useMemo(() => roomBounds(room), [room]);

  // Field of view: about 66° across, within limits on tall phones.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = verticalFov(size.width / size.height, 66, 46, 74);
    cam.near = 0.05;
    cam.far = 60;
    cam.updateProjectionMatrix();
  }, [camera, size]);

  useEffect(() => {
    const stopWalking = () => {
      walk.current = null;
      marks.walkTo = null;
    };

    const move = (right: number, back: number) => {
      stopWalking();
      const g = goal.current;
      const s = stepFrom(g.yaw, -back, right);
      const p = slide({ x: g.x, z: g.z }, { x: g.x + s.dx, z: g.z + s.dz }, BODY, walls, live.current.footprints);
      g.x = p.x; g.z = p.z;
    };
    const look = (dx: number, dy: number) => {
      const next = dragLook(goal.current, dx, dy, (camera as THREE.PerspectiveCamera).fov, live.current.size.height, LIMITS);
      goal.current.yaw = next.yaw;
      goal.current.pitch = next.pitch;
    };
    const walkTo = (to: Point) => {
      stopWalking();
      // From where the eye is now, not where it was still gliding to, so the view never jumps.
      const from = { x: shown.current.x, z: shown.current.z };
      const boxes = live.current.footprints;
      // No way round (a closed-off corner): go as far as a straight walk gets.
      const route = findPath(from, to, BODY, walls, boxes) ?? [straightUntilBlocked(from, to, BODY, walls, boxes)];
      const length = routeLength(from, route);
      if (length < 0.05) return;
      // Short walks at a stroll, long ones a little quicker, so none takes much more than 2 s.
      walk.current = { from, route, length, time: 0, duration: Math.min(2.4, Math.max(0.7, 0.5 + length * 0.35)) };
      marks.walkTo = route[route.length - 1];
    };
    const face = (spots: Point[]) => {
      const g = goal.current;
      const turns = spots.map((p) => turnBetween(g.yaw, anglesBetween([g.x, 0, g.z], [p.x, 0, p.z]).yaw));
      const turn = turns.reduce((best, t) => (Math.abs(t) < Math.abs(best) ? t : best), Infinity);
      if (!Number.isFinite(turn) || Math.abs(turn) < IN_VIEW) return;
      g.yaw += turn;
      g.pitch = Math.max(g.pitch, FACING_PITCH);
    };
    steer.current = { look, move, walkTo, face };

    const keyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.altKey || e.ctrlKey || e.metaKey) return;
      const key = e.key.toLowerCase();
      if (!MOVE_KEYS.has(key)) return;
      e.preventDefault();
      keys.current.add(key);
    };
    const keyUp = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    // A key released while the tab is in the background would otherwise stay "held".
    const blur = () => keys.current.clear();
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', blur);

    exposeForTests({
      move,
      walkTo,
      place: ({ x, z }, at) => {
        stopWalking();
        const { yaw, pitch } = anglesBetween([x, startView.eye[1], z], at);
        goal.current = { x, z, yaw, pitch };
        shown.current = { x, z, yaw, pitch };
      },
      footprints: () => live.current.footprints,
      view: () => {
        const d = new THREE.Vector3();
        camera.getWorldDirection(d);
        const fov = (camera as THREE.PerspectiveCamera).fov;
        return { x: camera.position.x, z: camera.position.z, dirX: d.x, dirY: d.y, dirZ: d.z, fov };
      },
    });

    return () => {
      steer.current = null;
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', blur);
    };
  }, [camera, walls, steer, marks, startView]);

  useFrame((_, dt) => {
    const k = keys.current;
    const g = goal.current;
    const turn = (k.has('arrowleft') ? 1 : 0) - (k.has('arrowright') ? 1 : 0);
    const fwd = (k.has('w') || k.has('arrowup') ? 1 : 0) - (k.has('s') || k.has('arrowdown') ? 1 : 0);
    const side = (k.has('d') ? 1 : 0) - (k.has('a') ? 1 : 0);
    if (turn) g.yaw += turn * TURN_SPEED * dt;
    if (fwd || side) steer.current?.move(side * WALK_SPEED * dt, -fwd * WALK_SPEED * dt);

    // Walking to a tapped spot: exactly along the route (which is clear of everything),
    // setting off and slowing down smoothly, rather than easing after it and cutting corners.
    const w = walk.current;
    const n = shown.current;
    if (w) {
      w.time = reducedMotion() ? w.duration : Math.min(w.duration, w.time + dt);
      const t = w.time / w.duration;
      const p = pointAlong(w.from, w.route, w.length * t * t * (3 - 2 * t));
      g.x = n.x = p.x;
      g.z = n.z = p.z;
      if (t >= 1) walk.current = null;
    }

    const rate = reducedMotion() ? Infinity : GLIDE;
    if (!w) {
      const next = { x: ease(n.x, g.x, dt, rate), z: ease(n.z, g.z, dt, rate) };
      const { at, blocked } = glide(n, next, BODY, walls, live.current.footprints);
      n.x = at.x;
      n.z = at.z;
      if (blocked) { g.x = at.x; g.z = at.z; } // no way through: stay here
    }
    n.yaw = ease(n.yaw, g.yaw, dt, rate);
    n.pitch = ease(n.pitch, g.pitch, dt, rate);
    // The ring fades once you have all but arrived.
    if (marks.walkTo && !walk.current && Math.hypot(n.x - g.x, n.z - g.z) < 0.08) marks.walkTo = null;

    const [dx, dy, dz] = lookDirection({ yaw: n.yaw, pitch: n.pitch });
    const eyeHeight = startView.eye[1];
    camera.position.set(n.x, eyeHeight, n.z);
    camera.lookAt(n.x + dx, eyeHeight + dy, n.z + dz);
  }, -2);

  return null;
}
