// The tile engine for step 1: a floor of real-size tiles with grout, several
// marble faces mixed at random, and a finish (glossy <-> matt).
//
// Colour: the tile's albedo comes straight from the sRGB texture. No tint,
// grading or contrast is applied to it; only the shared lighting and the
// neutral tone mapper act on it, exactly as on every other surface.
//
// Shine: the floor is a normal PBR (MeshPhysicalMaterial) surface. For the
// glossy finish, the environment reflection term ("radiance") is replaced by a
// real mirror image of the room rendered from below the floor (PlanarReflection),
// so the PBR Fresnel decides how strong it is: faint straight down, strong at
// grazing angles, as on a real polished tile. Blur follows roughness through
// the mipmaps of the reflection image. Grout is always rough and never mirrors.
import * as THREE from 'three';

export type TileSpec = {
  sizeX: number; // metres, along world X (long side)
  sizeZ: number; // metres, along world Z
  grout: number; // joint width, metres
  groutColor: THREE.ColorRepresentation;
  faces: number;
  cols: number;
  rows: number;
};

export type TileUniforms = {
  uAtlas: { value: THREE.Texture };
  uFaces: { value: number };
  uGrid: { value: THREE.Vector2 };
  uTile: { value: THREE.Vector2 };
  uOrigin: { value: THREE.Vector2 };
  uGrout: { value: number };
  uGroutColor: { value: THREE.Color };
  uGloss: { value: number };
  uRefl: { value: THREE.Texture | null };
  uReflMatrix: { value: THREE.Matrix4 };
  uReflOn: { value: number };
  uReflLod: { value: number };
};

export function createTileMaterial(atlas: THREE.Texture, spec: TileSpec, origin: THREE.Vector2) {
  const uniforms: TileUniforms = {
    uAtlas: { value: atlas },
    uFaces: { value: spec.faces },
    uGrid: { value: new THREE.Vector2(spec.cols, spec.rows) },
    uTile: { value: new THREE.Vector2(spec.sizeX, spec.sizeZ) },
    uOrigin: { value: origin.clone() },
    uGrout: { value: spec.grout },
    uGroutColor: { value: new THREE.Color(spec.groutColor) },
    uGloss: { value: 1 },
    uRefl: { value: null },
    uReflMatrix: { value: new THREE.Matrix4() },
    uReflOn: { value: 0 },
    uReflLod: { value: 6 },
  };

  // Polished porcelain is a glass glaze over the body: index of refraction about
  // 1.5-1.6 (F0 4-5 %). We use 1.6. The same value is used for both finishes.
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 1, metalness: 0, ior: 1.6, specularIntensity: 1 });
  mat.name = 'tile-floor';
  // A dummy map so three declares vMapUv etc.; the real lookup happens below.
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        varying vec3 vWPos;
        uniform sampler2D uAtlas;
        uniform float uFaces;
        uniform vec2 uGrid;
        uniform vec2 uTile;
        uniform vec2 uOrigin;
        uniform float uGrout;
        uniform vec3 uGroutColor;
        uniform float uGloss;
        uniform sampler2D uRefl;
        uniform mat4 uReflMatrix;
        uniform float uReflOn;
        uniform float uReflLod;
        float tGrout;      // 1 in the joint, 0 on the tile face
        vec3 tReflDebug;
        vec2 tSlope;       // tiny surface slope (bevel + lippage), world xz
        float hash12(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }`,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        vec2 tp = vWPos.xz - uOrigin;
        vec2 cell = floor(tp / uTile);
        vec2 local = tp - cell * uTile;            // metres inside this tile
        float h1 = hash12(cell + 17.0);
        float h2 = hash12(cell * 1.31 + 3.7);
        int faceI = min(int(h1 * uFaces), int(uFaces) - 1);
        bool flip = h2 > 0.5;                       // tiles may be laid turned 180 degrees

        // Each atlas face is portrait (short side = u). The tile's long side is world X.
        vec2 uvT = local / uTile;
        vec2 fuv = vec2(uvT.y, uvT.x);
        if (flip) fuv = 1.0 - fuv;
        // Integer maths: float mod/floor can round 3/3 to 0.999 and pick a cell outside the atlas.
        int colsI = int(uGrid.x + 0.5);
        float fc = float(faceI % colsI);
        float fr = float(faceI / colsI);
        vec2 inset = vec2(1.5 / 1024.0, 1.5 / 2048.0);
        fuv = mix(inset, 1.0 - inset, fuv);
        vec2 auv = vec2((fc + fuv.x) / uGrid.x, 1.0 - (fr + 1.0 - fuv.y) / uGrid.y);
        // Gradients from the continuous position, so mip selection has no seams at tile edges.
        vec2 dx = dFdx(tp) / uTile, dy = dFdy(tp) / uTile;
        vec2 gx = vec2(dx.y, dx.x) / uGrid, gy = vec2(dy.y, dy.x) / uGrid;
        vec4 tileTex = textureGrad(uAtlas, auv, gx, gy);

        // Grout: distance to the nearest edge, antialiased.
        vec2 e2 = min(local, uTile - local);
        float edge = min(e2.x, e2.y);
        float aa = max(fwidth(edge), 1e-5);
        tGrout = 1.0 - smoothstep(uGrout * 0.5 - aa, uGrout * 0.5 + aa, edge);

        // Rectified edge micro-bevel (about 1 mm) and slight lippage between tiles.
        vec2 toEdge = vec2(local.x < uTile.x * 0.5 ? -1.0 : 1.0, local.y < uTile.y * 0.5 ? -1.0 : 1.0);
        float bx = 1.0 - smoothstep(uGrout * 0.5, uGrout * 0.5 + 0.0012, e2.x);
        float bz = 1.0 - smoothstep(uGrout * 0.5, uGrout * 0.5 + 0.0012, e2.y);
        vec2 lip = (vec2(hash12(cell + 5.1), hash12(cell + 9.3)) - 0.5) * 0.0016;
        tSlope = vec2(bx * toEdge.x, bz * toEdge.y) * 0.35 + lip;

        diffuseColor.rgb *= mix(tileTex.rgb, uGroutColor, tGrout);
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        // Glossy: polished glaze. Matt: soft, with a little variation from the stone.
        float lum = dot(tileTex.rgb, vec3(0.299, 0.587, 0.114));
        float tileRough = mix(0.62 + (lum - 0.8) * 0.12, 0.045, uGloss);
        float roughnessFactor = mix(tileRough, 0.92, tGrout);
        `,
      )
      .replace(
        '#include <normal_fragment_begin>',
        /* glsl */ `#include <normal_fragment_begin>
        {
          vec3 nW = normalize(vec3(-tSlope.x, 1.0, -tSlope.y));
          normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);
        }`,
      )
      .replace(
        '#include <lights_fragment_maps>',
        /* glsl */ `#include <lights_fragment_maps>
        #if defined( RE_IndirectSpecular )
        {
          vec4 rc = uReflMatrix * vec4(vWPos, 1.0);
          vec2 ruv = rc.xy / rc.w + tSlope * 0.6;
          // Polished glaze: nearly sharp. Rougher surfaces sample blurrier mip levels.
          float lod = clamp((material.roughness - 0.04) * 14.0, 0.0, uReflLod);
          vec3 refl = textureLod(uRefl, ruv, lod).rgb;
          float w = uReflOn * (1.0 - tGrout) * (1.0 - smoothstep(0.12, 0.4, material.roughness));
          radiance = mix(radiance, refl, w);
          #ifdef REFL_DEBUG
          tReflDebug = refl;
          #endif
        }
        #endif`,
      );
  };
  if (import.meta.env.VITE_REFL_DEBUG) {
    mat.defines = { REFL_DEBUG: '' };
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      prev(sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n#ifdef REFL_DEBUG\ngl_FragColor = vec4(tReflDebug, 1.0);\n#endif');
    };
  }
  mat.customProgramCacheKey = () => 'tile-floor-v1' + (import.meta.env.VITE_REFL_DEBUG ? '-dbg' : '');
  return { material: mat, uniforms };
}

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

  constructor(private height: number, w = 512, h = 512) {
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
