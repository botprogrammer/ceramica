// Small windows into the app for automated tests and screenshots, so tests can
// check what the camera does without guessing from pixels. Switched on only
// when the page is opened with ?test in its address; normal visitors never get them.
import type { Footprint } from './controls/collision';
import type { Vec3 } from './data/types';
import type { Quality } from './engine/quality';

export type ViewInfo = { x: number; z: number; dirX: number; dirY: number; dirZ: number; fov: number };
export type ScreenPoint = { x: number; y: number };
export type GpuMemory = { geometries: number; textures: number; programs: number };

type Footing = { x: number; z: number };

export type TestHooks = {
  /** Where the camera is and which way it looks. */
  view: () => ViewInfo;
  /** Step right / back (metres), as if dragged. */
  move: (right: number, back: number) => void;
  /** Stand at a spot and look at another at once, for pictures. */
  place: (eye: Footing, at: Vec3) => void;
  /** Walk to a point on the floor, as if it were tapped. */
  walkTo: (p: { x: number; z: number }) => void;
  /** Objects the GPU is holding right now. */
  gpuMemory: () => GpuMemory;
  /** The furniture on the floor, seen from above. */
  footprints: () => Footprint[];
  /** Where a point on the floor is on screen (CSS pixels), to tap it. */
  floorOnScreen: (x: number, z: number) => ScreenPoint;
};

declare global {
  interface Window {
    ceramica?: Partial<TestHooks>;
  }
}

export const testing = typeof location !== 'undefined' && new URLSearchParams(location.search).has('test');

/** `?test&quality=high` keeps one quality, however slow the machine, to take pictures of it. */
export const pinnedQuality = testing ? (new URLSearchParams(location.search).get('quality') as Quality | null) : null; // null, or a value we typed ourselves

export function exposeForTests(hooks: Partial<TestHooks>) {
  if (testing) window.ceramica = { ...window.ceramica, ...hooks };
}
