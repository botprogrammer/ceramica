// Puts a round's screenshots side by side for review: node scripts/contact-sheet.mjs <round> <suffix>
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
const [round, suffix = '1-glossy', height = '900'] = process.argv.slice(2);
const dir = path.resolve('shots', round);
const H = +height;
const files = ['phone', 'tablet', 'laptop'].map((v) => path.join(dir, `${v}-${suffix}.jpg`)).filter(fs.existsSync);
const imgs = await Promise.all(files.map(async (f) => sharp(f).resize({ height: H }).toBuffer({ resolveWithObject: true })));
const W = imgs.reduce((n, i) => n + i.info.width + 12, -12);
let x = 0;
const comps = imgs.map((i) => { const c = { input: i.data, left: x, top: 0 }; x += i.info.width + 12; return c; });
const out = path.join(dir, `sheet-${suffix}.jpg`);
await sharp({ create: { width: W, height: H, channels: 3, background: '#222' } }).composite(comps).jpeg({ quality: 85 }).toFile(out);
console.log(out);
