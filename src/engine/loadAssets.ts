// Downloads what a room needs, with byte-accurate progress, then turns the bytes
// into three.js objects without any further network requests. The tile and the
// garden come with the first room; after that, only models not loaded yet are
// downloaded. Everything loaded is kept for the whole visit.
//
// Hosts that block requests to other sites may also block fetch() of blob:
// URLs, so images are decoded through <img> elements (blob: images are
// allowed) rather than fetch-based loaders.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { ASSETS } from '../data/assetManifest';
import { findModel } from '../data/furniture';
import { tiles } from '../data/tiles';
import type { Room } from '../data/types';
import { prepareModel } from './restyle';

export type Progress = { loaded: number; total: number; stage: 'download' | 'prepare' };

export type Assets = {
  /** Ready-to-place model scenes, by Model id. Clone before placing. */
  models: Map<string, THREE.Object3D>;
  /** Tile design atlases, by Tile id. */
  atlases: Map<string, THREE.Texture>;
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
 * Loads what `room` needs. Pass what is already loaded (`have`) to download only
 * the models that are missing; the result contains everything, old and new.
 */
export async function loadAssets(room: Room, onProgress: (p: Progress) => void, have: Assets | null = null): Promise<Assets> {
  const newModels = [...new Set(room.furniture.map((p) => p.model))].filter((id) => !have?.models.has(id)).map(findModel);
  const urls = newModels.map((m) => m.file);
  if (!have) urls.push(...tiles.flatMap((t) => [t.atlas.url, t.swatchUrl]), GARDEN_VIEW, GARDEN_LIGHT);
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
  const models = new Map(have?.models);
  await Promise.all(newModels.map(async (m) => {
    try {
      const gltf = await loader.parseAsync(file(m.file), '');
      prepareModel(gltf.scene, m);
      models.set(m.id, gltf.scene);
    } catch (e) {
      throw e instanceof LoadError ? e : new LoadError('damaged', `${m.file}: ${String(e)}`);
    }
  }));

  if (have) return { ...have, models };

  const atlases = new Map<string, THREE.Texture>();
  const swatches = new Map<string, string>();
  for (const t of tiles) {
    const atlas = new THREE.Texture(await imageFromBytes(file(t.atlas.url), 'image/webp', t.name));
    atlas.colorSpace = THREE.SRGBColorSpace;
    atlas.anisotropy = 8;
    atlas.minFilter = THREE.LinearMipmapLinearFilter;
    atlas.needsUpdate = true;
    atlases.set(t.id, atlas);
    swatches.set(t.id, URL.createObjectURL(new Blob([file(t.swatchUrl)], { type: 'image/webp' })));
  }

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

  return { models, atlases, swatches, gardenView, gardenLight };
}
