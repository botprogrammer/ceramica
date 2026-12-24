// Every touch, mouse and wheel input on the 3D view, sorted into what it means:
//   Tap the floor:        walk there (a ring marks the spot).
//   Tap a piece:          select it. Tap anything else: deselect (and nothing more).
//   Drag the selected piece: move it; things standing on it go with it.
//   Any other drag:       look around; the room follows the finger, like a 360° photo.
//   Two fingers / right-drag / shift-drag: move, grabbing the floor like a map.
//   Pinch out / wheel up: step forward.
// With a mouse, the cursor shows what a click would do, and a faint ring marks
// where a click on the floor would walk to.
import { useEffect, useRef, type RefObject } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { exposeForTests } from '../testHooks';
import type { Arrangement } from './arrangement';
import type { Marks, Steering } from './CameraRig';
import { along, pick, rayToLevel, type Pick, type Ray, type Vec } from './pick';

const TAP_PX = 8; // a press that moves less than this is a tap
const TAP_MS = 600; // ... and is let go within this time
const FARTHEST_GRAB = 20; // metres: a drag towards the horizon goes no further
// Metres. A piece grabbed higher than this (a vase on the console, near eye level) is held by the
// point straight below: sliding it at eye level would send it across the room for a tiny movement.
const HIGHEST_GRAB = 0.7;

type Props = { arrangement: Arrangement; steer: RefObject<Steering | null>; marks: Marks };

export function Gestures({ arrangement, steer, marks }: Props) {
  const { camera, gl, size } = useThree();
  // The latest screen size, read by the handlers below. (Phones resize mid-drag as the address bar hides.)
  const live = useRef(size);
  useEffect(() => {
    live.current = size;
  });

  useEffect(() => {
    const el = gl.domElement;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    /** The ray from the eye through a point on the screen. */
    const rayAt = (clientX: number, clientY: number): Ray => {
      const r = el.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const { origin: o, direction: d } = raycaster.ray;
      return { origin: { x: o.x, y: o.y, z: o.z }, dir: { x: d.x, y: d.y, z: d.z } };
    };
    const onScreen = (x: number, y: number, z: number) => {
      const v = new THREE.Vector3(x, y, z).project(camera);
      const r = el.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
    };
    const pickAt = (x: number, y: number): Pick => pick(rayAt(x, y), arrangement.solids(), arrangement.walls);

    const pointers = new Map<number, { x: number; y: number }>();
    let mode: 'look' | 'move' | 'piece' | null = null;
    // The press that may turn out to be a tap: where and when it began, and whether it has moved too far.
    let press: { x: number; y: number; time: number; button: number; still: boolean } | null = null;
    // Dragging a piece: the height it is held at, the offset from that point to its origin (metres),
    // and from the finger to that point (pixels; zero unless it was grabbed above HIGHEST_GRAB).
    let grab: { id: string; y: number; dx: number; dz: number; px: number; py: number } | null = null;
    let spread = 0;
    let mid = { x: 0, y: 0 };
    const metresPerPx = () => 3 / Math.min(live.current.width, live.current.height);

    const startGrab = (id: string, at: Vec, clientX: number, clientY: number) => {
      const pose = arrangement.pose(id);
      if (!pose) return false;
      const y = Math.min(at.y, HIGHEST_GRAB);
      const held = onScreen(at.x, y, at.z);
      grab = { id, y, dx: pose.x - at.x, dz: pose.z - at.z, px: held.x - clientX, py: held.y - clientY };
      return true;
    };
    const dragPiece = (clientX: number, clientY: number) => {
      if (!grab) return;
      const ray = rayAt(clientX + grab.px, clientY + grab.py);
      const t = rayToLevel(ray, grab.y);
      if (t === null || t > FARTHEST_GRAB) return;
      const p = along(ray, t);
      arrangement.moveTo(grab.id, p.x + grab.dx, p.z + grab.dz);
    };

    const tap = (x: number, y: number) => {
      const hit = pickAt(x, y);
      if (hit.kind === 'piece') arrangement.select(hit.id);
      else if (arrangement.selected) arrangement.select(null); // a tap away only deselects
      else if (hit.kind === 'floor') steer.current?.walkTo(hit.at);
    };

    // The mouse cursor and the faint ring: what would a click here do? Worked out at most once a frame.
    let hoverAt: { x: number; y: number } | null = null;
    let hoverFrame = 0;
    const showHover = () => {
      hoverFrame = 0;
      if (!hoverAt || pointers.size) return;
      const hit = pickAt(hoverAt.x, hoverAt.y);
      const sel = arrangement.selected;
      marks.hover = hit.kind === 'floor' && !sel ? hit.at : null;
      el.style.cursor = hit.kind === 'piece' ? (hit.id === sel ? 'grab' : 'pointer') : '';
    };
    const clearHover = () => {
      hoverAt = null;
      marks.hover = null;
      el.style.cursor = '';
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
        grab = null;
        return;
      }
      if (pointers.size > 2) return;
      press = { x: e.clientX, y: e.clientY, time: performance.now(), button: e.button, still: true };
      if (e.button === 2 || e.button === 1 || e.shiftKey) {
        mode = 'move';
        return;
      }
      // Pressing on the selected piece picks it up; anywhere else looks around.
      const sel = arrangement.selected;
      const hit = sel ? pickAt(e.clientX, e.clientY) : null;
      mode = sel && hit?.kind === 'piece' && hit.id === sel && startGrab(sel, hit.at, e.clientX, e.clientY) ? 'piece' : 'look';
      if (mode === 'piece') el.style.cursor = 'grabbing';
    };

    const drag = (e: PointerEvent) => {
      const p = pointers.get(e.pointerId);
      if (!p) {
        // The mouse moving with no button down: update the cursor and the ring.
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
      } else if (mode === 'piece') {
        // Only once it is clearly a drag, so a tap on the selected piece doesn't nudge it.
        if (!press?.still) dragPiece(e.clientX, e.clientY);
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
        grab = null;
        el.style.cursor = '';
      } else {
        mode = 'look';
        grab = null;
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
      pieces: () => arrangement.pieces.map((id) => ({ id, pose: arrangement.pose(id) ?? null, foot: arrangement.footprint(id), home: arrangement.isHome(id) })),
      allFit: () => arrangement.allFit(),
      // Where a piece (its upper middle) or a floor point is on the screen, in CSS pixels, so tests can tap it.
      screenOf: (id: string) => {
        const s = arrangement.solids().find((x) => x.id === id);
        return s ? onScreen(s.foot.x, s.height * 0.6, s.foot.z) : null;
      },
      floorOnScreen: (x: number, z: number) => onScreen(x, 0, z),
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
  }, [gl, camera, arrangement, steer, marks]);

  return null;
}
