// Packs our own models (made by scripts/own-models/make.py) for the web, into
// public/assets/models/, the same way build-assets.mjs packs the others.
//
//   npm run own-models              every model
//   npm run own-models -- toilet    just that one
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, quantize, simplify, simplifyPrimitive, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import { writeManifest } from './manifest.mjs';

const SRC = path.resolve('assets-src/ceramica');
const OUT = path.resolve('public/assets/models');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

// Soft cloth is modelled finely, then thinned where the eye can't tell.
const SIMPLIFY = { 'towel-rail': 0.35, 'folded-towels': 0.4, 'bath-mat': 0.25, 'bed-king': 0.45, 'bed-queen': 0.45, 'oak-sofa': 0.25, 'oak-sofa-corner': 0.25,
  'dark-sofa': 0.55, 'dark-sofa-small': 0.6, 'dark-barrel-chair': 0.6, 'dark-drape-290': 0.3, 'dark-drape-310': 0.3, 'dark-drape-350': 0.3,
  'dark-drape-270': 0.3, 'dark-drape-320': 0.3, 'dark-bed-queen': 0.45, 'dark-bed-king': 0.45, 'dark-bench': 0.6, 'dark-stool': 0.6, 'dark-drape-260': 0.3, 'dark-drape-280': 0.3, 'dark-drape-285': 0.3 };

Object.assign(SIMPLIFY, { 'japandi-cushion': 0.4, 'japandi-cushion-clay': 0.4, 'japandi-globe': 0.6, 'japandi-globes': 0.4, 'japandi-ceramics': 0.45, 'japandi-moon-jar': 0.5, 'japandi-tea-set': 0.6 });

Object.assign(SIMPLIFY, { 'japandi-bed-queen': 0.5, 'japandi-bed-king': 0.5, 'japandi-ladder': 0.4, 'japandi-towels': 0.4, 'japandi-bowls': 0.5, 'japandi-basin': 0.6 });

// Small pieces need smaller pictures, which saves graphics memory. The others get 768 pixels.
const PICTURES = {
  'japandi-slats-32': 1024, 'japandi-slats-36': 1024, 'japandi-track-28': 256, 'japandi-track-37': 256, 'japandi-track-46': 256, 'japandi-ceramics': 384, 'japandi-moon-jar': 384, 'japandi-branch': 256,
  'japandi-tea-set': 384, 'japandi-globe': 384, 'japandi-globes': 384, 'japandi-lantern': 384, 'japandi-cushion': 512, 'japandi-cushion-clay': 512, 'japandi-round-table': 512, 'japandi-screen': 512,
  'japandi-slats-27': 1024, 'japandi-slats-27-wide': 1024, 'japandi-slats-28': 1024, 'japandi-slats-29': 1024, 'japandi-slats-295': 1024, 'japandi-slats-30-far': 1024, 'japandi-slats-33': 1024,
  'japandi-track-18': 256, 'japandi-nightstand': 512, 'japandi-lantern-small': 256, 'japandi-stool-low': 384, 'japandi-stool': 384, 'japandi-hob': 256,
  'japandi-bowls': 256, 'japandi-boards': 384, 'japandi-utensils': 256, 'japandi-basin': 384, 'japandi-mirror': 256, 'japandi-wall-lamp': 256, 'japandi-duckboard': 384,
  'japandi-ladder': 384, 'japandi-towels': 256, 'japandi-soap': 256, 'japandi-shower-shelf': 256, 'japandi-window-screen': 512, 'japandi-bench': 512,
};

Object.assign(SIMPLIFY, {
  'industrial-sofa': 0.32, 'industrial-sofa-small': 0.32, 'industrial-sling-chair': 0.5, 'industrial-big-plant': 0.7,
  'industrial-bed-queen': 0.4, 'industrial-bed-king': 0.4, 'industrial-clothes-rail': 0.6, 'industrial-towel-ladder': 0.6,
});
// Walls and leather are seen from close by, so theirs are larger.
Object.assign(PICTURES, { 'industrial-shell': 2048, 'industrial-sofa': 1024, 'industrial-sofa-small': 1024, 'industrial-art': 1024, 'industrial-bed-queen': 1024, 'industrial-bed-king': 1024 });

// Its throw lies close over a steel bar: thinned as much as the rest, the bar would cut through it.
const CAREFUL = { 'industrial-sofa': 'graphite_wool', 'industrial-sofa-small': 'graphite_wool' };

/** Thins a model, but one of its materials (and what is made of it) only a little. */
const simplifyBut = (material, ratio) => (doc) => {
  for (const mesh of doc.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) {
    const careful = prim.getMaterial()?.getName() === material;
    simplifyPrimitive(prim, { simplifier: MeshoptSimplifier, ratio: careful ? 0.6 : ratio, error: careful ? 0.0005 : 0.002 });
  }
};

const only = process.argv.slice(2);
for (const file of fs.readdirSync(SRC).filter((f) => f.endsWith('.glb')).sort()) {
  const id = file.slice(0, -4);
  if (only.length && !only.includes(id)) continue;
  const doc = await io.read(path.join(SRC, file));
  await MeshoptSimplifier.ready;
  await doc.transform(
    dedup(),
    prune(),
    weld(),
    ...(CAREFUL[id] ? [simplifyBut(CAREFUL[id], SIMPLIFY[id]), prune()] : SIMPLIFY[id] ? [simplify({ simplifier: MeshoptSimplifier, ratio: SIMPLIFY[id], error: 0.002 })] : []),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [PICTURES[id] ?? 768, PICTURES[id] ?? 768], quality: 80 }),
    quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14 }),
  );
  const out = path.join(OUT, `${id}.glb`);
  await io.write(out, doc);
  console.log(id.padEnd(16), (fs.statSync(out).size / 1024).toFixed(0).padStart(6), 'KB');
}
writeManifest();
