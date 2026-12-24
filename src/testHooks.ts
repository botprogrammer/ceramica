// Small windows into the app for automated tests and screenshots, so tests can
// check what the camera does without guessing from pixels. Switched on only
// when the page is opened with ?test in its address; normal visitors never get them.

export type ViewInfo = { x: number; z: number; dirX: number; dirY: number; dirZ: number; fov: number };
export type GpuMemory = { geometries: number; textures: number; programs: number };

export type TestHooks = {
  /** Where the camera is and which way it looks. */
  view: () => ViewInfo;
  /** Step right / back (metres), as if dragged. */
  move: (right: number, back: number) => void;
  /** Objects the GPU is holding right now. */
  gpuMemory: () => GpuMemory;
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
