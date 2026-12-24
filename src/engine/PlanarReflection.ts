// A real mirror image of the room in a flat surface: the glossy floor, or a mirror on the wall.
import * as THREE from 'three';

/**
 * Renders the room mirrored in a plane into a half-float target, with an oblique
 * near plane so nothing behind the mirror is drawn. With `blur`, smaller and smaller
 * copies (mipmaps) are kept too, for surfaces that aren't perfectly sharp.
 * Adapted from three.js' Reflector (MIT).
 */
export class PlanarReflection {
  target: THREE.WebGLRenderTarget;
  matrix = new THREE.Matrix4();
  private cam = new THREE.PerspectiveCamera();
  private plane = new THREE.Plane();
  private camPos = new THREE.Vector3();
  private rot = new THREE.Matrix4();
  private look = new THREE.Vector3();
  private view = new THREE.Vector3();
  private tgt = new THREE.Vector3();
  private clip = new THREE.Vector4();
  private q = new THREE.Vector4();

  /** @param point a point on the mirror, @param normal the way it faces, @param blur keep blurred copies */
  constructor(private point: THREE.Vector3, private normal: THREE.Vector3, blur: boolean) {
    this.target = new THREE.WebGLRenderTarget(512, 512, {
      type: THREE.HalfFloatType,
      generateMipmaps: blur,
      minFilter: blur ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
      samples: 0,
    });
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

  /**
   * @param edge points round the mirror's edge, if it has one: only the part of the
   *   image inside them is drawn, and nothing if they are out of view
   * @returns whether the image was drawn
   */
  render(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, hide: THREE.Object3D[], edge?: THREE.Vector3[]): boolean {
    const { cam, normal, point, camPos, rot, look, view, tgt, plane, clip, q } = this;
    camPos.setFromMatrixPosition(camera.matrixWorld);
    view.subVectors(point, camPos);
    if (view.dot(normal) > 0) return false;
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

    const part = edge && partInside(edge, this.matrix);
    if (part === null) return false;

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
    const { width: w, height: h, scissor } = this.target;
    this.target.scissorTest = !!part;
    if (part) scissor.set(Math.floor(part.min.x * w), Math.floor(part.min.y * h), Math.ceil((part.max.x - part.min.x) * w) + 1, Math.ceil((part.max.y - part.min.y) * h) + 1);
    gl.setRenderTarget(this.target);
    gl.clear();
    gl.render(scene, cam);
    gl.setRenderTarget(prevTarget);
    gl.autoClear = prevAuto;
    gl.xr.enabled = prevXr;
    hide.forEach((o, i) => (o.visible = vis[i]));
    return true;
  }
}

/** The part of an image (0..1 from the bottom left) that points in the room fall in; null if none of it is in view. */
function partInside(points: THREE.Vector3[], matrix: THREE.Matrix4): THREE.Box2 | null {
  const all = new THREE.Box2(new THREE.Vector2(0, 0), new THREE.Vector2(1, 1));
  const box = new THREE.Box2();
  let behind = 0;
  for (const p of points) {
    const v = new THREE.Vector4(p.x, p.y, p.z, 1).applyMatrix4(matrix);
    if (v.w < 0.05) behind++;
    else box.expandByPoint(new THREE.Vector2(v.x / v.w, v.y / v.w));
  }
  if (behind === points.length) return null;
  if (behind) return all; // partly behind the eye: its outline can't be trusted
  return box.intersectsBox(all) ? box.intersect(all) : null;
}
