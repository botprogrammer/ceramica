// Everything design 3, Dark Luxury, takes from other people: downloads it, then packs it for the web.
//
//   node scripts/dark-luxury-assets.mjs fetch    originals into assets-src/ (git-ignored)
//   node scripts/dark-luxury-assets.mjs tile     the black and gold marble tile
//   node scripts/dark-luxury-assets.mjs models   the Poly Haven models
//
// `fetch` also cuts the two marbles that scripts/own-models/dark_luxury.py puts on our
// own tables, so run it before `make.py`. Licences: src/data/credits.ts.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { center, dedup, prune, quantize, simplify, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import { writeManifest } from './manifest.mjs';

const SRC = path.resolve('assets-src');
const OUT = path.resolve('public/assets');
const ACG = path.join(SRC, 'ambientcg');

/** `keep`: only the mesh with this in its name, stood in the middle (for sets of plants). */
const MODELS = [
  { id: 'dark-horse', src: 'horse_head', tex: 512, simplify: 0.5 },
  { id: 'dark-goblets', src: 'brass_goblets', tex: 512, simplify: 0.6 },
  { id: 'dark-bottles', src: 'wine_bottles_01', tex: 256, simplify: 0.4 },
  { id: 'dark-tree', src: 'pachira_aquatica_01', tex: 768, keep: '_d', simplify: 0.6, error: 0.004 },
  { id: 'dark-chess', src: 'chess_set', tex: 512, simplify: 0.25, error: 0.002 },
];

async function get(url, file) {
  if (fs.existsSync(file)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  console.log('got', path.relative(SRC, file));
}

async function material(id, size) {
  const name = `${id}_${size}-JPG`;
  if (fs.existsSync(path.join(ACG, `${name}_Color.jpg`))) return;
  const zip = path.join(ACG, `${name}.zip`);
  await get(`https://ambientcg.com/get?file=${name}.zip`, zip);
  // Windows' own tar.exe (bsdtar) reads zip files; GNU tar (e.g. Git Bash) does not.
  if (process.platform === 'win32') execFileSync('C:\\Windows\\System32\\tar.exe', ['-xf', zip, '-C', ACG]);
  else execFileSync('unzip', ['-o', '-q', zip, '-d', ACG]);
  fs.rmSync(zip);
}

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * ambientCG has a black marble with a few long, thin veins (Marble002), but they are pale
 * and the ground is patchy. This turns the veins to gold and calms the ground. Where the
 * veins run and how they fray is the scan's own.
 */
async function goldVeins() {
  const input = sharp(path.join(ACG, 'Marble002_4K-JPG_Color.jpg'), { limitInputPixels: false }).toColourspace('srgb').removeAlpha();
  const { data, info } = await input.clone().raw().toBuffer({ resolveWithObject: true });
  const soft = await input.clone().greyscale().blur(5).raw().toBuffer();
  const n = info.width * info.height, step = info.channels, wide = soft.length / n;
  const out = Buffer.alloc(n * 3);
  for (let i = 0; i < n; i++) {
    const own = (data[i * step] + data[i * step + 1] + data[i * step + 2]) / 765, near = soft[i * wide] / 255;
    const vein = smooth(0.205, 0.30, own) * smooth(0.15, 0.22, near);
    // Old gold where the stone was grey, cream where it was palest.
    const light = 0.7 * smooth(0.21, 0.44, own) + 0.3 * smooth(0.18, 0.36, near);
    const halo = 0.05 * smooth(0.17, 0.28, near); // the stone warms a little beside a vein
    const ground = 0.030 + own * 0.20;
    const gold = [0.45 + 0.42 * light, 0.31 + 0.42 * light, 0.150 + 0.350 * light];
    const base = [ground * 1.03 + halo, ground + halo * 0.68, ground * 0.98 + halo * 0.32];
    for (let c = 0; c < 3; c++) out[i * 3 + c] = 255 * (base[c] * (1 - vein) + gold[c] * vein);
  }
  // Turned, so the veins run along the tile.
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 3 }, limitInputPixels: false }).rotate(90).png({ compressionLevel: 1 }).toBuffer();
}

const jobs = {
  async fetch() {
    for (const { src } of MODELS) {
      const dir = path.join(SRC, 'polyhaven', src);
      const g = (await (await fetch(`https://api.polyhaven.com/files/${src}`)).json()).gltf['1k'].gltf;
      await get(g.url, path.join(dir, path.basename(g.url)));
      for (const [rel, v] of Object.entries(g.include ?? {})) await get(v.url, path.join(dir, rel));
      await get(`https://api.polyhaven.com/info/${src}`, path.join(dir, 'info.json'));
    }
    await material('Marble002', '4K');
    await material('Marble014', '1K');
    // The stone on our own tables. Ours are built in assets-src/ceramica.
    fs.mkdirSync(path.join(SRC, 'ceramica'), { recursive: true });
    await sharp(path.join(ACG, 'Marble014_1K-JPG_Color.jpg')).jpeg({ quality: 92 }).toFile(path.join(SRC, 'ceramica/ivory-marble.jpg'));
    await sharp(await goldVeins()).resize(1024, 1024).jpeg({ quality: 92 }).toFile(path.join(SRC, 'ceramica/black-marble.jpg'));
  },

  // "Nero Oro": six 600 x 1200 mm faces, from places that differ most.
  async tile() {
    const w = 1024, h = 2048, dir = path.join(OUT, 'tiles');
    const slab = sharp(await goldVeins());
    const picks = [[1, 1], [0, 0], [2, 0], [3, 1], [0, 1], [3, 0]];
    const faces = await Promise.all(picks.map(([x, y]) => slab.clone().extract({ left: x * w, top: y * h, width: w, height: h }).png().toBuffer()));
    await sharp({ create: { width: 3 * w, height: 2 * h, channels: 3, background: '#000000' } })
      .composite(faces.map((input, i) => ({ input, left: (i % 3) * w, top: Math.floor(i / 3) * h })))
      .webp({ quality: 84, effort: 6 }).toFile(path.join(dir, 'nero-oro-atlas.webp'));
    await sharp(faces[0]).resize(512, 1024).webp({ quality: 92 }).toFile(path.join(dir, 'nero-oro-face1-original.webp'));
    await sharp(faces[0]).rotate(90).resize(192, 96).webp({ quality: 82 }).toFile(path.join(dir, 'nero-oro-thumb.webp'));
  },

  async models() {
    const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
    await MeshoptSimplifier.ready;
    for (const m of MODELS) {
      const doc = await io.read(path.join(SRC, 'polyhaven', m.src, `${m.src}_1k.gltf`));
      if (m.keep) for (const node of doc.getRoot().listNodes()) if (node.getMesh() && !node.getName().includes(m.keep)) node.dispose();
      await doc.transform(
        dedup(), prune(), weld(),
        ...(m.keep ? [center({ pivot: 'below' })] : []),
        ...(m.simplify ? [simplify({ simplifier: MeshoptSimplifier, ratio: m.simplify, error: m.error ?? 0.0007 })] : []),
        textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [m.tex, m.tex], quality: 82 }),
        quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }),
      );
      const file = path.join(OUT, 'models', `${m.id}.glb`);
      await io.write(file, doc);
      console.log(m.id.padEnd(14), (fs.statSync(file).size / 1024).toFixed(0).padStart(6), 'KB');
    }
  },
};

const wanted = process.argv.slice(2);
for (const name of wanted.length ? wanted : Object.keys(jobs)) {
  if (!(name in jobs)) throw new Error(`No job "${name}". There are: ${Object.keys(jobs).join(', ')}`);
  await jobs[name]();
}
if (!wanted.length || wanted.some((name) => name !== 'fetch')) writeManifest();
