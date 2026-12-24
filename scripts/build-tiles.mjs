// Turns tile scans into web-ready pictures in public/assets/tiles/.
//
//   node scripts/build-tiles.mjs                  every tile (needs assets-src/)
//   node scripts/build-tiles.mjs statuario-veins  just that one
//
// All pictures of one tile are laid out the same way: its design faces, upright,
// side by side in one image (the "atlas"). So colour, heights and roughness line up.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { writeManifest } from './manifest.mjs';
import { veinHeights } from './veins.mjs';

const SRC = path.resolve('assets-src/ambientcg');
const OUT = path.resolve('public/assets/tiles');
fs.mkdirSync(OUT, { recursive: true });

// Both sample tiles are 600 x 1200 mm; a face of 1024 x 2048 px is 0.59 mm per pixel.
const FACE_W = 1024, FACE_H = 2048;

/** Packs faces (each a w x h image) side by side, `cols` to a row. */
function pack(faces, cols, w, h) {
  const rows = Math.ceil(faces.length / cols);
  return sharp({ create: { width: cols * w, height: rows * h, channels: 3, background: '#ffffff' } })
    .composite(faces.map((input, i) => ({ input, left: (i % cols) * w, top: Math.floor(i / cols) * h })));
}

/** One face, untouched, for the colour check, and tiny, for the button that picks the tile. */
async function swatches(id, face) {
  await sharp(face).resize(512, 1024).webp({ quality: 92 }).toFile(path.join(OUT, `${id}-face1-original.webp`));
  await sharp(face).rotate(90).resize(192, 96).webp({ quality: 82 }).toFile(path.join(OUT, `${id}-thumb.webp`));
}

const jobs = {
  // "Statuario Bianco": six faces from one 4096 x 4096 marble scan (ambientCG Marble019).
  async 'statuario'() {
    const slab = sharp(path.join(SRC, 'Marble019_4K-JPG_Color.jpg'));
    const picks = [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [2, 1]];
    const faces = await Promise.all(picks.map(([x, y]) => slab.clone().extract({ left: x * FACE_W, top: y * FACE_H, width: FACE_W, height: FACE_H }).toBuffer()));
    await swatches('statuario', faces[0]);
    await pack(faces, 3, FACE_W, FACE_H).webp({ quality: 86, effort: 6 }).toFile(path.join(OUT, 'statuario-atlas.webp'));
  },

  // Its raised veins for the carving finish, found in the finished atlas, so they
  // sit exactly on the veins you see. Half size: a vein's soft edge needs no more.
  async 'statuario-veins'() {
    const w = FACE_W / 2, h = FACE_H / 2;
    const faces = await Promise.all([0, 1, 2, 3, 4, 5].map(async (i) => {
      const grey = await sharp(path.join(OUT, 'statuario-atlas.webp'))
        .extract({ left: (i % 3) * FACE_W, top: Math.floor(i / 3) * FACE_H, width: FACE_W, height: FACE_H })
        .resize(w, h).greyscale().raw().toBuffer();
      return sharp(veinHeights(grey, w, h, 600 / w), { raw: { width: w, height: h, channels: 1 } }).png().toBuffer();
    }));
    const packed = await pack(faces, 3, w, h).png().toBuffer();
    await sharp(packed).greyscale().webp({ quality: 80, effort: 6 }).toFile(path.join(OUT, 'statuario-veins.webp'));
  },
};

const only = process.argv[2];
if (only && !(only in jobs)) throw new Error(`No tile job "${only}". There are: ${Object.keys(jobs).join(', ')}`);
for (const [name, job] of Object.entries(jobs)) {
  if (only && only !== name) continue;
  await job();
  console.log('made', name);
}
writeManifest();
