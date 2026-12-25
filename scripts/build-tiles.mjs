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

// The stone tiles are 600 x 1200 mm; a face of 1024 x 2048 px is 0.59 mm per pixel.
const FACE_W = 1024, FACE_H = 2048;

/** Packs faces (each a w x h image) side by side, `cols` to a row. */
function pack(faces, cols, w, h) {
  const rows = Math.ceil(faces.length / cols);
  return sharp({ create: { width: cols * w, height: rows * h, channels: 3, background: '#ffffff' } })
    .composite(faces.map((input, i) => ({ input, left: (i % cols) * w, top: Math.floor(i / cols) * h })));
}

/** One face, untouched, for the colour check, and tiny, for the button that picks the tile. */
async function swatches(id, face, w = 512, h = 1024) {
  await sharp(face).resize(w, h).webp({ quality: 92 }).toFile(path.join(OUT, `${id}-face1-original.webp`));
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
      const { heights, veins } = veinHeights(grey, w, h, 600 / w);
      console.log(`face ${i + 1}: ${veins} veins`);
      return sharp(heights, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer();
    }));
    const packed = await pack(faces, 3, w, h).png().toBuffer();
    await sharp(packed).greyscale().webp({ quality: 80, effort: 6 }).toFile(path.join(OUT, 'statuario-veins.webp'));
  },

  // "Travertine": the left and right half of one 1.2 x 1.2 m scan (ambientCG Travertine014).
  // Colour, heights and roughness are cut in the same places, so they line up.
  async 'travertine'() {
    const cut = (map) => Promise.all([0, 1].map((x) => sharp(path.join(SRC, `Travertine014_4K-JPG_${map}.jpg`))
      .extract({ left: x * 2048, top: 0, width: 2048, height: 4096 }).resize(FACE_W, FACE_H).toColourspace('srgb').png().toBuffer()));
    const colour = await cut('Color');
    await swatches('travertine', colour[0]);
    await pack(colour, 2, FACE_W, FACE_H).webp({ quality: 82, effort: 6 }).toFile(path.join(OUT, 'travertine-atlas.webp'));
    const grey = async (map) => sharp(await pack(await cut(map), 2, FACE_W, FACE_H).png().toBuffer()).greyscale();
    await (await grey('Displacement')).webp({ quality: 85, effort: 6 }).toFile(path.join(OUT, 'travertine-heights.webp'));
    // The scan is of a polished slab (roughness about 0.3), but a textured tile is rough
    // all over. So its pattern is kept and lifted to about 0.75; half size is plenty for it.
    await (await grey('Roughness')).resize(FACE_W, FACE_H / 2).linear(0.9, 120).webp({ quality: 70, effort: 6 }).toFile(path.join(OUT, 'travertine-roughness.webp'));
  },

  // "Rovere Oak": ten 200 x 1200 mm planks from one scan of an oak floor (ambientCG Wood083B).
  // The scan is 16 boards high; a real board of this kind is about 200 mm wide, so it shows 3.2 m
  // of floor. Each pick is a board (counted from the top) and where the plank starts on it, in
  // thousandths of the scan's width: clear of the boards' ends and of the largest knots.
  async 'oak'() {
    const w = 336, h = 2016;
    const scan = path.join(SRC, 'Wood083B_8K-JPG_Color.jpg');
    const board = 8192 / 16, long = board * 6, edge = 3; // `edge` pixels off each side leave the joints out
    const picks = [[2, 120], [5, 15], [1, 530], [6, 800], [12, 90], [2, 560], [15, 760], [5, 527], [6, 420], [12, 480]];
    const faces = await Promise.all(picks.map(async ([row, at]) => {
      // The scan repeats sideways, so a plank may run on over its right edge.
      const left = Math.round((at / 1000) * 8192), first = Math.min(long, 8192 - left);
      const cut = (x, width) => sharp(scan).extract({ left: x, top: row * board + edge, width, height: board - 2 * edge }).png().toBuffer();
      const parts = [{ input: await cut(left, first), left: 0, top: 0 }];
      if (first < long) parts.push({ input: await cut(0, long - first), left: first, top: 0 });
      const plank = await sharp({ create: { width: long, height: board - 2 * edge, channels: 3, background: '#ffffff' } }).composite(parts).png().toBuffer();
      const upright = await sharp(plank).rotate(90).resize(w, h, { fit: 'fill' }).png().toBuffer();
      // Smoked grey: a good deal darker than the scan and with little of its yellow, so the
      // floor never looks like the pale oak furniture.
      return sharp(upright).modulate({ saturation: 0.42 }).linear(0.78, -2).png().toBuffer();
    }));
    await swatches('oak', faces[0], 256, 1536);
    await pack(faces, 10, w, h).webp({ quality: 84, effort: 6 }).toFile(path.join(OUT, 'oak-atlas.webp'));
  },

  // "Loft Cement": the four quarters of one concrete scan (ambientCG Concrete012), each a
  // 1200 x 1200 mm tile at 0.94 mm per pixel. The scan is a brown church wall; the tile is
  // our own design made from it: lighter and greyer, its clouds and pores untouched.
  async 'cement'() {
    const side = 1280;
    const scan = await sharp(path.join(SRC, 'Concrete012_4K-JPG_Color.jpg')).modulate({ saturation: 0.62 }).linear(1.31, 0).png().toBuffer();
    const faces = await Promise.all([[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => sharp(scan).extract({ left: x * 2048, top: y * 2048, width: 2048, height: 2048 }).resize(side, side).png().toBuffer()));
    await swatches('cement', faces[0], 512, 512);
    await pack(faces, 2, side, side).webp({ quality: 66, effort: 6 }).toFile(path.join(OUT, 'cement-atlas.webp'));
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
