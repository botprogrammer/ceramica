// Look around a small area. Every drag "grabs" the room, like a 360° photo:
// the spot under your finger (or mouse) stays under it.
//   Look:  one-finger drag / left-drag. Swipe right → the room slides right.
//          ← → turn, too.
//   Move:  two-finger drag / right-drag / shift-drag grabs the floor;
//          pinch out or wheel up steps forward; ↑ ↓ W S forward/back, A D sideways.
// Everything eases smoothly so reflections glide across the floor as you move.
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EYE, LOOK_AT, MOVE } from './layout';

const YAW_LIMIT = 0.75; // radians either side of the starting view
const PITCH_MIN = -0.55, PITCH_MAX = 0.3;
const TURN_SPEED = 1.0; // radians per second for ← →
const MOVE_KEYS = new Set(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd']);

const base = new THREE.Vector3().subVectors(LOOK_AT, EYE);
const BASE_YAW = Math.atan2(-base.x, -base.z);
const BASE_PITCH = Math.atan2(base.y, Math.hypot(base.x, base.z));

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function CameraRig() {
  const { camera, gl, size } = useThree();
  const goal = useRef({ x: EYE.x, z: EYE.z, yaw: 0, pitch: 0 });
  const now = useRef({ ...goal.current });
  const keys = useRef(new Set<string>());
  // Portrait screens see a narrow slice of the room: turn a little to the right so
  // the chair, window, sun patch and the green sofa all fit in the first view.
  const yawOff = useRef(0);
  yawOff.current = size.width < size.height ? -0.12 : 0;

  // Field of view: keep a reasonable horizontal view on portrait phones.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const hfov = 66; // degrees we would like to see across
    const vfov = (2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(hfov / 2)) / aspect) * 180) / Math.PI;
    cam.fov = clamp(vfov, 46, 74);
    cam.near = 0.05;
    cam.far = 60;
    cam.updateProjectionMatrix();
  }, [camera, size]);

  useEffect(() => {
    const el = gl.domElement;
    const pointers = new Map<number, { x: number; y: number }>();
    let mode: 'look' | 'move' | null = null;
    let pinch = 0;
    let mid = { x: 0, y: 0 };

    const move = (dx: number, dz: number) => {
      // dx: metres to the right, dz: metres backwards, relative to where you face.
      const yaw = BASE_YAW + yawOff.current + goal.current.yaw;
      const s = Math.sin(yaw), c = Math.cos(yaw);
      goal.current.x = clamp(goal.current.x + dx * c + dz * s, MOVE.x[0], MOVE.x[1]);
      goal.current.z = clamp(goal.current.z - dx * s + dz * c, MOVE.z[0], MOVE.z[1]);
    };
    const look = (dx: number, dy: number) => {
      // Radians per pixel at the screen centre, so the room moves 1:1 with the finger.
      const fov = THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov);
      const k = (2 * Math.tan(fov / 2)) / size.height;
      // Dragging right pulls the room right: the camera turns left (yaw > 0 = left).
      goal.current.yaw = clamp(goal.current.yaw + dx * k, -YAW_LIMIT, YAW_LIMIT);
      // Dragging up pulls the room up: the camera tilts down.
      goal.current.pitch = clamp(goal.current.pitch + dy * k, PITCH_MIN - BASE_PITCH, PITCH_MAX - BASE_PITCH);
    };

    const down = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
        mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        mode = 'move';
      } else {
        mode = e.button === 2 || e.button === 1 || e.shiftKey ? 'move' : 'look';
      }
    };
    const moveH = (e: PointerEvent) => {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const k = 3 / Math.min(size.width, size.height);
        move(-(m.x - mid.x) * k, -(m.y - mid.y) * k); // drag the room like a map
        move(0, -(d - pinch) * k * 1.2);
        pinch = d; mid = m;
      } else if (mode === 'look') {
        look(dx, dy);
      } else if (mode === 'move') {
        const k = 3 / Math.min(size.width, size.height);
        move(-dx * k, -dy * k);
      }
    };
    const up = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pointers.size === 0) mode = null;
      else if (pointers.size === 1) mode = 'look';
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      move(0, clamp(e.deltaY, -120, 120) * 0.004);
    };
    const kd = (e: KeyboardEvent) => {
      // Keys typed into a text field are not for the camera. Buttons don't use arrows,
      // so the arrows keep working after clicking Glossy or Matt.
      const t = e.target;
      if (t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement || (t instanceof HTMLElement && t.isContentEditable)) return;
      if (t instanceof HTMLInputElement && !['radio', 'checkbox', 'button', 'range'].includes(t.type)) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const key = e.key.toLowerCase();
      if (!MOVE_KEYS.has(key)) return;
      e.preventDefault();
      keys.current.add(key);
    };
    const ku = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    // A key released while the tab is in the background would otherwise stay "held".
    const blur = () => keys.current.clear();
    const ctx = (e: Event) => e.preventDefault();

    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', moveH);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('contextmenu', ctx);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('blur', blur);
    (window as unknown as { ceramicaMove: typeof move }).ceramicaMove = move; // for screenshots
    // For tests: where the camera is and which way it faces (yaw > 0 = turned left).
    (window as unknown as { ceramicaView: () => object }).ceramicaView = () => {
      const d = new THREE.Vector3();
      camera.getWorldDirection(d);
      return { fov: (camera as THREE.PerspectiveCamera).fov, x: camera.position.x, z: camera.position.z, dirX: d.x, dirY: d.y, dirZ: d.z, yaw: now.current.yaw, pitch: now.current.pitch };
    };
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', moveH);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('contextmenu', ctx);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', blur);
    };
  }, [gl, size, camera]);

  useFrame((_, dt) => {
    const k = keys.current;
    const speed = 1.1 * dt;
    const fwd = (k.has('w') || k.has('arrowup') ? 1 : 0) - (k.has('s') || k.has('arrowdown') ? 1 : 0);
    const side = (k.has('d') ? 1 : 0) - (k.has('a') ? 1 : 0);
    const turn = (k.has('arrowleft') ? 1 : 0) - (k.has('arrowright') ? 1 : 0);
    if (turn) goal.current.yaw = clamp(goal.current.yaw + turn * TURN_SPEED * dt, -YAW_LIMIT, YAW_LIMIT);
    if (fwd || side) {
      const yaw = BASE_YAW + yawOff.current + goal.current.yaw;
      const s = Math.sin(yaw), c = Math.cos(yaw);
      goal.current.x = clamp(goal.current.x + (side * c - fwd * s) * speed, MOVE.x[0], MOVE.x[1]);
      goal.current.z = clamp(goal.current.z + (-side * s - fwd * c) * speed, MOVE.z[0], MOVE.z[1]);
    }
    const n = now.current, g = goal.current;
    // Portrait screens: look a little further down, so the floor (the tile) fills more of the view.
    const portraitTilt = size.width < size.height ? -0.07 : 0;
    const a = 1 - Math.exp(-dt * 5);
    n.x += (g.x - n.x) * a;
    n.z += (g.z - n.z) * a;
    n.yaw += (g.yaw - n.yaw) * a;
    n.pitch += (g.pitch - n.pitch) * a;
    const yaw = BASE_YAW + yawOff.current + n.yaw, pitch = BASE_PITCH + n.pitch + portraitTilt;
    camera.position.set(n.x, EYE.y, n.z);
    const dir = new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    camera.lookAt(camera.position.clone().add(dir));
  }, -2);

  return null;
}
