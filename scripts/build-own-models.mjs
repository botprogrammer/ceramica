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
const SIMPLIFY = { 'towel-rail': 0.35, 'folded-towels': 0.4, 'bath-mat': 0.25, 'bed-king': 0.45, 'bed-queen': 0.45, 'oak-sofa': 0.25, 'oak-sofa-corner': 0.25 };

Object.assign(SIMPLIFY, { 'japandi-cushion': 0.4, 'japandi-cushion-clay': 0.4, 'japandi-globe': 0.6, 'japandi-globes': 0.4, 'japandi-ceramics': 0.45, 'japandi-moon-jar': 0.5, 'japandi-tea-set': 0.6 });

// Small pieces need smaller pictures, which saves graphics memory. The others get 768 pixels.
const PICTURES = {
  'japandi-slats-32': 1024, 'japandi-slats-36': 1024, 'japandi-track-28': 256, 'japandi-track-37': 256, 'japandi-track-46': 256, 'japandi-ceramics': 384, 'japandi-moon-jar': 384, 'japandi-branch': 256,
  'japandi-tea-set': 384, 'japandi-globe': 384, 'japandi-globes': 384, 'japandi-lantern': 384, 'japandi-cushion': 512, 'japandi-cushion-clay': 512, 'japandi-round-table': 512, 'japandi-screen': 512,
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
    ...(SIMPLIFY[id] ? [simplify({ simplifier: MeshoptSimplifier, ratio: SIMPLIFY[id], error: 0.002 })] : []),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [PICTURES[id] ?? 768, PICTURES[id] ?? 768], quality: 80 }),
    quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14 }),
  );
  const out = path.join(OUT, `${id}.glb`);
  await io.write(out, doc);
  console.log(id.padEnd(16), (fs.statSync(out).size / 1024).toFixed(0).padStart(6), 'KB');
}
writeManifest();
