// A real mirror image of the room in the floor, for glossy tiles.
import * as THREE from 'three';

/**
 * Renders the room mirrored in the floor plane (y = height) into a mipmapped,
 * half-float target, with an oblique near plane so nothing below the floor is
 * drawn. Adapted from three.js' Reflector (MIT).
 */
export class PlanarReflection {
  target: THREE.WebGLRenderTarget;
  matrix = new THREE.Matrix4();
  private cam = new THREE.PerspectiveCamera();
  private plane = new THREE.Plane();
  private normal = new THREE.Vector3(0, 1, 0);
  private point = new THREE.Vector3();
  private camPos = new THREE.Vector3();
  private rot = new THREE.Matrix4();
  private look = new THREE.Vector3();
  private view = new THREE.Vector3();
  private tgt = new THREE.Vector3();
  private clip = new THREE.Vector4();
  private q = new THREE.Vector4();

  /** @param height the floor's height (the mirror plane) */
  constructor(height: number, w = 512, h = 512) {
    this.target = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
      samples: 0,
    });
    this.point.set(0, height, 0);
  }

  dispose() {
    this.target.dispose();
  }

  setSize(w: number, h: number) {
    if (this.target.width !== w || this.target.height !== h) this.target.setSize(w, h);
  }

  get maxLod() {
    return Math.floor(Math.log2(Math.max(this.target.width, this.target.height)));
  }

  render(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, hide: THREE.Object3D[]) {
    const { cam, normal, point, camPos, rot, look, view, tgt, plane, clip, q } = this;
    camPos.setFromMatrixPosition(camera.matrixWorld);
    view.subVectors(point, camPos);
    if (view.dot(normal) > 0) return;
    view.reflect(normal).negate().add(point);

    rot.extractRotation(camera.matrixWorld);
    look.set(0, 0, -1).applyMatrix4(rot).add(camPos);
    tgt.subVectors(point, look).reflect(normal).negate().add(point);

    cam.position.copy(view);
    cam.up.set(0, 1, 0).applyMatrix4(rot).reflect(normal);
    cam.lookAt(tgt);
    cam.near = camera.near;
    cam.far = camera.far;
    cam.updateMatrixWorld();
    cam.projectionMatrix.copy(camera.projectionMatrix);

    this.matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    this.matrix.multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);

    plane.setFromNormalAndCoplanarPoint(normal, point).applyMatrix4(cam.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const p = cam.projectionMatrix.elements;
    q.x = (Math.sign(clip.x) + p[8]) / p[0];
    q.y = (Math.sign(clip.y) + p[9]) / p[5];
    q.z = -1.0;
    q.w = (1.0 + p[10]) / p[14];
    clip.multiplyScalar(2.0 / clip.dot(q));
    p[2] = clip.x;
    p[6] = clip.y;
    p[10] = clip.z + 1.0 - 0.003;
    p[14] = clip.w;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();

    const vis = hide.map((o) => o.visible);
    hide.forEach((o) => (o.visible = false));
    const prevTarget = gl.getRenderTarget();
    const prevAuto = gl.autoClear;
    const prevXr = gl.xr.enabled;
    gl.xr.enabled = false;
    gl.autoClear = true;
    gl.setRenderTarget(this.target);
    gl.clear();
    gl.render(scene, cam);
    gl.setRenderTarget(prevTarget);
    gl.autoClear = prevAuto;
    gl.xr.enabled = prevXr;
    hide.forEach((o, i) => (o.visible = vis[i]));
  }
}
