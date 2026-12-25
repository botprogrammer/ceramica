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
import { dedup, prune, quantize, simplify, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import { writeManifest } from './manifest.mjs';

const SRC = path.resolve('assets-src/ceramica');
const OUT = path.resolve('public/assets/models');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

// Soft cloth is modelled finely, then thinned where the eye can't tell.
const SIMPLIFY = { 'towel-rail': 0.35, 'folded-towels': 0.4, 'bath-mat': 0.25, 'bed-king': 0.45, 'bed-queen': 0.45, 'oak-sofa': 0.25, 'oak-sofa-corner': 0.25,
  'dark-sofa': 0.55, 'dark-sofa-small': 0.6, 'dark-barrel-chair': 0.6, 'dark-drape-290': 0.3, 'dark-drape-310': 0.3, 'dark-drape-350': 0.3,
  'dark-drape-270': 0.3, 'dark-drape-320': 0.3, 'dark-bed-queen': 0.45, 'dark-bed-king': 0.45, 'dark-bench': 0.6, 'dark-stool': 0.6, 'dark-drape-260': 0.3, 'dark-drape-280': 0.3, 'dark-drape-285': 0.3 };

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
    ...(SIMPLIFY[id] ? [simplify({ simplifier: MeshoptSimplifier, ratio: SIMPLIFY[id], error: 0.002 })] : []),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [768, 768], quality: 80 }),
    quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14 }),
  );
  const out = path.join(OUT, `${id}.glb`);
  await io.write(out, doc);
  console.log(id.padEnd(16), (fs.statSync(out).size / 1024).toFixed(0).padStart(6), 'KB');
}
writeManifest();
