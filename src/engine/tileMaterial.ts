// The tile surface: real-size tiles with grout, several design faces mixed so
// the same vein doesn't repeat, and a finish (glossy ↔ matt).
//
// Colour: the tile's colour comes straight from the sRGB design image. No tint,
// grading or contrast is applied; only the room's light and the neutral tone
// mapper act on it, exactly as on every other surface.
//
// Shine: a normal PBR surface (MeshPhysicalMaterial). For the glossy finish the
// environment reflection ("radiance") is replaced by a real mirror image of the
// room (PlanarReflection), so the PBR Fresnel decides its strength: faint
// straight down, strong at grazing angles, as on a real polished tile. Blur
// follows roughness through the mirror image's mipmaps. Grout never shines.
//
// The tile layout maths mirrors src/tiles/layout.ts.
import * as THREE from 'three';
import type { Tile } from '../data/types';
import { HASH_OFFSET, type TileGrid } from '../tiles/layout';

/** GLSL twin of tileHash() in tiles/layout.ts. Checked against it by an e2e test. */
export const TILE_HASH_GLSL = /* glsl */ `
uint tileHash(ivec2 c) {
  uint h = (uint(c.x + ${HASH_OFFSET}) * 0x8da6b343u) ^ (uint(c.y + ${HASH_OFFSET}) * 0xd8163841u);
  h ^= h >> 16u;
  h *= 0x7feb352du;
  h ^= h >> 15u;
  h *= 0x846ca68bu;
  h ^= h >> 16u;
  return h;
}`;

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

export function createTileMaterial(atlas: THREE.Texture, tile: Tile, grid: TileGrid) {
  const uniforms: TileUniforms = {
    uAtlas: { value: atlas },
    uFaces: { value: tile.atlas.faces },
    uGrid: { value: new THREE.Vector2(tile.atlas.cols, tile.atlas.rows) },
    uTile: { value: new THREE.Vector2(grid.sizeX, grid.sizeZ) },
    uOrigin: { value: new THREE.Vector2(grid.originX, grid.originZ) },
    uGrout: { value: grid.grout },
    uGroutColor: { value: new THREE.Color(tile.groutColor) },
    uGloss: { value: 1 },
    uRefl: { value: null },
    uReflMatrix: { value: new THREE.Matrix4() },
    uReflOn: { value: 0 },
    uReflLod: { value: 6 },
  };

  // Polished porcelain is a glass glaze over the body: index of refraction about
  // 1.5–1.6 (4–5 % reflection head-on). We use 1.6 for both finishes.
  const material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 1, metalness: 0, ior: 1.6, specularIntensity: 1 });
  material.name = 'tile';
  material.customProgramCacheKey = () => 'tile-v2';
  material.onBeforeCompile = (shader) => {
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
        float tGrout;  // 1 in the joint, 0 on the tile face
        vec2 tSlope;   // tiny surface slope (edge bevel + lippage), world xz
        float hash12(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }
        ${TILE_HASH_GLSL}`,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        vec2 tp = vWPos.xz - uOrigin;
        vec2 cell = floor(tp / uTile);
        vec2 local = tp - cell * uTile;   // metres inside this tile

        // Which face, and is it laid turned 180°? (tiles/layout.ts: faceOf)
        uint th = tileHash(ivec2(cell));
        int faceI = int(th % uint(uFaces + 0.5));
        bool turned = (th >> 31u) == 1u;

        // Each atlas face is upright (portrait); the tile's long side runs along x.
        vec2 uvT = local / uTile;
        vec2 fuv = vec2(uvT.y, uvT.x);
        if (turned) fuv = 1.0 - fuv;
        int colsI = int(uGrid.x + 0.5);
        float fc = float(faceI % colsI);
        float fr = float(faceI / colsI);
        vec2 inset = vec2(1.5 / 1024.0, 1.5 / 2048.0);
        fuv = mix(inset, 1.0 - inset, fuv);
        vec2 auv = vec2((fc + fuv.x) / uGrid.x, 1.0 - (fr + 1.0 - fuv.y) / uGrid.y);
        // Gradients from the continuous position, so mipmaps have no seams at tile edges.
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
        }
        #endif`,
      );
  };
  return { material, uniforms };
}
