// Small windows into the app for automated tests and screenshots, so tests can
// check what the camera does without guessing from pixels. Switched on only
// when the page is opened with ?test in its address; normal visitors never get them.
import type { Pose } from './controls/arrangement';
import type { Footprint } from './controls/collision';

export type ViewInfo = { x: number; z: number; dirX: number; dirY: number; dirZ: number; fov: number };
export type ScreenPoint = { x: number; y: number };
export type WorldPoint = { x: number; y: number; z: number };
export type PieceInfo = { id: string; pose: Pose | null; foot: Footprint | null; home: boolean };
export type GpuMemory = { geometries: number; textures: number; programs: number };

export type TestHooks = {
  /** Where the camera is and which way it looks. */
  view: () => ViewInfo;
  /** Step right / back (metres), as if dragged. */
  move: (right: number, back: number) => void;
  /** Walk to a point on the floor, as if it were tapped. */
  walkTo: (p: { x: number; z: number }) => void;
  /** Objects the GPU is holding right now. */
  gpuMemory: () => GpuMemory;
  /** Where a piece of furniture is on screen (CSS pixels), to tap it. */
  screenOf: (id: string) => ScreenPoint | null;
  /** Where a point on the floor is on screen (CSS pixels), to tap it. */
  floorOnScreen: (x: number, z: number) => ScreenPoint;
  /** Where any placed object is in the room (things on top of a piece included). */
  worldOf: (id: string) => WorldPoint | null;
  /** Every movable piece: where it stands, its footprint, and whether it is where the room had it. */
  pieces: () => PieceInfo[];
  /** Can every moved piece stand where it is (inside the walls, clear of everything)? */
  allFit: () => boolean;
  /** How many times moving furniture has redrawn the shadow map. */
  shadowUpdates: () => number;
};

declare global {
  interface Window {
    ceramica?: Partial<TestHooks>;
  }
}

export const testing = typeof location !== 'undefined' && new URLSearchParams(location.search).has('test');

export function exposeForTests(hooks: Partial<TestHooks>) {
  if (testing) window.ceramica = { ...window.ceramica, ...hooks };
}
