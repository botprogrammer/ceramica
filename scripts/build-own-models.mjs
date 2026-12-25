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
  'industrial-sofa': 0.32, 'industrial-sofa-small': 0.32, 'industrial-sling-chair': 0.5, 'industrial-big-plant': 0.7,
  'industrial-bed-queen': 0.4, 'industrial-bed-king': 0.4, 'industrial-clothes-rail': 0.6, 'industrial-towel-ladder': 0.6 };
// Pictures are at most this wide (768 if not listed): walls and leather are seen from close by.
const PICTURE = { 'industrial-shell': 2048, 'industrial-sofa': 1024, 'industrial-sofa-small': 1024, 'industrial-art': 1024, 'industrial-bed-queen': 1024, 'industrial-bed-king': 1024 };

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
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [PICTURE[id] ?? 768, PICTURE[id] ?? 768], quality: 80 }),
    quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14 }),
  );
  const out = path.join(OUT, `${id}.glb`);
  await io.write(out, doc);
  console.log(id.padEnd(16), (fs.statSync(out).size / 1024).toFixed(0).padStart(6), 'KB');
}
writeManifest();
