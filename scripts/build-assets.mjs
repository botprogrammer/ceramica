// Turns assets-src/ into small, web-ready files in public/assets/ and writes
// src/data/assetManifest.ts (exact byte sizes, used by the loading screen).
//
//   node scripts/build-assets.mjs
//
// No geometry or texture compression that needs a decoder (Draco, Meshopt, KTX2)
// is used, so nothing has to be fetched or compiled at run time: textures are
// WebP (EXT_texture_webp) and geometry uses KHR_mesh_quantization, both read
// natively by three.js.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRMaterialsVariants } from '@gltf-transform/extensions';
import { dedup, prune, quantize, simplify, simplifyPrimitive, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { FloatType } from 'three';

const SRC = path.resolve('assets-src');
const OUT = path.resolve('public/assets');
fs.mkdirSync(path.join(OUT, 'models'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'tiles'), { recursive: true });

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

/* ---------------------------------------------------------------- tiles */
// Sample tile "Statuario Bianco" 600 x 1200 mm, cut from one 4K marble scan (ambientCG Marble019).
// FACES distinct faces are cut from the slab and packed side by side in one
// atlas (each face 1024 x 2048 px = 0.59 mm per pixel at true size).
const FACES = 6;
const FACE_W = 1024, FACE_H = 2048;
{
  const slab = sharp(path.join(SRC, 'ambientcg/Marble019_4K-JPG_Color.jpg'));
  // 4096 x 4096 slab -> 4 columns x 2 rows of 1024 x 2048 crops. Take FACES of them.
  const picks = [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [2, 1], [1, 1], [3, 1]].slice(0, FACES);
  const comps = [];
  for (let i = 0; i < picks.length; i++) {
    const [cx, cy] = picks[i];
    const face = await slab.clone().extract({ left: cx * FACE_W, top: cy * FACE_H, width: FACE_W, height: FACE_H }).toBuffer();
    comps.push({ input: face, left: (i % 3) * FACE_W, top: Math.floor(i / 3) * FACE_H });
    if (i === 0) {
      // Untouched copy of face 1 for the colour comparison panel.
      await sharp(face).resize(512, 1024).webp({ quality: 92 }).toFile(path.join(OUT, 'tiles/statuario-face1-original.webp'));
    }
  }
  const cols = 3, rows = Math.ceil(FACES / 3);
  await sharp({ create: { width: cols * FACE_W, height: rows * FACE_H, channels: 3, background: '#ffffff' } })
    .composite(comps)
    .webp({ quality: 86, effort: 6 })
    .toFile(path.join(OUT, 'tiles/statuario-atlas.webp'));
}

/* ------------------------------------------------------------ window view */
await sharp(path.join(SRC, 'hdri/ninomaru_teien_tonemapped.jpg'))
  .resize(2048, 1024)
  .webp({ quality: 80, effort: 6 })
  .toFile(path.join(OUT, 'garden.webp'));
// The HDR only lights the room (bounce capture), so half size is plenty: 2x2 box
// filter in linear light, written back as flat (non-RLE) RGBE.
{
  const buf = fs.readFileSync(path.join(SRC, 'hdri/ninomaru_teien_1k.hdr'));
  const loader = new HDRLoader().setDataType(FloatType);
  const { width: w, height: h, data } = loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  const W2 = w >> 1, H2 = h >> 1;
  const out = Buffer.alloc(W2 * H2 * 4);
  for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
    const rgb = [0, 0, 0];
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
      const i = ((2 * y + dy) * w + 2 * x + dx) * 4;
      for (let c = 0; c < 3; c++) rgb[c] += data[i + c] / 4;
    }
    const m = Math.max(...rgb), o = (y * W2 + x) * 4;
    if (m < 1e-32) continue;
    const e = Math.ceil(Math.log2(m) + 1e-9);
    const f = 256 / 2 ** e;
    for (let c = 0; c < 3; c++) out[o + c] = Math.min(255, Math.floor(rgb[c] * f));
    out[o + 3] = e + 128;
  }
  const header = Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${H2} +X ${W2}\n`, 'ascii');
  fs.rmSync(path.join(OUT, 'garden_1k.hdr'), { force: true });
  fs.writeFileSync(path.join(OUT, 'garden.hdr'), Buffer.concat([header, out]));
}

/* --------------------------------------------------------------- artwork */
// An original abstract artwork for the picture frame (drawn here, so no licence needed).
const artSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024" viewBox="0 0 1536 1024">
  <defs>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.2  0 0 0 0.10 0"/></filter>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f5a47"/><stop offset="1" stop-color="#1d3d30"/></linearGradient>
  </defs>
  <rect width="1536" height="1024" fill="#eee3cf"/>
  <rect x="0" y="690" width="1536" height="334" fill="#d9c6a5"/>
  <circle cx="1010" cy="420" r="210" fill="#c8693f"/>
  <path d="M330 1024 V560 Q330 300 560 250 Q790 300 790 560 V1024 Z" fill="url(#g)"/>
  <path d="M410 1024 V600 Q410 400 560 360 Q710 400 710 600 V1024 Z" fill="#eee3cf" opacity="0.18"/>
  <path d="M0 760 Q380 700 760 760 T1536 740" stroke="#b08a45" stroke-width="6" fill="none"/>
  <path d="M0 820 Q420 770 820 820 T1536 805" stroke="#b08a45" stroke-width="3" fill="none" opacity="0.7"/>
  <circle cx="1010" cy="420" r="250" stroke="#b08a45" stroke-width="4" fill="none"/>
  <rect width="1536" height="1024" filter="url(#grain)"/>
</svg>`;
const artPng = await sharp(Buffer.from(artSvg)).resize(1024, 1024, { fit: 'fill' }).png().toBuffer();

/* ---------------------------------------------------------------- models */
const MODELS = [
  { id: 'sofa', src: 'khronos/GlamVelvetSofa.glb', tex: 1024, variant: 'Champagne' },
  { id: 'chair', src: 'khronos/SheenChair.glb', tex: 1024, simplify: 0.5, variant: 'Mango Velvet', drop: ['label'] },
  { id: 'plant', src: 'khronos/DiffuseTransmissionPlant.glb', tex: 1024, simplify: 0.45, drop: ['wings'], dropMesh: ['firefly'], heavy: { dirt: 0.06 } },
  { id: 'vase-flowers', src: 'khronos/GlassVaseFlowers.glb', tex: 512 },
  { id: 'cabinet', src: 'polyhaven/modern_wooden_cabinet', tex: 1024, simplify: 0.4 },
  { id: 'coffee-table', src: 'polyhaven/modern_coffee_table_01', tex: 1024 },
  { id: 'side-table', src: 'polyhaven/side_table_tall_01', tex: 512 },
  { id: 'brass-vase', src: 'polyhaven/brass_vase_01', tex: 512 },
  { id: 'brass-pot', src: 'polyhaven/brass_pot_01', tex: 512 },
  { id: 'diya-lantern', src: 'polyhaven/brass_diya_lantern', tex: 512 },
  { id: 'elephant', src: 'polyhaven/carved_wooden_elephant', tex: 512 },
  { id: 'ceramic-vase', src: 'polyhaven/ceramic_vase_02', tex: 512 },
  { id: 'picture-frame', src: 'polyhaven/hanging_picture_frame_02', tex: 512, art: true },
  { id: 'pillows', src: 'polyhaven/throw_pillows_01', tex: 512, tint: '#c99a45' },
  // Part 3: the bigger rooms
  { id: 'teak-armchair', src: 'polyhaven/modern_arm_chair_01', tex: 1024 },
  { id: 'lounge-chair', src: 'polyhaven/mid_century_lounge_chair', tex: 1024 },
  { id: 'bistro-table', src: 'polyhaven/round_wooden_table_02', tex: 512 },
  { id: 'dining-chair', src: 'polyhaven/dining_chair_02', tex: 512, simplify: 0.4 },
  { id: 'terracotta-plant', src: 'polyhaven/potted_plant_02', tex: 512, simplify: 0.3, error: 0.006 }, // many small leaves: needs a looser limit
  { id: 'brass-jug', src: 'polyhaven/brass_vase_02', tex: 512 },
  { id: 'slim-vase', src: 'polyhaven/ceramic_vase_03', tex: 512 },
  { id: 'low-table', src: 'polyhaven/side_table_01', tex: 512 },
];

function srcFile(rel) {
  const p = path.join(SRC, rel);
  if (fs.statSync(p).isDirectory()) return path.join(p, fs.readdirSync(p).find((f) => f.endsWith('.gltf')));
  return p;
}

for (const m of MODELS) {
  const doc = await io.read(srcFile(m.src));
  const root = doc.getRoot();

  // Bake the chosen fabric variant and drop the others.
  if (m.variant) {
    const ext = root.listExtensionsUsed().find((e) => e.extensionName === KHRMaterialsVariants.EXTENSION_NAME);
    const variant = ext.listVariants().find((v) => v.getName() === m.variant);
    for (const mesh of root.listMeshes()) for (const prim of mesh.listPrimitives()) {
      const mv = prim.getExtension(KHRMaterialsVariants.EXTENSION_NAME);
      const mapping = mv?.listMappings().find((mp) => mp.listVariants().includes(variant));
      if (mapping) prim.setMaterial(mapping.getMaterial());
    }
    ext.dispose();
  }
  // Remove unwanted parts (the chair's under-seat label, the butterfly on the plant).
  for (const name of m.drop ?? []) {
    for (const mesh of root.listMeshes()) for (const prim of mesh.listPrimitives()) {
      if (prim.getMaterial()?.getName().toLowerCase().includes(name)) prim.dispose();
    }
  }
  for (const mesh of root.listMeshes()) {
    if ((m.dropMesh ?? []).some((n) => mesh.getName().toLowerCase().includes(n))) {
      mesh.listPrimitives().forEach((p) => p.dispose());
      mesh.dispose();
    }
  }
  // Lights baked into sample files are not wanted in our scene.
  root.listExtensionsUsed().find((e) => e.extensionName === 'KHR_lights_punctual')?.dispose();

  if (m.tint) {
    for (const mat of root.listMaterials()) {
      const tex = mat.getBaseColorTexture();
      if (!tex) continue;
      // sharp applies grayscale after tint, so do it in two passes.
      const grey = await sharp(Buffer.from(tex.getImage())).grayscale().linear(0.55, 105).png().toBuffer();
      const img = await sharp(grey).tint(m.tint).png().toBuffer();
      tex.setImage(img).setMimeType('image/png');
    }
  }
  if (m.art) {
    const artMat = root.listMaterials().find((x) => x.getName().endsWith('_artwork'));
    artMat.getBaseColorTexture().setImage(artPng).setMimeType('image/png');
    artMat.setNormalTexture(null);
  }

  await doc.transform(
    dedup(),
    prune(),
    weld(),
    // Parts that are mostly hidden (soil inside the pot) get far fewer triangles.
    async (d) => {
      await MeshoptSimplifier.ready;
      for (const mesh of d.getRoot().listMeshes()) {
        const r = m.heavy?.[mesh.getName().toLowerCase()];
        if (r) for (const p of mesh.listPrimitives()) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: r, error: 0.01 });
      }
    },
    // Fewer triangles where the eye can't tell; error is relative to the model's size.
    ...(m.simplify ? [simplify({ simplifier: MeshoptSimplifier, ratio: m.simplify, error: m.error ?? 0.0007 })] : []),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [m.tex, m.tex], quality: 82 }),
    quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }),
  );
  const out = path.join(OUT, 'models', `${m.id}.glb`);
  await io.write(out, doc);
  console.log(m.id.padEnd(14), (fs.statSync(out).size / 1024).toFixed(0).padStart(6), 'KB');
}

/* -------------------------------------------------------------- manifest */
const files = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else files.push(p);
  }
})(OUT);
const entries = files
  .filter((f) => !f.endsWith('.json'))
  .map((f) => ({ url: 'assets/' + path.relative(OUT, f).split(path.sep).join('/'), bytes: fs.statSync(f).size }));
const total = entries.reduce((n, e) => n + e.bytes, 0);
fs.writeFileSync(
  path.resolve('src/data/assetManifest.ts'),
  `// Generated by scripts/build-assets.mjs. Do not edit by hand.\n` +
    `export const ASSETS: { url: string; bytes: number }[] = ${JSON.stringify(entries, null, 2)};\n` +
    `export const ASSET_BYTES = ${total};\n`,
);
console.log('assets total', (total / 1024 / 1024).toFixed(2), 'MB');
