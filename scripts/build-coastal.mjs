// Everything design 4, Coastal, adds to public/assets/: its models, its tile and its view
// of the sea. One script of its own, so the designs can be built side by side.
//
//   python scripts/own-models/coastal.py        first: builds our own models
//   node scripts/build-coastal.mjs              then: downloads the rest and packs it all
//   node scripts/build-coastal.mjs coastal-pot  just that one
//
// Downloads go to assets-src/ (git-ignored) and are skipped when already there.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRMaterialsEmissiveStrength } from '@gltf-transform/extensions';
import { dedup, prune, quantize, simplify, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import { writeManifest } from './manifest.mjs';

const SRC = path.resolve('assets-src');
const OUT = path.resolve('public/assets');
const only = process.argv.slice(2);
const wanted = (id) => !only.length || only.includes(id);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
await MeshoptSimplifier.ready;

async function get(url, file) {
  if (fs.existsSync(file)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  console.log('got', path.relative(SRC, file));
}

async function pack(id, doc, { tex, keep = 1, error = 0.002 }) {
  await doc.transform(
    dedup(), prune(), weld(),
    ...(keep < 1 ? [simplify({ simplifier: MeshoptSimplifier, ratio: keep, error })] : []),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [tex, tex], quality: 80 }),
    quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14 }),
  );
  const out = path.join(OUT, 'models', `${id}.glb`);
  await io.write(out, doc);
  const triangles = doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives()).reduce((n, p) => n + (p.getIndices()?.getCount() ?? 0) / 3, 0);
  console.log(id.padEnd(30), (fs.statSync(out).size / 1024).toFixed(0).padStart(6), 'KB', String(triangles).padStart(7), 'triangles');
}

/* ------------------------------------------------------------ our own models */
// Soft cloth and thin canes are modelled finely, then thinned where the eye can't tell.
const KEEP = { sofa: 0.28, 'sofa-small': 0.28, 'lounge-chair': 0.5, 'dining-chair': 0.5, 'bed-queen': 0.3, 'bed-king': 0.3, towel: 0.25, 'folded-towels': 0.3, lemons: 0.5, crockery: 0.5, 'bar-stool': 0.7, bath: 0.6 };
const TEX = { sofa: 768, 'sofa-small': 768, 'bed-queen': 768, 'bed-king': 768 };
for (const file of fs.readdirSync(path.join(SRC, 'ceramica')).filter((f) => f.startsWith('coastal-') && f.endsWith('.glb')).sort()) {
  const id = file.slice(0, -4), name = id.slice('coastal-'.length);
  if (wanted(id)) await pack(id, await io.read(path.join(SRC, 'ceramica', file)), { tex: TEX[name] ?? 512, keep: KEEP[name] ?? 1 });
}

/* --------------------------------------------------------------- Poly Haven */
const POLY_HAVEN = [
  { id: 'coastal-jug', src: 'ceramic_vase_04', tex: 512 },
  { id: 'coastal-carafe', src: 'ceramic_vase_01', tex: 512 },
  { id: 'coastal-blue-vase', src: 'antique_ceramic_vase_01', tex: 512 },
  { id: 'coastal-basket', src: 'wicker_basket_02', tex: 512, keep: 0.6 },
  { id: 'coastal-potted-tree', src: 'potted_plant_01', tex: 512, keep: 0.18, error: 0.012 },
  { id: 'coastal-succulent', src: 'potted_plant_04', tex: 512 },
];
for (const m of POLY_HAVEN) {
  if (!wanted(m.id)) continue;
  const dir = path.join(SRC, 'polyhaven', m.src);
  const { gltf } = (await (await fetch(`https://api.polyhaven.com/files/${m.src}`)).json()).gltf['1k'];
  const main = path.join(dir, path.basename(gltf.url));
  await get(gltf.url, main);
  for (const [rel, v] of Object.entries(gltf.include ?? {})) await get(v.url, path.join(dir, rel));
  await pack(m.id, await io.read(main), m);
}

/* ------------------------------------------------- the big plant in our own pot */
// Pachira Aquatica comes as four plants in a row: the tallest one (d) is kept and moved to the middle.
if (wanted('coastal-pachira')) {
  const dir = path.join(SRC, 'polyhaven', 'pachira_aquatica_01');
  const { gltf } = (await (await fetch('https://api.polyhaven.com/files/pachira_aquatica_01')).json()).gltf['1k'];
  const main = path.join(dir, path.basename(gltf.url));
  await get(gltf.url, main);
  for (const [rel, v] of Object.entries(gltf.include ?? {})) await get(v.url, path.join(dir, rel));
  const doc = await io.read(main);
  for (const n of doc.getRoot().listNodes()) {
    if (!n.getMesh()) continue;
    if (n.getName().endsWith('_d')) n.setTranslation([0, 0, 0]); // its bark and its leaves
    else n.dispose();
  }
  await pack('coastal-pachira', doc, { tex: 512, keep: 0.45, error: 0.006 });
}

/* ---------------------------------------------------------- the view of the sea */
// A band of sky and sea right round the house, 40 m away, lit by itself. It is a model
// like any other (`scenery` in data/types.ts), so a room that wants it just lists it.
if (wanted('coastal-sea')) {
  const photo = path.join(SRC, 'hdri', 'thompsons_beach_overlook.jpg');
  await get('https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/thompsons_beach_overlook.jpg', photo);
  const UP = 48, DOWN = 32, R = 40, EYE = 1.5; // degrees above and below the horizon; metres
  const { width: w, height: h } = await sharp(photo).metadata();
  const top = Math.round((h * (90 - UP)) / 180), rows = Math.round((h * (UP + DOWN)) / 180);
  // Most of the photo is beach and hill. A quarter turn of it is open water: that part stays where it is, and goes
  // round four times, every other one mirrored so the edges meet. Every window then looks out on the sea.
  const W = 4096, H = Math.round((W * rows) / w), quarter = W / 4, start = 2836;
  const water = await sharp(photo).extract({ left: Math.round((start / W) * w), top, width: w / 4, height: rows }).resize(quarter, H).png().toBuffer();
  const mirrored = await sharp(water).flop().png().toBuffer();
  const round = await sharp({ create: { width: W, height: H, channels: 3, background: '#000' } })
    .composite([0, 1, 2, 3].map((i) => ({ input: i % 2 ? mirrored : water, left: i * quarter, top: 0 }))).png().toBuffer();
  const [end, begin] = await Promise.all([[0, W - start], [W - start, start]].map(([left, width]) => sharp(round).extract({ left, top: 0, width, height: H }).png().toBuffer()));
  const image = await sharp({ create: { width: W, height: H, channels: 3, background: '#000' } })
    .composite([{ input: begin, left: 0, top: 0 }, { input: end, left: start, top: 0 }]).webp({ quality: 82, effort: 6 }).toBuffer();
  const doc = new Document();
  const buffer = doc.createBuffer();
  const across = 72, down = 10;
  const position = [], normal = [], uv = [], index = [];
  for (let j = 0; j <= down; j++) for (let i = 0; i <= across; i++) {
    const a = (i / across) * 2 * Math.PI, b = ((UP - ((UP + DOWN) * j) / down) * Math.PI) / 180;
    const d = [Math.sin(a) * Math.cos(b), Math.sin(b), -Math.cos(a) * Math.cos(b)]; // the photo's left edge is at the back, and it runs to the right
    position.push(d[0] * R, d[1] * R + EYE, d[2] * R);
    normal.push(-d[0], -d[1], -d[2]);
    uv.push(i / across, j / down);
  }
  for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) {
    const a = j * (across + 1) + i, c = a + across + 1;
    index.push(a, c, a + 1, a + 1, c, c + 1); // seen from inside
  }
  const accessor = (type, array) => doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
  const strength = doc.createExtension(KHRMaterialsEmissiveStrength).createEmissiveStrength().setEmissiveStrength(9);
  const material = doc.createMaterial('sea_view').setBaseColorFactor([0, 0, 0, 1]).setRoughnessFactor(1).setMetallicFactor(0)
    .setEmissiveFactor([1, 1, 1]).setEmissiveTexture(doc.createTexture('sea').setImage(image).setMimeType('image/webp'))
    .setExtension('KHR_materials_emissive_strength', strength);
  const primitive = doc.createPrimitive().setMaterial(material)
    .setAttribute('POSITION', accessor('VEC3', new Float32Array(position))).setAttribute('NORMAL', accessor('VEC3', new Float32Array(normal)))
    .setAttribute('TEXCOORD_0', accessor('VEC2', new Float32Array(uv))).setIndices(accessor('SCALAR', new Uint16Array(index)));
  doc.createScene().addChild(doc.createNode('sea').setMesh(doc.createMesh('sea').addPrimitive(primitive)));
  await pack('coastal-sea', doc, { tex: 4096 });
}

/* ----------------------------------------------------------------- the tile */
// "Terrazzo": 600 x 600 mm, four faces cut from one 4096 x 4096 scan (ambientCG Terrazzo013),
// taken as 0.6 x 0.6 m, which gives chips of up to 3 cm. The scan repeats without a seam, so
// each face is the whole scan, started from another point and turned. Its chips are made
// lighter: anything darker than the base keeps only part of its distance to it.
if (wanted('terrazzo')) {
  const dir = path.join(SRC, 'ambientcg'), zip = path.join(dir, 'Terrazzo013_4K-JPG.zip'), colour = path.join(dir, 'Terrazzo013_4K-JPG_Color.jpg');
  if (!fs.existsSync(colour)) {
    await get('https://ambientcg.com/get?file=Terrazzo013_4K-JPG.zip', zip);
    execFileSync('unzip', ['-o', '-q', zip, '-d', dir]);
    fs.rmSync(zip);
  }
  const BASE = [234, 229, 222], KEEP_DARK = 0.62, SHADE = 0.95; // a touch darker all over, to stand out from white walls
  const { data, info } = await sharp(colour).resize(1024, 1024).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i++) if (data[i] < BASE[i % 3]) data[i] = Math.round(BASE[i % 3] + (data[i] - BASE[i % 3]) * KEEP_DARK);
  for (let i = 0; i < data.length; i++) data[i] = Math.round(data[i] * SHADE);
  const scan = await sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } }).png().toBuffer();
  const four = await sharp({ create: { width: 2048, height: 2048, channels: 3, background: '#ffffff' } })
    .composite([[0, 0], [1024, 0], [0, 1024], [1024, 1024]].map(([left, top]) => ({ input: scan, left, top }))).png().toBuffer();
  const faces = await Promise.all([[0, 0, 0], [530, 300, 90], [250, 700, 180], [780, 480, 270]].map(async ([left, top, turn]) => sharp(
    await sharp(four).extract({ left, top, width: 1024, height: 1024 }).png().toBuffer()).rotate(turn).png().toBuffer()));
  const tiles = path.join(OUT, 'tiles');
  await sharp({ create: { width: 2048, height: 2048, channels: 3, background: '#ffffff' } })
    .composite(faces.map((input, i) => ({ input, left: (i % 2) * 1024, top: Math.floor(i / 2) * 1024 })))
    .webp({ quality: 84, effort: 6 }).toFile(path.join(tiles, 'terrazzo-atlas.webp'));
  await sharp(faces[0]).resize(512, 512).webp({ quality: 92 }).toFile(path.join(tiles, 'terrazzo-face1-original.webp'));
  await sharp(faces[0]).extract({ left: 0, top: 256, width: 1024, height: 512 }).resize(192, 96).webp({ quality: 82 }).toFile(path.join(tiles, 'terrazzo-thumb.webp'));
  console.log('made terrazzo');
}

writeManifest();
