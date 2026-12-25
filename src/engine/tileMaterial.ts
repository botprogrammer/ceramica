// The tile surface: real-size tiles with grout, several design faces mixed so
// the same vein doesn't repeat, and a finish. Finishes are plain numbers from
// src/data/finishes.ts; nothing here knows a finish or a tile by name.
//
// Colour: the tile's colour comes straight from the sRGB design image. No tint,
// grading or contrast is applied; only the room's light and the neutral tone
// mapper act on it, exactly as on every other surface.
//
// Shine: a normal PBR surface (MeshPhysicalMaterial). For finishes that shine the
// environment reflection ("radiance") is replaced by a real mirror image of the
// room (PlanarReflection), so the PBR Fresnel decides its strength: faint
// straight down, strong at grazing angles, as on a real polished tile. Blur
// follows roughness through the mirror image's mipmaps; satin averages several
// reads of them, so its reflections are soft shapes. Grout never shines.
// Walls use one picture of the room taken all round from its middle instead
// (RoomReflection), so a shiny wall doesn't mean drawing the room once more per frame.
//
// Any flat surface: a mesh is built in its own frame, x to the right, y up and z out
// of the surface. The floor lies on its back, so its "down" is the room's +z.
//
// Relief (carving, textured): a grey picture of heights tilts the surface, so
// light catches it. It is true to scale and fades out with distance, where it
// would be smaller than a pixel and shimmer. Close by, on strong devices, rough
// stone also gets tiny shadows from the light of the windows.
//
// The tile layout maths mirrors src/tiles/layout.ts.
import * as THREE from 'three';
import type { FinishLook, Grout, Size, Tile } from '../data/types';
import { FACE_INSET, HASH_OFFSET, type TileGrid } from '../tiles/layout';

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

/**
 * Which tile covers a spot (metres right and down from the corner the layout starts at), and
 * where in it. GLSL twin of tileAt() in tiles/layout.ts, checked by an e2e test.
 */
export const TILE_AT_GLSL = /* glsl */ `
vec2 tileAt(vec2 p, vec2 size, float offset, out vec2 local) {
  float row = floor(p.y / size.y);
  float moved = float(int(row) & 1) * offset * size.x; // every odd row, negative ones too
  vec2 q = vec2(p.x - moved, p.y);
  vec2 cell = vec2(floor(q.x / size.x), row);
  local = q - cell * size; // metres inside this tile
  return cell;
}`;

/**
 * Reading the pictures of a tile. `Laid` is how one tile lies on the surface.
 * atlasUv is the GLSL twin of atlasUv() in tiles/layout.ts; both functions here
 * are checked by an e2e test.
 */
export const TILE_RELIEF_GLSL = /* glsl */ `
struct Laid { int face; bool turned; vec2 grid; vec2 size; }; // size in metres

vec2 atlasUv(vec2 uvT, Laid t) {
  vec2 fuv = clamp(vec2(uvT.y, uvT.x), 0.0, 1.0);
  if (t.turned) fuv = 1.0 - fuv;
  int colsI = int(t.grid.x + 0.5);
  float fc = float(t.face % colsI);
  float fr = float(t.face / colsI);
  vec2 inset = vec2(${FACE_INSET[0]}, ${FACE_INSET[1]});
  fuv = mix(inset, 1.0 - inset, fuv);
  return vec2((fc + fuv.x) / t.grid.x, 1.0 - (fr + 1.0 - fuv.y) / t.grid.y);
}

// How steeply the surface rises to the right and down (rise over run).
// It compares heights at spots side by side on the surface, not in the picture,
// so on a tile laid turned 180° the slopes turn too and light still comes from
// the right side. gx, gy: how fast the picture passes by per screen pixel.
vec2 reliefSlope(sampler2D heights, vec2 uvT, Laid t, float apart, vec2 gx, vec2 gy) {
  vec2 d = 0.5 * apart / t.size;
  float x0 = textureGrad(heights, atlasUv(uvT - vec2(d.x, 0.0), t), gx, gy).r;
  float x1 = textureGrad(heights, atlasUv(uvT + vec2(d.x, 0.0), t), gx, gy).r;
  float z0 = textureGrad(heights, atlasUv(uvT - vec2(0.0, d.y), t), gx, gy).r;
  float z1 = textureGrad(heights, atlasUv(uvT + vec2(0.0, d.y), t), gx, gy).r;
  return vec2(x1 - x0, z1 - z0) / apart;
}`;

const NEAR = 0.002, FAR = 0.008; // metres of surface per screen pixel: full relief up to NEAR, none from FAR

/** Part of a tile per screen pixel: single joints up to TINY_FROM, only their average from TINY_TO. A 600 mm tile gets there only at the far end of the largest room. */
const TINY_FROM = 0.12, TINY_TO = 0.3;

export type TileUniforms = {
  uAtlas: { value: THREE.Texture | null };
  uFaces: { value: number };
  uGrid: { value: THREE.Vector2 };
  uTile: { value: THREE.Vector2 };
  uOrigin: { value: THREE.Vector2 };
  uOffset: { value: number };
  uGrout: { value: number };
  uEvenJoints: { value: number };
  uGroutColor: { value: THREE.Color };
  // The finish (FinishLook), gliding from one to the next
  uRough: { value: number };
  uStone: { value: number };
  uRaisedRough: { value: number };
  uSoft: { value: number };
  uRelief: { value: number };
  // The relief's pictures
  uHeights: { value: THREE.Texture | null };
  uHeight: { value: number };
  uTexel: { value: number };
  uRoughMap: { value: THREE.Texture | null };
  uRoughMapOn: { value: number };
  uShadowReads: { value: number };
  // The mirror image
  uRefl: { value: THREE.Texture | null };
  uReflMatrix: { value: THREE.Matrix4 };
  uReflOn: { value: number };
  uReflLod: { value: number };
  /** 1 = a window shines on the tile only as its mirror image, 0 = also as a glare of its own. */
  uMirrorOnly: { value: number };
  // The picture of the room, for walls
  uRoom: { value: THREE.CubeTexture | null };
  uRoomFrom: { value: THREE.Vector3 };
  uRoomMin: { value: THREE.Vector3 };
  uRoomMax: { value: THREE.Vector3 };
};

export type ReliefMaps = { heights: THREE.Texture; roughness: THREE.Texture | null };

/** Puts a tile on a surface: its picture, size, joints and layout. */
export function layTile(u: TileUniforms, tile: Tile, grid: TileGrid, grout: Grout, atlas: THREE.Texture) {
  u.uAtlas.value = atlas;
  u.uFaces.value = tile.atlas.faces;
  u.uGrid.value.set(tile.atlas.cols, tile.atlas.rows);
  u.uTile.value.set(grid.sizeX, grid.sizeZ);
  u.uOrigin.value.set(grid.originX, grid.originZ);
  u.uOffset.value = grid.offset;
  u.uGrout.value = grid.grout;
  u.uEvenJoints.value = tile.evenJoints ? 1 : 0;
  u.uGroutColor.value.set(grout.color);
}

/** Gives the tile its relief, or none (null) if it isn't downloaded or doesn't exist. */
export function layRelief(u: TileUniforms, tile: Tile, size: Size, maps: ReliefMaps | null) {
  u.uHeights.value = maps?.heights ?? null;
  u.uRoughMap.value = maps?.roughness ?? null;
  u.uRoughMapOn.value = maps?.roughness ? 1 : 0;
  u.uHeight.value = maps ? (tile.relief?.heightMm ?? 0) / 1000 : 0;
  // The size of one pixel of the height picture on the real tile, in metres.
  const image = maps?.heights.image as HTMLImageElement | undefined; // three's type allows any kind of image; ours are always <img>
  u.uTexel.value = image ? (size[0] / 1000) * (tile.atlas.rows / image.height) : 1;
}

/** The numbers of a finish, which may be part-way between two finishes. */
export type LookNow = Record<Exclude<keyof FinishLook, 'name'>, number>;

export function applyFinish(u: TileUniforms, look: LookNow) {
  u.uRough.value = look.roughness;
  u.uStone.value = look.stoneVariation;
  u.uRaisedRough.value = look.raisedRoughness;
  u.uReflOn.value = look.mirror;
  u.uSoft.value = look.softness;
  u.uRelief.value = look.relief;
}

export function newTileUniforms(): TileUniforms {
  return {
    uAtlas: { value: null },
    uFaces: { value: 1 },
    uGrid: { value: new THREE.Vector2(1, 1) },
    uTile: { value: new THREE.Vector2(1, 1) },
    uOrigin: { value: new THREE.Vector2() },
    uOffset: { value: 0 },
    uGrout: { value: 0 },
    uEvenJoints: { value: 0 },
    uGroutColor: { value: new THREE.Color() },
    uRough: { value: 1 },
    uStone: { value: 0 },
    uRaisedRough: { value: 1 },
    uSoft: { value: 0 },
    uRelief: { value: 0 },
    uHeights: { value: null },
    uHeight: { value: 0 },
    uTexel: { value: 1 },
    uRoughMap: { value: null },
    uRoughMapOn: { value: 0 },
    uShadowReads: { value: 0 },
    uRefl: { value: null },
    uReflMatrix: { value: new THREE.Matrix4() },
    uReflOn: { value: 0 },
    uReflLod: { value: 6 },
    uMirrorOnly: { value: 0 },
    uRoom: { value: null },
    uRoomFrom: { value: new THREE.Vector3() },
    uRoomMin: { value: new THREE.Vector3() },
    uRoomMax: { value: new THREE.Vector3() },
  };
}

/**
 * What a shiny tile mirrors, one way for each kind of surface: `mirrored` gives the
 * light from the room for a surface tilted by `slope` (normal `n`), blurred to `lod`,
 * and blurred softly on top of that for satin (`soft`).
 */
const MIRRORS = {
  /** The floor: its own mirror image, drawn every frame. Satin's reads lie side by side, taller than wide. */
  plane: /* glsl */ `
    uniform sampler2D uRefl;
    uniform mat4 uReflMatrix;
    vec3 mirrored(vec2 slope, vec3 n, vec3 toEye, float lod, float soft) {
      vec4 rc = uReflMatrix * vec4(vWPos, 1.0);
      vec2 ruv = rc.xy / rc.w + slope * 0.6;
      if (soft <= 0.0) return textureLod(uRefl, ruv, lod).rgb;
      // Eight reads, as real half-polished floors stretch reflections towards you.
      // One read of a small mip level would look blocky.
      vec3 refl = vec3(0.0);
      vec2 spread = soft * exp2(lod) / vec2(textureSize(uRefl, 0));
      for (int i = 0; i < 8; i++) refl += textureLod(uRefl, ruv + spread * vec2(float(i & 1) - 0.5, float(i >> 1) - 1.5), lod).rgb / 8.0;
      return refl;
    }`,
  /**
   * Walls: the picture of the room. It was taken from the middle, so the line of
   * sight is followed to where it meets the room's opposite side, and the picture is
   * read in the direction of that spot. Things standing free in the room are a little
   * out of place; windows, walls and floor are where they should be.
   */
  room: /* glsl */ `
    uniform samplerCube uRoom;
    uniform vec3 uRoomFrom;
    uniform vec3 uRoomMin;
    uniform vec3 uRoomMax;
    vec3 roomAlong(vec3 r, float lod) {
      vec3 far = (mix(uRoomMin, uRoomMax, step(0.0, r)) - vWPos) / (r + (step(0.0, r) * 2.0 - 1.0) * 1e-5);
      return textureLod(uRoom, vWPos + r * max(min(far.x, min(far.y, far.z)), 0.0) - uRoomFrom, lod).rgb;
    }
    vec3 mirrored(vec2 slope, vec3 n, vec3 toEye, float lod, float soft) {
      vec3 r = reflect(-toEye, n);
      if (soft <= 0.0) return roomAlong(r, lod);
      vec3 refl = vec3(0.0);
      float spread = soft * exp2(lod) * 2.0 / float(textureSize(uRoom, 0).x);
      for (int i = 0; i < 8; i++) refl += roomAlong(normalize(r + spread * ((float(i & 1) - 0.5) * vAlong + (float(i >> 1) - 1.5) * vDown)), lod) / 8.0;
      return refl;
    }`,
};

export type MirrorKind = keyof typeof MIRRORS;

/** What a tile material tells about itself, for `withoutReflections`. */
export type TileInScene = { uniforms: TileUniforms; mirror: MirrorKind };

/** The material of one surface. Surfaces with the same tile can share uniforms: see TiledWalls.tsx. */
export function tileMaterial(uniforms: TileUniforms, mirror: MirrorKind) {
  // Polished porcelain is a glass glaze over the body: index of refraction about
  // 1.5–1.6 (4–5 % reflection head-on). We use 1.6 for every finish.
  const material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 1, metalness: 0, ior: 1.6, specularIntensity: 1 });
  material.name = 'tile';
  material.userData.tile = { uniforms, mirror } satisfies TileInScene;
  material.customProgramCacheKey = () => `tile-v8-${mirror}`;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        varying vec3 vWPos;
        varying vec2 vSpot;
        flat out vec3 vAlong;
        flat out vec3 vDown;
        flat out vec3 vOut;`,
      )
      .replace(
        '#include <project_vertex>',
        /* glsl */ `#include <project_vertex>
        vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vSpot = vec2(transformed.x, -transformed.y);
        vAlong = modelMatrix[0].xyz;
        vDown = -modelMatrix[1].xyz;
        vOut = modelMatrix[2].xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        varying vec3 vWPos;
        varying vec2 vSpot;    // metres right and down in the surface's own frame
        flat in vec3 vAlong;   // that frame in the room: right, down, and out of the surface
        flat in vec3 vDown;
        flat in vec3 vOut;
        uniform sampler2D uAtlas;
        uniform float uFaces;
        uniform vec2 uGrid;
        uniform vec2 uTile;
        uniform vec2 uOrigin;
        uniform float uOffset;
        uniform float uGrout;
        uniform float uEvenJoints;
        uniform vec3 uGroutColor;
        uniform float uRough;
        uniform float uStone;
        uniform float uRaisedRough;
        uniform float uSoft;
        uniform float uRelief;
        uniform sampler2D uHeights;
        uniform float uHeight;
        uniform float uTexel;
        uniform sampler2D uRoughMap;
        uniform float uRoughMapOn;
        uniform int uShadowReads;
        uniform float uReflOn;
        uniform float uReflLod;
        uniform float uMirrorOnly;
        float tGrout;  // 1 in the joint, 0 on the tile face
        vec2 tSlope;   // tiny surface slope (edge bevel + lippage), to the right and down
        vec2 tRelief;  // slope of the raised surface (carving, textured), the same way
        float tHigh;   // its height here, 0..1
        float tNear;   // 1 close by, 0 where the relief is too small to draw
        vec2 tUvT, tGx, tGy;
        float hash12(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }
        ${TILE_HASH_GLSL}
        ${TILE_AT_GLSL}
        ${TILE_RELIEF_GLSL}
        Laid tLaid;
        ${MIRRORS[mirror]}

        // How much window light reaches a spot of rough stone: looks a few steps
        // towards the light for something higher in the way.
        float windowLight(vec3 light) {
          vec3 toLight = vec3(dot(light, vAlong), dot(light, vOut), dot(light, vDown));
          if (uShadowReads == 0 || uRelief * tNear < 0.01 || toLight.y < 0.05) return 1.0;
          float h = uHeight * uRelief;
          float rise = 1.0 - tHigh;                        // nothing stands higher than the top of the relief
          vec2 reach = toLight.xz / toLight.y * h * rise;  // how far away the top could still be in the way
          float blocked = 0.0;
          for (int i = 1; i <= uShadowReads; i++) {
            float k = float(i) / float(uShadowReads);
            float there = textureGrad(uHeights, atlasUv(tUvT + reach * k / uTile, tLaid), tGx, tGy).r;
            blocked = max(blocked, there - (tHigh + rise * k));
          }
          return 1.0 - smoothstep(0.0, 0.25, blocked) * 0.6 * tNear * (1.0 - tGrout);
        }`,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        vec2 tp = vSpot - uOrigin;
        vec2 local;
        vec2 cell = tileAt(tp, uTile, uOffset, local);

        // Which face, and is it laid turned 180°? (tiles/layout.ts: faceOf)
        uint th = tileHash(ivec2(cell));
        int faceI = int(th % uint(uFaces + 0.5));
        bool turned = (th >> 31u) == 1u;

        vec2 uvT = local / uTile;
        tLaid = Laid(faceI, turned, uGrid, uTile);
        // Gradients from the continuous position, so mipmaps have no seams at tile edges.
        vec2 px = dFdx(tp), py = dFdy(tp); // metres of surface per screen pixel
        vec2 dx = px / uTile, dy = py / uTile;
        vec2 gx = vec2(dx.y, dx.x) / uGrid, gy = vec2(dy.y, dy.x) / uGrid;
        vec4 tileTex = textureGrad(uAtlas, atlasUv(uvT, tLaid), gx, gy);

        // Grout: distance to the nearest edge, antialiased.
        vec2 e2 = min(local, uTile - local);
        float edge = min(e2.x, e2.y);
        float aa = max(fwidth(edge), 1e-5);
        tGrout = 1.0 - smoothstep(uGrout * 0.5 - aa, uGrout * 0.5 + aa, edge);
        vec2 bevelSeen = vec2(1.0);
        if (uEvenJoints > 0.0) {
          // How much of this pixel the joints cover, each way. (fwidth above jumps where two tiles meet.)
          vec2 wide = max(vec2(length(vec2(px.x, py.x)), length(vec2(px.y, py.y))), 1e-5) * 1.3;
          vec2 part = clamp((min(e2 + wide * 0.5, uGrout * 0.5) - max(e2 - wide * 0.5, -uGrout * 0.5)) / wide, 0.0, 1.0);
          tGrout = 1.0 - (1.0 - part.x) * (1.0 - part.y);
          bevelSeen = 1.0 - smoothstep(0.0008, 0.0025, wide); // the bevels at both sides of a joint cancel out in one pixel
        }

        // Rectified edge micro-bevel (about 1 mm) and slight lippage between tiles.
        vec2 toEdge = vec2(local.x < uTile.x * 0.5 ? -1.0 : 1.0, local.y < uTile.y * 0.5 ? -1.0 : 1.0);
        float bx = 1.0 - smoothstep(uGrout * 0.5, uGrout * 0.5 + 0.0012, e2.x);
        float bz = 1.0 - smoothstep(uGrout * 0.5, uGrout * 0.5 + 0.0012, e2.y);
        vec2 lip = (vec2(hash12(cell + 5.1), hash12(cell + 9.3)) - 0.5) * 0.0016;
        tSlope = vec2(bx * toEdge.x, bz * toEdge.y) * bevelSeen * 0.35 + lip;

        // Small tiles far away: once a tile is only a few pixels wide its joints would break
        // into flickering dots, so they blend into their average over the whole tile.
        vec2 share = max(abs(px), abs(py)) / uTile; // how much of a tile one screen pixel covers
        float tiny = smoothstep(${TINY_FROM}, ${TINY_TO}, max(share.x, share.y));
        tGrout = mix(tGrout, 1.0 - (1.0 - uGrout / uTile.x) * (1.0 - uGrout / uTile.y), tiny);
        tSlope *= 1.0 - tiny;

        // The raised surface, for finishes that have one.
        tHigh = 0.0; tRelief = vec2(0.0); tNear = 0.0;
        tUvT = uvT; tGx = gx; tGy = gy;
        if (uRelief > 0.0) {
          float pixel = max(length(px), length(py));
          tNear = 1.0 - smoothstep(${NEAR}, ${FAR}, pixel);
          tHigh = textureGrad(uHeights, atlasUv(uvT, tLaid), gx, gy).r;
          if (tNear > 0.0) tRelief = reliefSlope(uHeights, uvT, tLaid, 2.0 * max(uTexel, pixel * 0.5), gx, gy) * uHeight * uRelief * tNear * (1.0 - tGrout);
        }

        diffuseColor.rgb *= mix(tileTex.rgb, uGroutColor, tGrout);
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        // From polished glaze to rough stone, with a little variation from the stone.
        float lum = dot(tileTex.rgb, vec3(0.299, 0.587, 0.114));
        float tileRough = uRough + (lum - 0.8) * uStone;
        if (uRelief > 0.0) {
          if (uRoughMapOn > 0.0) tileRough = mix(tileRough, textureGrad(uRoughMap, atlasUv(tUvT, tLaid), tGx, tGy).r, uRelief);
          else tileRough = mix(tileRough, uRaisedRough, smoothstep(0.3, 0.8, tHigh) * tNear); // the polish fades with the relief
          // Where the surface turns a lot within one pixel, a shiny edge would break into
          // sparkling dots. Such a pixel shows many slopes at once, which is what rough means.
          vec2 turnX = dFdx(tRelief), turnY = dFdy(tRelief);
          float spread = min(0.5 * (dot(turnX, turnX) + dot(turnY, turnY)), 0.18);
          tileRough = pow(pow(tileRough, 4.0) + spread, 0.25);
        }
        float roughnessFactor = mix(tileRough, 0.92, tGrout);
        `,
      )
      .replace(
        '#include <normal_fragment_begin>',
        /* glsl */ `#include <normal_fragment_begin>
        {
          vec2 slope = tSlope + tRelief;
          vec3 nW = normalize(vOut - slope.x * vAlong - slope.y * vDown);
          normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);
        }`,
      )
      .replace(
        '#include <lights_fragment_begin>',
        // three.js' own code, with the tiny shadows added to each window's light.
        THREE.ShaderChunk.lights_fragment_begin.replace(
          'RE_Direct_RectArea( rectAreaLight,',
          /* glsl */ `rectAreaLight.color *= windowLight(normalize((vec4(rectAreaLight.position - geometryPosition, 0.0) * viewMatrix).xyz));
          RE_Direct_RectArea( rectAreaLight,`,
        ).replace('RectAreaLight rectAreaLight;', 'RectAreaLight rectAreaLight;\nvec3 withoutWindows = reflectedLight.directSpecular;'),
      )
      .replace(
        '#include <lights_fragment_maps>',
        /* glsl */ `#include <lights_fragment_maps>
        #if defined( RE_IndirectSpecular )
        {
          // Polished glaze: nearly sharp. Rougher surfaces sample blurrier mip levels.
          float lod = clamp((material.roughness - 0.04) * 14.0, 0.0, uReflLod);
          vec3 refl = mirrored(tSlope + tRelief, inverseTransformDirection(normal, viewMatrix), inverseTransformDirection(geometryViewDir, viewMatrix), lod, uSoft);
          // Too rough to mirror anything: back to the room's soft light.
          float w = uReflOn * (1.0 - tGrout) * (1.0 - smoothstep(mix(0.12, 0.4, uSoft), mix(0.4, 0.6, uSoft), material.roughness));
          radiance = mix(radiance, refl, w);
          #if NUM_RECT_AREA_LIGHTS > 0
            reflectedLight.directSpecular = mix(reflectedLight.directSpecular, withoutWindows, max(w, tGrout * uReflOn) * uMirrorOnly);
          #endif
        }
        #endif`,
      );
  };
  return material;
}
