// Downloads every asset once, with byte-accurate progress, then turns the bytes
// into three.js objects without any further network requests.
//
// The preview host blocks requests to other sites and may block fetch() of
// blob: URLs, so embedded model images are decoded through <img> elements
// (blob: images are allowed) rather than fetch-based ImageBitmapLoader.
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { ASSETS, ASSET_BYTES } from './assetManifest';

export type Progress = { loaded: number; total: number; stage: 'download' | 'prepare' };

export type Loaded = {
  models: Record<string, GLTF>;
  atlas: THREE.Texture;
  tileInfo: { faces: number; cols: number; rows: number };
  garden: THREE.Texture;
  gardenHdr: THREE.DataTexture;
  originalFaceUrl: string;
};

async function download(url: string, expected: number, onBytes: (n: number) => void): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`Could not load ${url} (${res.status})`);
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
  let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.byteLength; }
  if (got !== expected) console.warn(`${url}: expected ${expected} bytes, got ${got}`);
  return out.buffer;
}

function imageFromBytes(buf: ArrayBuffer, type: string): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(new Blob([buf], { type }));
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image decode failed'));
    img.src = url;
  });
}

function gltfLoader() {
  const loader = new GLTFLoader();
  // Force <img>-based texture loading (see note at the top of this file).
  loader.register((parser) => {
    (parser as unknown as { textureLoader: THREE.Loader }).textureLoader = new THREE.TextureLoader();
    return { name: 'ceramica_img_textures' };
  });
  return loader;
}

export async function loadAll(onProgress: (p: Progress) => void): Promise<Loaded> {
  let loaded = 0;
  const total = ASSET_BYTES;
  let last = 0;
  const tick = (n: number) => {
    loaded += n;
    const now = performance.now();
    if (now - last > 50 || loaded >= total) { last = now; onProgress({ loaded, total, stage: 'download' }); }
  };
  onProgress({ loaded: 0, total, stage: 'download' });

  // Up to 4 downloads at a time, biggest first, so the bar moves steadily.
  const queue = [...ASSETS].sort((a, b) => b.bytes - a.bytes);
  const bytes: Record<string, ArrayBuffer> = {};
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let a = queue.shift(); a; a = queue.shift()) bytes[a.url] = await download(a.url, a.bytes, tick);
  }));
  onProgress({ loaded: total, total, stage: 'prepare' });

  const loader = gltfLoader();
  const models: Record<string, GLTF> = {};
  await Promise.all(Object.keys(bytes).filter((u) => u.endsWith('.glb')).map(async (u) => {
    const id = u.split('/').pop()!.replace('.glb', '');
    models[id] = await loader.parseAsync(bytes[u], '');
  }));

  const atlasImg = await imageFromBytes(bytes['assets/tiles/statuario-atlas.webp'], 'image/webp');
  const atlas = new THREE.Texture(atlasImg);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.anisotropy = 8;
  atlas.generateMipmaps = true;
  atlas.minFilter = THREE.LinearMipmapLinearFilter;
  atlas.needsUpdate = true;

  const gardenImg = await imageFromBytes(bytes['assets/garden.webp'], 'image/webp');
  const garden = new THREE.Texture(gardenImg);
  garden.colorSpace = THREE.SRGBColorSpace;
  garden.mapping = THREE.EquirectangularReflectionMapping;
  garden.needsUpdate = true;

  const hdr = new HDRLoader().setDataType(THREE.HalfFloatType).parse(bytes['assets/garden_1k.hdr']);
  const gardenHdr = new THREE.DataTexture(hdr.data as unknown as BufferSource as never, hdr.width, hdr.height, THREE.RGBAFormat, hdr.type);
  gardenHdr.colorSpace = THREE.LinearSRGBColorSpace;
  gardenHdr.mapping = THREE.EquirectangularReflectionMapping;
  gardenHdr.minFilter = THREE.LinearFilter;
  gardenHdr.magFilter = THREE.LinearFilter;
  gardenHdr.generateMipmaps = false;
  gardenHdr.flipY = true;
  gardenHdr.needsUpdate = true;

  const originalFaceUrl = URL.createObjectURL(new Blob([bytes['assets/tiles/statuario-face1-original.webp']], { type: 'image/webp' }));

  // Tile layout info is tiny and fixed; keep it in code rather than another request.
  return { models, atlas, tileInfo: { faces: 6, cols: 3, rows: 2 }, garden, gardenHdr, originalFaceUrl };
}
