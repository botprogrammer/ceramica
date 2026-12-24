// Turns touch, mouse and keyboard input into camera movement.
// Every drag "grabs" the room, like a 360° photo (rules in view.ts):
//   Look:  one-finger drag / left-drag; ← → turn.
//   Move:  two-finger drag / right-drag / shift-drag grabs the floor;
//          pinch out or wheel up steps forward; ↑ ↓ W S forward/back, A D sideways.
// Movement eases smoothly (so reflections glide), and the viewer can't pass
// through walls or furniture (collision.ts).
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Room } from '../data/types';
import { reducedMotion } from '../reducedMotion';
import { exposeForTests } from '../testHooks';
import { slide, type Footprint } from './collision';
import { anglesBetween, dragLook, ease, lookDirection, stepFrom, verticalFov, type Angles, type Limits } from './view';

const BODY = 0.3; // metres: how close the viewer may come to walls and furniture
const TURN_SPEED = 1.0; // radians per second for ← →
const WALK_SPEED = 1.1; // metres per second for ↑ ↓ W S A D
const GLIDE = 5; // how quickly the view catches up with input
const MOVE_KEYS = new Set(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd']);

// On tall screens: turn a little right so the chair, window, sun patch and sofa
// all fit, and look a little lower so the floor fills more of the view.
const PORTRAIT = { yaw: -0.12, pitch: -0.07 };

const portraitTurn = (s: { width: number; height: number }) => (s.width < s.height ? PORTRAIT.yaw : 0);

/** Keys typed into a text field are not for the camera. Buttons don't use arrows. */
function isTyping(t: EventTarget | null) {
  if (t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement) return true;
  if (t instanceof HTMLElement && t.isContentEditable) return true;
  return t instanceof HTMLInputElement && !['radio', 'checkbox', 'button', 'range'].includes(t.type);
}

export function CameraRig({ room, footprints }: { room: Room; footprints: Footprint[] }) {
  const { camera, gl, size } = useThree();
  const start = anglesBetween(room.camera.eye, room.camera.lookAt);
  const limits: Limits = {
    yaw: [start.yaw - 0.75, start.yaw + 0.75],
    pitch: [-0.55, 0.3],
  };

  // Where the input wants to be (goal) and where the camera is now (shown).
  const initial = { x: room.camera.eye[0], z: room.camera.eye[2], yaw: start.yaw, pitch: start.pitch };
  const goal = useRef(initial);
  const shown = useRef({ ...initial });
  const keys = useRef(new Set<string>());
  const keyMove = useRef<(right: number, back: number) => void>(() => {});
  // The latest screen size, limits and furniture, for the input handlers below.
  const live = useRef({ size, limits, footprints });
  useEffect(() => {
    live.current = { size, limits, footprints };
  });

  // Field of view: about 66° across, within limits on tall phones.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = verticalFov(size.width / size.height, 66, 46, 74);
    cam.near = 0.05;
    cam.far = 60;
    cam.updateProjectionMatrix();
  }, [camera, size]);

  useEffect(() => {
    const walls = { x0: -room.width / 2, x1: room.width / 2, z0: -room.depth / 2, z1: room.depth / 2 };
    const area = room.camera.area;

    /** Step right / back (metres), relative to where you face. */
    const move = (right: number, back: number) => {
      const g = goal.current;
      const s = stepFrom(g.yaw + portraitTurn(live.current.size), -back, right);
      const to = { x: g.x + s.dx, z: g.z + s.dz };
      // For now you stay inside a small area (walking everywhere comes in step 2).
      to.x = Math.min(area.x[1], Math.max(area.x[0], to.x));
      to.z = Math.min(area.z[1], Math.max(area.z[0], to.z));
      const p = slide({ x: g.x, z: g.z }, to, BODY, walls, live.current.footprints);
      g.x = p.x; g.z = p.z;
    };
    const look = (dx: number, dy: number) => {
      const next = dragLook(goal.current, dx, dy, (camera as THREE.PerspectiveCamera).fov, live.current.size.height, live.current.limits);
      goal.current.yaw = next.yaw;
      goal.current.pitch = next.pitch;
    };

    const el = gl.domElement;
    const pointers = new Map<number, { x: number; y: number }>();
    let mode: 'look' | 'move' | null = null;
    let spread = 0;
    let mid = { x: 0, y: 0 };
    const metresPerPx = () => 3 / Math.min(live.current.size.width, live.current.size.height);

    const down = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        spread = Math.hypot(a.x - b.x, a.y - b.y);
        mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        mode = 'move';
      } else {
        mode = e.button === 2 || e.button === 1 || e.shiftKey ? 'move' : 'look';
      }
    };
    const drag = (e: PointerEvent) => {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      const k = metresPerPx();
      if (pointers.size >= 2) {
        // Two fingers grab the floor like a map; spreading them steps forward.
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        move(-(m.x - mid.x) * k, -(m.y - mid.y) * k - (d - spread) * k * 1.2);
        spread = d; mid = m;
      } else if (mode === 'look') {
        look(dx, dy);
      } else if (mode === 'move') {
        move(-dx * k, -dy * k);
      }
    };
    const up = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      mode = pointers.size === 0 ? null : 'look';
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      move(0, Math.min(120, Math.max(-120, e.deltaY)) * 0.004);
    };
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
    const noMenu = (e: Event) => e.preventDefault();

    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', drag);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('contextmenu', noMenu);
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', blur);

    exposeForTests({
      move,
      view: () => {
        const d = new THREE.Vector3();
        camera.getWorldDirection(d);
        const fov = (camera as THREE.PerspectiveCamera).fov;
        return { x: camera.position.x, z: camera.position.z, dirX: d.x, dirY: d.y, dirZ: d.z, fov };
      },
    });

    // Keys are read every frame (see below), so they share the move() rules.
    keyMove.current = move;
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', drag);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('contextmenu', noMenu);
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', blur);
    };
  }, [gl, camera, room]);


  useFrame((_, dt) => {
    const k = keys.current;
    const g = goal.current;
    const turn = (k.has('arrowleft') ? 1 : 0) - (k.has('arrowright') ? 1 : 0);
    const fwd = (k.has('w') || k.has('arrowup') ? 1 : 0) - (k.has('s') || k.has('arrowdown') ? 1 : 0);
    const side = (k.has('d') ? 1 : 0) - (k.has('a') ? 1 : 0);
    if (turn) g.yaw = Math.min(limits.yaw[1], Math.max(limits.yaw[0], g.yaw + turn * TURN_SPEED * dt));
    if (fwd || side) keyMove.current(side * WALK_SPEED * dt, -fwd * WALK_SPEED * dt);

    const n = shown.current;
    const rate = reducedMotion() ? Infinity : GLIDE;
    n.x = ease(n.x, g.x, dt, rate);
    n.z = ease(n.z, g.z, dt, rate);
    n.yaw = ease(n.yaw, g.yaw, dt, rate);
    n.pitch = ease(n.pitch, g.pitch, dt, rate);

    const portrait = size.width < size.height;
    const view: Angles = { yaw: n.yaw + portraitTurn(size), pitch: n.pitch + (portrait ? PORTRAIT.pitch : 0) };
    const [dx, dy, dz] = lookDirection(view);
    camera.position.set(n.x, room.camera.eye[1], n.z);
    camera.lookAt(n.x + dx, room.camera.eye[1] + dy, n.z + dz);
  }, -2);

  return null;
}
