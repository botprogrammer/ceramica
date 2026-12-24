// Every touch, mouse and wheel input on the 3D view, sorted into what it means:
//   Tap the floor:        walk there (a ring marks the spot).
//   Drag:                 look around; the room follows the finger, like a 360° photo.
//   Two fingers / right-drag / shift-drag: move, grabbing the floor like a map.
//   Pinch out / wheel up: step forward.
// With a mouse, a faint ring marks where a click on the floor would walk to.
import { useEffect, useRef, type RefObject } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { exposeForTests } from '../testHooks';
import type { Room } from '../data/types';
import type { Marks, Steering } from './CameraRig';
import { roomBounds, type Point } from './collision';
import { floorUnder, type Solid } from './pick';

const TAP_PX = 8; // a press that moves less than this is a tap
const TAP_MS = 600; // ... and is let go within this time

type Props = { room: Room; solids: Solid[]; steer: RefObject<Steering | null>; marks: Marks };

export function Gestures({ room, solids, steer, marks }: Props) {
  const { camera, gl, size } = useThree();
  // The latest screen size and furniture, read by the handlers below. (Phones resize mid-drag as the address bar hides.)
  const live = useRef({ size, solids });
  useEffect(() => {
    live.current = { size, solids };
  });

  useEffect(() => {
    const el = gl.domElement;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const walls = roomBounds(room);
    /** The spot on the floor under a point on the screen, or null if there is something else there. */
    const floorAt = (clientX: number, clientY: number): Point | null => {
      const r = el.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      return floorUnder({ origin: raycaster.ray.origin, dir: raycaster.ray.direction }, live.current.solids, walls);
    };

    const pointers = new Map<number, { x: number; y: number }>();
    let mode: 'look' | 'move' | null = null;
    // The press that may turn out to be a tap: where and when it began, and whether it has moved too far.
    let press: { x: number; y: number; time: number; button: number; still: boolean } | null = null;
    let spread = 0;
    let mid = { x: 0, y: 0 };
    const metresPerPx = () => 3 / Math.min(live.current.size.width, live.current.size.height);

    const tap = (x: number, y: number) => {
      const spot = floorAt(x, y);
      if (spot) steer.current?.walkTo(spot);
    };

    // The faint ring: where would a click here walk to? Worked out at most once a frame.
    let hoverAt: { x: number; y: number } | null = null;
    let hoverFrame = 0;
    const showHover = () => {
      hoverFrame = 0;
      if (hoverAt && !pointers.size) marks.hover = floorAt(hoverAt.x, hoverAt.y);
    };
    const clearHover = () => {
      hoverAt = null;
      marks.hover = null;
    };

    const down = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      marks.hover = null;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        spread = Math.hypot(a.x - b.x, a.y - b.y);
        mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        mode = 'move';
        press = null; // two fingers are never a tap
        return;
      }
      if (pointers.size > 2) return;
      press = { x: e.clientX, y: e.clientY, time: performance.now(), button: e.button, still: true };
      mode = e.button === 2 || e.button === 1 || e.shiftKey ? 'move' : 'look';
    };

    const drag = (e: PointerEvent) => {
      const p = pointers.get(e.pointerId);
      if (!p) {
        // The mouse moving with no button down: update the ring.
        if (e.pointerType === 'mouse') {
          hoverAt = { x: e.clientX, y: e.clientY };
          if (!hoverFrame) hoverFrame = requestAnimationFrame(showHover);
        }
        return;
      }
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > TAP_PX) press.still = false;
      const k = metresPerPx();
      if (pointers.size >= 2) {
        // Two fingers grab the floor like a map; spreading them steps forward.
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        steer.current?.move(-(m.x - mid.x) * k, -(m.y - mid.y) * k - (d - spread) * k * 1.2);
        spread = d; mid = m;
      } else if (mode === 'look') {
        steer.current?.look(dx, dy);
      } else if (mode === 'move') {
        steer.current?.move(-dx * k, -dy * k);
      }
    };

    const up = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      const p = press;
      const isTap = e.type === 'pointerup' && p && p.still && p.button === 0 && pointers.size === 0 && performance.now() - p.time < TAP_MS;
      if (pointers.size === 0) {
        mode = null;
        press = null;
      } else {
        mode = 'look';
      }
      if (isTap) tap(e.clientX, e.clientY);
      if (e.pointerType === 'mouse' && pointers.size === 0) {
        hoverAt = { x: e.clientX, y: e.clientY };
        if (!hoverFrame) hoverFrame = requestAnimationFrame(showHover);
      }
    };

    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      steer.current?.move(0, Math.min(120, Math.max(-120, e.deltaY)) * 0.004);
    };
    const noMenu = (e: Event) => e.preventDefault();

    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', drag);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', clearHover);
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('contextmenu', noMenu);

    exposeForTests({
      // Where a floor point is on the screen, in CSS pixels, so tests can tap it.
      floorOnScreen: (x: number, z: number) => {
        const v = new THREE.Vector3(x, 0, z).project(camera);
        const r = el.getBoundingClientRect();
        return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
      },
    });

    return () => {
      if (hoverFrame) cancelAnimationFrame(hoverFrame);
      clearHover();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', drag);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('pointerleave', clearHover);
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('contextmenu', noMenu);
    };
  }, [gl, camera, room, steer, marks]);

  return null;
}
