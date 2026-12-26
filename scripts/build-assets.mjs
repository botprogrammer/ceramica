// Turns the models and the garden in assets-src/ into small, web-ready files in
// public/assets/. Tiles have their own script, build-tiles.mjs.
//
//   npm run assets                                  (runs both)
//   node scripts/build-assets.mjs japandi-plant     just that model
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
import { writeManifest } from './manifest.mjs';

const SRC = path.resolve('assets-src');
const OUT = path.resolve('public/assets');
fs.mkdirSync(path.join(OUT, 'models'), { recursive: true });

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

const only = process.argv.slice(2);

/* ------------------------------------------------------------ window view */
if (!only.length) await sharp(path.join(SRC, 'hdri/ninomaru_teien_tonemapped.jpg'))
  .resize(2048, 1024)
  .webp({ quality: 80, effort: 6 })
  .toFile(path.join(OUT, 'garden.webp'));
// The HDR only lights the room (bounce capture), so half size is plenty: 2x2 box
// filter in linear light, written back as flat (non-RLE) RGBE.
if (!only.length) {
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
  // Design 2, Japandi
  { id: 'japandi-plant', src: 'polyhaven/potted_plant_01', tex: 1024, simplify: 0.12, error: 0.006 },
  { id: 'japandi-basket', src: 'polyhaven/wicker_basket_02', tex: 512, simplify: 0.4 },
  { id: 'japandi-vase', src: 'polyhaven/ceramic_vase_04', tex: 512, simplify: 0.5 },
  // Design 5, Industrial
  { id: 'industrial-shelf', src: 'polyhaven/steel_frame_shelves_03', tex: 1024 },
  { id: 'industrial-stool', src: 'polyhaven/metal_stool_02', tex: 512 },
  { id: 'industrial-pendant', src: 'polyhaven/hanging_industrial_lamp', tex: 512, simplify: 0.7 },
  { id: 'industrial-ivy', src: 'polyhaven/potted_plant_01', tex: 512, simplify: 0.2, error: 0.01 },
  { id: 'industrial-aloe', src: 'polyhaven/potted_plant_04', tex: 512 },
  { id: 'industrial-milk-can', src: 'polyhaven/metal_jug', tex: 512 },
  { id: 'industrial-bowl', src: 'polyhaven/wooden_bowl_01', tex: 512, simplify: 0.5 },
  { id: 'industrial-chest', src: 'polyhaven/wooden_crate_01', tex: 512 },
  { id: 'industrial-camera', src: 'polyhaven/vintage_video_camera', tex: 512, simplify: 0.5 },
  { id: 'industrial-pipe-lamp', src: 'polyhaven/industrial_pipe_lamp', tex: 512 },
  { id: 'industrial-wall-lamp', src: 'polyhaven/industrial_wall_lamp', tex: 512 },
  { id: 'industrial-bar-stool', src: 'polyhaven/metal_stool_03', tex: 512 },
];

function srcFile(rel) {
  const p = path.join(SRC, rel);
  if (fs.statSync(p).isDirectory()) return path.join(p, fs.readdirSync(p).find((f) => f.endsWith('.gltf')));
  return p;
}

for (const m of MODELS.filter(({ id }) => !only.length || only.includes(id))) {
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

writeManifest();
