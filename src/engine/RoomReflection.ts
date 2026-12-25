// A picture of the whole room, taken all round from its middle, for shiny walls.
// It is taken once each time something in the room changes, not every frame:
// nothing moves, so it stays right, and a glossy wall costs next to nothing.
import * as THREE from 'three';
import type { MirrorKind, TileInScene, TileUniforms } from './tileMaterial';

export class RoomReflection {
  private target: THREE.WebGLCubeRenderTarget;
  private camera: THREE.CubeCamera;

  /** @param size pixels along each of the six sides */
  constructor(size: number) {
    this.target = new THREE.WebGLCubeRenderTarget(size, {
      type: THREE.HalfFloatType,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
    });
    this.camera = new THREE.CubeCamera(0.05, 60, this.target);
  }

  get texture() {
    return this.target.texture;
  }

  get maxLod() {
    return Math.log2(this.target.width);
  }

  dispose() {
    this.target.dispose();
  }

  /** Takes the picture from `at`. Shiny tiles in it show no reflections: theirs belong to the visitor's own view. */
  capture(gl: THREE.WebGLRenderer, scene: THREE.Scene, at: THREE.Vector3) {
    this.camera.position.copy(at);
    withoutReflections(scene, ['plane', 'room'], () => this.camera.update(gl, scene));
  }
}

/** Does `work` (drawing the scene) while tiles with these kinds of mirror show only the room's soft light. */
export function withoutReflections(scene: THREE.Scene, kinds: MirrorKind[], work: () => void) {
  const tiles = new Set<TileUniforms>();
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !(o.material instanceof THREE.Material)) return;
    const t = o.material.userData.tile as TileInScene | undefined; // set by tileMaterial(), and only there
    if (t && kinds.includes(t.mirror)) tiles.add(t.uniforms);
  });
  const before = [...tiles].map((u) => ({ u, on: u.uReflOn.value, room: u.uRoom.value }));
  for (const { u } of before) {
    u.uReflOn.value = 0;
    u.uRoom.value = null; // a picture can't be read while it is being drawn
  }
  work();
  for (const { u, on, room } of before) {
    u.uReflOn.value = on;
    u.uRoom.value = room;
  }
}
