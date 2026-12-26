// Downloads what a room needs, with byte-accurate progress, then turns the bytes
// into three.js objects without any further network requests. The garden comes
// with the first room; after that, only what the visitor picks and isn't loaded
// yet is downloaded: a room's models, a tile's picture, and a tile's relief once
// a finish needs it. Tiles are kept for the visit; of the models, only those of the
// room on screen (Furniture.tsx frees the others). Coming back to a room takes them
// from the browser's own store of downloaded files.
//
// Hosts that block requests to other sites may also block fetch() of blob:
// URLs, so images are decoded through <img> elements (blob: images are
// allowed) rather than fetch-based loaders.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { ASSETS } from '../data/assetManifest';
import { findModel } from '../data/furniture';
import { finishes } from '../data/finishes';
import type { Choice } from '../data/types';
import { prepareModel } from './restyle';
import type { ReliefMaps } from './tileMaterial';

/**
 * How far along things are. Downloading counts bytes. `build`: the room is being put
 * together on the graphics chip, model by model. `light`: it is being lit.
 */
export type Progress = { loaded: number; total: number; stage: 'download' | 'prepare' | 'build' | 'light' };

export type Assets = {
  /** Ready-to-place model scenes, by Model id: those of the room it was loaded for. Clone before placing. */
  models: Map<string, THREE.Object3D>;
  /** Tile design atlases, by Tile id. */
  atlases: Map<string, THREE.Texture>;
  /** Raised surfaces, by Tile id: only those a picked finish needed. */
  reliefs: Map<string, ReliefMaps>;
  /** Swatch images (blob: URLs) for the UI, by Tile id. */
  swatches: Map<string, string>;
  /** The garden outside: a sharp photo to look at, and an HDR to light the room. */
  gardenView: THREE.Texture;
  gardenLight: THREE.DataTexture;
};

/** Why loading failed, so the UI can say something useful. */
export class LoadError extends Error {
  constructor(public kind: 'offline' | 'download' | 'damaged', detail: string) {
    super(detail);
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function downloadOnce(url: string, onBytes: (n: number) => void): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new LoadError('download', `${url}: HTTP ${res.status}`);
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.byteLength;
    onBytes(value.byteLength);
  }
  const out = new Uint8Array(got);
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.byteLength; }
  return out;
}

/** Downloads one file, trying up to three times (phones drop connections). */
async function download(url: string, onBytes: (n: number) => void): Promise<ArrayBuffer> {
  for (let attempt = 1; ; attempt++) {
    let counted = 0;
    try {
      const bytes = await downloadOnce(url, (n) => { counted += n; onBytes(n); });
      return bytes.buffer as ArrayBuffer;
    } catch (e) {
      onBytes(-counted); // take back the progress of the failed attempt
      if (!navigator.onLine) throw new LoadError('offline', String(e));
      if (attempt === 3) throw e instanceof LoadError ? e : new LoadError('download', `${url}: ${String(e)}`);
      await sleep(800 * attempt);
    }
  }
}

function imageFromBytes(buf: ArrayBuffer, type: string, what: string): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(new Blob([buf], { type }));
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new LoadError('damaged', `${what} is not a readable image`)); };
    img.src = url;
  });
}

/** A tile picture as a texture. Colour pictures are sRGB; heights and roughness are plain grey numbers. */
async function tilePicture(buf: ArrayBuffer, kind: 'colour' | 'grey', what: string): Promise<THREE.Texture> {
  const t = new THREE.Texture(await imageFromBytes(buf, 'image/webp', what));
  if (kind === 'colour') t.colorSpace = THREE.SRGBColorSpace;
  else t.format = THREE.RedFormat; // one number per pixel: a quarter of the graphics memory
  t.anisotropy = 8;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.needsUpdate = true;
  return t;
}

function gltfLoader() {
  const loader = new GLTFLoader();
  // Use <img>-based texture loading (see the note at the top of this file).
  // `textureLoader` is not in three's public types, hence the narrow cast.
  loader.register((parser) => {
    (parser as unknown as { textureLoader: THREE.Loader }).textureLoader = new THREE.TextureLoader();
    return { name: 'ceramica_img_textures' };
  });
  return loader;
}

const SIZES = new Map(ASSETS.map((a) => [a.url, a.bytes]));
const GARDEN_VIEW = 'assets/garden.webp';
const GARDEN_LIGHT = 'assets/garden.hdr';

/**
 * Loads what `choice` needs. Pass what is already loaded (`have`) to download only
 * what is missing. The result has every tile, old and new, and this room's models.
 * (The very same `models` if they are the same, so the room isn't built again.)
 */
export async function loadAssets({ room, floor, wall }: Choice, onProgress: (p: Progress) => void, have: Assets | null = null): Promise<Assets> {
  const needed = [...new Set(room.furniture.map((p) => p.model))];
  const newModels = needed.filter((id) => !have?.models.has(id)).map(findModel);
  const covers = wall ? [floor, wall] : [floor];
  const newTiles = [...new Set(covers.map((c) => c.tile))].filter((t) => !have?.atlases.has(t.id));
  const newReliefs = [...new Set(covers.filter((c) => finishes[c.finish].relief).map((c) => c.tile))]
    .flatMap((t) => (t.relief && !have?.reliefs.has(t.id) ? [{ tile: t, relief: t.relief }] : []));

  const urls = newModels.map((m) => m.file);
  for (const t of newTiles) urls.push(t.atlas.url, t.swatchUrl);
  for (const { relief } of newReliefs) urls.push(relief.heightUrl, ...(relief.roughnessUrl ? [relief.roughnessUrl] : []));
  if (!have) urls.push(GARDEN_VIEW, GARDEN_LIGHT);
  const total = urls.reduce((n, url) => {
    const size = SIZES.get(url);
    if (size === undefined) throw new LoadError('damaged', `${url} is missing from the asset list (run npm run assets)`);
    return n + size;
  }, 0);

  let loaded = 0;
  let last = 0;
  const tick = (n: number) => {
    loaded += n;
    const now = performance.now();
    if (now - last > 50 || loaded >= total) { last = now; onProgress({ loaded, total, stage: 'download' }); }
  };
  onProgress({ loaded: 0, total, stage: 'download' });

  // Up to 4 downloads at a time, biggest first, so the bar moves steadily.
  const queue = [...urls].sort((a, b) => (SIZES.get(b) ?? 0) - (SIZES.get(a) ?? 0));
  const bytes = new Map<string, ArrayBuffer>();
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let url = queue.shift(); url; url = queue.shift()) bytes.set(url, await download(url, tick));
  }));
  onProgress({ loaded: total, total, stage: 'prepare' });
  const file = (url: string) => {
    const b = bytes.get(url);
    if (!b) throw new LoadError('damaged', `${url} was not downloaded`);
    return b;
  };

  const loader = gltfLoader();
  const same = have && !newModels.length && have.models.size === needed.length;
  const models = same ? have.models : new Map([...(have?.models ?? [])].filter(([id]) => needed.includes(id)));
  await Promise.all(newModels.map(async (m) => {
    try {
      const gltf = await loader.parseAsync(file(m.file), '');
      prepareModel(gltf.scene, m);
      models.set(m.id, gltf.scene);
    } catch (e) {
      throw e instanceof LoadError ? e : new LoadError('damaged', `${m.file}: ${String(e)}`);
    }
  }));

  const atlases = new Map(have?.atlases);
  const swatches = new Map(have?.swatches);
  for (const tile of newTiles) {
    atlases.set(tile.id, await tilePicture(file(tile.atlas.url), 'colour', tile.name));
    swatches.set(tile.id, URL.createObjectURL(new Blob([file(tile.swatchUrl)], { type: 'image/webp' })));
  }
  const reliefs = new Map(have?.reliefs);
  for (const { tile, relief: { heightUrl, roughnessUrl } } of newReliefs) {
    reliefs.set(tile.id, {
      heights: await tilePicture(file(heightUrl), 'grey', `${tile.name} heights`),
      roughness: roughnessUrl ? await tilePicture(file(roughnessUrl), 'grey', `${tile.name} roughness`) : null,
    });
  }

  if (have) return { ...have, models, atlases, reliefs, swatches };

  const gardenView = new THREE.Texture(await imageFromBytes(file(GARDEN_VIEW), 'image/webp', 'The garden view'));
  gardenView.colorSpace = THREE.SRGBColorSpace;
  gardenView.mapping = THREE.EquirectangularReflectionMapping;
  gardenView.needsUpdate = true;

  let hdr;
  try {
    hdr = new HDRLoader().setDataType(THREE.HalfFloatType).parse(file(GARDEN_LIGHT));
  } catch (e) {
    throw new LoadError('damaged', `garden.hdr: ${String(e)}`);
  }
  // HDRLoader returns half floats as a Uint16Array; DataTexture accepts it as-is.
  const gardenLight = new THREE.DataTexture(hdr.data as Uint16Array, hdr.width, hdr.height, THREE.RGBAFormat, hdr.type);
  gardenLight.colorSpace = THREE.LinearSRGBColorSpace;
  gardenLight.mapping = THREE.EquirectangularReflectionMapping;
  gardenLight.minFilter = THREE.LinearFilter;
  gardenLight.magFilter = THREE.LinearFilter;
  gardenLight.generateMipmaps = false;
  gardenLight.flipY = true;
  gardenLight.needsUpdate = true;

  return { models, atlases, reliefs, swatches, gardenView, gardenLight };
}
